// ESCENAS del reel "La presa Hoover y sus 125 años" — estilo 3D: presa armada por bloques, corte, tubos de agua helada.
// Usa el motor del reel "¿Sabías que…?" y agrega un proyector 3D propio (cámara orbital con perspectiva).

Object.assign(C, {
  roca: [178, 96, 62], concreto: [222, 208, 184], caliente: [255, 112, 36], frio: [150, 200, 240],
  rio: [62, 127, 134], embalse: [44, 106, 163], tubo: "#2ea8ff", verde: "#1fae5b", cemento: "#eef0f3",
});
const EMOJIS = "🩻➜🇺🇸🤔🔥🌡️❌🧱↔️↕️❄️🔍✔😳🪣📅👇💬🔔👆⏩";
const RAFAGAS = [1];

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
const centro4 = (pts) => pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length, a[2] + q[2] / pts.length], [0, 0, 0]);

// ---------- geometría de la presa (arco que se curva hacia el embalse) ----------
const RAD = 700, ANG = 0.55, ALTO = 520, NCOL = 10, NLIFT = 7, BASE = 210, CORONA = 34;
const grosor = (y) => lerp(BASE, CORONA, y / ALTO);
const angCol = (i) => [lerp(-ANG, ANG, i / NCOL), lerp(-ANG, ANG, (i + 1) / NCOL)];
const ptPresa = (a, y, u) => { const r = RAD - u * grosor(y); return [r * Math.sin(a), y, -RAD + r * Math.cos(a)]; };
const ALTO_LIFT = ALTO / NLIFT;
function bloqueCaras(i, j, desp) {
  const [a0, a1] = angCol(i), y0 = j * ALTO_LIFT, y1 = (j + 1) * ALTO_LIFT;
  const v = (ia, iy, ir) => { const p = ptPresa(ia ? a1 : a0, iy ? y1 : y0, ir); return [p[0] + desp[0], p[1] + desp[1], p[2] + desp[2]]; };
  const cen = ptPresa((a0 + a1) / 2, (y0 + y1) / 2, 0.5);
  return {
    centro: [cen[0] + desp[0], cen[1] + desp[1], cen[2] + desp[2]],
    caras: {
      abajo: [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)],
      arriba: [v(0, 1, 0), v(1, 1, 0), v(1, 1, 1), v(0, 1, 1)],
      embalse: [v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0)],
      lado0: [v(0, 0, 0), v(0, 0, 1), v(0, 1, 1), v(0, 1, 0)],
      lado1: [v(1, 0, 0), v(1, 0, 1), v(1, 1, 1), v(1, 1, 0)],
    },
  };
}
const jit = (i, j) => (((i * 37 + j * 11) % 7) / 7);

// ---------- estado que cada escena ajusta antes de dibujar ----------
let E;
function estadoBase() {
  return {
    t: 0, bloque: () => ({ p: 1, desp: [0, 0, 0], alfa: 1 }), calor: () => 0, frio: 0, monolito: 0, grietas: 0,
    corte: 0, hueco: 0, rayos: 0, relleno: 0, tono: 0, vapor: 0, flujo: 1, grueso: 1, xray: 0,
  };
}

// ---------- fondo: cielo, mesetas, cañón, agua (tono 0 = día, 1 = atardecer) ----------
const mixHex = (a, b, p) => { const f = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)); return rgb(mezcla(f(a), f(b), p)); };
function cielo(c) {
  const T = E.tono, g = c.createLinearGradient(0, 0, 0, H);
  const d = ["#5aa6e8", "#a9d4f5", "#f7e2c4", "#e9b48a"], a = ["#3b2a6b", "#b4497a", "#f58a5c", "#ffc27a"];
  [0, 0.45, 0.7, 1].forEach((s, i) => g.addColorStop(s, mixHex(d[i], a[i], T)));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const sx = 830, sy = lerp(330, 560, T);
  const rg = c.createRadialGradient(sx, sy, 10, sx, sy, 460);
  rg.addColorStop(0, T > 0.5 ? "rgba(255,225,170,0.95)" : "rgba(255,250,225,0.95)"); rg.addColorStop(0.18, T > 0.5 ? "rgba(255,170,120,0.5)" : "rgba(255,240,200,0.45)"); rg.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = rg; c.fillRect(0, 0, W, H);
  const off = -CAM3.yaw * 700;
  for (const [col, colA, base, sem] of [["#d9a283", "#9a5f86", 640, 3], ["#c98b6b", "#7b4a78", 700, 8]]) {
    const r = rnd(sem); c.fillStyle = mixHex(col, colA, T); c.beginPath(); c.moveTo(-400, H);
    for (let x = -400; x < W + 500; x += 180) { const h = 60 + r() * 140; c.lineTo(x + off, base - h); c.lineTo(x + 120 + off, base - h); }
    c.lineTo(W + 500, H); c.fill();
  }
}
const tinte = (col) => mezcla(col, [120, 70, 120], E.tono * 0.45);
function canon(c, t) {
  poli3(c, [[-2400, ALTO - 45, -40], [2400, ALTO - 45, -40], [2400, ALTO - 45, 3800], [-2400, ALTO - 45, 3800]], rgb(mezcla(C.embalse, [200, 110, 130], E.tono * 0.5)));
  // brillos del embalse
  const r0 = rnd(44); c.strokeStyle = E.tono > 0.5 ? "rgba(255,200,150,0.5)" : "rgba(255,255,255,0.4)"; c.lineCap = "round";
  for (let i = 0; i < 30; i++) { const x = (r0() - 0.5) * 2600, z = 150 + r0() * 3000, w = 50 + r0() * 90; c.lineWidth = 4; linea3(c, [[x + Math.sin(t + i) * 20, ALTO - 44, z], [x + w, ALTO - 44, z]]); c.stroke(); }
  poli3(c, [[-520, 0, -2600], [520, 0, -2600], [520, 0, 300], [-520, 0, 300]], rgb(tinte(C.rio)));
  for (const s of [-1, 1]) {
    const xi = (y) => s * (360 + y * 0.55);
    for (let k = 0; k < 6; k++) {
      const ya = k * 140, yb = (k + 1) * 140, tono = 0.78 + 0.22 * ((k * 3) % 4) / 3, luz = s < 0 ? 1.0 : 0.72;
      poli3(c, [[xi(ya), ya, -2600], [xi(ya), ya, 3800], [xi(yb), yb, 3800], [xi(yb), yb, -2600]], rgb(tinte(C.roca.map((v) => v * tono * luz))));
    }
    const yt = 840, xt = xi(yt);
    poli3(c, [[xt, yt, -2600], [xt, yt, 3800], [s * 3400, yt, 3800], [s * 3400, yt, -2600]], rgb(tinte(mezcla(C.roca, [240, 190, 150], 0.35))));
    const r = rnd(s < 0 ? 12 : 21); c.strokeStyle = "rgba(70,30,20,0.35)"; c.lineCap = "round";
    for (let i = 0; i < 18; i++) {
      const z = -2400 + r() * 6000, y0 = r() * 400, y1 = y0 + 200 + r() * 300;
      c.lineWidth = 3; linea3(c, [[xi(y0), y0, z], [xi((y0 + y1) / 2), (y0 + y1) / 2, z + (r() - 0.5) * 120], [xi(y1), y1, z + (r() - 0.5) * 60]]); c.stroke();
    }
  }
  // ondas del río
  const r = rnd(31); c.strokeStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 820, z = -2500 + ((r() * 2400 + t * 160) % 2400), w = 40 + r() * 70; c.lineWidth = 4; linea3(c, [[x, 1, z], [x + w, 1, z]]); c.stroke(); }
}
function caja(c, x0, x1, y0, y1, z0, z1, base) {
  const cam = posCam(), v = (a, b, d) => [a ? x1 : x0, b ? y1 : y0, d ? z1 : z0];
  const cs = [[[v(0,0,0),v(1,0,0),v(1,1,0),v(0,1,0)],[0,0,-1]],[[v(0,1,0),v(1,1,0),v(1,1,1),v(0,1,1)],[0,1,0]],
    [[v(0,0,0),v(0,0,1),v(0,1,1),v(0,1,0)],[-1,0,0]],[[v(1,0,0),v(1,0,1),v(1,1,1),v(1,1,0)],[1,0,0]]];
  for (const [pts, n] of cs) {
    if (punto(n, sub3(cam, centro4(pts))) <= 0) continue;
    poli3(c, pts, rgb(tinte(base.map((k) => k * (0.6 + 0.45 * Math.max(0, punto(n, LUZ)))))), "rgba(80,60,40,0.5)", 2);
    if (n[2] === -1) for (let k = 0; k < 6; k++) {
      const xa = lerp(x0, x1, (k + 0.25) / 6), xb = lerp(x0, x1, (k + 0.75) / 6);
      poli3(c, [[xa, y0 + 25, z0 - 1], [xb, y0 + 25, z0 - 1], [xb, y1 - 20, z0 - 1], [xa, y1 - 20, z0 - 1]], E.tono > 0.5 ? "#ffcf7a" : "#3b4f6b");
    }
  }
}
function central(c, k = 1) {
  if (k <= 0.02) return;
  caja(c, -330, -40, 0, 95 * k, -360, -250, [236, 226, 206]);
  caja(c, 40, 330, 0, 95 * k, -360, -250, [236, 226, 206]);
}

// ---------- la presa ----------
function presa(c) {
  const t = E.t, cam = posCam(), caras = [];
  for (let i = 0; i < NCOL; i++) for (let j = 0; j < NLIFT; j++) {
    const b0 = E.bloque(i, j); if (!b0 || b0.p <= 0 || b0.alfa <= 0) continue;
    const desp = [b0.desp[0], b0.desp[1] + (1 - rebote(b0.p)) * 140, b0.desp[2]], alfa = b0.alfa * clamp(b0.p * 3, 0, 1);
    const b = bloqueCaras(i, j, desp), h = E.calor(i, j);
    for (const [nom, pts] of Object.entries(b.caras)) {
      const fc = centro4(pts);
      let n = norma(cruz(sub3(pts[1], pts[0]), sub3(pts[3], pts[0])));
      if (punto(n, sub3(fc, b.centro)) < 0) n = n.map((v) => -v);
      if (punto(n, sub3(cam, fc)) <= 0) continue;
      // con monolito, solo se dibujan las caras exteriores (sin juntas interiores)
      if (E.monolito > 0.5 && ((nom === "lado0" && i > 0) || (nom === "lado1" && i < NCOL - 1) || (nom === "arriba" && j < NLIFT - 1))) continue;
      const luz = 0.55 + 0.5 * Math.max(0, punto(n, LUZ));
      let base = mezcla(C.concreto, C.caliente, h * 0.85);
      base = mezcla(base, C.frio, E.frio * 0.35);
      base = mezcla(base, [255, 175, 150], E.tono * 0.3);
      base = mezcla(base, [50, 75, 115], E.xray * 0.55);
      const col = base.map((v, k) => v * lerp(luz, 1.05, h * 0.35) + (k === 0 ? h * 30 : 0));
      const junta = E.monolito > 0 ? `rgba(90,60,40,${0.55 * (1 - E.monolito)})` : "rgba(90,60,40,0.55)";
      caras.push({ z: aVista(fc)[2], pts, col: rgb(col), alfa, junta, corte: (nom === "lado1" && i === 3) || (nom === "lado0" && i === 6) });
    }
  }
  caras.sort((a, b) => b.z - a.z);
  for (const f of caras) {
    c.globalAlpha = f.alfa;
    poli3(c, f.pts, f.col, f.junta, 2.2);
    if (f.corte && E.corte > 0) seccionTubos(c, f.pts, E.corte);
    c.globalAlpha = 1;
  }
}
function seccionTubos(c, pts, a, k = 1, colTubo = C.tubo) {
  const bil = (u, v) => { const p = (q) => lerp(lerp(pts[0][q], pts[1][q], u), lerp(pts[3][q], pts[2][q], u), v); return [p(0), p(1), p(2)]; };
  for (const u of [0.25, 0.5, 0.75]) for (const v of [0.3, 0.75]) {
    const vv = aVista(bil(u, v)); if (vv[2] < 60) continue;
    const [x, y] = aPantalla(vv), r = Math.max(3, 4800 / vv[2]) * a * k;
    c.fillStyle = "#123a5c"; c.beginPath(); c.arc(x, y, r * 1.25, 0, 7); c.fill();
    c.fillStyle = colTubo; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,0.8)"; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, 7); c.fill();
  }
}
// grietas sobre la cara de aguas abajo (monolito que se agrieta)
function grietas(c) {
  if (E.grietas <= 0) return;
  const r = rnd(808);
  c.lineCap = "round"; c.lineJoin = "round";
  for (let g = 0; g < 9; g++) {
    let a = (r() - 0.5) * 2 * ANG * 0.9, y = r() > 0.5 ? ALTO - 2 : 4, dir = y > 10 ? -1 : 1;
    const pts = [ptPresa(a, y, 1.01)], n = 14, lim = Math.floor(n * clamp(E.grietas * 1.4 - r() * 0.4, 0, 1));
    for (let k = 0; k < lim; k++) { a += (r() - 0.5) * 0.09; y += dir * (25 + r() * 22); pts.push(ptPresa(a, clamp(y, 0, ALTO), 1.01)); }
    if (pts.length < 2) continue;
    c.strokeStyle = "rgba(40,10,5,0.9)"; c.lineWidth = 9; linea3(c, pts); c.stroke();
    c.strokeStyle = "rgba(255,230,120,0.9)"; c.lineWidth = 3; linea3(c, pts); c.stroke();
  }
}
// tubos: tramo visible en el hueco + rayos X por toda la presa. relleno (0..1) los vuelve gris cemento de izq. a der.
function tubos(c) {
  if (E.hueco <= 0 && E.rayos <= 0) return;
  const t = E.t, [, aI] = angCol(3), [aD] = angCol(6);
  const colorEn = (a) => (E.relleno > 0 && (a + ANG) / (2 * ANG) < E.relleno * 1.15 - 0.05 ? C.cemento : C.tubo);
  const trayecto = (desde, hasta, y, u, n = 10) => Array.from({ length: n + 1 }, (_, k) => ptPresa(lerp(desde, hasta, k / n), y, u));
  c.lineCap = "round"; c.lineJoin = "round";
  for (let j = 0; j < NLIFT; j++) for (const v of [0.3, 0.75]) {
    const y = (j + v) * ALTO_LIFT;
    if (E.hueco > 0) for (const u of [0.25, 0.5, 0.75]) {
      const tramo = trayecto(aI, lerp(aI, aD, E.hueco), y, u);
      const zz = aVista(tramo[0])[2], g = clamp(19000 / zz, 3, 24);
      c.strokeStyle = "#123a5c"; c.lineWidth = g * 1.35; linea3(c, tramo); c.stroke();
      c.strokeStyle = C.tubo; c.lineWidth = g; linea3(c, tramo); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = g * 0.35; c.setLineDash([g * 1.2, g * 2.2]); c.lineDashOffset = -t * 260; linea3(c, tramo); c.stroke(); c.setLineDash([]);
    }
    if (E.rayos > 0) {
      const u = 0.8, segs = E.hueco > 0 ? [[-ANG, aI], [aD, ANG]] : [[-ANG, ANG]];
      for (const [a0, a1] of segs) {
        // en trozos para poder pintar el relleno de cemento por partes
        const n = 20;
        for (let k = 0; k < n; k++) {
          const aa = lerp(a0, a1, k / n), ab = lerp(a0, a1, (k + 1) / n), col = colorEn((aa + ab) / 2);
          const tr = [ptPresa(aa, y, u), ptPresa((aa + ab) / 2, y, u), ptPresa(ab, y, u)];
          const zz = aVista(tr[0])[2], g = clamp(E.grueso * 15000 / zz, 3, 30);
          c.globalAlpha = E.rayos * 0.95;
          c.strokeStyle = "rgba(10,30,60,0.6)"; c.lineWidth = g * 0.95; linea3(c, tr); c.stroke();
          c.strokeStyle = col === C.tubo ? "#5fd0ff" : C.cemento; c.lineWidth = g * 0.6; linea3(c, tr); c.stroke();
          if (col === C.tubo && E.flujo) { c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = g * 0.25; c.setLineDash([g, g * 1.6]); c.lineDashOffset = -t * 200; linea3(c, tr); c.stroke(); c.setLineDash([]); }
        }
      }
      c.globalAlpha = 1;
    }
  }
}
function vapor(c) {
  if (E.vapor <= 0) return;
  const t = E.t, r = rnd(77);
  for (let i = 0; i < NCOL; i++) {
    let alto = -1; for (let j = 0; j < NLIFT; j++) { const b = E.bloque(i, j); if (b && b.p > 0.7 && b.alfa > 0.5) alto = j; }
    if (alto < 0) continue;
    const h = E.calor(i, alto) * E.vapor; if (h < 0.05) continue;
    const [a0, a1] = angCol(i), base = aVista(ptPresa((a0 + a1) / 2, (alto + 1) * ALTO_LIFT, 0.55)); if (base[2] < 60) continue;
    const [x, y] = aPantalla(base), esc = 2600 / base[2];
    for (let k = 0; k < 4; k++) {
      const fase = (t * 0.9 + r() + k * 0.25) % 1;
      c.fillStyle = `rgba(255,255,255,${0.42 * h * Math.sin(fase * Math.PI)})`;
      c.beginPath(); c.arc(x + Math.sin(fase * 6 + i) * 18 * esc, y - fase * 170 * esc, (14 + fase * 34) * esc, 0, 7); c.fill();
    }
  }
}
// ondas de calor (aire que tiembla sobre la presa caliente)
function ondasCalor(c, t, fuerza) {
  if (fuerza <= 0) return;
  c.save(); c.globalAlpha = fuerza * 0.35; c.strokeStyle = "#ffb070"; c.lineWidth = 6; c.lineCap = "round";
  for (let k = 0; k < 7; k++) {
    const x0 = 160 + k * 130, fase = (t * 0.6 + k * 0.37) % 1, y0 = 1150 - fase * 600;
    c.globalAlpha = fuerza * 0.4 * Math.sin(fase * Math.PI);
    c.beginPath(); for (let s = 0; s <= 10; s++) { const yy = y0 - s * 22; c.lineTo(x0 + Math.sin(s * 0.9 + t * 6 + k) * 14, yy); } c.stroke();
  }
  c.restore();
}
// termómetro: nivel 1 = rojo arriba, 0 = azul abajo
function termometro(c, aparece, nivel, t) {
  if (aparece <= 0) return;
  const x = W - 110, y0 = 1180, y1 = 760;
  c.save(); c.translate(lerp(170, 0, salida(aparece)), 0);
  c.fillStyle = "rgba(22,32,58,0.82)"; redondo(c, x - 40, y1 - 60, 80, y0 - y1 + 150, 40); c.fill();
  c.fillStyle = "#e8eef7"; redondo(c, x - 16, y1 - 30, 32, y0 - y1 + 40, 16); c.fill();
  const col = rgb(mezcla([60, 170, 255], [255, 70, 40], nivel)), ny = lerp(y0 - 30, y1 - 20, 0.15 + 0.85 * nivel);
  c.fillStyle = col; redondo(c, x - 10, ny, 20, y0 - ny + 10, 10); c.fill();
  c.beginPath(); c.arc(x, y0 + 30, 30, 0, 7); c.fill();
  emoji(c, nivel > 0.5 ? "🔥" : "❄️", x, y1 - 110, 70, 1 + 0.1 * Math.sin(t * 8));
  c.restore();
}
// bloque suelto (para la escena 3): gira, flota y se encaja
function bloqueSuelto(c, t, pos, rotY, rotX, esc) {
  const b = bloqueCaras(4, 0, [0, 0, 0]);
  const c0 = centro4(Object.values(b.caras).flat());
  const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx2 = Math.sin(rotX);
  const tf = (q) => { let [x, y, z] = sub3(q, c0).map((v) => v * esc); [x, z] = [x * cy - z * sy, x * sy + z * cy]; [y, z] = [y * cx - z * sx2, y * sx2 + z * cx]; return [pos[0] + x, pos[1] + y, pos[2] + z]; };
  const cam = posCam(), caras = [];
  for (const [nom, pts0] of Object.entries(b.caras)) {
    const pts = pts0.map(tf), fc = centro4(pts);
    let n = norma(cruz(sub3(pts[1], pts[0]), sub3(pts[3], pts[0])));
    if (punto(n, sub3(fc, pos)) < 0) n = n.map((v) => -v);
    if (punto(n, sub3(cam, fc)) <= 0) continue;
    const luz = 0.55 + 0.5 * Math.max(0, punto(n, LUZ));
    const col = mezcla(C.concreto, C.caliente, 0.85).map((v, k) => v * lerp(luz, 1.05, 0.35) + (k === 0 ? 30 : 0));
    caras.push({ z: aVista(fc)[2], pts, col: rgb(col), lado: nom.startsWith("lado") });
  }
  caras.sort((a, b) => b.z - a.z);
  for (const f of caras) { poli3(c, f.pts, f.col, "rgba(90,60,40,0.7)", 3); if (f.lado) seccionTubos(c, f.pts, 1, 1.6 * esc); }
  const [x, y] = proy([pos[0], pos[1] + 50 * esc, pos[2]]), r = rnd(4);
  for (let k = 0; k < 6; k++) { const fase = (t * 0.8 + r()) % 1; c.fillStyle = `rgba(255,255,255,${0.45 * Math.sin(fase * Math.PI)})`; c.beginPath(); c.arc(x + (r() - 0.5) * 160 + Math.sin(fase * 5 + k) * 20, y - fase * 260, 18 + fase * 40, 0, 7); c.fill(); }
}
// dibujo común de toda la escena 3D
function mundo(c, t, extra) {
  cielo(c); canon(c, t); presa(c); grietas(c); if (extra) extra();
  central(c, E.centralK ?? 1); tubos(c); vapor(c);
}
function aro(c, x, y, r, t, col = "#ffffff") {
  c.save(); c.strokeStyle = col; c.lineWidth = 9; c.setLineDash([26, 16]); c.lineDashOffset = -t * 60;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore();
}
const voz = (k, s) => VO[k] + s; // segundo de la frase s dentro de la escena k

// =====================================================================
// ESCENA 1 — gancho: vista aérea de la presa terminada → se vuelve un solo bloque caliente → 125 AÑOS
// =====================================================================
const S1 = { tiron: voz(0, 3.12), concreto: voz(0, 4.2), ciento: voz(0, 5.2) };
function escena1(c, t) {
  E = estadoBase(); E.t = t;
  const pc = suave((t - S1.tiron) / 0.6);
  E.monolito = pc;
  const hc = suave((t - S1.concreto) / 1.0);
  E.calor = () => hc;
  E.vapor = hc;
  const p = salida(t / 5.0), cong = t > S1.ciento ? sacudida(t - S1.ciento, 22) : 0;
  CAM3 = { yaw: lerp(-0.9, -0.15, p) + 0.04 * Math.sin(t * 0.7), pitch: lerp(0.95, 0.5, p), dist: lerp(4800, 2500, p) - 250 * salida((t - S1.ciento) / 1.2), tx: 0, ty: 250, tz: -110 };
  c.save(); c.translate(cong, -cong * 0.5);
  mundo(c, t);
  c.restore();
  ondasCalor(c, t, hc);
  if (hc > 0) destello(c, hc * 0.12, "255,120,40");
  termometro(c, (t - S1.ciento) / 0.4, hc, t);
  vineta(c, 0.4);
  if (t < S1.ciento - 0.05) titulo(c, ["¿Y SI LA HACÍAN", "DE UN TIRÓN? 🤔"], 300, 0.6, t, 116);
  else {
    titulo(c, ["125 AÑOS", "ENFRIÁNDOSE 🔥"], 300, S1.ciento + 0.05, t, 132);
    if (t > S1.ciento + 0.1) aro(c, 540, 1000, 330 + 20 * Math.sin(t * 3), t, C.ama);
    const r = rnd(9); for (let i = 0; i < 10; i++) { const q = clamp((t - S1.ciento) / 0.8, 0, 1); estrellita(c, 540 + Math.cos(i * 0.63) * 420 * salida(q), 1000 + Math.sin(i * 0.63) * 420 * salida(q), 30 * (1 - q) * (0.6 + r()), q * 5, C.ama); }
  }
  if (t > voz(0, 0.92) && t < S1.ciento) etiqueta(c, "🇺🇸 PRESA HOOVER", 540, 1640, t, voz(0, 0.92));
  destello(c, 1 - t / 0.45, "0,0,0");
  if (t >= S1.ciento) destello(c, 1 - (t - S1.ciento) / 0.2);
}

// =====================================================================
// ESCENA 2 — el problema: el monolito al rojo, años que pasan, ¡se agrieta!
// =====================================================================
const S2 = { calienta: voz(1, 1.84), siglo: voz(1, 5.44), agrieta: voz(1, 8.0) };
function escena2(c, t) {
  E = estadoBase(); E.t = t; E.monolito = 1;
  const enfr = 0.15 * suave((t - S2.siglo) / 2.5);
  E.calor = () => 1 - enfr; E.vapor = 1;
  E.grietas = salida((t - S2.agrieta) / 0.6);
  const p = suave(t / DUR[1]);
  CAM3 = { yaw: lerp(-0.35, 0.2, p), pitch: lerp(0.42, 0.5, p), dist: lerp(2350, 2650, p) - 300 * salida((t - S2.agrieta) / 0.5), tx: 0, ty: 260, tz: -110 };
  const sac = sacudida(t - S2.agrieta, 34) + sacudida(t - S2.calienta, 10);
  c.save(); c.translate(sac, -sac * 0.6);
  mundo(c, t);
  c.restore();
  ondasCalor(c, t, 1);
  const pulso = 0.1 + 0.05 * Math.sin(t * 5); destello(c, pulso, "255,100,30");
  termometro(c, 1, 1 - enfr * 0.5, t);
  vineta(c, 0.45);
  titulo(c, ["EL CONCRETO", "SE CALIENTA 🌡️"], 300, 0.4, t, 124);
  if (t > S2.calienta && t < S2.siglo - 0.1) etiqueta(c, "🔥 ¡CALOR ATRAPADO!", 540, 1640, t, S2.calienta, "#ffffff", "#c2410c");
  // contador de años en cámara rápida
  if (t > S2.siglo - 0.1 && t < S2.agrieta) {
    const q = clamp((t - S2.siglo) / (S2.agrieta - S2.siglo - 0.4), 0, 1), anio = Math.round(lerp(1935, 2060, entrada(q) * 0.4 + q * 0.6));
    const s = resorte(t - S2.siglo + 0.1, 8, 15);
    c.save(); c.translate(540, 1620); c.scale(s, s);
    c.fillStyle = "rgba(22,32,58,0.9)"; redondo(c, -300, -95, 600, 170, 40); c.fill();
    c.font = `700 92px Fredoka, "Noto Color Emoji"`; c.textAlign = "center"; c.fillStyle = C.ama; c.fillText("📅 " + anio, -40, 32);
    c.font = `70px "Noto Color Emoji"`; c.fillText("⏩", 220, 26); c.textAlign = "left";
    c.restore();
  }
  if (t > S2.agrieta) {
    etiqueta(c, "¡SE AGRIETA! ❌", 540, 1640, t, S2.agrieta, "#ffffff", C.rojo, 72);
    destello(c, 1 - (t - S2.agrieta) / 0.15);
  }
  destello(c, (t - (DUR[1] - 0.25)) / 0.25);
}

// =====================================================================
// ESCENA 3 — la solución: un bloque gira, se encaja, y la presa sube columna por columna
// =====================================================================
const S3 = { aterriza: 2.65, lego: voz(2, 3.28), columna: voz(2, 4.0), capa: voz(2, 5.6) };
const tPour3 = (i, j) => (i === 4 && j === 0 ? S3.aterriza - 0.3 : 2.75 + j * 0.56 + jit(i, j) * 0.3 + (i % 2) * 0.12);
function escena3(c, t) {
  E = estadoBase(); E.t = t; E.vapor = 1; E.centralK = salida((t - S3.aterriza) / 0.7);
  E.bloque = (i, j) => {
    if (i === 4 && j === 0) return t >= S3.aterriza ? { p: 1, desp: [0, 0, 0], alfa: 1 } : null;
    return { p: (t - tPour3(i, j)) / 0.3, desp: [0, 0, 0], alfa: 1 };
  };
  E.calor = () => 1;
  const [a0, a1] = angCol(4), ranura = ptPresa((a0 + a1) / 2, ALTO_LIFT / 2, 0.5);
  const flota = [ranura[0], ranura[1] + 300 + Math.sin(t * 2.2) * 14, ranura[2] - 260];
  const pv = clamp((t - 2.0) / 0.65, 0, 1), vuelo = entrada(pv);
  const posB = [lerp(flota[0], ranura[0], vuelo), lerp(flota[1], ranura[1], vuelo) + Math.sin(pv * Math.PI) * 120, lerp(flota[2], ranura[2], vuelo)];
  const p0 = suave((t - 2.0) / 2.2), p1 = suave((t - 4.6) / 3.0);
  const objB = [posB[0] * 0.5, posB[1], posB[2]], objP = [0, 250, -110];
  CAM3 = {
    yaw: lerp(lerp(-0.35 + t * 0.04, -0.3, p0), 0.15, p1),
    pitch: lerp(0.4, 0.5, p0) + 0.04 * p1,
    dist: lerp(lerp(1500, 1250, salida(t / 1.9)), 2150, p0) + 150 * p1,
    tx: lerp(objB[0], objP[0], p0), ty: lerp(objB[1], objP[1], p0), tz: lerp(objB[2], objP[2], p0),
  };
  const sac = sacudida(t - S3.aterriza, 18);
  c.save(); c.translate(sac, -sac * 0.6);
  mundo(c, t, () => { if (t < S3.aterriza) bloqueSuelto(c, t, posB, (1 - salida(pv)) * (t * 2.6 + 0.6), (1 - salida(pv)) * 0.35, lerp(1.9, 1, salida(pv))); });
  c.restore();
  vineta(c, 0.4);
  if (t < S3.lego - 0.05) titulo(c, ["LA SOLUCIÓN:", "BLOQUES 🧱"], 300, 0.4, t, 124);
  else titulo(c, ["COMO PIEZAS", "DE LEGO 🧱"], 300, S3.lego, t, 124);
  if (t > 0.9 && t < S3.aterriza) etiqueta(c, "🔥 CONCRETO CALIENTE", 540, 1640, t, 0.9);
  if (t > S3.columna && t < S3.capa) etiqueta(c, "↔️ COLUMNA POR COLUMNA", 540, 1640, t, S3.columna);
  if (t > S3.capa) etiqueta(c, "↕️ CAPA POR CAPA", 540, 1640, t, S3.capa);
  if (t >= S3.aterriza) destello(c, 0.6 - (t - S3.aterriza) / 0.25);
  destello(c, (t - (DUR[2] - 0.2)) / 0.2);
}

// =====================================================================
// ESCENA 4 — los tubos: la presa se abre, tubos con agua helada, rayos X, se enfría
// =====================================================================
const S4 = { corte: 0.75, tubos: voz(3, 1.6), novecientos: voz(3, 2.72), helada: voz(3, 5.88), calor: voz(3, 7.28) };
function escena4(c, t) {
  E = estadoBase(); E.t = t; E.vapor = 1;
  const cierra = salida((t - (DUR[3] - 0.75)) / 0.6);
  E.bloque = (i, j) => {
    if (![4, 5].includes(i) || t < S4.corte) return { p: 1, desp: [0, 0, 0], alfa: 1 };
    const q = clamp((t - S4.corte - j * 0.025) / 0.55, 0, 1) * (1 - cierra);
    const dir = i === 4 ? -1 : 1;
    return { p: 1, desp: [dir * 160 * entrada(q), 90 * salida(q) - 260 * entrada(q), -520 * entrada(q)], alfa: 1 - clamp((q - 0.45) / 0.55, 0, 1) };
  };
  E.calor = (i, j) => 1 - suave((t - S4.helada - Math.abs(i - 4.5) * 0.12 - (NLIFT - j) * 0.04) / 1.3);
  E.frio = suave((t - S4.calor) / 0.8);
  E.corte = clamp((t - S4.corte - 0.2) / 0.3, 0, 1) * (1 - cierra);
  E.hueco = clamp((t - S4.corte - 0.4) / 0.7, 0, 1) * (1 - cierra);
  E.rayos = clamp((t - S4.novecientos) / 0.6, 0, 1) * (1 - 0.5 * cierra);
  const p2 = suave((t - S4.corte) / 1.6), p3 = suave((t - S4.novecientos - 0.4) / 1.6), p4 = salida((t - S4.helada) / 2.5);
  CAM3 = {
    yaw: lerp(lerp(-0.1, 0.18, p2), -0.12, p3) + 0.08 * p4,
    pitch: lerp(lerp(0.5, 0.4, p2), 0.46, p3),
    dist: lerp(lerp(2000, 1250, p2), 2000, p3) - 150 * p4,
    tx: 0, ty: lerp(250, 265, p2), tz: lerp(-110, -40, p2),
  };
  const sac = sacudida(t - S4.corte, 26);
  c.save(); c.translate(sac, -sac * 0.6);
  mundo(c, t);
  c.restore();
  const fr = ventana(t, S4.helada, S4.helada + 2.2, 0.5, 0.8) * 0.18; if (fr > 0) destello(c, fr, "170,220,255");
  termometro(c, 1, clamp(1 - suave((t - S4.helada) / 2.0), 0, 1), t);
  vineta(c, 0.4);
  if (t < S4.novecientos - 0.05) titulo(c, ["¿QUÉ HAY", "ADENTRO? 🔍"], 300, 0.3, t, 124);
  else titulo(c, ["900 KM", "DE TUBOS ❄️"], 300, S4.novecientos, t, 140, ["#ffffff", "#8fe0ff"]);
  if (t > S4.corte + 0.3 && t < S4.novecientos) etiqueta(c, "🔍 POR DENTRO", 540, 1640, t, S4.corte + 0.3);
  if (t > S4.novecientos + 0.5 && t < S4.helada) etiqueta(c, "🩻 RAYOS X: ¡TODA LA PRESA!", 540, 1640, t, S4.novecientos + 0.5, "#ffffff", "#1f3f8a");
  if (t > S4.helada && t < S4.calor) etiqueta(c, "❄️ AGUA HELADA", 540, 1640, t, S4.helada, "#ffffff", "#1f6fb8", 66);
  if (t > S4.calor) etiqueta(c, "🔥 ➜ ❄️ SE ENFRÍA", 540, 1640, t, S4.calor, "#ffffff", "#1f6fb8", 62);
  if (t >= S4.corte) destello(c, 1 - (t - S4.corte) / 0.18);
}

// =====================================================================
// ESCENA 5 — el giro: 1935, tubos rellenos de cemento… siguen ahí dentro
// =====================================================================
const S5 = { mil: voz(4, 1.36), tubos: voz(4, 3.34), rellenaron: voz(4, 4.64), siguen: voz(4, 6.48), hoy: voz(4, 7.76) };
function escena5(c, t) {
  E = estadoBase(); E.t = t; E.frio = 1; E.rayos = 1; E.grueso = 2.3; E.xray = 1 - 0.3 * suave((t - S5.siguen) / 1.5);
  E.relleno = suave((t - S5.rellenaron) / 1.6);
  E.flujo = 1;
  const p = suave(t / 3.5), pz = suave((t - S5.siguen) / 2.0);
  CAM3 = {
    yaw: lerp(-0.25, 0.05, p) + 0.12 * pz, pitch: lerp(0.5, 0.42, p) - 0.1 * pz,
    dist: lerp(2400, 2150, p) - 1000 * pz, tx: lerp(0, 90, pz), ty: lerp(250, 3.75 * ALTO_LIFT, pz), tz: lerp(-110, -60, pz),
  };
  const sac = sacudida(t - S5.mil, 20);
  c.save(); c.translate(sac, -sac * 0.6);
  mundo(c, t);
  c.restore();
  vineta(c, 0.4);
  if (t < S5.tubos - 0.05) titulo(c, ["TERMINÓ", "EN 1935 ✔"], 300, 0.4, t, 128);
  else if (t < S5.siguen - 0.05) titulo(c, ["¿Y LOS", "TUBOS? 🤔"], 300, S5.tubos, t, 128);
  else titulo(c, ["¡SIGUEN", "AHÍ DENTRO! 😳"], 300, S5.siguen, t, 128);
  // sello 1935
  if (t > S5.mil && t < S5.tubos) {
    const q = t - S5.mil, s = lerp(2.4, 1, salida(q / 0.25)) + sacudida(q - 0.25, 0.08);
    c.save(); c.translate(540, 1560); c.rotate(-0.12); c.scale(s, s); c.globalAlpha = clamp(q / 0.12, 0, 1);
    c.strokeStyle = C.verde; c.lineWidth = 16; redondo(c, -260, -110, 520, 200, 30); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.88)"; redondo(c, -252, -102, 504, 184, 26); c.fill();
    c.font = `700 120px Fredoka, "Noto Color Emoji"`; c.textAlign = "center"; c.fillStyle = C.verde; c.fillText("✔ 1935", 0, 38); c.textAlign = "left";
    c.restore();
  }
  if (t > S5.rellenaron && t < S5.siguen) etiqueta(c, "🪣 RELLENOS DE CEMENTO", 540, 1640, t, S5.rellenaron, "#ffffff", "#4b5563");
  if (t > S5.siguen + 0.3) {
    const salto = t > S5.hoy - 0.1;
    etiqueta(c, salto ? "📅 1935 ➜ ¡HOY!" : "📅 1935 ➜ …", 540, 1640, t, S5.siguen + 0.3, salto ? C.ama : "#ffffff", "#16203a", 66);
    const [ax, ay] = proy(ptPresa(0.14, 3.75 * ALTO_LIFT, 0.8));
    aro(c, ax, ay, 110 + 10 * Math.sin(t * 4), t, C.ama);
  }
  destello(c, 1 - t / 0.25);
  // iris que se cierra sobre el tubo
  const pi = clamp((t - (DUR[4] - 0.55)) / 0.55, 0, 1); if (pi > 0) { const [ix, iy] = proy(ptPresa(0.14, 3.75 * ALTO_LIFT, 0.8)); iris(c, 1 - suave(pi), ix, iy); }
}

// =====================================================================
// ESCENA 6 — cierre al atardecer + SÍGUEME
// =====================================================================
const S6 = { etiqueta: voz(5, 1.52), sigueme: voz(5, 4.04) };
function escena6(c, t) {
  E = estadoBase(); E.t = t; E.tono = 1;
  const p = suave(t / DUR[5]);
  CAM3 = { yaw: lerp(0.25, -0.15, p), pitch: lerp(0.38, 0.5, p), dist: lerp(1700, 2900, p), tx: 0, ty: lerp(280, 320, p), tz: -110 };
  mundo(c, t);
  vineta(c, 0.5);
  titulo(c, ["¿CONOCÍAS", "ESTE DATO? 👇"], 300, 0.35, t, 124);
  if (t > S6.etiqueta) { emoji(c, "💬", 930, 560, 110, resorte(t - S6.etiqueta, 8, 15), -0.1); etiqueta(c, "¡ETIQUÉTALO!", 680, 610, t, S6.etiqueta + 0.08, C.ama, "#16203a", 56, -0.06); }
  if (t > S6.sigueme) {
    const s = resorte(t - S6.sigueme, 7, 14), b = Math.sin(t * 5) * 6;
    c.save(); c.translate(540, 1640 + b); c.scale(s, s);
    c.fillStyle = "rgba(0,0,0,0.3)"; redondo(c, -230, -60, 460, 130, 65); c.fill();
    c.fillStyle = C.azulFB; redondo(c, -236, -76, 472, 130, 65); c.fill();
    c.font = `700 76px Fredoka, "Noto Color Emoji"`; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("SÍGUEME 🔔", 0, 16); c.textAlign = "left";
    c.restore();
    if (t > S6.sigueme + 0.35) { const q = ((t - S6.sigueme - 0.35) % 1.2) / 1.2; emoji(c, "👆", 800, 1720 - salida(q) * 40, 110, 1, -0.3, 1 - q * 0.3); }
  }
  iris(c, salida(t / 0.6), 540, 960);
  destello(c, (t - (DUR[5] - 0.6)) / 0.6, "0,0,0");
}

const ESC = [escena1, escena2, escena3, escena4, escena5, escena6];

function eventos() {
  EVENTOS = [];
  const g = (k, s) => INI[k] + s;
  const pops = (t0, lineas) => { let k = 0; for (const l of lineas) for (const s of seg.segment(l)) { if (s.segment.trim()) ev(t0 + k * 0.035, "pop"); k++; } };
  // 1
  ev(g(0, 0.1), "whoosh"); pops(g(0, 0.6), ["¿Y SI LA HACÍAN", "DE UN TIRÓN? 🤔"]); ev(g(0, voz(0, 0.92)), "check");
  ev(g(0, S1.tiron), "brillo"); ev(g(0, S1.ciento), "ding"); ev(g(0, S1.ciento), "flash"); pops(g(0, S1.ciento + 0.05), ["125 AÑOS", "ENFRIÁNDOSE 🔥"]);
  ev(INI[1] - 0.45, "rafaga");
  // 2
  pops(g(1, 0.4), ["EL CONCRETO", "SE CALIENTA 🌡️"]); ev(g(1, S2.calienta), "check");
  ev(g(1, S2.siglo), "timelapse"); ev(g(1, S2.agrieta - 0.05), "crack"); ev(g(1, S2.agrieta), "golpe"); ev(g(1, S2.agrieta + 0.1), "error");
  ev(INI[2] - 0.2, "whoosh");
  // 3
  pops(g(2, 0.4), ["LA SOLUCIÓN:", "BLOQUES 🧱"]); ev(g(2, 0.9), "check"); ev(g(2, 2.0), "swish"); ev(g(2, S3.aterriza - 0.02), "golpe");
  pops(g(2, S3.lego), ["COMO PIEZAS", "DE LEGO 🧱"]);
  for (let j = 0; j < NLIFT; j++) ev(g(2, 2.85 + j * 0.56), "toc");
  ev(g(2, S3.columna), "check"); ev(g(2, S3.capa), "check"); ev(INI[3] - 0.2, "whoosh");
  // 4
  pops(g(3, 0.3), ["¿QUÉ HAY", "ADENTRO? 🔍"]);
  ev(g(3, S4.corte - 0.05), "crack"); ev(g(3, S4.corte), "flash"); ev(g(3, S4.corte + 0.05), "golpe"); ev(g(3, S4.corte + 0.3), "check");
  pops(g(3, S4.novecientos), ["900 KM", "DE TUBOS ❄️"]); ev(g(3, S4.novecientos + 0.5), "brillo");
  ev(g(3, S4.helada), "coro"); ev(g(3, S4.helada), "check"); ev(g(3, S4.calor), "brillo"); ev(INI[4] - 0.6, "whoosh");
  // 5
  pops(g(4, 0.4), ["TERMINÓ", "EN 1935 ✔"]); ev(g(4, S5.mil), "golpe"); ev(g(4, S5.mil + 0.05), "ding");
  pops(g(4, S5.tubos), ["¿Y LOS", "TUBOS? 🤔"]); ev(g(4, S5.rellenaron), "check"); ev(g(4, S5.rellenaron + 0.2), "timelapse");
  pops(g(4, S5.siguen), ["¡SIGUEN", "AHÍ DENTRO! 😳"]); ev(g(4, S5.hoy), "ding"); ev(INI[5] - 0.5, "iris");
  // 6
  pops(g(5, 0.35), ["¿CONOCÍAS", "ESTE DATO? 👇"]); ev(g(5, S6.etiqueta), "pop"); ev(g(5, S6.sigueme), "boton");
  return EVENTOS;
}
