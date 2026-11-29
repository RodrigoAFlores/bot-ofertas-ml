// Escenas ilustradas a pantalla completa (estilo vectorial plano, como el video del Growler).
// Se mezclan con el mapa: cada video usa el mapa para la ubicación y estas escenas para la acción.
const FR = 'Fredoka, GTAsub, sans-serif';
const P = { noche1: '#1b0b3a', noche2: '#5a1f6e', atar: '#c2407a', sol1: '#ffd36e', sol2: '#ff5f8f',
  piso: '#2b1b40', calle: '#2e2a3a', linea: '#ffd23e', verde: '#3dff7a', morado: '#b04bff', rosa: '#ff6fb5' };

// ---------- titulos estilo Growler: linea blanca + linea de color ----------
function tituloG(l1, l2, col = GOLD, a = 1, y = 210) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  [[l1, WHITE, y], [l2, col, y + 104]].forEach(([s, c, yy]) => {
    if (!s) return; s = s.toUpperCase();
    let size = 96; x.font = `700 ${size}px ${FR}`;
    while (x.measureText(s).width > W - 90 && size > 50) { size -= 4; x.font = `700 ${size}px ${FR}`; }
    x.fillStyle = 'rgba(10,0,25,.55)'; x.fillText(s, W/2 + 5, yy + 7);
    x.lineWidth = 16; x.strokeStyle = 'rgba(25,8,45,.95)'; x.strokeText(s, W/2, yy);
    x.fillStyle = c; x.fillText(s, W/2, yy);
  });
  x.restore();
}
function etiquetaG(s, px, py, bg, fg = '#1a0a2a', a = 1, size = 44, rot = 0) {   // pildora tipo sticker
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(px, py); x.rotate(rot);
  x.font = `700 ${size}px ${FR}`; const w = x.measureText(s).width + size * 1.1, h = size * 1.6;
  x.fillStyle = 'rgba(0,0,0,.35)'; rr(-w/2 + 6, -h/2 + 8, w, h, h/2); x.fill();
  x.fillStyle = bg; rr(-w/2, -h/2, w, h, h/2); x.fill();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 3);
  x.restore();
}

// ---------- escena ilustrada con entrada/salida suave ----------
function ilus(t, a0, a1, dibujar) {
  if (t < a0 - .01 || t > a1 + .5) return 0;
  const a = seg(t, a0, a0 + .45) * (1 - seg(t, a1, a1 + .45));
  if (a <= 0) return 0;
  const k = seg(t, a0, a1 + .45);
  x.save(); x.globalAlpha = a;
  x.translate(W/2, H/2); x.scale(1.06 - .06 * k, 1.06 - .06 * k); x.translate(-W/2, -H/2);   // acercamiento lento
  dibujar(seg(t, a0, a1), t);
  x.restore();
  return a;
}

// ---------- fondos ----------
function cielo(c1 = P.noche1, c2 = P.noche2, c3 = P.atar, estrellas = 60) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(.55, c2); g.addColorStop(1, c3);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < estrellas; i++) {
    const tw = .5 + .5 * Math.sin(performance_t * 3 + i);
    x.fillStyle = `rgba(255,255,255,${.35 + .5 * tw * rnd(i + 40)})`;
    x.beginPath(); x.arc(rnd(i) * W, rnd(i + 7) * H * .55, 1.5 + rnd(i + 3) * 2.5, 0, 7); x.fill();
  }
}
function sol(px, py, r) {
  const g = x.createLinearGradient(0, py - r, 0, py + r); g.addColorStop(0, P.sol1); g.addColorStop(1, P.sol2);
  x.save(); x.beginPath(); x.arc(px, py, r, 0, 7); x.clip(); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
  x.fillStyle = 'rgba(90,31,110,.9)'; for (let i = 0; i < 6; i++) x.fillRect(px - r, py + r * (.1 + i * .16), r * 2, 4 + i * 3);
  x.restore();
}
function ciudad(y, col = '#2a1450', ventanas = true) {
  for (let i = 0; i < 14; i++) {
    const w = 60 + rnd(i + 11) * 70, h = 160 + rnd(i + 5) * 380, px = i * 82 - 30;
    x.fillStyle = col; x.fillRect(px, y - h, w, h);
    if (ventanas) for (let r = 0; r < h / 34 - 1; r++) for (let c = 0; c < w / 22 - 1; c++)
      if (rnd(i * 97 + r * 13 + c) > .55) { x.fillStyle = 'rgba(255,214,120,.75)'; x.fillRect(px + 8 + c * 22, y - h + 14 + r * 34, 10, 14); }
  }
}
function palmera(px, py, s, col = '#1a0830') {
  x.save(); x.translate(px, py); x.scale(s, s); x.fillStyle = col; x.strokeStyle = col; x.lineCap = 'round';
  x.lineWidth = 16; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(14, -150, -6, -300); x.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * .42;
    x.save(); x.translate(-6, -300); x.rotate(a);
    x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(70, -30, 150, 30); x.quadraticCurveTo(70, -6, 0, 10); x.fill(); x.restore();
  }
  x.restore();
}
function calle(y) {
  x.fillStyle = P.calle; x.fillRect(0, y, W, H - y);
  x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, y, W, 16);
  x.fillStyle = P.linea; for (let i = 0; i < 7; i++) x.fillRect(40 + i * 170, y + 150, 90, 14);
}
function montes(y, col, amp = 160, seed = 1) {
  x.fillStyle = col; x.beginPath(); x.moveTo(0, H);
  for (let px = 0; px <= W; px += 30) x.lineTo(px, y - amp * (.5 + .5 * Math.sin(px * .006 + seed) * Math.cos(px * .011 + seed * 2)));
  x.lineTo(W, H); x.closePath(); x.fill();
}
function pino(px, py, s, col = '#0f2a2a') {
  x.save(); x.translate(px, py); x.scale(s, s); x.fillStyle = col;
  for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(0, -200 + i * 55); x.lineTo(70 - i * 6 + 20, -60 + i * 55); x.lineTo(-90 + i * 6, -60 + i * 55); x.closePath(); x.fill(); }
  x.fillRect(-9, 50, 18, 40); x.restore();
}
function pantano(y) {
  x.fillStyle = '#123a3a'; x.fillRect(0, y, W, H - y);
  x.strokeStyle = 'rgba(120,255,200,.15)'; x.lineWidth = 3;
  for (let i = 0; i < 12; i++) { x.beginPath(); const yy = y + 40 + i * 55; x.moveTo(0, yy); for (let px = 0; px <= W; px += 30) x.lineTo(px, yy + Math.sin(px * .02 + performance_t * 2 + i) * 5); x.stroke(); }
}

// ---------- objetos ----------
function ovni(px, py, s, rayo = 0) {
  x.save(); x.translate(px, py); x.scale(s, s);
  if (rayo > 0) {
    const g = x.createLinearGradient(0, 30, 0, 900); g.addColorStop(0, `rgba(160,255,200,${.75 * rayo})`); g.addColorStop(1, 'rgba(160,255,200,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(-60, 30); x.lineTo(60, 30); x.lineTo(300, 900); x.lineTo(-300, 900); x.closePath(); x.fill();
  }
  x.fillStyle = 'rgba(180,255,230,.85)'; x.beginPath(); x.ellipse(0, -30, 80, 60, 0, Math.PI, 0); x.fill();
  x.fillStyle = '#9aa6b8'; x.beginPath(); x.ellipse(0, 0, 210, 52, 0, 0, 7); x.fill();
  x.fillStyle = '#6b7487'; x.beginPath(); x.ellipse(0, 18, 150, 28, 0, 0, Math.PI); x.fill();
  for (let i = 0; i < 7; i++) {
    const on = Math.sin(performance_t * 8 + i) > 0;
    x.fillStyle = on ? '#3dff7a' : '#ffd23e'; x.shadowColor = x.fillStyle; x.shadowBlur = on ? 25 : 8;
    x.beginPath(); x.arc(-150 + i * 50, 4, 11, 0, 7); x.fill();
  }
  x.restore();
}
function sedan(px, py, s, col = '#8aa0b8', puertas = false, luces = false, flip = false) {
  x.save(); x.translate(px, py); x.scale(flip ? -s : s, s);
  if (luces && Math.sin(performance_t * 14) > 0) {
    const g = x.createRadialGradient(150, -40, 0, 150, -40, 220); g.addColorStop(0, 'rgba(255,230,140,.8)'); g.addColorStop(1, 'rgba(255,230,140,0)');
    x.fillStyle = g; x.fillRect(-60, -260, 460, 440);
  }
  x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(0, 52, 220, 18, 0, 0, 7); x.fill();
  x.fillStyle = col; rr(-210, -60, 420, 90, 26); x.fill();
  x.beginPath(); x.moveTo(-120, -60); x.lineTo(-70, -130); x.lineTo(80, -130); x.lineTo(140, -60); x.closePath(); x.fill();
  x.fillStyle = '#bfe6ff'; x.beginPath(); x.moveTo(-100, -64); x.lineTo(-62, -118); x.lineTo(2, -118); x.lineTo(2, -64); x.fill();
  x.beginPath(); x.moveTo(14, -64); x.lineTo(14, -118); x.lineTo(74, -118); x.lineTo(118, -64); x.fill();
  x.fillStyle = '#1b1b24'; [[-130, 32], [130, 32]].forEach(([wx, wy]) => { x.beginPath(); x.arc(wx, wy, 40, 0, 7); x.fill(); });
  x.fillStyle = '#c9ced8'; [[-130, 32], [130, 32]].forEach(([wx, wy]) => { x.beginPath(); x.arc(wx, wy, 17, 0, 7); x.fill(); });
  if (puertas) {   // puerta abierta hacia el espectador
    x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.moveTo(14, -60); x.lineTo(14, 26); x.lineTo(-70, 70); x.lineTo(-70, -40); x.closePath(); x.fill();
    x.fillStyle = col; x.beginPath(); x.moveTo(14, -122); x.lineTo(14, 26); x.lineTo(-62, 64); x.lineTo(-62, -96); x.closePath(); x.fill();
    x.fillStyle = '#bfe6ff'; x.beginPath(); x.moveTo(8, -114); x.lineTo(8, -66); x.lineTo(-54, -40); x.lineTo(-54, -90); x.closePath(); x.fill();
  }
  x.fillStyle = luces && Math.sin(performance_t * 14) > 0 ? '#fff6b0' : '#e8d37a'; rr(186, -40, 24, 18, 6); x.fill();
  x.fillStyle = '#ff4d4d'; rr(-210, -40, 18, 18, 6); x.fill();
  x.restore();
}
function eclipse(px, py, s) {   // auto verde con ondas azules (homenaje)
  x.save(); x.translate(px, py); x.scale(s, s);
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(0, 50, 240, 18, 0, 0, 7); x.fill();
  x.fillStyle = '#25c46a'; x.beginPath(); x.moveTo(-230, 20); x.quadraticCurveTo(-230, -40, -170, -48); x.lineTo(-90, -56); x.quadraticCurveTo(-40, -120, 40, -118);
  x.quadraticCurveTo(120, -110, 170, -54); x.lineTo(230, -40); x.quadraticCurveTo(250, -10, 240, 24); x.closePath(); x.fill();
  x.fillStyle = '#1a2b3a'; x.beginPath(); x.moveTo(-70, -58); x.quadraticCurveTo(-30, -106, 36, -106); x.quadraticCurveTo(100, -100, 140, -58); x.closePath(); x.fill();
  x.strokeStyle = '#2b7cff'; x.lineWidth = 9; x.lineCap = 'round';
  for (let k = 0; k < 2; k++) { x.beginPath(); for (let i = 0; i <= 30; i++) { const xx = -200 + i * 14; x.lineTo(xx, -10 + k * 22 + Math.sin(i * .7) * 9); } x.stroke(); }
  x.fillStyle = '#1b1b24'; [[-140, 26], [150, 26]].forEach(([wx, wy]) => { x.beginPath(); x.arc(wx, wy, 42, 0, 7); x.fill(); });
  x.fillStyle = '#d0d6de'; [[-140, 26], [150, 26]].forEach(([wx, wy]) => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; x.moveTo(wx, wy); x.lineTo(wx + Math.cos(a) * 26, wy + Math.sin(a) * 26); } x.lineWidth = 6; x.strokeStyle = '#d0d6de'; x.stroke(); });
  x.fillStyle = '#ff2d2d'; x.beginPath(); x.moveTo(-200, -46); x.lineTo(-250, -70); x.lineTo(-170, -58); x.fill();   // aleron
  x.restore();
}
function serpiente(px, py, s, k) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.scale(s, s);
  x.strokeStyle = '#3fae3f'; x.lineWidth = 34; x.lineCap = 'round';
  x.beginPath(); x.moveTo(0, 60);
  for (let i = 0; i <= 20; i++) { const yy = 60 - i * 14 * k; x.lineTo(Math.sin(i * .6 + performance_t * 6) * 26 * (i / 20), yy); }
  x.stroke();
  const hy = 60 - 280 * k;
  x.fillStyle = '#3fae3f'; x.beginPath(); x.ellipse(0, hy, 40, 32, 0, 0, 7); x.fill();
  x.fillStyle = '#fff'; [[-16, hy - 8], [16, hy - 8]].forEach(([ex, ey]) => { x.beginPath(); x.arc(ex, ey, 10, 0, 7); x.fill(); });
  x.fillStyle = '#000'; [[-14, hy - 6], [18, hy - 6]].forEach(([ex, ey]) => { x.beginPath(); x.arc(ex, ey, 5, 0, 7); x.fill(); });
  x.strokeStyle = '#ff3b3b'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, hy + 28); x.lineTo(0, hy + 48); x.lineTo(-8, hy + 58); x.moveTo(0, hy + 48); x.lineTo(8, hy + 58); x.stroke();
  x.restore();
}
function trofeo(px, py, s, col = '#d7914a') {
  x.save(); x.translate(px, py); x.scale(s, s);
  x.shadowColor = col; x.shadowBlur = 40;
  x.fillStyle = col; x.beginPath(); x.moveTo(-80, -120); x.lineTo(80, -120); x.quadraticCurveTo(80, 10, 0, 20); x.quadraticCurveTo(-80, 10, -80, -120); x.fill();
  x.shadowBlur = 0; x.lineWidth = 16; x.strokeStyle = col;
  x.beginPath(); x.arc(-90, -80, 30, Math.PI * .5, Math.PI * 1.5); x.stroke(); x.beginPath(); x.arc(90, -80, 30, -Math.PI * .5, Math.PI * .5); x.stroke();
  x.fillRect(-14, 18, 28, 50); x.fillRect(-60, 66, 120, 22);
  x.fillStyle = '#fff3c0'; x.font = `700 70px ${FR}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('★', 0, -60);
  x.restore();
}
function meteoro(px, py, s, brillo = 1) {
  x.save(); x.translate(px, py); x.scale(s, s);
  const g = x.createRadialGradient(0, 0, 10, 0, 0, 170); g.addColorStop(0, `rgba(190,90,255,${.8 * brillo})`); g.addColorStop(1, 'rgba(190,90,255,0)');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, 170, 0, 7); x.fill();
  x.fillStyle = '#4a3a55'; x.beginPath();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 7, r = 62 + rnd(i + 3) * 22; x.lineTo(Math.cos(a) * r, Math.sin(a) * r * .85); } x.closePath(); x.fill();
  x.strokeStyle = `rgba(220,150,255,${.9 * brillo})`; x.lineWidth = 6;
  x.beginPath(); x.moveTo(-30, -20); x.lineTo(0, 5); x.lineTo(25, -15); x.moveTo(0, 5); x.lineTo(5, 40); x.stroke();
  x.restore();
}
function humo(px, py, s, col = '180,90,255') {
  for (let i = 0; i < 9; i++) {
    const ph = (performance_t * .35 + i / 9) % 1;
    x.fillStyle = `rgba(${col},${.35 * (1 - ph)})`;
    x.beginPath(); x.arc(px + Math.sin(i * 2 + ph * 4) * 40 * s, py - ph * 420 * s, (40 + ph * 90) * s, 0, 7); x.fill();
  }
}
function carpa(px, py, s, col = '#ff8a3d') {
  x.save(); x.translate(px, py); x.scale(s, s);
  x.fillStyle = col; x.beginPath(); x.moveTo(-160, 0); x.lineTo(0, -170); x.lineTo(160, 0); x.closePath(); x.fill();
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.moveTo(-40, 0); x.lineTo(0, -120); x.lineTo(40, 0); x.closePath(); x.fill();
  x.restore();
}
function telefono(px, py, s, ondas = 1) {
  x.save(); x.translate(px, py); x.scale(s, s);
  x.fillStyle = '#e8e0d0'; rr(-70, -140, 140, 260, 26); x.fill();
  x.fillStyle = '#1b2a3a'; rr(-52, -118, 104, 120, 12); x.fill();
  x.fillStyle = '#3dff7a'; x.font = `700 40px ${FR}`; x.textAlign = 'center'; x.fillText('▶', 0, -42);
  x.fillStyle = '#9aa'; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { x.beginPath(); x.arc(-34 + c * 34, 34 + r * 28, 10, 0, 7); x.fill(); }
  x.strokeStyle = `rgba(61,255,122,${.8 * ondas})`; x.lineWidth = 8;
  for (let i = 0; i < 3; i++) { const ph = (performance_t * 1.5 + i / 3) % 1; x.globalAlpha = 1 - ph; x.beginPath(); x.arc(0, -60, 110 + ph * 120, -0.7, 0.7); x.stroke(); x.beginPath(); x.arc(0, -60, 110 + ph * 120, Math.PI - .7, Math.PI + .7); x.stroke(); }
  x.restore();
}
function puertaBunker(px, py, s) {
  x.save(); x.translate(px, py); x.scale(s, s);
  x.fillStyle = '#5c6470'; rr(-260, -520, 520, 560, 20); x.fill();
  x.fillStyle = '#3b424d'; rr(-170, -420, 300, 460, 10); x.fill();
  x.strokeStyle = '#2a3038'; x.lineWidth = 8; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-170, -320 + i * 100); x.lineTo(130, -320 + i * 100); x.stroke(); }
  x.fillStyle = '#ffd23e'; rr(-200, -500, 400, 64, 10); x.fill();
  x.fillStyle = '#1a1a1a'; x.font = `700 34px ${FR}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SOLO PERSONAL AUTORIZADO', 0, -466);
  x.restore();
}
function teclado(px, py, s, digitos = '', ok = false) {
  x.save(); x.translate(px, py); x.scale(s, s);
  x.fillStyle = '#1c2a22'; rr(-130, -200, 260, 380, 24); x.fill();
  x.fillStyle = ok ? '#3dff7a' : '#0f3d22'; rr(-104, -176, 208, 70, 12); x.fill();
  x.fillStyle = ok ? '#06230f' : '#3dff7a'; x.font = `700 54px ${FR}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(digitos || '____', 0, -138);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    x.fillStyle = '#3dff7a'; rr(-96 + c * 68, -84 + r * 64, 56, 50, 10); x.fill();
    x.fillStyle = '#06230f'; x.font = `700 30px ${FR}`; x.fillText(['1','2','3','4','5','6','7','8','9','*','0','#'][r * 3 + c], -68 + c * 68, -58 + r * 64);
  }
  x.restore();
}
function alien(px, py, s, feliz = false) {
  x.save(); x.translate(px, py); x.scale(s, s);
  x.fillStyle = '#9fb3a6'; x.beginPath(); x.ellipse(0, 90, 60, 90, 0, 0, 7); x.fill();
  x.beginPath(); x.ellipse(0, -40, 110, 120, 0, 0, 7); x.fill();
  x.fillStyle = '#0b0f14'; [[-48, -40, -.5], [48, -40, .5]].forEach(([ex, ey, r]) => { x.beginPath(); x.ellipse(ex, ey, 36, 22, r, 0, 7); x.fill(); });
  x.fillStyle = '#fff'; [[-56, -48], [40, -48]].forEach(([ex, ey]) => { x.beginPath(); x.arc(ex, ey, 7, 0, 7); x.fill(); });
  x.strokeStyle = '#0b0f14'; x.lineWidth = 6; x.beginPath(); x.arc(0, 30, 22, feliz ? .2 : Math.PI + .3, feliz ? Math.PI - .2 : -.3); x.stroke();
  x.restore();
}
function leche(px, py, s) {
  x.save(); x.translate(px, py); x.scale(s, s);
  x.fillStyle = '#ffffff'; rr(-50, -120, 100, 180, 18); x.fill(); x.fillRect(-30, -160, 60, 50);
  x.fillStyle = '#2b7cff'; x.fillRect(-50, -40, 100, 50);
  x.fillStyle = '#fff'; x.font = `700 30px ${FR}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MILK', 0, -14);
  x.restore();
}
function barra(px, py, w, k, col, txt) {
  x.save(); x.fillStyle = 'rgba(0,0,0,.45)'; rr(px, py, w, 54, 27); x.fill();
  x.fillStyle = col; rr(px + 6, py + 6, (w - 12) * cl(k), 42, 21); x.fill();
  x.font = `700 38px ${FR}`; x.fillStyle = WHITE; x.textBaseline = 'middle'; x.textAlign = 'left';
  x.lineWidth = 8; x.strokeStyle = 'rgba(25,8,45,.9)'; x.strokeText(txt, px, py - 34); x.fillText(txt, px, py - 34);
  x.restore();
}
