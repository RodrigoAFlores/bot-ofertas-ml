// PRUEBA de 5 s — "La presa Hoover y sus 125 años" (estilo 3D: presa armada por bloques, corte y tubos de agua helada).
// Usa el motor del reel "¿Sabías que…?" y agrega un pequeño proyector 3D propio (cámara orbital con perspectiva).

Object.assign(C, {
  roca: [178, 96, 62], rocaO: [122, 62, 42], concreto: [222, 208, 184], caliente: [255, 112, 36], frio: [150, 200, 240],
  agua: "#2f6fa8", rio: "#3e7f86", tubo: "#2ea8ff", verde: "#1fae5b",
});
const EMOJIS = "🔥❄️🧱🔍✔🌡️";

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
function posCam() {
  const { yaw, pitch, dist, tx, ty, tz } = CAM3;
  const y1 = dist * Math.sin(pitch), z1 = -dist * Math.cos(pitch);
  return [tx + z1 * Math.sin(yaw), ty + y1, tz + z1 * Math.cos(yaw)];
}
// recorta el polígono (en coords de vista) contra el plano cercano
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
function linea3(c, pts) { // polilínea 3D (sin recorte fino: se omiten tramos detrás de la cámara)
  c.beginPath(); let abierto = false;
  for (const p of pts) { const v = aVista(p); if (v[2] < 60) { abierto = false; continue; } const [x, y] = aPantalla(v); abierto ? c.lineTo(x, y) : c.moveTo(x, y); abierto = true; }
}
const rgb = (a) => `rgb(${a.map((v) => Math.round(clamp(v, 0, 255))).join(",")})`;
const mezcla = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norma = (a) => { const n = Math.hypot(...a) || 1; return a.map((v) => v / n); };

// ---------- geometría de la presa (arco que se curva hacia el embalse) ----------
const RAD = 700, ANG = 0.55, ALTO = 520, NCOL = 10, NLIFT = 7, BASE = 210, CORONA = 34;
const grosor = (y) => lerp(BASE, CORONA, y / ALTO);
const angCol = (i) => [lerp(-ANG, ANG, i / NCOL), lerp(-ANG, ANG, (i + 1) / NCOL)];
// punto de la presa: ángulo a, altura y, u (0 = cara del embalse, 1 = cara de aguas abajo)
const ptPresa = (a, y, u) => { const r = RAD - u * grosor(y); return [r * Math.sin(a), y, -RAD + r * Math.cos(a)]; };
const ALTO_LIFT = ALTO / NLIFT;

function bloqueCaras(i, j, desp) {
  const [a0, a1] = angCol(i), y0 = j * ALTO_LIFT, y1 = (j + 1) * ALTO_LIFT;
  const v = (ia, iy, ir) => { const p = ptPresa(ia ? a1 : a0, iy ? y1 : y0, ir); return [p[0] + desp[0], p[1] + desp[1], p[2] + desp[2]]; };
  const centro = ptPresa((a0 + a1) / 2, (y0 + y1) / 2, 0.5);
  return {
    centro,
    caras: {
      abajo: [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)],
      arriba: [v(0, 1, 0), v(1, 1, 0), v(1, 1, 1), v(0, 1, 1)],
      embalse: [v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0)],
      lado0: [v(0, 0, 0), v(0, 0, 1), v(0, 1, 1), v(0, 1, 0)],
      lado1: [v(1, 0, 0), v(1, 0, 1), v(1, 1, 1), v(1, 1, 0)],
    },
  };
}
// momento en que se vacía cada bloque (columnas a distinto ritmo, como en la foto)
const tVaciado = (i, j) => 0.12 + j * 0.16 + ((i * 37) % 5) * 0.045 + (i % 2) * 0.07;
const CORTE = 2.0, QUITADAS = [4, 5];
function calor(i, j, t) {
  if (t < tVaciado(i, j)) return 1;
  const retraso = Math.abs(i - 4.5) * 0.09 + (NLIFT - j) * 0.03;
  return 1 - suave((t - 2.65 - retraso) / 1.15);
}

// ---------- fondo: cielo, mesetas, cañón, agua ----------
function cielo(c) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#5aa6e8"); g.addColorStop(0.45, "#a9d4f5"); g.addColorStop(0.7, "#f7e2c4"); g.addColorStop(1, "#e9b48a");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const rg = c.createRadialGradient(830, 330, 10, 830, 330, 420);
  rg.addColorStop(0, "rgba(255,250,225,0.95)"); rg.addColorStop(0.18, "rgba(255,240,200,0.45)"); rg.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = rg; c.fillRect(0, 0, W, H);
  // mesetas lejanas (se mueven con el giro de la cámara)
  const off = -CAM3.yaw * 700;
  for (const [col, base, sem] of [["#d9a283", 640, 3], ["#c98b6b", 700, 8]]) {
    const r = rnd(sem); c.fillStyle = col; c.beginPath(); c.moveTo(-400, H);
    for (let x = -400; x < W + 500; x += 180) { const h = 60 + r() * 140; c.lineTo(x + off, base - h); c.lineTo(x + 120 + off, base - h); }
    c.lineTo(W + 500, H); c.fill();
  }
}
function canon(c) {
  // embalse (detrás de la presa) y río (delante)
  poli3(c, [[-2400, ALTO - 45, -40], [2400, ALTO - 45, -40], [2400, ALTO - 45, 3800], [-2400, ALTO - 45, 3800]], "#2c6aa3");
  poli3(c, [[-520, 0, -2600], [520, 0, -2600], [520, 0, 300], [-520, 0, 300]], C.rio);
  for (const s of [-1, 1]) {
    // cara interior del cañón con estratos
    const xi = (y) => s * (360 + y * 0.55);
    const caras = [];
    for (let k = 0; k < 6; k++) {
      const ya = k * 140, yb = (k + 1) * 140, tono = 0.78 + 0.22 * ((k * 3) % 4) / 3;
      const luz = s < 0 ? 1.0 : 0.72;
      caras.push([[[xi(ya), ya, -2600], [xi(ya), ya, 3800], [xi(yb), yb, 3800], [xi(yb), yb, -2600]], rgb(C.roca.map((v) => v * tono * luz))]);
    }
    caras.forEach(([p, col]) => poli3(c, p, col));
    // borde superior (meseta)
    const yt = 840, xt = xi(yt);
    poli3(c, [[xt, yt, -2600], [xt, yt, 3800], [s * 3400, yt, 3800], [s * 3400, yt, -2600]], rgb(mezcla(C.roca, [240, 190, 150], 0.35)));
    // grietas verticales
    const r = rnd(s < 0 ? 12 : 21); c.strokeStyle = "rgba(70,30,20,0.35)"; c.lineCap = "round";
    for (let i = 0; i < 18; i++) {
      const z = -2400 + r() * 6000, y0 = r() * 400, y1 = y0 + 200 + r() * 300;
      c.lineWidth = 3; linea3(c, [[xi(y0), y0, z], [xi((y0 + y1) / 2), (y0 + y1) / 2, z + (r() - 0.5) * 120], [xi(y1), y1, z + (r() - 0.5) * 60]]); c.stroke();
    }
  }
}

// ondas del río y central eléctrica al pie de la presa
function rio(c, t) {
  const r = rnd(31); c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineCap = "round";
  for (let i = 0; i < 40; i++) {
    const x = (r() - 0.5) * 820, z = -2500 + ((r() * 2400 + t * 160) % 2400), w = 40 + r() * 70;
    c.lineWidth = 4; linea3(c, [[x, 1, z], [x + w, 1, z]]); c.stroke();
  }
}
function caja(c, x0, x1, y0, y1, z0, z1, base) {
  const cam = posCam(), v = (a, b, d) => [a ? x1 : x0, b ? y1 : y0, d ? z1 : z0];
  const cs = [[[v(0,0,0),v(1,0,0),v(1,1,0),v(0,1,0)],[0,0,-1]],[[v(0,1,0),v(1,1,0),v(1,1,1),v(0,1,1)],[0,1,0]],
    [[v(0,0,0),v(0,0,1),v(0,1,1),v(0,1,0)],[-1,0,0]],[[v(1,0,0),v(1,0,1),v(1,1,1),v(1,1,0)],[1,0,0]]];
  for (const [pts, n] of cs) {
    const fc = pts.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4, a[2] + q[2] / 4], [0, 0, 0]);
    if (punto(n, sub3(cam, fc)) <= 0) continue;
    poli3(c, pts, rgb(base.map((k) => k * (0.6 + 0.45 * Math.max(0, punto(n, LUZ))))), "rgba(80,60,40,0.5)", 2);
    if (n[2] === -1) for (let k = 0; k < 6; k++) { // ventanales
      const xa = lerp(x0, x1, (k + 0.25) / 6), xb = lerp(x0, x1, (k + 0.75) / 6);
      poli3(c, [[xa, y0 + 25, z0 - 1], [xb, y0 + 25, z0 - 1], [xb, y1 - 20, z0 - 1], [xa, y1 - 20, z0 - 1]], "#3b4f6b");
    }
  }
}
function central(c, k = 1) {
  if (k <= 0.02) return;
  caja(c, -330, -40, 0, 95 * k, -360, -250, [236, 226, 206]);
  caja(c, 40, 330, 0, 95 * k, -360, -250, [236, 226, 206]);
}

// ---------- presa ----------
function presa(c, t) {
  const cam = posCam(), caras = [];
  for (let i = 0; i < NCOL; i++) for (let j = 0; j < NLIFT; j++) {
    const tb = tVaciado(i, j); let p = (t - tb) / 0.3; if (i === 4 && j === 0) { if (t < 0) continue; p = 1; } if (p <= 0) continue;
    let desp = [0, (1 - rebote(p)) * 140, 0], alfa = clamp(p * 3, 0, 1);
    if (QUITADAS.includes(i) && t > CORTE) { // ABERTURA: el bloque sale hacia la cámara y desaparece
      const q = (t - CORTE - j * 0.025) / 0.55;
      desp = [(i === 4 ? -1 : 1) * 160 * entrada(q), 90 * salida(q) - 260 * entrada(q), -520 * entrada(q)];
      alfa *= 1 - clamp((q - 0.45) / 0.55, 0, 1); if (alfa <= 0) continue;
    }
    const b = bloqueCaras(i, j, desp), h = calor(i, j, t);
    for (const [nom, pts] of Object.entries(b.caras)) {
      const fc = pts.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4, a[2] + q[2] / 4], [0, 0, 0]);
      let n = norma(cruz(sub3(pts[1], pts[0]), sub3(pts[3], pts[0])));
      if (punto(n, sub3(fc, b.centro)) < 0) n = n.map((v) => -v);
      if (punto(n, sub3(cam, fc)) <= 0) continue;
      const luz = 0.55 + 0.5 * Math.max(0, punto(n, LUZ));
      let base = mezcla(C.concreto, C.caliente, h * 0.85);
      base = mezcla(base, C.frio, (1 - h) * suave((t - 3.2) / 0.6) * 0.35);
      const col = base.map((v, k) => v * lerp(luz, 1.05, h * 0.35) + (k === 0 ? h * 30 : 0));
      caras.push({ z: aVista(fc)[2], pts, col: rgb(col), alfa, corte: (nom === "lado1" && i === 3) || (nom === "lado0" && i === 6), j, h });
    }
  }
  caras.sort((a, b) => b.z - a.z);
  for (const f of caras) {
    c.globalAlpha = f.alfa;
    poli3(c, f.pts, f.col, "rgba(90,60,40,0.55)", 2.2);
    if (f.corte && t > CORTE + 0.2) seccionTubos(c, f.pts, t);
    c.globalAlpha = 1;
  }
}
// en la cara cortada se ven los tubos (circulitos) por dentro del concreto
function seccionTubos(c, pts, t, k = 1) {
  const a = clamp((t - CORTE - 0.2) / 0.3, 0, 1);
  const bil = (u, v) => { const p = (k) => lerp(lerp(pts[0][k], pts[1][k], u), lerp(pts[3][k], pts[2][k], u), v); return [p(0), p(1), p(2)]; };
  for (const u of [0.25, 0.5, 0.75]) for (const v of [0.3, 0.75]) {
    const vv = aVista(bil(u, v)); if (vv[2] < 60) continue;
    const [x, y] = aPantalla(vv), r = Math.max(3, 4200 / vv[2]) * a * k;
    c.fillStyle = "#123a5c"; c.beginPath(); c.arc(x, y, r * 1.25, 0, 7); c.fill();
    c.fillStyle = C.tubo; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,0.8)"; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, 7); c.fill();
  }
}
// tubos de agua helada que cruzan el hueco y (rayos X) toda la presa
function tubos(c, t) {
  if (t < CORTE + 0.25) return;
  const a = clamp((t - CORTE - 0.25) / 0.4, 0, 1), rayos = clamp((t - 3.05) / 0.5, 0, 1);
  const [, aI] = angCol(3), [aD] = angCol(6);
  c.lineCap = "round"; c.lineJoin = "round";
  for (let j = 0; j < NLIFT; j++) for (const v of [0.3, 0.75]) {
    const y = (j + v) * ALTO_LIFT;
    for (const u of [0.25, 0.5, 0.75]) {
      // tramo dentro del hueco (sólido)
      const trayecto = (desde, hasta, n = 10) => Array.from({ length: n + 1 }, (_, k) => ptPresa(lerp(desde, hasta, k / n), y, u));
      const tramo = trayecto(aI, lerp(aI, aD, a));
      const zz = aVista(tramo[0])[2], g = clamp(18000 / zz, 3, 22);
      c.globalAlpha = 1;
      c.strokeStyle = "#123a5c"; c.lineWidth = g * 1.35; linea3(c, tramo); c.stroke();
      c.strokeStyle = C.tubo; c.lineWidth = g; linea3(c, tramo); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = g * 0.35; c.setLineDash([g * 1.2, g * 2.2]); c.lineDashOffset = -t * 260; linea3(c, tramo); c.stroke(); c.setLineDash([]);
      // rayos X: los mismos tubos recorren toda la presa (más tenues)
      if (rayos > 0 && u === 0.75) {
        c.globalAlpha = rayos * 0.55; c.strokeStyle = "#8fe0ff"; c.lineWidth = g * 0.5; c.setLineDash([g, g * 1.5]); c.lineDashOffset = -t * 200;
        linea3(c, trayecto(-ANG, aI, 24)); c.stroke(); linea3(c, trayecto(aD, ANG, 24)); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
      }
    }
  }
}
// vapor del concreto caliente
function vapor(c, t) {
  const r = rnd(77);
  for (let i = 0; i < NCOL; i++) {
    if (QUITADAS.includes(i) && t > CORTE) continue;
    let alto = -1; for (let j = 0; j < NLIFT; j++) if (t > tVaciado(i, j) + 0.2) alto = j;
    if (alto < 0) continue;
    const h = calor(i, alto, t); if (h < 0.05) continue;
    const [a0, a1] = angCol(i), base = aVista(ptPresa((a0 + a1) / 2, (alto + 1) * ALTO_LIFT, 0.55)); if (base[2] < 60) continue;
    const [x, y] = aPantalla(base), esc = 2200 / base[2];
    for (let k = 0; k < 4; k++) {
      const fase = (t * 0.9 + r() + k * 0.25) % 1;
      c.fillStyle = `rgba(255,255,255,${0.42 * h * Math.sin(fase * Math.PI)})`;
      c.beginPath(); c.arc(x + Math.sin(fase * 6 + i) * 18 * esc, y - fase * 170 * esc, (14 + fase * 34) * esc, 0, 7); c.fill();
    }
  }
}
// termómetro que baja de 🔥 a ❄️
function termometro(c, t) {
  const ap = salida((t - 0.6) / 0.4); if (ap <= 0) return;
  const hMed = clamp(1 - suave((t - 2.7) / 1.4), 0, 1), x = W - 110, y0 = 1180, y1 = 760;
  c.save(); c.translate(lerp(160, 0, ap), 0);
  c.fillStyle = "rgba(22,32,58,0.82)"; redondo(c, x - 40, y1 - 60, 80, y0 - y1 + 150, 40); c.fill();
  c.fillStyle = "#e8eef7"; redondo(c, x - 16, y1 - 30, 32, y0 - y1 + 40, 16); c.fill();
  const col = rgb(mezcla([60, 170, 255], [255, 70, 40], hMed)), nivel = lerp(y0 - 30, y1 - 20, 0.15 + 0.85 * hMed);
  c.fillStyle = col; redondo(c, x - 10, nivel, 20, y0 - nivel + 10, 10); c.fill();
  c.beginPath(); c.arc(x, y0 + 30, 30, 0, 7); c.fill();
  emoji(c, hMed > 0.5 ? "🔥" : "❄️", x, y1 - 110, 70, 1 + 0.1 * Math.sin(t * 8));
  c.restore();
}

// ---------- escena única de prueba ----------
// ---------- bloque de ejemplo que gira y luego se coloca ----------
const DESF = 2.6; // segundos de la intro del bloque antes de construir la presa
function bloqueSuelto(c, t, pos, rotY, rotX, esc) {
  const b = bloqueCaras(4, 0, [0, 0, 0]);
  const todos = Object.values(b.caras).flat(), c0 = todos.reduce((a, q) => [a[0] + q[0] / todos.length, a[1] + q[1] / todos.length, a[2] + q[2] / todos.length], [0, 0, 0]);
  const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx2 = Math.sin(rotX);
  const tf = (q) => { let [x, y, z] = sub3(q, c0).map((v) => v * esc); [x, z] = [x * cy - z * sy, x * sy + z * cy]; [y, z] = [y * cx - z * sx2, y * sx2 + z * cx]; return [pos[0] + x, pos[1] + y, pos[2] + z]; };
  const cam = posCam(), caras = [];
  for (const [nom, pts0] of Object.entries(b.caras)) {
    const pts = pts0.map(tf), fc = pts.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4, a[2] + q[2] / 4], [0, 0, 0]);
    let n = norma(cruz(sub3(pts[1], pts[0]), sub3(pts[3], pts[0])));
    if (punto(n, sub3(fc, pos)) < 0) n = n.map((v) => -v);
    if (punto(n, sub3(cam, fc)) <= 0) continue;
    const luz = 0.55 + 0.5 * Math.max(0, punto(n, LUZ));
    const col = mezcla(C.concreto, C.caliente, 0.85).map((v, k) => v * lerp(luz, 1.05, 0.35) + (k === 0 ? 30 : 0));
    caras.push({ z: aVista(fc)[2], pts, col: rgb(col), lado: nom.startsWith("lado") });
  }
  caras.sort((a, b) => b.z - a.z);
  for (const f of caras) { poli3(c, f.pts, f.col, "rgba(90,60,40,0.7)", 3); if (f.lado) seccionTubos(c, f.pts, CORTE + 1, 1.8 * esc); }
  // vapor del bloque caliente
  const [x, y] = aPantalla(aVista([pos[0], pos[1] + 50 * esc, pos[2]])), r = rnd(4);
  for (let k = 0; k < 6; k++) { const fase = (t * 0.8 + r()) % 1; c.fillStyle = `rgba(255,255,255,${0.45 * Math.sin(fase * Math.PI)})`; c.beginPath(); c.arc(x + (r() - 0.5) * 160 + Math.sin(fase * 5 + k) * 20, y - fase * 260, 18 + fase * 40, 0, 7); c.fill(); }
}

function escena1(c, T) {
  const t = T - DESF; // tiempo de la construcción (la intro va antes, con t negativo)
  // posición del bloque: flota girando, vuela y se encaja en su lugar (t = 0)
  const [a0, a1] = angCol(4), ranura = ptPresa((a0 + a1) / 2, ALTO_LIFT / 2, 0.5);
  const flota = [ranura[0], ranura[1] + 300 + Math.sin(T * 2.2) * 14, ranura[2] - 260];
  const pv = clamp((T - 1.95) / 0.65, 0, 1), vuelo = entrada(pv);
  const posB = [lerp(flota[0], ranura[0], vuelo), lerp(flota[1], ranura[1], vuelo) + Math.sin(pv * Math.PI) * 120, lerp(flota[2], ranura[2], vuelo)];
  // cámara: de cerca al bloque → presa completa y grande → acercamiento al corte → leve alejamiento
  const p0 = suave((T - 2.0) / 1.9), p2 = suave((t - CORTE) / 1.6), p3 = salida((t - 3.75) / 1.1);
  const objB = [posB[0] * 0.5, posB[1], posB[2]], objP = [0, 250, -110];
  CAM3 = {
    yaw: lerp(lerp(-0.35 + T * 0.04, -0.3, p0), 0.18, p2) + 0.1 * p3,
    pitch: lerp(lerp(0.4, 0.5, p0), 0.42, p2) + 0.05 * p3,
    dist: lerp(lerp(lerp(1500, 1250, salida(T / 1.9)), 2150, p0), 1350, p2) + 380 * p3,
    tx: lerp(objB[0], objP[0], p0), ty: lerp(lerp(objB[1], objP[1], p0), 265, p2), tz: lerp(lerp(objB[2], objP[2], p0), -40, p2),
  };
  const sac = sacudida(t - CORTE, 26) + sacudida(t, 18);
  c.save(); c.translate(sac, -sac * 0.6);
  cielo(c); canon(c); rio(c, T);
  if (t >= 0) presa(c, t); else bloqueSuelto(c, T, posB, (1 - salida(pv)) * (T * 2.6 + 0.6), (1 - salida(pv)) * 0.35, lerp(1.9, 1, salida(pv)));
  if (t >= 0) central(c, salida(t / 0.7)); if (t >= 0) { tubos(c, t); vapor(c, t); }
  c.restore();
  if (t >= 0) { const fr = ventana(t, 3.0, 4.4, 0.5, 0.6) * 0.18; if (fr > 0) destello(c, fr, "170,220,255"); termometro(c, t); }
  vineta(c, 0.4);
  // textos
  if (t < -0.1) {
    titulo(c, ["UN SOLO", "BLOQUE 🧱"], 290, 0.25, T, 128);
    if (T > 0.8) etiqueta(c, "🔥 CONCRETO CALIENTE", 540, 1640, T, 0.8);
  } else if (t < CORTE) {
    titulo(c, ["125 AÑOS", "ENFRIÁNDOSE 🔥"], 290, 0.25, t, 128);
    if (t > 0.6) etiqueta(c, "🧱 HECHA EN BLOQUES", 540, 1640, t, 0.6);
  } else titulo(c, ["900 KM", "DE TUBOS ❄️"], 290, CORTE + 0.12, t, 128, ["#ffffff", "#8fe0ff"]);
  if (t > 2.35 && t < 3.0) etiqueta(c, "🔍 POR DENTRO", 540, 1640, t, 2.35);
  if (t > 3.0 && t < 4.05) etiqueta(c, "❄️ AGUA HELADA", 540, 1640, t, 3.0, "#ffffff", "#1f6fb8");
  if (t > 4.05) {
    etiqueta(c, "✔ LISTO EN 1935", 540, 1640, t, 4.05, "#ffffff", C.verde, 66);
    const r = rnd(5); for (let i = 0; i < 8; i++) { const q = clamp((t - 4.05) / 0.7, 0, 1); estrellita(c, 540 + (r() - 0.5) * 620 * salida(q), 1620 + (r() - 0.5) * 220 * salida(q), 26 * (1 - q), q * 4); }
  }
  destello(c, 1 - T / 0.45, "0,0,0");
  if (t >= 0) destello(c, 0.6 - t / 0.25);
  if (t >= CORTE) destello(c, 1 - (t - CORTE) / 0.18);
  destello(c, (T - (DUR[0] - 0.3)) / 0.3, "0,0,0");
}
const ESC = [escena1];

function eventos() {
  EVENTOS = [];
  const D = DESF;
  const pops = (t0, lineas) => { let k = 0; for (const l of lineas) for (const g of seg.segment(l)) if (g.segment.trim()) ev(t0 + k++ * 0.035, "pop"); else k++; };
  ev(0.05, "whoosh"); pops(0.25, ["UN SOLO", "BLOQUE 🧱"]); ev(0.8, "check");
  ev(1.95, "swish"); ev(D - 0.02, "golpe"); ev(D, "toc");
  pops(D + 0.25, ["125 AÑOS", "ENFRIÁNDOSE 🔥"]);
  for (let j = 0; j < NLIFT; j++) ev(D + 0.3 + j * 0.16, "toc");
  ev(D + 0.6, "check");
  ev(D + CORTE - 0.05, "crack"); ev(D + CORTE, "flash"); ev(D + CORTE + 0.05, "golpe"); ev(D + CORTE + 0.15, "whoosh");
  pops(D + CORTE + 0.12, ["900 KM", "DE TUBOS ❄️"]);
  ev(D + 2.35, "check"); ev(D + 3.0, "brillo"); ev(D + 3.0, "check");
  ev(D + 4.05, "ding"); ev(D + 4.1, "brillo");
  return EVENTOS;
}
