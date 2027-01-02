// Juego "Sigue la pelota": 4 niveles; el último queda sin respuesta. Las mezclas vienen de jugadas.py (comprobadas); los vasos y la mesa, de modelo3d.py.
const EMOJIS = "👀🔴🏆👇💬👆🔔✅🔥😱🤯🟠🎉😎👑💀🤐🤔";
const RAFAGAS = [];
const D_ = () => window.DATOS, tram = (v, a, b) => suave((v - a) / (b - a)), img = (c, n) => { const i = window.IMG[n]; if (i) c.drawImage(i, 0, 0, W, H); };
// misma cámara que en Blender
const CAM = [0, -6.6, 4.7], MIRA = [0, 0.25, 0.55], FOC = 1850; const _f = (() => { const d = MIRA.map((x, i) => x - CAM[i]), n = Math.hypot(...d); return d.map((x) => x / n); })(), _u = [0, -_f[2], _f[1]].map((x, i) => (i === 1 ? -_f[2] : i === 2 ? _f[1] : 0));
function proy(x, y, z) { const d = [x - CAM[0], y - CAM[1], z - CAM[2]], p = d[1] * _f[1] + d[2] * _f[2], h = d[1] * _u[1] + d[2] * _u[2]; return [540 + (FOC * d[0]) / p, 960 - (FOC * h) / p, p]; }
const P0 = proy(0, 0, 0);
function pon(c, n, x, y, z, r = 1, rot = 0) { const q = proy(x, y, z), k = (P0[2] / q[2]) * r; c.save(); c.translate(q[0], q[1]); c.rotate(rot); c.scale(k, k); c.translate(-P0[0], -P0[1]); img(c, n); c.restore(); }
function sombraPiso(c, x, y, r, a) { const q = proy(x + 0.12, y + 0.10, 0), k = (P0[2] / q[2]) * r * 240; c.save(); c.translate(q[0], q[1]); c.scale(1, 0.62); const g = c.createRadialGradient(0, 0, k * 0.35, 0, 0, k * 0.82); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(-k, -k, 2 * k, 2 * k); c.restore(); }
// dónde está cada lugar durante la mezcla
function lugares(N, tau) {
  const n = N.pos.length, vaso = [...Array(n).keys()]; let k = Math.floor(tau / N.dur), u = tau / N.dur - k; if (tau <= 0) { k = 0; u = 0; } if (k >= N.mov.length) { k = N.mov.length; u = 0; }
  for (let i = 0; i < k; i++) for (const [a, b] of N.mov[i]) [vaso[a], vaso[b]] = [vaso[b], vaso[a]];
  const P = vaso.map((id, i) => ({ id, x: N.pos[i][0], y: N.pos[i][1], vx: 0 })); if (k < N.mov.length && u > 0) { const e = u * u * (3 - 2 * u), f = (a, b, l) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), s = Math.sin(e * Math.PI) * l, q = (1 - Math.cos(e * Math.PI)) / 2; return [a[0] + dx * q - (dz / L) * s, a[1] + dz * q + (dx / L) * s]; };
    for (const [a, b, l] of N.mov[k]) for (const [i, j] of [[a, b], [b, a]]) { const p = f(N.pos[i], N.pos[j], l); Object.assign(P[i], { x: p[0], y: p[1], vx: (N.pos[j][0] - N.pos[i][0]) * Math.sin(u * Math.PI) / N.dur }); } }
  return P;
}
// dibuja todo: alto(id) = cuánto sube cada vaso
function mesa(c, niv, tau, alto, bola = true, temb = 0) {
  const N = D_().niveles[niv - 1], P = lugares(N, tau).sort((a, b) => b.y - a.y); for (const p of P) { const h = alto(p.id); sombraPiso(c, p.x, p.y, N.r, 0.6 * (1 - 0.6 * clamp(h / 1.4, 0, 1))); }
  for (const p of P) { const h = alto(p.id), es = p.id === N.ini; if (es && bola && h > 0.001) { sombraPiso(c, p.x, p.y, N.r * 0.6, 0.7); pon(c, "pelota", p.x, p.y, 0, N.r); } pon(c, "vaso" + niv, p.x, p.y, h, N.r, p.vx * 0.006 + (h > 0 ? 0.10 * Math.sin(Math.min(1, h / 1.35) * 1.6) : 0) + temb * Math.sin(p.id * 2 + temb * 900)); }
  return P;
}
function numero(c, N, i, p, s, fondo, letra) { const q = proy(p[0], p[1] - 0.48 * N.r, 0.42 * N.r), k = s * N.r * (P0[2] / q[2]); c.save(); c.translate(q[0], q[1]); c.scale(k, k); c.fillStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.arc(4, 8, 66, 0, 7); c.fill(); c.fillStyle = fondo; c.beginPath(); c.arc(0, 0, 64, 0, 7); c.fill(); c.fillStyle = letra; c.font = "700 92px Fredoka"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), 0, 6); c.restore(); c.textAlign = "left"; c.textBaseline = "alphabetic"; }
function bokeh(c, t, col) { const r = rnd(12); for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * 620, a = 0.10 + 0.10 * Math.sin(t * (1 + r() * 2) + i), R = 16 + r() * 46; c.fillStyle = `rgba(${col},${a})`; c.beginPath(); c.arc(x + 14 * Math.sin(t * 0.5 + i), y, R, 0, 7); c.fill(); } }
const COL = [0, "90,160,255", "200,110,255", "255,110,90", "255,205,90"], HEX = [0, "#2d7dff", "#a035e8", "#ef2b33", "#c98a00"];
function confeti(c, tau, sem, n = 110) { if (tau < 0 || tau > 2.4) return; const r = rnd(sem); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.2, V = 700 + r() * 1100, x = 540 + Math.cos(a) * V * tau * 0.75, y = 1000 + Math.sin(a) * V * tau + 1150 * tau * tau; c.save(); c.translate(x, y); c.rotate(r() * 7 + tau * 8); c.fillStyle = ["#ffd23a", "#ff4d6d", "#3ad1ff", "#6dff8a", "#fff"][i % 5]; c.globalAlpha = clamp(2.4 - tau, 0, 1); c.fillRect(-12, -7, 24, 14 * Math.abs(Math.cos(tau * 9 + i))); c.restore(); } }
function sombra(c, a = 0.45, h = 560) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(4,8,20,${a})`); g.addColorStop(1, "rgba(4,8,20,0)"); c.fillStyle = g; c.fillRect(0, 0, W, h); }
const ALTO = 1.35;
// ---------- 1. INTRO: el primer cuadro es la miniatura ----------
function escena1(c, t) {
  const v = t - VO[0], s = (id) => ALTO * (id === 1 ? 1 : 0) + (id !== 1 ? 0.12 * Math.max(0, Math.sin(t * 5 + id * 2)) : 0.06 * Math.sin(t * 4));
  conCamara(c, { x: 540, y: 960 + 6 * Math.sin(t), z: 1.03 + 0.022 * t }, [[1, () => { img(c, "fondo1"); bokeh(c, t, COL[1]); mesa(c, 1, 0, s); const q = proy(0, 0, 0.3); c.strokeStyle = `rgba(255,220,80,${0.5 + 0.4 * Math.sin(t * 8)})`; c.lineWidth = 9; c.beginPath(); c.ellipse(q[0], q[1], 112 + 8 * Math.sin(t * 8), 112 + 8 * Math.sin(t * 8), 0, 0, 7); c.stroke(); }]]);
  vineta(c, 0.4); sombra(c); titulo(c, ["SIGUE", "LA PELOTA 👀"], 260, -3, t, 165);
  [1, 2, 3, 4].forEach((n, i) => { const t0 = 1.35 + i * 0.28; if (v > t0) etiqueta(c, n < 4 ? "NIVEL " + n : "RETO 👑", [140, 385, 630, 905][i], 1660, t, VO[0] + t0, "#fff", HEX[n], n < 4 ? 50 : 62, (i - 1.5) * 0.03); }); destello(c, (t - (DUR[0] - 0.18)) / 0.18);
}
// ---------- 2, 3, 4. NIVELES ----------
function nivel(c, t, niv) {
  const v = t - VO[niv], N = D_().niveles[niv - 1], T = D_().t[niv - 1], tau = v - T.ini, baja = v - T.baja, g = baja - 0.32, sb = N.abierto ? -1 : v - T.sube, mez = v > T.ini && v < T.fin, pr = v > T.fin + 0.1, prog = clamp(tau / (T.fin - T.ini), 0, 1);
  const otros = v - T.sube - 0.9, alto = (id) => { if (id === N.ini) return baja < 0 ? ALTO + 0.04 * Math.sin(t * 4) : sb < 0 ? ALTO * (1 - entrada(clamp(baja / 0.32, 0, 1))) : ALTO * resorte(sb, 7, 11); return 0; };
  const golpe = sacudida(g, 16, 8, 40) + sacudida(sb, 12, 8, 38), fq = proy(N.pos[N.fin][0], N.pos[N.fin][1], 0.5), zr = N.abierto ? 0 : tram(v, T.sube, T.sube + 0.45);
  conCamara(c, { x: lerp(540, clamp(fq[0], 400, 680), 0.35 * zr), y: lerp(960, 1000, zr) + golpe, z: 1.03 + 0.05 * prog + 0.012 * Math.max(0, v - T.fin) * (v < T.sube ? 1 : 0) + 0.07 * zr, rot: mez ? 0.006 * niv * Math.sin(tau * (3 + niv)) : 0 }, [[1, () => {
    img(c, "fondo" + niv); bokeh(c, t, COL[niv]); const P = mesa(c, niv, tau, alto);
    if (v < T.baja) { const q = proy(N.pos[N.ini][0], N.pos[N.ini][1], 0.3), R = 105 * N.r * (P0[2] / q[2]) + 8 * Math.sin(t * 9); c.strokeStyle = "rgba(255,220,80,0.9)"; c.lineWidth = 9; c.beginPath(); c.arc(q[0], q[1], R, 0, 7); c.stroke(); }
    if (pr) N.pos.forEach((p, i) => { const q = proy(p[0], p[1] - 0.48 * N.r, 0.42 * N.r), s = resorte(v - T.fin - 0.1 - i * 0.07, 9, 16) * N.r * (P0[2] / q[2]), ok = sb > 0.2 && i === N.fin; if (s <= 0) return; c.save(); c.globalAlpha = sb > 0 && i !== N.fin ? 0.45 : 1; if (sb > 0 && i === N.fin) c.translate(0, 150 * N.r * tram(sb, 0, 0.3)); c.translate(q[0], q[1]); c.scale(s, s); c.fillStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.arc(4, 8, 66, 0, 7); c.fill(); c.fillStyle = ok ? "#27a55a" : "#fff"; c.beginPath(); c.arc(0, 0, 64, 0, 7); c.fill(); c.fillStyle = ok ? "#fff" : "#16203a"; c.font = "700 92px Fredoka"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), 0, 6); c.restore(); });
    c.textAlign = "left"; c.textBaseline = "alphabetic"; if (sb > 0.1) { const q = proy(N.pos[N.fin][0], N.pos[N.fin][1], 0.3); const gr = c.createRadialGradient(q[0], q[1], 40, q[0], q[1], 260); gr.addColorStop(0, `rgba(255,225,110,${0.35 * (0.7 + 0.3 * Math.sin(t * 9))})`); gr.addColorStop(1, "rgba(255,225,110,0)"); c.fillStyle = gr; c.fillRect(q[0] - 260, q[1] - 260, 520, 520); }
  }]]);
  vineta(c, 0.4); sombra(c);
  if (v < T.ini) { titulo(c, ["NIVEL " + niv], 270, VO[niv] + 0.02, t, 210, [["", "#7ab8ff", "#d79aff", "#ff7468", "#ffd23a"][niv]]); etiqueta(c, ["", "FÁCIL 😎", "4 VASOS 🔥", "5 VASOS 🤯", "EL RETO 👑"][niv], 540, 430, t, VO[niv] + 0.7, "#fff", HEX[niv], 92, -0.03); }
  else if (mez) { titulo(c, [["", "NO LA PIERDAS 👀", "¡MÁS RÁPIDO! 🔥", "¡NO PESTAÑEES! 😱", "¡MODO LEYENDA! 💀"][niv]], 290, VO[niv] + T.ini, t, 120); c.fillStyle = "rgba(0,0,0,0.45)"; redondo(c, 190, 1690, 700, 34, 17); c.fill(); c.fillStyle = HEX[niv]; redondo(c, 190, 1690, Math.max(34, 700 * prog), 34, 17); c.fill(); }
  else if (sb < 0) { titulo(c, ["¿DÓNDE ESTÁ?"], 270, VO[niv] + T.fin + 0.05, t, 150); const q = v - T.cuenta, k = Math.floor(q); if (q > 0 && k < 3) { const f = q - k, s = resorte(f, 9, 16); c.save(); c.translate(540, 480); c.scale(s, s); c.fillStyle = "rgba(0,0,0,0.45)"; c.beginPath(); c.arc(0, 0, 104, 0, 7); c.fill(); c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 96, 0, 7); c.stroke(); c.strokeStyle = C.ama; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, 96, -Math.PI / 2, -Math.PI / 2 + 6.283 * (1 - f)); c.stroke(); c.fillStyle = "#fff"; c.font = "700 150px Fredoka"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(3 - k), 0, 10); c.restore(); c.textAlign = "left"; c.textBaseline = "alphabetic"; } }
  else { titulo(c, ["¡EN EL " + (N.fin + 1) + "! ✅"], 280, VO[niv] + T.sube + 0.2, t, 185, ["#7dff9f"]); confeti(c, sb - 0.1, 20 + niv); etiqueta(c, ["", "¿LA VISTE? 😎", "¿SIGUES AHÍ? 🔥", "¿LO LOGRASTE? 🏆"][niv], 540, 1660, t, VO[niv] + T.sube + 0.9, "#16203a", C.ama, 88, -0.03); }
  destello(c, 1 - t / 0.22); destello(c, (t - (DUR[niv] - 0.16)) / 0.16);
}
const escena2 = (c, t) => nivel(c, t, 1), escena3 = (c, t) => nivel(c, t, 2), escena4 = (c, t) => nivel(c, t, 3);
// ---------- 6. CIERRE: pregunta abierta, los vasos del reto quedan quietos y numerados ----------
const escena5 = (c, t) => nivel(c, t, 4), S6 = { sigue: 2.9 };
function escena6(c, t) {
  const v = t - VO[5], N = D_().niveles[3], fin = N.dur * N.mov.length + 1;
  conCamara(c, { x: 540, y: 960, z: 1.06 + 0.008 * t, rot: 0.005 * Math.sin(t) }, [[1, () => { img(c, "fondo4"); bokeh(c, t, COL[4]); mesa(c, 4, fin, () => 0);
    N.pos.forEach((p, i) => { const on = Math.floor(t * 3.2) % 6 === i; numero(c, N, i, p, 1 + (on ? 0.16 : 0), on ? "#ffd23a" : "#fff", "#16203a"); }); }]]);
  vineta(c, 0.45); sombra(c, 0.5); titulo(c, ["¿EN QUÉ VASO", "ESTÁ? 🤔"], 250, VO[5] + 0.02, t, 150); etiqueta(c, "SIN RESPUESTA 🤐", 540, 545, t, VO[5] + 0.8, "#fff", "#ef2b33", 86, -0.03);
  if (v > 1.5) { etiqueta(c, "¡COMENTA EL NÚMERO!", 470, 1500, t, VO[5] + 1.5, C.ama, "#16203a", 74, -0.03); c.fillStyle = "#000"; emoji(c, "💬", 965, 1480, 115, resorte(v - 1.6, 8, 15), 0.1); }
  if (v > S6.sigue) { const s = resorte(v - S6.sigue, 7, 14), b = Math.sin(t * 5) * 6; c.save(); c.translate(540, 1690 + b); c.scale(s, s); c.fillStyle = "rgba(0,0,0,0.3)"; redondo(c, -230, -60, 460, 130, 65); c.fill(); c.fillStyle = C.azulFB; redondo(c, -236, -76, 472, 130, 65); c.fill(); c.font = `700 76px Fredoka, "Noto Color Emoji"`; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("SÍGUEME 🔔", 0, 16); c.textAlign = "left"; c.restore();
    if (v > S6.sigue + 0.35) { const q = ((v - S6.sigue - 0.35) % 1.2) / 1.2; c.fillStyle = "#000"; emoji(c, "👆", 800, 1775 - salida(q) * 40, 110, 1, -0.3, 1 - q * 0.3); } }
  destello(c, 1 - t / 0.2); destello(c, (t - (DUR[5] - 0.4)) / 0.4, "0,0,0");
}
const ESC = [escena1, escena2, escena3, escena4, escena5, escena6];
function eventos() {
  const g = (k, s) => INI[k] + VO[k] + s, e = [], add = (t, tipo) => e.push({ t, tipo }), pops = (t, n) => { for (let i = 0; i < n; i++) add(t + i * 0.035, "pop"); };
  for (let i = 0; i < 4; i++) add(g(0, 1.35 + i * 0.28), "check");
  D_().niveles.forEach((N, j) => { const k = j + 1, T = D_().t[j]; add(INI[k] - 0.16, "flash"); pops(g(k, 0.02), 7); add(g(k, 0.7), "check"); add(g(k, T.baja + 0.3), "golpe"); N.mov.forEach((m, i) => add(g(k, T.ini + i * N.dur), j === 2 && i % 2 ? "toc" : "swish")); pops(g(k, T.fin + 0.05), 11); for (let i = 0; i < 3; i++) add(g(k, T.cuenta + i), "tic"); if (N.abierto) return; add(g(k, T.sube), "whoosh"); add(g(k, T.sube + 0.2), j === 2 ? "coro" : "ding"); add(g(k, T.sube + 0.3), "brillo"); add(g(k, T.sube + 0.9), "check"); });
  add(INI[5] - 0.16, "flash"); pops(g(5, 0.02), 17); add(g(5, 0.8), "check"); add(g(5, 1.5), "check"); add(g(5, S6.sigue), "boton"); return e;
}
