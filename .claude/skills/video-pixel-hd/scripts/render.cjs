// Renderiza el plan con Chromium (Playwright) cuadro a cuadro y lo pasa a ffmpeg.
// Uso:
//   node render.cjs plan.json video   salida.mp4 [fps=60]
//   node render.cjs plan.json preview carpeta "0.5,3,7.2"      (cuadros sueltos para revisar)
//   node render.cjs plan.json portada portada.jpg
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const [planPath, modo = 'preview', salida = 'preview', extra] = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
  const base = 'file://' + path.dirname(path.resolve(planPath)) + '/';
  const horizontal = plan.formato === 'horizontal', [W, H] = horizontal ? [1920, 1080] : [1080, 1920];
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.error('ERROR:', e.message));
  p.on('console', m => { if (m.type() === 'error') console.error('consola:', m.text()); });
  await p.goto('file://' + path.resolve(__dirname, 'animar.html'));
  await p.waitForFunction(() => window.listo === true);
  const dur = await p.evaluate(([pl, ba]) => window.cargar(pl, ba), [plan, base]);
  const jpg = async js => Buffer.from((await p.evaluate(js)).split(',')[1], 'base64');
  if (modo === 'preview') {
    fs.mkdirSync(salida, { recursive: true });
    const ts = (extra || plan.escenas.map((e, i) => i).join(',')).split(',').map(Number);
    // sin lista: un cuadro a mitad de cada escena
    let t0 = 0; const mitades = plan.escenas.map(e => { const m = t0 + e.dur / 2; t0 += e.dur; return m; });
    for (const t of extra ? ts : mitades) fs.writeFileSync(path.join(salida, `t${t.toFixed(2)}.jpg`), await jpg(`window.frame(${t})`));
    console.log('preview listo en', salida);
  } else if (modo === 'portada') {
    fs.writeFileSync(salida, await jpg('window.portada()')); console.log('portada', salida);
  } else {
    const FPS = Number(extra || plan.fps || 60), N = Math.round(dur * FPS);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', salida], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t1 = Date.now();
    for (let i = 0; i < N; i++) {
      if (!ff.stdin.write(await jpg(`window.frame(${i / FPS})`))) await new Promise(r => ff.stdin.once('drain', r));
      if (i % (FPS * 2) === 0) process.stdout.write(`\r  cuadro ${i}/${N} (${((Date.now() - t1) / 1000).toFixed(0)} s)`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log(`\nvideo ${salida}: ${dur.toFixed(2)} s, ${N} cuadros a ${FPS} fps`);
  }
  await b.close();
})();
