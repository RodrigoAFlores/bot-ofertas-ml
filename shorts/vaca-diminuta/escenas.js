// ESCENAS del reel "La vaca diminuta". Voz: Sebastián (ElevenLabs), a pedido de Rodrigo.
Object.assign(C, {
  vaca: "#f3dcc0", vacaC: "#fff3e2", vacaO: "#d9b48c", mancha: "#b8713f", manchaO: "#965729", hocico: "#f6a9a4", hocicoO: "#d97f80",
  cuerno: "#a88a62", pezuna: "#4a342a", oro: "#eda84a", oroC: "#fbd08a", oroO: "#c97f2b", crema: "#ffe6bd", nariz: "#2a1c1a",
});
const EMOJIS = "🐄😳🥛💪🏆👑📸🏡💕💬👆🔔⏩🇮🇳🇧🇩";
const RAFAGAS = [1];
// dibuja con otra paleta (otras vacas)
function conPaleta(pal, fn) { const b = {}; for (const k in pal) { b[k] = C[k]; C[k] = pal[k]; } fn(); Object.assign(C, b); }
const LECHERA = { vaca: "#f1f2f6", vacaC: "#ffffff", vacaO: "#c9cedb", mancha: "#2b2d3a", manchaO: "#1c1e29" };
const RANI = { vaca: "#fbf6ee", vacaC: "#ffffff", vacaO: "#ddd2c4", mancha: "#efe2d0", manchaO: "#c7b096" };

// ---------- campo de la India (capas con profundidad) ----------
function cieloCampo(c) {
  const g = c.createLinearGradient(0, 0, 0, 1300);
  g.addColorStop(0, "#58b4f0"); g.addColorStop(0.55, "#a9dcf7"); g.addColorStop(0.85, "#fdf0cf"); g.addColorStop(1, "#ffe0a3");
  c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
  const s = c.createRadialGradient(850, 640, 20, 850, 640, 460);
  s.addColorStop(0, "rgba(255,250,215,1)"); s.addColorStop(0.17, "rgba(255,244,190,0.75)"); s.addColorStop(1, "rgba(255,244,190,0)");
  c.fillStyle = s; c.fillRect(200, 0, 1400, 1300);
}
function nubes(c, t) {
  for (const [x, y, s] of [[160, 620, 1], [720, 500, 0.7], [1180, 760, 1.1], [-160, 860, 0.8]]) {
    c.save(); c.translate(x + t * 14, y); c.scale(s, s); c.fillStyle = "rgba(255,255,255,0.92)"; c.beginPath();
    for (const [a, b, r] of [[-90, 0, 46], [-30, -34, 62], [44, -22, 54], [100, 4, 40]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); }
    c.fill(); redondo(c, -134, -6, 272, 52, 26); c.fill(); c.restore();
  }
}
function palmera(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = "#9a6b41"; c.lineWidth = 26; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-20, -190, 26, -370); c.stroke();
  c.translate(26, -372); c.rotate(Math.sin(t * 1.3 + x) * 0.035);
  for (let i = 0; i < 8; i++) {
    c.save(); c.rotate(-2.95 + i * 0.41); c.fillStyle = i % 2 ? "#3f9d4b" : "#57b95a";
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(110, -62, 205, 34); c.quadraticCurveTo(100, 0, 0, 14); c.fill(); c.restore();
  }
  c.restore();
}
function colinas(c, t) {
  c.fillStyle = "#93cf8a"; c.beginPath(); c.moveTo(-900, 1500); for (let x = -900; x <= W + 900; x += 30) c.lineTo(x, 1130 + Math.sin(x * 0.0042 + 1) * 70); c.lineTo(W + 900, 1500); c.fill();
  palmera(c, 90, 1210, 0.8, t); palmera(c, 985, 1200, 0.95, t); palmera(c, 1130, 1215, 0.7, t);
  // casita con techo de paja
  c.fillStyle = "#f2c89a"; c.fillRect(520, 1105, 190, 120); c.fillStyle = "#8a5433"; redondo(c, 590, 1145, 50, 90, 14); c.fill();
  c.fillStyle = "#c98d45"; c.beginPath(); c.moveTo(480, 1122); c.lineTo(560, 1020); c.lineTo(670, 1020); c.lineTo(750, 1122); c.fill();
  c.fillStyle = "#74bd6c"; c.beginPath(); c.moveTo(-900, 1600); for (let x = -900; x <= W + 900; x += 30) c.lineTo(x, 1225 + Math.sin(x * 0.006) * 30); c.lineTo(W + 900, 1600); c.fill();
}
function prado(c, t) {
  const g = c.createLinearGradient(0, 1300, 0, H); g.addColorStop(0, "#8ed163"); g.addColorStop(1, "#4d9f45");
  c.fillStyle = g; c.beginPath(); c.moveTo(-900, H + 500); for (let x = -900; x <= W + 900; x += 30) c.lineTo(x, 1335 + Math.sin(x * 0.008) * 12); c.lineTo(W + 900, H + 500); c.fill();
  c.fillStyle = "#ecc98f"; c.beginPath(); c.ellipse(540, 1590, 1250, 105, 0, 0, 7); c.fill();
  c.fillStyle = "#f6dba9"; c.beginPath(); c.ellipse(540, 1578, 1180, 78, 0, 0, 7); c.fill();
  const r = rnd(21); c.lineCap = "round";
  for (let i = 0; i < 110; i++) {
    const x = r() * 2400 - 660, y = i % 3 ? 1715 + r() * 260 : 1365 + r() * 90, h = (y > 1600 ? 46 : 24) * (0.7 + r() * 0.6), v = Math.sin(t * 2 + x * 0.01) * 8;
    c.strokeStyle = r() > 0.5 ? "#3f9140" : "#a5df72"; c.lineWidth = y > 1600 ? 8 : 5;
    for (const d of [-14, 0, 14]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + d * 0.4, y - h * 0.6, x + d + v, y - h); c.stroke(); }
    if (i % 7 === 0) { c.fillStyle = i % 2 ? "#ffd43b" : "#ff8fb4"; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * 11, y - h - 8 + Math.sin(k * 1.257) * 11, 8, 0, 7); c.fill(); } c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y - h - 8, 6, 0, 7); c.fill(); }
  }
}
function polen(c, t) {
  const r = rnd(8);
  for (let i = 0; i < 34; i++) { const x = (r() * 1400 + t * 40) % 1400 - 160, y = 500 + r() * 1300 + Math.sin(t * 1.4 + i) * 26; c.fillStyle = `rgba(255,246,190,${0.35 + 0.4 * r()})`; c.beginPath(); c.arc(x, y, 3 + r() * 5, 0, 7); c.fill(); }
}

// círculo que se cierra o se abre (como iris del motor, sin la cuña que sale cuando está descentrado)
function circulo(c, p, x, y) { if (p >= 1) return; const R = Math.max(0, p) * 1500; c.fillStyle = "#0e1424"; c.beginPath(); c.rect(-10, -10, W + 20, H + 20); c.moveTo(x + R, y); c.arc(x, y, R, 0, Math.PI * 2, true); c.fill("evenodd"); }
// ---------- piezas comunes ----------
function pata(c, x, yCad, ancho, col, colPie, ang, alza) {
  c.save(); c.translate(x, -yCad); c.rotate(ang); const L = yCad - alza;
  c.fillStyle = col; c.beginPath(); c.ellipse(0, -14, ancho * 0.8, ancho * 0.95, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-ancho * 0.76, -8); c.quadraticCurveTo(-ancho * 0.5, L * 0.5, -ancho * 0.44, L - 6); c.lineTo(ancho * 0.44, L - 6); c.quadraticCurveTo(ancho * 0.5, L * 0.5, ancho * 0.76, -8); c.fill();
  c.fillStyle = colPie; redondo(c, -ancho * 0.52, L - 30, ancho * 1.1, 30, 11); c.fill();
  c.restore();
}
function ojoAnimal(c, x, y, r, e, parp) {
  if (e.ojos === "brillo") { estrellita(c, x, y, r * 1.6, 0, C.ama); estrellita(c, x, y, r * 0.8, 0.4, "#fff"); return; }
  if (e.ojos === "dormido") { c.strokeStyle = "#2b1a14"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.arc(x, y - r * 0.2, r * 0.85, 0.35, Math.PI - 0.35); c.stroke(); return; }
  c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x, y, r, r * 1.12, 0, 0, 7); c.fill();
  c.fillStyle = "#2b1a14"; c.beginPath(); c.arc(x + r * (e.mx ?? 0.25), y + r * (e.my ?? 0), r * 0.72, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x + r * (e.mx ?? 0.25) - r * 0.2, y + r * (e.my ?? 0) - r * 0.28, r * 0.26, 0, 7); c.fill();
  if (e.parpado > 0) { c.save(); c.beginPath(); c.ellipse(x, y, r + 2, r * 1.12 + 2, 0, 0, 7); c.clip(); c.fillStyle = parp; c.fillRect(x - r - 3, y - r * 1.2 - 3, r * 2 + 6, r * 2.5 * e.parpado); c.restore();
    if (e.parpado > 0.6) { const h = clamp(e.parpado, 0, 1), yy = y - r * 1.15 + r * 1.9 * h; c.strokeStyle = "#2b1a14"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(x - r * 0.88, yy - r * 0.1); c.quadraticCurveTo(x, yy + r * 0.38 * h, x + r * 0.88, yy - r * 0.1); c.stroke(); } }
}

// ---------- vaquita adulta (mira a la derecha; lomo a 400 del suelo) ----------
function vaca(c, x, y, s, e = {}, flip = false) {
  const f = (e.paso || 0) * Math.PI * 2, an = e.anda || 0, resp = e.resp || 0;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  c.fillStyle = "rgba(90,60,30,0.28)"; c.beginPath(); c.ellipse(10, 4, 235, 24, 0, 0, 7); c.fill();
  // cola
  c.save(); c.translate(-186, -330); c.rotate(e.cola || 0); c.strokeStyle = C.vacaO; c.lineWidth = 17; c.lineCap = "round"; c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(-58, 40, -44, 168); c.stroke();
  c.fillStyle = C.manchaO; c.beginPath(); c.ellipse(-44, 196, 21, 42, 0.05, 0, 7); c.fill(); c.restore();
  // patas lejanas
  pata(c, -112, 200, 56, C.vacaO, C.pezuna, Math.sin(f + 3.1) * 0.25 * an, 0); pata(c, 130, 200, 56, C.vacaO, C.pezuna, Math.sin(f) * 0.25 * an, 0);
  // ubre (es adulta)
  c.fillStyle = C.hocico; c.beginPath(); c.ellipse(-62, -152, 58, 40, 0, 0, 7); c.fill(); c.fillStyle = C.hocicoO; for (const u of [-88, -50]) { redondo(c, u, -124, 17, 30, 8); c.fill(); }
  // cuerpo con giba
  c.save(); c.translate(0, -160); c.scale(1, 1 + resp * 0.012); c.translate(0, 160);
  const cuerpo = new Path2D("M-196 -275 C-206 -365 -140 -378 -60 -366 C0 -358 34 -366 62 -388 C92 -412 136 -404 152 -366 C196 -352 214 -290 196 -232 C180 -170 120 -152 20 -146 C-70 -140 -188 -160 -196 -275Z");
  const g = c.createLinearGradient(0, -400, 0, -140); g.addColorStop(0, C.vacaC); g.addColorStop(0.55, C.vaca); g.addColorStop(1, C.vacaO);
  c.fillStyle = g; c.fill(cuerpo);
  c.save(); c.clip(cuerpo); c.fillStyle = C.mancha; c.beginPath(); c.ellipse(-140, -330, 92, 74, 0.4, 0, 7); c.fill(); c.beginPath(); c.ellipse(24, -232, 66, 48, -0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(-28, -208, 38, 32, 0, 0, 7); c.fill(); c.restore();
  c.restore();
  pata(c, -148, 215, 62, C.vaca, C.pezuna, Math.sin(f) * 0.25 * an, 0); pata(c, 92, 215, 62, C.vaca, C.pezuna, Math.sin(f + 3.1) * 0.25 * an, 0);
  // cuello con papada
  c.fillStyle = C.vaca; c.beginPath(); c.moveTo(112, -376); c.quadraticCurveTo(170, -470, 236, -452); c.lineTo(268, -352); c.quadraticCurveTo(232, -300, 214, -214); c.quadraticCurveTo(150, -190, 120, -250); c.fill();
  // collar y campana
  c.strokeStyle = "#e2453c"; c.lineWidth = 19; c.beginPath(); c.moveTo(150, -420); c.quadraticCurveTo(172, -330, 246, -318); c.stroke();
  c.save(); c.translate(214, -312); c.rotate(e.campana || 0); c.fillStyle = "#ffcf3d"; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-17, 34, -30, 48); c.lineTo(30, 48); c.quadraticCurveTo(17, 34, 17, 0); c.fill(); c.fillStyle = "#b9831c"; c.beginPath(); c.arc(0, 53, 9, 0, 7); c.fill(); c.restore();
  // cabeza
  c.save(); c.translate(224, -424); c.rotate(e.cabeza || 0);
  const oreja = (ox, oy, a, col) => { c.save(); c.translate(ox, oy); c.rotate(a + (e.oreja || 0)); c.fillStyle = col; c.beginPath(); c.ellipse(-46, 0, 54, 25, 0, 0, 7); c.fill(); c.fillStyle = C.hocico; c.beginPath(); c.ellipse(-46, 3, 36, 13, 0, 0, 7); c.fill(); c.restore(); };
  c.fillStyle = C.cuerno; for (const [hx, d] of [[30, 1], [-28, -1]]) { c.beginPath(); c.moveTo(hx - 15, -62); c.quadraticCurveTo(hx + d * 6 - 8, -104, hx + d * 26, -120); c.quadraticCurveTo(hx + d * 22 + 10, -84, hx + 15, -58); c.fill(); }
  c.fillStyle = C.vaca; c.beginPath(); c.ellipse(4, -8, 82, 76, 0, 0, 7); c.fill();
  c.fillStyle = C.vacaC; c.beginPath(); c.ellipse(30, -10, 30, 62, -0.25, 0, 7); c.fill();
  c.fillStyle = C.mancha; c.beginPath(); c.ellipse(-22, -16, 42, 44, 0.2, 0, 7); c.fill();
  const ma = e.mastica || 0; c.fillStyle = C.hocicoO; c.beginPath(); c.ellipse(56 + ma * 9, 50 + Math.abs(ma) * 7, 46, 32, 0.12, 0, 7); c.fill();
  if (e.pasto) { c.lineCap = "round"; c.lineWidth = 7; for (const [d, col] of [[0, "#4fae4a"], [12, "#7bcf5a"], [-10, "#3f9140"]]) { c.strokeStyle = col; c.beginPath(); c.moveTo(84, 58); c.quadraticCurveTo(120, 62 + d, 142 + ma * 10, 84 + d * 1.6); c.stroke(); } }
  c.fillStyle = C.hocico; c.beginPath(); c.ellipse(58, 34, 62, 43, 0.12, 0, 7); c.fill();
  c.fillStyle = C.hocicoO; c.beginPath(); c.ellipse(84, 20, 9, 12, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(46, 18, 8, 11, 0.3, 0, 7); c.fill();
  if (e.boca) { c.fillStyle = "#8c3540"; c.beginPath(); c.ellipse(66, 54, 20 * e.boca, 15 * e.boca, 0, 0, 7); c.fill(); }
  else if (!e.pasto) { c.strokeStyle = C.hocicoO; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.arc(64, 40, 24, 0.5, 2.4); c.stroke(); }
  c.fillStyle = C.mancha; c.beginPath(); c.ellipse(2, -74, 34, 20, -0.1, 0, 7); c.fill(); c.beginPath(); c.ellipse(16, -60, 17, 21, 0.3, 0, 7); c.fill();
  oreja(-52, -34, 0.12, C.mancha);
  ojoAnimal(c, -8, -14, 22, e, C.manchaO); ojoAnimal(c, 52, -20, 18, e, C.vacaO);
  c.strokeStyle = "#2b1a14"; c.lineWidth = 5; for (const a of [-2.5, -2.05, -1.6]) { c.beginPath(); c.moveTo(-8 + Math.cos(a) * 23, -14 + Math.sin(a) * 25); c.lineTo(-8 + Math.cos(a) * 36, -14 + Math.sin(a) * 38); c.stroke(); }
  c.fillStyle = "rgba(255,110,130,0.4)"; c.beginPath(); c.ellipse(-18, 26, 19, 11, 0, 0, 7); c.fill();
  if (e.corona) c.fillStyle = "#000"; if (e.corona) emoji(c, "👑", 4, -118, 130, e.corona, -0.08);
  c.restore(); c.restore();
}

// ---------- golden retriever (mira a la derecha; lomo a 480 del suelo, 60/51 más alto que la vaca) ----------
function golden(c, x, y, s, e = {}, flip = false) {
  const f = (e.paso || 0) * Math.PI * 2, an = e.anda || 0;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  c.fillStyle = "rgba(90,60,30,0.28)"; c.beginPath(); c.ellipse(0, 4, 225, 24, 0, 0, 7); c.fill();
  c.translate(0, -Math.abs(Math.sin(f)) * 9 * an);
  // cola de plumero
  c.save(); c.translate(-168, -425); c.rotate(e.cola || 0); c.fillStyle = C.oroO; c.beginPath(); c.moveTo(16, -18); c.bezierCurveTo(-60, -40, -120, -90, -150, -170); c.bezierCurveTo(-190, -70, -130, 50, 14, 34); c.fill();
  c.fillStyle = C.oroC; c.beginPath(); c.moveTo(-10, 8); c.bezierCurveTo(-80, -10, -124, -60, -146, -128); c.bezierCurveTo(-158, -50, -100, 24, -10, 22); c.fill(); c.restore();
  pata(c, -96, 285, 58, C.oroO, C.oroO, Math.sin(f + 3.1) * 0.32 * an, 0); pata(c, 122, 285, 54, C.oroO, C.oroO, Math.sin(f) * 0.32 * an, 0);
  const cuerpo = new Path2D("M-184 -385 C-190 -470 -130 -486 -60 -478 C20 -470 70 -486 130 -490 C200 -470 216 -380 190 -300 C172 -240 130 -222 90 -236 C30 -262 -20 -270 -70 -266 C-130 -240 -180 -290 -184 -385Z");
  const g = c.createLinearGradient(0, -490, 0, -220); g.addColorStop(0, C.oroC); g.addColorStop(0.45, C.oro); g.addColorStop(1, C.oroO);
  c.fillStyle = g; c.fill(cuerpo);
  // flecos del pecho y la panza
  c.fillStyle = C.crema; c.beginPath(); c.moveTo(206, -430); c.quadraticCurveTo(232, -330, 176, -226); c.lineTo(160, -262); c.lineTo(138, -222); c.lineTo(126, -270); c.quadraticCurveTo(170, -340, 160, -430); c.fill();
  pata(c, -138, 300, 68, C.oro, C.oroC, Math.sin(f) * 0.32 * an, 0); pata(c, 84, 295, 60, C.oro, C.oroC, Math.sin(f + 3.1) * 0.32 * an, 0);
  // cuello
  c.fillStyle = C.oro; c.beginPath(); c.moveTo(70, -470); c.quadraticCurveTo(120, -590, 164, -628); c.lineTo(258, -560); c.quadraticCurveTo(232, -470, 206, -392); c.quadraticCurveTo(130, -380, 70, -470); c.fill();
  c.strokeStyle = "#2d7dd2"; c.lineWidth = 22; c.lineCap = "round"; c.beginPath(); c.moveTo(112, -528); c.quadraticCurveTo(160, -468, 230, -478); c.stroke();
  c.fillStyle = "#ffd43b"; c.beginPath(); c.arc(202, -452, 19, 0, 7); c.fill();
  // cabeza
  c.save(); c.translate(200, -622); c.rotate(e.cabeza || 0);
  c.fillStyle = C.oro; c.beginPath(); c.ellipse(0, 0, 88, 80, 0, 0, 7); c.fill();
  c.fillStyle = C.oroC; c.beginPath(); c.ellipse(16, -38, 48, 32, 0.1, 0, 7); c.fill();
  if (e.lengua) { c.fillStyle = "#8c3540"; c.beginPath(); c.ellipse(74, 50, 34, 20, 0.15, 0, 7); c.fill(); c.fillStyle = "#ff7f93"; redondo(c, 62, 48, 34, 34 + 26 * e.lengua, 17); c.fill(); }
  c.fillStyle = C.crema; c.beginPath(); c.ellipse(76, 24, 64, 36, 0.08, 0, 7); c.fill();
  c.fillStyle = C.nariz; c.beginPath(); c.ellipse(124, 6, 23, 17, 0.1, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,0.6)"; c.beginPath(); c.ellipse(118, 0, 7, 4, 0, 0, 7); c.fill();
  c.strokeStyle = C.oroO; c.lineWidth = 6; c.beginPath(); c.moveTo(118, 34); c.quadraticCurveTo(84, 62, 36, 42); c.stroke();
  ojoAnimal(c, 30, -16, 20, e, C.oroO);
  c.strokeStyle = C.oroO; c.lineWidth = 8; c.beginPath(); const ce = (e.ceja || 0) * 14; c.moveTo(14, -46 - ce); c.quadraticCurveTo(32, -58 - ce, 50, -46 - ce); c.stroke();
  c.save(); c.translate(-34, -44); c.rotate(e.oreja || 0); c.fillStyle = C.oroO; c.beginPath(); c.moveTo(-26, -8); c.bezierCurveTo(10, -40, 44, -10, 30, 44); c.bezierCurveTo(24, 104, -10, 128, -34, 102); c.bezierCurveTo(-60, 70, -52, 20, -26, -8); c.fill(); c.restore();
  c.restore(); c.restore();
}
function polvo(c, x, y, tau) { if (tau <= 0 || tau > 0.7) return; const r = rnd(5); for (let i = 0; i < 12; i++) { const p = salida(tau / 0.7); c.fillStyle = `rgba(240,214,165,${0.8 * (1 - tau / 0.7)})`; c.beginPath(); c.arc(x + (r() - 0.5) * 420 * p, y - r() * 90 * p, 14 + r() * 34 * p, 0, 7); c.fill(); } }

// =====================================================================
// ESCENA 1 — gancho: la vaquita sola; entra el golden y es más alto; congelado en "perro"
// =====================================================================
const S1 = { adulta: 1.2, entra: 1.55, para: 2.85, perro: 3.88 };
function escena1(c, t) {
  const v = t - VO[0], hielo = v > S1.perro, pc = v - S1.perro;
  const tA = hielo ? VO[0] + S1.perro : t, a = tA - VO[0];
  const SUELO = 1575, ES = 0.86, XV = 268, XG0 = 1500, XG = 812;
  const abre = suave((v - S1.entra) / 0.95), cam = {
    x: lerp(XV + 25, 540, abre) + sacudida(v - S1.para, 14, 8, 18), y: lerp(1290, 1150, abre),
    z: lerp(1.5 + 0.1 * suave(t / 1.7), 1, abre) + (hielo ? 0.05 * salida(pc / 0.25) : 0) };
  const pE = clamp((a - S1.entra) / (S1.para - S1.entra), 0, 1), xg = lerp(XG0, XG, salida(pE) * 0.35 + pE * 0.65), quieto = a - S1.para;
  const mira = suave((a - 2.1) / 0.35), sorp = suave((a - S1.para) / 0.2), parp = Math.max(ventana(a, 0.55, 0.75, 0.08, 0.08), ventana(a, 3.2, 3.38, 0.07, 0.07));
  conCamara(c, cam, [
    [0.15, () => cieloCampo(c)], [0.25, () => nubes(c, tA)], [0.5, () => colinas(c, tA)],
    [1, () => {
      prado(c, tA);
      if (hielo) {
        // líneas de altura detrás de los animales (lomo de cada uno) y flecha con la diferencia
        const p = salida(pc / 0.3), yV = SUELO - 404 * ES, yG = SUELO - 8 - 488 * ES;
        c.lineCap = "round";
        for (const [y, x0, x1, col] of [[yV, 25, 560, "#ffffff"], [yG, 1055, 25, C.ama]]) for (const [an, co] of [[20, C.tinta], [11, col]]) { c.setLineDash([30, 22]); c.strokeStyle = co; c.lineWidth = an; c.beginPath(); c.moveTo(x0, y); c.lineTo(lerp(x0, x1, p), y); c.stroke(); }
        c.setLineDash([]);
        const q = resorte(pc - 0.22, 9, 16);
        if (q > 0) { c.save(); c.translate(250, (yV + yG) / 2); c.scale(q, q); for (const [an, co] of [[22, C.tinta], [11, C.rojo]]) { c.strokeStyle = co; c.lineWidth = an; c.lineJoin = "round"; c.beginPath(); c.moveTo(0, -24); c.lineTo(0, 24); c.moveTo(-14, -12); c.lineTo(0, -27); c.lineTo(14, -12); c.moveTo(-14, 12); c.lineTo(0, 27); c.lineTo(14, 12); c.stroke(); } c.restore(); }
      }
      golden(c, xg, SUELO - 8, ES, { anda: 1 - suave(quieto / 0.12), paso: tA * 2.3, cola: Math.sin(tA * 17) * 0.24, cabeza: 0.05 + 0.27 * suave((quieto - 0.12) / 0.3) + sacudida(quieto, 0.1), oreja: Math.sin(tA * 14) * 0.12 * (1 - suave(quieto / 0.3)) + sacudida(quieto, 0.4), lengua: 0.6 + 0.4 * Math.sin(tA * 16), my: 0.25 * suave(quieto / 0.3), ceja: suave((quieto - 0.3) / 0.2) }, true);
      polvo(c, xg - 60, SUELO, quieto);
      vaca(c, XV, SUELO, ES, { resp: Math.sin(tA * 4), cola: Math.sin(tA * 3.4) * 0.22, campana: Math.sin(tA * 5) * 0.12 + sacudida(a - 2.1, 0.5, 4, 16), cabeza: Math.sin(tA * 3) * 0.035 * (1 - mira) - 0.3 * mira + sacudida(a - 2.1, 0.14), oreja: Math.sin(tA * 6) * 0.09 + sacudida(a - S1.para, 0.5), parpado: parp, mx: 0.25, my: -0.22 * mira, boca: sorp });
    }],
    [1.35, () => polen(c, tA)],
  ]);
  vineta(c, 0.35);
  if (hielo) {
    destello(c, 0.9 - pc * 4.5);
    for (let i = 0; i < 8; i++) { const an = i * 0.785 + pc * 0.8, R = 1 + 0.12 * Math.sin(pc * 9 + i); estrellita(c, 540 + Math.cos(an) * 440 * R, 1130 + Math.sin(an) * 520 * R, 30 * clamp(pc * 5, 0, 1), pc * 4, i % 2 ? C.ama : "#ffffff"); }
  }
  titulo(c, ["¡ES ADULTA!", "🐄😳"], 330, VO[0] + S1.adulta, t, 150);
  if (t < 0.18) destello(c, 1 - t / 0.18, "0,0,0");
}


// =====================================================================
// ESCENA 2 — la vaca lechera gigante; la cámara baja y para en seco en la Punganur
// =====================================================================
const S2 = { mide: 2.0, baja: 3.2, punga: 4.8, metro: 7.0 };
function cruzaVaca(c, p) { // la vaca lechera pasa pegada a la cámara y tapa la pantalla (p: 0 → 1 tapa, 1 → 2 se va)
  if (p <= 0 || p >= 2) return;
  conPaleta(LECHERA, () => vaca(c, lerp(-4200, 5300, p / 2), 3330, 9, { paso: p * 0.5, anda: 0.5 }, false));
}
function escena2(c, t) {
  const v = t - VO[1], SUELO = 1575, XL = 420, XP = 1270, frena = v - S2.punga;
  const sube = suave((v - 0.15) / 1.5), b = v < S2.baja ? 0 : clamp((v - S2.baja) / (S2.punga - S2.baja), 0, 1), bj = b * b * (3 - 2 * b);
  const cam = { x: lerp(lerp(470, 440, sube), 1040, bj) + sacudida(frena, 22, 8, 17), y: lerp(lerp(1400, 1060, sube), 1015, bj), z: lerp(lerp(1.5, 0.82, sube), 1.0, bj) + 0.04 * suave((v - S2.metro + 0.4) / 0.6) };
  const mira = suave((v - S2.punga + 0.5) / 0.5);
  conCamara(c, cam, [
    [0.15, () => cieloCampo(c)], [0.25, () => nubes(c, t)], [0.5, () => colinas(c, t)],
    [1, () => {
      prado(c, t);
      conPaleta(LECHERA, () => vaca(c, XL, SUELO - 20, 2.15, { resp: Math.sin(t * 2.5), cola: Math.sin(t * 2.2) * 0.2, cabeza: 0.04 * Math.sin(t * 2) + 0.42 * mira, oreja: Math.sin(t * 5) * 0.08, campana: Math.sin(t * 4) * 0.1, my: 0.3 * mira, parpado: ventana(t, 1.9, 2.1, 0.08, 0.08) }));
      if (b > 0) vaca(c, XP + 40 + 620 * (1 - bj), SUELO + 25, 1.24, { anda: 1 - suave(frena / 0.1 + 1), paso: t * 2, resp: Math.sin(t * 4), cola: Math.sin(t * 3.6) * 0.25, cabeza: -0.24 + Math.sin(t * 2.8) * 0.04 + sacudida(frena, 0.12), oreja: Math.sin(t * 6) * 0.1 + sacudida(frena, 0.4), campana: Math.sin(t * 5) * 0.12, my: -0.25, parpado: ventana(v, 5.6, 5.8, 0.08, 0.08) }, true);
      // regla vertical de la vaca grande
      const p = salida((v - S2.mide) / 0.4);
      if (p > 0 && b < 0.6) { const y1 = SUELO - 20, y0 = y1 - 400 * 2.15; for (const [an, co] of [[24, C.tinta], [12, C.ama]]) { c.strokeStyle = co; c.lineWidth = an; c.lineCap = "round"; c.beginPath(); c.moveTo(-140, y1); c.lineTo(-140, lerp(y1, y0, p)); c.moveTo(-180, y1); c.lineTo(-100, y1); if (p > 0.95) { c.moveTo(-180, y0); c.lineTo(-100, y0); } c.stroke(); } }
    }],
    [1.35, () => polen(c, t)],
  ]);
  vineta(c, 0.35);
  if (v < S2.baja + 0.35) etiqueta(c, "CASI 1,5 METROS", 540, 1640, t, VO[1] + S2.mide + 0.1, C.ama, "#16203a", 76);
  titulo(c, ["VACA PUNGANUR"], 250, VO[1] + S2.punga, t, 128, [C.ama]);
  etiqueta(c, "INDIA 🇮🇳", 850, 380, t, VO[1] + S2.punga + 0.55, "#ffffff", "#e2703a", 60, 0.04);
  etiqueta(c, "¡MENOS DE 1 METRO!", 600, 1660, t, VO[1] + S2.metro, "#ffffff", C.rojo, 78);
  cruzaVaca(c, clamp((t - (DUR[1] - 0.5)) / 0.5, 0, 1)); destello(c, (t - (DUR[1] - 0.22)) / 0.2);
}

// =====================================================================
// ESCENA 3 — ¿da leche? primer plano masticando, ojos de estrella, botellas, forzuda
// =====================================================================
const S3 = { si: 1.15, dos: 2.45, b1: 2.72, b2: 3.08, b3: 3.42, chiqui: 4.36, trab: 5.56 };
function botella(c, x, y, s, lleno = 1, alfa = 1) {
  if (s <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = alfa;
  const f = new Path2D("M-34 -300 L34 -300 L34 -236 C40 -196 78 -190 78 -140 L78 -26 C78 -8 66 0 50 0 L-50 0 C-66 0 -78 -8 -78 -26 L-78 -140 C-78 -190 -40 -196 -34 -236Z");
  c.fillStyle = "rgba(190,225,245,0.55)"; c.fill(f);
  c.save(); c.clip(f); c.fillStyle = "#ffffff"; c.fillRect(-90, -225 * lleno, 180, 230); c.restore();
  c.strokeStyle = "#5b8fc0"; c.lineWidth = 9; c.lineJoin = "round"; if (lleno < 1) c.setLineDash([22, 14]); c.stroke(f); c.setLineDash([]);
  c.fillStyle = "#e2453c"; redondo(c, -44, -334, 88, 42, 12); c.fill();
  c.fillStyle = "#3d7fd0"; redondo(c, -62, -122, 124, 66, 12); c.fill(); c.font = "700 46px Fredoka"; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("1 L", 0, -72); c.textAlign = "left";
  c.fillStyle = "rgba(255,255,255,0.75)"; redondo(c, -62, -190, 13, 58, 6); c.fill(); c.restore();
}
function escena3(c, t) {
  const v = t - VO[2], SUELO = 1575;
  const fondo = () => [[0.15, () => cieloCampo(c)], [0.25, () => nubes(c, t)], [0.5, () => colinas(c, t)]];
  if (v < S3.si) {
    // primer plano comiendo pasto
    const z = 2.05 + 0.18 * salida(t / 1.5);
    conCamara(c, { x: 640, y: 1060, z, rot: -0.02 }, [...fondo(), [1, () => { prado(c, t); vaca(c, 400, SUELO, 1.15, { mastica: Math.sin(t * 13), pasto: true, cabeza: 0.06 + 0.1 * Math.sin(t * 3.2), oreja: Math.sin(t * 9) * 0.16, parpado: ventana(t, 0.75, 0.95, 0.07, 0.07), campana: Math.sin(t * 6) * 0.15 }); }]]);
    vineta(c, 0.35); cruzaVaca(c, 1 + t / 0.5); destello(c, 1 - t / 0.25); return;
  }
  if (v < S3.dos) {
    const q = v - S3.si, salto = Math.abs(Math.sin(q * 7.5)) * 70 * clamp(1 - q / 1.3, 0, 1);
    conCamara(c, { x: 560, y: 1200, z: 1.2 + 0.1 * salida(q / 0.3) }, [...fondo(), [1, () => {
      prado(c, t);
      c.save(); c.translate(560, 1250); c.rotate(t * 0.5); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = "rgba(255,244,170,0.4)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(1100, -90); c.lineTo(1100, 90); c.fill(); } c.restore();
      vaca(c, 510, SUELO - salto, 1.2, { ojos: "brillo", boca: 1, cabeza: -0.1 + Math.sin(t * 9) * 0.05, cola: Math.sin(t * 12) * 0.45, oreja: Math.sin(t * 14) * 0.25, campana: Math.sin(t * 16) * 0.5 });
    }]]);
    vineta(c, 0.35); destello(c, 0.8 - q * 6);
  } else if (v < S3.chiqui) {
    const q = v - S3.dos;
    conCamara(c, { x: 540, y: 1165, z: 1 + 0.05 * suave(q / 1.8) }, [...fondo(), [1, () => {
      prado(c, t);
      vaca(c, 262, SUELO, 0.86, { mastica: Math.sin(t * 9) * 0.6, cabeza: 0.05 + 0.06 * Math.sin(t * 3) + sacudida(v - S3.b1 - 0.22, 0.12) + sacudida(v - S3.b2 - 0.22, 0.12), cola: Math.sin(t * 4) * 0.25, mx: 0.35, oreja: sacudida(v - S3.b1 - 0.22, 0.4) });
      [[S3.b1, 632, 1], [S3.b2, 792, 1], [S3.b3, 952, 0.5]].forEach(([t0, x, ll], i) => {
        const tau = v - t0; if (tau <= 0) return;
        const cae = clamp(tau / 0.22, 0, 1), y = lerp(500, SUELO + 12, cae * cae) - (tau > 0.22 ? Math.abs(sacudida(tau - 0.22, 60, 7, 12)) : 0), ap = sacudida(tau - 0.22, 0.14, 9, 20);
        c.fillStyle = "rgba(90,60,30,0.25)"; c.beginPath(); c.ellipse(x, SUELO + 14, 80 * cae, 13, 0, 0, 7); c.fill();
        c.save(); c.translate(x, y); c.scale(1 + ap, 1 - ap); botella(c, 0, 0, 0.92, ll, i === 2 ? 0.75 : 1); c.restore();
      });
    }], [1.35, () => polen(c, t)]]);
    vineta(c, 0.35); destello(c, 0.7 - q * 7);
    etiqueta(c, "2 A 3 LITROS AL DÍA", 560, 1740, t, VO[2] + S3.b3 + 0.05, "#ffffff", "#2d7dd2", 74);
  } else {
    const q = v - S3.trab, fuerte = q > 0, g = v - S3.chiqui;
    const z = fuerte ? 1.0 + 0.32 * rebote(q / 0.3) : lerp(1.05, 0.9, salida(g / 0.5));
    conCamara(c, { x: 540, y: fuerte ? 1230 : 1180, z, rot: fuerte ? sacudida(q, 0.03, 6, 22) : 0 }, [...fondo(), [1, () => {
      prado(c, t);
      if (fuerte) { c.save(); c.translate(540, 1300); c.rotate(-t * 0.5); for (let i = 0; i < 14; i++) { c.rotate(Math.PI / 7); c.fillStyle = "rgba(255,212,59,0.42)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(1200, -85); c.lineTo(1200, 85); c.fill(); } c.restore(); }
      const s = fuerte ? 1.08 : 0.72;
      vaca(c, fuerte ? 510 : 520, SUELO, s, fuerte ? { ojos: "brillo", cabeza: -0.18 + Math.sin(t * 7) * 0.03, resp: 2.5, cola: Math.sin(t * 8) * 0.3, campana: sacudida(q, 0.7, 3, 14) } : { cabeza: 0.1 + Math.sin(t * 3) * 0.05, my: 0.1, cola: Math.sin(t * 5) * 0.25, parpado: ventana(g, 0.45, 0.62, 0.07, 0.07) });
    }]]);
    vineta(c, 0.35); destello(c, 0.7 - g * 7); if (fuerte) destello(c, 0.6 - q * 6);
    if (!fuerte) etiqueta(c, "CHIQUITITA…", 540, 900, t, VO[2] + S3.chiqui + 0.08, C.ama, "#16203a", 74);
    if (fuerte) { emoji(c, "💪", 215, 830, 230, resorte(q - 0.1, 8, 16), 0.1 + Math.sin(t * 9) * 0.1); etiqueta(c, "¡PERO TRABAJADORA!", 540, 1745, t, VO[2] + S3.trab + 0.1, "#ffffff", "#27a55a", 76); }
  }
  titulo(c, ["¡SÍ DA", "LECHE! 🥛💪"], 270, VO[2] + S3.si + 0.05, t, 140);
  destello(c, (t - (DUR[2] - 0.4)) / 0.4, "255,253,246");
}

// =====================================================================
// ESCENA 4 — Rani: silueta, revelación, regla hasta 51 cm, corona y confeti, iris
// =====================================================================
const S4 = { rani: 3.05, bang: 4.16, regla: 5.3, cm: 5.95, record: 7.9 };
function silla(c, x, y) { // silla común (asiento a 45 cm): da la escala. 7,84 px por cm
  c.fillStyle = "#7a4a28"; for (const dx of [-120, 96]) { redondo(c, x + dx, y - 345, 26, 345, 8); c.fill(); }
  c.fillStyle = "#8f5a33"; redondo(c, x + 92, y - 720, 34, 400, 12); c.fill(); redondo(c, x - 128, y - 720, 34, 400, 12); c.fill();
  c.fillStyle = "#a96d40"; for (const dy of [-700, -600, -500]) { redondo(c, x - 110, y + dy, 220, 48, 14); c.fill(); }
  c.fillStyle = "#c58550"; redondo(c, x - 146, y - 372, 292, 44, 16); c.fill();
}
function confeti(c, tau, n = 90) { if (tau <= 0) return; const r = rnd(44), cs = [C.ama, C.rosa, "#4cc3ff", "#5fd37a", "#ff7a3b"]; for (let i = 0; i < n; i++) { const x = r() * W + Math.sin(tau * 3 + i) * 40, y = -120 - r() * 900 + tau * (620 + r() * 420), a = tau * (3 + r() * 6) + i; c.save(); c.translate(x, y); c.rotate(a); c.scale(1, Math.cos(a * 1.7)); c.fillStyle = cs[i % 5]; c.fillRect(-13, -8, 26, 16); c.restore(); } }
function escena4(c, t) {
  const v = t - VO[3], SUELO = 1575, XR = 370, visto = v > S4.rani, q = v - S4.rani, luz = suave((v - S4.cm) / 0.35), rec = v - S4.record;
  const cerca = rec > 0 ? rebote(rec / 0.35) : 0;
  const cam = { x: lerp(lerp(470, 540, suave(q / 0.6)), 500, cerca), y: lerp(1190, 1230, cerca), z: visto ? lerp(1.42, 1.0, salida(q / 0.6)) + 0.05 * suave((v - 4) / 3) + 0.16 * cerca : lerp(1.12, 1.42, suave(t / 3.2)) };
  conCamara(c, cam, [
    [0.15, () => cieloCampo(c)], [0.25, () => nubes(c, t)], [0.5, () => colinas(c, t)],
    [1, () => {
      prado(c, t);
      const os = lerp(0.66, 0.36, suave(q / 0.4)); c.fillStyle = `rgba(24,16,58,${os})`; c.fillRect(-1500, -1500, 5000, 5500);
      // foco y rayos
      const g = c.createRadialGradient(XR, 1330, 40, XR, 1330, 620); g.addColorStop(0, `rgba(255,240,180,${0.5 + 0.35 * luz})`); g.addColorStop(1, "rgba(255,240,180,0)"); c.fillStyle = g; c.fillRect(-600, 500, 2200, 1500);
      if (luz > 0) { c.save(); c.translate(XR, 1330); c.rotate(t * 0.45); for (let i = 0; i < 14; i++) { c.rotate(Math.PI / 7); c.fillStyle = `rgba(255,226,110,${0.3 * luz})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(1300, -95); c.lineTo(1300, 95); c.fill(); } c.restore(); }
      if (visto) { c.save(); c.globalAlpha = suave(q / 0.4); silla(c, 915, SUELO + 6); c.restore(); }
      c.save(); if (!visto) c.filter = "brightness(0.07)";
      conPaleta(RANI, () => vaca(c, XR, SUELO, 1, { resp: Math.sin(t * 4), cabeza: Math.sin(t * 2.6) * 0.05 + sacudida(q, 0.15) - 0.12 * cerca, cola: Math.sin(t * 3.4) * 0.24, oreja: Math.sin(t * 6) * 0.1 + sacudida(q, 0.4), campana: Math.sin(t * 5) * 0.14 + sacudida(rec, 0.6, 3, 14), parpado: Math.max(ventana(v, 3.7, 3.88, 0.07, 0.07), ventana(v, 7.2, 7.4, 0.07, 0.07)), boca: rec > 0 ? 1 : 0, corona: rec > 0 ? resorte(rec, 7, 14) : 0 }));
      c.restore();
      // regla hasta el lomo
      const p = salida((v - S4.regla) / (S4.cm - S4.regla));
      if (p > 0) { const h = 402 * p, x = 96; c.fillStyle = C.tinta; redondo(c, x - 40, SUELO - h - 8, 80, h + 16, 14); c.fill(); c.fillStyle = C.ama; redondo(c, x - 32, SUELO - h, 64, h, 10); c.fill(); c.strokeStyle = C.tinta; c.lineWidth = 5; for (let k = 1; k * 39.2 < h; k++) { c.beginPath(); c.moveTo(x - 32, SUELO - k * 39.2); c.lineTo(x - (k % 2 ? 8 : -8), SUELO - k * 39.2); c.stroke(); }
        if (p >= 0.98) { c.strokeStyle = "#fff"; c.lineWidth = 9; c.setLineDash([24, 18]); c.beginPath(); c.moveTo(x + 44, SUELO - 402); c.lineTo(1000, SUELO - 402); c.stroke(); c.setLineDash([]); } }
    }],
    [1.35, () => polen(c, t)],
  ]);
  vineta(c, visto ? 0.4 : 0.75);
  if (visto) destello(c, 0.85 - q * 4);
  if (v > S4.cm) destello(c, 0.4 - (v - S4.cm) * 3, "255,244,190");
  if (v < S4.cm - 0.1) { etiqueta(c, "RANI", 540, 330, t, VO[3] + S4.rani + 0.05, C.ama, "#16203a", 150, -0.03); etiqueta(c, "BANGLADÉS 🇧🇩", 600, 500, t, VO[3] + S4.bang, "#ffffff", "#0b7a55", 66, 0.03); }
  titulo(c, ["RANI:", "51 CM 🏆"], 280, VO[3] + S4.cm, t, 160);
  if (v > S4.cm && rec < 0) etiqueta(c, "SILLA NORMAL", 885, 800, t, VO[3] + S4.cm + 0.5, "#ffffff", "#16203a", 46, 0);
  etiqueta(c, "¡LA MÁS BAJITA JAMÁS REGISTRADA!", 540, 1745, t, VO[3] + S4.record + 0.3, C.ama, "#16203a", 52, -0.03);
  confeti(c, rec);
  const pi = (DUR[3] - t) / 0.5; if (pi < 1) circulo(c, pi * pi, W / 2 + (XR + 224 - cam.x) * cam.z, H / 2 + (SUELO - 424 - cam.y) * cam.z);
}

// =====================================================================
// ESCENA 5 — el giro: multitud en cámara rápida con flashes; ella mastica tan tranquila
// =====================================================================
const S5 = { famosa: 0.96, miles: 2.1, ella: 5.0, tranq: 6.0 };
function persona(c, x, y, s, k, t, cel) {
  const r = rnd(k * 7919 * 131 + 4241); for (let i = 0; i < 5; i++) r(); const ropa = ["#e2453c", "#2d7dd2", "#27a55a", "#f0932b", "#8e5bd0", "#e84f93", "#17a2a2"][Math.floor(r() * 7)], piel = ["#8a5636", "#a86c45", "#c68a5e", "#70432a", "#e0ab82"][Math.floor(r() * 5)], pelo = ["#1d1512", "#2e1f18", "#4a3022"][Math.floor(r() * 3)], largo = r() > 0.5;
  const bob = Math.sin(t * (5 + r() * 3) + k) * 9;
  c.save(); c.translate(x, y + bob); c.scale(s, s);
  if (largo) { c.fillStyle = pelo; redondo(c, -88, -760, 176, 230, 80); c.fill(); }
  c.fillStyle = ropa; c.beginPath(); c.moveTo(-128, 0); c.lineTo(-136, -420); c.quadraticCurveTo(-130, -540, -40, -548); c.lineTo(40, -548); c.quadraticCurveTo(130, -540, 136, -420); c.lineTo(128, 0); c.fill();
  c.fillStyle = "rgba(255,255,255,0.22)"; for (const yy of [-330, -210]) c.fillRect(-132, yy, 264, 22);
  c.fillStyle = piel; redondo(c, -28, -590, 56, 70, 20); c.fill(); c.beginPath(); c.ellipse(0, -660, 78, 88, 0, 0, 7); c.fill();
  c.fillStyle = pelo; c.beginPath(); c.arc(0, -676, 84, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(30, -716, -82, -668); c.fill();
  c.fillStyle = "#1a1210"; for (const dx of [-28, 28]) { c.beginPath(); c.ellipse(dx, -652, 9, 12, 0, 0, 7); c.fill(); }
  c.fillStyle = "#7c2b2b"; c.beginPath(); c.arc(0, -622, 24, 0, Math.PI); c.fill(); c.fillStyle = "#fff"; c.fillRect(-18, -622, 36, 8);
  // brazos con celular
  c.strokeStyle = ropa; c.lineWidth = 52; c.lineCap = "round"; c.lineJoin = "round"; const lado = k % 2 ? 1 : -1;
  c.beginPath(); c.moveTo(lado * 112, -450); c.lineTo(lado * 176, -540 - cel * 20); c.stroke(); c.strokeStyle = piel; c.lineWidth = 40; c.beginPath(); c.moveTo(lado * 176, -540 - cel * 20); c.lineTo(lado * 150, -690 - cel * 40); c.stroke();
  c.fillStyle = "#20242f"; redondo(c, lado * 150 - 36, -800 - cel * 40, 72, 126, 13); c.fill(); c.fillStyle = "#6d7690"; c.beginPath(); c.arc(lado * 150 - 14, -780 - cel * 40, 11, 0, 7); c.fill();
  c.restore();
  return [x + lado * 150 * s, y + bob - (780 + cel * 40) * s];
}
function escena5(c, t) {
  const v = t - VO[4], SUELO = 1600, SR = 0.66;
  const fondo = [[0.15, () => cieloCampo(c)], [0.25, () => nubes(c, v > S5.miles && v < S5.ella ? t * 6 : t)], [0.5, () => colinas(c, t)]];
  if (v < S5.ella) {
    const tl = v > S5.miles, z = lerp(1.75, 1.0, suave((v - 0.5) / 1.5)) + 0.05 * suave((v - 3) / 2);
    const cam = { x: 540, y: lerp(1400, 1150, suave((v - 0.5) / 1.5)), z }, fl = [];
    conCamara(c, cam, [...fondo, [1, () => {
      prado(c, t);
      const pos = []; for (let i = 0; i < 9; i++) pos.push([-60 + i * 150, 1465, 0.86, i]); for (let i = 0; i < 8; i++) pos.push([-10 + i * 157, 1560, 0.94, i + 20]);
      const orden = (k) => (k * 7) % 17;
      pos.forEach(([x, y, s, k], i) => {
        const t0 = i % 5 === 2 ? 0.1 + orden(i) * 0.05 : S5.miles - 0.2 + orden(i) * 0.12, tau = v - t0; if (tau <= 0) return;
        const p = rebote(tau / 0.35), h = persona(c, x, y, s * Math.max(0.01, p), k, tl ? t * 2 : t, 0.5 + 0.5 * Math.sin(t * 4 + k)); fl.push([...h, k]);
      });
      // cordón delante del público
      c.strokeStyle = "#c62f3a"; c.lineWidth = 20; c.lineCap = "round"; for (let i = -1; i < 5; i++) { c.beginPath(); c.moveTo(i * 270, 1420); c.quadraticCurveTo(i * 270 + 135, 1490, (i + 1) * 270, 1420); c.stroke(); }
      for (let i = -1; i < 6; i++) { c.fillStyle = "#e0b040"; redondo(c, i * 270 - 13, 1405, 26, 190, 10); c.fill(); c.beginPath(); c.arc(i * 270, 1400, 23, 0, 7); c.fill(); }
      // alfombra y Rani
      c.fillStyle = "#c62f3a"; c.beginPath(); c.ellipse(540, 1625, 400, 60, 0, 0, 7); c.fill(); c.fillStyle = "#e2505a"; c.beginPath(); c.ellipse(540, 1618, 360, 46, 0, 0, 7); c.fill();
      conPaleta(RANI, () => vaca(c, 525, SUELO + 20, SR, { corona: 1, mastica: Math.sin(t * 6), pasto: true, cabeza: 0.03 * Math.sin(t * 2), cola: Math.sin(t * 3) * 0.22, oreja: Math.sin(t * 5) * 0.08, parpado: (t % 1.7) > 1.5 ? 1 : 0.18 }));
      // flashes de los celulares
      for (const [x, y, k] of fl) { const f = (t * 2.3 + k * 0.37) % 1; if (f < 0.16 && v > 1.2) { const a = 1 - f / 0.16; c.globalAlpha = a; const g = c.createRadialGradient(x, y, 4, x, y, 150); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(x - 150, y - 150, 300, 300); estrellita(c, x, y, 95, k, "#fff"); c.globalAlpha = 1; } }
    }]]);
    vineta(c, 0.4);
    if (tl) etiqueta(c, "⏩ +15.000 PERSONAS", 540, 1785, t, VO[4] + S5.miles + 0.1, C.ama, "#16203a", 74);
    titulo(c, ["¡TODA UNA", "ESTRELLA! 📸"], 230, VO[4] + S5.famosa, t, 132);
    circulo(c, salida(t / 0.5), 540, 1250);
  } else {
    const q = v - S5.ella;
    conCamara(c, { x: 640, y: 1110, z: 1.9 + 0.2 * suave(q / 2) }, [...fondo, [1, () => {
      prado(c, t);
      for (let i = 0; i < 6; i++) persona(c, 150 + i * 190, 1660, 0.95, i + 3, t * 1.6, 0.6);
      c.fillStyle = "rgba(255,240,215,0.35)"; c.fillRect(-1000, -1000, 4000, 4000);
      conPaleta(RANI, () => vaca(c, 400, SUELO, 1.12, { corona: 1, mastica: Math.sin(t * 5), pasto: true, cabeza: 0.02 + 0.03 * Math.sin(t * 1.6), oreja: Math.sin(t * 3) * 0.08, parpado: 0.25 + 0.75 * ventana(q, 0.75, 1.55, 0.3, 0.3), campana: Math.sin(t * 2) * 0.06 }));
    }]]);
    vineta(c, 0.4); destello(c, 0.7 - q * 5);
    etiqueta(c, "TAN TRANQUILA…", 540, 1640, t, VO[4] + S5.tranq, "#ffffff", "#8e5bd0", 84);
    destello(c, (t - (DUR[4] - 0.3)) / 0.3);
  }
}

// =====================================================================
// ESCENA 6 — cierre: siesta en el sofá junto al golden, atardecer, SÍGUEME
// =====================================================================
const S6 = { etiqueta: 2.6, sigue: 4.45 };
function sala(c, t) {
  const g = c.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, "#5b3a7e"); g.addColorStop(0.6, "#b4567f"); g.addColorStop(1, "#e88a6e"); c.fillStyle = g; c.fillRect(-900, -900, 3000, 2500);
  c.fillStyle = "rgba(255,255,255,0.05)"; for (let x = -900; x < 2000; x += 120) c.fillRect(x, -900, 56, 2500);
  // ventana con atardecer
  c.fillStyle = "#fff1dc"; redondo(c, 250, 560, 580, 470, 26); c.fill(); c.save(); redondo(c, 276, 586, 528, 418, 14); c.clip();
  const k = c.createLinearGradient(0, 586, 0, 1004); k.addColorStop(0, "#6a4aa8"); k.addColorStop(0.5, "#f2748a"); k.addColorStop(1, "#ffc873"); c.fillStyle = k; c.fillRect(276, 586, 528, 418);
  c.fillStyle = "#fff0c0"; c.beginPath(); c.arc(540, 905, 66, 0, 7); c.fill(); c.fillStyle = "#6b4488"; c.beginPath(); c.moveTo(276, 1004); for (let x = 276; x <= 804; x += 20) c.lineTo(x, 935 + Math.sin(x * 0.017) * 26); c.lineTo(804, 1004); c.fill(); c.restore();
  c.fillStyle = "#fff1dc"; c.fillRect(530, 580, 20, 430); c.fillRect(270, 780, 540, 18);
  c.fillStyle = "#ffb35c"; for (const [x, d] of [[232, 1], [848, -1]]) { c.beginPath(); c.moveTo(x - d * 40, 540); c.lineTo(x + d * 110, 540); c.quadraticCurveTo(x + d * 70, 800, x + d * 10, 1050 + Math.sin(t) * 6); c.lineTo(x - d * 50, 1050); c.fill(); }
  c.fillStyle = "#7c4a3a"; c.fillRect(-900, 1560, 3000, 1200); c.fillStyle = "rgba(0,0,0,0.12)"; for (let y = 1620; y < 2300; y += 74) c.fillRect(-900, y, 3000, 6);
  c.fillStyle = "#f3c9a8"; c.beginPath(); c.ellipse(540, 1735, 640, 92, 0, 0, 7); c.fill(); c.fillStyle = "#ff8f8f"; c.beginPath(); c.ellipse(540, 1735, 540, 68, 0, 0, 7); c.fill();
}
function escena6(c, t) {
  const v = t - VO[5], ASIENTO = 1430, sv = 0.86, sg = 0.78, res = Math.sin(t * 1.9);
  conCamara(c, { x: 540, y: lerp(1290, 1180, suave(t / DUR[5])), z: lerp(1.38, 1.02, suave(t / DUR[5])) }, [
    [0.8, () => sala(c, t)],
    [1, () => {
      c.fillStyle = "#2f7f86"; redondo(c, 20, 1130, 1040, 420, 90); c.fill(); c.fillStyle = "#3b979e"; redondo(c, 62, 1160, 466, 300, 60); c.fill(); redondo(c, 552, 1160, 466, 300, 60); c.fill();
      golden(c, 785, ASIENTO + 262 * sg, sg, { ojos: v > 1.2 && v < 3.2 ? "normal" : "dormido", cabeza: 0.3 + res * 0.02, cola: Math.sin(t * 6) * 0.14, my: 0.3, oreja: 0.05 * res }, true);
      conPaleta({}, () => vaca(c, 278, ASIENTO + 168 * sv, sv, { ojos: "dormido", cabeza: 0.36 + res * 0.03, resp: res * 1.6, oreja: 0.1 + 0.12 * Math.max(0, Math.sin(t * 2.3)), cola: 0.1 }));
      c.fillStyle = "#3fa3ab"; redondo(c, 60, ASIENTO, 480, 96, 40); c.fill(); redondo(c, 540, ASIENTO, 480, 96, 40); c.fill();
      c.fillStyle = "#2f7f86"; redondo(c, 30, ASIENTO + 74, 1020, 200, 40); c.fill(); c.fillStyle = "#286c73"; redondo(c, -40, 1290, 124, 390, 58); c.fill(); redondo(c, 996, 1290, 124, 390, 58); c.fill();
      c.fillStyle = "#5a3527"; for (const x of [70, 960]) { redondo(c, x, 1690, 50, 52, 12); c.fill(); }
      corazon(c, 545, 1040 - Math.sin(t * 2) * 14, 46 * clamp(t, 0, 1) * (1 + 0.08 * Math.sin(t * 6)), "rgba(255,111,168,0.95)");
      for (let i = 0; i < 3; i++) { const z = (t * 0.45 + i / 3) % 1; c.font = `700 ${44 + z * 46}px Fredoka`; c.fillStyle = `rgba(255,255,255,${Math.sin(z * Math.PI)})`; c.fillText("z", 400 + z * 90 + i * 6, 985 - z * 190); }
    }],
    [1.3, () => polen(c, t)],
  ]);
  vineta(c, 0.5);
  titulo(c, ["¿QUIÉN", "LA QUIERE? 🏡💕"], 250, VO[5] + 0.25, t, 124);
  if (v > S6.etiqueta) { emoji(c, "💬", 925, 520, 120, resorte(v - S6.etiqueta, 8, 15), -0.1); etiqueta(c, "¡ETIQUÉTALO!", 560, 545, t, VO[5] + S6.etiqueta + 0.08, C.ama, "#16203a", 72, -0.04); }
  if (v > S6.sigue) {
    const s = resorte(v - S6.sigue, 7, 14), b = Math.sin(t * 5) * 6;
    c.save(); c.translate(540, 1740 + b); c.scale(s, s);
    c.fillStyle = "rgba(0,0,0,0.3)"; redondo(c, -230, -60, 460, 130, 65); c.fill(); c.fillStyle = C.azulFB; redondo(c, -236, -76, 472, 130, 65); c.fill();
    c.font = `700 76px Fredoka, "Noto Color Emoji"`; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("SÍGUEME 🔔", 0, 16); c.textAlign = "left"; c.restore();
    if (v > S6.sigue + 0.4) { const p = ((v - S6.sigue - 0.4) % 1.2) / 1.2; emoji(c, "👆", 800, 1825 - salida(p) * 40, 110, 1, -0.3, 1 - p * 0.3); }
  }
  destello(c, 1 - t / 0.35); destello(c, (t - (DUR[5] - 0.6)) / 0.6, "0,0,0");
}

const ESC = [escena1, escena2, escena3, escena4, escena5, escena6];
function eventos() {
  const g = (k, s) => INI[k] + VO[k] + s, e = [], add = (t, tipo) => e.push({ t, tipo });
  for (const [t0, n] of [[g(0, S1.adulta), 12], [g(1, S2.punga), 12], [g(2, S3.si + 0.05), 13], [g(3, S4.cm), 11], [g(4, S5.famosa), 18], [g(5, 0.25), 17]]) for (let i = 0; i < n; i++) add(t0 + i * 0.035, "pop");
  for (const t0 of [g(1, S2.mide + 0.1), g(1, S2.punga + 0.55), g(1, S2.metro), g(2, S3.b3 + 0.05), g(2, S3.chiqui + 0.08), g(3, S4.bang), g(3, S4.record + 0.3), g(4, S5.miles + 0.1), g(4, S5.tranq), g(5, S6.etiqueta)]) add(t0, "check");
  add(g(0, S1.entra), "whoosh"); add(g(0, 2.1), "boing"); add(g(0, S1.para), "golpe"); add(g(0, S1.perro), "ding"); add(g(0, S1.perro), "flash");
  add(INI[1] - 0.45, "rafaga"); add(g(1, S2.baja), "whoosh"); add(g(1, S2.punga), "golpe"); add(INI[2] - 0.5, "rafaga");
  add(g(2, S3.si), "brillo"); add(g(2, S3.dos), "corte"); for (const b of [S3.b1, S3.b2, S3.b3]) { add(g(2, b), "swish"); add(g(2, b + 0.22), "toc"); } add(g(2, S3.chiqui), "corte"); add(g(2, S3.trab), "golpe"); add(INI[3] - 0.4, "whoosh");
  add(g(3, S4.rani), "flash"); add(g(3, S4.rani), "ding"); add(g(3, S4.regla), "whoosh"); add(g(3, S4.cm), "coro"); add(g(3, S4.record), "brillo"); add(g(3, S4.record), "corazones"); add(INI[4] - 0.5, "iris");
  add(g(4, S5.miles), "timelapse"); for (let i = 0; i < 9; i++) add(g(4, 1.3 + i * 0.4), "flash"); add(g(4, S5.ella), "corte"); add(g(4, S5.ella + 0.75), "boing"); add(INI[5] - 0.25, "flash");
  add(g(5, 0.1), "corazones"); add(g(5, S6.sigue), "boton");
  return e;
}
