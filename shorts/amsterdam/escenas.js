// Reel "¿Por qué las casas de Ámsterdam parecen caerse?". Imágenes 3D de modelo3d.py. Voz: Sebastián (ElevenLabs), a pedido de Rodrigo.
const EMOJIS = "😱🏠📦🪜😅🪝💥✅👀😬🪵💪💧💨🤔💬👆🔔🧀⚠️❌";
const RAFAGAS = [];
const D_ = () => window.DATOS, tram = (v, a, b) => suave((v - a) / (b - a));
const im = (c, n, dx = 0, dy = 0) => { const i = window.IMG[n]; if (i) c.drawImage(i, dx, dy, W, H); };
// secuencia 3D: p = 0 casas derechas, 1 = inclinadas
function sec(c, n, N, p) { const x = clamp(p, 0, 1) * N, k = Math.min(N - 1, Math.floor(x)), f = x - k, q = (j) => (j === 0 ? n + "0" : j === N ? n + "1" : `${n}_s${String(j).padStart(2, "0")}`); if (f < 0.999) im(c, q(k)); if (f > 0.001) { c.save(); c.globalAlpha *= f; im(c, q(k + 1)); c.restore(); } }
// el agua del canal se mueve
function ondas(c, n, y0, t, A = 5) { const i = window.IMG[n], k = i.height / H, h = 10; for (let y = y0; y < H; y += h) { const u = Math.min(1, (y - y0) / 120), dx = (Math.sin(y * 0.055 - t * 3.1) + 0.6 * Math.sin(y * 0.021 + t * 1.9)) * A * u; c.drawImage(i, 0, y * k, i.width, Math.min(h + 1, H - y) * k, dx - 8, y, W + 16, Math.min(h + 1, H - y)); } }
// cámara que nunca muestra el borde de la imagen
function camara(c, o, capas) { const m = 540 / o.z + Math.abs(o.rot || 0) * 970, n = 960 / o.z + Math.abs(o.rot || 0) * 545; conCamara(c, { ...o, x: clamp(o.x, m, W - m), y: clamp(o.y, n, H - n) }, capas); }
function sombra(c, a = 0.4, h = 640) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(8,14,34,${a})`); g.addColorStop(1, "rgba(8,14,34,0)"); c.fillStyle = g; c.fillRect(0, 0, W, h); }
function polvo(c, x, y, tau, n = 40, an = 500, R0 = 1) { if (tau <= 0 || tau > 1.5) return; const r = rnd(31); for (let i = 0; i < n; i++) { const a = (r() - 0.5) * 2, p = salida(tau / 1.2); c.fillStyle = `rgba(226,212,190,${0.4 * (1 - tau / 1.5) * r()})`; c.beginPath(); c.arc(x + a * an * (0.4 + p * 0.6), y - r() * 150 * p, (25 + r() * 80 * p) * R0, 0, 7); c.fill(); } }
const cae = (v, a, d = 0.75) => { const x = clamp((v - a) / d, 0, 1); return x * x * (2.2 - 1.2 * x); };

// ---------- 1. GANCHO ----------
const S1 = { pre: 0.75, inc: 2.36, prop: 4.0 };
function escena1(c, t) {
  const v = t - VO[0], p = v < 1.6 ? 1 - tram(v, 0.15, 0.75) : cae(v, S1.inc, 0.8), g = v - S1.inc - 0.72, h = v - S1.prop;
  camara(c, { x: lerp(520, 480, tram(v, 0, 5.4)) + sacudida(g, 12, 6, 40), y: lerp(930, 850, tram(v, 0, 5.4)) + sacudida(g, 24, 6, 34) + sacudida(h, 12, 8, 40), z: 1.13 + 0.018 * t + 0.1 * tram(v, 2.3, 3.4), rot: sacudida(g, 0.012, 6, 30) }, [[1, () => sec(c, "calle", 20, p)]]);
  polvo(c, 540, 1500, g, 30, 700); vineta(c, 0.42); sombra(c, 0.42);
  titulo(c, ["¿SE ESTÁN", "CAYENDO? 😱"], 300, VO[0] + S1.pre, t, 150);
  if (v > S1.prop) etiqueta(c, "¡ES A PROPÓSITO!", 540, 1600, t, VO[0] + S1.prop, "#fff", C.rojo, 92, -0.04);
  destello(c, 1 - t / 0.3, "0,0,0"); destello(c, (t - (DUR[0] - 0.2)) / 0.2);
}

// ---------- 2. MERCADERÍA ARRIBA y la escalera angosta ----------
const S2 = { com: 0.88, merc: 2.12, arr: 2.96, esc: 4.19, ang: 5.76, nada: 6.96 };
function escena2(c, t) {
  const v = t - VO[1];
  if (v < S2.esc) {
    const X = 480, Y = 560, q = tram(v, 0, 2.6), z = lerp(1.12, 1.75, q) + 0.03 * v;
    camara(c, { x: lerp(540, 520, q), y: lerp(1050, 720, q), z }, [[1, () => { im(c, "calle1");
      const l = tram(v, S2.merc - 0.1, S2.merc + 0.3); if (l > 0) { const g = c.createRadialGradient(X, Y, 10, X, Y, 190); g.addColorStop(0, `rgba(255,222,120,${0.75 * l})`); g.addColorStop(1, "rgba(255,222,120,0)"); c.fillStyle = g; c.fillRect(X - 190, Y - 190, 380, 380); }
      ["📦", "🧀", "📦", "📦", "🧀", "📦"].forEach((e, i) => { const u = (v - 0.75 - i * 0.42) / 0.85; if (u > 0 && u < 1) { const x = lerp(700 - i * 22, X, u), y = lerp(1330, Y, u) - Math.sin(u * Math.PI) * 170; c.fillStyle = "#000"; emoji(c, e, x, y, 120 * lerp(1, 0.45, u), Math.min(1, u * 6), u * 5, 1 - tram(u, 0.9, 1)); } });
    }]]);
    vineta(c, 0.42); sombra(c, 0.42); titulo(c, ["LA MERCADERÍA", "¡ARRIBA! 📦"], 300, VO[1] + S2.merc, t, 128); if (v < 2.05) etiqueta(c, "ANTIGUAMENTE...", 540, 300, t, VO[1] + 0.05, C.ama, "#16203a", 84, -0.03);
  } else {
    const s = v - S2.esc, sube = clamp(s / (S2.ang - S2.esc), 0, 1), e = sube * sube * (3 - 2 * sube), g = v - S2.ang, n = v - S2.nada, emp = g > 0.25 ? Math.max(0, Math.sin((g - 0.25) * 11)) * Math.exp(-(g - 0.25) * 0.5) : 0;
    camara(c, { x: 540 + sacudida(g, 14, 7, 42), y: lerp(1010, 960, e) + sacudida(g, 28, 7, 36) + sacudida(n, 12, 8, 40), z: 1.06 + 0.1 * tram(v, S2.ang, 8.4) + 0.012 * s }, [[1, () => { im(c, "escalera");
      const paso = Math.abs(Math.sin(s * 9)) * 22 * (1 - e), k = lerp(1.62, 1, e); c.save(); c.translate(560, 923 + lerp(1050, 0, e) - paso - emp * 13); c.rotate(lerp(-0.14, 0, e) + 0.03 * Math.sin(s * 9) * (1 - e) + emp * 0.012); c.scale(k, k); c.translate(-560, -923);
      c.shadowColor = "rgba(30,14,0,0.6)"; c.shadowBlur = 50; c.shadowOffsetY = 40; im(c, "armario"); c.restore();
      for (const x of [390, 735]) polvo(c, x, 960, g, 16, 90, 0.7);
      if (g > 0.05) { c.strokeStyle = "#fff"; c.lineWidth = 9; c.lineCap = "round"; for (const [x, d] of [[345, -1], [800, 1]]) for (let i = -1; i < 2; i++) { const L = 20 + 26 * Math.max(0, 1 - g * 1.5) + emp * 26; if (L > 22) { c.globalAlpha = clamp((L - 20) / 26, 0, 1); c.beginPath(); c.moveTo(x + d * 14, 800 + i * 44); c.lineTo(x + d * (14 + L), 800 + i * 66); c.stroke(); c.globalAlpha = 1; } } }
    }]]);
    vineta(c, 0.42); sombra(c, 0.5); if (v < S2.nada) etiqueta(c, "ESCALERAS ANGOSTAS 🪜", 540, 300, t, VO[1] + 4.64, C.ama, "#16203a", 76, -0.02);
    titulo(c, ["¡NADA CABÍA!"], 330, VO[1] + S2.nada, t, 160, [C.ama]); if (n > 0) { c.fillStyle = "#000"; emoji(c, "😅", 540, 1640, 220, resorte(n - 0.1, 7, 14), Math.sin(t * 7) * 0.08); }
    destello(c, 0.9 - s * 5);
  }
  destello(c, (t - (DUR[1] - 0.2)) / 0.2);
}

// ---------- 3. EL GANCHO ----------
const S3 = { gan: 1.2, sube: 1.75, crash: 2.52, inc: 3.05, sube2: 4.3, no: 5.44 };
function interp(tab, zs, z) { let i = 0; while (i < zs.length - 2 && z > zs[i + 1]) i++; const u = (z - zs[i]) / (zs[i + 1] - zs[i]); return [lerp(tab[i][0], tab[i + 1][0], u), lerp(tab[i][1], tab[i + 1][1], u)]; }
function carga(c, p, z, osc, al = 1) {   // cajón colgando del gancho; osc = metros hacia la fachada
  const G = D_().gancho, a = interp(G.caja[0], G.zs, z), b = interp(G.caja[1], G.zs, z), [hx, hy] = [lerp(G.gancho[0][0], G.gancho[1][0], p), lerp(G.gancho[0][1], G.gancho[1][1], p)], x = lerp(a[0], b[0], p) - osc, y = lerp(a[1], b[1], p), [cx, cy] = G.caja[1][3];
  c.save(); c.globalAlpha = al; c.lineCap = "round"; for (const [w, co] of [[9, "rgba(50,28,8,0.85)"], [5, "#e2bd80"]]) { c.lineWidth = w; c.strokeStyle = co; c.beginPath(); c.moveTo(hx, hy); c.lineTo(x, y - 92); c.moveTo(hx + 3, hy); c.lineTo(...G.polea); for (const d of [-36, -8, 34]) { c.moveTo(x, y - 92); c.lineTo(x + d, y - 38); } c.stroke(); }
  im(c, "caja", x - cx, y - cy); c.restore(); return [x, y];
}
function escena3(c, t) {
  const v = t - VO[2], G = D_().gancho, p = cae(v, S3.inc, 0.8), g = v - S3.crash, k = v - S3.inc - 0.72, segunda = v > S3.sube2 - 0.05;
  const zg = tram(v, 0.9, 1.35) * (1 - tram(v, 1.75, 2.35)), zc = tram(v, 2.1, 2.5) * (1 - tram(v, 2.95, 3.3)), z2 = tram(v, 4.2, 5.2), HX = G.gancho[0][0], HY = G.gancho[0][1];
  camara(c, { x: 540 + (HX - 540) * zg + zc * 10 + z2 * 50 + sacudida(g, 22, 7, 42) + sacudida(k, 14, 6, 40), y: lerp(960, 760, zg) - zc * 20 - z2 * 60 + sacudida(g, 26, 7, 36) + sacudida(k, 26, 6, 34), z: 1.07 + 0.012 * t + 0.75 * zg + 0.42 * zc + 0.28 * z2 }, [[1, () => {
    sec(c, "gancho", 14, p);
    // ventana rota de la casa derecha
    const bx = 508, by = 958, ro = g > 0 ? 1 - tram(v, S3.inc - 0.1, S3.inc + 0.15) : 0;
    if (ro > 0) { const r = rnd(5); c.save(); c.globalAlpha = ro; c.fillStyle = "#05080c"; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, R = (i % 2 ? 0.5 : 1) * (0.8 + r() * 0.3); c.lineTo(bx + Math.cos(a) * 17 * R, by + Math.sin(a) * 44 * R); } c.fill(); c.strokeStyle = "#eaf6ff"; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = r() * 6.283; c.beginPath(); c.moveTo(bx + Math.cos(a) * 8, by + Math.sin(a) * 20); c.lineTo(bx + Math.cos(a) * 20, by + Math.sin(a) * 60); c.stroke(); } c.restore(); }
    if (!segunda && v > S3.sube - 0.1) { const s = salida((v - S3.sube) / (S3.crash - S3.sube)) , z = lerp(0.6, 8.35, s) - (g > 0 ? 9 * g * g : 0), osc = g < 0 ? 34 * entrada((v - S3.crash + 0.32) / 0.32) - 14 * Math.sin((v - S3.sube) * 9) * clamp(-g * 3, 0, 1) : 34 * Math.exp(-g * 5) * Math.cos(g * 12); carga(c, 0, Math.max(0.6, z), osc, 1 - tram(v, S3.inc - 0.05, S3.inc + 0.2)); }
    if (g > 0 && g < 0.9) { const r = rnd(77); for (let i = 0; i < 46; i++) { const a = r() * 6.283, V = 120 + r() * 460, x = bx + Math.cos(a) * V * g, y = by + Math.sin(a) * V * g * 0.8 + 900 * g * g, q = 5 + r() * 15, w = r() * 6 + g * 12; c.fillStyle = `rgba(${200 + r() * 55},240,255,${0.95 * (1 - g / 0.9)})`; c.beginPath(); for (let j = 0; j < 3; j++) c.lineTo(x + Math.cos(w + j * 2.1) * q, y + Math.sin(w + j * 2.1) * q * 0.6); c.fill(); } }
    if (segunda) { const s = tram(v, S3.sube2, 7.1), z = lerp(0.9, 11.2, s), [x, y] = carga(c, 1, z, 6 * Math.sin(v * 4)); const a = tram(v, S3.no, S3.no + 0.25); if (a > 0) { const fx = x - 62 - 30; c.save(); c.globalAlpha = a; c.strokeStyle = "#5dff9b"; c.fillStyle = "#5dff9b"; c.lineWidth = 7; c.setLineDash([12, 9]); c.lineDashOffset = -t * 40; c.beginPath(); c.moveTo(x - 44, y); c.lineTo(fx - 12, y); c.stroke(); c.restore(); } }
    if (p > 0.02) { const [x0, y0] = G.tope, [xa, ya] = G.techo[0], a = p * (1 - tram(v, 6.3, 6.8)); c.save(); c.globalAlpha = a; c.setLineDash([20, 15]); for (const [w, co] of [[11, "rgba(16,24,50,0.7)"], [5, "#fff"]]) { c.lineWidth = w; c.strokeStyle = co; c.beginPath(); c.moveTo(x0, y0); c.lineTo(xa, ya - 90); c.stroke(); } c.restore(); }
    if (zg > 0.05) { const s = 1 + 0.12 * Math.sin(t * 12); c.save(); c.globalAlpha = zg; c.strokeStyle = C.ama; c.lineWidth = 9; c.beginPath(); c.arc(HX, HY - 20, 62 * s, 0, 7); c.stroke(); c.restore(); }
  }]]);
  polvo(c, 420, 1560, k, 34, 460); vineta(c, 0.42); sombra(c, 0.42);
  if (v < S3.gan) titulo(c, ["¿LA SOLUCIÓN?"], 330, VO[2] + 0.05, t, 130); else if (v < S3.crash) titulo(c, ["UN GANCHO 🪝"], 330, VO[2] + S3.gan, t, 150, [C.ama]);
  else if (v < S3.inc + 0.1) titulo(c, ["¡CRASH! 💥"], 330, VO[2] + S3.crash, t, 180, ["#ff5a4a"]); else titulo(c, ["CASA INCLINADA", "¡HACIA ADELANTE!"], 270, VO[2] + 3.2, t, 124);
  if (v < S3.inc && v > 2.0) etiqueta(c, "CASA RECTA ❌", 540, 1640, t, VO[2] + 2.0, "#fff", "#16203a", 78, -0.03);
  etiqueta(c, "¡NO ROMPE NADA! ✅", 540, 1640, t, VO[2] + S3.no, "#fff", "#27a55a", 82, -0.03);
  if (g > 0) destello(c, 0.6 - g * 4); destello(c, 1 - t / 0.25); destello(c, (t - (DUR[2] - 0.2)) / 0.2);
}

// ---------- 4. LAS TORCIDAS ----------
const S4 = { ojo: 0.32, tuer: 1.5, eso: 3.28 };
function escena4(c, t) {
  const v = t - VO[3], p = cae(v, S4.tuer, 0.95), g = v - S4.tuer - 0.8, e = v - S4.eso;
  camara(c, { x: 520 + 14 * Math.sin(t * 0.5) + sacudida(g, 14, 6, 38), y: lerp(1000, 900, tram(v, 0, 2.4)) + sacudida(g, 24, 6, 34) + sacudida(e, 14, 8, 40), z: 1.1 + 0.12 * tram(v, 0.8, 2.6) + 0.016 * t, rot: sacudida(g, 0.012, 5, 28) }, [[1, () => { sec(c, "torcidas", 14, p); ondas(c, p < 0.5 ? "torcidas0" : "torcidas1", 1470, t); polvo(c, 540, 1300, g, 44, 600);
    const a = tram(v, S4.tuer + 0.5, S4.tuer + 0.9) * (1 - tram(v, 3.1, 3.4)); if (a > 0) for (const [x, d] of [[250, -1], [840, 1]]) { c.save(); c.globalAlpha = a; c.translate(x + d * 14 * Math.sin(t * 10), 560); c.scale(d, 1); c.fillStyle = C.rojo; c.strokeStyle = "#fff"; c.lineWidth = 9; c.lineJoin = "round"; c.beginPath(); [[-60, -18], [10, -18], [10, -48], [70, 0], [10, 48], [10, 18], [-60, 18]].forEach(([q, r], i) => i ? c.lineTo(q, r) : c.moveTo(q, r)); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  }]]);
  vineta(c, 0.42); sombra(c, 0.4); if (v < S4.eso) titulo(c, ["¡PERO OJO! 👀"], 300, VO[3] + S4.ojo - 0.1, t, 150, [C.ama]);
  titulo(c, ["ESTO NO ERA", "EL PLAN 😬"], 270, VO[3] + S4.eso, t, 146); destello(c, 1 - t / 0.25); destello(c, (t - (DUR[3] - 0.25)) / 0.25, "20,12,4");
}

// ---------- 5. BAJO TIERRA ----------
const S5 = { suelo: 1.5, tron: 2.75, bajo: 4.64, res: 5.64, baja: 7.55, aire: 8.8, pud: 9.6 };
function escena5(c, t) {
  const v = t - VO[4], J = D_().troncos, h = cae(v, S5.pud, 0.7), g = v - S5.pud - 0.55, y = lerp(lerp(700, 860, tram(v, 0, 1.8)), 1230, tram(v, 2.2, 3.2)), arr = tram(v, 9.3, 9.95);
  const nivel = lerp(J.agua0[1] - 8, J.podrido[1] - 22, tram(v, S5.baja, S5.baja + 1.05)), pod = tram(v, S5.aire + 0.3, S5.pud + 0.1), [px, py] = J.base;
  camara(c, { x: 530 + sacudida(g, 18, 6, 40), y: lerp(y, 960, arr) + sacudida(g, 32, 6, 34), z: lerp(lerp(1.12, 1.5, tram(v, 2.2, 3.4)), 1.1, arr) + 0.012 * v, rot: sacudida(g, 0.01, 6, 30) }, [[1, () => {
    im(c, "troncos_sano"); if (pod > 0) { c.save(); c.globalAlpha = pod; c.beginPath(); c.rect(355, J.agua0[1] - 6, 315, J.podrido[1] - J.agua0[1] + 14); c.clip(); im(c, "troncos_malo"); c.restore(); }
    const gira = (n) => { c.save(); c.translate(px, py + 22 * h); c.rotate(0.055 * h + sacudida(g, 0.01, 5, 20)); c.translate(-px, -py); im(c, n); c.restore(); };
    gira("viga"); c.save(); c.beginPath(); c.rect(-200, -200, W + 400, J.suelo[1] + 197); c.clip(); gira("casa2"); c.restore(); polvo(c, px, J.suelo[1], g, 34, 260, 0.8);
    // agua subterránea
    const f = (x) => nivel + 5 * Math.sin(x * 0.02 + t * 3) + 3 * Math.sin(x * 0.047 - t * 2.2); c.beginPath(); c.moveTo(-100, f(-100)); for (let x = -80; x <= W + 100; x += 20) c.lineTo(x, f(x)); c.lineTo(W + 100, H + 200); c.lineTo(-100, H + 200); c.closePath(); const gr = c.createLinearGradient(0, nivel, 0, H); gr.addColorStop(0, "rgba(50,160,235,0.4)"); gr.addColorStop(1, "rgba(10,60,150,0.5)"); c.fillStyle = gr; c.fill();
    c.strokeStyle = "rgba(210,242,255,0.9)"; c.lineWidth = 5; c.beginPath(); for (let x = -100; x <= W + 100; x += 20) c.lineTo(x, f(x)); c.stroke();
    const r = rnd(9); for (let i = 0; i < 34; i++) { const x = r() * W, u = (r() + t * (0.08 + r() * 0.1)) % 1, yy = lerp(H, nivel + 14, u); c.fillStyle = `rgba(215,242,255,${0.35 * Math.sin(u * Math.PI)})`; c.beginPath(); c.arc(x + 6 * Math.sin(t * 2 + i), yy, 2 + r() * 5, 0, 7); c.fill(); }
    const re = tram(v, S5.res, S5.res + 0.3) * (1 - tram(v, 7, 7.3)); if (re > 0) { c.save(); c.globalAlpha = re * (0.5 + 0.3 * Math.sin(t * 9)); c.strokeStyle = "#fff3b0"; c.lineWidth = 6; for (const x of J.malos) { c.strokeRect(x - 15, J.agua0[1] + 10, 30, 560); } c.restore(); }
    if (v > S5.aire && v < 10.2) for (let i = 0; i < 4; i++) { const u = clamp((v - S5.aire - i * 0.13) / 0.8, 0, 1); if (u > 0 && u < 1) { c.fillStyle = "#000"; emoji(c, "💨", lerp(170, 420 + i * 60, u), 1190 + i * 28, 90, 1, 0, Math.sin(u * Math.PI)); } }
  }]]);
  vineta(c, 0.42); sombra(c, 0.42);
  if (v < 2.6) titulo(c, ["SUELO BLANDO"], 300, VO[4] + S5.suelo - 0.2, t, 134, [C.ama]); else if (v < S5.res) titulo(c, ["CASAS SOBRE", "TRONCOS 🪵"], 270, VO[4] + S5.tron, t, 140); else if (v < S5.baja - 0.1) titulo(c, ["¡RESISTEN", "SIGLOS! 💪"], 270, VO[4] + S5.res, t, 150);
  else if (v < S5.pud) titulo(c, ["SI BAJA EL", "AGUA... 💧"], 270, VO[4] + S5.baja, t, 144); else titulo(c, ["¡SE PUDREN! 😱"], 300, VO[4] + S5.pud, t, 150, ["#ff5a4a"]);
  if (v < S5.res) etiqueta(c, "BAJO EL AGUA 💧", 540, 1660, t, VO[4] + S5.bajo, "#fff", "#2d7dd2", 78, -0.02); if (v < S5.pud) etiqueta(c, "LES LLEGA EL AIRE 💨", 540, 1660, t, VO[4] + S5.aire, "#fff", C.rojo, 76, -0.02);
  if (g > 0) destello(c, 0.4 - g * 3); destello(c, 1 - t / 0.3, "20,12,4"); destello(c, (t - (DUR[4] - 0.35)) / 0.35, "10,10,30");
}

// ---------- 6. CIERRE ----------
const S6 = { dor: 0.92, leo: 2.96, sigue: 4.48 };
function escena6(c, t) {
  const v = t - VO[5], p = suave(t / DUR[5]);
  camara(c, { x: 540, y: lerp(1040, 960, p), z: lerp(1.38, 1.05, p) }, [[1, () => { im(c, "noche"); ondas(c, "noche", 1510, t, 6); }]]);
  const r = rnd(8); for (let i = 0; i < 34; i++) { const x = r() * W, y = r() * 420, a = 0.25 + 0.6 * Math.abs(Math.sin(t * (0.6 + r()) + i)); c.fillStyle = `rgba(255,255,255,${a * 0.6})`; c.beginPath(); c.arc(x, y, 1 + r() * 2, 0, 7); c.fill(); }
  vineta(c, 0.5); sombra(c, 0.4); titulo(c, ["¿DORMIRÍAS", "AQUÍ? 🤔"], 270, VO[5] + S6.dor, t, 150);
  if (v > S6.leo) { c.fillStyle = "#000"; emoji(c, "💬", 880, 580, 125, resorte(v - S6.leo, 8, 15), -0.1); etiqueta(c, "¡COMENTA!", 520, 600, t, VO[5] + S6.leo + 0.08, C.ama, "#16203a", 80, -0.04); }
  if (v > S6.sigue) {
    const s = resorte(v - S6.sigue, 7, 14), b = Math.sin(t * 5) * 6; c.save(); c.translate(540, 1690 + b); c.scale(s, s); c.fillStyle = "rgba(0,0,0,0.3)"; redondo(c, -230, -60, 460, 130, 65); c.fill(); c.fillStyle = C.azulFB; redondo(c, -236, -76, 472, 130, 65); c.fill();
    c.font = `700 76px Fredoka, "Noto Color Emoji"`; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("SÍGUEME 🔔", 0, 16); c.textAlign = "left"; c.restore();
    if (v > S6.sigue + 0.4) { const q = ((v - S6.sigue - 0.4) % 1.2) / 1.2; c.fillStyle = "#000"; emoji(c, "👆", 800, 1775 - salida(q) * 40, 110, 1, -0.3, 1 - q * 0.3); }
  }
  destello(c, 1 - t / 0.4, "10,10,30"); destello(c, (t - (DUR[5] - 0.6)) / 0.6, "0,0,0");
}
const ESC = [escena1, escena2, escena3, escena4, escena5, escena6];
function eventos() {
  const g = (k, s) => INI[k] + VO[k] + s, e = [], add = (t, tipo) => e.push({ t, tipo });
  for (const [t0, n] of [[g(0, S1.pre), 16], [g(1, S2.merc), 20], [g(1, S2.nada), 11], [g(2, 0.05), 12], [g(2, S3.gan), 9], [g(2, 3.2), 20], [g(3, S4.ojo - 0.1), 9], [g(3, S4.eso), 17], [g(4, 1.3), 11], [g(4, S5.tron), 17], [g(4, S5.res), 15], [g(4, S5.baja), 16], [g(5, S6.dor), 15]]) for (let i = 0; i < n; i++) add(t0 + i * 0.035, "pop");
  for (const t0 of [g(0, S1.prop), g(1, 0.05), g(1, 4.64), g(2, S3.no), g(4, S5.bajo), g(5, S6.leo)]) add(t0, "check");
  add(g(0, 0.15), "whoosh"); add(g(0, S1.inc), "whoosh"); add(g(0, S1.inc + 0.72), "golpe"); add(INI[1] - 0.2, "flash"); for (let i = 0; i < 6; i++) add(g(1, 0.75 + i * 0.42), "swish"); add(g(1, S2.esc), "corte"); for (let i = 0; i < 4; i++) add(g(1, 4.45 + i * 0.34), "toc"); add(g(1, S2.ang), "golpe"); add(g(1, S2.nada), "error");
  add(INI[2] - 0.2, "flash"); add(g(2, S3.gan), "ding"); add(g(2, S3.sube), "rodar"); add(g(2, S3.crash), "crack"); add(g(2, S3.crash), "golpe"); add(g(2, S3.inc), "whoosh"); add(g(2, S3.inc + 0.72), "golpe"); add(g(2, S3.sube2), "rodar"); add(g(2, S3.no), "brillo");
  add(INI[3] - 0.15, "corte"); add(g(3, S4.tuer), "whoosh"); add(g(3, S4.tuer + 0.8), "golpe"); add(g(3, S4.tuer + 0.8), "crack"); add(g(3, S4.eso), "error");
  add(INI[4] - 0.2, "whoosh"); add(g(4, 2.2), "whoosh"); add(g(4, S5.res), "brillo"); add(g(4, S5.baja), "enojo"); add(g(4, S5.aire), "swish"); add(g(4, S5.pud), "crack"); add(g(4, S5.pud + 0.55), "golpe");
  add(INI[5] - 0.2, "whoosh"); add(g(5, S6.dor), "coro"); add(g(5, S6.sigue), "boton"); return e;
}
