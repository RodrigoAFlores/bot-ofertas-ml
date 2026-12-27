// Plano antiguo de la Sagrada Familia, dibujado con código (recreación, no copia del original).
// Alzado arriba y planta abajo, en metros. Lienzo base 1080x1920.
function dibujarPlano(c, W = 1080, H = 1920) {
  let sd = 77; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, J = (k) => (R() - 0.5) * k;
  const TAU = Math.PI * 2, TINTA = (a) => `rgba(58,34,18,${a})`;
  // ---------- papel ----------
  let g = c.createRadialGradient(W * 0.48, H * 0.45, 100, W / 2, H / 2, H * 0.62);
  g.addColorStop(0, "#ecdcb6"); g.addColorStop(0.6, "#dfc896"); g.addColorStop(0.88, "#c7a468"); g.addColorStop(1, "#94683a");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { const x = R() * W, y = R() * H, r = 40 + R() * 240; g = c.createRadialGradient(x, y, 0, x, y, r); const o = R() > 0.5; g.addColorStop(0, o ? "rgba(140,92,40,0.10)" : "rgba(255,246,214,0.14)"); g.addColorStop(1, "rgba(200,160,100,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 9000; i++) { c.strokeStyle = R() > 0.5 ? "rgba(110,70,30,0.07)" : "rgba(255,248,222,0.10)"; c.lineWidth = 0.7; const x = R() * W, y = R() * H, a = R() * TAU, l = 3 + R() * 11; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(110,64,24,${0.08 + R() * 0.2})`; c.beginPath(); c.arc(R() * W, R() * H, 0.6 + R() * 2.3, 0, TAU); c.fill(); }
  // ---------- pluma ----------
  const pluma = (pts, w = 1.2, a = 0.8, j = 0.7) => { for (let k = 0; k < 2; k++) { c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = w * (k ? 0.55 : 1); c.strokeStyle = TINTA(a * (k ? 0.5 : 1)); c.beginPath(); pts.forEach(([x, y], i) => { const X = x + J(j), Y = y + J(j); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); } };
  const linea = (x1, y1, x2, y2, w, a, j) => { const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 42)); pluma(Array.from({ length: n + 1 }, (_, i) => [x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]), w, a, j); };
  const arco = (x, y, rx, ry, a0, a1, w, a) => { const n = Math.max(7, Math.round(Math.abs(a1 - a0) * Math.max(rx, ry) / 5)); pluma(Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; }), w, a, 0.35); };
  const relleno = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
  const traz = (x1, y1, x2, y2, a = 0.55, w = 1) => { c.setLineDash([9, 6]); c.strokeStyle = TINTA(a); c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); };
  const texto = (s, x, y, t, a = 0.85, al = "center", rot = 0, est = "italic ") => { c.save(); c.translate(x, y); c.rotate(rot); c.font = `${est}${t}px "Liberation Serif","DejaVu Serif",serif`; c.fillStyle = TINTA(a); c.textAlign = al; c.fillText(s, 0, 0); c.restore(); };
  // ---------- marco ----------
  for (const [m, w] of [[38, 3], [47, 1]]) { linea(m, m, W - m, m, w); linea(W - m, m, W - m, H - m, w); linea(W - m, H - m, m, H - m, w); linea(m, H - m, m, m, w); }
  // ---------- ALZADO (4,55 px por metro) ----------
  const E = 4.55, CX = 540, BY = 975, X = (m) => CX + m * E, Y = (m) => BY - m * E;
  const cruz = (x, y, s) => { linea(x, y + s * 1.6, x, y - s * 1.6, 2.2, 0.9, 0.2); linea(x - s, y - s * 0.3, x + s, y - s * 0.3, 2.2, 0.9, 0.2); };
  // torre en forma de huso: base, alto, radio; con ranuras de campanario
  function torre(xm, bm, hm, rm, o = {}) {
    const a = o.a ?? 0.8, per = (t) => rm * Math.pow(1 - Math.pow(t, o.p ?? 2.5), 0.78) * (1 - 0.08 * t) + 0.35, N = 34, iz = [], de = [];
    for (let i = 0; i <= N; i++) { const t = i / N, y = Y(bm + (hm - bm) * t), r = per(t) * E; iz.push([X(xm) - r, y]); de.push([X(xm) + r, y]); }
    relleno([...iz, ...[...de].reverse()], o.papel || "#e4d1a3");
    // sombra acuarelada al costado derecho
    c.save(); c.beginPath(); [...iz, ...[...de].reverse()].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.clip();
    const s = c.createLinearGradient(X(xm - rm), 0, X(xm + rm), 0); s.addColorStop(0, "rgba(96,60,30,0.16)"); s.addColorStop(0.3, "rgba(255,246,216,0.25)"); s.addColorStop(0.62, "rgba(110,70,36,0.12)"); s.addColorStop(1, "rgba(70,40,20,0.42)"); c.fillStyle = s; c.fillRect(X(xm - rm) - 5, 0, rm * 2 * E + 10, BY);
    const nerv = o.nerv ?? 7;
    for (let k = 0; k <= nerv; k++) { const u = -Math.cos(Math.PI * k / nerv); pluma(Array.from({ length: 18 }, (_, i) => { const t = i / 17; return [X(xm) + per(t) * E * u, Y(bm + (hm - bm) * t)]; }), 0.8, a * 0.7, 0.35); }
    const des = o.desde ?? 0.3, paso = o.paso ?? 2.1;
    for (let m = bm + (hm - bm) * des; m < bm + (hm - bm) * 0.93; m += paso) { const t = (m - bm) / (hm - bm), r = per(t) * E;
      for (let k = 0; k < nerv; k++) { const u = (-Math.cos(Math.PI * (k + 0.22) / nerv)), v = -Math.cos(Math.PI * (k + 0.78) / nerv); if ((v - u) * r < 1.1) continue; c.fillStyle = TINTA(a * (0.5 + R() * 0.25)); c.fillRect(X(xm) + u * r, Y(m) - paso * E * 0.52, (v - u) * r, paso * E * 0.52); } }
    for (const t of o.anillos ?? [0.16, 0.28]) { const r = per(t) * E; arco(X(xm), Y(bm + (hm - bm) * t), r, r * 0.16, 0, Math.PI, 1.1, a); }
    c.restore(); pluma(iz, 1.5, a, 0.5); pluma(de, 1.9, a, 0.5);
  }
  const pinaculo = (xm, hm, s, a = 0.85) => { const x = X(xm), y = Y(hm); pluma([[x - s * 0.5, y + 3], [x - s * 0.7, y - s], [x - s * 0.25, y - s * 1.7], [x - s * 0.5, y - s * 2.6], [x, y - s * 3.5], [x + s * 0.5, y - s * 2.6], [x + s * 0.25, y - s * 1.7], [x + s * 0.7, y - s], [x + s * 0.5, y + 3]], 1.4, a, 0.3); arco(x, y - s * 2.5, s * 0.36, s * 0.36, 0, TAU, 1.2, a); for (let k = 0; k < 6; k++) { c.fillStyle = TINTA(a); c.beginPath(); c.arc(x + Math.cos(k * 1.047) * s * 0.75, y - s * 2.5 + Math.sin(k * 1.047) * s * 0.75, 1.3, 0, TAU); c.fill(); } };
  // ejes y cotas
  traz(CX, 118, CX, 1840, 0.4); for (const m of [50, 100, 150]) { traz(X(-72), Y(m), X(78), Y(m), 0.22); texto(m + " m", X(-73.5), Y(m) + 5, 15, 0.6, "right"); }
  // torre de María y las torres de las fachadas laterales, al fondo
  for (const s of [-1, 1]) for (const [d, h] of [[44, 99], [38.5, 107]]) { torre(s * d, 0, h, 4.1, { a: 0.55, paso: 2.4, nerv: 5, desde: 0.42 }); pinaculo(s * d, h, 5, 0.6); }
  // cimborrio central: Jesucristo 172,5 m y evangelistas 135 m
  torre(0, 40, 155, 10.6, { p: 2.9, nerv: 9, paso: 5, desde: 0.08, anillos: [0.3, 0.55, 0.78] });
  for (let i = 0; i < 9; i++) { const m = 62 + i * 9.4, r = 9.8 * Math.pow(1 - Math.pow((m - 40) / 115, 2.9), 0.78) * E; for (let k = -2; k <= 2; k++) { const x = CX + k * r * 0.36; pluma([[x - 4, Y(m)], [x, Y(m + 6)], [x + 4, Y(m)]], 0.9, 0.6, 0.3); } }
  // cruz de cuatro brazos
  { const x = CX, y0 = Y(155), y1 = Y(172.5), b = 4.6; relleno([[x - b, y0], [x - b, y1], [x + b, y1], [x + b, y0]], "#e9d9ae"); pluma([[x - b * 1.5, y0 + 5], [x - b, y0 - 8], [x - b, y0 - 38], [x - 30, y0 - 41], [x - 33, y0 - 47], [x - 30, y0 - 53], [x - b, y0 - 56], [x - b * 1.35, y1], [x + b * 1.35, y1], [x + b, y0 - 56], [x + 30, y0 - 53], [x + 33, y0 - 47], [x + 30, y0 - 41], [x + b, y0 - 38], [x + b, y0 - 8], [x + b * 1.5, y0 + 5]], 1.8, 0.92, 0.3); for (let k = 0; k < 12; k++) { const t = k / 12 * TAU; linea(x + Math.cos(t) * 40, y0 - 47 + Math.sin(t) * 40, x + Math.cos(t) * (48 + (k % 2) * 7), y0 - 47 + Math.sin(t) * (48 + (k % 2) * 7), 0.9, 0.45); } }
  for (const s of [-1, 1]) { torre(s * 17.5, 40, 127, 6.4, { nerv: 7, paso: 3.4, desde: 0.12 }); pinaculo(s * 17.5, 127, 8); }
  // naves: hastiales escalonados con pináculos de frutas
  relleno([[X(-47), Y(0)], [X(-47), Y(30)], [X(-30), Y(46)], [X(-24), Y(58)], [X(24), Y(58)], [X(30), Y(46)], [X(47), Y(30)], [X(47), Y(0)]], "#e2ce9f");
  for (const s of [-1, 1]) { pluma([[X(s * 47), Y(0)], [X(s * 47), Y(30)], [X(s * 38), Y(34)], [X(s * 31), Y(46)], [X(s * 24), Y(58)]], 1.7, 0.85); for (let k = 0; k < 4; k++) { const m = 44 - k * 5, h = 31 + k * 6; pluma([[X(s * m) - 7, Y(h)], [X(s * m) - 7, Y(h + 4)], [X(s * m), Y(h + 8)], [X(s * m) + 7, Y(h + 4)], [X(s * m) + 7, Y(h)]], 1, 0.75, 0.3); arco(X(s * m), Y(h + 9), 4.5, 5, 0, TAU, 1.1, 0.8); } for (const m of [35, 42]) { arco(X(s * m), Y(19), 11, 26, Math.PI, TAU, 1.1, 0.75); linea(X(s * m) - 11, Y(19), X(s * m) - 11, Y(8), 1, 0.7); linea(X(s * m) + 11, Y(19), X(s * m) + 11, Y(8), 1, 0.7); linea(X(s * m), Y(24.5), X(s * m), Y(8), 0.8, 0.6); arco(X(s * m), Y(20), 5, 5, 0, TAU, 0.9, 0.7); } }
  // cuatro campanarios de la Gloria
  for (const [d, h] of [[-23, 100], [23, 100], [-8.4, 112], [8.4, 112]]) { torre(d, 26, h, 5.5, { nerv: 7, paso: 2.1, desde: 0.3 }); pinaculo(d, h, 8); }
  // cuerpo de la fachada: nubes, linternas cónicas y pórticos
  relleno([[X(-31), Y(0)], [X(-31), Y(34)], [X(-16), Y(50)], [X(0), Y(62)], [X(16), Y(50)], [X(31), Y(34)], [X(31), Y(0)]], "#e8d7ab");
  { const s = c.createLinearGradient(0, Y(60), 0, Y(0)); s.addColorStop(0, "rgba(90,54,26,0.05)"); s.addColorStop(1, "rgba(80,46,22,0.28)"); relleno([[X(-31), Y(0)], [X(-31), Y(34)], [X(-16), Y(50)], [X(0), Y(62)], [X(16), Y(50)], [X(31), Y(34)], [X(31), Y(0)]], s); }
  for (let i = 0; i < 17; i++) { const u = (i - 8) / 8, xm = u * 29, hm = 35 + 24 * (1 - Math.abs(u) ** 1.25), r = 11 + 3 * (1 - Math.abs(u)); for (let k = 0; k < 3; k++) arco(X(xm) + (k - 1) * 9, Y(hm) + Math.abs(k - 1) * 5, r * 0.62, r * 0.5, Math.PI, TAU, 1.2, 0.8); if (i % 2 === 0) { const x = X(xm), y = Y(hm - 3); relleno([[x - 11, y + 34], [x - 5, y - 22], [x + 5, y - 22], [x + 11, y + 34]], "#eddfb8"); pluma([[x - 11, y + 34], [x - 5, y - 22], [x, y - 32], [x + 5, y - 22], [x + 11, y + 34]], 1.2, 0.85, 0.3); for (let q = 0; q < 5; q++) arco(x, y - 14 + q * 10, 5 + q * 1.2, 2, 0, Math.PI, 0.8, 0.65); } }
  for (const [d, an, al] of [[-26, 6.4, 19], [26, 6.4, 19], [-17.3, 7, 23], [17.3, 7, 23], [-8.8, 7.2, 27], [8.8, 7.2, 27], [0, 8.6, 34]]) { const x = X(d); for (let k = 0; k < 4; k++) { const w = an * E / 2 * (1 - k * 0.17), h = al * E * (1 - k * 0.1); const p = []; for (let i = 0; i <= 16; i++) { const t = -1 + i / 8; p.push([x + t * w, BY - h * (1 - t * t * 0.75) * (Math.abs(t) === 1 ? 0 : 1)]); } if (k === 3) relleno(p, "rgba(52,28,14,0.66)"); pluma(p, 1.3 - k * 0.15, 0.82, 0.3); } linea(x, BY, x, BY - al * E * 0.62, 1, 0.8); }
  // rosetón central y ventanales
  for (const r of [15, 11, 5]) arco(CX, Y(45), r, r, 0, TAU, 1.1, 0.8); for (let k = 0; k < 12; k++) linea(CX + Math.cos(k * TAU / 12) * 5, Y(45) + Math.sin(k * TAU / 12) * 5, CX + Math.cos(k * TAU / 12) * 14, Y(45) + Math.sin(k * TAU / 12) * 14, 0.8, 0.7);
  // columnas del pórtico y rayado
  for (let i = 0; i < 8; i++) { const x = X([-30, -21.8, -13, -4.6, 4.6, 13, 21.8, 30][i]); linea(x - 3, BY, x - 2.4, Y(18), 1.1, 0.85); linea(x + 3, BY, x + 2.4, Y(18), 1.4, 0.85); arco(x, Y(18), 6, 4, 0, TAU, 1, 0.8); }
  for (let i = 0; i < 520; i++) { const m = J(94), h = R() * 28, x = X(m); c.strokeStyle = TINTA(0.22); c.lineWidth = 0.7; c.beginPath(); c.moveTo(x, Y(h)); c.lineTo(x + 5, Y(h) + 6); c.stroke(); }
  // escalinata en alzado y terreno
  for (let k = 0; k < 9; k++) { const w = 34 + k * 1.7; linea(X(-w), BY + k * 3.4, X(w), BY + k * 3.4, k === 8 ? 2 : 0.9, 0.8, 0.3); }
  linea(X(-82), BY + 28, X(82), BY + 28, 2.2, 0.85); for (let x = X(-82); x < X(82); x += 9) linea(x, BY + 36, x + 7, BY + 28, 0.7, 0.45);
  // cota de altura
  const xc = X(84); linea(xc, Y(0), xc, Y(172.5), 1, 0.75); for (const m of [0, 172.5]) { linea(xc - 9, Y(m), xc + 9, Y(m), 1.4, 0.85); linea(xc - 6, Y(m) + 6, xc + 6, Y(m) - 6, 1.6, 0.85); } traz(CX + 12, Y(172.5), xc - 10, Y(172.5), 0.35); texto("172,5 m", xc - 9, Y(88), 24, 0.85, "center", -Math.PI / 2);
  // ---------- PLANTA (5,5 px por metro) ----------
  const P = 5.5, PY = 1360, x_ = (m) => CX + m * P, y_ = (m) => PY + m * P; // origen: centro del crucero; abajo = calle Mallorca
  const muro = (pts, g = 7) => { c.lineCap = "butt"; c.lineJoin = "miter"; c.strokeStyle = TINTA(0.78); c.lineWidth = g; c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(x_(a), y_(b)) : c.moveTo(x_(a), y_(b))); c.stroke(); };
    // claustro que rodea el templo
  for (const [d, w] of [[45, 2.4], [38, 1.5]]) { const t = d === 45 ? -46 : -39.5, b = d === 45 ? 52 : 45; for (const s of [-1, 1]) { linea(x_(s * d), y_(t), x_(s * d), y_(-16), w); linea(x_(s * d), y_(16), x_(s * d), y_(b), w); } linea(x_(-d), y_(t), x_(d), y_(t), w); }
  for (let m = -44; m < 50; m += 5.2) if (Math.abs(m) > 15) for (const s of [-1, 1]) { linea(x_(s * 38), y_(m), x_(s * 45), y_(m), 0.8, 0.55); linea(x_(s * 38), y_(m), x_(s * 45), y_(m + 5.2), 0.5, 0.35); linea(x_(s * 45), y_(m), x_(s * 38), y_(m + 5.2), 0.5, 0.35); }
  for (let m = -36; m < 36; m += 6) { linea(x_(m), y_(-46), x_(m), y_(-39.5), 0.8, 0.55); linea(x_(m), y_(-46), x_(m + 6), y_(-39.5), 0.5, 0.35); linea(x_(m + 6), y_(-46), x_(m), y_(-39.5), 0.5, 0.35); }
  // muros de las naves y del crucero
  for (const s of [-1, 1]) { muro([[s * 22.5, 50], [s * 22.5, 15], [s * 30, 15], [s * 30, 9]]); muro([[s * 30, -9], [s * 30, -15], [s * 21.5, -15]]); for (let m = 18.75; m < 48; m += 7.5) { c.fillStyle = "#e8d7ab"; c.fillRect(x_(s * 22.5) - 5, y_(m + 1.6), 10, 4.2 * P); linea(x_(s * 22.5) - 3, y_(m + 1.6), x_(s * 22.5) - 3, y_(m + 5.8), 1); linea(x_(s * 22.5) + 3, y_(m + 1.6), x_(s * 22.5) + 3, y_(m + 5.8), 1); muro([[s * 22.5, m], [s * 25.4, m]], 6); }
    // pórticos del Nacimiento y la Pasión, con cuatro torres cada uno
    for (const m of [-12.6, -5, 5, 12.6]) { arco(x_(s * 35), y_(m), 3.6 * P, 3.6 * P, 0, TAU, 3.4, 0.85); arco(x_(s * 35), y_(m), 2.1 * P, 2.1 * P, 0, TAU, 1, 0.7); for (let k = 0; k < 12; k++) linea(x_(s * 35) + Math.cos(k * TAU / 12) * 2.1 * P, y_(m) + Math.sin(k * TAU / 12) * 2.1 * P, x_(s * 35) + Math.cos(k * TAU / 12) * 3.6 * P, y_(m) + Math.sin(k * TAU / 12) * 3.6 * P, 0.7, 0.6); } }
  // ábside con siete capillas
  for (let k = 0; k < 7; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 7, a0 = Math.PI + k * Math.PI / 7, r = 21.5; const cx = Math.cos(a) * r, cy = -15 + Math.sin(a) * r * 0.86; c.strokeStyle = TINTA(0.78); c.lineWidth = 6.5; c.beginPath(); c.arc(x_(cx), y_(cy), 4.7 * P, a - 1.75, a + 1.75); c.stroke(); for (const q of [-0.8, 0, 0.8]) { c.strokeStyle = "#e8d7ab"; c.lineWidth = 4; c.beginPath(); c.arc(x_(cx), y_(cy), 4.7 * P, a + q - 0.17, a + q + 0.17); c.stroke(); } linea(x_(0), y_(-15), x_(Math.cos(a0) * 19), y_(-15 + Math.sin(a0) * 16.5), 0.7, 0.45); }
  for (const r of [15, 7.5]) { c.setLineDash([5, 5]); c.strokeStyle = TINTA(0.5); c.lineWidth = 1; c.beginPath(); c.ellipse(x_(0), y_(-15), r * P, r * 0.86 * P, 0, Math.PI, TAU); c.stroke(); c.setLineDash([]); }
  // columnas cada 7,5 m con sus bóvedas en estrella
  const col = (a, b, r) => { const n = r > 1.3 ? 8 : 6; c.fillStyle = TINTA(0.88); c.beginPath(); for (let k = 0; k < n * 2; k++) { const q = k * Math.PI / n, z = r * P * (k % 2 ? 0.72 : 1); c.lineTo(x_(a) + Math.cos(q) * z, y_(b) + Math.sin(q) * z); } c.fill(); };
  const estrella = (a, b, w, h) => { for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [1, 0], [0, 1], [-1, 0]]) linea(x_(a), y_(b), x_(a + i * w), y_(b + j * h), 0.6, 0.42, 0.3); arco(x_(a), y_(b), 1.25 * P, 1.25 * P, 0, TAU, 0.8, 0.6); };
  for (let m = 15; m < 45; m += 7.5) { estrella(0, m + 3.75, 7.5, 3.75); for (const s of [-1, 1]) { estrella(s * 11.25, m + 3.75, 3.75, 3.75); estrella(s * 18.75, m + 3.75, 3.75, 3.75); } }
  for (const m of [-11.25, 11.25]) for (const s of [-1, 1]) for (const a of [11.25, 18.75, 26.25]) estrella(s * a, m, 3.75, 3.75); for (const s of [-1, 1]) for (const a of [11.25, 18.75, 26.25]) estrella(s * a, 0, 3.75, 7.5);
  for (let m = 15; m <= 45; m += 7.5) for (const a of [-15, -7.5, 7.5, 15]) col(a, m, Math.abs(a) < 10 && m === 15 ? 1.5 : 0.95);
  for (const m of [-15, -7.5, 7.5]) for (const a of [-22.5, -15, -7.5, 7.5, 15, 22.5]) col(a, m, Math.abs(a) === 7.5 && Math.abs(m) === 7.5 ? 1.55 : 0.95);
  for (const r of [7.1, 5.8]) arco(x_(0), y_(0), r * P, r * P, 0, TAU, 1.1, 0.7); for (let k = 0; k < 16; k++) linea(x_(0), y_(0), x_(Math.cos(k * TAU / 16) * 5.8), y_(Math.sin(k * TAU / 16) * 5.8), 0.6, 0.45);
  // fachada de la Gloria: nártex, capillas de esquina y columnata
  muro([[-22.5, 50], [-14, 50]], 8); muro([[-10.4, 50], [-4, 50]], 8); muro([[4, 50], [10.4, 50]], 8); muro([[14, 50], [22.5, 50]], 8);
  for (const s of [-1, 1]) { arco(x_(s * 33.5), y_(50.5), 6.6 * P, 6.6 * P, 0, TAU, 5.5, 0.8); arco(x_(s * 33.5), y_(50.5), 4 * P, 4 * P, 0, TAU, 1, 0.6); for (let k = 0; k < 8; k++) linea(x_(s * 33.5), y_(50.5), x_(s * 33.5 + Math.cos(k * TAU / 8) * 6), y_(50.5 + Math.sin(k * TAU / 8) * 6), 0.6, 0.45); for (const a of [7.6, 18.6]) { arco(x_(s * a), y_(55), 3.3 * P, 3.3 * P, 0, TAU, 3, 0.85); arco(x_(s * a), y_(55), 1.9 * P, 1.9 * P, 0, TAU, 0.9, 0.7); } }
  for (let a = -24.5; a <= 24.6; a += 7) col(a, 60.5, 1);
  // ESCALINATA y puente sobre la calle Mallorca
  const s0 = 62.5, tinte = (y, h) => { c.fillStyle = "rgba(168,62,34,0.13)"; c.fillRect(x_(-30), y_(y), 60 * P, h * P); };
  tinte(s0, 20.5); for (let k = 0; k <= 5; k++) linea(x_(-30), y_(s0 + k * 0.8), x_(30), y_(s0 + k * 0.8), 0.9, 0.75, 0.3);
  for (let k = 0; k <= 9; k++) linea(x_(-30 - k * 0.55), y_(76 + k * 0.72), x_(30 + k * 0.55), y_(76 + k * 0.72), 0.9, 0.78, 0.3);
  for (const s of [-1, 1]) linea(x_(s * 30), y_(s0), x_(s * 30), y_(76), 2, 0.85);
  for (const y of [67.8, 75]) { for (const s of [-1, 1]) linea(x_(s * 30), y_(y), x_(s * 82), y_(y), 1.5, 0.8); traz(x_(-30), y_(y), x_(30), y_(y), 0.55); }
  texto("Calle de Mallorca", x_(-57), y_(72.6), 21); texto("Calle de Mallorca", x_(57), y_(72.6), 21); texto("ESCALINATA", x_(0), y_(72.8), 25, 0.92, "center", 0, "bold ");
  // rótulos
  texto("Fachada de la Gloria", x_(64), y_(61.5), 21, 0.85); linea(x_(46.5), y_(60.3), x_(28), y_(60.3), 0.9, 0.6);
  texto("Fachada de la Pasión", x_(-60), y_(0), 21, 0.85, "center", -Math.PI / 2); texto("Fachada del Nacimiento", x_(60), y_(0), 21, 0.85, "center", Math.PI / 2);
  texto("Ábside", x_(0), y_(-49), 21); texto("Alzado", X(-66), Y(1), 25); texto("Planta", x_(-66), y_(-41), 25);
  texto("TEMPLO DE LA SAGRADA FAMILIA", CX, 98, 39, 0.92, "center", 0, "bold "); 
  // rosa del norte y escala gráfica (el eje del templo mira al noroeste)
  { const x = 940, y = 1175; arco(x, y, 32, 32, 0, TAU, 1.1, 0.75); c.save(); c.translate(x, y); c.rotate(Math.PI / 4); relleno([[0, -44], [8, 0], [0, 7], [-8, 0]], TINTA(0.8)); pluma([[0, 44], [8, 0], [-8, 0], [0, 44]], 1.1); texto("N", 0, -50, 21, 0.9, "center", -Math.PI / 4); c.restore(); }
  { const x = 70, y = 1862; for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? "rgba(255,248,225,0.5)" : TINTA(0.8); c.fillRect(x + k * 10 * P, y - 12, 10 * P, 8); c.strokeStyle = TINTA(0.8); c.lineWidth = 1; c.strokeRect(x + k * 10 * P, y - 12, 10 * P, 8); if (k % 2 === 0) texto(String(k * 10), x + k * 10 * P, y - 18, 14, 0.8); } texto("50 m", x + 50 * P, y - 18, 14, 0.8); }
  // ---------- desgaste: dobleces, manchas y borde quemado ----------
  for (const y of [H * 0.253, H * 0.517, H * 0.757]) { g = c.createLinearGradient(0, y - 15, 0, y + 15); g.addColorStop(0, "rgba(80,48,20,0)"); g.addColorStop(0.46, "rgba(80,48,20,0.2)"); g.addColorStop(0.52, "rgba(255,250,230,0.42)"); g.addColorStop(1, "rgba(255,250,230,0)"); c.fillStyle = g; c.fillRect(0, y - 15, W, 30); }
  g = c.createLinearGradient(W * 0.33 - 13, 0, W * 0.33 + 13, 0); g.addColorStop(0, "rgba(80,48,20,0)"); g.addColorStop(0.46, "rgba(80,48,20,0.15)"); g.addColorStop(0.54, "rgba(255,250,230,0.3)"); g.addColorStop(1, "rgba(255,250,230,0)"); c.fillStyle = g; c.fillRect(W * 0.33 - 13, 0, 26, H);
  for (const [x, y, r] of [[930, 1700, 78], [150, 330, 56]]) { for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(120,70,25,${0.12 - k * 0.03})`; c.lineWidth = 3 + k * 4; c.beginPath(); c.ellipse(x, y, r + k, r * 0.95 + k, 0.3, k, k + 5.3); c.stroke(); } }
  for (let i = 0; i < 420; i++) { const l = Math.floor(R() * 4), u = R(), r = 8 + R() * R() * 60, x = l < 2 ? u * W : l === 2 ? 0 : W, y = l === 0 ? 0 : l === 1 ? H : u * H; g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(66,36,14,0.15)"); g.addColorStop(1, "rgba(90,50,20,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
}
