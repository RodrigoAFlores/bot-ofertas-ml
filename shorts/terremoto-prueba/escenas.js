// PRUEBA 5 s — "Edificios que flotan": terremoto en Chile, edificio normal vs. edificio sobre aisladores sísmicos (3D).
Object.assign(C, { verde: "#1fae5b" });
const EMOJIS = "🇨🇱🤔🌎❌✔⚫🔩🔘↔️";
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
const NF = 10, ALTP = 68, ANCHO = 150;
const XA = -270, XB = 270;
// nivel de aislación de B (de abajo hacia arriba): piso del foso, pedestal, placa, aislador, placa, losa
const R = 36, PL = 9, HAIS = 72, HPED = 40;
const Y_PISO = -(HPED + PL + HAIS + PL), Y_PED = Y_PISO + HPED, Y_AIS0 = Y_PED + PL, Y_AIS1 = Y_AIS0 + HAIS, LOSA = 30;
const JUNTA = 70, PX0 = XB - ANCHO - JUNTA, PX1 = XB + ANCHO + JUNTA, PZ = ANCHO + JUNTA;
const COLS = [-1, 0, 1].flatMap((ix) => [-1, 0, 1].map((iz) => [XB + ix * 112, iz * 112, iz === -1]));
const env = (t) => clamp((t - 0.8) / 0.3, 0, 1) * (1 - suave((t - 5.5) / 0.6));
const suelo = (t) => env(t) * (40 * Math.sin(2 * Math.PI * 1.7 * t) + 12 * Math.sin(2 * Math.PI * 3.3 * t + 1));
const vaiven = (t) => env(t) * 95 * Math.sin(2 * Math.PI * 1.7 * t - 1.2);
const COL = { caucho: "#22252b", cubierta: "#17191d", acero: "#b9c3cd", plomo: "#7f8794", concreto: [196, 196, 190], tierra: "#8a6a4c" };

function fondo(c, t, sac) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#4f9be6"); g.addColorStop(0.5, "#a8d3f5"); g.addColorStop(0.75, "#eaf3fb"); g.addColorStop(1, "#cfe0ee");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const off = -CAM3.yaw * 600 + sac * 0.3, hor = aPantalla(aVista([CAM3.tx, 0, 6000]))[1];
  const r = rnd(5); c.fillStyle = "#8a9bb8"; c.beginPath(); c.moveTo(-300, hor + 40);
  const picos = []; for (let x = -300; x <= W + 400; x += 160) { const h = 260 + r() * 280; picos.push([x + off, hor - h]); c.lineTo(x + off, hor - h); c.lineTo(x + 80 + off, hor - h + 90 + r() * 60); }
  c.lineTo(W + 400, hor + 40); c.fill();
  c.fillStyle = "#ffffff"; for (const [x, y] of picos) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 46, y + 70); c.lineTo(x - 12, y + 58); c.lineTo(x + 14, y + 76); c.lineTo(x + 44, y + 62); c.closePath(); c.fill(); }
  const r2 = rnd(17); c.fillStyle = "#7f93b0";
  for (let x = -200; x < W + 300; x += 70) { const h = 60 + r2() * 160; c.fillRect(x + off * 1.4, hor + 40 - h, 56, h); }
}
// suelo con el foso de aislación; corte (0..1) quita la tierra de adelante para ver dentro
function terreno(c, g, corte) {
  const Q = (x0, x1, z0, z1, y, col) => poli3(c, [[x0 + g, y, z0], [x1 + g, y, z0], [x1 + g, y, z1], [x0 + g, y, z1]], col);
  const pasto = "#a7b3a0", F = 4000;
  Q(-F, F, PZ, F, 0, pasto); Q(-F, PX0, -PZ, PZ, 0, pasto); Q(PX1, F, -PZ, PZ, 0, pasto);
  // tierra de adelante (con la calle): se hunde y desaparece al cortar
  const a = 1 - corte, dy = -500 * entrada(corte);
  if (a > 0) {
    c.globalAlpha = a;
    Q(-F, F, -F, -PZ, dy, pasto); Q(-F, F, -700, -420, dy + 0.5, "#5d6673");
    c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 5; c.setLineDash([40, 40]); linea3(c, [[-F + g, dy + 1, -560], [F + g, dy + 1, -560]]); c.stroke(); c.setLineDash([]);
    c.globalAlpha = 1;
  }
  // foso: piso y muros de contención
  Q(PX0, PX1, -PZ, PZ, Y_PISO, "#9a9c98");
  poli3(c, [[PX0 + g, Y_PISO, PZ], [PX1 + g, Y_PISO, PZ], [PX1 + g, 0, PZ], [PX0 + g, 0, PZ]], "#b4b6b0");
  poli3(c, [[PX0 + g, Y_PISO, -PZ], [PX0 + g, Y_PISO, PZ], [PX0 + g, 0, PZ], [PX0 + g, 0, -PZ]], "#c4c6c0");
  poli3(c, [[PX1 + g, Y_PISO, -PZ], [PX1 + g, Y_PISO, PZ], [PX1 + g, 0, PZ], [PX1 + g, 0, -PZ]], "#a9aba5");
  // cara del corte (tierra en sección)
  if (corte > 0) {
    c.globalAlpha = corte;
    const S = (x0, x1, y0, y1) => poli3(c, [[x0 + g, y0, -PZ], [x1 + g, y0, -PZ], [x1 + g, y1, -PZ], [x0 + g, y1, -PZ]], COL.tierra);
    S(-F, PX0, -320, 0); S(PX1, F, -320, 0); S(PX0, PX1, -320, Y_PISO);
    c.strokeStyle = "rgba(60,40,25,0.5)"; c.lineWidth = 3;
    for (let k = 1; k < 6; k++) { linea3(c, [[-F + g, -k * 55, -PZ - 1], [PX0 + g, -k * 55, -PZ - 1]]); c.stroke(); linea3(c, [[PX1 + g, -k * 55, -PZ - 1], [F + g, -k * 55, -PZ - 1]]); c.stroke(); }
    c.globalAlpha = 1;
  }
}
function ventanas(colV) {
  return (c, f) => { if (f.nom === "techo") return; for (let k = 0; k < 4; k++) cuad(c, f.pts, 0.08 + k * 0.23, 0.24 + k * 0.23, 0.28, 0.82, colV); };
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
// caja que puede ir cortada por el plano z = zc (se queda la mitad de atrás)
function cajaCorte(x0, x1, y0, y1, z0, z1, dxB, dxT, cortada, zc, base, deco, decoCorte) {
  const p = prisma(x0, x1, y0, y1, cortada ? zc : z0, z1, dxB, dxT);
  if (cortada) { const fr = p.caras.frente; delete p.caras.frente; agregar(p, base, deco); LISTA.push({ z: aVista(centro(fr))[2], pts: fr, col: rgb(base.map((v) => v * 0.92)), nom: "corte", deco: decoCorte, alfa: 1 }); }
  else agregar(p, base, deco);
}
// sección del aislador: cubierta, capas de caucho y acero, núcleo de plomo
function seccionAislador(c, f) {
  const capas = 13; let v = 0; const tot = 7 * 1 + 6 * 0.38;
  for (let k = 0; k < capas; k++) { const h = (k % 2 ? 0.38 : 1) / tot; cuad(c, f.pts, 0.07, 0.93, v, v + h, k % 2 ? COL.acero : COL.caucho); v += h; }
  cuad(c, f.pts, 0, 0.07, 0, 1, COL.cubierta); cuad(c, f.pts, 0.93, 1, 0, 1, COL.cubierta);
  cuad(c, f.pts, 0.41, 0.59, 0, 1, COL.plomo); cuad(c, f.pts, 0.43, 0.47, 0, 1, "rgba(255,255,255,0.18)");
}
// cilindro de caucho (aislador) entre la placa de abajo (dxB) y la de arriba (dxT)
function aislador(cx, cz, dxB, dxT, cortado) {
  const N = 20, caras = {};
  for (let k = 0; k < N; k++) {
    const a0 = (k / N) * Math.PI * 2, a1 = ((k + 1) / N) * Math.PI * 2;
    if (cortado && (Math.sin(a0) < -1e-6 || Math.sin(a1) < -1e-6)) continue;
    const P = (a, y, dx) => [cx + R * Math.cos(a) + dx, y, cz + R * Math.sin(a)];
    caras["s" + k] = [P(a0, Y_AIS0, dxB), P(a1, Y_AIS0, dxB), P(a1, Y_AIS1, dxT), P(a0, Y_AIS1, dxT)];
  }
  agregar({ cen: [cx + (dxB + dxT) / 2, (Y_AIS0 + Y_AIS1) / 2, cz], caras }, [40, 42, 48], (c, f) => {
    // anillos de las capas insinuados en la cubierta
    c.strokeStyle = "rgba(255,255,255,0.06)"; c.lineWidth = 2;
    for (let k = 1; k < 7; k++) { linea3(c, [bil(f.pts, 0, k / 7), bil(f.pts, 1, k / 7)]); c.stroke(); }
  });
  if (cortado) {
    const sec = [[cx - R + dxB, Y_AIS0, cz], [cx + R + dxB, Y_AIS0, cz], [cx + R + dxT, Y_AIS1, cz], [cx - R + dxT, Y_AIS1, cz]];
    LISTA.push({ z: aVista(centro(sec))[2] - 1, pts: sec, col: COL.caucho, nom: "seccion", deco: seccionAislador, alfa: 1 });
  }
}
function pernos(c, f) {
  if (f.nom !== "frente" && f.nom !== "corte") return;
  for (const u of [0.07, 0.93]) { const [x, y] = proy(bil(f.pts, u, 0.5)); c.fillStyle = "#3a3f47"; c.beginPath(); c.arc(x, y, Math.max(2, 9 * 2600 / aVista(bil(f.pts, u, 0.5))[2] / 4), 0, 7); c.fill(); }
}
const SECCIONES = [];
function edificios(c, t, corte) {
  const g = suelo(t), s = vaiven(t), gB = 0.12 * suelo(t - 0.15), sB = 0.08 * s;
  const grieta = clamp((t - 1.9) / 0.9, 0, 1);
  // A: edificio común, apoyado directo en el suelo: se dobla y se agrieta
  const xA = (k) => g + s * Math.pow(k / NF, 1.2);
  for (let k = 0; k < NF; k++) agregar(prisma(XA - ANCHO, XA + ANCHO, k * ALTP, (k + 1) * ALTP, -ANCHO, ANCHO, xA(k), xA(k + 1)), [236, 214, 186],
    k < 5 ? (c, f) => { ventanas("#41536e")(c, f); grietas(grieta, 30 + k)(c, f); } : ventanas("#41536e"));
  // B: nivel de aislación bajo cada columna
  const cortar = corte > 0.5;
  for (const [cx, cz, delantera] of COLS) {
    const cut = cortar && delantera;
    cajaCorte(cx - 52, cx + 52, Y_PISO, Y_PED, cz - 52, cz + 52, g, g, cut, cz, COL.concreto, null, null);                       // pedestal
    cajaCorte(cx - R - 12, cx + R + 12, Y_PED, Y_AIS0, cz - R - 12, cz + R + 12, g, g, cut, cz, [150, 158, 168], pernos, pernos); // placa inferior
    aislador(cx, cz, g, gB, cut);
    cajaCorte(cx - R - 12, cx + R + 12, Y_AIS1, Y_AIS1 + PL, cz - R - 12, cz + R + 12, gB, gB, cut, cz, [150, 158, 168], pernos, pernos); // placa superior
  }
  const y0 = Y_AIS1 + PL;
  agregar(prisma(XB - ANCHO - 12, XB + ANCHO + 12, y0, y0 + LOSA, -ANCHO - 12, ANCHO + 12, gB, gB), [205, 208, 212]);               // losa de aislación
  const xB = (k) => gB + sB * (k / NF);
  for (let k = 0; k < NF; k++) agregar(prisma(XB - ANCHO, XB + ANCHO, y0 + LOSA + k * ALTP, y0 + LOSA + (k + 1) * ALTP, -ANCHO, ANCHO, xB(k), xB(k + 1)), [212, 226, 240], ventanas("#5fa8e0"));
  return { g, gB, topA: [XA + xA(NF), NF * ALTP + 80, 0], topB: [XB + xB(NF), y0 + LOSA + NF * ALTP + 80, 0] };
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
  if (t > 2.0) for (let i = 0; i < 10; i++) {
    const t0 = 2.0 + r() * 2, q = t - t0; if (q < 0 || q > 1.2) continue;
    const p = [XA + (r() - 0.5) * 300, Math.max(0, 300 + r() * 300 - 500 * q * q), -ANCHO - 5];
    const [x, y] = proy(p); c.fillStyle = "#8b7a66"; c.save(); c.translate(x, y); c.rotate(q * 8); c.fillRect(-9, -7, 18, 14); c.restore();
  }
}
// rótulo técnico con línea guía hasta un punto 3D
function rotulo(c, txt, lx, ly, p3, t, t0, lado) {
  if (t < t0) return;
  const [px, py] = proy(p3), q = salida((t - t0) / 0.3);
  const ex = lerp(lx, px, q), ey = lerp(ly, py, q);
  c.strokeStyle = "#ffffff"; c.lineWidth = 5; c.beginPath(); c.moveTo(lx, ly); c.lineTo(ex, ey); c.stroke();
  c.fillStyle = C.ama; c.beginPath(); c.arc(ex, ey, 11 * q, 0, 7); c.fill(); c.strokeStyle = "#16203a"; c.lineWidth = 3; c.stroke();
  etiqueta(c, txt, lx + lado * 10, ly + 18, t, t0, "#ffffff", "#16203a", 46, 0);
}

function escena1(c, t) {
  const corte = suave((t - 2.4) / 0.6), pz = suave((t - 2.5) / 0.8), pa = salida((t - 5.5) / 0.9);
  const iso = [XB, (Y_AIS0 + Y_AIS1) / 2 + 4, -112];
  const g = suelo(t), gB = 0.12 * suelo(t - 0.15);
  CAM3 = {
    yaw: lerp(lerp(-0.55 + 0.1 * salida(t / 2.4), -0.12, pz), -0.4, pa),
    pitch: lerp(lerp(0.12, 0.16, salida(t / 2.4)), 0.07, pz) + 0.1 * pa,
    dist: lerp(lerp(lerp(3000, 2350, salida(t / 2.4)), 780, pz), 1900, pa),
    tx: lerp(lerp(0, iso[0] + (g + gB) / 2, pz), XB - 80, pa), ty: lerp(lerp(380, iso[1], pz), 300, pa), tz: lerp(lerp(0, iso[2], pz), 0, pa),
  };
  const sac = env(t) * (1 - pz * 0.85) * 14 * Math.sin(t * 47);
  c.save(); c.translate(sac, sac * 0.4);
  fondo(c, t, sac);
  terreno(c, g, corte);
  const info = edificios(c, t, corte); dibujarLista(c); polvo(c, t);
  c.restore();
  vineta(c, 0.4);
  if (t > 1.8 && t < 2.5) {
    const [ax, ay] = proy(info.topA), [bx, by] = proy(info.topB);
    emoji(c, "❌", ax, ay - 40, 120, resorte(t - 1.8, 8, 15)); emoji(c, "✔", bx, by - 40, 120, resorte(t - 2.0, 8, 15));
  }
  if (t < 2.5) titulo(c, ["¿EDIFICIOS", "QUE FLOTAN? 🤔"], 300, 0.25, t, 128);
  else titulo(c, ["AISLADOR", "SÍSMICO 🇨🇱"], 300, 2.55, t, 128);
  if (t > 0.9 && t < 2.45) etiqueta(c, "🌎 ¡TERREMOTO!", 540, 1640, t, 0.9, "#ffffff", C.rojo, 66);
  // rótulos técnicos sobre el aislador cortado
  if (t > 3.1 && t < 5.6) {
    const sec = (u, v) => { const a = [iso[0] - R + g, Y_AIS0, iso[2]], b = [iso[0] + R + g, Y_AIS0, iso[2]], cc = [iso[0] + R + gB, Y_AIS1, iso[2]], d = [iso[0] - R + gB, Y_AIS1, iso[2]]; return bil([a, b, cc, d], u, v); };
    const placa = [iso[0] + gB, Y_AIS1 + PL / 2, iso[2] - R - 12];
    rotulo(c, "🔩 PLACA DE ANCLAJE", 300, 640, placa, t, 3.15, -1);
    rotulo(c, "⚫ CAUCHO", 220, 1290, sec(0.22, 0.18), t, 3.5, -1);
    rotulo(c, "LÁMINAS DE ACERO", 760, 760, sec(0.78, 0.56), t, 3.85, 1);
    rotulo(c, "🔘 NÚCLEO DE PLOMO", 800, 1300, sec(0.5, 0.35), t, 4.2, 1);
    if (t > 4.6) etiqueta(c, "↔️ SE DEFORMA DE LADO", 540, 1640, t, 4.6, "#ffffff", "#1f6fb8", 60);
  }
  if (t > 5.6) etiqueta(c, "✔ EL EDIFICIO CASI NO SE MUEVE", 540, 1640, t, 5.6, "#ffffff", C.verde, 58);
  destello(c, 1 - t / 0.4, "0,0,0");
  if (t > 2.4) destello(c, 0.6 - (t - 2.4) / 0.2);
  destello(c, (t - (DUR[0] - 0.3)) / 0.3, "0,0,0");
}
const ESC = [escena1];
function eventos() {
  EVENTOS = [];
  const pops = (t0, l) => { let k = 0; for (const x of l) for (const s of seg.segment(x)) { if (s.segment.trim()) ev(t0 + k * 0.035, "pop"); k++; } };
  pops(0.25, ["¿EDIFICIOS", "QUE FLOTAN? 🤔"]);
  ev(0.8, "golpe"); for (const x of [0.85, 1.6, 2.4, 3.2, 4.0, 4.8]) ev(x, "rodar"); ev(0.9, "check");
  ev(1.8, "error"); ev(1.85, "crack"); ev(2.0, "ding");
  ev(2.4, "corte"); ev(2.45, "whoosh"); pops(2.55, ["AISLADOR", "SÍSMICO 🇨🇱"]);
  for (const x of [3.15, 3.5, 3.85, 4.2]) ev(x, "tic"); ev(4.6, "check"); ev(5.6, "brillo"); ev(5.6, "check");
  return EVENTOS;
}
