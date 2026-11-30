// Biblioteca de dibujo para escenas hechas 100% con código (después se pasan a pixel art).
// Formas grandes, degradados y brillos: es lo que mejor se ve al bajar a 640x360 / 480x270.
// Todas dibujan en el contexto global `x` (el lienzo de la escena) con W, H del video.
// Coordenadas en fracciones de pantalla (0..1) salvo que se diga otra cosa; t = segundos del video.
const D = {};
const _r = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- cielo y luz ----------
D.cielo = (arriba = '#0b0a2a', medio = '#3a1d5c', abajo = '#ff7a59') => {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, arriba); g.addColorStop(.6, medio); g.addColorStop(1, abajo);
  x.fillStyle = g; x.fillRect(-W, -H, W * 3, H * 3);
};
D.estrellas = (t, n = 140, alto = .6) => {
  for (let i = 0; i < n; i++) { const a = .4 + .6 * Math.abs(Math.sin(t * (1 + _r(i) * 3) + i));
    x.fillStyle = `rgba(255,255,255,${a * (.4 + _r(i + 1) * .6)})`; const s = 1 + _r(i + 2) * 2.5 * W / 1920;
    x.fillRect(_r(i + 3) * W, _r(i + 4) * H * alto, s, s); }
};
D.astro = (cx, cy, r, color = '#fff4d6', halo = 'rgba(255,230,180,.35)') => {   // luna o sol
  const px = cx * W, py = cy * H, R = r * H;
  const g = x.createRadialGradient(px, py, R * .8, px, py, R * 4); g.addColorStop(0, halo); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(px - R * 4, py - R * 4, R * 8, R * 8);
  x.fillStyle = color; x.beginPath(); x.arc(px, py, R, 0, 7); x.fill();
};
D.nubes = (t, y, color = 'rgba(120,70,160,.5)', vel = 15, n = 6) => {
  x.fillStyle = color;
  for (let i = 0; i < n; i++) { const px = ((i / n) * W * 1.4 + t * vel * (1 + _r(i) * .5)) % (W * 1.4) - W * .2, py = y * H + (_r(i + 5) - .5) * H * .12, s = (.6 + _r(i + 7) * .8) * W * .08;
    x.beginPath(); x.ellipse(px, py, s * 2.2, s * .55, 0, 0, 7); x.ellipse(px - s * .8, py + s * .1, s * 1.2, s * .45, 0, 0, 7); x.ellipse(px + s, py - s * .2, s * 1.1, s * .5, 0, 0, 7); x.fill(); }
};
D.haz = (x0, y0, ang, largo, ancho, color = 'rgba(255,250,210,') => {   // haz de luz (faro, linterna, rayo de ovni)
  x.save(); x.translate(x0 * W, y0 * H); x.rotate(ang); const L = largo * W, A = ancho * W;
  const g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, color + '.75)'); g.addColorStop(1, color + '0)');
  x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.beginPath(); x.moveTo(0, -A * .08); x.lineTo(L, -A); x.lineTo(L, A); x.lineTo(0, A * .08); x.fill(); x.restore();
};

// ---------- paisaje ----------
D.montanas = (y, color, semilla = 1, amp = .18) => {
  x.fillStyle = color; x.beginPath(); x.moveTo(-10, H + 10);
  for (let px = -10; px <= W + 20; px += W / 90) x.lineTo(px, y * H - amp * H * (.5 + .5 * Math.sin(px / W * 6 + semilla) * Math.cos(px / W * 11 + semilla * 3)) - _r(px + semilla) * H * .01);
  x.lineTo(W + 20, H + 10); x.fill();
};
D.mar = (t, y, arriba = '#1b2a6b', abajo = '#060a24', brillo = 'rgba(255,240,200,.55)', reflejoX = .5) => {
  const g = x.createLinearGradient(0, y * H, 0, H); g.addColorStop(0, arriba); g.addColorStop(1, abajo);
  x.fillStyle = g; x.fillRect(-W, y * H, W * 3, H);
  for (let i = 0; i < 28; i++) {   // olas y reflejo
    const py = y * H + (i / 28) ** 1.6 * (1 - y) * H, w = W * (.02 + (i / 28) * .08), px = (_r(i) * W + t * 20 * (1 + i / 10)) % W;
    x.fillStyle = `rgba(255,255,255,${.05 + .08 * (i / 28)})`; x.fillRect(px, py, w, 2 + i / 6);
    const rw = W * (.01 + .05 * (i / 28)) * (.6 + .4 * Math.sin(t * 3 + i)); x.fillStyle = brillo; x.fillRect(reflejoX * W - rw / 2 + Math.sin(t * 2 + i) * 6, py, rw, 2 + i / 8);
  }
};
D.ciudad = (y, color = '#0b0820', ventanas = 'rgba(255,210,120,', semilla = 3) => {
  let px = 0; x.fillStyle = color;
  while (px < W) { const w = W * (.03 + _r(px + semilla) * .05), h = H * (.08 + _r(px + 1 + semilla) * .3);
    x.fillStyle = color; x.fillRect(px, y * H - h, w, h + H);
    for (let wy = y * H - h + 10; wy < y * H - 8; wy += 16) for (let wx = px + 6; wx < px + w - 6; wx += 14) if (_r(wx * 3 + wy) > .55) { x.fillStyle = ventanas + (.4 + _r(wx + wy) * .5) + ')'; x.fillRect(wx, wy, 6, 8); }
    px += w + 2; }
};
D.isla = (cx, y, ancho, color = '#120b26') => { x.fillStyle = color; x.beginPath(); x.ellipse(cx * W, y * H, ancho * W, ancho * W * .18, 0, Math.PI, 0); x.fill(); };
D.faro = (cx, base, alto, t, luz = true) => {
  const px = cx * W, py = base * H, A = alto * H, w = A * .12;
  x.fillStyle = '#e9e4f0'; x.beginPath(); x.moveTo(px - w, py); x.lineTo(px - w * .6, py - A); x.lineTo(px + w * .6, py - A); x.lineTo(px + w, py); x.fill();
  x.fillStyle = '#c0283c'; for (let k = 0; k < 3; k++) { const y0 = py - A * (.2 + k * .27); x.fillRect(px - w * (1 - .4 * (.2 + k * .27)), y0, w * 2 * (1 - .4 * (.2 + k * .27)), A * .1); }
  x.fillStyle = '#2a2240'; x.fillRect(px - w * .8, py - A - w * .9, w * 1.6, w * .9);
  if (luz) { x.fillStyle = '#fff6c8'; x.fillRect(px - w * .5, py - A - w * .75, w, w * .6); D.haz(cx, (py - A - w * .45) / H, Math.sin(t * .8) * .9 + Math.PI * (Math.cos(t * .8) > 0 ? 0 : 1), .9, .12); }
};

// ---------- objetos y personajes (siluetas con detalle de color, estilo anime) ----------
D.personaje = (cx, base, alto, o = {}) => {
  // o: dir (1/-1), ropa, pelo, piel, capa (color), arma ('espada'|'cuchillo'|null), brilloArma, t, viento, pose ('quieto'|'alza'|'corre')
  const t = o.t || 0, d = o.dir || 1, s = alto * H / 100, viento = o.viento ?? 1;
  x.save(); x.translate(cx * W, base * H); x.scale(s * d, s);
  const sil = o.silueta;   // silueta = todo de un color (contraluz)
  const c = (col) => sil || col;
  if (o.capa) {   // capa ondeando
    x.fillStyle = c(o.capa); x.beginPath(); x.moveTo(-6, -78); x.lineTo(6, -78);
    for (let i = 0; i <= 10; i++) x.lineTo(8 + i * 2 * viento + Math.sin(t * 8 + i * .7) * 3 * viento, -78 + i * 7);
    for (let i = 10; i >= 0; i--) x.lineTo(-10 - i * 3 * viento + Math.sin(t * 8 + i * .7 + 1) * 3, -78 + i * 7 + 2);
    x.fill();
  }
  const corre = o.pose === 'corre', pz = corre ? Math.sin(t * 12) * 10 : 0;
  x.fillStyle = c(o.pantalon || '#23233a');   // piernas
  x.beginPath(); x.moveTo(-8, -46); x.lineTo(-2, -46); x.lineTo(-4 + pz * .6, 0); x.lineTo(-11 + pz * .6, 0); x.fill();
  x.beginPath(); x.moveTo(2, -46); x.lineTo(8, -46); x.lineTo(10 - pz * .6, 0); x.lineTo(3 - pz * .6, 0); x.fill();
  x.fillStyle = c(o.ropa || '#ff7a2f');   // torso
  x.beginPath(); x.moveTo(-11, -80); x.quadraticCurveTo(0, -84, 11, -80); x.lineTo(9, -44); x.lineTo(-9, -44); x.fill();
  const alza = o.pose === 'alza';   // brazos
  x.strokeStyle = c(o.ropa || '#ff7a2f'); x.lineWidth = 5.5; x.lineCap = 'round';
  x.beginPath(); x.moveTo(-9, -76); x.lineTo(-14, -60); x.lineTo(-12, -46); x.stroke();
  const mano = alza ? [6, -112] : [16, -50];
  x.beginPath(); x.moveTo(9, -76); x.lineTo(alza ? 12 : 15, alza ? -94 : -62); x.lineTo(mano[0], mano[1]); x.stroke();
  x.fillStyle = c(o.piel || '#f2c9a6'); x.beginPath(); x.arc(0, -92, 9, 0, 7); x.fill();   // cabeza
  x.fillStyle = c(o.pelo || '#1d1a2e'); x.beginPath();   // pelo en punta
  x.moveTo(-10, -92); for (let i = 0; i <= 6; i++) { const a = Math.PI + i / 6 * Math.PI; x.lineTo(Math.cos(a) * (14 + (i % 2) * 6) - (i % 2) * 5 * viento, -96 + Math.sin(a) * (12 + (i % 2) * 7)); } x.lineTo(10, -92); x.fill();
  if (o.gorro) { x.fillStyle = c(o.gorro); x.beginPath(); x.arc(0, -96, 10, Math.PI, 0); x.fill(); x.fillRect(-16 * 1, -97, 8, 3); }
  if (!sil && o.ojos !== false) { x.fillStyle = o.ojos || '#fff'; x.fillRect(2, -94, 4, 2.4); }
  if (o.arma) {   // arma en la mano
    x.save(); x.translate(mano[0], mano[1]); x.rotate(alza ? -Math.PI / 2 + .1 : -.5);
    const L = o.arma === 'espada' ? 46 : 20, col = o.colorArma || '#bff6ff';
    if (o.brilloArma) { x.shadowColor = col; x.shadowBlur = 25 * o.brilloArma; }
    x.fillStyle = '#3a2a20'; x.fillRect(-2, -3, 9, 6); x.fillStyle = '#8a8fa0'; x.fillRect(6, -6, 3, 12);
    x.fillStyle = col; x.beginPath(); x.moveTo(9, -3); x.lineTo(9 + L, 0); x.lineTo(9, 3); x.fill(); x.restore();
  }
  x.restore();
};
D.arma = (cx, cy, largo, ang, t, o = {}) => {   // arma grande en primer plano (espada, cuchillo, lanza) con brillo
  const col = o.color || '#7ff9ff';
  x.save(); x.translate(cx * W, cy * H); x.rotate(ang); const L = largo * H;
  x.shadowColor = col; x.shadowBlur = L * .15 * (.8 + .2 * Math.sin(t * 6));
  const g = x.createLinearGradient(0, -L * .03, 0, L * .03); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, col); g.addColorStop(1, o.oscuro || '#1d5a7a');
  x.fillStyle = g; x.beginPath(); x.moveTo(0, -L * .035);
  if (o.dentado) for (let i = 1; i <= 8; i++) x.lineTo(L * .75 * i / 8, -L * .035 - (i % 2) * L * .02); else x.lineTo(L * .75, -L * .035);
  x.lineTo(L, 0); x.lineTo(L * .75, L * .035); x.lineTo(0, L * .035); x.fill(); x.shadowBlur = 0;
  x.fillStyle = o.guarda || '#c9a24a'; x.fillRect(-L * .02, -L * .08, L * .03, L * .16);
  x.fillStyle = o.mango || '#3a2418'; x.fillRect(-L * .25, -L * .025, L * .23, L * .05);
  x.fillStyle = o.guarda || '#c9a24a'; x.beginPath(); x.arc(-L * .26, 0, L * .03, 0, 7); x.fill();
  x.restore();
};
D.tiburon = (cx, cy, largo, t, dir = 1, color = '#2b3a55') => {
  x.save(); x.translate(cx * W, cy * H); x.scale(dir * largo * W / 200, largo * W / 200);
  const ola = Math.sin(t * 5) * 6;
  x.fillStyle = color; x.beginPath(); x.moveTo(100, 0); x.quadraticCurveTo(40, -32, -60, -12); x.lineTo(-100, -40 + ola); x.lineTo(-88, 0); x.lineTo(-100, 34 + ola); x.lineTo(-60, 12); x.quadraticCurveTo(40, 30, 100, 0); x.fill();
  x.beginPath(); x.moveTo(10, -24); x.lineTo(-14, -62); x.lineTo(-24, -20); x.fill();   // aleta
  x.beginPath(); x.moveTo(20, 18); x.lineTo(-4, 44); x.lineTo(-10, 16); x.fill();
  x.save(); x.beginPath(); x.moveTo(100, 0); x.quadraticCurveTo(40, -32, -60, -12); x.lineTo(-60, 12); x.quadraticCurveTo(40, 30, 100, 0); x.clip();
  x.fillStyle = 'rgba(225,232,242,.85)'; x.beginPath(); x.moveTo(100, 2); x.quadraticCurveTo(30, 6, -60, 8); x.lineTo(-60, 40); x.lineTo(100, 40); x.fill(); x.restore();
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.5; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(52 - i * 6, -10); x.lineTo(48 - i * 6, 6); x.stroke(); }   // agallas
  x.fillStyle = '#000'; x.beginPath(); x.arc(70, -6, 3, 0, 7); x.fill();
  x.restore();
};
D.barco = (cx, base, ancho, t, o = {}) => {   // velero / barco fantasma (o.fantasma = true)
  x.save(); x.translate(cx * W, base * H + Math.sin(t * 1.5) * H * .005); x.rotate(Math.sin(t * 1.2) * .02); const s = ancho * W / 100; x.scale(s, s);
  const casco = o.fantasma ? 'rgba(120,255,170,.55)' : (o.casco || '#3a2418'), vela = o.fantasma ? 'rgba(150,255,190,.45)' : (o.vela || '#efe6d2');
  if (o.fantasma) { x.shadowColor = '#7dffb0'; x.shadowBlur = 30; }
  x.fillStyle = casco; x.beginPath(); x.moveTo(-50, -10); x.lineTo(50, -12); x.lineTo(38, 6); x.lineTo(-40, 6); x.fill();
  x.fillRect(-2, -80, 3, 70); x.fillRect(-30, -64, 2, 54); x.fillRect(26, -60, 2, 50);
  x.fillStyle = vela;
  for (const [mx, top, w] of [[0, -78, 26], [-29, -62, 18], [27, -58, 16]]) { x.beginPath(); x.moveTo(mx - w / 2, top); x.quadraticCurveTo(mx + 4, top + 15, mx - w / 2, top + 40); x.lineTo(mx + w / 2, top + 40); x.quadraticCurveTo(mx + w / 2 + 6, top + 15, mx + w / 2, top); x.fill(); }
  x.restore();
};
D.monstruo = (cx, cy, tam, t, ojos = '#ff2a4a', color = '#140a1e') => {   // silueta enorme con ojos que brillan
  x.save(); x.translate(cx * W, cy * H); const s = tam * H / 100; x.scale(s, s);
  x.fillStyle = color; x.beginPath(); x.moveTo(-60, 60); x.quadraticCurveTo(-55, -10, -30, -40); x.lineTo(-38, -70); x.lineTo(-18, -50); x.quadraticCurveTo(0, -58, 18, -50); x.lineTo(38, -70); x.lineTo(30, -40); x.quadraticCurveTo(55, -10, 60, 60); x.fill();
  for (const ex of [-14, 14]) { x.shadowColor = ojos; x.shadowBlur = 30; x.fillStyle = ojos; x.beginPath(); x.ellipse(ex, -24, 6, 3 + Math.abs(Math.sin(t * .7)) * 1.5, ex > 0 ? -.3 : .3, 0, 7); x.fill(); }
  x.restore();
};
D.fuego = (cx, base, alto, t, n = 30) => {
  x.save(); x.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const ph = (t * (1.2 + _r(i)) + _r(i + 3)) % 1, px = cx * W + (_r(i + 1) - .5) * alto * H * .5 * (1 - ph), py = base * H - ph * alto * H, r = alto * H * .12 * (1 - ph);
    x.fillStyle = `rgba(255,${120 + 120 * (1 - ph) | 0},40,${.6 * (1 - ph)})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
  x.restore();
};
D.explosion = (cx, cy, k, color = '255,200,120') => {   // k 0..1 = cuánto avanzó
  const R = (.1 + k * .6) * W; x.save(); x.globalCompositeOperation = 'screen';
  const g = x.createRadialGradient(cx * W, cy * H, 0, cx * W, cy * H, R); g.addColorStop(0, `rgba(255,255,255,${1 - k})`); g.addColorStop(.3, `rgba(${color},${.9 * (1 - k)})`); g.addColorStop(1, `rgba(${color},0)`);
  x.fillStyle = g; x.fillRect(cx * W - R, cy * H - R, R * 2, R * 2);
  x.strokeStyle = `rgba(255,255,255,${.8 * (1 - k)})`; x.lineWidth = W * .01 * (1 - k); x.beginPath(); x.arc(cx * W, cy * H, R * .7, 0, 7); x.stroke(); x.restore();
};
D.aura = (cx, cy, r, t, color = '255,120,255') => {
  x.save(); x.globalCompositeOperation = 'screen'; const R = r * H * (1 + .06 * Math.sin(t * 8));
  const g = x.createRadialGradient(cx * W, cy * H, 0, cx * W, cy * H, R); g.addColorStop(0, `rgba(${color},.7)`); g.addColorStop(1, `rgba(${color},0)`);
  x.fillStyle = g; x.fillRect(cx * W - R, cy * H - R, R * 2, R * 2); x.restore();
};
D.agua = (arriba = '#0d4a6b', abajo = '#020b1a') => {   // escena bajo el agua
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, arriba); g.addColorStop(1, abajo); x.fillStyle = g; x.fillRect(-W, -H, W * 3, H * 3);
};
D.fondoMarino = (y, color = '#2a2418', t = 0) => {
  D.montanas(y, color, 9, .06);
  for (let i = 0; i < 14; i++) { const px = _r(i + 20) * W, h = H * (.06 + _r(i + 21) * .12);   // algas
    x.strokeStyle = 'rgba(40,120,80,.8)'; x.lineWidth = W * .006; x.beginPath(); x.moveTo(px, y * H);
    for (let k = 1; k <= 6; k++) x.lineTo(px + Math.sin(t * 2 + i + k * .8) * W * .008 * k, y * H - h * k / 6); x.stroke(); }
};
D.jaula = (cx, base, alto, color = '#6b4a2a') => {
  const px = cx * W, py = base * H, A = alto * H, w = A * .8; x.save(); x.translate(px, py); x.rotate(-.12);
  x.strokeStyle = color; x.lineWidth = A * .03; x.strokeRect(-w / 2, -A, w, A);
  for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(-w / 2 + i * w / 6, -A); x.lineTo(-w / 2 + i * w / 6, 0); x.stroke(); }
  x.beginPath(); x.moveTo(-w / 2, -A / 2); x.lineTo(w / 2, -A / 2); x.stroke(); x.restore();
};
D.texto = (s, cx, cy, tam, color = '#fff') => { x.font = `${tam * H}px GTA`; x.textAlign = 'center'; x.fillStyle = color; x.fillText(s, cx * W, cy * H); };
