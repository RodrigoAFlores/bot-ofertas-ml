// Uso: node render16.cjs <html> preview "t1,t2" | node render16.cjs <html> video <segundos> <salida.mp4>
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const [html, mode, a3, a4] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.error('ERROR:', e.message));
  await p.goto('file://' + path.resolve(__dirname, html));
  await p.waitForFunction(() => window.listo === true);
  await p.evaluate(async () => { await document.fonts.load('700 40px Fredoka'); });
  const shot = async t => Buffer.from((await p.evaluate(t => window.frame(t), t)).split(',')[1], 'base64');
  if (mode === 'preview') { fs.mkdirSync('preview', { recursive: true }); for (const t of a3.split(',').map(Number)) fs.writeFileSync(`preview/h${t}.jpg`, await shot(t)); }
  else {
    const FPS = 30, DUR = +a3;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', a4], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < DUR * FPS; i++) { if (!ff.stdin.write(await shot(i / FPS))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
