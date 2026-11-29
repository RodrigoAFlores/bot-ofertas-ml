// Carrusel 4:5 (1080x1350) desde las escenas de un video. Uso: node motor/carrusel.cjs <carpeta>
// Lee <carpeta>/carrusel.json: {"tiempos":[...tiempos de animación...], "resumen":[...], "titulo":"..."}
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const dir = path.resolve(process.argv[2]);
  const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'carrusel.json'), 'utf8'));
  fs.copyFileSync(path.join(__dirname, 'plantilla.html'), path.join(dir, 'video.html'));
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('ERROR:', e.message));
  await p.goto('file://' + path.join(dir, 'video.html'));
  await p.evaluate(async () => { await document.fonts.load('40px GTA'); await document.fonts.load('700 40px GTAsub'); await document.fonts.load('700 40px Fredoka'); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); });
  const out = path.join(dir, 'carrusel'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
  const N = cfg.tiempos.length + 2;
  const slide = async (i, fn) => {
    const d = await p.evaluate(([i, N, fn, cfg]) => {
      const c = document.getElementById('c'), t = document.createElement('canvas'); t.width = 1080; t.height = 1350; const o = t.getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0);
      if (fn === 'portada') {
        window.CARRUSEL = false; drawCover();
        o.filter = 'blur(28px) brightness(.55)'; o.drawImage(c, 0, 285, 1080, 1350, -40, -40, 1160, 1430); o.filter = 'none';
        const sc = 1350 / 1920; o.drawImage(c, (1080 - 1080 * sc) / 2, 0, 1080 * sc, 1350);
      } else if (fn === 'resumen') {
        window.CARRUSEL = true; drawAnim(cfg.tiempos[cfg.tiempos.length - 1]);
        o.drawImage(c, 0, 285, 1080, 1350, 0, 0, 1080, 1350);
        o.fillStyle = 'rgba(4,25,45,.88)'; o.fillRect(0, 0, 1080, 1350);
        const tmp = x; window.x = o;   // dibujar con las mismas letras sobre el lienzo 4:5
      } else {
        window.CARRUSEL = true; drawAnim(fn);
        o.drawImage(c, 0, 285, 1080, 1350, 0, 0, 1080, 1350);
      }
      // numeración
      o.font = '700 30px GTAsub'; o.fillStyle = 'rgba(255,255,255,.9)'; o.textAlign = 'right'; o.textBaseline = 'middle';
      o.lineWidth = 6; o.strokeStyle = 'rgba(0,0,0,.7)'; o.strokeText(`${i + 1} / ${N}`, 1050, 1318); o.fillText(`${i + 1} / ${N}`, 1050, 1318);
      return t.toDataURL('image/jpeg', .93);
    }, [i, N, fn, cfg]);
    fs.writeFileSync(path.join(out, String(i + 1).padStart(2, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64'));
  };
  await slide(0, 'portada');
  for (const [k, t] of cfg.tiempos.entries()) await slide(k + 1, t);
  // resumen con check
  const d = await p.evaluate(([cfg, N]) => {
    const t = document.createElement('canvas'); t.width = 1080; t.height = 1350; const o = t.getContext('2d');
    window.CARRUSEL = true; x.setTransform(1, 0, 0, 1, 0, 0); drawAnim(cfg.tiempos[0]);
    o.filter = 'blur(10px)'; o.drawImage(document.getElementById('c'), 0, 285, 1080, 1350, 0, 0, 1080, 1350); o.filter = 'none';
    o.fillStyle = 'rgba(4,25,45,.86)'; o.fillRect(0, 0, 1080, 1350);
    const T = (s, px, py, size, col, font = 'GTAsub', align = 'center', w = 700) => { o.font = `${w} ${size}px ${font}`; o.textAlign = align; o.textBaseline = 'middle'; o.lineJoin = 'round'; o.lineWidth = size * .2; o.strokeStyle = '#000'; o.strokeText(s, px, py); o.fillStyle = col; o.fillText(s, px, py); };
    const g = o.createLinearGradient(0, 60, 0, 170); ['#ffe17a', '#ff9a4d', '#ff3d8e', '#b43cff'].forEach((c, i) => g.addColorStop(i / 3, c));
    o.font = '110px GTA'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineWidth = 18; o.strokeStyle = '#000'; o.strokeText('RESUMEN', 540, 120); o.fillStyle = g; o.fillText('RESUMEN', 540, 120);
    T(cfg.titulo.toUpperCase(), 540, 215, 40, '#00e0ff');
    cfg.resumen.forEach((s, i) => { const y = 340 + i * 125; o.fillStyle = '#3dff7a'; o.beginPath(); o.roundRect(90, y - 40, 80, 80, 16); o.fill(); o.lineWidth = 5; o.strokeStyle = '#000'; o.stroke(); T('✓', 130, y + 2, 60, '#fff', 'GTAsub'); T(s.toUpperCase(), 200, y, 46, '#fff', 'GTAsub', 'left'); });
    T('GUÁRDALO 📌', 540, 1160, 80, '#ffd23e', 'GTA', 'center', 400);
    T('Y SÍGUEME PARA MÁS EASTER EGGS DE GTA 6', 540, 1250, 36, '#fff');
    o.font = '700 30px GTAsub'; o.textAlign = 'right'; o.fillStyle = '#fff'; o.fillText(`${N} / ${N}`, 1050, 1318);
    return t.toDataURL('image/jpeg', .93);
  }, [cfg, N]);
  fs.writeFileSync(path.join(out, String(N).padStart(2, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64'));
  await b.close(); console.log('carrusel', N, 'imágenes');
})();
