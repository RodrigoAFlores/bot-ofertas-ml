// Reel "El wombat y su caca cuadrada". Es CÍCLICO: al final la luna se abre y dentro ya se ve el comienzo de la escena 1.
Object.assign(C, { pelo: "#94704f", peloO: "#6b4d36", peloC: "#c09a77", nariz: "#2d211c", cubo: "#8a5a34", cuboC: "#b07c4d", cuboO: "#5f3b20", rig: "#3f8cff", ela: "#ff9a3d" });
const EMOJIS = "🟫😳🦘🌙🤔❌🏭🪵🪨✅👇💬👆🔔⏩❓";
function poli(c, pts, col) { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); }
function trazoBlando(c, pts) { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.beginPath(); const s = m(pts[n - 1], pts[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } c.closePath(); }
function blando(c, pts, col) { trazoBlando(c, pts); c.fillStyle = col; c.fill(); }
const elipse = (c, x, y, a, b, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
function flecha(c, x, y, largo, rot, s, doble = false, color = C.ama) {
  if (s <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineCap = c.lineJoin = "round";
  for (const [col, w] of [[C.tinta, 40], [color, 21]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-largo, 0); c.lineTo(largo, 0); for (const k of doble ? [-1, 1] : [1]) { c.moveTo(k * (largo - 40), -40); c.lineTo(k * largo, 0); c.lineTo(k * (largo - 40), 40); } c.stroke(); }
  c.restore();
}

// ---------- cubo (centro en x, y) ----------
function cubo(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.lineJoin = "round"; const cara = (p, col) => { c.fillStyle = c.strokeStyle = col; c.lineWidth = 12; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill(); c.stroke(); };
  cara([[-52, -30], [-26, -56], [58, -56], [32, -30]], C.cuboC); cara([[32, -30], [58, -56], [58, 26], [32, 52]], C.cuboO); cara([[-52, -30], [32, -30], [32, 52], [-52, 52]], C.cubo);
  c.lineCap = "round"; c.lineWidth = 5; for (const [a, b, r, col] of [[-30, 0, 0.5, "#c9b45c"], [6, 26, -0.7, "#7fa04a"], [-24, 34, 0.1, "#6d4526"], [12, -8, 1.2, "#6d4526"], [0, -44, 0.2, "#d6ba7c"]]) { c.strokeStyle = col; c.beginPath(); c.moveTo(a, b); c.lineTo(a + Math.cos(r) * 15, b + Math.sin(r) * 15); c.stroke(); }
  c.restore();
}
function bolita(c, x, y, r, rot) { c.save(); c.translate(x, y); c.rotate(rot); const g = c.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, C.cuboC); g.addColorStop(1, C.cuboO); elipse(c, 0, 0, r, r, g); c.strokeStyle = "#d6ba7c"; c.lineCap = "round"; c.lineWidth = r * 0.1; for (const a of [0.4, 2.4, 4.3]) { c.beginPath(); c.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5); c.lineTo(Math.cos(a + 0.4) * r * 0.65, Math.sin(a + 0.4) * r * 0.65); c.stroke(); } c.restore(); }

// ---------- wombat armado por piezas (mira a la derecha; y = suelo) ----------
// e: { paso, anda, cabeza, ojos ('normal'|'fuerza'|'susto'|'feliz'|'arriba'), rubor, aplasta, cuadrado, rx (radiografía 0..1), fase }
function wombat(c, x, y, s, e = {}, flip = false) {
  const anda = e.anda || 0, f = (e.paso || 0) * 6.283, bote = Math.abs(Math.sin(f)) * 9 * anda;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  elipse(c, 10, 4, 290, 24, "rgba(20,15,40,0.28)");
  const pata = (px, d, col) => { const k = Math.sin(f + d) * anda, alza = Math.max(0, Math.cos(f + d)) * 20 * anda; c.save(); c.translate(px, -95); c.rotate(-k * 0.38); c.fillStyle = col; redondo(c, -41, -30, 82, 125 - alza, 34); c.fill(); elipse(c, 12, 90 - alza, 46, 16, col); c.strokeStyle = "#efe2cc"; c.lineWidth = 6; c.lineCap = "round"; for (const q of [30, 44, 56]) { c.beginPath(); c.moveTo(q - 6, 92 - alza); c.lineTo(q + 6, 97 - alza); c.stroke(); } c.restore(); };
  pata(-105, 3.14, C.peloO); pata(170, 0, C.peloO);
  c.save(); c.translate(0, -bote); const ap = e.aplasta || 0; c.scale(1 + ap * 0.06, 1 - ap * 0.08);
  const cuerpo = e.cuadrado ? [[-300, -28], [-300, -28], [-300, -190], [-300, -352], [-300, -352], [-120, -352], [120, -330], [235, -215], [215, -65], [80, -28], [-150, -28]] : [[-225, -45], [-290, -150], [-245, -290], [-90, -362], [90, -345], [235, -240], [225, -70], [90, -30], [-110, -28]];
  const g = c.createLinearGradient(0, -350, 0, -30); g.addColorStop(0, "#a88260"); g.addColorStop(0.6, C.pelo); g.addColorStop(1, C.peloO); blando(c, cuerpo, g);
  // mechones
  c.strokeStyle = "rgba(75,50,32,0.4)"; c.lineWidth = 7; c.lineCap = "round"; for (const [a, b] of [[-170, -255], [-110, -210], [-40, -270], [30, -215], [-195, -165], [-70, -140], [85, -275]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a - 14, b + 10, a - 22, b + 28); c.stroke(); }
  if (e.rx > 0) { // radiografía: intestino enrollado
    c.save(); c.globalAlpha = e.rx; trazoBlando(c, cuerpo); c.clip(); c.fillStyle = "rgba(12,28,70,0.9)"; c.fillRect(-320, -380, 640, 380);
    for (const [w, col] of [[46, "#ff8fa8"], [28, "#ffc1cd"]]) { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = "round"; c.beginPath(); c.moveTo(190, -240); c.bezierCurveTo(120, -340, 60, -240, 110, -190); c.bezierCurveTo(170, -110, 40, -60, 30, -150); c.bezierCurveTo(20, -330, -60, -320, -50, -190); c.bezierCurveTo(-40, -60, -130, -60, -130, -160); c.bezierCurveTo(-130, -260, -200, -240, -290, -170); c.stroke(); }
    for (let i = 0; i < 4; i++) { const q = 0.3 + i * 0.2, u = 1 - q, B = (a, b, d, h) => u * u * u * a + 3 * u * u * q * b + 3 * u * q * q * d + q * q * q * h; cubo(c, B(-130, -130, -200, -290), B(-160, -260, -240, -170), 0.23, 0); }; c.restore();
  }
  c.restore();
  pata(-150, 0, C.pelo); pata(125, 3.14, C.pelo);
  // cabeza
  c.save(); c.translate(225, -225 - bote * 1.3); c.rotate((e.cabeza || 0) + Math.sin(f * 2) * 0.03 * anda);
  for (const k of [-52, 38]) { blando(c, [[k - 40, -60], [k - 24, -150], [k + 14, -158], [k + 42, -70]], C.peloO); blando(c, [[k - 20, -75], [k - 12, -128], [k + 8, -132], [k + 24, -75]], "#d9a48f"); }
  const h = c.createLinearGradient(0, -110, 0, 110); h.addColorStop(0, "#a88260"); h.addColorStop(1, C.pelo); elipse(c, 0, 0, 138, 114, h); elipse(c, 78, 34, 76, 62, C.peloC);
  elipse(c, 118, 2, 42, 32, C.nariz); elipse(c, 108, -9, 13, 7, "rgba(255,255,255,0.45)", -0.3);
  c.strokeStyle = C.nariz; c.lineWidth = 7; c.lineCap = "round"; const o = e.ojos || "normal", oj = [28, -34];
  c.beginPath(); if (o === "fuerza") { c.moveTo(66, 66); c.lineTo(80, 58); c.lineTo(94, 67); c.lineTo(108, 58); } else if (o === "susto") c.ellipse(92, 68, 13, 17, 0, 0, 7); else { c.moveTo(114, 34); c.quadraticCurveTo(108, 70, 62, 58); } c.stroke();
  if (o === "fuerza") { c.lineWidth = 9; c.beginPath(); c.moveTo(8, -52); c.lineTo(42, -34); c.lineTo(8, -18); c.stroke(); }
  else if (o === "feliz") { c.lineWidth = 9; c.beginPath(); c.arc(oj[0], oj[1] + 6, 20, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  else { const R = o === "susto" ? 33 : 24; elipse(c, oj[0], oj[1], R, R, "#fff"); const dy = o === "arriba" ? -8 : 0; elipse(c, oj[0] + (o === "susto" ? 6 : 5), oj[1] + dy, o === "susto" ? 12 : 16, o === "susto" ? 12 : 16, "#1a1418"); elipse(c, oj[0], oj[1] + dy - 6, 6, 6, "#fff"); if (e.parpado) elipse(c, oj[0], oj[1], R + 2, R + 2, C.pelo); }
  if (e.rubor) elipse(c, 8, 22, 26, 15, `rgba(255,95,110,${0.6 * e.rubor})`);
  c.restore(); c.restore();
}

// ---------- campo australiano ----------
const TONOS = {
  noche: { cielo: ["#0e1640", "#24327a", "#5b5aa8"], lejos: "#2b3570", medio: "#222a5c", arbol: "#1a2150", suelo: ["#4a5a7e", "#2c3560"], pasto: "#6d83a6", roca: ["#8791b5", "#5f688f"] },
  dia: { cielo: ["#58b4ee", "#a5dcf7", "#fdf0cf"], lejos: "#d99a6a", medio: "#c07b4c", arbol: "#6f8f4e", suelo: ["#dba860", "#b27638"], pasto: "#8fa648", roca: ["#c9b9a6", "#96836f"] },
  ocaso: { cielo: ["#4a2f7c", "#d0587a", "#ffb765"], lejos: "#93487a", medio: "#743a6b", arbol: "#4f2b5a", suelo: ["#c07a5a", "#6e3d55"], pasto: "#9b6a5c", roca: ["#c89a94", "#8d6274"] },
};
function luna(c, x, y, r) { const g = c.createRadialGradient(x, y, r * 0.8, x, y, r * 3); g.addColorStop(0, "rgba(255,248,214,0.5)"); g.addColorStop(1, "rgba(255,248,214,0)"); c.fillStyle = g; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); elipse(c, x, y, r, r, "#fff6d5"); elipse(c, x - r * 0.3, y - r * 0.2, r * 0.2, r * 0.17, "#ecdfb2"); elipse(c, x + r * 0.35, y + r * 0.3, r * 0.15, r * 0.13, "#ecdfb2"); elipse(c, x + r * 0.15, y - r * 0.5, r * 0.1, r * 0.09, "#ecdfb2"); }
function cielo(c, tn, t, astro) {
  const T = TONOS[tn], g = c.createLinearGradient(0, 0, 0, 1350); T.cielo.forEach((k, i) => g.addColorStop(i / 2, k)); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
  if (tn === "noche") { const r = rnd(77); for (let i = 0; i < 90; i++) { const x = r() * 1500 - 200, y = r() * 1150, a = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + r()) + i)); elipse(c, x, y, 2 + r() * 4, 2 + r() * 4, `rgba(255,255,240,${a})`); } }
  if (astro) tn === "noche" ? luna(c, ...astro) : elipse(c, astro[0], astro[1], astro[2], astro[2], "#fff4c8");
  if (tn === "dia") { const r = rnd(5); for (let i = 0; i < 4; i++) { const x = (((r() * 1700 + t * 22) % 1700) + 1700) % 1700 - 300, y = 560 + r() * 300; for (const [a, b, q] of [[0, 0, 60], [60, 14, 46], [-60, 16, 42]]) elipse(c, x + a, y + b, q * 1.3, q * 0.7, "rgba(255,255,255,0.8)"); } }
}
function lejos(c, tn, av) { const T = TONOS[tn], lom = (y, k, am, dx, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-700, H + 700); for (let x = -700; x <= W + 700; x += 20) c.lineTo(x, y - Math.max(0, Math.sin((x + dx) * k)) ** 0.5 * am - Math.sin((x + dx) * k * 2.7) * am * 0.08); c.lineTo(W + 700, H + 700); c.fill(); }; lom(1290, 0.0042, 170, av * 0.4 + 300, T.lejos); lom(1330, 0.0063, 80, av * 0.7, T.medio); }
function arboles(c, tn, av, t) {
  const T = TONOS[tn], r = rnd(13), an = 2400;
  for (let i = 0; i < 6; i++) { const x = (((i * 400 + r() * 130 - av) % an) + an) % an - 600, h = 330 + r() * 210, y = 1400; c.strokeStyle = T.arbol; c.lineCap = "round"; c.lineWidth = 34; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 24, y - h * 0.5, x + 4, y - h); c.stroke(); c.lineWidth = 18; c.beginPath(); c.moveTo(x + 12, y - h * 0.55); c.lineTo(x + 92, y - h * 0.9); c.stroke(); const m = Math.sin(t * 1.2 + i) * 8; for (const [a, b, q] of [[0, -h - 20, 100], [95, -h * 0.95, 78], [-85, -h + 25, 74]]) elipse(c, x + a + m, y + b, q * 1.25, q * 0.72, T.arbol); }
}
function suelo(c, tn, av, yS = 1390) {
  const T = TONOS[tn], g = c.createLinearGradient(0, yS, 0, H); g.addColorStop(0, T.suelo[0]); g.addColorStop(1, T.suelo[1]); c.fillStyle = g; c.beginPath(); c.moveTo(-700, H + 700); for (let x = -700; x <= W + 700; x += 30) c.lineTo(x, yS + Math.sin((x + av) * 0.006) * 14); c.lineTo(W + 700, H + 700); c.fill();
  const r = rnd(29), an = 2500; for (let i = 0; i < 60; i++) { const x = (((r() * an - av) % an) + an) % an - 700, y = yS + 40 + Math.pow(r(), 0.8) * 560, k = 0.6 + (y - yS) / 420; if (i % 4 === 0) elipse(c, x, y, 26 * k, 10 * k, T.roca[1]); else { c.strokeStyle = T.pasto; c.lineCap = "round"; c.lineWidth = 6 * k; for (const a of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + a * 10 * k, y - 20 * k, x + a * 44 * k, y - 42 * k); c.stroke(); } } }
}
function campo(c, tn, t, av, cam, frente, astro) { conCamara(c, cam, [[0.12, () => cielo(c, tn, t, astro)], [0.35, () => lejos(c, tn, av * 0.3)], [0.6, () => arboles(c, tn, av * 0.6, t)], [1, () => { suelo(c, tn, av); frente(); }]]); }
function roca(c, x, y, s, tn = "dia") { const T = TONOS[tn]; c.save(); c.translate(x, y); c.scale(s, s); elipse(c, 0, 4, 215, 20, "rgba(30,20,30,0.25)"); blando(c, [[-210, 5], [-205, -95], [-120, -165], [70, -172], [185, -110], [215, 5]], T.roca[1]); blando(c, [[-190, -70], [-115, -165], [65, -170], [140, -120], [40, -95], [-90, -85]], T.roca[0]); c.restore(); }
function tronco(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); elipse(c, 0, 4, 230, 20, "rgba(30,20,30,0.25)"); c.fillStyle = "#7b5134"; redondo(c, -220, -130, 440, 132, 60); c.fill(); c.strokeStyle = "#5d3a24"; c.lineWidth = 7; c.lineCap = "round"; for (const [a, b, w] of [[-120, -95, 130], [-60, -60, 170], [-150, -28, 120]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(a + w, b); c.stroke(); } elipse(c, 178, -64, 44, 65, "#d9b083"); c.strokeStyle = "#a87b52"; for (const q of [28, 14]) { c.beginPath(); c.ellipse(178, -64, q * 0.95, q * 1.5, 0, 0, 7); c.stroke(); } c.restore(); }
// transiciones (p 0→1, tapan todo en 0.5)
function cuboGigante(c, p) { if (p <= 0 || p >= 1) return; const k = p < 0.5 ? entrada(p * 2) : entrada(2 - p * 2); cubo(c, 540 + 10 * k * 26, 960 + 10 * k * 5, 0.4 + 32 * k, (p - 0.5) * 5 * (1 - k)); }
function lluviaCubos(c, p) { if (p <= 0 || p >= 1) return; const r = rnd(41); for (let f = 0; f <= 9; f++) for (let k = 6; k >= 0; k--) { const x = -20 + k * 185 + (f % 2) * 60, fin = f * 205 + 60, ret = (9 - f) * 0.022 + r() * 0.05, y = p < 0.5 ? lerp(-500, fin, salida(clamp((p * 2 - ret) / 0.62, 0, 1))) : fin + 2700 * entrada(clamp((p * 2 - 1 - (9 - f) * 0.02) / 0.8, 0, 1)); cubo(c, x, y, 2.35, (r() - 0.5) * 0.25); } }
function bolaBarre(c, p) { if (p <= 0 || p >= 1) return; const x = lerp(-1500, W + 1500, p); bolita(c, x, 1000, 1420, p * 7); }

// =====================================================================
// ESCENA 1 — gancho (también se dibuja con t < 0 dentro de la luna, al final de la escena 6)
// =====================================================================
const S1 = { fuerza: 1.55, cae: 3.3, cubo: 3.68 };
function escena1(c, t) {
  const v = t - VO[0], cg = v > S1.cubo, tA = cg ? VO[0] + S1.cubo : t, vA = tA - VO[0], p = v - S1.cubo;
  const lle = (tA + 1.3) / 2.9, x = lerp(-120, 580, suave(lle)), anda = clamp((0.97 - lle) * 6, 0, 1), fz = clamp((vA - S1.fuerza) / 0.3, 0, 1) * (vA < S1.cae ? 1 : 0);
  const zoom = suave((v - S1.fuerza) / 1.6), pq = cg ? salida(p / 0.35) : 0;
  const cam = { x: lerp(540, 562, zoom), y: lerp(960, 1160, zoom) + 20 * pq, z: lerp(1, 1.14, zoom) + 0.1 * pq };
  const X = x + Math.sin(tA * 60) * 5 * fz, Yc = lerp(1420, 1548, entrada((vA - S1.cae) / 0.3)) - (vA > S1.cae + 0.3 ? Math.abs(sacudida(vA - S1.cae - 0.3, 30, 9, 16)) : 0);
  campo(c, "noche", tA, 0, cam, () => {
    if (vA > S1.cae) { elipse(c, x - 325, 1605, 70, 12, "rgba(10,12,40,0.35)"); cubo(c, x - 325, Yc, 1.0, 0.1 * (1 - clamp((vA - S1.cae) / 0.3, 0, 1))); }
    wombat(c, X, 1610, 1, { paso: tA * 1.5, anda, ojos: vA > S1.cae + 0.1 ? "susto" : fz > 0.2 ? "fuerza" : "normal", rubor: fz, aplasta: fz * (0.7 + 0.3 * Math.sin(tA * 20)), cabeza: fz * 0.12, parpado: tA % 1.9 > 1.8 && !fz });
    if (fz > 0.5) for (let i = 0; i < 3; i++) { const q = (tA * 1.8 + i / 3) % 1; elipse(c, x + 170 + i * 50, 1270 - q * 90, 9, 13, `rgba(160,220,255,${1 - q})`); }
  }, [820, 640, 105]);
  vineta(c, 0.45);
  if (cg) {
    destello(c, 0.9 - p * 4.5); const A = W / 2 + (x - 325 - cam.x) * cam.z, Bq = H / 2 + (1548 - cam.y) * cam.z, R = lerp(380, 135, pq);
    c.strokeStyle = C.ama; c.lineWidth = 16; c.setLineDash([36, 18]); c.lineDashOffset = -p * 200; c.beginPath(); c.arc(A, Bq, R, 0, 7); c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 6; i++) estrellita(c, A + Math.cos(i * 1.05 + p * 3) * (R + 38), Bq + Math.sin(i * 1.05 + p * 3) * (R + 38), 24 * clamp(p * 4, 0, 1), p * 4);
  }
  titulo(c, ["¡CACA", "CUADRADA! 🟫😳"], 320, VO[0] + 0.05, t, 140);
  cuboGigante(c, (t - (DUR[0] - 0.4)) / 0.8);
}

// =====================================================================
// ESCENA 2 — quién es y cuántos deja en una noche
// =====================================================================
const S2 = { noche: 3.0, cien: 5.3 };
function escena2(c, t) {
  const v = t - VO[1];
  if (v < S2.noche) {
    campo(c, "dia", t, t * 210, { x: 540, y: 960, z: lerp(1.25, 1, suave(t / 1.2)) + (v > 1.5 ? 0.07 * rebote((v - 1.5) / 0.3) : 0) }, () => wombat(c, lerp(400, 510, salida(t)), 1610, 1.08, { paso: t * 1.4, anda: 1, ojos: v > 1.6 && v < 2.6 ? "feliz" : "normal", cabeza: Math.sin(t * 2) * 0.05 }), [250, 720, 90]);
    vineta(c, 0.35); titulo(c, ["EL WOMBAT", "DE AUSTRALIA 🦘"], 330, 0.3, v);
    if (v > 1.4) etiqueta(c, "MARSUPIAL: CRÍA EN BOLSA", 540, 1780, v, 1.5, C.ama, C.tinta, 62, -0.03);
  } else {
    const u = v - S2.noche, q = clamp(u / 2.75, 0, 1), n = Math.round(100 * Math.pow(q, 1.25)), av = u * 900, lento = v > S2.cien + 0.5;
    const a = Math.PI * (1.05 - 1.02 * q);
    c.save(); c.translate(0, sacudida(v - S2.cien - 0.45, 24, 7, 40));
    campo(c, "noche", t * 2, av, { x: 540, y: 960, z: 1 + 0.08 * rebote((v - S2.cien - 0.3) / 0.3) * (v > S2.cien + 0.3 ? 1 : 0) }, () => {
      for (let i = 0; i < 40; i++) { const nac = i * 0.085, x = 300 - (u - nac) * 900; if (u > nac && x > -200) { const k = clamp((u - nac) / 0.12, 0, 1); cubo(c, x, 1562 - (1 - k) * 80 + (i % 3) * 26, 0.82, i * 0.4); } }
      wombat(c, 620, 1610, 0.98, { paso: t * 3.6, anda: 1, ojos: lento ? "feliz" : "normal" });
    }, [540 + Math.cos(a) * 620, 1130 - Math.sin(a) * 470, 88]);
    c.restore(); vineta(c, 0.4); destello(c, 0.9 - u * 5);
    c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineCap = "round"; const r = rnd(3); for (let i = 0; i < 12; i++) { const y = 900 + r() * 800, x = (((r() * 1600 - u * 2600) % 1600) + 1600) % 1600 - 250; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 190, y); c.stroke(); }
    const s = resorte(u - 0.1, 8, 15) * (1 + (n === 100 ? 0.12 * Math.exp(-(u - 2.75) * 6) : 0)); c.save(); c.translate(540, 960); c.scale(s, s); c.fillStyle = C.tinta; redondo(c, -270, -130, 540, 230, 70); c.fill(); cubo(c, -165, -14, 1.35, Math.sin(t * 6) * 0.1); c.font = "700 170px Fredoka"; c.fillStyle = n === 100 ? C.ama : "#fff"; c.textAlign = "center"; c.fillText(String(n), 85, 44); c.textAlign = "left"; c.restore();
    emoji(c, "⏩", 940, 1780, 150, resorte(u - 0.2, 8, 15)); titulo(c, ["HASTA 100", "POR NOCHE 🌙"], 330, 0.1, u);
  }
  cuboGigante(c, (t + 0.4) / 0.8); lluviaCubos(c, (t - (DUR[1] - 0.45)) / 0.9);
}

// =====================================================================
// ESCENA 3 — ¿trasero cuadrado? ¡No!
// =====================================================================
const S3 = { no: 2.46, truco: 3.36, dentro: 4.2 };
function escena3(c, t) {
  const v = t - VO[2], no = v - S3.no, rx = suave((v - S3.truco - 0.1) / 0.5), zo = entrada((v - S3.dentro) / 1.75);
  const cam = { x: lerp(540, 330, suave((v - S3.dentro) / 0.8)), y: lerp(960, 1420, suave((v - S3.dentro) / 0.8)), z: 1 + 0.03 * t + 0.35 * suave((v - S3.truco) / 0.5) + 7 * zo };
  c.save(); c.translate(sacudida(no, 32, 7, 45), sacudida(no, 22, 7, 38));
  campo(c, "dia", t, 700, cam, () => wombat(c, 500, 1650, 1.0, { ojos: no > 0 && v < S3.truco ? "susto" : v < S3.no ? "arriba" : "normal", cabeza: v < S3.no ? -0.16 + Math.sin(t * 3) * 0.04 : 0, rx, aplasta: 0.3 * Math.sin(t * 5) }), [900, 640, 85]);
  c.restore();
  const k = resorte(v - 0.35, 7, 13) * (no > 0.55 ? Math.max(0, 1 - (no - 0.55) / 0.18) : 1);
  if (k > 0) { // nube de pensamiento
    c.save(); c.translate(500 + sacudida(no, 32, 7, 45), 870 + Math.sin(t * 2) * 8); c.scale(k, k);
    for (const [a, b, q] of [[285, 330, 22], [240, 280, 34]]) elipse(c, a, b, q, q, "#fff");
    for (const [a, b, q, w] of [[0, 0, 370, 215], [-250, 40, 170, 140], [260, 30, 180, 140], [-110, -130, 200, 120], [130, -120, 210, 125], [0, 140, 260, 110]]) elipse(c, a, b, q, w, "#fff");
    wombat(c, 0, 165, 0.86, { cuadrado: true, ojos: "feliz", aplasta: 0.4 * Math.sin(t * 9) }); 
    if (v > 1.4 && no < 0) { c.strokeStyle = C.rojo; c.lineWidth = 12; c.setLineDash([26, 16]); c.lineDashOffset = -t * 120; c.strokeRect(-285, -165, 170 * salida((v - 1.4) / 0.3), 330); c.setLineDash([]); }
    if (no > 0) emoji(c, "❌", 0, 0, 520, lerp(2.4, 1, rebote(no / 0.2)), -0.06);
    c.restore();
  }
  vineta(c, 0.35); if (no > 0) destello(c, 0.5 - no * 5, "255,60,60");
  titulo(c, v < S3.truco ? ["¿TRASERO", "CUADRADO? 🤔"] : ["¡ESTÁ", "ADENTRO! 😳"], 330, v < S3.truco ? 0.25 : S3.truco + 0.1, v);
  destello(c, (t - (DUR[2] - 0.22)) / 0.22, "255,143,168"); lluviaCubos(c, (t + 0.45) / 0.9);
}

// =====================================================================
// ESCENA 4 — cómo se forman: anillo del intestino visto de frente + tubo
// =====================================================================
const S4 = { rig: 1.4, ela: 2.9, aprieta: 4.2, rapido: 5.1, poco: 7.8, caras: 9.4, esq: 10.15 };
// forma entre círculo (m=0) y cuadrado (m=1), con radio medio r
const radio = (a, m) => { const n = 2 + 9 * m * m; return 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), n) + Math.pow(Math.abs(Math.sin(a)), n), 1 / n) * lerp(1, 0.88, m); };
function forma(c, x, y, r, m, a0 = 0, a1 = 6.2832) { const N = 90; for (let i = 0; i <= N; i++) { const a = lerp(a0, a1, i / N), q = r * radio(a, m), X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; i || a1 - a0 < 6 ? (i ? c.lineTo(X, Y) : c.moveTo(X, Y)) : c.moveTo(X, Y); } }
function escena4(c, t) {
  const v = t - VO[3], ap = v > S4.aprieta, per = 0.62, ciclos = ap ? (v - S4.aprieta) / per : 0, pul = ap ? Math.pow(Math.max(0, Math.sin(ciclos * Math.PI * 2)), 1.4) : 0;
  const pasos = Math.floor(ciclos) + suave((ciclos % 1) / 0.5), m = ap ? clamp(pasos / 9.2, 0, 1) : 0, fin = v - S4.esq - 0.75;
  const g = c.createRadialGradient(540, 940, 120, 540, 940, 1200); g.addColorStop(0, "#e86a86"); g.addColorStop(1, "#7c2347"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); const z = lerp(1.5, 1, salida(t / 0.6)) + t * 0.006; c.translate(540, 960); c.scale(z, z); c.rotate(Math.sin(t * 0.8) * 0.012); c.translate(-540, -960);
  // pliegues del fondo
  c.lineCap = "round"; for (let i = 0; i < 9; i++) { c.strokeStyle = `rgba(255,190,200,${0.10 + 0.02 * i})`; c.lineWidth = 34; c.beginPath(); c.arc(540, 940, 470 + i * 90 + Math.sin(t * 2 + i) * 10, 0, 7); c.stroke(); }
  const cx = 540, cy = 930, R = 330 - 34 * pul;
  // anillo: 4 zonas rígidas (esquinas) y 4 elásticas (caras)
  c.lineCap = "butt"; c.strokeStyle = "#ffb3c1"; c.lineWidth = 104; c.beginPath(); forma(c, cx, cy, R, m * 0.75); c.closePath(); c.stroke();
  const zonas = (off, col, t0, w, ex) => { const k = salida((v - t0) / 0.4); if (k <= 0) return; for (let i = 0; i < 4; i++) { const a = off + (i * Math.PI) / 2; c.strokeStyle = col; c.lineWidth = w + 10 * pul * ex; c.beginPath(); forma(c, cx, cy, R - 10 * pul * ex, m * 0.75, a - 0.36 * k, a + 0.36 * k); c.stroke(); } };
  zonas(0, C.ela, S4.ela, 78, 0.3); zonas(Math.PI / 4, C.rig, S4.rig, 104, 1);
  c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 8; c.beginPath(); forma(c, cx, cy, R + 34, m * 0.75); c.closePath(); c.stroke();
  // masa
  const rm = 215 - 14 * pul; c.save(); c.beginPath(); forma(c, cx, cy, rm, m); c.closePath(); const gm = c.createRadialGradient(cx - 70, cy - 90, 20, cx, cy, 300); gm.addColorStop(0, C.cuboC); gm.addColorStop(1, C.cuboO); c.fillStyle = gm; c.fill(); c.clip(); const r = rnd(9); c.lineCap = "round"; for (let i = 0; i < 34; i++) { c.strokeStyle = ["#d6ba7c", "#7fa04a", "#6d4526"][i % 3]; c.lineWidth = 9; const a = r() * 6.28, q = r() * 210, b = r() * 3; c.beginPath(); c.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); c.lineTo(cx + Math.cos(a) * q + Math.cos(b) * 28, cy + Math.sin(a) * q + Math.sin(b) * 28); c.stroke(); } c.restore();
  if (v > S4.rapido && v < S4.caras) for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, q = 520 - 70 * pul; flecha(c, cx + Math.cos(a) * q * 0.94, cy + Math.sin(a) * q * 0.94, 72, a + Math.PI, resorte(v - S4.rapido, 8, 15), false, C.rig); const b = (i * Math.PI) / 2, w = 455 - 18 * pul; if (i % 2 === 0) flecha(c, cx + Math.cos(b) * w, cy + Math.sin(b) * w, 42, b + Math.PI, 0.75 * resorte(v - S4.rapido - 0.3, 8, 15), false, C.ela); }
  if (v > S4.caras) { const k = salida((v - S4.caras) / 0.4), q = rm * radio(0, m); c.strokeStyle = C.ama; c.lineWidth = 16; c.lineCap = "round"; for (let i = 0; i < 4; i++) { c.save(); c.translate(cx, cy); c.rotate((i * Math.PI) / 2); c.beginPath(); c.moveTo(q, -q * 0.7 * k); c.lineTo(q, q * 0.7 * k); c.stroke(); c.restore(); } }
  if (v > S4.esq) for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, q = rm * radio(a, m), k = resorte(v - S4.esq - i * 0.08, 8, 14); estrellita(c, cx + Math.cos(a) * q, cy + Math.sin(a) * q, 78 * k, t * 2, "#fff"); estrellita(c, cx + Math.cos(a) * q, cy + Math.sin(a) * q, 46 * k, t * 2, C.ama); }
  c.restore();
  // tubo con la fila de fabricación
  const yT = 1590, sT = resorte(v - S4.aprieta + 0.1, 7, 13);
  if (sT > 0) { c.save(); c.translate(540, yT); c.scale(1, sT); c.fillStyle = "#ffb3c1"; c.beginPath(); c.moveTo(-600, -105); for (let x = -600; x <= 600; x += 20) c.lineTo(x, -98 + 15 * Math.sin(x * 0.018 - t * 6)); for (let x = 600; x >= -600; x -= 20) c.lineTo(x, 98 - 15 * Math.sin(x * 0.018 - t * 6)); c.fill(); c.fillStyle = "#a83a5e"; c.fillRect(-600, -66, 1200, 132); for (let i = -1; i < 7; i++) { const x = -640 + ((i + (t * 0.55) % 1) * 200), q = clamp((x + 480) / 900, 0, 1); c.beginPath(); forma(c, x, 0, 50, q); c.closePath(); const g2 = c.createRadialGradient(x - 14, -18, 4, x, 0, 62); g2.addColorStop(0, C.cuboC); g2.addColorStop(1, C.cuboO); c.fillStyle = g2; c.fill(); } c.restore(); }
  vineta(c, 0.4);
  if (v < S4.rapido) { etiqueta(c, "RÍGIDAS", 235, 1390, v, S4.rig, "#fff", C.rig, 80, -0.05); etiqueta(c, "ELÁSTICAS", 790, 1390, v, S4.ela, C.tinta, C.ela, 80, 0.04); }
  else if (v < S4.poco) etiqueta(c, "¡EMPUJAN MÁS RÁPIDO!", 540, 1760, v, S4.rapido + 0.4, "#fff", C.rig, 72, -0.03);
  else etiqueta(c, v < S4.caras ? "POCO A POCO..." : "CARAS Y ESQUINAS ✅", 540, 1760, v, v < S4.caras ? S4.poco : S4.caras + 0.05, C.ama, C.tinta, 72, -0.03);
  titulo(c, ["¡UNA FÁBRICA", "DE CUBOS! 🏭"], 330, 0.2, v);
  if (fin > 0) { cubo(c, 540, 930, 3.2 + 1.8 * rebote(fin / 0.35), -0.4 + 0.4 * salida(fin / 0.4)); }
  destello(c, 1 - t / 0.25, "255,143,168"); destello(c, 0.7 - Math.abs(fin) * 6); destello(c, (t - (DUR[3] - 0.18)) / 0.18);
}

// =====================================================================
// ESCENA 5 — para qué: marcar territorio, y no rueda
// =====================================================================
const S5 = { piedra: 0.7, tronco: 1.3, marca: 2.0, son: 3.65, rueda: 5.2 };
function escena5(c, t) {
  const v = t - VO[4];
  if (v < S5.son) {
    const llega = clamp((v - 1.75) / 0.75, 0, 1), huye = clamp((v - 3.0) / 0.65, 0, 1), xO = lerp(1450, 905, salida(llega)) + 700 * entrada(huye), media = v > 2.95;
    campo(c, "dia", t, 1500 - 0, { x: 540, y: 960, z: lerp(1.2, 1, salida(t / 0.6)) + 0.012 * t }, () => {
      roca(c, 250, 1560, 1.0); tronco(c, 560, 1790, 1.05);
      const k1 = resorte(v - S5.piedra, 7, 14), k2 = resorte(v - S5.tronco, 7, 14);
      if (k1 > 0) { cubo(c, 205, 1345 - (1 - clamp(k1, 0, 1)) * 120, 0.95 * k1, 0.05); if (v > S5.piedra + 0.25) cubo(c, 312, 1345, 0.8 * resorte(v - S5.piedra - 0.25, 7, 14), -0.08); }
      if (k2 > 0) { cubo(c, 470, 1600 - (1 - clamp(k2, 0, 1)) * 120, 0.95 * k2, -0.05); if (v > S5.tronco + 0.2) cubo(c, 585, 1602, 0.8 * resorte(v - S5.tronco - 0.2, 7, 14), 0.1); }
      if (v > 2.2) for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1; c.strokeStyle = `rgba(150,190,80,${0.8 * (1 - q)})`; c.lineWidth = 10; c.lineCap = "round"; c.beginPath(); for (let k = 0; k <= 12; k++) { const yy = 1270 - q * 130 - k * 8, xx = 215 + i * 45 + Math.sin(k * 0.7 + t * 5) * 14; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
      if (llega > 0) wombat(c, xO, 1560, 0.72, { paso: t * 3, anda: llega < 1 || huye > 0 ? 1 : 0, ojos: v > 2.55 ? "susto" : "normal", cabeza: v > 2.45 && !media ? 0.14 : 0 }, !media);
    }, [840, 660, 90]);
    vineta(c, 0.35); titulo(c, ["MARCA SU", "TERRITORIO 🪵"], 330, 1.0, v);
    if (v > 2.6) etiqueta(c, "¡AQUÍ VIVE ALGUIEN!", 620, 900, v, 2.6, "#fff", C.rojo, 70, -0.05);
  } else {
    const u = v - S5.son, w = Math.max(0, v - S5.rueda), ang = 0.21, d = 90 + 640 * w * w * 1.5;
    c.save(); c.translate(0, sacudida(u, 20, 7, 38));
    campo(c, "dia", t, 2600, { x: 540, y: 960, z: lerp(1.3, 1, rebote(u / 0.35)) + (w > 0 ? 0.05 * rebote(w / 0.3) : 0) }, () => {
      const T = TONOS.dia.roca, y0 = 1200; // roca inclinada
      c.lineJoin = "round"; blando(c, [[-160, 1900], [-160, y0 - 10], [-60, y0 - 34], [500, y0 + 110], [980, y0 + 212], [1090, 1500], [1060, 1900]], T[1]); poli(c, [[-160, y0 - 20], [20, y0 + 4], [960, y0 + 204], [1000, y0 + 262], [-160, y0 + 60]], T[0]);
      const px = (k) => k, py = (k) => y0 + 4 + (k - 20) * 0.2128; 
      const tb = Math.sin(t * 22) * 0.02 * (w > 0 && w < 0.8 ? 1 : 0); cubo(c, 300, py(300) - 78 - Math.abs(tb) * 80, 1.55, ang + tb);
      const xb = 560 + d - 90 + Math.sin(u * 9) * 6 * (w ? 0 : 1), caer = Math.max(0, xb - 985); bolita(c, xb, (caer ? py(985) : py(xb)) - 72 + caer * caer * 0.004, 74, (xb - 560) / 74);
    }, [840, 640, 90]);
    c.restore(); vineta(c, 0.35); destello(c, 0.7 - u * 5);
    if (u > 0.2 && !w) { etiqueta(c, "CUBO", 300, 1010, v, S5.son + 0.25, C.ama, C.tinta, 74, -0.04); etiqueta(c, "BOLITA", 640, 1060, v, S5.son + 0.55, "#fff", C.tinta, 74, 0.04); }
    if (w > 0.15) emoji(c, "✅", 310, 960, 210, resorte(w - 0.15, 8, 14));
    if (w > 0.45) etiqueta(c, "¡ADIÓS!", 820, 1130, v, S5.rueda + 0.45, "#fff", C.rojo, 78, 0.08);
    titulo(c, ["¡NO SALEN", "RODANDO! 🪨"], 330, S5.rueda - 0.1, v);
  }
  destello(c, 1 - t / 0.25); bolaBarre(c, (t - (DUR[4] - 0.4)) / 0.8);
}

// =====================================================================
// ESCENA 6 — cierre y ciclo: la luna se abre y dentro ya es la escena 1
// =====================================================================
const S6 = { etiq: 2.4, sigue: 4.28, luna: 4.75 };
function escena6(c, t) {
  const v = t - VO[5], fin = DUR[5], sale = suave((v - 2.2) / 1.9), lx = 850, ly = lerp(1500, 930, sale);
  const cam = { x: 540, y: 1000, z: lerp(1.3, 1, suave(t / 2.6)) };
  conCamara(c, cam, [[0.12, () => { cielo(c, "ocaso", t, null); c.fillStyle = `rgba(16,20,66,${0.6 * sale})`; c.fillRect(-600, -600, W + 1200, H + 1200); luna(c, lx, ly, 105); }], [0.35, () => lejos(c, "ocaso", 200)], [0.6, () => arboles(c, "ocaso", 900, t)], [1, () => {
    suelo(c, "ocaso", 300); elipse(c, 175, 1640, 130, 18, "rgba(30,15,40,0.3)");
    for (let i = 0; i < 6; i++) { const k = resorte(v + 0.1 - i * 0.13, 7, 14); if (k > 0) cubo(c, 172 + Math.sin(i * 2.1) * 13, 1590 - i * 104 - (1 - clamp(k, 0, 1)) * 200, 1.25 * clamp(k, 0, 1.1), Math.sin(i * 1.7) * 0.05 + Math.sin(t * 2.2) * 0.006 * i); }
    wombat(c, 600, 1640, 1.02, { ojos: v < 1.9 ? "feliz" : (t % 2.3 > 2.15 ? "feliz" : "normal"), rubor: 0.7, cabeza: v > 0.8 ? -0.13 * rebote((v - 0.8) / 0.4) : 0, aplasta: 0.25 * Math.sin(t * 4) });
    c.fillStyle = `rgba(16,20,66,${0.32 * sale})`; c.fillRect(-600, -600, W + 1200, H + 1300);
  }]]);
  vineta(c, 0.4); titulo(c, ["¿A QUIÉN SE", "LO CUENTAS? 👇"], 330, 0.15, v, 124);
  if (v > S6.etiq) { emoji(c, "💬", 920, 640, 125, resorte(v - S6.etiq, 8, 15), -0.1); etiqueta(c, "¡ETIQUÉTALO!", 520, 670, v, S6.etiq + 0.08, C.ama, C.tinta, 78, -0.05); }
  bolaBarre(c, (t + 0.4) / 0.8);
  if (v > S6.luna) { // la luna se abre
    const p = (v - S6.luna) / (fin - VO[5] - S6.luna), X = W / 2 + (lx - (W / 2 + (cam.x - W / 2) * 0.12)), Y = H / 2 + (ly - (H / 2 + (cam.y - H / 2) * 0.12)), R = lerp(95, 1700, Math.pow(suave(p), 1.5));
    c.save(); c.beginPath(); c.arc(X, Y, R, 0, 7); c.clip(); escena1(c, t - fin); destello(c, 1 - p * 3, "255,246,213"); c.restore();
    if (p < 0.97) { c.strokeStyle = "#fff6d5"; c.lineWidth = 26; c.beginPath(); c.arc(X, Y, R, 0, 7); c.stroke(); c.strokeStyle = "rgba(255,246,213,0.35)"; c.lineWidth = 70; c.beginPath(); c.arc(X, Y, R + 20, 0, 7); c.stroke(); }
  }
  if (v > S6.sigue) {
    const s = resorte(v - S6.sigue, 8, 16) * clamp((fin - t - 0.025) / 0.14, 0, 1), b = Math.sin(t * 5) * 6;
    c.save(); c.translate(540, 1760 + b); c.scale(s, s); c.fillStyle = "rgba(0,0,0,0.3)"; redondo(c, -270, -68, 540, 150, 75); c.fill(); c.fillStyle = C.azulFB; redondo(c, -276, -86, 552, 150, 75); c.fill();
    c.font = `700 88px Fredoka, "Noto Color Emoji"`; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("SÍGUEME 🔔", 0, 20); c.textAlign = "left"; emoji(c, "👆", 250, 90 - 30 * Math.abs(Math.sin(t * 5)), 115, 1, -0.3); c.restore();
  }
}

const ESC = [escena1, escena2, escena3, escena4, escena5, escena6];
function eventos() {
  const e = [], g = (k, s, tipo) => e.push({ t: INI[k] + VO[k] + s, tipo }), pops = (k, s, n) => { for (let i = 0; i < n; i++) g(k, s + i * 0.035, "pop"); }, en = (k, d, tipo) => e.push({ t: INI[k] + d, tipo });
  pops(0, 0.05, 16); g(0, S1.fuerza, "boing"); g(0, S1.fuerza + 0.8, "boing"); g(0, S1.cae + 0.3, "toc"); g(0, S1.cubo, "ding"); g(0, S1.cubo, "flash"); en(1, -0.4, "whoosh");
  pops(1, 0.3, 24); g(1, 1.5, "check"); g(1, S2.noche, "flash"); g(1, S2.noche + 0.1, "timelapse"); pops(1, S2.noche + 0.1, 20); for (let i = 0; i < 26; i++) g(1, S2.noche + 0.2 + i * 0.1, "toc"); g(1, S2.noche + 2.75, "ding"); en(2, -0.45, "rodar");
  pops(2, 0.25, 18); g(2, 0.35, "boing"); g(2, S3.no, "error"); g(2, S3.no, "golpe"); g(2, S3.truco, "whoosh"); pops(2, S3.truco + 0.1, 14); g(2, S3.dentro + 0.6, "rafaga");
  pops(3, 0.2, 21); g(3, S4.rig, "check"); g(3, S4.ela, "check"); for (let i = 0; i < 9; i++) { g(3, S4.aprieta + 0.1 + i * 0.62, i % 2 ? "toc" : "boing"); g(3, S4.aprieta + 0.16 + i * 0.62, "toc"); } g(3, S4.rapido, "swish"); g(3, S4.poco, "check"); g(3, S4.caras, "swish"); g(3, S4.esq, "brillo"); g(3, S4.esq + 0.75, "ding");
  g(4, S5.piedra, "toc"); g(4, S5.piedra + 0.25, "toc"); g(4, S5.tronco, "toc"); g(4, S5.tronco + 0.2, "toc"); pops(4, 1.0, 18); g(4, 2.6, "enojo"); g(4, 3.0, "huida"); g(4, S5.son, "golpe"); g(4, S5.son + 0.25, "check"); pops(4, S5.rueda - 0.1, 18); g(4, S5.rueda, "rodar"); g(4, S5.rueda + 0.15, "check"); en(5, -0.4, "rafaga");
  pops(5, 0.15, 22); for (let i = 0; i < 6; i++) g(5, 0.1 + i * 0.13, "toc"); g(5, 0.8, "boing"); g(5, 2.2, "brillo"); g(5, S6.etiq, "check"); g(5, S6.sigue, "boton"); g(5, S6.luna, "whoosh"); g(5, S6.luna + 0.5, "rafaga");
  return e;
}
