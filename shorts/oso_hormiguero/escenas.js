// ESCENAS del reel "La lengua del oso hormiguero".
// Usa el motor: clamp, lerp, suave, salida, entrada, rebote, resorte, sacudida, rnd, conCamara, titulo,
// etiqueta, emoji, destello, vineta, iris, estrellita, corazon, redondo, INI, VO, DUR.

Object.assign(C, {
  pelo: "#8d8174", peloC: "#b3a796", peloO: "#6a6057", cola: "#5d544b", colaO: "#7a6f63",
  hocico: "#5a5149", hocicoO: "#2e2925", pataC: "#efe9dc", pataO: "#d3cab8", franja: "#1c1917", franjaB: "#f3eee4",
  garra: "#3a332d", lengua: "#ff7aa6", lenguaC: "#ffb8cf", lenguaO: "#d9507c",
  hormiga: "#5a1c0f", hormigaC: "#8c3420", tunel: "#24150b", borde: "#3e2817",
  termi: "#c47a42", termiC: "#e3a468", termiO: "#93542a",
});
const EMOJIS = "🐜😮🦷👀👃🔍💪👅⚡⏩🌀🪨⏱️😖💢🔨😋👇💬👆🔔✔";

// paletas del oso: normal y rayos X
const POSO = { cuerpo: C.pelo, cuerpoC: C.peloC, cuerpoO: C.peloO, cola: C.cola, colaO: C.colaO, hocico: C.hocico, hocicoO: C.hocicoO,
  pataC: C.pataC, pataO: C.pataO, franja: C.franja, franjaB: C.franjaB, garra: C.garra };
const PRX = { rayos: true, cuerpo: "rgba(110,200,255,0.26)", cuerpoC: "rgba(110,200,255,0.26)", cuerpoO: "rgba(110,200,255,0.2)",
  cola: "rgba(110,200,255,0.18)", colaO: "rgba(170,230,255,0.35)", hocico: "rgba(110,200,255,0.3)", hocicoO: "rgba(200,240,255,0.7)",
  pataC: "rgba(110,200,255,0.24)", pataO: "rgba(110,200,255,0.3)", franja: null, franjaB: null, garra: "rgba(200,240,255,0.8)", hueso: "rgba(225,247,255,0.85)" };

// ---------- fondo de sabana (capas) ----------
const mezcla = (x, y, p) => { const q = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)); const A = q(x), B = q(y); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], p))).join(",")})`; };
function cieloSab(c, tono, hz = 1150) {
  const g = c.createLinearGradient(0, hz - 1150, 0, hz + 50);
  const d = ["#5fa9e6", "#9fd0f2", "#f2e7c4", "#f6d394"], a = ["#3b2a6b", "#a8457a", "#f58a5c", "#ffc372"];
  [0, 0.45, 0.8, 1].forEach((s, i) => g.addColorStop(s, mezcla(d[i], a[i], tono)));
  c.fillStyle = g; c.fillRect(-1500, -1500, W + 5000, H + 3000);
  const sxp = 790, syp = hz - 130;
  const rg = c.createRadialGradient(sxp, syp, 10, sxp, syp, 560);
  rg.addColorStop(0, tono > 0.5 ? "rgba(255,225,160,0.95)" : "rgba(255,252,230,0.9)");
  rg.addColorStop(0.18, tono > 0.5 ? "rgba(255,180,110,0.5)" : "rgba(255,245,210,0.45)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = rg; c.fillRect(-600, syp - 700, W + 1200, 1400);
  c.fillStyle = tono > 0.5 ? "#fff0c4" : "#fffdf0"; c.beginPath(); c.arc(sxp, syp, 66, 0, 7); c.fill();
}
function acacia(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = col; c.lineCap = "round";
  c.lineWidth = 16; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -90, 10, -170); c.moveTo(4, -110); c.quadraticCurveTo(40, -140, 70, -175); c.moveTo(0, -120); c.quadraticCurveTo(-40, -150, -70, -170); c.stroke();
  for (const [cx, cy, rx] of [[0, -190, 170], [-60, -175, 90], [80, -180, 100], [10, -215, 110]]) { c.beginPath(); c.ellipse(cx, cy, rx, 32, 0, 0, 7); c.fill(); }
  c.restore();
}
function colinas(c, tono, ancho = 3, semilla = 1, hz = 1150) {
  const r = rnd(semilla * 13);
  c.fillStyle = tono > 0.5 ? "#8b5f86" : "#b7c48f";
  c.beginPath(); c.moveTo(-1500, hz + 40);
  for (let x = -1500; x <= W + 700 * ancho; x += 80) c.lineTo(x, hz - 40 - Math.sin(x * 0.004 + semilla) * 50 - Math.sin(x * 0.011) * 18);
  c.lineTo(W + 700 * ancho, hz + 40); c.fill();
  for (let k = -1; k < ancho * 2; k++) acacia(c, k * 520 + r() * 200, hz - 30 + r() * 30, 0.7 + r() * 0.5, tono > 0.5 ? "#4b2f52" : "#6d7c46");
}
function pasto(c, x, y, h, t, col, n = 5) {
  c.strokeStyle = col; c.lineCap = "round"; c.lineWidth = 6;
  for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.28 + Math.sin(t * 2 + x * 0.01 + i) * 0.08; c.beginPath(); c.moveTo(x + i * 5, y); c.quadraticCurveTo(x + i * 5 + Math.sin(a) * h * 0.5, y - h * 0.6, x + i * 5 + Math.sin(a) * h, y - h * Math.cos(a)); c.stroke(); }
}
function pastoMedio(c, t, tono, hz = 1150, ancho = 3) {
  c.fillStyle = tono > 0.5 ? "#a8625a" : "#d7b45e"; c.fillRect(-1500, hz - 10, W + 1500 + 700 * ancho, 220);
  const r = rnd(5);
  for (let i = 0; i < 70 * ancho; i++) pasto(c, r() * (W + 1500 + 700 * ancho) - 1500, hz + 10 + r() * 180, 30 + r() * 30, t, tono > 0.5 ? "#8c4b4a" : "#c49a40", 3);
}
function suelo(c, t, tono, semilla = 2, y0 = 1330, ancho = 3) {
  const g = c.createLinearGradient(0, y0, 0, H + 300);
  g.addColorStop(0, tono > 0.5 ? "#b56f55" : "#e2c27a"); g.addColorStop(0.4, tono > 0.5 ? "#91524a" : "#cfa35d"); g.addColorStop(1, tono > 0.5 ? "#5d3440" : "#a87a41");
  c.fillStyle = g; c.beginPath(); c.moveTo(-1500, y0);
  for (let x = -1500; x <= W + 700 * ancho; x += 60) c.lineTo(x, y0 + Math.sin(x * 0.012) * 10);
  c.lineTo(W + 700 * ancho, H + 800); c.lineTo(-1500, H + 800); c.fill();
  const r = rnd(semilla);
  for (let i = 0; i < 60 * ancho; i++) {
    const x = r() * (W + 1500 + 700 * ancho) - 1500, y = y0 + 30 + Math.pow(r(), 0.8) * 650, s = 0.5 + (y - y0) / 500;
    if (r() > 0.45) { c.fillStyle = tono > 0.5 ? "rgba(70,30,40,0.35)" : "rgba(140,95,45,0.35)"; c.beginPath(); c.ellipse(x, y, 13 * s, 7 * s, 0, 0, 7); c.fill(); }
    else pasto(c, x, y, (26 + r() * 30) * s, t, tono > 0.5 ? "#7a3f45" : "#b9a33c", 4);
  }
}
// polvo dorado flotando (delante)
function polvo(c, t, n = 30, semilla = 3, tono = 0) {
  const r = rnd(semilla);
  for (let i = 0; i < n; i++) {
    const x = ((r() * (W + 200) + t * (12 + r() * 20) + Math.sin(t * 0.7 + i) * 30) % (W + 200)) - 100;
    const y = ((r() * H - t * (15 + r() * 25)) % H + H) % H, rr = 2 + r() * 4;
    c.fillStyle = tono > 0.5 ? `rgba(255,200,150,${0.3 + 0.4 * r()})` : `rgba(255,240,190,${0.35 + 0.4 * r()})`;
    c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill();
  }
}

// ---------- termitero / hormiguero ----------
// el agujero de comer está en (-130, -90) en coordenadas del termitero
function termitero(c, x, y, s, danio = 0, t = 0, tono = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "rgba(70,40,20,0.25)"; c.beginPath(); c.ellipse(0, 6, 250, 26, 0, 0, 7); c.fill();
  const g = c.createLinearGradient(0, -330, 0, 0);
  g.addColorStop(0, tono > 0.5 ? "#d98a6a" : C.termiC); g.addColorStop(1, tono > 0.5 ? "#7d3f3f" : C.termiO);
  c.fillStyle = g; c.beginPath(); c.moveTo(-225, 0);
  c.bezierCurveTo(-215, -120, -130, -190, -80, -240); c.bezierCurveTo(-50, -310, 5, -345, 30, -290);
  c.bezierCurveTo(80, -220, 170, -140, 220, 0); c.closePath(); c.fill();
  const r = rnd(41);
  for (let i = 0; i < 14; i++) { const bx = -160 + r() * 330, by = -20 - r() * 200 * (1 - Math.abs(bx) / 260); c.fillStyle = "rgba(255,230,190,0.18)"; c.beginPath(); c.ellipse(bx, by, 22 + r() * 18, 12, r(), 0, 7); c.fill(); }
  c.fillStyle = "rgba(60,30,15,0.55)";
  for (const [hx, hy] of [[-40, -200], [60, -150], [110, -60], [-10, -280]]) { c.beginPath(); c.ellipse(hx, hy, 9, 7, 0, 0, 7); c.fill(); }
  // agujero de entrada (donde mete el hocico)
  const da = clamp(danio, 0, 1);
  c.fillStyle = "#2a160b"; c.beginPath(); c.ellipse(-130, -90, 24 + da * 46, 18 + da * 36, -0.3, 0, 7); c.fill();
  if (da > 0) {
    c.fillStyle = "rgba(120,60,25,0.9)";
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; c.beginPath(); c.ellipse(-130 + Math.cos(a) * (40 + da * 52), -90 + Math.sin(a) * (30 + da * 40), 14 * da, 9 * da, a, 0, 7); c.fill(); }
  }
  c.restore();
}

// ---------- hormiga ----------
function hormiga(c, x, y, s, rot = 0, paso = 0, col = C.hormiga) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.strokeStyle = col; c.lineWidth = 1.8; c.lineCap = "round";
  for (let i = 0; i < 3; i++) for (const lado of [-1, 1]) {
    const a = Math.sin(paso * 12 + i * 2 + (lado > 0 ? Math.PI : 0)) * 0.35;
    const bx = -2 + i * 3; c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx + (i - 1) * 4 + Math.sin(a) * 4, lado * 6); c.lineTo(bx + (i - 1) * 6 + Math.sin(a) * 6, lado * 10); c.stroke();
  }
  c.fillStyle = col; c.beginPath(); c.ellipse(-10, 0, 7.5, 5.2, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(0, 0, 4, 2.8, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(8, 0, 4.4, 3.8, 0, 0, 7); c.fill();
  c.fillStyle = C.hormigaC; c.beginPath(); c.ellipse(-12, -1.8, 3, 1.6, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(10, -2); c.quadraticCurveTo(15, -8, 18, -6); c.moveTo(10, 2); c.quadraticCurveTo(15, 8, 18, 6); c.stroke();
  c.restore();
}
function terron(c, x, y, s, rot = 0, semilla = 1, col = "#8a5a30") {
  const r = rnd(semilla * 11 + 5);
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, rr = 30 + r() * 16; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8); }
  c.closePath(); c.fill(); c.fillStyle = "rgba(255,220,170,0.25)"; c.beginPath(); c.ellipse(-8, -8, 12, 6, -0.4, 0, 7); c.fill(); c.restore();
}

// ---------- oso hormiguero armado por piezas ----------
// e: { anda, paso, t, cabeza, olfatea, cola, garra, lengua (px), curva, ojos ('normal'|'brillo'|'feliz'|'mueca'|'enojado'), parpado, rubor, inclina, aplasta }
// El origen es el suelo bajo el cuerpo; mira a la derecha (flip = izquierda).
const CUELLO = [200, -268], BOCA = [334, 14];
function cabezaAMundo(x, y, s, cab, flip, lx, ly) {
  const r = 0.38 + cab, cx = CUELLO[0] + lx * Math.cos(r) - ly * Math.sin(r), cy = CUELLO[1] + lx * Math.sin(r) + ly * Math.cos(r);
  return { x: x + (flip ? -cx : cx) * s, y: y + cy * s };
}
const puntaHocico = (x, y, s, cab, flip = false) => cabezaAMundo(x, y, s, cab, flip, BOCA[0], BOCA[1]);

function formaPata(c, L) { c.beginPath(); c.moveTo(-40, -20); c.lineTo(40, -20); c.quadraticCurveTo(34, L * 0.6, 28, L - 16); c.lineTo(-26, L - 16); c.quadraticCurveTo(-36, L * 0.6, -40, -20); }
function patita(c, hx, hy, ang, delantera, lejos, P) {
  c.save(); c.translate(hx, hy); c.rotate(ang);
  const L = -hy;
  c.fillStyle = delantera ? P.pataC : P.cuerpoO; formaPata(c, L); c.fill();
  if (delantera && P.franja) { c.fillStyle = P.franja; c.fillRect(-33, L * 0.6, 64, 28); }
  c.fillStyle = delantera ? P.pataO : P.cuerpoO; c.beginPath(); c.ellipse(4, L - 14, 38, 17, 0, 0, 7); c.fill();
  if (delantera) { c.strokeStyle = P.garra; c.lineWidth = 8; c.lineCap = "round"; for (const dx of [8, 26]) { c.beginPath(); c.moveTo(dx, L - 24); c.quadraticCurveTo(dx + 30, L - 20, dx + 20, L + 2); c.stroke(); } }
  if (P.hueso) { c.strokeStyle = P.hueso; c.lineWidth = 11; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -5); c.lineTo(2, L * 0.5); c.lineTo(4, L - 20); c.stroke(); c.fillStyle = P.hueso; c.beginPath(); c.arc(2, L * 0.5, 9, 0, 7); c.fill(); }
  if (lejos && !P.rayos) { c.fillStyle = "rgba(25,15,8,0.3)"; formaPata(c, L); c.fill(); c.beginPath(); c.ellipse(4, L - 14, 38, 17, 0, 0, 7); c.fill(); }
  c.restore();
}
function colaDib(c, P, tt) {
  c.fillStyle = P.cola; c.beginPath(); c.moveTo(10, -45);
  c.quadraticCurveTo(-170, -80, -290, -20); c.quadraticCurveTo(-345, 30, -315, 120);
  for (let i = 0; i <= 12; i++) { const p = i / 12; c.lineTo(lerp(-315, 10, p) + Math.sin(tt * 2 + i) * 3, lerp(122, 55, p) + (i % 2 ? 26 : 0)); }
  c.closePath(); c.fill();
  c.strokeStyle = P.colaO; c.lineWidth = 6; c.lineCap = "round";
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-30 - i * 45, -30 + i * 3); c.quadraticCurveTo(-55 - i * 45, 30, -62 - i * 45, 92); c.stroke(); }
}
function ojoOso(c, x, y, e) {
  const tipo = e.ojos || "normal";
  if (tipo === "brillo") { estrellita(c, x, y, 24, 0, C.ama); estrellita(c, x, y, 10, 0.4, "#fff"); return; }
  if (tipo === "corazon") { corazon(c, x, y, 18, C.rosa); return; }
  c.strokeStyle = "#1a1512"; c.lineWidth = 6; c.lineCap = "round";
  if (tipo === "feliz") { c.beginPath(); c.arc(x, y + 5, 11, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
  if (tipo === "mueca") { c.beginPath(); c.moveTo(x - 11, y - 8); c.lineTo(x + 5, y); c.lineTo(x - 11, y + 8); c.stroke(); return; }
  c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill();
  c.fillStyle = "#15110e"; c.beginPath(); c.arc(x + 3, y + 1, 8.5, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 1, y - 3, 3.2, 0, 7); c.fill();
  if (tipo === "enojado") { c.beginPath(); c.moveTo(x - 16, y - 20); c.lineTo(x + 14, y - 10); c.stroke(); }
  const pp = e.parpado || 0;
  if (pp > 0) { c.fillStyle = C.pelo; c.beginPath(); c.ellipse(x, y - 13 + pp * 13, 15, pp * 15, 0, 0, 7); c.fill(); }
}
function lenguita(c, x, y, L, curva, tt) {
  if (L <= 1) return;
  const ex = x + L, ey = y + L * 0.25 - curva * L * 0.9, cx = x + L * 0.6, cy = y + L * 0.12 + Math.sin(tt * 9) * 6 - curva * L * 0.1;
  c.lineCap = "round";
  c.strokeStyle = C.lenguaO; c.lineWidth = 15; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(cx, cy, ex, ey); c.stroke();
  c.strokeStyle = C.lengua; c.lineWidth = 11; c.stroke();
  c.strokeStyle = C.lenguaC; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x, y - 3); c.quadraticCurveTo(cx, cy - 3, ex, ey - 3); c.stroke();
}
function oso(c, x, y, s, e = {}, flip = false) {
  const P = e.rayos ? PRX : POSO;
  const anda = e.anda || 0, fase = (e.paso || 0) * Math.PI * 2, tt = e.t || 0;
  const bote = Math.abs(Math.sin(fase)) * 9 * anda;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  if (!P.rayos) { c.fillStyle = "rgba(70,45,20,0.22)"; c.beginPath(); c.ellipse(30, 6, 330, 26, 0, 0, 7); c.fill(); }
  c.translate(0, -bote); c.rotate(e.inclina || 0);
  const ap = e.aplasta || 0; c.scale(1 + ap * 0.08, 1 - ap * 0.08);
  const sw = (k) => Math.sin(fase + k) * 0.38 * anda;
  patita(c, -95, -205, sw(Math.PI), false, true, P);
  patita(c, 150, -195, sw(0), true, true, P);
  c.save(); c.translate(-190, -285); c.rotate((e.cola || 0) + Math.sin(tt * 1.6) * 0.05 + Math.sin(fase) * 0.04 * anda); colaDib(c, P, tt); c.restore();
  // cuerpo y cuello
  let g = P.cuerpo;
  if (!P.rayos) { g = c.createLinearGradient(0, -380, 0, -120); g.addColorStop(0, P.cuerpoC); g.addColorStop(1, P.cuerpo); }
  c.fillStyle = g;
  c.beginPath(); c.ellipse(15, -255, 235, 122, -0.04, 0, 7); c.fill();
  c.beginPath(); c.moveTo(140, -355); c.quadraticCurveTo(250, -335, 262, -255); c.quadraticCurveTo(250, -175, 150, -150); c.closePath(); c.fill();
  if (!P.rayos) {
    c.save(); c.beginPath(); c.ellipse(15, -255, 235, 122, -0.04, 0, 7); c.moveTo(140, -355); c.quadraticCurveTo(250, -335, 262, -255); c.quadraticCurveTo(250, -175, 150, -150); c.closePath(); c.clip();
    c.fillStyle = P.franjaB; c.beginPath(); c.moveTo(275, -262); c.lineTo(262, -108); c.lineTo(-95, -382); c.closePath(); c.fill();
    c.fillStyle = P.franja; c.beginPath(); c.moveTo(268, -236); c.lineTo(255, -132); c.lineTo(-62, -374); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.09)"; c.lineWidth = 5; c.lineCap = "round";
    for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-180 + i * 42, -350 + Math.abs(i - 4) * 8); c.lineTo(-195 + i * 42, -300 + Math.abs(i - 4) * 8); c.stroke(); }
    c.restore();
  } else {
    // esqueleto simple
    c.strokeStyle = P.hueso; c.lineWidth = 11; c.lineCap = "round";
    c.beginPath(); c.moveTo(-190, -290); c.quadraticCurveTo(10, -380, 205, -275); c.stroke();
    c.fillStyle = P.hueso; for (let i = 0; i <= 12; i++) { const p = i / 12, bx = lerp(-190, 205, p), by = -290 - Math.sin(p * Math.PI) * 45 + p * 15; c.beginPath(); c.arc(bx, by, 9, 0, 7); c.fill(); }
    c.lineWidth = 6; for (let i = 0; i < 6; i++) { const bx = -60 + i * 38; c.beginPath(); c.moveTo(bx, -335 - Math.sin(((bx + 190) / 395) * Math.PI) * 8); c.quadraticCurveTo(bx + 30, -250, bx + 10, -170); c.stroke(); }
  }
  patita(c, -128, -205, sw(0), false, false, P);
  patita(c, 118, -195, sw(Math.PI) - (e.garra || 0), true, false, P);
  // cabeza
  c.save(); c.translate(CUELLO[0], CUELLO[1]);
  c.rotate(0.38 + (e.cabeza || 0) + (e.olfatea || 0) * Math.sin(tt * 22) * 0.03);
  c.fillStyle = P.cuerpoO; c.beginPath(); c.ellipse(-6, -56, 20, 25, -0.3, 0, 7); c.fill();
  c.fillStyle = P.cuerpo; c.beginPath(); c.ellipse(30, -2, 86, 64, 0, 0, 7); c.fill();
  let gh = P.hocico;
  if (!P.rayos) { gh = c.createLinearGradient(60, 0, 335, 0); gh.addColorStop(0, P.cuerpo); gh.addColorStop(1, P.hocico); }
  c.fillStyle = gh; c.beginPath(); c.moveTo(70, -48); c.quadraticCurveTo(210, -34, 326, -4); c.quadraticCurveTo(343, 6, 328, 19); c.quadraticCurveTo(210, 44, 70, 56); c.closePath(); c.fill();
  if (P.hueso) { c.strokeStyle = P.hueso; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(310, 6); c.stroke(); c.beginPath(); c.arc(20, -6, 40, 0, 7); c.lineWidth = 6; c.stroke(); }
  c.fillStyle = P.hocicoO; c.beginPath(); c.ellipse(330, 6, 11, 10, 0, 0, 7); c.fill();
  if ((e.lengua || 0) > 0) lenguita(c, BOCA[0], BOCA[1], e.lengua, e.curva || 0, tt);
  ojoOso(c, 64, -18, e);
  if (e.rubor) { c.fillStyle = `rgba(255,120,150,${0.5 * e.rubor})`; c.beginPath(); c.ellipse(70, 18, 20, 9, 0, 0, 7); c.fill(); }
  c.restore();
  c.restore();
}

// ---------- caminos (túneles y lengua) ----------
function camino(pts, n = 14) {
  const p = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (j) => 0.5 * (2 * b[j] + (-a[j] + d[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (-a[j] + 3 * b[j] - 3 * d[j] + e[j]) * t3);
      p.push([f(0), f(1)]);
    }
  }
  p.push(pts[pts.length - 1]);
  const len = [0]; for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return { p, len, total: len[len.length - 1] };
}
function enCamino(cm, d) {
  d = clamp(d, 0, cm.total);
  let lo = 0, hi = cm.len.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cm.len[m] <= d) lo = m; else hi = m; }
  const a = cm.p[lo], b = cm.p[hi], q = (d - cm.len[lo]) / Math.max(1e-6, cm.len[hi] - cm.len[lo]);
  return { x: lerp(a[0], b[0], q), y: lerp(a[1], b[1], q), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
function trazo(c, cm, d0, d1) {
  const a = enCamino(cm, d0); c.beginPath(); c.moveTo(a.x, a.y);
  for (let i = 0; i < cm.p.length; i++) if (cm.len[i] > d0 && cm.len[i] < d1) c.lineTo(cm.p[i][0], cm.p[i][1]);
  const b = enCamino(cm, d1); c.lineTo(b.x, b.y);
}

// mundo del corte: superficie en y = 762; boca del túnel en (560, 772)
const SUP = 762;
const PTS_TUNEL = [[560, 772], [572, 860], [540, 960], [455, 1060], [430, 1170], [515, 1275], [675, 1345], [745, 1450], [715, 1560], [690, 1640]];
const CAM_C = [560, 1722];
const ESPIRAL = (() => { const a = []; for (let i = 0; i <= 26; i++) { const ang = -0.3 + i * 0.36, r = lerp(120, 24, i / 26); a.push([CAM_C[0] + Math.cos(ang) * r, CAM_C[1] + Math.sin(ang) * r * 0.62]); } return a; })();
const TUNEL = camino(PTS_TUNEL);
const PRINC = camino(PTS_TUNEL.concat(ESPIRAL.slice(1)));
const LATERALES = [
  camino([[455, 1060], [360, 1030], [262, 1008]]),
  camino([[675, 1345], [790, 1300], [870, 1240]]),
  camino([[880, 1262], [935, 1400], [905, 1540], [880, 1640]]),
  camino([[430, 1170], [310, 1250], [230, 1380], [250, 1515]]),
];
const CAMARAS = [[230, 1000, 120, 62], [880, 1228, 125, 66], [875, 1665, 112, 60], [250, 1545, 115, 62], [CAM_C[0], CAM_C[1], 178, 100]];

function tierraCorte(c, t) {
  const g = c.createLinearGradient(0, SUP, 0, H + 200);
  g.addColorStop(0, "#9a6538"); g.addColorStop(0.5, "#7a4b29"); g.addColorStop(1, "#57341b");
  c.fillStyle = g; c.fillRect(-800, SUP, W + 1600, H + 1200);
  c.strokeStyle = "rgba(50,25,10,0.22)"; c.lineWidth = 10;
  for (let k = 0; k < 7; k++) { c.beginPath(); for (let x = -800; x <= W + 800; x += 50) c.lineTo(x, SUP + 140 + k * 170 + Math.sin(x * 0.008 + k) * 22); c.stroke(); }
  const r = rnd(17);
  for (let i = 0; i < 90; i++) { const x = r() * (W + 600) - 300, y = SUP + 30 + r() * (H - SUP + 300); c.fillStyle = r() > 0.5 ? "rgba(190,150,110,0.35)" : "rgba(40,20,8,0.3)"; c.beginPath(); c.ellipse(x, y, 6 + r() * 14, 4 + r() * 8, r() * 3, 0, 7); c.fill(); }
  c.strokeStyle = "rgba(60,35,15,0.55)"; c.lineWidth = 5; c.lineCap = "round";
  for (let i = 0; i < 8; i++) { const x = r() * W; c.beginPath(); c.moveTo(x, SUP); c.quadraticCurveTo(x + 30, SUP + 60, x - 10 + r() * 40, SUP + 90 + r() * 80); c.stroke(); }
  // franja de pasto en el borde
  c.fillStyle = "#b9a347"; c.fillRect(-800, SUP - 6, W + 1600, 16);
}
function tunelesCorte(c, t) {
  c.lineCap = "round"; c.lineJoin = "round";
  for (const [ww, col] of [[86, C.borde], [64, C.tunel]]) {
    c.strokeStyle = col; c.lineWidth = ww;
    trazo(c, TUNEL, 0, TUNEL.total); c.stroke();
    for (const l of LATERALES) { trazo(c, l, 0, l.total); c.stroke(); }
    c.fillStyle = col; for (const [x, y, rx, ry] of CAMARAS) { c.beginPath(); c.ellipse(x, y, rx + (ww - 64) / 2, ry + (ww - 64) / 2, 0, 0, 7); c.fill(); }
  }
  // huevitos en las cámaras
  const r = rnd(23);
  for (const [x, y, rx, ry] of CAMARAS.slice(0, 4)) for (let i = 0; i < 9; i++) { c.fillStyle = "#f4efe2"; c.beginPath(); c.ellipse(x + (r() - 0.5) * rx * 1.2, y + ry * 0.45 - r() * 18, 9, 6, r(), 0, 7); c.fill(); }
  // hormigas en túneles laterales y cámaras
  LATERALES.forEach((l, k) => { for (let i = 0; i < 3; i++) { const vel = (k % 2 ? 1 : -1) * (30 + i * 8), d = ((i * l.total / 3 + t * vel) % l.total + l.total) % l.total, q = enCamino(l, d); hormiga(c, q.x, q.y, 1.4, q.ang + (vel < 0 ? Math.PI : 0), t + i); } });
  CAMARAS.slice(0, 4).forEach(([x, y, rx, ry], k) => { for (let i = 0; i < 3; i++) { const a = t * (0.6 + i * 0.2) + i * 2 + k; hormiga(c, x + Math.cos(a) * rx * 0.6, y + Math.sin(a * 1.3) * ry * 0.35, 1.4, a + Math.PI / 2, t + k); } });
}
function cieloCorte(c, t, tono = 0) {
  cieloSab(c, tono, 640);
  colinas(c, tono, 2, 3, 640);
  c.fillStyle = "#d4b25c"; c.fillRect(-800, 620, W + 1600, SUP - 610);
  const r = rnd(8); for (let i = 0; i < 40; i++) pasto(c, r() * (W + 400) - 200, 640 + r() * 120, 26 + r() * 26, t, "#bf9a3e", 3);
}
// lengua larga dentro del túnel: ocupa el camino [0, L]
function lenguaLarga(c, cm, L, t, ancho = 26) {
  if (L <= 2) return;
  c.lineCap = "round"; c.lineJoin = "round";
  c.strokeStyle = C.lenguaO; c.lineWidth = ancho + 6; trazo(c, cm, 0, L); c.stroke();
  c.strokeStyle = C.lengua; c.lineWidth = ancho; c.stroke();
  c.save(); c.translate(-ancho * 0.12, -ancho * 0.12); c.strokeStyle = C.lenguaC; c.lineWidth = ancho * 0.25; c.stroke(); c.restore();
  // espinitas (apuntan hacia atrás) y saliva brillante
  c.strokeStyle = C.lenguaC; c.lineWidth = 2.2;
  for (let d = 10; d < L - 6; d += 16) {
    const q = enCamino(cm, d), nx = -Math.sin(q.ang), ny = Math.cos(q.ang), dx = Math.cos(q.ang), dy = Math.sin(q.ang);
    for (const s of [-1, 1]) { const bx = q.x + nx * s * (ancho / 2 - 1), by = q.y + ny * s * (ancho / 2 - 1); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + nx * s * 4 - dx * 7, by + ny * s * 4 - dy * 7); c.stroke(); }
  }
  for (let d = 30; d < L; d += 62) {
    const q = enCamino(cm, d), nx = -Math.sin(q.ang), ny = Math.cos(q.ang);
    c.fillStyle = "rgba(255,255,255,0.75)"; c.beginPath(); c.ellipse(q.x - nx * 6, q.y - ny * 6, 5, 3, q.ang, 0, 7); c.fill();
    const gota = ((t * 0.8 + d * 0.013) % 1);
    c.fillStyle = `rgba(235,245,255,${0.7 * (1 - gota)})`; c.beginPath(); c.ellipse(q.x + Math.abs(nx) * 2, q.y + ancho / 2 + 2 + gota * 16, 4, 6, 0, 0, 7); c.fill();
  }
}

// ---------- transiciones ----------
function transicionHormigas(c, p) {
  if (p <= 0 || p >= 1) return;
  const r = rnd(321);
  c.fillStyle = `rgba(70,30,12,${Math.sin(p * Math.PI) * 0.5})`; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 110; i++) {
    const y0 = r() * (H + 600) - 500, sz = 3 + r() * 3.5, q = clamp(p * 1.6 - r() * 0.6, 0, 1), x = lerp(-300, W + 300, q);
    hormiga(c, x, y0 + x * 0.3, sz, 0.29, p * 6 + i);
  }
}
function transicionTierra(c, tau, dur, abriendo) {
  if (tau < 0 || tau > dur) return;
  const r = rnd(77), p = abriendo ? 1 - tau / dur : tau / dur;
  for (let i = 0; i < 22; i++) {
    const lx = r() * W, ly = r() * H, sz = 3.5 + r() * 4, s = sz * salida(clamp(p * 1.6 - r() * 0.5, 0, 1));
    terron(c, lx, abriendo ? ly + (1 - p) * 1400 : ly, s, r() * 6 + p * 4, i, r() > 0.5 ? "#8a5a30" : "#6e4422");
  }
}
function transicionLengua(c, p) {
  if (p <= 0 || p >= 1) return;
  const y = lerp(H, -3600, p), w = 300 + 1700 * Math.sin(p * Math.PI);
  c.fillStyle = C.lenguaO; redondo(c, W / 2 - w / 2 - 20, y - 20, w + 40, 3640, w / 2); c.fill();
  c.fillStyle = C.lengua; redondo(c, W / 2 - w / 2, y, w, 3600, w / 2); c.fill();
  c.fillStyle = C.lenguaC; redondo(c, W / 2 - w * 0.3, y + 60, w * 0.12, 3400, w * 0.06); c.fill();
}
const aPantalla = (cam, wx, wy) => ({ x: W / 2 + (wx - cam.x) * cam.z, y: H / 2 + (wy - cam.y) * cam.z });
const miles = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// =====================================================================
// ESCENA 1 — gancho: oso caminando; congelado en "diente"; contador 30.000
// =====================================================================
const S1 = { diente: 3.0, sigue: 3.7, mil: 4.6 };
function escena1(c, t) {
  const v = t - VO[0];
  const congela = v > S1.diente && v < S1.sigue;
  const tA = congela ? VO[0] + S1.diente : v >= S1.sigue ? t - (S1.sigue - S1.diente) : t;
  const cam = { x: 620, y: lerp(300, 1240, salida(t / 2.0)), z: lerp(1.0, 1.22, rebote((v - 1.6) / 0.45)) + (congela ? 0.08 * salida((v - S1.diente) / 0.3) : 0) };
  const ox = lerp(250, 430, salida(tA / 4.5)), s = 0.85, cab = 0.05 + Math.sin(tA * 2.2) * 0.06;
  conCamara(c, cam, [
    [0.2, () => cieloSab(c, 0)],
    [0.4, () => colinas(c, 0, 3, 1)],
    [0.6, () => pastoMedio(c, tA, 0)],
    [1, () => { suelo(c, tA, 0, 2); termitero(c, 1180, 1600, 0.8, 0, tA); oso(c, ox, 1590, s, { anda: congela ? 0 : 1, paso: tA * 1.1, t: tA, olfatea: 1, cabeza: cab, ojos: v > S1.mil ? "feliz" : "normal" }); }],
    [1.35, () => polvo(c, tA, 26, 3)],
  ]);
  vineta(c);
  if (congela) {
    const p = v - S1.diente, q = puntaHocico(ox, 1590, s, cab), sp = aPantalla(cam, q.x, q.y);
    destello(c, 0.9 - p * 4);
    const r = lerp(260, 110, salida(p / 0.35));
    c.strokeStyle = C.ama; c.lineWidth = 14; c.setLineDash([36, 18]); c.lineDashOffset = -p * 200;
    c.beginPath(); c.arc(sp.x - 20, sp.y, r, 0, 7); c.stroke(); c.setLineDash([]);
    emoji(c, "🦷", sp.x - 90, sp.y - 280, 150, resorte(p - 0.05, 9, 16));
    if (p > 0.3) { const k = salida((p - 0.3) / 0.2); c.strokeStyle = C.rojo; c.lineWidth = 26; c.lineCap = "round"; c.beginPath(); c.moveTo(sp.x - 170, sp.y - 360); c.lineTo(lerp(sp.x - 170, sp.x - 10, k), lerp(sp.y - 360, sp.y - 200, k)); c.moveTo(sp.x - 10, sp.y - 360); c.lineTo(lerp(sp.x - 10, sp.x - 170, k), lerp(sp.y - 360, sp.y - 200, k)); c.stroke(); }
  }
  if (v > S1.mil) {
    const p = v - S1.mil, n = Math.round(30000 * salida(p / 1.1));
    const r = rnd(9); for (let i = 0; i < 40; i++) { const x = r() * W, y = -60 + (p - r() * 0.6) * (900 + r() * 500); if (y > -60 && y < H + 60 && p < 2.4) hormiga(c, x, y, 2.4 + r() * 1.5, p * 4 + i, p * 3 + i); }
    etiqueta(c, `${miles(n)} 🐜`, 540, 720, t, VO[0] + S1.mil, C.ama, C.tinta, 110, -0.04);
    etiqueta(c, "AL DÍA 😮", 540, 860, t, VO[0] + S1.mil + 0.9, "#ffffff", C.rojo, 64, 0.05);
  }
  titulo(c, ["¡CERO", "DIENTES! 🐜😮"], 300, VO[0] + 0.55, t);
  if (t < 0.45) destello(c, 1 - t / 0.45, "0,0,0");
  transicionHormigas(c, (t - (DUR[0] - 0.45)) / 0.9);
}

// =====================================================================
// ESCENA 2 — nariz de detective: paneo, rastro de olor, parada en seco, garras, cava
// =====================================================================
const S2 = { nariz: 1.3, para: 4.3, garra: 4.6, cava: 5.6 };
const MONT2 = [1960, 1560, 0.9];
function escena2(c, t) {
  const v = t - VO[1];
  const ox = v < S2.para ? lerp(300, 1500, suave((v + 0.35) / (S2.para + 0.35))) : 1500;
  const s = 0.85, pawX = 1650, pawY = 1490;
  let cam = { x: ox + 260, y: 1250, z: 1.15 };
  if (v >= S2.para) cam = { x: 1760 - sacudida(v - S2.para, 22, 8, 16), y: 1250, z: 1.15 + 0.12 * rebote((v - S2.para) / 0.3) };
  if (v >= S2.garra) { const k = suave((v - S2.garra) / 0.35); cam = { x: lerp(1760, pawX, k), y: lerp(1250, pawY, k), z: lerp(1.27, 2.1, k) }; }
  if (v >= S2.cava) { const k = suave((v - S2.cava) / 0.4); cam = { x: lerp(pawX, 1790, k), y: lerp(pawY, 1360, k), z: lerp(2.1, 1.35, k) }; }
  const garra = v > S2.cava ? 1.0 + 0.45 * Math.sin((v - S2.cava) * 16) : v > S2.garra ? 0.6 * suave((v - S2.garra) / 0.3) : 0;
  const danio = clamp((v - S2.cava) / 1.3, 0, 1);
  const cab = v < S2.para ? 0.12 + Math.sin(t * 2.5) * 0.08 : 0.05;
  const tip = puntaHocico(ox, 1560, s, cab);
  const hole = { x: MONT2[0] - 130 * MONT2[2], y: MONT2[1] - 90 * MONT2[2] };
  const shake = v > S2.cava ? sacudida(((v - S2.cava) % 0.39), 10, 10, 30) : 0;
  c.save(); c.translate(shake, shake * 0.5);
  conCamara(c, cam, [
    [0.15, () => cieloSab(c, 0)],
    [0.35, () => colinas(c, 0, 5, 2)],
    [0.6, () => pastoMedio(c, t, 0, 1150, 5)],
    [1, () => {
      suelo(c, t, 0, 6, 1330, 5);
      // rastro de olor desde el hormiguero hasta la nariz
      const ao = clamp((v - S2.nariz) / 0.5, 0, 1) * (1 - clamp((v - S2.garra) / 0.4, 0, 1));
      if (ao > 0) {
        c.lineCap = "round"; c.lineWidth = 9; c.setLineDash([28, 22]); c.lineDashOffset = t * 140;
        for (let k = 0; k < 3; k++) {
          c.strokeStyle = `rgba(140,225,110,${0.75 * ao})`; c.beginPath();
          for (let i = 0; i <= 30; i++) { const p = i / 30, x = lerp(hole.x, tip.x, p), y = lerp(hole.y - 20, tip.y, p) + Math.sin(p * 9 + t * 3 + k * 2) * 26 * Math.sin(p * Math.PI) + (k - 1) * 30 * Math.sin(p * Math.PI); i ? c.lineTo(x, y) : c.moveTo(x, y); }
          c.stroke();
        }
        c.setLineDash([]);
      }
      oso(c, ox, 1560, s, { anda: v < S2.para - 0.15 ? 1 : 0, paso: t * 1.3, t, olfatea: v < S2.para ? 1 : 0, cabeza: cab, garra, ojos: v > S2.cava ? "mueca" : "normal", parpado: v < S2.nariz ? 0.55 : 0 });
      termitero(c, MONT2[0], MONT2[1], MONT2[2], danio, t);
      // terrones que salen volando al cavar
      if (v > S2.cava) {
        const r = rnd(5);
        for (let i = 0; i < 26; i++) { const t0 = S2.cava + i * 0.07, tau = v - t0; if (tau < 0 || tau > 0.9) continue; const vx = -200 - r() * 500, vy = -700 - r() * 500; terron(c, hole.x - 20 + vx * tau, hole.y + vy * tau + 1400 * tau * tau, 0.4 + r() * 0.5, tau * 8, i); }
      }
    }],
    [1.35, () => polvo(c, t, 26, 7)],
  ]);
  c.restore();
  vineta(c);
  if (v > 0 && v < S2.nariz + 0.3) etiqueta(c, "👀 CASI NO VE", 540, 640, t, VO[1] + 0.1, "#ffffff", C.tinta, 64, -0.04);
  if (v > S2.nariz + 0.2 && v < S2.garra) { const sp = aPantalla(cam, tip.x, tip.y); emoji(c, "🔍", sp.x + 30, sp.y - 120, 120, resorte(v - S2.nariz - 0.2, 8, 15), Math.sin(t * 4) * 0.15); }
  titulo(c, ["NARIZ DE", "DETECTIVE 👃"], 300, VO[1] + S2.nariz, t);
  if (v > S2.garra && v < S2.cava + 1.3) etiqueta(c, "GARRAS DE 10 cm 💪", 540, 700, t, VO[1] + S2.garra + 0.1, C.ama, C.tinta, 66);
  if (v > S2.cava + 0.4) etiqueta(c, "⏱️ ¡EN SEGUNDOS!", 540, 840, t, VO[1] + S2.cava + 0.4, "#ffffff", C.rojo, 62, 0.05);
  transicionHormigas(c, (t + 0.45) / 0.9);
  transicionTierra(c, t - (DUR[1] - 0.5), 0.5, false);
}

// =====================================================================
// ESCENA 3 — la lengua: corte del hormiguero con rayos X, lengua que recorre los túneles
// =====================================================================
const S3 = { saca: 1.0, baja: 2.3, sale: 2.5, cm60: 4.3, brazo: 4.4, saliva: 5.8, espinas: 7.4, tuneles: 8.8, pegadas: 10.4, llena: 11.0 };
const OS3 = 0.75, OX3 = 560 - puntaHocico(0, 0, OS3, 0.6).x;
function largo3(t) {
  const v = t - VO[2];
  let L = 0;
  if (v < S3.sale) L = 0;
  else if (v < S3.cm60) L = 650 * salida((v - S3.sale) / (S3.cm60 - S3.sale));
  else if (v < S3.tuneles) L = 650 + 90 * suave((v - S3.cm60) / (S3.tuneles - S3.cm60));
  else L = lerp(740, PRINC.total, suave((v - S3.tuneles) / (S3.llena - S3.tuneles)));
  const tr = t - (DUR[2] - 0.45);
  if (tr > 0) L *= 1 - entrada(tr / 0.4);
  return Math.max(0, L);
}
const retro3 = (t) => (t > DUR[2] - 0.45 ? PRINC.total - largo3(t) : 0);
let HORMIGAS3 = null;
function hormigas3() {
  if (HORMIGAS3) return HORMIGAS3;
  const r = rnd(64), lista = [];
  for (let d = 240; d < TUNEL.total - 40; d += 88) lista.push({ d0: d + r() * 30, vel: -(16 + r() * 16), lado: r() > 0.5 ? 1 : -1, rot: r() * 6 });
  const ini = TUNEL.total + 30;
  for (let d = ini; d < PRINC.total - 15; d += 42) lista.push({ d0: d, vel: 0, lado: r() > 0.5 ? 1 : -1, rot: r() * 6, off: (r() - 0.5) * 30 });
  for (const h of lista) {
    h.tp = null;
    for (let t = 0; t < DUR[2] - 0.45; t += 1 / 120) { const d = h.d0 + h.vel * t; if (largo3(t) >= d) { h.tp = t; h.dp = d; break; } }
  }
  return (HORMIGAS3 = lista);
}
function escena3(c, t) {
  const v = t - VO[2];
  const L = largo3(t), ret = retro3(t);
  const ys = v < S3.baja ? SUP : lerp(SUP, H + 120, salida((v - S3.baja) / 0.8));
  // cámara
  let base = { x: 520, y: 740, z: 2.1 + 0.1 * salida(t / 2.3) };
  if (v >= S3.baja) { const k = suave((v - S3.baja) / 0.8); base = { x: lerp(520, 540, k), y: lerp(740, 960, k), z: lerp(2.2, 1.0, k) }; }
  if (v >= 10.0) { const k = suave((v - 10.0) / 0.8); base = { x: 540, y: lerp(960, 1250, k), z: lerp(1.0, 1.3, k) }; }
  const Z = enCamino(PRINC, 420), kz = suave((v - (S3.saliva - 0.2)) / 0.4) * (1 - suave((v - (S3.tuneles - 0.2)) / 0.4));
  const cam = { x: lerp(base.x, Z.x, kz), y: lerp(base.y, Z.y, kz), z: lerp(base.z, 2.6, kz) };
  const cab = v < S3.baja ? 0.35 + Math.sin(t * 3) * 0.03 : lerp(0.35, 0.6, suave((v - S3.baja) / 0.25));
  const flick = v > S3.saca && v < S3.baja ? Math.max(0, Math.sin((v - S3.saca) * 9)) * 150 : 0;
  conCamara(c, cam, [
    [0.3, () => cieloCorte(c, t)],
    [1, () => {
      oso(c, OX3, SUP, OS3, { t, cabeza: cab, lengua: flick, ojos: v > S3.saca && v < S3.baja ? "brillo" : "normal", cola: 0.05 });
      tierraCorte(c, t);
      c.save(); c.beginPath(); c.rect(-800, -800, W + 1600, ys + 800); c.clip();
      tunelesCorte(c, t);
      // hormigas del túnel principal (caminan hacia la boca y se pegan cuando pasa la lengua)
      for (const h of hormigas3()) {
        const pegada = h.tp !== null && t >= h.tp;
        const d = (pegada ? h.dp : h.d0 + h.vel * t) - ret;
        if (d < 0) continue;
        const q = enCamino(PRINC, d), nx = -Math.sin(q.ang), ny = Math.cos(q.ang);
        if (pegada) { const tau = t - h.tp, sc = 1.5 * (0.7 + 0.3 * resorte(tau, 8, 18)); hormiga(c, q.x + nx * h.lado * 12, q.y + ny * h.lado * 12, sc, h.rot, 0); }
        else hormiga(c, q.x + nx * (h.off || h.lado * 6), q.y + ny * (h.off || h.lado * 6), 1.5, h.vel < 0 ? q.ang + Math.PI : h.rot + Math.sin(t * 2 + h.rot) * 0.6, t + h.rot);
      }
      lenguaLarga(c, PRINC, L, t);
      for (const h of hormigas3()) if (h.tp !== null && t >= h.tp) { const d = h.dp - ret; if (d < 0) continue; const q = enCamino(PRINC, d), nx = -Math.sin(q.ang), ny = Math.cos(q.ang), sc = 1.5 * (0.7 + 0.3 * resorte(t - h.tp, 8, 18)); hormiga(c, q.x + nx * h.lado * 11, q.y + ny * h.lado * 11, sc, h.rot, 0); }
      c.restore();
      // línea de escaneo "rayos X"
      if (v > S3.baja && ys < H + 100) {
        const gl = c.createLinearGradient(0, ys - 120, 0, ys + 10); gl.addColorStop(0, "rgba(120,230,255,0)"); gl.addColorStop(1, "rgba(120,230,255,0.55)");
        c.fillStyle = gl; c.fillRect(-800, ys - 120, W + 1600, 130); c.fillStyle = "#c8f6ff"; c.fillRect(-800, ys - 4, W + 1600, 8);
      }
    }],
    [1.3, () => polvo(c, t, 18, 13)],
  ]);
  vineta(c, 0.4);
  // regla de 60 cm
  const ar = clamp((v - S3.sale) / 0.3, 0, 1) * (1 - clamp((v - S3.saliva + 0.3) / 0.3, 0, 1));
  if (ar > 0) {
    const lr = 860 * salida((v - S3.sale) / (S3.cm60 - S3.sale));
    c.globalAlpha = ar; c.fillStyle = "#fff3c4"; redondo(c, 940, 790, 70, lr, 12); c.fill();
    c.strokeStyle = C.tinta; c.lineWidth = 4; for (let y = 800; y < 790 + lr; y += 43) { c.beginPath(); c.moveTo(940, y); c.lineTo(940 + ((y - 800) % 215 === 0 ? 40 : 22), y); c.stroke(); }
    c.globalAlpha = 1;
    if (v > S3.cm60 - 0.1) etiqueta(c, "60 cm", 930, 1730, t, VO[2] + S3.cm60 - 0.1, C.ama, C.tinta, 62, -0.05);
  }
  if (v > S3.brazo && v < S3.saliva - 0.2) etiqueta(c, "MÁS LARGA QUE TU BRAZO 💪", 500, 1560, t, VO[2] + S3.brazo, "#ffffff", C.rojo, 56, 0.03);
  if (v > S3.saliva && v < S3.tuneles) { etiqueta(c, "✔ PEGAJOSA", 330, 1340, t, VO[2] + S3.saliva + 0.1, "#3fd16b"); etiqueta(c, "✔ ESPINITAS", 700, 1470, t, VO[2] + S3.espinas, "#3fd16b", C.tinta, 58, 0.04); }
  if (v > S3.pegadas + 0.2) etiqueta(c, "¡QUEDAN PEGADAS! 🐜", 540, 1330, t, VO[2] + S3.pegadas + 0.2, C.ama, C.tinta, 64);
  titulo(c, ["¡60 cm DE", "LENGUA! 👅"], 300, VO[2] + S3.sale + 0.1, t);
  if (v > S3.baja && v < S3.baja + 1.4) etiqueta(c, "🔍 VISTA RAYOS X", 540, 560, t, VO[2] + S3.baja + 0.05, "#c8f6ff", C.tinta, 50, 0);
  transicionTierra(c, t, 0.5, true);
  transicionLengua(c, (t - (DUR[2] - 0.45)) / 0.9);
}

// =====================================================================
// ESCENA 4 — 150 veces por minuto (time-lapse) + rayos X de la panza que muele con arenita
// =====================================================================
const S4 = { rapido: 1.6, mastica: 4.1, traga: 5.1, muele: 6.6, arena: 7.5 };
function escena4(c, t) {
  const v = t - VO[3];
  if (v < S4.mastica) {
    const rap = v > S4.rapido, ph = rap ? 1.2 * (VO[3] + S4.rapido) + 4 * (t - VO[3] - S4.rapido) : 1.2 * t;
    const L = 700 * (0.5 - 0.5 * Math.cos(ph * Math.PI * 2));
    const cam = { x: 540, y: 960, z: 1.0 };
    const sh = rap ? Math.sin(t * 60) * 3 : 0;
    c.save(); c.translate(sh, 0);
    conCamara(c, cam, [
      [0.3, () => cieloCorte(c, t)],
      [1, () => {
        oso(c, OX3, SUP, OS3, { t, cabeza: 0.6 - Math.sin(ph * Math.PI * 2) * 0.02, ojos: rap ? "brillo" : "normal", cola: 0.05 });
        tierraCorte(c, t); tunelesCorte(c, t);
        lenguaLarga(c, PRINC, L, t);
        for (let k = 0; k < 8; k++) { const d = L - 30 - k * 78; if (d < 0) continue; const q = enCamino(PRINC, d), nx = -Math.sin(q.ang), ny = Math.cos(q.ang), lado = k % 2 ? 1 : -1; hormiga(c, q.x + nx * lado * 11, q.y + ny * lado * 11, 1.5, k * 1.7, 0); }
        if (rap) { c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 6; c.lineCap = "round"; for (let i = 0; i < 6; i++) { const q = enCamino(PRINC, (i * 110 + t * 900) % 700); c.beginPath(); c.moveTo(q.x - 50, q.y - 30); c.lineTo(q.x - 50, q.y - 110); c.stroke(); } }
      }],
    ]);
    c.restore();
    vineta(c, 0.4);
    if (rap) {
      emoji(c, "⏩", 940, 640, 90, 1 + 0.08 * Math.sin(t * 12)); etiqueta(c, "x4", 940, 740, t, VO[3] + S4.rapido, "#fff", C.tinta, 44, 0);
      const n = Math.round(150 * salida((v - S4.rapido) / 2.0));
      etiqueta(c, `${n} / MIN ⚡`, 790, 920, t, VO[3] + S4.rapido + 0.05, C.ama, C.tinta, 70, -0.04);
      titulo(c, ["¡150 VECES", "POR MINUTO! ⚡"], 300, VO[3] + S4.rapido + 0.05, t);
    }
    transicionLengua(c, (t + 0.45) / 0.9);
    return;
  }
  // rayos X: la panza
  const ox = 320, oy = 1560, s = 1.28, cab = 0.0 + Math.sin(t * 2) * 0.03;
  const panza = { x: ox + 40 * s, y: oy - 240 * s };
  const kz = suave((v - S4.muele) / 0.8);
  const cam = { x: lerp(540, panza.x + 60, kz), y: lerp(1300, panza.y, kz), z: lerp(1.0, 1.45, kz) };
  const ruta = [puntaHocico(ox, oy, s, cab), cabezaAMundo(ox, oy, s, cab, false, 200, 6), cabezaAMundo(ox, oy, s, cab, false, 20, 0), panza];
  const enRuta = (p) => { const k = Math.min(2, Math.floor(p * 3)), q = p * 3 - k; return { x: lerp(ruta[k].x, ruta[k + 1].x, q), y: lerp(ruta[k].y, ruta[k + 1].y, q), ang: Math.atan2(ruta[k + 1].y - ruta[k].y, ruta[k + 1].x - ruta[k].x) }; };
  const N = 14, llegadas = Array.from({ length: N }, (_, i) => S4.traga + i * 0.2 + 0.9);
  c.fillStyle = "#0c1830"; c.fillRect(0, 0, W, H);
  conCamara(c, cam, [
    [0.4, () => { c.strokeStyle = "rgba(90,180,255,0.12)"; c.lineWidth = 3; for (let x = -1000; x < 2200; x += 90) { c.beginPath(); c.moveTo(x, -1000); c.lineTo(x, 3000); c.stroke(); } for (let y = -1000; y < 3000; y += 90) { c.beginPath(); c.moveTo(-1000, y); c.lineTo(2200, y); c.stroke(); } }],
    [1, () => {
      c.strokeStyle = "rgba(120,210,255,0.4)"; c.lineWidth = 4; c.beginPath(); c.moveTo(-600, oy + 2); c.lineTo(1800, oy + 2); c.stroke();
      oso(c, ox, oy, s, { t, rayos: true, cabeza: cab, ojos: "normal" });
      // garganta
      c.strokeStyle = "rgba(255,150,190,0.35)"; c.lineWidth = 22; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); ruta.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke();
      // estómago
      const pul = 1 + 0.05 * Math.sin(t * (v > S4.muele ? 10 : 4));
      c.save(); c.translate(panza.x, panza.y); c.scale(pul, 1 / pul);
      c.fillStyle = "rgba(255,130,175,0.32)"; c.beginPath(); c.ellipse(0, 0, 100, 74, 0, 0, 7); c.fill();
      c.strokeStyle = "rgba(255,175,205,0.95)"; c.lineWidth = 7; c.stroke();
      c.beginPath(); c.ellipse(0, 0, 96, 70, 0, 0, 7); c.clip();
      const giro = v > S4.muele ? 1.2 * (S4.muele - S4.traga) + 5 * (v - S4.muele) : 1.2 * Math.max(0, v - S4.traga);
      const r = rnd(4);
      for (let i = 0; i < 12; i++) { const a = giro + i * 0.52, rr = 20 + r() * 55; terron(c, Math.cos(a) * rr, Math.sin(a) * rr * 0.7, 0.28 + r() * 0.2, a * 2, i, r() > 0.5 ? "#c9d3dc" : "#9aa6b2"); }
      const dentro = llegadas.filter((x) => v > x).length;
      for (let i = 0; i < dentro; i++) { const a = -giro * 1.3 + i * 0.9, rr = 15 + (i * 17) % 60; hormiga(c, Math.cos(a) * rr, Math.sin(a) * rr * 0.65, 1.6, a * 3, 0); }
      c.restore();
      // hormigas viajando por la garganta
      for (let i = 0; i < N; i++) { const p = (v - (S4.traga + i * 0.2)) / 0.9; if (p <= 0 || p >= 1) continue; const q = enRuta(p); hormiga(c, q.x, q.y, 2.2, q.ang, t * 2 + i); }
    }],
  ]);
  vineta(c, 0.5);
  const tip = aPantalla(cam, ruta[0].x, ruta[0].y);
  if (v > S4.mastica + 0.2 && v < S4.muele) {
    const p = v - S4.mastica - 0.2; emoji(c, "🦷", tip.x - 40, tip.y - 230, 140, resorte(p, 9, 16));
    if (p > 0.3) { const k = salida((p - 0.3) / 0.2); c.strokeStyle = C.rojo; c.lineWidth = 24; c.lineCap = "round"; c.beginPath(); c.moveTo(tip.x - 115, tip.y - 305); c.lineTo(lerp(tip.x - 115, tip.x + 35, k), lerp(tip.y - 305, tip.y - 155, k)); c.moveTo(tip.x + 35, tip.y - 305); c.lineTo(lerp(tip.x + 35, tip.x - 115, k), lerp(tip.y - 305, tip.y - 155, k)); c.stroke(); }
  }
  if (v > S4.muele) { const sp = aPantalla(cam, panza.x, panza.y); emoji(c, "🌀", sp.x, sp.y - 230, 120, resorte(v - S4.muele, 8, 15), t * 6); etiqueta(c, "LA MUELE", sp.x + 230, sp.y - 230, t, VO[3] + S4.muele + 0.1, "#ffffff", C.tinta, 56, 0.05); }
  if (v > S4.arena) etiqueta(c, "🪨 CON ARENITA", 540, 1560, t, VO[3] + S4.arena, C.ama, C.tinta, 66, -0.04);
  titulo(c, ["¡SIN", "MASTICAR! 😮"], 300, VO[3] + S4.mastica + 0.05, t);
  destello(c, 1 - (v - S4.mastica) / 0.12);
  const ip = aPantalla(cam, panza.x, panza.y);
  iris(c, 1 - clamp((t - (DUR[3] - 0.5)) / 0.5, 0, 1), ip.x, ip.y);
}

// =====================================================================
// ESCENA 5 — el giro: solo 1 minuto por hormiguero; se va; lo reparan; vuelve otro día
// =====================================================================
const S5 = { minuto: 1.4, pican: 2.2, ay: 2.6, ding: 3.6, seVa: 3.9, gira: 4.2, repara: 5.0, vuelve: 7.0, volvi: 7.8 };
const MONT5 = [800, 1560, 1.0], OS5 = 0.85, CAB5 = 0.085;
const OX5 = MONT5[0] - 130 * MONT5[2] - puntaHocico(0, 0, OS5, CAB5).x;
function escena5(c, t) {
  const v = t - VO[4];
  let x = OX5, flip = false, anda = 0, cab = CAB5 + Math.sin(t * 7) * 0.02, ojos = "normal", visible = true;
  if (v > S5.ay && v < S5.seVa) { cab += sacudida(v - S5.ay, 0.08, 4, 30); ojos = "mueca"; }
  if (v >= S5.seVa && v < S5.gira) { cab = lerp(CAB5, -0.15, suave((v - S5.seVa) / 0.25)); x = OX5 - 40 * suave((v - S5.seVa) / 0.3); }
  if (v >= S5.gira) { flip = true; cab = -0.1; ojos = "feliz"; anda = 1; x = OX5 - 40 - Math.max(0, v - S5.gira - 0.15) * 700; }
  if (v >= S5.gira + 1.3) visible = false;
  if (v >= S5.vuelve) { visible = true; flip = false; anda = v < S5.vuelve + 1.15 ? 1 : 0; cab = 0.0; ojos = "feliz"; x = lerp(-480, OX5 - 90, salida((v - S5.vuelve) / 1.2)); }
  const danio = v < S5.repara ? 0.3 : 0.3 * (1 - suave((v - S5.repara - 0.2) / 1.4));
  let cam = { x: 560, y: 1380, z: 1.12 };
  const kc = suave((v - S5.repara + 0.1) / 0.5) * (1 - suave((v - S5.vuelve + 0.2) / 0.5));
  cam = { x: lerp(560, 690, kc), y: lerp(1380, 1440, kc), z: lerp(1.12, 1.6, kc) };
  const barr = clamp((t - (DUR[4] - 0.4)) / 0.4, 0, 1);
  cam.x += entrada(barr) * 1800;
  const ap = v >= S5.gira && v < S5.gira + 0.2 ? Math.sin(((v - S5.gira) / 0.2) * Math.PI) : 0;
  conCamara(c, cam, [
    [0.15, () => cieloSab(c, 0.12)],
    [0.4, () => colinas(c, 0.12, 4, 4)],
    [0.6, () => pastoMedio(c, t, 0, 1150, 4)],
    [1, () => {
      suelo(c, t, 0, 9, 1330, 4);
      if (visible) oso(c, x, 1560, OS5, { t, anda, paso: t * 1.4, cabeza: cab, ojos, aplasta: ap, olfatea: v < S5.seVa ? 0.5 : 0 }, flip);
      termitero(c, MONT5[0], MONT5[1], MONT5[2], danio, t);
      // soldados que pican el hocico
      if (v > S5.pican && v < S5.seVa + 0.2) for (let k = 0; k < 4; k++) { const lx = 300 - k * 45 - (v - S5.pican) * 40, q = cabezaAMundo(OX5, 1560, OS5, cab, false, lx, -40 + (k % 2) * 4); hormiga(c, q.x, q.y, 2.2, Math.PI + 0.4, t * 2 + k, "#7a1508"); }
      // obreras reparando
      if (v > S5.repara && v < S5.vuelve + 0.5) { const hx = MONT5[0] - 130, hy = MONT5[1] - 90; for (let k = 0; k < 5; k++) { const a = k * 1.26 + t * 1.5; hormiga(c, hx + Math.cos(a) * 60, hy + Math.sin(a) * 42, 2.0, a + Math.PI / 2, t * 2 + k); } }
    }],
    [1.35, () => polvo(c, t, 26, 5)],
  ]);
  if (barr > 0) { c.strokeStyle = `rgba(255,255,255,${0.8 * barr})`; c.lineWidth = 10; c.lineCap = "round"; const r = rnd(3); for (let i = 0; i < 24; i++) { const y = r() * H, x = r() * W; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 300 - r() * 300, y); c.stroke(); } }
  vineta(c, 0.4);
  // cronómetro
  if (v > S5.minuto && v < S5.seVa + 0.6) {
    const s = resorte(v - S5.minuto, 8, 15) * (1 - suave((v - S5.seVa - 0.3) / 0.3)), seg = 60 * clamp((v - S5.minuto - 0.2) / (S5.ding - S5.minuto - 0.2), 0, 1);
    c.save(); c.translate(850, 700); c.scale(s, s);
    if (v > S5.ding) { const p = v - S5.ding; c.rotate(sacudida(p, 0.25, 5, 30)); }
    c.fillStyle = C.tinta; redondo(c, -24, -170, 48, 40, 10); c.fill();
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(0, 0, 130, 0, 7); c.fill(); c.strokeStyle = C.tinta; c.lineWidth = 16; c.stroke();
    c.fillStyle = "rgba(255,80,80,0.35)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 112, -Math.PI / 2, -Math.PI / 2 + (seg / 60) * 6.283); c.closePath(); c.fill();
    c.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; c.beginPath(); c.moveTo(Math.cos(a) * 98, Math.sin(a) * 98); c.lineTo(Math.cos(a) * 114, Math.sin(a) * 114); c.stroke(); }
    const ah = -Math.PI / 2 + (seg / 60) * 6.283; c.strokeStyle = C.rojo; c.lineWidth = 10; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ah) * 95, Math.sin(ah) * 95); c.stroke();
    c.fillStyle = C.tinta; c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fill();
    c.font = `700 64px Fredoka`; c.textAlign = "center"; c.fillStyle = seg >= 60 ? C.rojo : C.tinta; c.fillText(seg >= 60 ? "1:00" : "0:" + String(Math.floor(seg)).padStart(2, "0"), 0, 220); c.textAlign = "left";
    c.restore();
    if (v > S5.ding) for (let i = 0; i < 8; i++) estrellita(c, 850 + Math.cos(i * 0.8) * (170 + (v - S5.ding) * 200), 700 + Math.sin(i * 0.8) * (170 + (v - S5.ding) * 200), 22 * (1 - clamp((v - S5.ding) / 0.6, 0, 1)), i);
  }
  if (v > S5.ay && v < S5.seVa) { const q = aPantalla(cam, cabezaAMundo(OX5, 1560, OS5, cab, false, 60, -60).x, cabezaAMundo(OX5, 1560, OS5, cab, false, 60, -60).y); etiqueta(c, "¡AY! 😖", q.x - 40, q.y - 120, t, VO[4] + S5.ay, "#ffffff", C.rojo, 62, -0.1); emoji(c, "💢", q.x + 130, q.y - 190, 100, resorte(v - S5.ay - 0.1, 9, 16)); }
  if (v > S5.repara + 0.2 && v < S5.vuelve) { emoji(c, "🔨", 760 + Math.sin(t * 14) * 10, 1060, 110, resorte(v - S5.repara - 0.2, 8, 15), Math.sin(t * 14) * 0.5); etiqueta(c, "LO REPARAN", 540, 1700, t, VO[4] + S5.repara + 0.3, C.ama, C.tinta, 60, -0.03); }
  // calendario
  if (v > S5.vuelve - 0.2 && v < S5.vuelve + 1.5) {
    const s = resorte(v - S5.vuelve + 0.2, 8, 15), fl = clamp((v - S5.vuelve) / 0.35, 0, 1), dia = fl < 0.5 ? 12 : 13;
    c.save(); c.translate(230, 720); c.scale(s, s);
    c.fillStyle = "rgba(0,0,0,0.25)"; redondo(c, -104, -104, 220, 230, 26); c.fill();
    c.fillStyle = "#ffffff"; redondo(c, -110, -112, 220, 230, 26); c.fill();
    c.fillStyle = C.rojo; redondo(c, -110, -112, 220, 66, 26); c.fill(); c.fillRect(-110, -70, 220, 24);
    c.fillStyle = C.tinta; c.beginPath(); c.arc(-50, -112, 12, 0, 7); c.arc(50, -112, 12, 0, 7); c.fill();
    c.save(); c.scale(1, Math.abs(Math.cos(fl * Math.PI)) * 0.9 + 0.1);
    c.font = `700 120px Fredoka`; c.textAlign = "center"; c.fillStyle = C.tinta; c.fillText(String(dia), 0, 90); c.restore();
    c.restore();
  }
  if (v > S5.volvi) etiqueta(c, "¡VOLVÍ! 😋", 380, 1080, t, VO[4] + S5.volvi, C.ama, C.tinta, 70, -0.05);
  titulo(c, ["¡SOLO 1", "MINUTO! ⏱️"], 300, VO[4] + S5.minuto + 0.05, t);
  iris(c, clamp(t / 0.5, 0, 1), W / 2, 1100);
}

// =====================================================================
// ESCENA 6 — cierre al atardecer: el oso se relame, hormiga que saluda, botón SÍGUEME
// =====================================================================
const S6 = { etiq: 2.7, sigue: 4.4 };
function escena6(c, t) {
  const v = t - VO[5];
  const cam = { x: 560, y: 1400, z: lerp(1.5, 1.05, suave(t / DUR[5])) };
  const lame = Math.max(0, Math.sin(t * 3.4 - 1)) * 120;
  conCamara(c, cam, [
    [0.15, () => cieloSab(c, 1)],
    [0.4, () => colinas(c, 1, 3, 6)],
    [0.6, () => pastoMedio(c, t, 1)],
    [1, () => {
      suelo(c, t, 1, 12);
      termitero(c, 860, 1590, 0.78, 0, t, 1);
      // hormiga que saluda desde la punta
      c.save(); c.translate(865, 1345); c.rotate(-1.1 + Math.sin(t * 2) * 0.05);
      hormiga(c, 0, 0, 5.2, 0, t * 0.5);
      c.restore();
      const wv = Math.sin(t * 9) * 0.6; c.strokeStyle = C.hormiga; c.lineWidth = 9; c.lineCap = "round";
      c.beginPath(); c.moveTo(880, 1318); c.lineTo(880 + Math.cos(-0.6 + wv) * 60, 1318 + Math.sin(-0.6 + wv) * 60); c.stroke();
      oso(c, 250, 1590, 0.9, { t, cabeza: -0.3 + Math.sin(t * 1.5) * 0.03, lengua: lame, curva: 0.9, ojos: lame > 40 ? "feliz" : "normal", rubor: 0.6, parpado: (t % 3.3) > 3.15 ? 1 : 0, cola: 0.06 });
      corazon(c, 640, 1150 - Math.sin(t * 2) * 12, 30 * clamp(t, 0, 1), "rgba(255,111,168,0.85)");
    }],
    [1.35, () => polvo(c, t, 30, 11, 1)],
  ]);
  vineta(c, 0.5);
  titulo(c, ["¿QUIÉN", "COME ASÍ? 👇"], 300, VO[5] + 0.3, t, 118);
  if (v > S6.etiq - 0.08) { emoji(c, "💬", 965, 545, 110, resorte(v - S6.etiq + 0.08, 8, 15), -0.1); etiqueta(c, "¡ETIQUÉTALO!", 730, 585, t, VO[5] + S6.etiq, C.ama, C.tinta, 56, -0.06); }
  if (v > S6.sigue) {
    const s = resorte(v - S6.sigue, 7, 14), b = Math.sin(t * 5) * 6;
    c.save(); c.translate(540, 1720 + b); c.scale(s, s);
    c.fillStyle = "rgba(0,0,0,0.3)"; redondo(c, -230, -60, 460, 130, 65); c.fill();
    c.fillStyle = C.azulFB; redondo(c, -236, -76, 472, 130, 65); c.fill();
    c.font = `700 76px Fredoka, "Noto Color Emoji"`; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("SÍGUEME 🔔", 0, 16); c.textAlign = "left";
    c.restore();
    if (v > S6.sigue + 0.35) { const p = ((v - S6.sigue - 0.35) % 1.2) / 1.2; emoji(c, "👆", 800, 1800 - salida(p) * 40, 110, 1, -0.3, 1 - p * 0.3); }
  }
  if (t < 0.35) { c.fillStyle = `rgba(255,255,255,${0.7 * (1 - t / 0.35)})`; c.fillRect(0, 0, W, H); }
  destello(c, (t - (DUR[5] - 0.6)) / 0.6, "0,0,0");
}

const ESC = [escena1, escena2, escena3, escena4, escena5, escena6];
function eventos() {
  const g = (k, s) => INI[k] + VO[k] + s;
  const e = [], add = (t, tipo) => e.push({ t, tipo });
  const titulos = [[g(0, 0.55), 13], [g(1, S2.nariz), 17], [g(2, S3.sale + 0.1), 15], [g(3, S4.rapido + 0.05), 20], [g(3, S4.mastica + 0.05), 12], [g(4, S5.minuto + 0.05), 13], [g(5, 0.3), 14]];
  for (const [t0, n] of titulos) for (let i = 0; i < n; i++) add(t0 + i * 0.035, "pop");
  // escena 1
  add(g(0, 1.6), "whoosh"); add(g(0, S1.diente), "ding"); add(g(0, S1.diente), "flash"); add(g(0, S1.diente + 0.3), "error");
  for (let i = 0; i < 16; i++) add(g(0, S1.mil + i * 0.065), "tic"); add(g(0, S1.mil + 1.1), "brillo"); add(g(0, S1.mil + 0.9), "check");
  add(INI[1] - 0.45, "rafaga");
  // escena 2
  add(g(1, 0.1), "check"); add(g(1, S2.nariz + 0.2), "boing"); add(g(1, S2.para), "golpe"); add(g(1, S2.garra + 0.1), "check");
  for (let i = 0; i < 6; i++) add(g(1, S2.cava + i * 0.39), "crack"); add(g(1, S2.cava + 0.4), "check"); add(INI[2] - 0.5, "rodar");
  // escena 3
  add(g(2, S3.saca), "swish"); add(g(2, S3.saca + 0.7), "swish"); add(g(2, S3.baja), "coro"); add(g(2, S3.baja + 0.05), "brillo");
  add(g(2, S3.sale), "whoosh"); add(g(2, S3.cm60 - 0.1), "check"); add(g(2, S3.brazo), "boing"); add(g(2, S3.saliva - 0.2), "whoosh");
  add(g(2, S3.saliva + 0.1), "check"); add(g(2, S3.espinas), "check"); add(g(2, S3.tuneles - 0.2), "whoosh"); add(g(2, S3.pegadas + 0.2), "check");
  let n = 0; for (const h of hormigas3()) if (h.tp !== null && n++ < 40) add(INI[2] + h.tp, "pop");
  add(INI[3] - 0.45, "whoosh");
  // escena 4
  add(g(3, S4.rapido), "timelapse"); add(g(3, S4.rapido + 1.8), "timelapse"); add(g(3, S4.rapido + 2.05), "check");
  add(g(3, S4.mastica), "corte"); add(g(3, S4.mastica + 0.5), "error");
  for (let i = 0; i < 14; i++) add(g(3, S4.traga + i * 0.2), "tic");
  add(g(3, S4.muele), "rodar"); add(g(3, S4.muele + 0.9), "rodar"); add(g(3, S4.muele + 0.1), "check"); add(g(3, S4.arena), "check"); add(INI[4] - 0.5, "iris");
  // escena 5
  add(g(4, S5.minuto), "boing"); for (let i = 0; i < 20; i++) add(g(4, S5.minuto + 0.2 + i * 0.1), "tic");
  add(g(4, S5.ay), "enojo"); add(g(4, S5.ay + 0.1), "flash"); add(g(4, S5.ding), "ding"); add(g(4, S5.gira), "boing"); add(g(4, S5.gira + 0.2), "huida");
  for (let i = 0; i < 8; i++) add(g(4, S5.repara + 0.3 + i * 0.18), "toc"); add(g(4, S5.repara + 1.7), "brillo");
  add(g(4, S5.vuelve), "corte"); add(g(4, S5.volvi), "check"); add(INI[5] - 0.4, "whoosh");
  // escena 6
  add(g(5, S6.etiq - 0.08), "pop"); add(g(5, S6.sigue), "boton");
  return e;
}
