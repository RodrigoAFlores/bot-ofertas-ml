// Meteorito en el Mount Kalaga National Park (campamento al sur de la represa Dawson). Mapa + escenas ilustradas.
const DUR_ANIM = 24.5;
window.TITULO = 'EL METEORITO';
const AUTOPISTA = [770, 494], SENDERO = [752, 474], CAMP = [728, 452], REPRESA = [747, 410];
window.K = [[0, 690, 935, 1.08], [2.8, 690, 935, 1.08], [5, 700, 500, 2.0], [7, 745, 455, 4.4], [24.5, 745, 455, 4.4]];
function bosque(t) {
  cielo('#07061e', '#1d0b3a', '#3b1560', 90);
  montes(1050, '#160b2e', 220, 1); montes(1250, '#0f1e2a', 140, 3);
  for (let i = 0; i < 6; i++) pino(60 + i * 200 + (i % 2) * 40, 1420 + (i % 2) * 30, 1.1 + (i % 3) * .15, '#0a1a22');
  x.fillStyle = '#0d1a1f'; x.fillRect(0, 1430, W, H - 1430);
}
function drawAnim(t) {
  performance_t = t; camera(t); drawMap();
  ilus(t, -1, 2.7, () => {
    bosque(t);
    const k = ease(seg(t, 0, 1.8));
    const mx = lerp(1150, 560, k), my = lerp(-100, 1260, k);
    x.save(); x.strokeStyle = 'rgba(220,150,255,.6)'; x.lineWidth = 30; x.lineCap = 'round'; x.beginPath(); x.moveTo(mx + 260, my - 420); x.lineTo(mx, my); x.stroke(); x.restore();
    meteoro(mx, my, 1.1, 1);
    if (t > 1.8) { humo(560, 1300, 1.2); x.save(); x.globalAlpha *= 1 - seg(t, 1.8, 2.3); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.restore(); }
    tituloG('CAYÓ UN', 'METEORITO ☄️', P.morado, seg(t, 0, .4));
    etiquetaG('¡Y TE LO PUEDES LLEVAR!', 540, 1620, '#ffd23e', '#1a0a2a', seg(t, 1.2, 1.6), 44, -.03);
  });
  zona(t, 2.6, 6.8, 'MOUNT KALAGA', 'National Park · Lummox County', CAMP);
  if (t >= 6.6 && t < 10.5) {
    header(seg(t, 6.6, 7.2) * (1 - seg(t, 10, 10.4)), window.TITULO, 'GTA 6 · EASTER EGG');
    pin(AUTOPISTA, GOLD, seg(t, 7, 7.4) * (1 - seg(t, 9.6, 10)), 'I-297', t);
    route([AUTOPISTA, SENDERO, CAMP], seg(t, 7.4, 9.4), CYAN);
    etiqueta(REPRESA, 'REPRESA DAWSON (aprox.)', 0, -40, WHITE, seg(t, 7.8, 8.2));
    { const [cx, cy] = S(CAMP); const k = outBack(seg(t, 9.2, 9.8)); if (k > 0) { carpa(cx, cy + 10, .4 * k, '#ff8a3d'); humo(cx + 40, cy, .25); } }
    stepCard(1, 'Campamento al sur de la represa', 'Lado este del monte', seg(t, 7.2, 10));
  }
  ilus(t, 10, 12.9, () => {
    bosque(t); carpa(250, 1430, 1.1, '#ff8a3d'); carpa(860, 1440, .9, '#3d8aff');
    humo(560, 1380, 1.3); meteoro(560, 1400, .9, .9 + .1 * Math.sin(t * 6));
    tituloG('PASO 2', 'VE DE NOCHE 🌙', P.morado);
    etiquetaG('💜 brilla y suelta humo morado', 540, 1640, '#ffffff', '#1a0a2a', seg(t, 11, 11.4), 40);
  });
  ilus(t, 13, 15.9, () => {
    bosque(t);
    x.fillStyle = '#05080b'; x.beginPath(); x.ellipse(540, 1450, 330, 90, 0, 0, 7); x.fill();
    const up = ease(seg(t, 13.8, 14.8));
    humo(540, 1440, 1);
    meteoro(540, lerp(1430, 980, up), 1.4 + .3 * up, 1);
    tituloG('PASO 3', 'ENTRA Y TÓMALO', P.morado);
    etiquetaG('+1 METEORITO', 540, 1680, '#b04bff', '#ffffff', seg(t, 14.8, 15.2), 52, -.03);
  });
  ilus(t, 16, 18.9, () => {
    bosque(t); carpa(780, 1440, 1.1, '#3d8aff');
    telefono(380, 1100, 1.4, seg(t, 16.6, 17));
    if (t > 17.2) { x.save(); x.globalAlpha *= seg(t, 17.2, 17.8) * .7; ovni(760, 560, .55, .3); x.restore(); }
    tituloG('PASO 4', 'LA GRABACIÓN 📞', CYAN);
    etiquetaG('En el campamento de al lado', 540, 1620, '#ffffff', '#1a0a2a', seg(t, 16.8, 17.2), 40);
  });
  ilus(t, 19, 22.3, () => {
    bosque(t); carpa(290, 1430, 1.1, '#ff8a3d'); carpa(790, 1430, 1.1, '#3d8aff');
    x.save(); x.font = `700 200px ${FR}`; x.textAlign = 'center'; x.fillStyle = '#ffd23e';
    x.globalAlpha *= seg(t, 19.4, 19.8); x.fillText('?', 290, 1180); x.globalAlpha = seg(t, 19.8, 20.2); x.fillText('?', 790, 1180); x.restore();
    tituloG('¡OJO!', 'REVISA LOS 2 CAMPAMENTOS', GOLD);
    etiquetaG('Las guías no coinciden', 540, 1640, '#ffffff', '#1a0a2a', seg(t, 20.2, 20.6), 42);
  });
  ilus(t, 22.3, 30, () => { bosque(t); humo(540, 1400, 1); meteoro(540, 1400, .8, 1); });
  cierre(t, 22.4);
}
function drawCover() {
  performance_t = 1; bosque(0); carpa(230, 1440, 1.1, '#ff8a3d');
  x.save(); x.strokeStyle = 'rgba(220,150,255,.55)'; x.lineWidth = 34; x.lineCap = 'round'; x.beginPath(); x.moveTo(980, 420); x.lineTo(640, 1000); x.stroke(); x.restore();
  humo(600, 1300, 1.3); meteoro(600, 1180, 1.8, 1);
  portadaArriba('CAYÓ UN', 'METEORITO', ['#f3e0ff', '#c77dff', '#7b2cbf'], 200, 190);
  portadaAbajo('¡Y TE LO LLEVAS! ☄️', 'Mount Kalaga · de noche', 'Paso a paso 📍');
}
