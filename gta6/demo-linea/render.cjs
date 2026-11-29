// Uso: node render3d.cjs preview "0.5,2,4"  |  node render3d.cjs video
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const mode = process.argv[2] || 'preview';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--disable-web-security'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('ERROR:', e.message)); p.on('console', m => { if (m.type() === 'error') console.error('consola:', m.text()); });
  await p.goto('file://' + path.resolve(__dirname, 'escena.html'));
  await p.waitForFunction(() => window.listo === true, null, { timeout: 60000 });
  await p.evaluate(async () => { await document.fonts.load('700 40px Fredoka'); });
  const shot = async t => Buffer.from((await p.evaluate(t => window.frame(t), t)).split(',')[1], 'base64');
  if (mode === 'preview') {
    fs.mkdirSync('preview', { recursive: true });
    for (const t of (process.argv[3] || '0.5,2,3.8,4.6').split(',').map(Number)) fs.writeFileSync(`preview/t${t}.jpg`, await shot(t));
  } else {
    const FPS = 30, DUR = 5;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '_sin_audio.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < DUR * FPS; i++) { if (!ff.stdin.write(await shot(i / FPS))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
