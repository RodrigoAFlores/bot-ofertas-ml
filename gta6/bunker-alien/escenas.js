// Búnker alien en el Abandoned Site (sur de Hamlet, noreste de Cottonmouth Lake). Mapa + escenas ilustradas.
const DUR_ANIM = 24.5;
window.TITULO = 'EL BÚNKER ALIEN';
const HAM = [762, 1292], SITE = [745, 1405];
window.K = [[0, 690, 935, 1.08], [2.8, 690, 935, 1.08], [5, 760, 1300, 2.2], [7, 752, 1350, 3.8], [24.5, 752, 1350, 3.8]];
function noche(t) { cielo('#06101a', '#0d2a2a', '#1d4a3a', 70); montes(1200, '#0b1d1d', 90, 4); pantano(1380); for (let i = 0; i < 4; i++) pino(80 + i * 320, 1390, .9 + (i % 2) * .2, '#081515'); }
function lab(t, luz = 1) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1418'); g.addColorStop(1, '#16262b'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(61,255,122,.08)'; x.lineWidth = 3; for (let i = 0; i < 20; i++) { x.beginPath(); x.moveTo(0, 300 + i * 90); x.lineTo(W, 300 + i * 90); x.stroke(); }
  if (luz > 0) { const l = x.createRadialGradient(540, 900, 0, 540, 900, 900); l.addColorStop(0, `rgba(61,255,122,${.25 * luz})`); l.addColorStop(1, 'rgba(61,255,122,0)'); x.fillStyle = l; x.fillRect(0, 0, W, H); }
}
function drawAnim(t) {
  performance_t = t; camera(t); drawMap();
  ilus(t, -1, 2.7, () => {
    noche(t); puertaBunker(540, 1380, 1.2);
    x.save(); x.globalAlpha *= .6 + .4 * Math.sin(t * 4); x.fillStyle = '#3dff7a'; x.shadowColor = '#3dff7a'; x.shadowBlur = 30;
    x.beginPath(); x.ellipse(500, 1180, 22, 12, -.4, 0, 7); x.fill(); x.beginPath(); x.ellipse(580, 1180, 22, 12, .4, 0, 7); x.fill(); x.restore();
    tituloG('UN BÚNKER', 'CON UN ALIEN 👽', P.verde, seg(t, 0, .4));
  });
  zona(t, 2.6, 6.8, 'ABANDONED SITE', 'Sur de Hamlet · cerca de Cottonmouth Lake', SITE);
  if (t > 4.4 && t < 7.4) {
    const a = 1 - seg(t, 6.8, 7.3);
    x.save(); x.globalAlpha *= a; route([HAM, [770, 1330], [756, 1372], SITE], seg(t, 4.6, 6.4), CYAN); x.restore();
  }
  ilus(t, 6.9, 9.9, () => {
    noche(t); puertaBunker(400, 1400, 1.0); teclado(870, 1100, .9);
    tituloG('PASO 1', 'BUSCA ESTA PUERTA', P.verde);
    etiquetaG('🟩 teclado verde', 820, 1420, '#3dff7a', '#06230f', seg(t, 8, 8.4), 40, .04);
  });
  ilus(t, 10, 12.9, () => {
    lab(t, .3); const code = '2314'; const n = Math.floor(seg(t, 10.3, 11.6) * 4.99);
    teclado(540, 900, 1.6, code.slice(0, n), n >= 4);
    tituloG('PASO 2', 'MARCA 2314', P.verde);
    const a = seg(t, 11.9, 12.3);
    x.save(); x.globalAlpha *= a; for (let i = 0; i < 4; i++) { const c = [2, 3, 1, 4][i]; for (let j = 0; j < c; j++) { x.fillStyle = '#7ff9ff'; x.shadowColor = '#7ff9ff'; x.shadowBlur = 15; rr(170 + i * 200 + j * 26, 1420, 16, 70, 6); x.fill(); } } x.restore();
    etiquetaG('¿No abre? Cuenta las barras de luz del sueño', 540, 1600, '#ffffff', '#1a0a2a', a, 34);
  });
  ilus(t, 13, 15.9, () => {
    const on = seg(t, 14.2, 14.5);
    lab(t, on);
    x.save(); x.translate(540, 1050); x.fillStyle = '#2a3a40'; rr(-300, -200, 600, 400, 24); x.fill();
    for (let i = 0; i < 8; i++) { x.fillStyle = on > .5 ? (i % 3 ? '#3dff7a' : '#ffd23e') : '#334'; x.beginPath(); x.arc(-220 + i * 63, -120, 20, 0, 7); x.fill(); }
    x.fillStyle = '#1a2328'; rr(-230, -60, 460, 200, 16); x.fill();
    x.fillStyle = on > .5 ? '#3dff7a' : '#555'; x.font = `700 64px ${FR}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(on > .5 ? 'ENERGÍA ✓' : 'SIN ENERGÍA', 0, 40);
    x.restore();
    tituloG('PASO 3', 'RESTAURA LA ENERGÍA ⚡', GOLD);
    etiquetaG('⬇️ Baja en el ascensor', 540, 1480, '#ffffff', '#1a0a2a', seg(t, 13.4, 13.8), 42);
  });
  ilus(t, 16, 18.9, () => {
    lab(t, 1); alien(420, 1150, 1.6, t > 17.2); leche(760, 1180, 1.3);
    if (t > 17.2) { x.save(); x.font = `90px ${FR}`; x.globalAlpha *= seg(t, 17.2, 17.6); x.fillText('💚', 560, 820 - (t - 17.2) * 40); x.fillText('💚', 280, 860 - (t - 17.2) * 30); x.restore(); }
    tituloG('PASO 4', 'DALE LECHE AL ALIEN 🥛', P.verde);
    etiquetaG('…y sácalo de ahí', 540, 1560, '#3dff7a', '#06230f', seg(t, 17.4, 17.8), 46);
  });
  ilus(t, 19, 22.3, () => {
    lab(t, .6);
    barra(180, 820, 720, seg(t, 19.6, 20.4) * .95, '#ff5f6d', '❤️ VIDA');
    barra(180, 1020, 720, seg(t, 20.0, 20.8) * .9, '#ffd23e', '⚡ RESISTENCIA');
    barra(180, 1220, 720, seg(t, 20.4, 21.2) * .92, '#7ff9ff', '🎯 CONCENTRACIÓN');
    tituloG('EL PREMIO', 'MEJORAS PARA SIEMPRE', P.verde);
    etiquetaG('Para Jason, permanente', 540, 1480, '#ffffff', '#1a0a2a', seg(t, 21, 21.4), 42);
  });
  ilus(t, 22.3, 30, () => { lab(t, 1); alien(540, 1150, 1.4, true); });
  cierre(t, 22.4);
}
function drawCover() {
  performance_t = 1; noche(0); puertaBunker(540, 1420, 1.15);
  x.save(); x.fillStyle = '#3dff7a'; x.shadowColor = '#3dff7a'; x.shadowBlur = 40;
  x.beginPath(); x.ellipse(470, 1180, 30, 16, -.4, 0, 7); x.fill(); x.beginPath(); x.ellipse(610, 1180, 30, 16, .4, 0, 7); x.fill(); x.restore();
  teclado(880, 980, .8, '2314', true);
  portadaArriba('BÚNKER', 'ALIEN 👽', ['#e8fff4', '#3dff7a', '#0f9e4a'], 220, 200);
  portadaAbajo('CÓDIGO: 2314', 'Abandoned Site · sur de Hamlet', 'Premio para siempre ❤️⚡');
}
