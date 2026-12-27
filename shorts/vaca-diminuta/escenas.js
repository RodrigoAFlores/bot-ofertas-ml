// ESCENAS del reel "La vaca diminuta". Por ahora solo la escena 1 (muestra de 5 s).
Object.assign(C, {
  vaca: "#f3dcc0", vacaC: "#fff3e2", vacaO: "#d9b48c", mancha: "#b8713f", manchaO: "#965729", hocico: "#f6a9a4", hocicoO: "#d97f80",
  cuerno: "#a88a62", pezuna: "#4a342a", oro: "#eda84a", oroC: "#fbd08a", oroO: "#c97f2b", crema: "#ffe6bd", nariz: "#2a1c1a",
});
const EMOJIS = "🐄😳";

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

// ---------- piezas comunes ----------
function pata(c, x, yCad, ancho, col, colPie, ang, alza) {
  c.save(); c.translate(x, -yCad); c.rotate(ang); const L = yCad - alza;
  c.fillStyle = col; c.beginPath(); c.ellipse(0, -14, ancho * 0.8, ancho * 0.95, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-ancho * 0.76, -8); c.quadraticCurveTo(-ancho * 0.5, L * 0.5, -ancho * 0.44, L - 6); c.lineTo(ancho * 0.44, L - 6); c.quadraticCurveTo(ancho * 0.5, L * 0.5, ancho * 0.76, -8); c.fill();
  c.fillStyle = colPie; redondo(c, -ancho * 0.52, L - 30, ancho * 1.1, 30, 11); c.fill();
  c.restore();
}
function ojoAnimal(c, x, y, r, e, parp) {
  c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x, y, r, r * 1.12, 0, 0, 7); c.fill();
  c.fillStyle = "#2b1a14"; c.beginPath(); c.arc(x + r * (e.mx ?? 0.25), y + r * (e.my ?? 0), r * 0.72, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x + r * (e.mx ?? 0.25) - r * 0.2, y + r * (e.my ?? 0) - r * 0.28, r * 0.26, 0, 7); c.fill();
  if (e.parpado > 0) { c.save(); c.beginPath(); c.ellipse(x, y, r + 2, r * 1.12 + 2, 0, 0, 7); c.clip(); c.fillStyle = parp; c.fillRect(x - r - 3, y - r * 1.2 - 3, r * 2 + 6, r * 2.5 * e.parpado); c.restore(); }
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
  c.fillStyle = C.hocico; c.beginPath(); c.ellipse(58, 34, 62, 43, 0.12, 0, 7); c.fill();
  c.fillStyle = C.hocicoO; c.beginPath(); c.ellipse(84, 20, 9, 12, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(46, 18, 8, 11, 0.3, 0, 7); c.fill();
  if (e.boca) { c.fillStyle = "#8c3540"; c.beginPath(); c.ellipse(66, 54, 20 * e.boca, 15 * e.boca, 0, 0, 7); c.fill(); }
  else { c.strokeStyle = C.hocicoO; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.arc(64, 40, 24, 0.5, 2.4); c.stroke(); }
  c.fillStyle = C.mancha; c.beginPath(); c.ellipse(2, -74, 34, 20, -0.1, 0, 7); c.fill(); c.beginPath(); c.ellipse(16, -60, 17, 21, 0.3, 0, 7); c.fill();
  oreja(-52, -34, 0.12, C.mancha);
  ojoAnimal(c, -8, -14, 22, e, C.manchaO); ojoAnimal(c, 52, -20, 18, e, C.vacaO);
  c.strokeStyle = "#2b1a14"; c.lineWidth = 5; for (const a of [-2.5, -2.05, -1.6]) { c.beginPath(); c.moveTo(-8 + Math.cos(a) * 23, -14 + Math.sin(a) * 25); c.lineTo(-8 + Math.cos(a) * 36, -14 + Math.sin(a) * 38); c.stroke(); }
  c.fillStyle = "rgba(255,110,130,0.4)"; c.beginPath(); c.ellipse(-18, 26, 19, 11, 0, 0, 7); c.fill();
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
const S1 = { adulta: 1.2, entra: 1.55, para: 2.85, perro: 3.93 };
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

const ESC = [escena1];
function eventos() {
  const g = (k, s) => INI[k] + VO[k] + s, e = [], add = (t, tipo) => e.push({ t, tipo });
  for (let i = 0; i < 12; i++) add(g(0, S1.adulta) + i * 0.035, "pop");
  add(g(0, S1.entra), "whoosh"); add(g(0, 2.1), "boing"); add(g(0, S1.para), "golpe");
  add(g(0, S1.perro), "ding"); add(g(0, S1.perro), "flash");
  return e;
}
