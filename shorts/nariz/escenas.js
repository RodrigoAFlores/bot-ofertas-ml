// Reel "¿Por qué se te tapa la nariz al acostarte?". Imágenes 3D propias (modelo3d.py). Los tiempos de la voz están juntos en cada S#.
const EMOJIS = "😤🤧😳🛏️🔄💧⚠️👃💬👆🔔✅❌🩺💤😴👇📅🚫😱🩸💪1️⃣2️⃣3️⃣";
const RAFAGAS = [];
const S1 = { mocos: 2.99 }, S2 = { sangre: 1.1, hincha: 2.75, aire: 4.66 }, S3 = { sube: 1.25, menos: 3.08 };
const S4 = { corn: 1.86, nom: 3.3, presion: 6.72, reflejo: 9.7, abajo: 11.21, arriba: 13.0, der: 14.75, izq: 16.4 }, S5 = { ojo: 3.31, usas: 5.66, tapa: 7.5 }, S6 = { lado: 3.15, leo: 5.37, sigue: 6.0 };
const tram = (v, a, b) => suave((v - a) / (b - a)), im = (c, n) => { const i = window.IMG[n]; if (i) c.drawImage(i, 0, 0, W, H); };
function sec(c, n, N, p) { const x = clamp(p, 0, 1) * N, k = Math.min(N - 1, Math.floor(x)), f = x - k; im(c, n + k); if (f > 0.001) { c.save(); c.globalAlpha *= f; im(c, n + (k + 1)); c.restore(); } }
function camara(c, o, capas) { const m = 540 / o.z + Math.abs(o.rot || 0) * 970, n = 960 / o.z + Math.abs(o.rot || 0) * 545; conCamara(c, { ...o, x: clamp(o.x, m, W - m), y: clamp(o.y, n, H - n) }, capas); }
function sombra(c, a = 0.4, h = 640) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(8,14,34,${a})`); g.addColorStop(1, "rgba(8,14,34,0)"); c.fillStyle = g; c.fillRect(0, 0, W, h); }
function brillo(c, x, y, R, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
function ondas(c, x, y, t, col, a = 1, R = 130) { for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; c.strokeStyle = `rgba(${col},${a * (1 - u)})`; c.lineWidth = 9 * (1 - u) + 2; c.beginPath(); c.arc(x, y, 20 + R * u, 0, 7); c.stroke(); } }
function flecha(c, x, y, ang, L, col, a = 1, s = 1) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.scale(s, s); c.fillStyle = col; c.strokeStyle = "#fff"; c.lineWidth = 10; c.lineJoin = "round"; c.beginPath(); [[-L, -17], [0, -17], [0, -46], [66, 0], [0, 46], [0, 17], [-L, 17]].forEach(([q, r], i) => (i ? c.lineTo(q, r) : c.moveTo(q, r))); c.closePath(); c.stroke(); c.fill(); c.restore(); }
// puntos que recorren un camino (sangre o aire)
function flujo(c, P, t, n, col, r0, a, v = 0.5) { for (let i = 0; i < n; i++) { const r = rnd(i * 7 + 3), u = (t * v * (0.8 + r() * 0.4) + r()) % 1, k = u * (P.length - 1), j = Math.min(P.length - 2, Math.floor(k)), f = k - j, d = (r() - 0.5) * 60, x = lerp(P[j][0], P[j + 1][0], f), y = lerp(P[j][1], P[j + 1][1], f) + d; c.fillStyle = `rgba(${col},${a * Math.sin(u * Math.PI)})`; c.beginPath(); c.ellipse(x, y, r0 * (0.7 + r() * 0.6), r0 * 0.7, 0, 0, 7); c.fill(); } }
const fin = (c, t, k, col = "255,255,255") => destello(c, (t - (DUR[k] - 0.18)) / 0.18, col);

// ---------- 1. GANCHO (el primer cuadro es la miniatura) ----------
function escena1(c, t) {
  const v = t - VO[0], m = v - S1.mocos;
  camara(c, { x: 525, y: lerp(930, 800, tram(v, 0, 5)) + sacudida(m, 16, 8, 40), z: 1.03 + 0.05 * t + 0.16 * tram(v, 1.5, 3.2) }, [[1, () => { im(c, "cama"); const p = 0.5 + 0.5 * Math.sin(t * 6); brillo(c, 524, 712, 130 + 20 * p, "255,60,30", 0.28 + 0.22 * p); if (v > 0.9 && v < 3) ondas(c, 524, 712, t, "255,90,60", tram(v, 0.9, 1.2) * (1 - tram(v, 2.7, 3)), 150); }]]);
  vineta(c, 0.42); sombra(c, 0.35); titulo(c, ["¿NARIZ", "TAPADA? 😤"], 270, -3, t, 165);
  if (m > 0) etiqueta(c, "¡NO SIEMPRE SON MOCOS! 🤧", 540, 1560, t, VO[0] + S1.mocos, "#fff", C.rojo, 76, -0.04); fin(c, t, 0);
}
// ---------- 2. LA CAUSA ----------
function escena2(c, t) {
  const v = t - VO[1], h = tram(v, S2.hincha, S2.aire + 0.3), lat = Math.pow(Math.max(0, Math.sin(t * 7.5)), 6), g = v - S2.aire;
  camara(c, { x: 540 + 14 * Math.sin(t * 0.9) + sacudida(g, 16, 7, 40), y: 940 + 12 * Math.sin(t * 0.7), z: 1.05 + 0.42 * (1 - Math.exp(-t * 0.55)) + 0.018 * lat }, [[1, () => { sec(c, "tunel", 8, h); }]]);
  c.fillStyle = `rgba(190,0,20,${0.16 * lat + 0.10 * h})`; c.fillRect(0, 0, W, H);
  if (v < S2.aire + 0.5) { const r = rnd(5), a = 1 - 0.75 * h; for (let i = 0; i < 46; i++) { const u = (t * (0.55 + r() * 0.3) * (1 - 0.5 * h) + r()) % 1, an = r() * 6.283, R = 620 * (1 - u) * (0.5 + r() * 0.5), x = 540 + Math.cos(an) * R * 0.7, y = 930 + Math.sin(an) * R; c.strokeStyle = `rgba(215,245,255,${a * 0.75 * Math.sin(u * Math.PI)})`; c.lineWidth = 7 * (1 - u) + 1; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(lerp(x, 540, 0.14), lerp(y, 930, 0.14)); c.stroke(); } }
  vineta(c, 0.6); sombra(c, 0.5);
  if (v < S2.hincha) titulo(c, ["LLEGA MÁS", "SANGRE 🩸"], 270, VO[1] + S2.sangre, t, 150, ["#fff", "#ff6a5a"]); else if (v < S2.aire) titulo(c, ["¡SE HINCHA", "POR DENTRO! 😳"], 270, VO[1] + S2.hincha, t, 140);
  else titulo(c, ["¡NO PASA", "EL AIRE! 🚫"], 270, VO[1] + S2.aire, t, 155, ["#fff", "#ff5a4a"]);
  destello(c, 1 - t / 0.25); fin(c, t, 1);
}
// ---------- 3. TRUCO 1 ----------
function escena3(c, t) {
  const v = t - VO[2], p = tram(v, S3.sube, S3.sube + 0.35), g = v - S3.sube - 0.3, m = tram(v, S3.menos, S3.menos + 0.4);
  camara(c, { x: lerp(620, 600, p), y: lerp(1060, 920, p) + sacudida(g, 26, 7, 36), z: 1.12 + 0.03 * t + 0.1 * p }, [[1, () => { im(c, "almohadas0"); if (p > 0) { c.save(); c.globalAlpha = p; im(c, "almohadas1"); c.restore(); }
    const nx = lerp(700, 610, p), ny = lerp(1085, 790, p); brillo(c, nx, ny, 110, "255,50,30", 0.55 * (1 - m)); if (m > 0) flujo(c, [[700, 880], [560, 960], [360, 1000], [120, 1090]], t, 22, "225,30,45", 13, 0.85 * m, 0.7); }]]);
  if (v > 0.5 && p < 1) flecha(c, 560, 1500 - 60 * tram(v, 0.5, 1.4), -Math.PI / 2, 110, C.ama, tram(v, 0.5, 0.8) * (1 - p));
  vineta(c, 0.42); sombra(c, 0.45); titulo(c, v < S3.sube ? ["TRUCO 1"] : ["1. SUBE", "LA CABEZA 🛏️"], v < S3.sube ? 330 : 250, VO[2] + (v < S3.sube ? 0 : S3.sube), t, v < S3.sube ? 190 : 140);
  etiqueta(c, "LA SANGRE SE ACUMULA MENOS ✅", 540, 1640, t, VO[2] + S3.menos, "#fff", "#27a55a", 62, -0.02); destello(c, 1 - t / 0.25); fin(c, t, 2);
}
// ---------- 4. TRUCO 2, técnico ----------
function escena4(c, t) {
  const v = t - VO[3], T = VO[3];
  if (v < S4.corn || (v >= S4.presion && v < S4.abajo - 0.12) || v >= S4.der) {
    const f = v < S4.corn ? 0 : v < S4.der ? 1 : 2, s = v - [0, S4.presion, S4.der][f], rf = tram(v, S4.reflejo, S4.reflejo + 1.1);
    camara(c, { x: f === 1 ? lerp(420, 620, rf) : 600, y: f === 1 ? lerp(1180, 1080, rf) : 1030, z: (f === 1 ? 1.34 : 1.1) + 0.028 * s }, [[1, () => { im(c, "lado");
      if (f === 1) { brillo(c, 230, 1480, 260, "255,70,40", 0.45 + 0.2 * Math.sin(t * 7)); for (let i = 0; i < 3; i++) flecha(c, 120 + i * 120, 1640 - 18 * Math.abs(Math.sin(t * 5 + i)), -Math.PI / 2, 60, C.rojo, tram(s, 0.2, 0.5) * (1 - 0.6 * rf), 0.8);
        if (rf > 0) { const P = [[230, 1470], [330, 1330], [450, 1260], [560, 1235], [622, 1195]], n = rf * 4; c.save(); c.shadowColor = "#ffe14d"; c.shadowBlur = 30; c.strokeStyle = "#ffe95e"; c.lineWidth = 11; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(...P[0]); for (let i = 1; i <= 4; i++) { const u = clamp(n - i + 1, 0, 1); if (u > 0) c.lineTo(lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)); } c.stroke(); c.restore(); if (rf > 0.95) ondas(c, 622, 1195, t, "255,233,94", 1, 110); } } }]]);
    vineta(c, 0.42); sombra(c, 0.45);
    if (f === 0) titulo(c, ["2. PONTE", "DE LADO 🔄"], 260, T + 0.05, t, 155);
    else if (f === 1) { if (rf <= 0) titulo(c, ["PRESIÓN", "EN EL COSTADO"], 260, T + S4.presion, t, 128); else titulo(c, ["¡UN REFLEJO! ⚡"], 320, T + S4.reflejo, t, 140, [C.ama]); }
    else { etiqueta(c, "¿TAPADO EL DERECHO? 😤", 540, 290, t, T + S4.der, "#fff", C.rojo, 80, -0.03); etiqueta(c, "DUERME SOBRE EL IZQUIERDO ✅", 540, 450, t, T + S4.izq, "#fff", "#27a55a", 66, 0.02); if (v > S4.izq) { const k = Math.abs(Math.sin(t * 5)) * 24; flecha(c, 640, 1560 + k, Math.PI / 2, 90, "#27a55a", tram(v, S4.izq, S4.izq + 0.3)); } }
    destello(c, 1 - s / 0.22);
  } else {
    const q = v >= S4.presion, s = v - (q ? S4.abajo - 0.12 : S4.corn), p = q ? tram(v, S4.abajo + 0.1, S4.arriba + 0.7) : 0, lat = Math.pow(Math.max(0, Math.sin(t * 7)), 6), ll = q ? 0 : tram(v, 4.7, 6.2);
    camara(c, { x: lerp(560, 640, tram(s, 0, 2)) + 10 * Math.sin(t), y: 970, z: 1.06 + 0.26 * tram(s, 0, 1.6) + 0.02 * s + 0.008 * lat }, [[1, () => { sec(c, "cornetes", 8, p);
      if (!q) { const a = tram(v, S4.nom - 0.3, S4.nom); for (const [x, y] of [[745, 800], [765, 1130], [500, 812], [480, 1100]]) brillo(c, x, y, 130, "255,40,60", a * (0.25 + 0.3 * lat + 0.25 * ll)); }
      else { const a = tram(v, S4.arriba, S4.arriba + 0.5); if (a > 0) flujo(c, [[1100, 905], [900, 900], [640, 890], [380, 900], [100, 925]], t, 40, "190,240,255", 11, a, 0.75); brillo(c, 765, 1130, 200, "255,30,40", 0.35 * tram(v, S4.abajo, S4.abajo + 0.5) * (0.6 + 0.4 * lat)); } }]]);
    vineta(c, 0.45); sombra(c, 0.55);
    if (!q) { titulo(c, ["LOS CORNETES"], 300, T + S4.nom - 0.25, t, 140, [C.ama]); etiqueta(c, "TU NARIZ POR DENTRO 👃", 540, 440, t, T + S4.corn, "#fff", "#16203a", 66, -0.02); etiqueta(c, "SE LLENAN DE SANGRE 🩸", 540, 1600, t, T + 4.7, "#fff", "#16203a", 76, -0.03); }
    else { etiqueta(c, "ARRIBA: SE ABRE ✅", 540, 420, t, T + S4.arriba, "#fff", "#27a55a", 92, -0.02); etiqueta(c, "ABAJO: SE HINCHA ❌", 540, 1560, t, T + S4.abajo, "#fff", "#16203a", 88, 0.02); }
    destello(c, 1 - s / 0.22);
  }
  fin(c, t, 3);
}
// ---------- 5. TRUCO 3 y la advertencia ----------
function escena5(c, t) {
  const v = t - VO[4], T = VO[4];
  if (v < S5.ojo) {
    const ps = [0.75, 1.75], X = 500, Y = 1080, d = ps.reduce((a, k) => a + (v > k ? sacudida(v - k, 14, 8, 34) : 0), 0);
    camara(c, { x: 530, y: 950 + d, z: 1.05 + 0.05 * t }, [[1, () => { im(c, "spray"); ps.forEach((k, j) => { const s = v - k; if (s > 0 && s < 1.3) { const r = rnd(40 + j); for (let i = 0; i < 70; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.1, V = 90 + r() * 430, e = salida(Math.min(1, s * 1.3)); c.fillStyle = `rgba(215,242,255,${0.75 * (1 - s / 1.3)})`; c.beginPath(); c.arc(X + Math.cos(a) * V * e * 0.8, Y + Math.sin(a) * V * e * 0.6 + 70 * s * s, 3 + r() * 8, 0, 7); c.fill(); } brillo(c, X, Y - 40, 220, "215,242,255", 0.45 * (1 - s / 1.3)); } }); }]]);
    vineta(c, 0.38); sombra(c, 0.35); titulo(c, ["3. SPRAY DE", "AGUA SALADA 💧"], 240, T + 0.1, t, 135); etiqueta(c, "ANTES DE DORMIR 💤", 540, 1690, t, T + 2.2, "#fff", "#16203a", 76, -0.02);
  } else {
    const s = v - S5.ojo, h = tram(v, S5.tapa, S5.tapa + 0.5), g = v - S5.tapa - 0.3, ini = S5.usas - 0.1, paso = (S5.tapa - 0.35 - ini) / 3;
    camara(c, { x: 540 + sacudida(g, 24, 6, 40), y: 950 + sacudida(g, 24, 6, 34), z: 1.08 + 0.035 * s + 0.12 * h }, [[1, () => sec(c, "tunel", 8, h)]]); c.fillStyle = `rgba(${h > 0.5 ? "150,0,10" : "10,16,40"},${h > 0.5 ? 0.18 : 0.42 * (1 - h)})`; c.fillRect(0, 0, W, H); vineta(c, 0.55); sombra(c, 0.5);
    if (v < S5.usas - 0.1) { titulo(c, ["¡OJO! ⚠️"], 420, T + S5.ojo, t, 210, [C.ama]); etiqueta(c, "DESCONGESTIONANTES", 540, 860, t, T + S5.ojo + 0.6, "#fff", C.rojo, 92, -0.03); c.fillStyle = "#000"; emoji(c, "⚠️", 540, 1230, 300, resorte(s - 0.9, 7, 14), Math.sin(t * 6) * 0.06); }
    else { titulo(c, h > 0 ? ["¡SE TAPA MÁS! 😱"] : ["MÁXIMO 3 DÍAS"], 320, T + (h > 0 ? S5.tapa : S5.usas), t, 138, [h > 0 ? "#ff5a4a" : C.ama]);
      for (let i = 0; i < 4; i++) { const t0 = ini + i * paso, k = resorte(v - t0, 9, 17); if (v < t0) continue; const malo = i === 3, x = 170 + i * 247, y = 1560 + (malo ? 8 * Math.sin(t * 30) * (1 - clamp(g, 0, 1)) : 0); c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = "rgba(0,0,0,0.35)"; redondo(c, -104, -124, 216, 262, 26); c.fill(); c.fillStyle = "#fff"; redondo(c, -110, -134, 220, 262, 26); c.fill(); c.fillStyle = malo ? C.rojo : "#2d7dd2"; redondo(c, -110, -134, 220, 74, 26); c.fill(); c.fillRect(-110, -90, 220, 30); c.textAlign = "center"; c.fillStyle = "#fff"; c.font = "700 50px Fredoka"; c.fillText("DÍA", 0, -78); c.fillStyle = malo ? C.rojo : "#16203a"; c.font = "700 130px Fredoka"; c.fillText(String(i + 1), 0, 64); c.textAlign = "left"; c.fillStyle = "#000"; emoji(c, malo ? "❌" : "✅", 78, 106, 78, resorte(v - t0 - 0.12, 9, 17), 0); c.restore(); } }
    destello(c, 1 - s / 0.22);
  }
  destello(c, 1 - t / 0.25); fin(c, t, 4, "10,14,40");
}
// ---------- 6. CIERRE ----------
function escena6(c, t) {
  const v = t - VO[5], p = suave(t / DUR[5]);
  camara(c, { x: 535, y: lerp(820, 940, p), z: lerp(1.38, 1.06, p) }, [[1, () => im(c, "duerme")]]);
  for (let i = 0; i < 3; i++) { const u = (t * 0.33 + i / 3) % 1; c.fillStyle = "#000"; emoji(c, "💤", 720 + 60 * Math.sin(u * 6 + i) + 120 * u, lerp(700, 470, u), 70 + 60 * u, 1, 0.2, Math.sin(u * Math.PI) * 0.9); }
  vineta(c, 0.45); sombra(c, 0.45); if (v < S6.lado) titulo(c, ["¿TODAS", "LAS NOCHES?"], 260, VO[5] + 0.1, t, 140); if (v < S6.lado) etiqueta(c, "CONSULTA A UN MÉDICO 🩺", 540, 1500, t, VO[5] + 1.6, "#fff", "#2d7dd2", 76, -0.02);
  if (v >= S6.lado) titulo(c, ["¿IZQUIERDO", "O DERECHO? 👃"], 260, VO[5] + S6.lado, t, 145);
  if (v > S6.leo) { c.fillStyle = "#000"; emoji(c, "💬", 860, 1390, 125, resorte(v - S6.leo, 8, 15), -0.1); etiqueta(c, "¡COMENTA!", 500, 1410, t, VO[5] + S6.leo + 0.08, C.ama, "#16203a", 84, -0.04); }
  if (v > S6.sigue) { const s = resorte(v - S6.sigue, 7, 14), b = Math.sin(t * 5) * 6; c.save(); c.translate(540, 1650 + b); c.scale(s, s); c.fillStyle = "rgba(0,0,0,0.3)"; redondo(c, -230, -60, 460, 130, 65); c.fill(); c.fillStyle = C.azulFB; redondo(c, -236, -76, 472, 130, 65); c.fill(); c.font = `700 76px Fredoka, "Noto Color Emoji"`; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("SÍGUEME 🔔", 0, 16); c.textAlign = "left"; c.restore();
    if (v > S6.sigue + 0.35) { const q = ((v - S6.sigue - 0.35) % 1.2) / 1.2; c.fillStyle = "#000"; emoji(c, "👆", 800, 1740 - salida(q) * 40, 110, 1, -0.3, 1 - q * 0.3); } }
  destello(c, 1 - t / 0.35, "10,14,40"); destello(c, (t - (DUR[5] - 0.45)) / 0.45, "0,0,0");
}
const ESC = [escena1, escena2, escena3, escena4, escena5, escena6];
function eventos() {
  const g = (k, s) => INI[k] + VO[k] + s, e = [], add = (t, tipo) => e.push({ t, tipo });
  for (const [t0, n] of [[g(1, S2.sangre), 15], [g(1, S2.hincha), 19], [g(1, S2.aire), 15], [g(2, 0), 7], [g(2, S3.sube), 16], [g(3, 0.05), 14], [g(3, S4.nom - 0.25), 12], [g(3, S4.presion), 18], [g(3, S4.reflejo), 11], [g(4, 0.1), 13], [g(4, S5.ojo), 5], [g(4, S5.usas), 12], [g(5, 0.1), 15], [g(5, S6.lado), 18]]) for (let i = 0; i < n; i++) add(t0 + i * 0.035, "pop");
  for (const t0 of [g(0, S1.mocos), g(2, S3.menos), g(3, S4.corn), g(3, 4.7), g(3, S4.abajo), g(3, S4.arriba), g(3, S4.der), g(3, S4.izq), g(4, 2.2), g(4, S5.ojo + 0.6), g(5, 1.6), g(5, S6.leo)]) add(t0, "check");
  for (const k of [1, 2, 3, 4, 5]) add(INI[k] - 0.18, "flash"); for (const s of [S4.corn, S4.presion, S4.abajo - 0.12, S4.der]) add(g(3, s), "corte"); add(g(4, S5.ojo), "corte");
  add(g(0, S1.mocos), "golpe"); add(g(1, S2.hincha), "enojo"); add(g(1, S2.aire), "error"); add(g(2, S3.sube), "whoosh"); add(g(2, S3.sube + 0.3), "boing"); add(g(2, S3.menos), "brillo"); add(g(3, 0.1), "whoosh"); add(g(3, S4.reflejo), "ding"); add(g(3, S4.abajo), "enojo"); add(g(3, S4.arriba), "brillo"); add(g(3, S4.izq), "ding");
  add(g(4, 0.75), "swish"); add(g(4, 1.75), "swish"); add(g(4, S5.ojo), "golpe"); const ini = S5.usas - 0.1, paso = (S5.tapa - 0.35 - ini) / 3; for (let i = 0; i < 3; i++) add(g(4, ini + i * paso), "toc"); add(g(4, ini + 3 * paso), "error"); add(g(4, S5.tapa + 0.3), "golpe"); add(g(5, S6.lado), "coro"); add(g(5, S6.sigue), "boton"); return e;
}
