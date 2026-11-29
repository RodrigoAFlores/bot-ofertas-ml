// OVNI en Kelly County (cerca del Starlet Motel). Mezcla: mapa real + escenas ilustradas.
const DUR_ANIM = 24.5;
window.TITULO = 'EL OVNI DE GTA 6';
const PG  = [432, 683];   // Port Gellhorn
const OV  = [494, 690];   // camino cerca del Starlet Motel (referencial)
window.K = [
  [0, 690, 935, 1.08], [2.8, 690, 935, 1.08], [5, 520, 720, 2.2], [7, 465, 690, 4.4], [24.5, 465, 690, 4.4],
];
function noche(t) { cielo('#0b0626', '#2a0f4f', '#5a1f6e', 80); montes(1250, '#170a30', 120, 2); }

function drawAnim(t) {
  performance_t = t; camera(t); drawMap();
  // 0. gancho ilustrado
  ilus(t, -1, 2.7, (k) => {
    noche(t); calle(1330); palmera(120, 1340, 1.2); palmera(980, 1340, 1.0);
    sedan(540, 1300, 1.4, '#8aa0b8', true, true);
    ovni(540, 640 + Math.sin(t * 2) * 20, 1.3, .6 + .4 * Math.sin(t * 5));
    tituloG('TE ABDUCE UN', 'OVNI EN GTA 6 👽', CYAN, seg(t, 0, .4));
    etiquetaG('🏆 + TROFEO', 540, 1560, '#ffd23e', '#1a0a2a', seg(t, .8, 1.2), 50, -.04);
  });
  zona(t, 2.6, 6.8, 'KELLY COUNTY', 'Al este de Port Gellhorn · Starlet Motel', OV);
  if (t >= 6.6 && t < 10.5) {
    header(seg(t, 6.6, 7.2) * (1 - seg(t, 10, 10.4)));
    night(seg(t, 7, 7.6));
    pin(PG, GOLD, seg(t, 7, 7.4) * (1 - seg(t, 9.6, 10)), 'PORT GELLHORN', t);
    route([PG, [462, 682], OV], seg(t, 7.4, 9.4), CYAN);
    { const [ux, uy] = S(OV); const k = outBack(seg(t, 9.2, 9.8)); if (k > 0) ovni(ux, uy - 160, .45 * k, .8); }
    clock('2:00 AM', seg(t, 7.6, 8) * (1 - seg(t, 9.8, 10.2)));
    stepCard(1, 'Ve después de las 2 AM', '¡Y ve solo!', seg(t, 7.2, 10));
  }
  // 2. auto abandonado
  ilus(t, 10, 12.9, (k) => {
    noche(t); calle(1330); pino(130, 1330, 1.2, '#0c1f2a'); pino(960, 1330, 1.4, '#0c1f2a');
    sedan(540, 1290, 1.5, '#8aa0b8', true, true);
    tituloG('PASO 2', 'EL AUTO ABANDONADO', GOLD);
    etiquetaG('🚪 puertas abiertas', 330, 1530, '#ffffff', '#1a0a2a', seg(t, 10.8, 11.2), 40, -.05);
    etiquetaG('💡 luces parpadeando', 740, 1640, '#ffd23e', '#1a0a2a', seg(t, 11.4, 11.8), 40, .04);
  });
  // 3. mira arriba
  ilus(t, 13, 15.9, (k) => {
    noche(t); calle(1330); sedan(540, 1290, 1.2, '#8aa0b8', true, true);
    const y = lerp(-300, 620, ease(seg(t, 13.6, 15)));
    ovni(540, y + Math.sin(t * 2) * 15, 1.4, seg(t, 14.6, 15.4));
    tituloG('PASO 3', 'MIRA HACIA ARRIBA 👀', CYAN);
  });
  // 4. abducción + trofeo
  ilus(t, 16, 18.9, (k) => {
    noche(t); calle(1330);
    ovni(540, 560 + Math.sin(t * 2) * 15, 1.4, 1);
    const up = ease(seg(t, 16.2, 17.4));
    x.save(); x.globalAlpha *= 1 - seg(t, 17.2, 17.5); x.fillStyle = '#1a0a2a';
    const jy = lerp(1300, 760, up); x.beginPath(); x.arc(540, jy - 120, 30, 0, 7); x.fill(); rr(510, jy - 90, 60, 110, 20); x.fill(); x.restore();
    const tk = outBack(seg(t, 17.4, 18));
    if (tk > 0) { trofeo(540, 1180, 2.2 * tk); }
    tituloG('PASO 4', 'DÉJATE LLEVAR', GOLD);
    etiquetaG('“LA VERDAD ESTÁ AHÍ FUERA”', 540, 1520, '#d7914a', '#1a0a2a', seg(t, 17.8, 18.2), 40);
  });
  // 5. al azar
  ilus(t, 19, 22.3, (k) => {
    noche(t); montes(1500, '#120826', 100, 5);
    const lunas = ['🌑', '🌒', '🌓', '🌔', '🌕'];
    lunas.forEach((m, i) => { x.save(); x.globalAlpha *= seg(t, 19.4 + i * .25, 19.7 + i * .25); x.font = `130px ${FR}`; x.textAlign = 'center'; x.fillText(m, 140 + i * 200, 900); x.restore(); });
    tituloG('¡OJO!', 'ES UN EVENTO AL AZAR 🎲', CYAN);
    etiquetaG('Si no aparece… vuelve otra noche', 540, 1180, '#ffffff', '#1a0a2a', seg(t, 20.2, 20.6), 42);
  });
  ilus(t, 22.3, 30, () => { noche(t); calle(1330); ovni(540, 600, 1.1, .5); });
  cierre(t, 22.4);
}
function drawCover() {
  performance_t = 1.3; noche(0); calle(1330); palmera(110, 1340, 1.2); palmera(990, 1340, 1.0);
  sedan(540, 1300, 1.5, '#8aa0b8', true, false); ovni(540, 760, 1.6, 1);
  trofeo(900, 1150, 1.2);
  portadaArriba('TE ABDUCE', 'UN OVNI 👽', ['#e8fff4', '#3dff7a', '#0f9e4a'], 200, 180);
  portadaAbajo('+ TROFEO SECRETO', 'Kelly County · después de las 2 AM', 'Paso a paso 📍');
}
