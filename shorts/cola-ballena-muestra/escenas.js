// Muestra de 5 s: "La cola de la ballena". Sin voz (los v*.mp3 son silencio).
Object.assign(C, { lomo: "#2f5f9e", lomoO: "#1f4478", panza: "#e4eff8", surco: "#a9c3da", pez: "#ff8a2b", pezO: "#e2601a", pezC: "#ffc76b", piel: "#a8744a", pielO: "#7d5233", pielC: "#dcb487" });
const EMOJIS = "🐟🐋🐾";

// curva suave que pasa por una tabla de valores
const perfil = (tab, u) => { const x = clamp(u, 0, 1) * (tab.length - 1), i = Math.min(tab.length - 2, Math.floor(x)); return lerp(tab[i], tab[i + 1], x - i); };
// vista 3/4: x = adelante, y = arriba, z = hacia nosotros
const pr = (x, y, z) => [x * 0.94 - z * 0.55, -y + z * 0.34];
function poli(c, pts, col) { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); }
// curva cerrada redondeada
function blando(c, pts, col) {
  const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.fillStyle = col; c.beginPath(); const s = m(pts[n - 1], pts[0]); c.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
  c.closePath(); c.fill();
}

// ---------- fondo ----------
function agua(c, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#6fdcf2"); g.addColorStop(0.35, "#2ba3dc"); g.addColorStop(0.75, "#1767b0"); g.addColorStop(1, "#0f3f82");
  c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
  for (let i = 0; i < 7; i++) {
    const x = -200 + i * 230 + Math.sin(t * 0.7 + i) * 40, a = 0.1 + 0.06 * Math.sin(t * 1.5 + i * 2), h = c.createLinearGradient(0, -200, 0, 1500);
    h.addColorStop(0, `rgba(255,255,255,${a * 1.8})`); h.addColorStop(1, "rgba(255,255,255,0)");
    poli(c, [[x, -300], [x + 90, -300], [x - 180, 1500], [x - 420, 1500]], h);
  }
}
function fondoMar(c, t, dx) {
  for (const [y, col, k, am] of [[1560, "#1a5fa3", 0.004, 70], [1700, "#134b88", 0.006, 50]]) {
    c.fillStyle = col; c.beginPath(); c.moveTo(-600, H + 700);
    for (let x = -600; x <= W + 600; x += 30) c.lineTo(x, y + Math.sin((x + dx) * k) * am + Math.sin((x + dx) * k * 2.7) * am * 0.4);
    c.lineTo(W + 600, H + 700); c.fill();
  }
  const r = rnd(21), an = 2400;
  for (let i = 0; i < 22; i++) {
    const x = (((r() * an - dx) % an) + an) % an - 600, y = 1790 + r() * 130, h = 120 + r() * 190;
    c.strokeStyle = ["#1f8f86", "#d1567f", "#2aa877", "#e2864f"][i % 4]; c.lineCap = "round"; c.lineWidth = 22;
    for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(x, y + 100); c.quadraticCurveTo(x + k * 20, y - h * 0.5, x + k * 50 + Math.sin(t * 2 + i) * 18, y - h * (k ? 0.75 : 1)); c.stroke(); }
  }
}
function burbujas(c, t, n, sem, vx) {
  const r = rnd(sem), an = W + 400;
  for (let i = 0; i < n; i++) {
    const y = H + 60 - ((r() * 2100 + t * (120 + r() * 160)) % 2100), x = (((r() * an - t * vx) % an) + an) % an - 200 + Math.sin(t * 3 + i) * 12, q = 5 + r() * 17;
    c.fillStyle = "rgba(255,255,255,0.16)"; c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.8)"; c.beginPath(); c.arc(x - q * 0.35, y - q * 0.35, q * 0.2, 0, 7); c.fill();
  }
}
function ojazo(c, x, y, q, parp = 0) {
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill();
  c.fillStyle = "#142036"; c.beginPath(); c.arc(x + q * 0.2, y, q * 0.68, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y - q * 0.28, q * 0.25, 0, 7); c.fill();
}
// cuerpo a partir de una columna que ondula. eje "y" (arriba-abajo) o "z" (lado a lado)
function columna(L, tab, amp, eje, fase, exp = 2) {
  const N = 48, o = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, d = amp * (0.06 + Math.pow(u, exp)) * Math.sin(fase - u * 2.6), x = L * (0.5 - u);
    o.push({ u, x, d, p: eje === "y" ? pr(x, d, 0) : pr(x, 0, d), r: perfil(tab, u) });
  }
  return o;
}
const banda = (s, a, b, u0 = 0, u1 = 1) => { const q = s.filter((k) => k.u >= u0 && k.u <= u1); return [...q.map((k) => [k.p[0], k.p[1] + a * k.r]), ...q.reverse().map((k) => [k.p[0], k.p[1] + b * k.r])]; };
const en = (s, u) => s[Math.round(u * 48)];

// ---------- pez: cola VERTICAL, se mueve de lado a lado ----------
const TPEZ = [8, 70, 108, 132, 145, 148, 142, 130, 112, 90, 66, 44, 30];
function pez(c, x, y, s, fase) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const e = columna(620, TPEZ, 105, "z", fase), f = e[48], a = 0.95 * Math.cos(fase - 2.9);
  // aleta caudal: plano vertical que gira a los lados
  const q = (b, h) => pr(f.x - b * Math.cos(a), h, f.d - b * Math.sin(a) * 1.0);
  const forma = [[-25, 20], [70, 85], [215, 205], [235, 150], [165, 0], [235, -150], [215, -205], [70, -85], [-25, -20]];
  blando(c, forma.map((k) => q(...k)), C.pezO);
  c.strokeStyle = C.pezC; c.lineWidth = 7; c.lineCap = "round";
  for (const h of [-120, -60, 0, 60, 120]) { const A = q(35, h * 0.25), B = q(140 + Math.abs(h) * 0.35, h); c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke(); }
  // dorsal y anal
  const D = (u, h) => { const k = en(e, u); return [k.p[0], k.p[1] - h]; };
  blando(c, [D(0.24, 110), D(0.34, 225), D(0.5, 245), D(0.7, 190), D(0.76, 60)], C.pezO);
  blando(c, [D(0.55, -80), D(0.68, -190), D(0.78, -150), D(0.8, -40)], C.pezO);
  const g = c.createLinearGradient(0, -150, 0, 150); g.addColorStop(0, "#ff7a1f"); g.addColorStop(0.55, "#ffa23d"); g.addColorStop(1, "#ffd98f");
  poli(c, banda(e, -1, 1), g);
  poli(c, banda(e, -1, 1, 0.3, 0.38), "#fff6e6"); poli(c, banda(e, -1, 1, 0.62, 0.69), "#fff6e6");
  poli(c, banda(e, -0.82, -0.62, 0.12, 0.28), "rgba(255,255,255,0.35)");
  const o = en(e, 0.17); ojazo(c, o.p[0], o.p[1] - 26, 30);
  const m = en(e, 0.06); c.strokeStyle = "#9c3d0c"; c.lineWidth = 8; c.beginPath(); c.moveTo(m.p[0] + 6, m.p[1] + 30); c.quadraticCurveTo(m.p[0] - 34, m.p[1] + 66, m.p[0] - 66, m.p[1] + 38); c.stroke();
  // pectoral
  const w = en(e, 0.45); c.save(); c.translate(w.p[0], w.p[1] + 40); c.rotate(0.35 + Math.sin(fase * 1.3) * 0.3); blando(c, [[20, -30], [-80, -45], [-125, 10], [-70, 45], [20, 30]], C.pezO); c.restore();
  c.restore();
}
// mismo pez visto desde arriba
function pezArriba(c, x, y, s, fase) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const N = 30, tab = [10, 48, 62, 60, 50, 36, 22, 10, 5], P = [];
  for (let i = 0; i <= N; i++) { const u = i / N; P.push([300 - u * 640, 115 * (0.06 + u * u) * Math.sin(fase - u * 2.6), perfil(tab, Math.min(1, u * 1.15))]); }
  for (const k of [-1, 1]) blando(c, [[90, P[9][1] + k * 40], [10, P[13][1] + k * 120], [-40, P[14][1] + k * 105], [20, P[13][1] + k * 35]], C.pezO);
  poli(c, [...P.map((p) => [p[0], p[1] - p[2]]), ...P.slice().reverse().map((p) => [p[0], p[1] + p[2]])], C.pez);
  c.strokeStyle = C.pezO; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); P.slice(8).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
  for (const k of [-1, 1]) { c.fillStyle = "#142036"; c.beginPath(); c.arc(225, P[4][1] + k * 42, 13, 0, 7); c.fill(); }
  c.restore();
}

// ---------- ballena: cola HORIZONTAL, sube y baja ----------
const TBAL = [6, 88, 128, 146, 154, 154, 146, 130, 108, 82, 58, 38, 24];
function ballena(c, x, y, s, fase) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const e = columna(860, TBAL, 120, "y", fase), f = e[48], a = -0.12 - 0.3 * Math.cos(fase - 2.9);
  // plano horizontal: los lóbulos se abren hacia los lados, casi acostados
  const q = (b, l) => [(f.x - b * Math.cos(a)) * 0.94 - l * 0.7, -(f.d - b * Math.sin(a)) + l * 0.3];
  const lob = (k) => [[-50, 0], [-20, 50 * k], [55, 160 * k], [150, 265 * k], [165, 225 * k], [125, 90 * k], [105, 0]].map((v) => q(...v));
  blando(c, lob(-1), C.lomoO);
  // aleta lejana
  const w = en(e, 0.36);
  const g = c.createLinearGradient(0, -170, 0, 150); g.addColorStop(0, "#4c86c9"); g.addColorStop(1, C.lomoO);
  const d = en(e, 0.68), d2 = en(e, 0.78); blando(c, [[d.p[0] + 30, d.p[1] - 80], [d2.p[0] + 10, d2.p[1] - 135], [d2.p[0] - 30, d2.p[1] - 120], [d2.p[0] - 10, d2.p[1] - 40]], C.lomoO);
  poli(c, banda(e, -1, 1), g);
  { const z = e.filter((k) => k.u <= 0.86); poli(c, [...z.map((k) => [k.p[0], k.p[1] + lerp(0.2, 1, Math.pow(k.u / 0.86, 1.6)) * k.r]), ...z.slice().reverse().map((k) => [k.p[0], k.p[1] + k.r])], C.panza); }
  c.strokeStyle = C.surco; c.lineWidth = 5; c.lineCap = "round";
  for (const h of [0.42, 0.58, 0.74, 0.88]) { c.beginPath(); e.filter((k) => k.u > 0.05 && k.u < 0.55 - h * 0.12).forEach((k, i) => (i ? c.lineTo(k.p[0], k.p[1] + h * k.r) : c.moveTo(k.p[0], k.p[1] + h * k.r))); c.stroke(); }
  poli(c, banda(e, -0.86, -0.7, 0.12, 0.5), "rgba(255,255,255,0.25)");
  blando(c, lob(1), "#3d74b8");
  { const A = q(-35, 5), B = q(110, 215); c.strokeStyle = "rgba(255,255,255,0.3)"; c.lineWidth = 8; c.beginPath(); c.moveTo(...A); c.quadraticCurveTo(...q(10, 110), ...B); c.stroke(); }
  const o = en(e, 0.21); ojazo(c, o.p[0], o.p[1] - 8, 24);
  c.strokeStyle = C.lomoO; c.lineWidth = 7; c.beginPath(); e.filter((k) => k.u < 0.2).forEach((k, i) => { const Y = k.p[1] + (0.22 + 0.12 * Math.sin(k.u * 15)) * k.r; i ? c.lineTo(k.p[0], Y) : c.moveTo(k.p[0], Y); }); c.stroke();
  c.fillStyle = "rgba(255,120,150,0.45)"; c.beginPath(); c.ellipse(o.p[0] - 12, o.p[1] + 40, 24, 12, 0, 0, 7); c.fill();
  c.save(); c.translate(w.p[0], w.p[1] + 70); c.rotate(0.35 + Math.sin(fase * 0.5) * 0.25); blando(c, [[45, -25], [-30, -30], [-150, 60], [-235, 160], [-190, 165], [-60, 95], [30, 40]], "#3d74b8"); c.restore();
  c.restore();
}

// ---------- ancestro terrestre (tipo Pakicetus) al galope ----------
const TANC = [62, 66, 62, 56, 52, 52, 56, 60, 48];
function ancestro(c, x, y, s, fase) {
  const arco = Math.sin(fase);
  c.save(); c.translate(x, y - Math.max(0, Math.sin(fase + 0.9)) * 45); c.scale(s, s); c.rotate(Math.cos(fase) * 0.07);
  const P = []; for (let i = 0; i <= 24; i++) { const u = i / 24; P.push([(210 - u * 420) * (1 - 0.1 * arco), -Math.sin(u * Math.PI) * 62 * arco, perfil(TANC, u)]); }
  const F = P[3], T = P[21];
  const pata = (bx, by, ang, dob, col, tras) => {
    c.save(); c.translate(bx, by); c.rotate(ang); c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round";
    c.lineWidth = tras ? 58 : 44; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 88); c.stroke();
    c.translate(0, 92); c.rotate(dob); c.lineWidth = 27; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 86); c.lineTo(30, 98); c.stroke(); c.restore();
  };
  const del = (d) => [-0.95 * Math.sin(fase - 1.57 * 1 + d) * 0 + 0.85 * -Math.sin(fase + d), 0.15 + 0.6 * Math.max(0, Math.cos(fase + d))];
  const tra = (d) => [0.85 * -Math.sin(fase + d) * -1, -0.1 + 0.75 * Math.max(0, Math.cos(fase + d))];
  // arco > 0: el lomo se encorva y las patas se juntan; arco < 0: se estira
  const A = (d) => { const k = Math.sin(fase + d); return [0.75 * k, 0.25 + 0.5 * Math.max(0, Math.cos(fase + d))]; };
  const B = (d) => { const k = Math.sin(fase + d); return [-0.85 * k, 0.35 + 0.35 * Math.max(0, k)]; };
  { const [a, b] = A(-0.5), [m, n] = B(-0.5); pata(F[0] - 5, F[1] + 25, a, b, C.pielO); pata(T[0] + 15, T[1] + 20, m, n, C.pielO, true); }
  // cola larga que sigue la ondulación
  { const o = [], u = []; for (let i = 0; i <= 14; i++) { const k = i / 14, X = P[24][0] + 20 - k * 270, Y = P[24][1] - 5 - Math.sin(fase - 0.8 - k * 1.8) * 75 * k + k * 20, r = lerp(34, 7, k); o.push([X, Y - r]); u.unshift([X, Y + r]); } poli(c, [...o, ...u], C.pielO); }
  const g = c.createLinearGradient(0, -110, 0, 90); g.addColorStop(0, "#bb8456"); g.addColorStop(1, C.pielO);
  c.fillStyle = g; c.beginPath(); c.arc(P[0][0], P[0][1], P[0][2], 0, 7); c.fill(); c.beginPath(); c.arc(P[24][0], P[24][1], P[24][2], 0, 7); c.fill();
  poli(c, [...P.map((p) => [p[0], p[1] - p[2]]), ...P.slice().reverse().map((p) => [p[0], p[1] + p[2]])], g);
  { const [a, b] = A(0), [m, n] = B(0); pata(F[0], F[1] + 25, a, b, C.piel); pata(T[0], T[1] + 18, m, n, C.piel, true); }
  // cuello y cabeza de hocico largo
  c.save(); c.translate(P[0][0] + 20, P[0][1] - 20); c.rotate(-Math.cos(fase) * 0.08);
  blando(c, [[-70, 45], [-60, -50], [30, -120], [120, -120], [110, -40], [30, 60]], "#b17c50");
  blando(c, [[95, -190], [125, -120], [70, -105], [60, -150]], C.pielO);
  blando(c, [[40, -100], [80, -160], [150, -160], [230, -112], [300, -100], [312, -72], [230, -55], [120, -40], [50, -50]], C.piel);
  blando(c, [[110, -62], [220, -84], [305, -78], [290, -58], [210, -46], [120, -36]], C.pielC);
  c.fillStyle = "#2a1a12"; c.beginPath(); c.ellipse(298, -94, 14, 10, 0.2, 0, 7); c.fill();
  ojazo(c, 158, -118, 18);
  blando(c, [[62, -135], [35, -215], [85, -205], [110, -140]], C.piel);
  c.restore(); c.restore();
}

// ---------- flechas ----------
function flecha(c, x, y, largo, rot, s) {
  if (s <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineCap = c.lineJoin = "round";
  for (const [col, w] of [[C.tinta, 42], [C.ama, 22]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-largo, 0); c.lineTo(largo, 0); for (const k of [-1, 1]) { c.moveTo(k * (largo - 42), -42); c.lineTo(k * largo, 0); c.lineTo(k * (largo - 42), 42); } c.stroke(); }
  c.restore();
}
const W1 = 11.5, W2 = 7.8;

function escena1(c, t) {
  const cam = { x: 540, y: lerp(820, 960, salida(t / 0.8)), z: lerp(1.35, 1, rebote(t / 0.7)) + t * 0.02 };
  conCamara(c, cam, [[0.2, () => agua(c, t)], [0.6, () => fondoMar(c, t, t * 420)],
    [1, () => pez(c, lerp(-500, 625, resorte(t, 5, 6)), 900 + Math.sin(t * 4) * 14, 1.04, t * W1)], [1.3, () => burbujas(c, t, 26, 5, 420)]]);
  vineta(c, 0.4);
  const s = resorte(t - 0.4, 8, 14);
  if (s > 0) { // lupa: vista desde arriba
    c.save(); c.translate(540, 1440); c.scale(s, s);
    c.fillStyle = "#fff"; redondo(c, -402, -212, 804, 424, 90); c.fill();
    c.save(); redondo(c, -386, -196, 772, 392, 76); c.clip(); c.fillStyle = "#58c4ea"; c.fillRect(-400, -220, 800, 440); burbujas(c, t, 0, 2, 0);
    pezArriba(c, 85, 0, 0.86, t * W1); c.restore();
    flecha(c, -325, 0, 120, Math.PI / 2, resorte(t - 0.65, 8, 16)); c.restore();
    etiqueta(c, "VISTO DESDE ARRIBA", 540, 1690, t, 0.55, C.ama, C.tinta, 54, -0.02);
  }
  titulo(c, ["LOS PECES", "DE LADO A LADO 🐟"], 330, 0.08, t * 2);
  if (t < 0.25) destello(c, 1 - t / 0.25, "0,0,0");
  destello(c, (t - 1.6) / 0.1);
}
function escena2(c, t) {
  const cam = { x: 540, y: 960, z: lerp(1.3, 1, rebote(t / 0.5)) + t * 0.03, rot: lerp(0.05, 0, salida(t / 0.5)) };
  conCamara(c, cam, [[0.2, () => agua(c, t + 2)], [0.6, () => fondoMar(c, t, 900 + t * 300)],
    [1, () => ballena(c, lerp(700, 640, salida(t)), 1060, 0.88, t * W2 + 1)], [1.3, () => burbujas(c, t + 2, 30, 8, 300)]]);
  vineta(c, 0.4);
  flecha(c, 130, 1480, 150, Math.PI / 2, resorte(t - 0.45, 8, 14));
  etiqueta(c, "COLA HORIZONTAL", 610, 1490, t, 0.6, C.ama, C.tinta, 66, -0.03);
  titulo(c, ["LAS BALLENAS", "ARRIBA Y ABAJO 🐋"], 330, 0.05, t * 2);
  destello(c, 1 - t / 0.18);
}
function escena3(c, t) {
  const f = t * W2 * 1.25 + 0.4, corte = 1110;
  const cam = { x: 540, y: 960, z: 1.0 + 0.05 * rebote(t / 0.4) + t * 0.02 };
  conCamara(c, cam, [[0.2, () => agua(c, t + 4)], [1, () => { burbujas(c, t, 22, 13, 300); ballena(c, 590, 840, 0.72, f); }]]);
  // mitad de abajo: tierra firme, entra de golpe
  const y0 = lerp(H, corte, rebote(t / 0.4));
  c.save(); c.translate(0, y0 - corte);
  c.beginPath(); c.rect(-10, corte, W + 20, H); c.clip();
  const g = c.createLinearGradient(0, corte, 0, 1640); g.addColorStop(0, "#ffb76b"); g.addColorStop(1, "#ffe9b8"); c.fillStyle = g; c.fillRect(0, corte, W, H);
  c.fillStyle = "#fff3cf"; c.beginPath(); c.arc(190, 1290, 75, 0, 7); c.fill();
  const lomas = (y, k, am, dx, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H + 100); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + Math.sin((x + dx) * k) * am); c.lineTo(W, H + 100); c.fill(); };
  lomas(1540, 0.006, 45, t * 200, "#d99a5e"); lomas(1720, 0.004, 8, t * 900, "#c07d45");
  const r = rnd(4); for (let i = 0; i < 26; i++) { const x = (((r() * 1500 - t * 900) % 1500) + 1500) % 1500 - 200, y = 1760 + r() * 160; c.fillStyle = r() > 0.5 ? "#a5673a" : "#dba268"; c.beginPath(); c.ellipse(x, y, 26, 8, 0, 0, 7); c.fill(); }
  c.fillStyle = "rgba(80,40,15,0.28)"; c.beginPath(); c.ellipse(520, 1755, 290, 22, 0, 0, 7); c.fill();
  for (let i = 0; i < 9; i++) { const p = (t * 2.2 + i / 9) % 1; c.fillStyle = `rgba(255,236,200,${0.6 * (1 - p)})`; c.beginPath(); c.arc(330 - p * 330, 1745 - p * 70 - (i % 3) * 14, 16 + p * 40, 0, 7); c.fill(); }
  ancestro(c, 500, 1545, 0.98, f);
  c.restore();
  c.fillStyle = "#fff"; c.fillRect(0, y0 - 8, W, 16);
  flecha(c, 985, 1110, 105, Math.PI / 2, resorte(t - 0.5, 8, 14));
  etiqueta(c, "¡MISMO MOVIMIENTO!", 480, 1125, t, 0.65, C.ama, C.tinta, 62, -0.03);
  titulo(c, ["¡SU ANCESTRO", "CORRÍA EN TIERRA! 🐾"], 330, 0.05, t * 2);
  vineta(c, 0.25); destello(c, 1 - t / 0.15);
}
const ESC = [escena1, escena2, escena3];
function eventos() {
  const e = [], add = (k, s, tipo) => e.push({ t: INI[k] + s, tipo });
  for (const [k, n] of [[0, 23], [1, 25], [2, 27]]) for (let i = 0; i < n; i++) add(k, 0.03 + i * 0.0175, "pop");
  add(0, 0, "rafaga"); add(0, 0.55, "check"); add(0, 1.45, "whoosh"); add(1, 0, "flash"); add(1, 0.6, "check"); add(1, 1.35, "whoosh"); add(2, 0.12, "golpe"); add(2, 0.3, "huida"); add(2, 0.65, "ding");
  return e;
}
