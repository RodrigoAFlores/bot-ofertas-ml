// Demo formato "personajes": fondos generados (16:9) con paneo, personaje hecho con código,
// subtítulos palabra por palabra. Sin voz: solo música y efectos.
const DUR_ANIM = 36;
const imgs = {};
['fondo-pieza.png', 'fondo-calle.png'].forEach(f => { const i = document.createElement('img'); i.src = f; i.style.display = 'none'; document.body.appendChild(i); imgs[f] = i; });
const BS = 1920 / 720;   // escala del fondo (alto completo)

// ---------- cámara sobre el fondo ----------
function fondo(f, cx, zoom = 1) {   // cx en píxeles de la imagen (0..1280)
  const s = BS * zoom, w = 1280 * s, h = 720 * s;
  let ox = W / 2 - cx * s; ox = cl(ox, W - w, 0);
  const oy = (H - h) / 2 + (zoom - 1) * 260;
  x.drawImage(imgs[f], ox, oy, w, h);
  return ([ix, iy]) => [ox + ix * s, oy + iy * s];   // imagen → pantalla
}

// ---------- personaje ----------
function tipo(px, py, s, o = {}) {
  const t = performance_t, paso = o.camina ? Math.sin(t * 9) : 0, salto = o.salta ? Math.abs(Math.sin(t * 7)) * 60 : 0;
  x.save(); x.translate(px, py - salto); x.scale(o.flip ? -s : s, s);
  x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#141414'; x.lineWidth = 10;
  // sombra
  x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(0, salto / s, 90, 16, 0, 0, 7); x.fill();
  // piernas
  x.beginPath(); x.moveTo(-18, -170); x.lineTo(-30 + paso * 30, 0); x.moveTo(18, -170); x.lineTo(30 - paso * 30, 0); x.stroke();
  x.fillStyle = '#141414'; [[-30 + paso * 30], [30 - paso * 30]].forEach(([fx]) => { x.beginPath(); x.ellipse(fx + 10, -4, 22, 9, 0, 0, 7); x.fill(); });
  // brazos
  const brazo = (lado, arriba) => {
    x.beginPath(); x.moveTo(lado * 44, -300);
    if (arriba) { x.lineTo(lado * 90, -380); x.lineTo(lado * 110, -470); }
    else if (o.apunta && lado === 1) { x.lineTo(lado * 110, -330); x.lineTo(lado * 190, -340); }
    else { x.lineTo(lado * 70 - paso * lado * 20, -230); x.lineTo(lado * 64 + paso * lado * 25, -160); }
    x.stroke();
  };
  brazo(-1, o.brazos); brazo(1, o.brazos || o.saluda && Math.sin(t * 8) > -2);
  if (o.saluda) { x.save(); x.translate(110, -470); x.rotate(Math.sin(t * 10) * .4); x.restore(); }
  // torso (polerón)
  x.fillStyle = o.color || '#ff8a3d'; x.beginPath(); x.moveTo(-50, -330); x.quadraticCurveTo(0, -350, 50, -330); x.lineTo(46, -165); x.quadraticCurveTo(0, -150, -46, -165); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-10, -320); x.lineTo(-6, -290); x.moveTo(10, -320); x.lineTo(6, -290); x.stroke();
  // cabeza
  const hy = -440;
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, hy, 105, 0, 7); x.fill(); x.lineWidth = 9; x.stroke();
  // gorro rosado al revés
  x.fillStyle = '#ff5fa2'; x.beginPath(); x.arc(0, hy - 20, 104, Math.PI * 1.05, Math.PI * 1.95); x.closePath(); x.fill(); x.lineWidth = 8; x.stroke();
  x.beginPath(); x.moveTo(-100, hy - 40); x.quadraticCurveTo(-150, hy - 30, -160, hy - 10); x.lineTo(-96, hy - 18); x.fill(); x.stroke();
  // cara
  const cara = o.cara || 'normal', mira = o.mira || 0;
  x.fillStyle = '#141414'; x.lineWidth = 7;
  if (cara === 'feliz') {
    x.beginPath(); x.arc(-34 + mira, hy + 5, 14, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
    x.beginPath(); x.arc(34 + mira, hy + 5, 14, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
    x.beginPath(); x.arc(mira, hy + 35, 34, .15, Math.PI - .15); x.closePath(); x.fill();
  } else {
    const ojo = cara === 'sorpresa' ? 13 : 9;
    x.beginPath(); x.arc(-32 + mira, hy + 2, ojo, 0, 7); x.fill(); x.beginPath(); x.arc(32 + mira, hy + 2, ojo, 0, 7); x.fill();
    x.beginPath();
    if (cara === 'duda') { x.moveTo(-54 + mira, hy - 32); x.lineTo(-14 + mira, hy - 26); x.moveTo(14 + mira, hy - 40); x.lineTo(54 + mira, hy - 30); }
    else { x.moveTo(-52 + mira, hy - 28); x.lineTo(-14 + mira, hy - 30); x.moveTo(14 + mira, hy - 30); x.lineTo(52 + mira, hy - 28); }
    x.stroke();
    if (cara === 'sorpresa') { x.beginPath(); x.ellipse(mira, hy + 52, 18, 24, 0, 0, 7); x.fill(); }
    else if (cara === 'duda') { x.beginPath(); x.moveTo(-22 + mira, hy + 50); x.quadraticCurveTo(-8 + mira, hy + 40, 4 + mira, hy + 50); x.quadraticCurveTo(16 + mira, hy + 60, 26 + mira, hy + 48); x.stroke(); }
    else { x.beginPath(); x.moveTo(-20 + mira, hy + 48); x.quadraticCurveTo(mira, hy + 56, 20 + mira, hy + 48); x.stroke(); }
  }
  x.restore();
}
function globo(px, py, s, txt, a = 1) {   // signo flotante (?, !)
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(px, py + Math.sin(performance_t * 4) * 8); x.scale(s, s);
  x.font = `700 120px ${FR}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#141414'; x.strokeText(txt, 0, 0); x.fillStyle = '#ffd23e'; x.fillText(txt, 0, 0);
  x.restore();
}

// ---------- subtítulos palabra por palabra ----------
// [palabra, inicio, color opcional]  (color = palabra destacada)
const PAL = [];
function frase(t0, texto, ritmo = .36) {
  let t = t0;
  for (const w of texto.split(' ')) {
    const [s, c] = w.split('|');
    PAL.push([s, t, c]); t += ritmo + Math.max(0, s.length - 6) * .02 + (/[.,:…!?]$/.test(s) ? .25 : 0);
  }
}
frase(0.4, 'Este tipo quería un auto gratis en GTA 6…');
frase(3.9, 'pero la laptop de Vanessa tenía|#ff6b6b clave.|#ff6b6b');
frase(7.8, 'Entonces vio el cuadro de su perrita:');
frase(10.0, 'MUFFINS.|#ffd23e', .5);
frase(10.8, 'Y en el velador, un dibujo con corona:');
frase(13.1, 'QUEEN.|#ffd23e', .5);
frase(14.2, 'Le dio vuelta… un 15.|#ffd23e');
frase(16.6, 'Muffins,|#ffd23e Queen,|#ffd23e 15…|#ffd23e', .45);
frase(18.8, '¡y se abrió!|#3dff7a', .4);
frase(20.9, 'Un desconocido le escribió:');
frase(22.6, 've al garaje del moño rosado…|#ff6fb5');
frase(24.6, 'código|#3dff7a 92665.|#3dff7a', .5);
frase(26.6, 'Marcó el código…');
frase(28.4, 'y adentro estaba el Growler|#ff6fb5 rosado.|#ff6fb5');
frase(31.4, '¡GRATIS!|#3dff7a', .6);
frase(33.2, 'Sígueme para más secretos de GTA 6');
function subtitulo(t) {
  let w = null; for (const p of PAL) if (t >= p[1]) w = p; else break;
  if (!w || t - w[1] > 1.4) return;
  const k = outBack(seg(t, w[1], w[1] + .12));
  x.save(); x.translate(W / 2, 860); x.scale(.7 + .3 * k, .7 + .3 * k);
  let size = 118; x.font = `700 ${size}px ${FR}`; while (x.measureText(w[0]).width > W - 120) { size -= 6; x.font = `700 ${size}px ${FR}`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = 22; x.strokeStyle = '#141414'; x.strokeText(w[0], 0, 0);
  x.fillStyle = w[2] || '#ffffff'; x.fillText(w[0], 0, 0);
  x.restore();
}

// ---------- objetos de la historia ----------
function laptop(px, py, s, estado = 'clave', campos = 0) {
  x.save(); x.translate(px, py); x.scale(s, s); x.lineJoin = 'round';
  x.fillStyle = '#2b2b33'; rr(-170, -230, 340, 220, 16); x.fill();
  const g = x.createLinearGradient(0, -215, 0, -25); g.addColorStop(0, estado === 'abierta' ? '#1f9e55' : '#6d2a8f'); g.addColorStop(1, estado === 'abierta' ? '#3dff7a' : '#d0438f');
  x.fillStyle = g; rr(-155, -215, 310, 190, 10); x.fill();
  x.fillStyle = '#c9ced8'; x.beginPath(); x.moveTo(-200, -10); x.lineTo(200, -10); x.lineTo(220, 10); x.lineTo(-220, 10); x.closePath(); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(0, -170, 24, 0, 7); x.fill(); x.fillStyle = '#6d2a8f'; x.font = `700 28px ${FR}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('V', 0, -168);
  const txt = ['Muffins', 'Queen', '15'];
  for (let i = 0; i < 3; i++) { x.fillStyle = i < campos ? '#3dff7a' : '#ffffff'; rr(-140 + i * 96, -120, 88, 40, 8); x.fill(); x.fillStyle = '#141414'; x.font = `700 ${i < campos ? 22 : 28}px ${FR}`; x.fillText(i < campos ? txt[i] : '•••', -96 + i * 96, -99); }
  x.fillStyle = '#fff'; x.font = `700 36px ${FR}`; x.fillText(estado === 'abierta' ? '🔓' : '🔒', 0, -50);
  x.restore();
}
function cuadroPerrita(px, py, s, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(px, py); x.scale(s, s);
  x.fillStyle = '#c69be0'; rr(-120, -150, 240, 300, 10); x.fill(); x.strokeStyle = '#6b3f88'; x.lineWidth = 10; x.stroke();
  x.fillStyle = '#56b95a'; x.fillRect(-90, -100, 180, 170);
  x.fillStyle = '#2b1a14'; x.beginPath(); x.ellipse(0, 0, 60, 66, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(-50, -40); x.lineTo(-70, -100); x.lineTo(-20, -60); x.fill(); x.beginPath(); x.moveTo(50, -40); x.lineTo(70, -100); x.lineTo(20, -60); x.fill();
  x.fillStyle = '#c6863e'; x.beginPath(); x.ellipse(0, 30, 30, 22, 0, 0, 7); x.fill();
  x.fillStyle = '#fff'; [[-22, -10], [22, -10]].forEach(([ex, ey]) => { x.beginPath(); x.arc(ex, ey, 9, 0, 7); x.fill(); });
  x.fillStyle = '#ff5fa2'; x.fillRect(-40, 58, 80, 10);
  x.fillStyle = '#4a2a66'; x.font = `700 30px ${FR}`; x.textAlign = 'center'; x.fillText('MUFFINS 🐾', 0, 120);
  x.restore();
}
function dibujoCorona(px, py, s, a, vuelta = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(px, py); x.scale(s * Math.abs(Math.cos(vuelta * Math.PI)), s);
  x.fillStyle = '#fbf6ea'; rr(-110, -140, 220, 280, 8); x.fill(); x.strokeStyle = '#141414'; x.lineWidth = 5; x.stroke();
  if (vuelta < .5) {
    x.beginPath(); x.arc(0, -10, 40, 0, 7); x.stroke(); x.beginPath(); x.ellipse(0, 70, 50, 50, 0, Math.PI, 0); x.stroke();
    x.fillStyle = '#ffd23e'; x.beginPath(); x.moveTo(-36, -50); x.lineTo(-30, -84); x.lineTo(-12, -60); x.lineTo(0, -92); x.lineTo(12, -60); x.lineTo(30, -84); x.lineTo(36, -50); x.closePath(); x.fill(); x.stroke();
  } else {
    x.fillStyle = '#141414'; x.font = `700 130px ${FR}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('15', 0, 0);
  }
  x.restore();
}
function telefonoChat(a, t) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a;
  x.fillStyle = 'rgba(10,6,25,.75)'; x.fillRect(0, 0, W, H);
  x.translate(540, 960);
  x.fillStyle = '#141414'; rr(-300, -560, 600, 1120, 60); x.fill();
  x.fillStyle = '#1b2735'; rr(-270, -520, 540, 1040, 36); x.fill();
  x.fillStyle = '#26364a'; rr(-270, -520, 540, 110, 36); x.fill();
  x.fillStyle = '#fff'; x.font = `700 40px ${FR}`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('Desconocido', -180, -466);
  x.fillStyle = '#7a8aa0'; x.beginPath(); x.arc(-225, -466, 30, 0, 7); x.fill();
  const msgs = [['¡Te dejé un regalo! 🎁', 21.2], ['Ve al garaje del moño rosado 🎀', 22.7]];
  msgs.forEach(([m, t0], i) => { const k = outBack(seg(t, t0, t0 + .3)); if (k <= 0) return; x.save(); x.translate(-240, -340 + i * 120); x.scale(k, k);
    x.font = `700 34px ${FR}`; const w = x.measureText(m).width + 50; x.fillStyle = '#ffffff'; rr(0, -40, w, 80, 24); x.fill(); x.fillStyle = '#141414'; x.fillText(m, 25, 2); x.restore(); });
  const code = '92665', n = Math.floor(seg(t, 24.6, 25.6) * 5.99);
  for (let i = 0; i < 5; i++) { x.fillStyle = i < n ? '#3dff7a' : '#2c3e52'; rr(-245 + i * 100, -60, 84, 110, 16); x.fill(); if (i < n) { x.fillStyle = '#06230f'; x.font = `700 70px ${FR}`; x.textAlign = 'center'; x.fillText(code[i], -203 + i * 100, -2); } }
  x.restore();
}
function confeti(t, t0) {
  if (t < t0) return;
  for (let i = 0; i < 60; i++) {
    const k = (t - t0) * (.6 + rnd(i) * .6), px = rnd(i + 3) * W + Math.sin(t * 3 + i) * 30, py = -50 + k * 900 % (H + 100);
    x.fillStyle = ['#ff5fa2', '#ffd23e', '#3dff7a', '#7ff9ff'][i % 4]; x.save(); x.translate(px, py); x.rotate(t * 5 + i); x.fillRect(-10, -5, 20, 10); x.restore();
  }
}

// ---------- historia ----------
function drawAnim(t) {
  performance_t = t; x.setTransform(1, 0, 0, 1, 0, 0);
  if (t < 20.5) {   // pieza
    let cx;
    if (t < 7.5) cx = lerp(430, 1060, ease(seg(t, .3, 4.8)));
    else if (t < 14) cx = lerp(1060, 470, ease(seg(t, 7.5, 9.2)));
    else cx = lerp(470, 1060, ease(seg(t, 14.6, 16.2)));
    const M = fondo('fondo-pieza.png', cx, 1);
    const [lx, ly] = M([1150, 268]);
    laptop(lx, ly, 1.05, t > 18.8 ? 'abierta' : 'clave', t > 16.6 ? Math.min(3, Math.floor((t - 16.6) / .45) + 1) : 0);
    cuadroPerrita(...M([387, 120]), 1.0 * outBack(seg(t, 9.8, 10.3)), seg(t, 9.8, 10.2));
    dibujoCorona(...M([440, 250]), 1.0 * outBack(seg(t, 12.9, 13.4)), seg(t, 12.9, 13.3), seg(t, 14.4, 15.0));
    // personaje
    let pxp, cara = 'normal', camina = false, mira = 0, salta = false, brazos = false, apunta = false;
    if (t < 7.5) { pxp = lerp(-200, 520, ease(seg(t, 0, 3.6))); camina = t < 3.6; cara = t > 4.6 ? 'duda' : 'normal'; mira = t > 4.4 ? 14 : 0; apunta = t > 4.4; }
    else if (t < 14) { pxp = 640; cara = t > 9.9 ? 'sorpresa' : 'normal'; mira = -18; apunta = false; }
    else { pxp = 560; cara = t > 18.8 ? 'feliz' : t > 15 ? 'sorpresa' : 'normal'; salta = t > 18.8; brazos = t > 18.8; mira = 12; }
    tipo(pxp, 1760, 1.3, { cara, camina, mira, salta, brazos, apunta });
    globo(pxp + 190, 1080, 1.1, '?', seg(t, 4.8, 5.1) * (1 - seg(t, 7.2, 7.5)));
    globo(pxp + 190, 1080, 1.1, '!', seg(t, 10, 10.2) * (1 - seg(t, 11, 11.3)) + seg(t, 13.1, 13.3) * (1 - seg(t, 14, 14.3)));
    if (t > 18.8) confeti(t, 18.8);
    telefonoChat(seg(t, 20.6, 21) , t);
  } else if (t < 26.3) {
    const M = fondo('fondo-pieza.png', 1060, 1);
    tipo(560, 1760, 1.3, { cara: 'sorpresa', mira: 0 });
    telefonoChat(1, t);
  } else {   // calle
    const cx = lerp(380, 640, ease(seg(t, 26.3, 28)));
    const M = fondo('fondo-calle.png', cx, 1);
    // garaje abriéndose con el auto
    const [gx0, gy0] = M([497, 262]), [gx1, gy1] = M([757, 467]);
    const ab = ease(seg(t, 28.2, 29.6));
    if (ab > 0) {
      x.save(); x.beginPath(); x.rect(gx0, gy0, gx1 - gx0, (gy1 - gy0)); x.clip();
      const g = x.createRadialGradient((gx0 + gx1) / 2, gy1, 50, (gx0 + gx1) / 2, gy1, 700); g.addColorStop(0, '#ffd6ee'); g.addColorStop(1, '#5a2350'); x.fillStyle = g; x.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 14; for (let i = 0; i < 9; i++) { const a = -Math.PI * (.1 + i * .1); x.beginPath(); x.moveTo((gx0 + gx1) / 2, gy1); x.lineTo((gx0 + gx1) / 2 + Math.cos(a) * 900, gy1 + Math.sin(a) * 900); x.stroke(); }
      sedan((gx0 + gx1) / 2, gy1 - 60, 1.2, '#ff8fc8');
      x.fillStyle = '#8a8f9c'; x.fillRect(gx0, gy0, gx1 - gx0, (gy1 - gy0) * (1 - ab));
      x.restore();
    }
    const pxp = t < 28 ? lerp(-150, 330, ease(seg(t, 26.3, 28))) : t < 33 ? 330 : 280;
    const cara = t > 29.4 ? (t > 31.2 ? 'feliz' : 'sorpresa') : 'normal';
    tipo(pxp, 1800, 1.25, { cara, camina: t > 26.3 && t < 28, salta: t > 31.2 && t < 33, brazos: t > 31.2 && t < 33, apunta: t > 28 && t < 29, saluda: t > 33, mira: 10 });
    if (t > 31.3) confeti(t, 31.3);
    if (t > 33) { x.save(); x.globalAlpha *= seg(t, 33, 33.5) * .55; x.fillStyle = '#1a0a2a'; x.fillRect(0, 0, W, 760); x.restore();
      glow('SÍGUEME', W / 2, 430, 160, PINK, seg(t, 33, 33.5)); }
  }
  subtitulo(t);
}
function drawCover() {
  performance_t = 1; x.setTransform(1, 0, 0, 1, 0, 0);
  const M = fondo('fondo-calle.png', 630, 1);
  const [gx0, gy0] = M([497, 262]), [gx1, gy1] = M([757, 467]);
  x.save(); x.beginPath(); x.rect(gx0, gy0, gx1 - gx0, gy1 - gy0); x.clip();
  const g = x.createRadialGradient((gx0 + gx1) / 2, gy1, 50, (gx0 + gx1) / 2, gy1, 700); g.addColorStop(0, '#ffd6ee'); g.addColorStop(1, '#5a2350'); x.fillStyle = g; x.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
  sedan((gx0 + gx1) / 2, gy1 - 60, 1.2, '#ff8fc8'); x.restore();
  tipo(270, 1800, 1.25, { cara: 'sorpresa', brazos: true });
  portadaArriba('AUTO GRATIS', 'EN GTA 6', ['#ffe0f0', '#ff6fb5', '#d4007a'], 190, 170);
}
