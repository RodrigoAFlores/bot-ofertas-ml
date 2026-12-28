// Reel "La escalera que divide a Barcelona". Capas 3D hechas con modelo3d.py; plano hecho con plano.js.
// Voz: Sebastián (ElevenLabs), a pedido de Rodrigo.
const EMOJIS = "😳🏠⛪🚪📜🏢✋✅📍💶⏳🤔💬👆🔔👵👨👧📦";
const RAFAGAS = [];
const I = () => window.IMG, J = () => window.DATOS;
const capa = (c, n, dx = 0, dy = 0) => c.drawImage(I()[n], -108 + dx, -192 + dy, 1296, 2304);
const tram = (v, a, b) => suave((v - a) / (b - a));
function flechaLatigazo(c, a) { if (a <= 0) return; const r = rnd(17); c.strokeStyle = `rgba(255,255,255,${0.35 * a})`; for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H, l = 300 + r() * 600; c.lineWidth = 2 + r() * 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + l); c.stroke(); } }
function polvo(c, x, y, tau, n = 40, an = 700) { if (tau <= 0 || tau > 1.6) return; const r = rnd(31); for (let i = 0; i < n; i++) { const a = (r() - 0.5) * 2, p = salida(tau / 1.3), R = 40 + r() * 110 * p; c.fillStyle = `rgba(222,204,176,${0.42 * (1 - tau / 1.6) * r()})`; c.beginPath(); c.arc(x + a * an * (0.45 + p * 0.55), y - r() * 170 * p + 20, R, 0, 7); c.fill(); } }
function tinte(c, a, col = "#b98a4e") { if (a <= 0) return; c.save(); c.globalCompositeOperation = "color"; c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
function sombraTitulo(c, a = 0.4, h = 640) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(8,14,34,${a})`); g.addColorStop(1, "rgba(8,14,34,0)"); c.fillStyle = g; c.fillRect(0, 0, W, h); }

// ---------- 1. GANCHO: sube hasta la cruz y cae a la terraza de la vecina ----------
const S1 = { alta: 2.4, cae: 4.35, casas: 5.44 };
function escena1(c, t) {
  const v = t - VO[0], s1 = suave((v + 0.2) / 3.2), b = clamp((v - S1.cae) / 0.75, 0, 1), cae = b * b * (3 - 2 * b), g = v - S1.casas;
  const cam = { x: lerp(540, 610, cae) + sacudida(g, 16, 7, 40), y: lerp(lerp(1130, 640, s1), 1330, cae) + sacudida(g, 26, 6, 34), z: lerp(lerp(1.32, 1.62, s1), 1.3, cae) + 0.05 * suave((v - 5) / 2), rot: 0.02 * Math.sin(t * 0.7) * (1 - cae) };
  conCamara(c, cam, [[0.35, () => capa(c, "terraza_cielo", Math.sin(t * 0.2) * 14)], [0.85, () => capa(c, "terraza_medio")], [1.12, () => capa(c, "terraza_cerca", 0, sacudida(g, 7, 5, 46))]]);
  flechaLatigazo(c, Math.sin(b * Math.PI)); vineta(c, 0.4); sombraTitulo(c, 0.35 * tram(v, 4.4, 5));
  etiqueta(c, "¡LA MÁS ALTA DEL MUNDO!", 540, 1560, clamp(t, 0, VO[0] + S1.cae + 0.1) === t ? t : -9, VO[0] + S1.alta, C.ama, "#16203a", 66, -0.03);
  titulo(c, ["¿DERRIBAR", "CASAS? 😳🏠"], 290, VO[0] + 4.75, t, 150);
  if (g > 0) destello(c, 0.35 - g * 2.2, "255,70,50");
  destello(c, 1 - t / 0.35, "0,0,0"); destello(c, (t - (DUR[0] - 0.22)) / 0.22);
}

// ---------- 2. LO QUE FALTA: regla de 172,5 m y la fachada en línea punteada ----------
const S2 = { alta: 3.12, falta: 5.6, entrada: 6.24, gloria: 7.6 };
function baseFrente(c, t, alfaCasas = 1) {
  return [[0.3, () => capa(c, "frente_cielo", Math.sin(t * 0.15) * 18)], [0.94, () => { c.fillStyle = "#35363c"; c.fillRect(-108, 1250, 1296, 900); capa(c, "frente_medio"); }], [0.97, () => gloriaPunteada(c, t)], [1.06, () => { c.globalAlpha = alfaCasas; capa(c, "frente_casas"); c.globalAlpha = 1; }]];
}
function gloriaPunteada(c, t) {
  if (t > 40) return; const v = t - VO[1], p = tram(v, S2.falta - 0.2, S2.gloria - 0.3); if (p <= 0) return; const f = J().frente;
  const cu = new Path2D(); f.cuerpo.forEach(([x, y], i) => i ? cu.lineTo(x, y) : cu.moveTo(x, y)); cu.closePath();
  c.save(); c.globalAlpha = p; c.fillStyle = `rgba(255,212,59,${0.2 + 0.1 * Math.sin(t * 7)})`; c.fill(cu);
  for (const tw of f.torres) { const q = new Path2D(); const pts = [...tw[0], ...[...tw[1]].reverse()]; pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); c.fill(q); }
  c.lineCap = "round"; c.lineJoin = "round"; const largo = 900 * p;
  for (const [an, col] of [[13, "rgba(16,24,50,0.85)"], [6, "#ffe066"]]) { c.lineWidth = an; c.strokeStyle = col; c.setLineDash([20, 15]); c.lineDashOffset = -t * 40; c.stroke(cu);
    for (const tw of f.torres) for (const l of tw) { c.beginPath(); l.slice(0, Math.max(2, Math.ceil(l.length * p))).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
    for (const a of f.arcos) { c.beginPath(); a.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } }
  c.restore();
}
function escena2(c, t) {
  const v = t - VO[1], ab = tram(v, 4.9, 6.1), f = J().frente;
  const cam = { x: lerp(lerp(560, 540, tram(v, 0, 3)), 590, ab), y: lerp(lerp(1010, 880, tram(v, 0, 3)), 1080, ab), z: lerp(lerp(1.3, 1.06, tram(v, -0.4, 2.8)), 1.62, ab) + 0.05 * suave((v - 6) / 3) + 0.018 * Math.max(0, v - 2) };
  conCamara(c, cam, [...baseFrente(c, t, lerp(1, 0.2, tram(v, 5.1, 5.9))), [0.94, () => {
    const p = salida((v - S2.alta + 0.25) / 1.0), al = 1 - tram(v, 4.8, 5.3); if (p <= 0 || al <= 0) return; const [[x, y0], [x1, y1]] = f.alto, X = 150, Y = lerp(y0, y1, p);
    c.save(); c.globalAlpha = al; for (const [an, col] of [[24, C.tinta], [13, C.ama]]) { c.strokeStyle = col; c.lineWidth = an; c.lineCap = "round"; c.beginPath(); c.moveTo(X - 34, y0); c.lineTo(X + 34, y0); c.moveTo(X, y0); c.lineTo(X, Y); c.moveTo(X - 34, Y); c.lineTo(X + 34, Y); c.stroke(); }
    c.setLineDash([18, 14]); c.lineWidth = 6; c.strokeStyle = "#fff"; c.beginPath(); c.moveTo(X + 50, Y); c.lineTo(f.cruz[0], Y); c.stroke(); c.restore();
  }]]);
  vineta(c, 0.4); sombraTitulo(c, 0.35);
  if (v < 5.1) { etiqueta(c, "SAGRADA FAMILIA ⛪", 540, 270, t, VO[1] + 0.32, C.ama, "#16203a", 82, -0.02); etiqueta(c, "BARCELONA", 540, 400, t, VO[1] + 1.6, "#fff", C.rojo, 58, 0.02); }
  if (v < 4.95) etiqueta(c, "¡172,5 METROS!", 540, 1640, t, VO[1] + S2.alta + 0.3, "#fff", "#2d7dd2", 82);
  titulo(c, ["FALTA", "LA ENTRADA 🚪"], 270, VO[1] + S2.falta, t, 142);
  etiqueta(c, "FACHADA DE LA GLORIA", 540, 1650, t, VO[1] + S2.gloria, C.ama, "#16203a", 72, -0.03);
  if (v > S2.entrada) { const s = resorte(v - S2.entrada, 7, 14) * (1 + 0.06 * Math.sin(t * 8)); c.save(); c.translate(540, 1130); c.scale(s, s); c.font = "700 330px Fredoka"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 46; c.strokeStyle = C.tinta; c.strokeText("?", 0, 110); c.fillStyle = "#fff"; c.fillText("?", 0, 110); c.textAlign = "left"; c.restore(); }
  destello(c, 1 - t / 0.25);
  // el plano se desenrolla de arriba hacia abajo
  const d = (t - (DUR[1] - 0.6)) / 0.6; if (d > 0) desenrolla(c, suave(d));
}
function hojaPlano(c, cx, cy, z) { const im = I().plano, vw = W / z, vh = H / z, x = clamp(cx - vw / 2, 0, W - vw), y = clamp(cy - vh / 2, 0, H - vh), k = im.width / W; c.drawImage(im, x * k, y * k, vw * k, vh * k, 0, 0, W, H); }
function desenrolla(c, p) {
  const y = p * (H + 130); c.save(); c.beginPath(); c.rect(0, 0, W, y); c.clip(); hojaPlano(c, 540, 960, 1); c.restore();
  if (p < 1) { const g = c.createLinearGradient(0, y - 60, 0, y + 70); g.addColorStop(0, "#7d5a30"); g.addColorStop(0.3, "#f3e2b8"); g.addColorStop(0.62, "#d3b179"); g.addColorStop(1, "#5e3f1e"); c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(0, y + 50, W, 50); c.fillStyle = g; c.fillRect(0, y - 60, W, 130); }
}

// ---------- 3. LOS PLANOS → cobran vida → caen las casas ----------
const S3 = { esc: 1.84, vida: 3.48, prob: 5.76, cae: 7.3, golpe: 8.12 };
function escena3(c, t) {
  const v = t - VO[2];
  if (v < S3.vida + 0.35) {
    const a = tram(v, -0.2, 1.0), b = tram(v, 1.05, 2.15);
    const x = 540, y = lerp(lerp(960, 640, a), 1690, b), z = lerp(lerp(1, 1.75, a), 2.35, b) + 0.12 * suave((v - 2) / 2);
    hojaPlano(c, x, y, z); const Y = (m) => (m - clamp(y - H / z / 2, 0, H - H / z)) * z, X = (m) => (m - (540 - W / z / 2)) * z;
    if (v > S3.esc) { const q = v - S3.esc, p = salida(q / 0.9); c.save(); c.strokeStyle = "#d3301c"; c.lineWidth = 11; c.lineCap = "round"; c.setLineDash([2200 * p, 4000]); c.strokeRect(X(375), Y(1703), 330 * z, 112 * z); c.setLineDash([]); c.fillStyle = `rgba(225,60,30,${0.16 + 0.1 * Math.sin(t * 9)})`; c.fillRect(X(375), Y(1703), 330 * z, 112 * z); c.restore();
      emoji(c, "👆", 540, Y(1850) + 60 + Math.sin(t * 9) * 16, 170, resorte(q - 0.5, 8, 15)); }
    vineta(c, 0.45); etiqueta(c, "LOS PLANOS DEL TEMPLO 📜", 540, 1730, v < 1.35 ? t : -9, VO[2] + 0.15, C.ama, "#16203a", 66, -0.02);
    if (v > 1.45) etiqueta(c, "¡UNA ESCALERA GIGANTE!", 540, 300, t, VO[2] + S3.esc, "#fff", C.rojo, 76, -0.03);
    c.save(); c.font = "700 30px Fredoka"; c.fillStyle = "rgba(60,34,18,0.75)"; c.textAlign = "right"; c.fillText("Recreación ilustrativa", 1000, 1870); c.restore();
  }
  const m = clamp((v - S3.vida) / 0.35, 0, 1);
  if (m > 0) {
    c.save(); c.globalAlpha = m; const g = v - S3.golpe, f = clamp((v - S3.cae) / (S3.golpe - S3.cae), 0, 1), dy = -1750 * (1 - f * f) - Math.abs(sacudida(g, 55, 6, 13)), q = tram(v, 5.2, 7.2);
    const cam = { x: lerp(560, 650, tram(v, 3.6, 5.4)) - 60 * salida(g / 0.5) + sacudida(g, 24, 6, 42), y: lerp(lerp(930, 1130, tram(v, 3.4, 5)), 1200, q) + sacudida(g, 40, 6, 36), z: lerp(lerp(1.45, 1.05, tram(v, 3.4, 5)), 1.36, q) - 0.24 * salida(g / 0.5) };
    const p0 = J().proyecto; conCamara(c, cam, [[0.3, () => capa(c, "proyecto_cielo")], [1, () => { capa(c, "proyecto_medio"); const pu = tram(v, 4.0, 4.6) * (1 - tram(v, 8, 8.2)); if (pu > 0) { const e = p0.escalera, k = new Path2D(); e.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); k.closePath(); c.globalAlpha = pu; c.fillStyle = `rgba(255,212,59,${0.18 + 0.14 * Math.sin(t * 8)})`; c.fill(k); c.strokeStyle = C.ama; c.lineWidth = 7; c.stroke(k); c.globalAlpha = 1; }
      if (f > 0) { c.fillStyle = `rgba(0,0,0,${0.4 * f})`; c.beginPath(); c.ellipse(650, 1560, 560 * f, 260 * f, 0, 0, 7); c.fill(); capa(c, "proyecto_casas", 0, dy); polvo(c, 640, 1700, g, 60, 720); } }]]);
    c.restore(); vineta(c, 0.4 * m); sombraTitulo(c, 0.38 * m);
    if (v > S3.vida + 0.2 && v < 5.6) etiqueta(c, "ASÍ PODRÍA QUEDAR", 540, 270, t, VO[2] + S3.vida + 0.25, C.ama, "#16203a", 78, -0.02);
    if (v < 5.7) etiqueta(c, "UN PUENTE SOBRE LA CALLE", 540, 1700, t, VO[2] + 4.28, "#fff", "#2d7dd2", 60, -0.02);
    if (v < S3.golpe) titulo(c, ["¿EL PROBLEMA?"], 300, VO[2] + S3.prob, t, 130, [C.ama]);
    titulo(c, ["¡AQUÍ VIVE", "GENTE! 🏢"], 280, VO[2] + S3.golpe, t, 158);
    if (g > 0) destello(c, 0.75 - g * 4); destello(c, 0.6 * (1 - (v - S3.vida) / 0.4), "255,244,210");
  }
  destello(c, (t - (DUR[2] - 0.25)) / 0.25, "20,12,4");
}

// ---------- 4. 1974: se opone el templo, llega el permiso y el edificio crece ----------
const S4 = { anio: 1.95, opuso: 4.24, constr: 5.04, sello: 7.6, crece: 7.95, fam: 8.76, fin: 9.5 };
function timbre(c, txt, x, y, tau, col, rot, tam) { if (tau <= 0) return; const s = lerp(2.6, 1, salida(tau / 0.16)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha = clamp(tau / 0.08, 0, 1); c.font = `700 ${tam}px Fredoka`; c.textAlign = "center"; const w = c.measureText(txt).width; c.fillStyle = "rgba(255,250,235,0.93)"; redondo(c, -w / 2 - 44, -tam, w + 88, tam * 1.55, 22); c.fill(); c.strokeStyle = col; c.lineWidth = 12; redondo(c, -w / 2 - 30, -tam + 14, w + 60, tam * 1.55 - 28, 14); c.stroke(); c.fillStyle = col; c.fillText(txt, 0, tam * 0.14); c.textAlign = "left"; c.restore(); }
function escena4(c, t) {
  const v = t - VO[3], P = J().bloque.pisos, n = P.length - 1, h = clamp((v - S4.crece) / (S4.fin - S4.crece), 0, 1) * n, k = Math.min(n - 1, Math.floor(h)), fr = h >= n ? 1 : rebote(clamp((h - k) * 1.3, 0, 1)), L = [0, 1, 2].map((i) => [lerp(P[k][i][0], P[k + 1][i][0], fr), lerp(P[k][i][1], P[k + 1][i][1], fr)]);
  const g = v - S4.sello, q = tram(v, 4.6, 6.4), cam = { x: lerp(lerp(470, 560, tram(v, 0, 4)), 640, q) + sacudida(g, 18, 7, 42), y: lerp(1000, 1040, q) + sacudida(g, 24, 7, 36), z: lerp(lerp(1.02, 1.12, tram(v, 0, 4)), 1.34, q) - 0.16 * tram(v, 8.6, 10.2) + 0.014 * Math.max(0, v - 1) };
  const edif = () => { c.beginPath(); c.moveTo(L[0][0] - 60, L[0][1]); c.lineTo(L[0][0], L[0][1]); c.lineTo(L[1][0], L[1][1]); c.lineTo(L[2][0] + 40, L[2][1]); c.lineTo(L[2][0] + 40, 2100); c.lineTo(L[0][0] - 60, 2100); };
  conCamara(c, cam, [[0.35, () => capa(c, "bloque_cielo", -t * 5)], [1, () => { capa(c, "bloque_medio");
    const fa = tram(v, S4.constr - 0.1, S4.constr + 0.4) * (1 - tram(v, 9.2, 9.5));
    if (fa > 0) { const T = P[n], B = P[0]; c.save(); c.globalAlpha = fa; c.beginPath(); c.moveTo(...B[0]); c.lineTo(...T[0]); c.lineTo(...T[1]); c.lineTo(...B[1]); c.closePath(); c.fillStyle = `rgba(255,75,55,${0.2 + 0.09 * Math.sin(t * 8)})`; c.fill(); c.setLineDash([22, 15]); c.lineDashOffset = -t * 40; for (const [an, co] of [[13, "rgba(16,24,50,0.8)"], [6, "#fff"]]) { c.lineWidth = an; c.strokeStyle = co; c.stroke(); } c.restore(); }
    if (h > 0) { c.save(); if (h < n) { edif(); c.clip(); } capa(c, "bloque_ed70"); c.restore(); if (h < n) polvo(c, 720, L[1][1] + 20, 0.25 + (h % 1) * 0.5, 18, 330); }
    capa(c, "bloque_arboles");
    if (v > S4.fam) [[430, 1000], [560, 930], [660, 1060], [500, 1160], [690, 820]].forEach(([x, y], i) => { const s = resorte(v - S4.fam - 0.25 - i * 0.17, 8, 15); if (s > 0) { c.fillStyle = "rgba(255,255,255,0.94)"; c.beginPath(); c.arc(x, y, 50 * s, 0, 7); c.fill(); c.fillStyle = "#000"; emoji(c, ["👵", "📦", "👨", "📦", "👧"][i], x, y + 4, 62, s); } });
  }]]);
  tinte(c, 0.85 * (1 - tram(v, 8.6, 9.6))); vineta(c, 0.45); sombraTitulo(c, 0.4);
  if (v < 1.75) titulo(c, ["LO POLÉMICO..."], 330, VO[3] + 0.4, t, 124, [C.ama]);
  if (v < S4.sello) { titulo(c, ["1974"], 340, VO[3] + S4.anio, t, 240, [C.ama]); if (v > S4.opuso) { emoji(c, "✋", 540, 960, 420, resorte(v - S4.opuso, 7, 14) * (1 - tram(v, 5.3, 5.6)), Math.sin(t * 6) * 0.05); etiqueta(c, "EL TEMPLO SE OPUSO", 540, 1680, t, VO[3] + S4.opuso + 0.1, "#fff", C.rojo, 80, -0.03); } }
  else { timbre(c, "PERMISO APROBADO", 540, 330, g, "#1b8f4a", -0.05, 92); etiqueta(c, "Y LLEGARON LAS FAMILIAS", 540, 1700, t, VO[3] + S4.fam, "#fff", "#27a55a", 66, -0.02); }
  if (g > 0) destello(c, 0.5 - g * 4); destello(c, 1 - t / 0.3, "20,12,4"); destello(c, (t - (DUR[3] - 0.22)) / 0.22);
}

// ---------- 5. 1976 y la negociación ----------
const S5 = { plan: 1.36, marco: 1.76, hoy: 3.93, casa: 5.2, dinero: 7.28, aun: 8.9 };
function balanza(c, t, v) {
  const a = 0.13 * Math.sin((v - 5) * 2.4) * tram(v, 5, 5.6) - 0.1 * ventana(v, 5.3, 6.9, 0.3, 0.4) + 0.1 * ventana(v, 7.3, 8.6, 0.3, 0.5), s = resorte(v - S5.hoy - 0.1, 7, 13), X = 540, Y = 860;
  c.save(); c.translate(X, 1100); c.scale(s, s); c.translate(-X, -1100);
  const oro = (x0, x1) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, "#8a5a12"); g.addColorStop(0.35, "#ffe08a"); g.addColorStop(0.6, "#e0a030"); g.addColorStop(1, "#7a4c0c"); return g; };
  c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 30; c.shadowOffsetY = 16;
  c.fillStyle = oro(515, 565); redondo(c, 520, Y, 40, 560, 16); c.fill(); c.fillStyle = oro(360, 720); redondo(c, 370, 1400, 340, 56, 26); c.fill(); redondo(c, 430, 1356, 220, 60, 26); c.fill();
  c.save(); c.translate(X, Y); c.rotate(a); c.fillStyle = oro(-340, 340); redondo(c, -345, -17, 690, 34, 17); c.fill(); c.restore();
  c.fillStyle = oro(500, 580); c.beginPath(); c.arc(X, Y, 42, 0, 7); c.fill();
  for (const [k, e, t0] of [[-1, "🏠", S5.casa], [1, "💶", S5.dinero]]) { const x = X + k * 335 * Math.cos(a), y = Y + k * 335 * Math.sin(a), py = y + 290; c.shadowColor = "transparent"; c.strokeStyle = "#f2cf78"; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 135, py); c.lineTo(x, y); c.lineTo(x + 135, py); c.stroke(); const q = resorte(v - t0, 8, 15); if (q > 0) emoji(c, e, x, py - 78 - (1 - clamp(q, 0, 1)) * 300, 190, Math.min(1.15, q)); c.shadowColor = "rgba(0,0,0,0.5)"; c.fillStyle = oro(x - 165, x + 165); c.beginPath(); c.moveTo(x - 165, py); c.quadraticCurveTo(x, py + 130, x + 165, py); c.closePath(); c.fill(); }
  c.restore();
}
function escena5(c, t) {
  const v = t - VO[4];
  if (v < S5.hoy) {
    const a = tram(v, S5.marco - 0.05, S5.marco + 0.4), p = 0.72 + 0.28 * Math.cos((v - S5.marco) * 7), z = J().aerea.centros;
    conCamara(c, { x: lerp(500, 575, tram(v, 0, 3.6)), y: lerp(900, 1130, tram(v, 0, 3.6)), z: lerp(1.02, 1.5, tram(v, 0.4, 3.9)), rot: lerp(-0.03, 0.03, v / 4) }, [[1, () => { capa(c, "aerea_todo"); if (a > 0) { c.globalAlpha = a * p; capa(c, "zonas_todo"); c.globalAlpha = 1; z.forEach(([x, y], i) => emoji(c, "📍", x, y - 60 - Math.abs(Math.sin(t * 5 + i)) * 24, 150, resorte(v - S5.marco - 0.15 - i * 0.2, 8, 15))); } }]]);
    vineta(c, 0.45); sombraTitulo(c, 0.45); titulo(c, ["1976:", "ZONA MARCADA"], 280, VO[4] + S5.plan, t, 136); destello(c, 1 - t / 0.25);
  } else {
    const q = v - S5.hoy; c.save(); c.translate(540, 960); c.scale(1.12 + q * 0.012, 1.12 + q * 0.012); c.drawImage(I().fondo, -540, -960, 1080, 1920); c.restore(); balanza(c, t, v); vineta(c, 0.5);
    titulo(c, ["HOY NEGOCIAN"], 330, VO[4] + S5.hoy + 0.05, t, 130, [C.ama]);
    if (v < 7.1) etiqueta(c, "¿OTRA CASA EN EL BARRIO?", 540, 500, t, VO[4] + S5.casa, "#fff", "#27a55a", 66, -0.02); else if (v < S5.aun) etiqueta(c, "¿O UNA INDEMNIZACIÓN?", 540, 500, t, VO[4] + S5.dinero, "#fff", "#2d7dd2", 70, 0.02);
    etiqueta(c, "AÚN SIN ACUERDO FINAL ⏳", 540, 1660, t, VO[4] + S5.aun, "#fff", C.rojo, 70, -0.03); destello(c, 0.8 - q * 5);
  }
  destello(c, (t - (DUR[4] - 0.35)) / 0.35, "10,10,30");
}

// ---------- 6. CIERRE ----------
const S6 = { razon: 1.3, leo: 2.72, sigue: 4.3 };
function escena6(c, t) {
  const v = t - VO[5], p = suave(t / DUR[5]);
  conCamara(c, { x: 540, y: lerp(840, 930, p), z: lerp(1.42, 1.0, p) }, [[0.3, () => capa(c, "noche_cielo", -t * 5)], [0.94, () => { capa(c, "noche_medio"); const [x, y] = J().noche_cruz, r = 210 + 26 * Math.sin(t * 2.6), g = c.createRadialGradient(x, y, 5, x, y, r); g.addColorStop(0, "rgba(255,246,214,0.55)"); g.addColorStop(1, "rgba(255,236,190,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }], [1.06, () => capa(c, "noche_casas")]]);
  const r = rnd(8); for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * 620, a = 0.25 + 0.6 * Math.abs(Math.sin(t * (0.6 + r()) + i)); c.fillStyle = `rgba(255,255,255,${a * 0.7})`; c.beginPath(); c.arc(x, y, 1 + r() * 2.2, 0, 7); c.fill(); }
  vineta(c, 0.5); sombraTitulo(c, 0.4); titulo(c, ["¿QUIÉN TIENE", "LA RAZÓN? 🤔"], 250, VO[5] + S6.razon, t, 134);
  if (v > S6.leo) { emoji(c, "💬", 880, 545, 125, resorte(v - S6.leo, 8, 15), -0.1); etiqueta(c, "¡COMENTA!", 520, 565, t, VO[5] + S6.leo + 0.08, C.ama, "#16203a", 80, -0.04); }
  if (v > S6.sigue) {
    const s = resorte(v - S6.sigue, 7, 14), b = Math.sin(t * 5) * 6; c.save(); c.translate(540, 1690 + b); c.scale(s, s); c.fillStyle = "rgba(0,0,0,0.3)"; redondo(c, -230, -60, 460, 130, 65); c.fill(); c.fillStyle = C.azulFB; redondo(c, -236, -76, 472, 130, 65); c.fill();
    c.font = `700 76px Fredoka, "Noto Color Emoji"`; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("SÍGUEME 🔔", 0, 16); c.textAlign = "left"; c.restore();
    if (v > S6.sigue + 0.4) { const q = ((v - S6.sigue - 0.4) % 1.2) / 1.2; emoji(c, "👆", 800, 1775 - salida(q) * 40, 110, 1, -0.3, 1 - q * 0.3); }
  }
  destello(c, 1 - t / 0.4, "10,10,30"); destello(c, (t - (DUR[5] - 0.6)) / 0.6, "0,0,0");
}
const ESC = [escena1, escena2, escena3, escena4, escena5, escena6];
function eventos() {
  const g = (k, s) => INI[k] + VO[k] + s, e = [], add = (t, tipo) => e.push({ t, tipo });
  for (const [t0, n] of [[g(0, 4.75), 16], [g(1, S2.falta), 14], [g(2, S3.prob), 12], [g(2, S3.golpe), 15], [g(3, 0.4), 11], [g(3, S4.anio), 4], [g(4, S5.plan), 15], [g(4, S5.hoy + 0.05), 11], [g(5, S6.razon), 19]]) for (let i = 0; i < n; i++) add(t0 + i * 0.035, "pop");
  for (const t0 of [g(0, S1.alta), g(1, 0.32), g(1, 1.6), g(1, S2.alta + 0.3), g(1, S2.gloria), g(2, 0.15), g(2, S3.esc), g(2, 4.28), g(3, S4.opuso + 0.1), g(3, S4.fam), g(4, S5.casa), g(4, S5.dinero), g(4, S5.aun), g(5, S6.leo)]) add(t0, "check");
  add(g(0, S1.cae), "whoosh"); add(g(0, S1.casas), "golpe"); add(INI[1] - 0.2, "flash"); add(g(1, S2.alta - 0.25), "whoosh"); add(g(1, S2.falta), "brillo"); add(g(1, S2.entrada), "boing"); add(INI[2] - 0.6, "rodar");
  add(g(2, 1.05), "whoosh"); add(g(2, S3.vida), "brillo"); add(g(2, S3.cae), "whoosh"); add(g(2, S3.golpe), "golpe"); add(g(2, S3.golpe + 0.02), "crack"); add(INI[3], "whoosh");
  add(g(3, S4.anio), "ding"); add(g(3, S4.opuso), "error"); add(g(3, S4.sello + 0.1), "golpe"); for (let i = 0; i < 11; i++) add(g(3, S4.crece + 0.1 + i * 0.14), "toc"); add(INI[4] - 0.15, "corte");
  add(g(4, S5.marco), "enojo"); add(g(4, S5.hoy), "corte"); add(g(4, S5.aun), "tic"); add(INI[5] - 0.2, "whoosh"); add(g(5, S6.razon), "coro"); add(g(5, S6.sigue), "boton");
  return e;
}
