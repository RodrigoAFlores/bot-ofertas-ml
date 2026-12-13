// PRUEBA 5 s — "Edificios que flotan": terremoto en Chile, edificio normal vs. edificio sobre aisladores sísmicos (3D).
Object.assign(C, { verde: "#1fae5b" });
const EMOJIS = "🇨🇱🤔🌎❌✔⚫🔩";
// ---------- proyector 3D ----------
const F3 = 2600;
let CAM3 = { yaw: 0, pitch: 0.35, dist: 2200, tx: 0, ty: 230, tz: -100 };
const LUZ = (() => { const v = [-0.55, 0.75, -0.45], n = Math.hypot(...v); return v.map((a) => a / n); })();
function aVista(p) {
  const { yaw, pitch, dist, tx, ty, tz } = CAM3;
  const dx = p[0] - tx, dy = p[1] - ty, dz = p[2] - tz;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
  return [x1, dy * cp + z1 * sp, -dy * sp + z1 * cp + dist];
}
const aPantalla = (v) => [W / 2 + (F3 * v[0]) / v[2], H / 2 - (F3 * v[1]) / v[2]];
const proy = (p) => aPantalla(aVista(p));
function posCam() {
  const { yaw, pitch, dist, tx, ty, tz } = CAM3;
  const y1 = dist * Math.sin(pitch), z1 = -dist * Math.cos(pitch);
  return [tx + z1 * Math.sin(yaw), ty + y1, tz + z1 * Math.cos(yaw)];
}
function recortar(vs, cerca = 60) {
  const out = [];
  for (let i = 0; i < vs.length; i++) {
    const a = vs[i], b = vs[(i + 1) % vs.length], ina = a[2] > cerca, inb = b[2] > cerca;
    if (ina) out.push(a);
    if (ina !== inb) { const u = (cerca - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), cerca]); }
  }
  return out;
}
function poli3(c, pts, relleno, trazo, ancho = 2) {
  const vs = recortar(pts.map(aVista)); if (vs.length < 3) return;
  c.beginPath(); vs.forEach((v, i) => { const [x, y] = aPantalla(v); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
  if (relleno) { c.fillStyle = relleno; c.fill(); }
  if (trazo) { c.strokeStyle = trazo; c.lineWidth = ancho; c.lineJoin = "round"; c.stroke(); }
}
function linea3(c, pts) {
  c.beginPath(); let abierto = false;
  for (const p of pts) { const v = aVista(p); if (v[2] < 60) { abierto = false; continue; } const [x, y] = aPantalla(v); abierto ? c.lineTo(x, y) : c.moveTo(x, y); abierto = true; }
}
const rgb = (a) => `rgb(${a.map((v) => Math.round(clamp(v, 0, 255))).join(",")})`;
const mezcla = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norma = (a) => { const n = Math.hypot(...a) || 1; return a.map((v) => v / n); };
const centro = (pts) => pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length, a[2] + q[2] / pts.length], [0, 0, 0]);
const bil = (pts, u, v) => [0, 1, 2].map((k) => lerp(lerp(pts[0][k], pts[1][k], u), lerp(pts[3][k], pts[2][k], u), v));

// ---------- prisma de 8 vértices: base (x0,z0)…(x0,z1) desplazada dxB, techo desplazado dxT ----------
// devuelve caras con orden [abajo-a, abajo-b, arriba-b, arriba-a] para decorar con coordenadas (u, v)
function prisma(x0, x1, y0, y1, z0, z1, dxB, dxT) {
  const b = [[x0 + dxB, y0, z0], [x1 + dxB, y0, z0], [x1 + dxB, y0, z1], [x0 + dxB, y0, z1]];
  const t = [[x0 + dxT, y1, z0], [x1 + dxT, y1, z0], [x1 + dxT, y1, z1], [x0 + dxT, y1, z1]];
  return {
    cen: centro([...b, ...t]),
    caras: { frente: [b[0], b[1], t[1], t[0]], atras: [b[3], b[2], t[2], t[3]], izq: [b[3], b[0], t[0], t[3]], der: [b[1], b[2], t[2], t[1]], techo: [t[0], t[1], t[2], t[3]] },
  };
}
const LISTA = [];
function agregar(p, base, deco, alfa = 1) {
  const cam = posCam();
  for (const [nom, pts] of Object.entries(p.caras)) {
    const fc = centro(pts);
    let n = norma(cruz(sub3(pts[1], pts[0]), sub3(pts[3], pts[0])));
    if (punto(n, sub3(fc, p.cen)) < 0) n = n.map((v) => -v);
    if (punto(n, sub3(cam, fc)) <= 0) continue;
    const luz = 0.58 + 0.45 * Math.max(0, punto(n, LUZ));
    LISTA.push({ z: aVista(fc)[2], pts, col: rgb(base.map((v) => v * luz)), nom, deco, alfa });
  }
}
function dibujarLista(c) {
  LISTA.sort((a, b) => b.z - a.z);
  for (const f of LISTA) { c.globalAlpha = f.alfa; poli3(c, f.pts, f.col, "rgba(40,50,70,0.35)", 2); if (f.deco) f.deco(c, f); c.globalAlpha = 1; }
  LISTA.length = 0;
}
function cuad(c, pts, u0, u1, v0, v1, col) { poli3(c, [bil(pts, u0, v0), bil(pts, u1, v0), bil(pts, u1, v1), bil(pts, u0, v1)], col); }

// ---------- el terremoto ----------
const NF = 10, ALTP = 68, ANCHO = 150, PAD = 62, LOSA = 14;
const XA = -270, XB = 270;
const env = (t) => clamp((t - 0.8) / 0.3, 0, 1) * (1 - suave((t - 4.3) / 0.6));
const suelo = (t) => env(t) * (70 * Math.sin(2 * Math.PI * 1.7 * t) + 22 * Math.sin(2 * Math.PI * 3.3 * t + 1));
const vaiven = (t) => env(t) * 95 * Math.sin(2 * Math.PI * 1.7 * t - 1.2);

function fondo(c, t, sac) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#4f9be6"); g.addColorStop(0.5, "#a8d3f5"); g.addColorStop(0.75, "#eaf3fb"); g.addColorStop(1, "#cfe0ee");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const off = -CAM3.yaw * 600 + sac * 0.3, hor = H / 2 - 60 + CAM3.pitch * 260;
  // cordillera de los Andes con nieve
  const r = rnd(5); c.fillStyle = "#8a9bb8"; c.beginPath(); c.moveTo(-300, hor + 40);
  const picos = []; for (let x = -300; x <= W + 400; x += 160) { const h = 260 + r() * 280; picos.push([x + off, hor - h]); c.lineTo(x + off, hor - h); c.lineTo(x + 80 + off, hor - h + 90 + r() * 60); }
  c.lineTo(W + 400, hor + 40); c.fill();
  c.fillStyle = "#ffffff"; for (const [x, y] of picos) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 46, y + 70); c.lineTo(x - 12, y + 58); c.lineTo(x + 14, y + 76); c.lineTo(x + 44, y + 62); c.closePath(); c.fill(); }
  // ciudad lejana
  const r2 = rnd(17); c.fillStyle = "#7f93b0";
  for (let x = -200; x < W + 300; x += 70) { const h = 60 + r2() * 160; c.fillRect(x + off * 1.4, hor + 40 - h, 56, h); }
  c.fillRect(W * 0.72 + off * 1.4, hor + 40 - 330, 60, 330); c.beginPath(); c.moveTo(W * 0.72 + off * 1.4, hor - 290); c.lineTo(W * 0.72 + 30 + off * 1.4, hor - 340); c.lineTo(W * 0.72 + 60 + off * 1.4, hor - 290); c.fill();
}
function sueloPlano(c, t, g) {
  poli3(c, [[-4000 + g, 0, -4000], [4000 + g, 0, -4000], [4000 + g, 0, 4000], [-4000 + g, 0, 4000]], "#a7b3a0");
  poli3(c, [[-4000 + g, 0.5, -700], [4000 + g, 0.5, -700], [4000 + g, 0.5, -420], [-4000 + g, 0.5, -420]], "#5d6673");
  c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 5; c.setLineDash([40, 40]);
  linea3(c, [[-4000 + g, 1, -560], [4000 + g, 1, -560]]); c.stroke(); c.setLineDash([]);
  for (const x of [XA, XB]) poli3(c, [[x - 240 + g, 0.6, -330], [x + 240 + g, 0.6, -330], [x + 240 + g, 0.6, 260], [x - 240 + g, 0.6, 260]], "#c9cdd2");
}
function ventanas(colV) {
  return (c, f) => {
    if (f.nom === "techo") return;
    for (let k = 0; k < 4; k++) cuad(c, f.pts, 0.08 + k * 0.23, 0.24 + k * 0.23, 0.28, 0.82, colV);
  };
}
function grietas(prog, semilla) {
  return (c, f) => {
    if (f.nom !== "frente" || prog <= 0) return;
    const r = rnd(semilla); c.strokeStyle = "rgba(40,20,10,0.9)"; c.lineWidth = 5; c.lineCap = "round";
    for (let g = 0; g < 2; g++) {
      let u = 0.2 + r() * 0.6, v = 0; const pts = [bil(f.pts, u, v)], n = Math.floor(6 * prog);
      for (let k = 0; k < n; k++) { u += (r() - 0.5) * 0.25; v += 0.17; pts.push(bil(f.pts, clamp(u, 0, 1), v)); }
      if (pts.length > 1) { linea3(c, pts); c.stroke(); }
    }
  };
}
function capas(c, f) { // aislador: capas de caucho (negro) y acero (gris)
  if (f.nom === "techo") return;
  for (let k = 0; k < 9; k++) cuad(c, f.pts, 0, 1, k / 9, (k + 1) / 9, k % 2 ? "#c3ccd6" : "#262a31");
}
function edificios(c, t) {
  const g = suelo(t), s = vaiven(t), gB = 0.12 * suelo(t - 0.15), sB = 0.08 * s;
  const grieta = clamp((t - 1.9) / 0.9, 0, 1);
  // A: edificio normal, se dobla con el suelo
  const xA = (k) => g + s * Math.pow(k / NF, 1.2);
  for (let k = 0; k < NF; k++) agregar(prisma(XA - ANCHO, XA + ANCHO, k * ALTP, (k + 1) * ALTP, -ANCHO, ANCHO, xA(k), xA(k + 1)), [236, 214, 186],
    k < 5 ? (c, f) => { ventanas("#41536e")(c, f); grietas(grieta, 30 + k)(c, f); } : ventanas("#41536e"));
  // B: edificio sobre aisladores, casi no se mueve
  for (const ix of [-1, 0, 1]) for (const iz of [-1, 0, 1]) {
    const cx = XB + ix * 115, cz = iz * 115;
    agregar(prisma(cx - 36, cx + 36, 0, PAD, cz - 36, cz + 36, g, gB), [60, 60, 60], capas);
  }
  agregar(prisma(XB - ANCHO - 10, XB + ANCHO + 10, PAD, PAD + LOSA, -ANCHO - 10, ANCHO + 10, gB, gB), [190, 196, 204]);
  const xB = (k) => gB + sB * (k / NF);
  for (let k = 0; k < NF; k++) agregar(prisma(XB - ANCHO, XB + ANCHO, PAD + LOSA + k * ALTP, PAD + LOSA + (k + 1) * ALTP, -ANCHO, ANCHO, xB(k), xB(k + 1)), [212, 226, 240], ventanas("#5fa8e0"));
  return { g, topA: [XA + xA(NF), NF * ALTP + 80, 0], topB: [XB + xB(NF), NF * ALTP + PAD + LOSA + 80, 0] };
}
function polvo(c, t) {
  const e = env(t); if (e <= 0) return;
  const r = rnd(66);
  for (let i = 0; i < 26; i++) {
    const fase = (t * 0.7 + r()) % 1, x0 = XA + (r() - 0.5) * 420, z0 = -ANCHO - 20 + (r() - 0.5) * 80;
    const v = aVista([x0, fase * 160, z0]); if (v[2] < 60) continue;
    const [x, y] = aPantalla(v), rr = (20 + fase * 60) * 2600 / v[2];
    c.fillStyle = `rgba(190,170,140,${0.35 * e * Math.sin(fase * Math.PI)})`; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill();
  }
  // trozos que caen del edificio normal
  if (t > 2.0) for (let i = 0; i < 10; i++) {
    const t0 = 2.0 + r() * 2, q = t - t0; if (q < 0 || q > 1.2) continue;
    const p = [XA + (r() - 0.5) * 300, Math.max(0, 300 + r() * 300 - 500 * q * q), -ANCHO - 5];
    const [x, y] = proy(p); c.fillStyle = "#8b7a66"; c.save(); c.translate(x, y); c.rotate(q * 8); c.fillRect(-9, -7, 18, 14); c.restore();
  }
}

function escena1(c, t) {
  const pz = suave((t - 2.6) / 0.8), pa = salida((t - 4.0) / 1.0);
  const padObj = [XB + 115 + 0.5 * suelo(t), PAD * 0.5, -115 - 36];
  CAM3 = {
    yaw: lerp(lerp(-0.55 + 0.1 * salida(t / 2.6), -0.3, pz), -0.4, pa),
    pitch: lerp(lerp(0.12, 0.16, salida(t / 2.6)), 0.06, pz) + 0.08 * pa,
    dist: lerp(lerp(lerp(3000, 2350, salida(t / 2.6)), 600, pz), 1700, pa),
    tx: lerp(lerp(0, padObj[0], pz), XB - 60, pa), ty: lerp(lerp(380, padObj[1], pz), 330, pa), tz: lerp(lerp(0, padObj[2], pz), 0, pa),
  };
  const sac = env(t) * (1 - pz * 0.8) * 14 * Math.sin(t * 47);
  c.save(); c.translate(sac, sac * 0.4);
  fondo(c, t, sac);
  const g = suelo(t); sueloPlano(c, t, g);
  const info = edificios(c, t); dibujarLista(c); polvo(c, t);
  c.restore();
  vineta(c, 0.4);
  // marcas sobre los edificios
  if (t > 1.8 && t < 2.6) {
    const [ax, ay] = proy(info.topA), [bx, by] = proy(info.topB);
    emoji(c, "❌", ax, ay - 40, 120, resorte(t - 1.8, 8, 15)); emoji(c, "✔", bx, by - 40, 120, resorte(t - 2.0, 8, 15));
  }
  if (t < 2.65) titulo(c, ["¿EDIFICIOS", "QUE FLOTAN? 🤔"], 300, 0.25, t, 128);
  else titulo(c, ["AISLADORES", "SÍSMICOS 🇨🇱"], 300, 2.7, t, 128);
  if (t > 0.9 && t < 2.6) etiqueta(c, "🌎 ¡TERREMOTO!", 540, 1640, t, 0.9, "#ffffff", C.rojo, 66);
  if (t > 3.1 && t < 4.1) etiqueta(c, "⚫ CAUCHO + 🔩 ACERO", 540, 1640, t, 3.1);
  if (t > 4.1) etiqueta(c, "✔ CASI NO SE MUEVE", 540, 1640, t, 4.1, "#ffffff", C.verde, 66);
  destello(c, 1 - t / 0.4, "0,0,0");
  if (t > 2.6) destello(c, 0.7 - (t - 2.6) / 0.2);
  destello(c, (t - (DUR[0] - 0.3)) / 0.3, "0,0,0");
}
const ESC = [escena1];
function eventos() {
  EVENTOS = [];
  const pops = (t0, l) => { let k = 0; for (const x of l) for (const s of seg.segment(x)) { if (s.segment.trim()) ev(t0 + k * 0.035, "pop"); k++; } };
  pops(0.25, ["¿EDIFICIOS", "QUE FLOTAN? 🤔"]);
  ev(0.8, "golpe"); ev(0.85, "rodar"); ev(1.6, "rodar"); ev(2.4, "rodar"); ev(3.2, "rodar"); ev(0.9, "check");
  ev(1.85, "crack"); ev(1.8, "error"); ev(2.0, "ding");
  ev(2.6, "whoosh"); pops(2.7, ["AISLADORES", "SÍSMICOS 🇨🇱"]); ev(3.1, "check"); ev(4.1, "brillo"); ev(4.1, "check");
  return EVENTOS;
}
