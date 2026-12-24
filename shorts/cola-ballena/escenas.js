// Reel "La cola de la ballena". Es CÍCLICO: al final sube el agua y ya se ve el comienzo de la escena 1.
Object.assign(C, { lomo: "#2f5f9e", lomoO: "#1f4478", panza: "#e4eff8", surco: "#a9c3da", pez: "#ff8a2b", pezO: "#e2601a", pezC: "#ffc76b", piel: "#a8744a", pielO: "#7d5233", pielC: "#dcb487" });
const EMOJIS = "🐟🐋🐾🥚🦈❌😳👇💬👆🔔⏪⏩🐬❓✅";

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
const TPRO = [16, 40, 62, 66, 70, 76, 78, 76, 66, 50, 34, 22, 14];
const mezcla = (a, b, p) => { const h = (k) => [1, 3, 5].map((i) => parseInt(k.substr(i, 2), 16)), A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], p))).join(",")})`; };
function ballena(c, x, y, s, fase, m = 1) {
  const kf = suave((m - 0.35) / 0.6), kl = 1 - suave((m - 0.1) / 0.55), oscuro = mezcla(C.pielO, C.lomoO, m), medio = mezcla("#b17c50", "#3d74b8", m);
  c.save(); c.translate(x, y); c.scale(s, s);
  const e = columna(860, TBAL.map((v, i) => lerp(TPRO[i], v, m)), 120, "y", fase), f = e[48], a = -0.12 - 0.3 * Math.cos(fase - 2.9);
  // plano horizontal: los lóbulos se abren hacia los lados, casi acostados
  const q = (b, l) => [(f.x - b * Math.cos(a)) * 0.94 - l * 0.7, -(f.d - b * Math.sin(a)) + l * 0.3];
  const lob = (k) => [[-50, 0], [-20, 50 * k], [55, 160 * k], [150, 265 * k], [165, 225 * k], [125, 90 * k], [105, 0]].map((v) => q(v[0] * lerp(0.35, 1, kf), v[1] * kf));
  blando(c, lob(-1), oscuro);
  // patas de atrás que se van encogiendo
  const patita = (d, col) => { if (kl < 0.02) return; const h = en(e, 0.7), a = 0.5 + 0.5 * Math.sin(fase + d); c.save(); c.translate(h.p[0], h.p[1] + 20); c.rotate(a); c.scale(kl, kl); c.strokeStyle = col; c.lineCap = c.lineJoin = "round"; c.lineWidth = 50; c.beginPath(); c.moveTo(0, 0); c.lineTo(-10, 90); c.stroke(); c.lineWidth = 28; c.beginPath(); c.moveTo(-10, 90); c.lineTo(-50, 165); c.lineTo(-100, 175); c.stroke(); c.restore(); };
  patita(0.6, oscuro);
  // aleta lejana
  const w = en(e, 0.36);
  const g = c.createLinearGradient(0, -170, 0, 150); g.addColorStop(0, mezcla("#bb8456", "#4c86c9", m)); g.addColorStop(1, oscuro);
  const d = en(e, 0.68), d2 = en(e, 0.78); if (m > 0.6) { const k = suave((m - 0.6) / 0.4); blando(c, [[d.p[0] + 30, d.p[1] - 80 * k], [d2.p[0] + 10, d2.p[1] - 135 * k], [d2.p[0] - 30, d2.p[1] - 120 * k], [d2.p[0] - 10, d2.p[1] - 40 * k]], oscuro); }
  poli(c, banda(e, -1, 1), g);
  { const z = e.filter((k) => k.u <= 0.86); poli(c, [...z.map((k) => [k.p[0], k.p[1] + lerp(0.2, 1, Math.pow(k.u / 0.86, 1.6)) * k.r]), ...z.slice().reverse().map((k) => [k.p[0], k.p[1] + k.r])], mezcla(C.pielC, C.panza, m)); }
  patita(0, medio);
  if (m > 0.5) {
  c.strokeStyle = C.surco; c.lineWidth = 5; c.lineCap = "round";
  for (const h of [0.42, 0.58, 0.74, 0.88]) { c.beginPath(); e.filter((k) => k.u > 0.05 && k.u < 0.55 - h * 0.12).forEach((k, i) => (i ? c.lineTo(k.p[0], k.p[1] + h * k.r) : c.moveTo(k.p[0], k.p[1] + h * k.r))); c.stroke(); }
  }
  poli(c, banda(e, -0.86, -0.7, 0.12, 0.5), "rgba(255,255,255,0.25)");
  blando(c, lob(1), medio);
  if (kf > 0.9) { const A = q(-35, 5), B = q(110, 215); c.strokeStyle = "rgba(255,255,255,0.3)"; c.lineWidth = 8; c.beginPath(); c.moveTo(...A); c.quadraticCurveTo(...q(10, 110), ...B); c.stroke(); }
  const o = en(e, 0.21); ojazo(c, o.p[0], o.p[1] - 8, lerp(18, 24, m));
  c.strokeStyle = oscuro; c.lineWidth = 7; c.beginPath(); e.filter((k) => k.u < 0.2).forEach((k, i) => { const Y = k.p[1] + (0.22 + 0.12 * Math.sin(k.u * 15)) * k.r; i ? c.lineTo(k.p[0], Y) : c.moveTo(k.p[0], Y); }); c.stroke();
  c.fillStyle = "rgba(255,120,150,0.45)"; c.beginPath(); c.ellipse(o.p[0] - 12, o.p[1] + 40, 24, 12, 0, 0, 7); c.fill();
  c.save(); c.translate(w.p[0], w.p[1] + lerp(35, 70, m)); c.scale(lerp(0.7, 1, m), lerp(0.7, 1, m)); c.rotate(0.35 + Math.sin(fase * 0.5) * 0.25); blando(c, [[45, -25], [-30, -30], [-150, 60], [-235, 160], [-190, 165], [-60, 95], [30, 40]], medio); c.restore();
  c.restore();
}

// ---------- ancestro terrestre (tipo Pakicetus) al galope ----------
const TANC = [62, 66, 62, 56, 52, 52, 56, 60, 48];
// anda = true: camina; false: galopa. Devuelve la línea de la espalda en coordenadas del mundo.
function ancestro(c, x, y, s, fase, anda = false) {
  const arco = anda ? 0.12 * Math.sin(fase * 2) : Math.sin(fase);
  c.save(); c.translate(x, y - (anda ? 0 : Math.max(0, Math.sin(fase + 0.9)) * 45)); c.scale(s, s); c.rotate(anda ? 0 : Math.cos(fase) * 0.07);
  const P = []; for (let i = 0; i <= 24; i++) { const u = i / 24; P.push([(210 - u * 420) * (1 - 0.1 * arco), -Math.sin(u * Math.PI) * 62 * arco, perfil(TANC, u)]); }
  const F = P[3], T = P[21];
  const pata = (bx, by, ang, dob, col, tras) => {
    c.save(); c.translate(bx, by); c.rotate(ang); c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round";
    c.lineWidth = tras ? 58 : 44; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 88); c.stroke();
    c.translate(0, 92); c.rotate(dob); c.lineWidth = 27; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 86); c.lineTo(30, 98); c.stroke(); c.restore();
  };
  // arco > 0: el lomo se encorva y las patas se juntan; arco < 0: se estira
  const A = (d) => { if (anda) { const f = fase + (d ? Math.PI : 0); return [0.42 * Math.sin(f), 0.1 + 0.5 * Math.max(0, Math.cos(f))]; } const k = Math.sin(fase + d); return [0.75 * k, 0.25 + 0.5 * Math.max(0, Math.cos(fase + d))]; };
  const B = (d) => { if (anda) { const f = fase + (d ? 0 : Math.PI) + 0.5; return [0.4 * Math.sin(f) - 0.05, 0.15 + 0.45 * Math.max(0, Math.cos(f))]; } const k = Math.sin(fase + d); return [-0.85 * k, 0.35 + 0.35 * Math.max(0, k)]; };
  { const [a, b] = A(-0.5), [m, n] = B(-0.5); pata(F[0] - 5, F[1] + 25, a, b, C.pielO); pata(T[0] + 15, T[1] + 20, m, n, C.pielO, true); }
  // cola larga que sigue la ondulación
  { const o = [], u = []; for (let i = 0; i <= 14; i++) { const k = i / 14, X = P[24][0] + 20 - k * 270, Y = P[24][1] - 5 - Math.sin(fase - 0.8 - k * 1.8) * 75 * k + k * 20, r = lerp(34, 7, k); o.push([X, Y - r]); u.unshift([X, Y + r]); } poli(c, [...o, ...u], C.pielO); }
  const g = c.createLinearGradient(0, -110, 0, 90); g.addColorStop(0, "#bb8456"); g.addColorStop(1, C.pielO);
  c.fillStyle = g; c.beginPath(); c.arc(P[0][0], P[0][1], P[0][2], 0, 7); c.fill(); c.beginPath(); c.arc(P[24][0], P[24][1], P[24][2], 0, 7); c.fill();
  poli(c, [...P.map((p) => [p[0], p[1] - p[2]]), ...P.slice().reverse().map((p) => [p[0], p[1] + p[2]])], g);
  { const [a, b] = A(0), [m, n] = B(0); pata(F[0], F[1] + 25, a, b, C.piel); pata(T[0], T[1] + 18, m, n, C.piel, true); }
  // cuello y cabeza de hocico largo
  c.save(); c.translate(P[0][0] + 20, P[0][1] - 20); c.rotate(-Math.cos(fase) * (anda ? 0.03 : 0.08));
  blando(c, [[-70, 45], [-60, -50], [30, -120], [120, -120], [110, -40], [30, 60]], "#b17c50");
  blando(c, [[95, -190], [125, -120], [70, -105], [60, -150]], C.pielO);
  blando(c, [[40, -100], [80, -160], [150, -160], [230, -112], [300, -100], [312, -72], [230, -55], [120, -40], [50, -50]], C.piel);
  blando(c, [[110, -62], [220, -84], [305, -78], [290, -58], [210, -46], [120, -36]], C.pielC);
  c.fillStyle = "#2a1a12"; c.beginPath(); c.ellipse(298, -94, 14, 10, 0.2, 0, 7); c.fill();
  ojazo(c, 158, -118, 18);
  blando(c, [[62, -135], [35, -215], [85, -205], [110, -140]], C.piel);
  c.restore();
  c.restore();
  return P.map((p) => [x + p[0] * s, y - (anda ? 0 : Math.max(0, Math.sin(fase + 0.9)) * 45) + (p[1] - p[2]) * s]);
}

// ---------- flechas ----------
function flecha(c, x, y, largo, rot, s) {
  if (s <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineCap = c.lineJoin = "round";
  for (const [col, w] of [[C.tinta, 42], [C.ama, 22]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-largo, 0); c.lineTo(largo, 0); for (const k of [-1, 1]) { c.moveTo(k * (largo - 42), -42); c.lineTo(k * largo, 0); c.lineTo(k * (largo - 42), 42); } c.stroke(); }
  c.restore();
}
const W1 = 10, W2 = 7;

// ---------- delfín ----------
const TDEL = [10, 18, 62, 80, 88, 90, 84, 72, 56, 40, 28, 20, 14];
function delfin(c, x, y, s, fase) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const e = columna(660, TDEL, 95, "y", fase), f = e[48], a = -0.12 - 0.3 * Math.cos(fase - 2.9);
  const q = (b, l) => [(f.x - b * Math.cos(a)) * 0.94 - l * 0.7, -(f.d - b * Math.sin(a)) + l * 0.3];
  const lob = (k) => [[-30, 0], [0, 40 * k], [50, 110 * k], [110, 170 * k], [105, 130 * k], [80, 50 * k], [70, 0]].map((v) => q(...v));
  blando(c, lob(-1), "#5a7388");
  const A = en(e, 0.44), B = en(e, 0.6); blando(c, [[A.p[0], A.p[1] - 60], [B.p[0] + 20, B.p[1] - 175], [B.p[0] - 30, B.p[1] - 180], [B.p[0], B.p[1] - 50]], "#5a7388");
  const g = c.createLinearGradient(0, -100, 0, 90); g.addColorStop(0, "#9db7c9"); g.addColorStop(1, "#64809a");
  poli(c, banda(e, -1, 1), g);
  { const z = e.filter((k) => k.u <= 0.84); poli(c, [...z.map((k) => [k.p[0], k.p[1] + lerp(0.3, 1, Math.pow(k.u / 0.84, 1.6)) * k.r]), ...z.slice().reverse().map((k) => [k.p[0], k.p[1] + k.r])], "#eef5fa"); }
  blando(c, lob(1), "#7d98ae");
  const o = en(e, 0.22); ojazo(c, o.p[0], o.p[1] - 14, 18);
  c.strokeStyle = "#4b6276"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); e.filter((k) => k.u < 0.18).forEach((k, i) => { const Y = k.p[1] + 0.25 * k.r; i ? c.lineTo(k.p[0], Y) : c.moveTo(k.p[0], Y); }); c.stroke();
  const w = en(e, 0.38); c.save(); c.translate(w.p[0], w.p[1] + 45); c.rotate(0.3 + Math.sin(fase * 0.5) * 0.2); blando(c, [[30, -15], [-20, -20], [-90, 60], [-115, 110], [-40, 60], [20, 25]], "#5a7388"); c.restore();
  c.restore();
}
// ---------- tiburón: cola vertical, de lado a lado ----------
const TTIB = [6, 48, 76, 96, 106, 106, 96, 80, 62, 46, 32, 22, 16];
function tiburon(c, x, y, s, fase) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const e = columna(800, TTIB, 125, "z", fase), f = e[48], a = 0.95 * Math.cos(fase - 2.9);
  const q = (b, h) => pr(f.x - b * Math.cos(a), h, f.d - b * Math.sin(a)), D = (u, h) => { const k = en(e, u); return [k.p[0], k.p[1] - h]; };
  blando(c, [[-30, 15], [50, 80], [165, 225], [205, 225], [135, 40], [125, -10], [150, -120], [120, -125], [50, -60], [-30, -15]].map((k) => q(...k)), "#5b7590");
  blando(c, [D(0.36, 70), D(0.47, 215), D(0.52, 235), D(0.53, 200), D(0.56, 65)], "#5b7590");
  blando(c, [D(0.76, 25), D(0.82, 75), D(0.84, 70), D(0.84, 20)], "#5b7590");
  const g = c.createLinearGradient(0, -110, 0, 110); g.addColorStop(0, "#8fa9c0"); g.addColorStop(1, "#5b7590");
  poli(c, banda(e, -1, 1), g); poli(c, banda(e, 0.3, 1), "#eaf2f8");
  c.strokeStyle = "#4b6276"; c.lineWidth = 6; c.lineCap = "round";
  for (const u of [0.27, 0.3, 0.33]) { const k = en(e, u); c.beginPath(); c.moveTo(k.p[0], k.p[1] - 30); c.quadraticCurveTo(k.p[0] - 12, k.p[1], k.p[0], k.p[1] + 28); c.stroke(); }
  const o = en(e, 0.15); ojazo(c, o.p[0], o.p[1] - 18, 21);
  const m = en(e, 0.12); c.beginPath(); c.moveTo(m.p[0] + 18, m.p[1] + 34); c.quadraticCurveTo(m.p[0] - 20, m.p[1] + 62, m.p[0] - 52, m.p[1] + 34); c.stroke();
  const w = en(e, 0.4); blando(c, [[w.p[0] + 40, w.p[1] + 45], [w.p[0] - 40, w.p[1] + 50], [w.p[0] - 130, w.p[1] + 165], [w.p[0] - 105, w.p[1] + 180], [w.p[0] + 10, w.p[1] + 105]], "#6d88a2");
  c.restore();
}
// ---------- esqueleto dentro de la ballena ----------
function esqueleto(c, x, y, s, fase, a, brillo) {
  const e = columna(860, TBAL, 120, "y", fase);
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a;
  poli(c, banda(e, -0.97, 0.97), "rgba(8,26,62,0.86)");
  c.strokeStyle = "#dff1ff"; c.fillStyle = "#dff1ff"; c.lineCap = "round";
  // cráneo y mandíbula
  poli(c, [...e.filter((k) => k.u >= 0.03 && k.u <= 0.24).map((k) => [k.p[0], k.p[1] - 0.45 * k.r]), ...e.filter((k) => k.u >= 0.03 && k.u <= 0.24).reverse().map((k) => [k.p[0], k.p[1] - (k.u > 0.15 ? -0.1 : 0.2) * k.r])], "#dff1ff");
  c.lineWidth = 13; c.beginPath(); e.filter((k) => k.u > 0.04 && k.u < 0.24).forEach((k, i) => { const Y = k.p[1] + 0.45 * k.r; i ? c.lineTo(k.p[0], Y) : c.moveTo(k.p[0], Y); }); c.stroke();
  c.fillStyle = "#0d2a5c"; { const o = en(e, 0.21); c.beginPath(); c.arc(o.p[0], o.p[1] - 14, 14, 0, 7); c.fill(); }
  c.fillStyle = "#dff1ff";
  for (let i = 13; i <= 47; i += 1) { const k = e[i], w = 13, h = lerp(30, 12, (i - 13) / 34); c.save(); c.translate(k.p[0], k.p[1] - 0.12 * k.r); redondo(c, -w / 2, -h / 2, w, h, 5); c.fill(); if (i % 2) c.fillRect(-2, -h, 4, h); c.restore(); }
  c.lineWidth = 8; for (let i = 14; i <= 26; i += 2) { const k = e[i], h = k.r * lerp(0.75, 0.45, (i - 14) / 12); c.beginPath(); c.moveTo(k.p[0], k.p[1]); c.quadraticCurveTo(k.p[0] + 24, k.p[1] + h * 0.6, k.p[0] - 14, k.p[1] + h); c.stroke(); }
  // huesitos de cadera
  const p = en(e, 0.68), px = p.p[0], py = p.p[1] + 0.5 * p.r;
  if (brillo > 0) { const g = c.createRadialGradient(px, py, 2, px, py, 85); g.addColorStop(0, `rgba(255,212,59,${0.9 * brillo})`); g.addColorStop(1, "rgba(255,212,59,0)"); c.fillStyle = g; c.fillRect(px - 90, py - 90, 180, 180); }
  c.strokeStyle = brillo > 0.3 ? C.ama : "#dff1ff"; c.lineWidth = 12; c.beginPath(); c.moveTo(px - 30, py + 4); c.quadraticCurveTo(px, py - 12, px + 30, py); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(px - 4, py); c.lineTo(px - 14, py + 20); c.stroke();
  c.restore();
  return [x + px * s, y + py * s];
}

// ---------- fondos de tierra y atardecer ----------
function desierto(c, t, avance) {
  const g = c.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, "#ff9f5e"); g.addColorStop(0.55, "#ffc681"); g.addColorStop(1, "#fff0c4");
  c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
  c.fillStyle = "rgba(255,250,220,0.35)"; c.beginPath(); c.arc(820, 760, 170, 0, 7); c.fill(); c.fillStyle = "#fff8dc"; c.beginPath(); c.arc(820, 760, 105, 0, 7); c.fill();
  const lom = (y, k, am, dx, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-600, H + 700); for (let x = -600; x <= W + 600; x += 20) c.lineTo(x, y + Math.sin((x + dx) * k) * am + Math.sin((x + dx) * k * 2.3) * am * 0.3); c.lineTo(W + 600, H + 700); c.fill(); };
  lom(1230, 0.004, 80, avance * 0.15, "#eab276"); lom(1370, 0.006, 45, avance * 0.35, "#d99a5e"); lom(1480, 0.004, 8, avance, "#c98a50");
  const r = rnd(4), an = 2300;
  for (let i = 0; i < 70; i++) { const x = (((r() * an - avance) % an) + an) % an - 600, y = 1530 + r() * 520, k = 0.6 + (y - 1530) / 400; c.fillStyle = r() > 0.5 ? "#ad7040" : "#e0ab70"; c.beginPath(); c.ellipse(x, y, 24 * k, 7 * k, 0, 0, 7); c.fill(); }
}
function huella(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s * 0.6); c.fillStyle = "#8a5228"; c.beginPath(); c.ellipse(0, 0, 32, 28, 0, 0, 7); c.fill(); for (const [a, b] of [[34, -34], [48, -10], [48, 16], [32, 38]]) { c.beginPath(); c.ellipse(a, b, 14, 11, 0, 0, 7); c.fill(); } c.restore(); }
function polvo(c, x, y, t, n = 9) { for (let i = 0; i < n; i++) { const p = (((t * 2.2 + i / n) % 1) + 1) % 1; c.fillStyle = `rgba(255,236,200,${0.6 * (1 - p)})`; c.beginPath(); c.arc(x - p * 330, y - p * 70 - (i % 3) * 14, 16 + p * 40, 0, 7); c.fill(); } }
function cieloOcaso(c) {
  const g = c.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, "#3b2a6b"); g.addColorStop(0.45, "#b4497a"); g.addColorStop(0.8, "#f58a5c"); g.addColorStop(1, "#ffd08a"); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
  const s = c.createRadialGradient(540, 1190, 20, 540, 1190, 620); s.addColorStop(0, "rgba(255,240,190,0.95)"); s.addColorStop(0.3, "rgba(255,200,120,0.5)"); s.addColorStop(1, "rgba(255,190,120,0)"); c.fillStyle = s; c.fillRect(-600, 400, W + 1200, 1500);
  c.fillStyle = "#fff3cc"; c.beginPath(); c.arc(540, 1190, 175, 0, 7); c.fill();
}
function marOcaso(c, t, y, col0, col1, am, sem) {
  const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, col0); g.addColorStop(1, col1); c.fillStyle = g; c.beginPath(); c.moveTo(-600, H + 700);
  for (let x = -600; x <= W + 600; x += 20) c.lineTo(x, y + Math.sin(x * 0.009 + t * 1.6 + sem) * am + Math.sin(x * 0.021 - t * 2.1) * am * 0.4); c.lineTo(W + 600, H + 700); c.fill();
  const r = rnd(sem + 5); c.lineCap = "round"; c.lineWidth = 6;
  for (let i = 0; i < 34; i++) { const yy = y + 30 + r() * 600, x = 540 + (r() - 0.5) * (260 + (yy - y) * 1.4) + Math.sin(t * 2 + i) * 22, w = 26 + r() * 70; c.strokeStyle = `rgba(255,214,150,${0.2 + r() * 0.4})`; c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x + w, yy); c.stroke(); }
}
function salpicon(c, x, y, tau, n = 34, col = "#fff", fuerza = 1) {
  if (tau <= 0 || tau > 1.5) return; const r = rnd(17);
  for (let i = 0; i < n; i++) { const a = -Math.PI * (0.12 + 0.76 * r()), v = (420 + r() * 820) * fuerza, q = (8 + r() * 22) * clamp(1.3 - tau, 0, 1); c.fillStyle = col; c.globalAlpha = clamp(1.4 - tau, 0, 0.9); c.beginPath(); c.arc(x + Math.cos(a) * v * tau, y + Math.sin(a) * v * tau + 1100 * tau * tau, q, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}
// cola vista de frente, a contraluz
function colaGrande(c, x, y, s, col, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  poli(c, [[-95, 700], [-34, 60], [34, 60], [95, 700]], col);
  for (const k of [-1, 1]) blando(c, [[0, 130], [0, -20], [70 * k, -50], [230 * k, -120], [390 * k, -95], [440 * k, -20], [330 * k, 0], [200 * k, 60], [60 * k, 130]], col);
  c.restore();
}
// panel con forma de cola que barre la pantalla de abajo hacia arriba (p 0→1, tapa todo en 0.5)
function coletazo(c, p) {
  if (p <= 0 || p >= 1) return;
  const y0 = lerp(H + 500, -H - 900, p), y1 = y0 + H + 900;
  const borde = (y) => { for (let x = -40; x <= W + 40; x += 20) { const u = Math.abs(x - 540) / 540; c.lineTo(x, y + 240 * Math.pow(u, 1.6) - 130 * Math.exp(-u * u * 40) * -1); } };
  c.fillStyle = C.lomoO; c.beginPath(); c.moveTo(-40, y1 + 300); borde(y0); c.lineTo(W + 40, y1 + 300); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 22; c.beginPath(); borde(y0); c.stroke();
}
function subirBurbujas(c, p) {
  if (p <= 0 || p >= 1) return; const r = rnd(31);
  for (let i = 0; i < 120; i++) { const x = r() * W, y = lerp(H + 300, -400, p) + (r() - 0.5) * 1500, q = 30 + r() * 110; c.fillStyle = `rgba(225,247,255,${0.45 + r() * 0.45})`; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); }
  c.fillStyle = `rgba(200,240,255,${Math.sin(p * Math.PI) * 0.95})`; c.fillRect(0, 0, W, H);
}
// círculo que se cierra o se abre
function circulo(c, p, x, y) { if (p >= 1) return; const R = Math.max(0, p) * 1300; c.fillStyle = "#0e1424"; c.beginPath(); c.rect(0, 0, W, H); c.moveTo(x + R, y); c.arc(x, y, R, 0, Math.PI * 2, true); c.closePath(); c.fill("evenodd"); }
const caja = (c, x, y, w, h) => { c.fillStyle = "#fff"; redondo(c, x - w / 2 - 16, y - h / 2 - 16, w + 32, h + 32, 90); c.fill(); redondo(c, x - w / 2, y - h / 2, w, h, 76); };

// =====================================================================
// ESCENA 1 — gancho (también se dibuja con t < 0 al final de la escena 6 para cerrar el ciclo)
// =====================================================================
const S1 = { cola: 4.62 };
function escena1(c, t) {
  const v = t - VO[0], cg = v > S1.cola, tA = cg ? VO[0] + S1.cola : t, p = v - S1.cola;
  const cam = { x: 540, y: 960, z: lerp(1.12, 1, suave((t + 0.8) / 2)) + (v > 2.45 ? 0.05 * rebote((v - 2.45) / 0.35) : 0) + (cg ? 0.05 * salida(p / 0.3) : 0) };
  const xb = lerp(-650, 625, suave((tA - 1.0) / 1.5)), xp = lerp(-420, 640, suave((tA + 1.5) / 3.1)) + Math.sin(tA * 1.3) * 12, yb = 860, yp = 1400 + Math.sin(tA * 3) * 16;
  conCamara(c, cam, [[0.2, () => agua(c, tA)], [0.6, () => fondoMar(c, tA, tA * 260)],
    [1, () => { ballena(c, xb, yb, 0.86, tA * W2 + 0.9); pez(c, xp, yp, 0.7, tA * W1); }], [1.3, () => burbujas(c, tA, 28, 5, 260)]]);
  vineta(c, 0.4);
  if (cg) {
    destello(c, 0.85 - p * 4);
    for (const [x, y, r] of [[xb - 405, yb - 20, 160], [xp - 270, yp, 170]]) {
      const X = W / 2 + (x - cam.x) * cam.z, Y = H / 2 + (y - cam.y) * cam.z, R = lerp(330, r, salida(p / 0.35));
      c.strokeStyle = C.ama; c.lineWidth = 15; c.setLineDash([36, 18]); c.lineDashOffset = -p * 200; c.beginPath(); c.arc(X, Y, R, 0, 7); c.stroke(); c.setLineDash([]);
      for (let i = 0; i < 5; i++) estrellita(c, X + Math.cos(i * 1.26 + p * 3) * (R + 35), Y + Math.sin(i * 1.26 + p * 3) * (R + 35), 22 * clamp(p * 4, 0, 1), p * 4);
    }
  }
  titulo(c, ["MIRA", "SU COLA 🐋🐟"], 320, VO[0] + 0.05, t, 140);
}

// =====================================================================
// ESCENA 2 — la diferencia
// =====================================================================
const S2 = { lado: 1.84, pero: 3.08, delfin: 4.2, arriba: 5.28 };
function escena2(c, t) {
  const v = t - VO[1];
  if (v < S2.pero) {
    const cam = { x: 540, y: 960, z: lerp(1.25, 1, rebote(t / 0.6)) + t * 0.02 };
    conCamara(c, cam, [[0.2, () => agua(c, t)], [0.6, () => fondoMar(c, t, t * 420)], [1, () => pez(c, lerp(500, 625, salida(t)), 900 + Math.sin(t * 4) * 14, 1.04, t * 11)], [1.3, () => burbujas(c, t, 26, 5, 420)]]);
    vineta(c, 0.4);
    const s = resorte(v - 1.0, 8, 14);
    if (s > 0) { c.save(); c.translate(540, 1440); c.scale(s, s); caja(c, 0, 0, 772, 392); c.save(); c.clip(); c.fillStyle = "#58c4ea"; c.fillRect(-400, -220, 800, 440); pezArriba(c, 85, 0, 0.86, t * 11); c.restore(); flecha(c, -325, 0, 120, Math.PI / 2, resorte(v - S2.lado, 8, 16)); c.restore(); etiqueta(c, "VISTO DESDE ARRIBA", 540, 1690, v, 1.2, C.ama, C.tinta, 54, -0.02); }
    titulo(c, ["LOS PECES", "DE LADO A LADO 🐟"], 330, 0.9, v * 1.2 + 0.1);
    return;
  }
  const u = v - S2.pero, golpe = v > S2.arriba ? 0.09 * rebote((v - S2.arriba) / 0.3) : 0;
  c.save(); c.translate(sacudida(v - S2.arriba, 16, 7, 40), sacudida(u, 26, 7, 38));
  const cam = { x: 540 + sacudida(u, 40, 7, 16), y: 960, z: lerp(1.35, 1, rebote(u / 0.4)) + golpe };
  conCamara(c, cam, [[0.2, () => agua(c, t + 2)], [0.6, () => fondoMar(c, t, 900 + t * 300)],
    [1, () => { ballena(c, lerp(200, 640, rebote(u / 0.7)), 930, 0.85, t * W2 + 1); if (v > S2.delfin - 0.3) delfin(c, lerp(-450, 610, rebote((v - S2.delfin + 0.3) / 0.7)), 1370, 0.85, t * W2 + 1); }],
    [1.3, () => burbujas(c, t + 2, 30, 8, 300)]]);
  c.restore(); vineta(c, 0.4); destello(c, 0.8 - u * 6);
  if (v > S2.arriba) { for (const x of [120]) flecha(c, x, 1165 + Math.sin(t * W2) * 20, 115, Math.PI / 2, resorte(v - S2.arriba, 8, 14)); etiqueta(c, "COLA HORIZONTAL", 540, 1680, v, S2.arriba + 0.35, C.ama, C.tinta, 68, -0.03); }
  titulo(c, ["LAS BALLENAS", "ARRIBA Y ABAJO 🐋"], 330, S2.pero + 0.3, v);
  coletazo(c, (t - (DUR[1] - 0.45)) / 0.9);
}

// =====================================================================
// ESCENA 3 — ¿será por los huevos? ¡No!
// =====================================================================
const S3 = { no: 2.78, tib: 3.3, vivas: 4.5, lado: 6.1, zoom: 7.15 };
function huevo(c, x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); const g = c.createRadialGradient(-22, -28, 6, 0, 0, 92); g.addColorStop(0, "#fff3dd"); g.addColorStop(0.6, "#ffc27a"); g.addColorStop(1, "#f08a45"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 80, 0, 7); c.fill(); c.fillStyle = "rgba(150,60,20,0.55)"; c.beginPath(); c.ellipse(8, 10, 38, 20, 0.5, 0, 7); c.fill(); c.fillStyle = "#1d1d2a"; c.beginPath(); c.arc(26, 16, 9, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,0.85)"; c.beginPath(); c.ellipse(-30, -36, 16, 9, -0.6, 0, 7); c.fill(); c.restore(); }
function escena3(c, t) {
  const v = t - VO[2];
  if (v < S3.tib) {
    const no = v - S3.no, r = rnd(6);
    c.save(); c.translate(sacudida(no, 34, 7, 45), sacudida(no, 24, 7, 38));
    conCamara(c, { x: 540, y: 1000, z: 1 + t * 0.045 + (no > 0 ? 0.12 * rebote(no / 0.25) : 0), rot: Math.sin(t) * 0.02 }, [[0.2, () => agua(c, t + 5)], [0.6, () => fondoMar(c, t, 1500 + t * 60)],
      [1, () => {
        pez(c, 700, 830 + Math.sin(t * 3) * 14, 0.62, t * 7);
        for (let i = 0; i < 9; i++) { const x = 230 + (i % 3) * 310 + r() * 60 - 30, y = 1180 + Math.floor(i / 3) * 210 + r() * 40, s = resorte(v - 0.35 - i * 0.12, 7, 14); if (s > 0) { const cae = no > 0.05 ? 900 * (no - 0.05) ** 2 : 0; huevo(c, x + Math.sin(t * 2 + i) * 10, y + Math.cos(t * 1.7 + i) * 14 + cae, s * 0.98, Math.sin(t * 1.5 + i) * 0.2); } }
      }], [1.3, () => burbujas(c, t, 24, 9, 40)]]);
    c.restore(); vineta(c, 0.4);
    if (v > 1.5 && no < 0) for (const [x, y, d] of [[170, 1010, 0], [930, 1060, 0.15], [540, 1740, 0.3]]) emoji(c, "❓", x, y, 130, resorte(v - 1.5 - d, 8, 15), Math.sin(t * 4 + x) * 0.15);
    titulo(c, ["¿ES POR", "LOS HUEVOS? 🥚"], 330, 0.3, v);
    if (no > 0) { destello(c, 0.6 - no * 5, "255,60,60"); emoji(c, "❌", 540, 1240, 620, lerp(2.4, 1, rebote(no / 0.22)), -0.06); }
  } else {
    const u = v - S3.tib, zz = v > S3.zoom ? 1 + 16 * entrada((v - S3.zoom) / 0.65) : 1;
    const cam = { x: lerp(540, 640, clamp((zz - 1) / 3, 0, 1)), y: lerp(960, 965, clamp((zz - 1) / 3, 0, 1)), z: zz * (lerp(1.2, 1, rebote(u / 0.5)) + u * 0.012) };
    conCamara(c, { ...cam, z: Math.min(cam.z, 3) }, [[0.2, () => agua(c, t + 5)], [0.6, () => fondoMar(c, t, 1500 + t * 300)]]);
    conCamara(c, cam, [[1, () => {
      tiburon(c, lerp(-500, 610, resorte(u + 0.12, 4, 4)), 920 + Math.sin(t * 2) * 12, 0.98, t * 8.5);
      [[300, 1330, 0.34], [640, 1440, 0.36], [890, 1290, 0.32]].forEach(([x, y, s], i) => { const k = v - S3.vivas + 0.35 - i * 0.16; if (k > 0) tiburon(c, lerp(-300, x, resorte(k, 4.5, 6)), y + Math.sin(t * 3 + i) * 12, s, t * 11 + i * 1.3); });
    }]]);
    if (zz < 1.2) burbujas(c, t, 26, 9, 300);
    vineta(c, 0.4); destello(c, 0.9 - u * 6);
    if (zz < 1.6) { etiqueta(c, "🦈 NO PONEN HUEVOS", 540, 1690, v, S3.vivas + 0.4, "#fff", C.rojo, 74, -0.04); titulo(c, v < S3.lado - 0.3 ? ["¡CRÍAS", "VIVAS! 🦈"] : ["TAMBIÉN", "DE LADO A LADO 🦈"], 330, v < S3.lado - 0.3 ? S3.vivas : S3.lado - 0.25, v); }
    destello(c, (v - S3.zoom - 0.4) / 0.2, "125,150,175");
  }
  coletazo(c, (t + 0.45) / 0.9);
}

// =====================================================================
// ESCENA 4 — la revelación: tenían patas
// =====================================================================
const S4 = { hace: 2.36, anos: 4.5, patas: 6.5, correr: 8.72, dobla: 9.6 };
function escena4(c, t) {
  const v = t - VO[3];
  if (v < S4.anos) {
    const p = clamp((v - S4.hace) / 1.75, 0, 1), giro = v > S4.hace ? suave(p) : 0;
    conCamara(c, { x: 540, y: 960, z: lerp(1.15, 1, salida(t)) + giro * 0.25 + entrada((v - 4.1) / 0.4) * 2, rot: -giro * 0.1 }, [[0.2, () => agua(c, t - giro * 6)], [0.6, () => fondoMar(c, t, 700 + t * 100 - giro * 2600)], [1, () => ballena(c, 620, 900, 0.86, t * 4 - giro * 14)], [1.3, () => burbujas(c, t - giro * 5, 26, 3, 100)]]);
    c.fillStyle = `rgba(120,70,20,${0.12 + 0.4 * giro})`; c.fillRect(0, 0, W, H);
    if (v > S4.hace) { // rebobinado: anillos y contador
      c.lineCap = "round"; for (let i = 0; i < 7; i++) { const q = (((i / 7 - v * 0.9) % 1) + 1) % 1; c.strokeStyle = `rgba(255,235,190,${0.5 * q})`; c.lineWidth = 14 * q; c.beginPath(); c.arc(540, 900, 150 + q * 900, i - v * 3, i - v * 3 + 4.4); c.stroke(); }
      const s = resorte(v - S4.hace, 8, 15), n = Math.round(50 * salida(p));
      c.save(); c.translate(540, 1420); c.scale(s, s); c.fillStyle = C.tinta; redondo(c, -440, -190, 880, 340, 70); c.fill(); c.textAlign = "center"; c.fillStyle = C.ama; c.font = `700 210px Fredoka, "Noto Color Emoji"`; c.fillText(`⏪ ${n}`, 0, 10); c.fillStyle = "#fff"; c.font = "700 72px Fredoka"; c.fillText("MILLONES DE AÑOS", 0, 108); c.textAlign = "left"; c.restore();
    }
    vineta(c, 0.5); titulo(c, ["EL SECRETO:", "SU PASADO 🐋"], 330, 0.15, v);
    destello(c, 1 - t / 0.3, "125,150,175"); destello(c, (v - 4.25) / 0.25, "255,240,205");
    return;
  }
  if (v < S4.patas) { // huellas
    const u = v - S4.anos, av = u * 420;
    conCamara(c, { x: 540, y: 1500, z: 1.7 }, [[1, () => { desierto(c, t, av); for (let i = 0; i < 16; i++) { const k = u * 9 - i + 4; if (k > 0) huella(c, 130 + i * 118 - av * 0.55, 1560 + (i % 2) * 95, 0.95 * resorte(k * 0.12, 9, 16)); } }]]);
    vineta(c, 0.45); if (u > 0.7) emoji(c, "❓", 820, 700, 260, resorte(u - 0.7, 8, 15), Math.sin(t * 5) * 0.15);
    destello(c, 1 - u / 0.35, "255,240,205"); return;
  }
  const corre = v > S4.correr, u = v - S4.patas, uc = v - S4.correr;
  // en "se doblaba" entra la cámara lenta
  const tl = v < S4.dobla ? uc : S4.dobla - S4.correr + (v - S4.dobla) * 0.5, av = corre ? 500 + tl * 1100 : u * 230, fase = corre ? tl * 10.5 : u * 6;
  const cam = { x: 540, y: 1200, z: corre ? 1.02 + 0.12 * rebote(uc / 0.35) : lerp(1.9, 1.05, salida(u / 0.7)) + u * 0.02 };
  let P;
  conCamara(c, cam, [[0.4, () => desierto(c, t, av)], [1, () => {
    c.fillStyle = "#c98a50"; c.fillRect(-600, 1585, W + 1200, 900);
    const r = rnd(8); for (let i = 0; i < 40; i++) { const x = (((r() * 2000 - av) % 2000) + 2000) % 2000 - 450, y = 1610 + r() * 300; c.fillStyle = r() > 0.5 ? "#ad7040" : "#e0ab70"; c.beginPath(); c.ellipse(x, y, 30, 8, 0, 0, 7); c.fill(); }
    if (!corre) { c.save(); c.translate(540, 1330); c.rotate(t * 0.35); for (let i = 0; i < 14; i++) { c.rotate(6.283 / 14); poli(c, [[0, 0], [1300, -90], [1300, 90]], `rgba(255,250,215,${0.3 * clamp(1.6 - u, 0.25, 1)})`); } c.restore(); }
    c.fillStyle = "rgba(80,40,15,0.28)"; c.beginPath(); c.ellipse(450, 1612, 290, 24, 0, 0, 7); c.fill();
    if (corre) polvo(c, 270, 1600, tl);
    P = ancestro(c, 440, corre ? 1400 : 1410, 0.98, fase, !corre);
    if (v > S4.dobla) { c.lineCap = c.lineJoin = "round"; for (const [col, w] of [[C.tinta, 40], [C.ama, 22]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); const n = Math.ceil(P.length * salida((v - S4.dobla) / 0.35)); P.slice(0, n).forEach((q, i) => (i ? c.lineTo(q[0], q[1] - 46) : c.moveTo(q[0], q[1] - 46))); c.stroke(); } }
  }]]);
  vineta(c, 0.4);
  if (v > S4.dobla + 0.5) { flecha(c, 400, 1080, 105, Math.PI / 2, resorte(v - S4.dobla - 0.5, 8, 14)); }
  if (corre) etiqueta(c, "¡ARRIBA Y ABAJO!", 540, 1770, v, S4.dobla + 1.0, C.ama, C.tinta, 76, -0.03);
  titulo(c, ["¡TENÍAN", "PATAS! 🐾"], 330, S4.patas + 0.2, v, 150);
  destello(c, 0.95 - u * 3.5, "255,250,225"); if (corre) destello(c, 0.5 - uc * 5);
  subirBurbujas(c, (t - (DUR[3] - 0.4)) / 0.8);
}

// =====================================================================
// ESCENA 5 — vuelven al mar y conservan el movimiento; huesos de cadera
// =====================================================================
const S5 = { atras: 1.36, conserva: 3.6, rayos: 6.0, huesos: 7.5, cadera: 8.1 };
function escena5(c, t) {
  const v = t - VO[4], m = suave((v - 0.7) / 3.3), rx = suave((v - S5.rayos) / 0.5), zo = suave((v - S5.huesos + 0.35) / 0.7);
  const fase = v < S5.rayos ? t * W2 * 1.1 : (S5.rayos + VO[4]) * W2 * 1.1 + (v - S5.rayos) * 2.2;
  const s = 0.88, bx = 640, by = 1000, e = columna(860, TBAL, 120, "y", fase), k = en(e, 0.68), hx = bx + k.p[0] * s, hy = by + (k.p[1] + 0.5 * k.r) * s;
  const cam = { x: lerp(540, hx, zo), y: lerp(960, hy - 60, zo), z: lerp(1.2, 1, salida(t / 0.7)) + (v > S5.conserva ? 0.05 * rebote((v - S5.conserva) / 0.3) : 0) + zo * 1.25 };
  conCamara(c, cam, [[0.2, () => { agua(c, t + 1); c.fillStyle = `rgba(4,14,44,${0.72 * rx})`; c.fillRect(-600, -600, W + 1200, H + 1200); }], [0.6, () => { c.globalAlpha = 1 - 0.75 * rx; fondoMar(c, t, t * (v < 4.4 ? 700 : 300)); c.globalAlpha = 1; }],
    [1, () => { ballena(c, bx, by, lerp(0.8, s, m), fase, m); if (rx > 0) esqueleto(c, bx, by, s, fase, rx, clamp((v - S5.huesos + 0.2) / 0.4, 0, 1) * (0.75 + 0.25 * Math.sin(t * 8))); }]]);
  if (zo < 0.3) burbujas(c, t, 28, 14, v < 4.4 ? 700 : 300);
  // línea de escáner
  if (v > S5.rayos - 0.1 && v < S5.rayos + 0.7) { const x = lerp(-50, W + 50, (v - S5.rayos + 0.1) / 0.8); const g = c.createLinearGradient(x - 90, 0, x + 20, 0); g.addColorStop(0, "rgba(120,240,255,0)"); g.addColorStop(1, "rgba(180,250,255,0.85)"); c.fillStyle = g; c.fillRect(x - 90, 0, 110, H); }
  vineta(c, 0.45);
  if (v < S5.conserva + 0.6) { const q = clamp((v - 0.5) / 3.3, 0, 1); if (v > 0.45) { emoji(c, "⏩", 170, 1560, 150, resorte(v - 0.45, 8, 15) * (1 + 0.06 * Math.sin(t * 14))); const n = Math.round(lerp(50, 34, suave(q))); etiqueta(c, `HACE ${n} MILLONES DE AÑOS`, 610, 1580, v, 0.5, "#fff", C.tinta, 54, 0); } }
  if (v > S5.conserva + 0.2 && zo < 0.1 && rx < 0.5) { flecha(c, 110, 1390, 150, Math.PI / 2, resorte(v - S5.conserva - 0.2, 8, 14)); if (v > S5.conserva + 0.6) etiqueta(c, "MISMO MOVIMIENTO ✅", 600, 1600, v, S5.conserva + 0.6, C.ama, C.tinta, 66, -0.03); }
  if (v < S5.rayos) titulo(c, ["¡VOLVIERON", "AL MAR! 🐋"], 330, 0.2, v);
  const X = W / 2 + (hx - cam.x) * cam.z, Y = H / 2 + (hy - cam.y) * cam.z;
  if (v > S5.huesos) { // lupa
    const q = resorte(v - S5.huesos, 7, 14), R = 190 * q; c.lineCap = "round"; c.strokeStyle = C.tinta; c.lineWidth = 58; c.beginPath(); c.moveTo(X + R * 0.76, Y + R * 0.76); c.lineTo(X + R * 1.75, Y + R * 1.75); c.stroke(); c.lineWidth = 40; c.beginPath(); c.arc(X, Y, R + 8, 0, 7); c.stroke(); c.strokeStyle = C.ama; c.lineWidth = 20; c.beginPath(); c.arc(X, Y, R + 8, 0, 7); c.stroke();
    etiqueta(c, "HUESOS DE CADERA", 540, 1640, v, S5.cadera + 0.35, C.ama, C.tinta, 72, -0.03);
    for (let i = 0; i < 6; i++) estrellita(c, X + Math.cos(i + t * 2) * (R + 70), Y + Math.sin(i + t * 2) * (R + 70), 20 * clamp(v - S5.huesos, 0, 1), t * 3, "#fff6c9");
  }
  titulo(c, ["¡AÚN TIENEN", "CADERA! 😳"], 330, S5.huesos + 0.1, v);
  subirBurbujas(c, (t + 0.4) / 0.8);
  if (t > DUR[4] - 0.4) circulo(c, (DUR[4] - t) / 0.4 * 0.9, X, Y);
}

// =====================================================================
// ESCENA 6 — cierre al atardecer y ciclo: sube el agua y ya es la escena 1
// =====================================================================
const S6 = { etiq: 2.96, sigue: 4.78, agua: 5.3 };
function escena6(c, t) {
  const v = t - VO[5], fin = DUR[5];
  const ps = (v - 0.05) / 1.75, sx0 = lerp(130, 960, ps), sy = 1330 - 560 * 4 * ps * (1 - ps) + 120, rot = lerp(-0.85, 0.9, clamp(ps, 0, 1));
  const sube = suave((v - 2.15) / 0.9) * (1 - 0.35 * suave((v - 4.3) / 1.8));
  conCamara(c, { x: 540, y: 1100, z: lerp(1.28, 1, suave(t / 2.4)) }, [[0.15, () => cieloOcaso(c)], [0.6, () => marOcaso(c, t, 1210, "#c76a7c", "#5a3f86", 10, 1)],
    [1, () => {
      if (ps > -0.1 && ps < 1.15) { c.save(); c.translate(sx0, sy); c.rotate(rot); ballena(c, 0, 0, 0.68, t * 5); c.fillStyle = "rgba(60,20,70,0)"; c.restore(); }
      if (sube > 0) colaGrande(c, 540, lerp(1700, 1130, sube), 0.92, "#2a1f52", Math.sin(t * 1.6) * 0.06);
      if (v > 2.7) corazon(c, 540, 965 - Math.sin(t * 2) * 12, 44 * resorte(v - 2.7, 7, 14), "rgba(255,111,168,0.9)");
      marOcaso(c, t + 3, 1440, "#8a4f8c", "#33265f", 16, 2);
      salpicon(c, 190, 1450, v - 0.08, 34, "#ffe3c4", 0.9); salpicon(c, 930, 1450, v - 1.62, 44, "#ffe3c4", 1.1); salpicon(c, 540, 1450, v - 2.3, 26, "#ffe3c4", 0.6);
    }]]);
  vineta(c, 0.45);
  titulo(c, ["¿QUIÉN NO", "LO CREERÁ? 👇"], 330, 0.15, v, 124);
  if (v > S6.etiq) { emoji(c, "💬", 940, 590, 120, resorte(v - S6.etiq, 8, 15), -0.1); etiqueta(c, "¡ETIQUÉTALO!", 560, 640, v, S6.etiq + 0.08, C.ama, C.tinta, 74, -0.05); }
  if (t < 0.5) circulo(c, salida(t / 0.5), W / 2, 1100);
  // sube el agua: debajo ya se ve el comienzo del video
  if (v > S6.agua) {
    const p = suave((v - S6.agua) / (fin - VO[5] - S6.agua)), y = lerp(H + 90, -110, p), ola = (x) => y + Math.sin(x * 0.012 + t * 7) * 34 + Math.sin(x * 0.027 - t * 5) * 14;
    const borde = () => { for (let x = -20; x <= W + 20; x += 20) x < 0 ? c.moveTo(x, ola(x)) : c.lineTo(x, ola(x)); };
    c.save(); c.beginPath(); borde(); c.lineTo(W + 20, H + 20); c.lineTo(-20, H + 20); c.closePath(); c.clip(); escena1(c, t - fin); c.restore();
    c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 20; c.lineJoin = "round"; c.beginPath(); borde(); c.stroke();
  }
  if (v > S6.sigue) {
    const s = resorte(v - S6.sigue, 8, 16) * clamp((fin - t) / 0.16, 0, 1), b = Math.sin(t * 5) * 6;
    c.save(); c.translate(540, 1640 + b); c.scale(s, s); c.fillStyle = "rgba(0,0,0,0.3)"; redondo(c, -270, -68, 540, 150, 75); c.fill(); c.fillStyle = C.azulFB; redondo(c, -276, -86, 552, 150, 75); c.fill();
    c.font = `700 88px Fredoka, "Noto Color Emoji"`; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("SÍGUEME 🔔", 0, 20); c.textAlign = "left";
    emoji(c, "👆", 250, 110 - 30 * Math.abs(Math.sin(t * 5)), 120, 1, -0.3); c.restore();
  }
}

const ESC = [escena1, escena2, escena3, escena4, escena5, escena6];
function eventos() {
  const e = [], g = (k, s, tipo) => e.push({ t: INI[k] + VO[k] + s, tipo }), pops = (k, s, n) => { for (let i = 0; i < n; i++) g(k, s + i * 0.035, "pop"); };
  pops(0, 0.05, 13); g(0, 1.0, "whoosh"); g(0, S1.cola, "ding"); g(0, S1.cola, "flash");
  pops(1, 0.7, 20); g(1, 1.0, "check"); g(1, S2.lado, "swish"); g(1, S2.pero, "golpe"); pops(1, S2.pero + 0.3, 24); g(1, S2.delfin - 0.3, "whoosh"); g(1, S2.arriba, "flash"); g(1, S2.arriba + 0.35, "check"); e.push({ t: INI[2] - 0.45, tipo: "rafaga" });
  pops(2, 0.3, 17); for (let i = 0; i < 9; i++) g(2, 0.35 + i * 0.12, "toc"); g(2, 1.5, "boing"); g(2, S3.no, "error"); g(2, S3.no, "golpe"); g(2, S3.tib, "whoosh"); pops(2, S3.vivas, 12); g(2, S3.vivas + 0.4, "check"); pops(2, S3.lado - 0.25, 20); g(2, S3.zoom, "rafaga");
  pops(3, 0.15, 19); g(3, S4.hace, "timelapse"); g(3, 4.1, "whoosh"); for (let i = 0; i < 11; i++) g(3, S4.anos + 0.15 + i * 0.16, "toc"); g(3, S4.anos + 0.7, "boing"); g(3, S4.patas, "coro"); g(3, S4.patas + 0.1, "brillo"); pops(3, S4.patas + 0.2, 13); g(3, S4.correr, "huida"); g(3, S4.dobla, "swish"); g(3, S4.dobla + 1.0, "check"); e.push({ t: INI[4] - 0.4, tipo: "rafaga" });
  pops(4, 0.2, 18); g(4, 0.7, "timelapse"); g(4, 2.4, "timelapse"); g(4, S5.conserva + 0.2, "golpe"); g(4, S5.conserva + 0.6, "check"); g(4, S5.rayos, "whoosh"); g(4, S5.huesos, "ding"); pops(4, S5.huesos + 0.1, 18); g(4, S5.cadera + 0.35, "brillo"); e.push({ t: INI[5] - 0.4, tipo: "iris" });
  pops(5, 0.15, 19); g(5, 0.05, "rafaga"); g(5, 1.62, "golpe"); g(5, 1.62, "rafaga"); g(5, 2.7, "corazones"); g(5, S6.etiq, "check"); g(5, S6.sigue, "boton"); g(5, S6.agua + 0.1, "rafaga");
  return e;
}
