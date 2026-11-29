// Auto homenaje a Paul Walker en Vespucci Island (Rialto Islands, Vice City). Mapa + escenas ilustradas.
const DUR_ANIM = 24.5;
window.TITULO = 'EL AUTO DE PAUL WALKER';
const DT = [968, 916], MID = [1030, 907], VES = [1058, 915];
window.K = [[0, 690, 935, 1.08], [2.8, 690, 935, 1.08], [5, 980, 880, 2.0], [7, 1015, 912, 4.6], [24.5, 1015, 912, 4.6]];
function garaje(t, abierto = 1) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b1640'); g.addColorStop(1, '#4a2560'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#3a2350'; x.fillRect(0, 1350, W, H - 1350);
  x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 4; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * 100, 1350); x.lineTo(i * 140 - 280, H); x.stroke(); }
  // luz colgante
  x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(540, 520, 18, 0, 7); x.fill();
  const l = x.createRadialGradient(540, 520, 0, 540, 900, 800); l.addColorStop(0, 'rgba(255,233,168,.35)'); l.addColorStop(1, 'rgba(255,233,168,0)');
  x.fillStyle = l; x.fillRect(0, 400, W, 1200);
  // repisas con herramientas
  x.fillStyle = '#5b3a2a'; x.fillRect(60, 760, 260, 16); x.fillRect(760, 700, 260, 16);
  x.fillStyle = '#ff8a3d'; rr(90, 700, 90, 60, 8); x.fill(); x.fillStyle = '#3dff7a'; rr(800, 640, 60, 60, 8); x.fill();
}
function drawAnim(t) {
  performance_t = t; camera(t); drawMap();
  ilus(t, -1, 2.7, () => {
    garaje(t); eclipse(540, 1250, 1.7);
    tituloG('EL AUTO DE', 'PAUL WALKER 🚗', P.verde, seg(t, 0, .4));
    etiquetaG('RÁPIDO Y FURIOSO', 540, 1560, '#2b7cff', '#ffffff', seg(t, .8, 1.2), 48, -.04);
  });
  zona(t, 2.6, 6.8, 'VICE CITY', 'Vespucci Island · Rialto Islands', VES);
  if (t >= 6.6 && t < 10.5) {
    header(seg(t, 6.6, 7.2) * (1 - seg(t, 10, 10.4)), window.TITULO, 'GTA 6 · EASTER EGG');
    pin(DT, GOLD, seg(t, 7, 7.4) * (1 - seg(t, 9.6, 10)), 'INICIO', t);
    route([DT, MID, VES], seg(t, 7.4, 9.4), CYAN);
    house(VES, 1.2 * outBack(seg(t, 9.2, 9.8)));
    etiqueta(VES, 'GARAJE DE LA VILLA', 0, -110, GOLD, seg(t, 9.4, 9.8));
    stepCard(1, 'Cruza a Vespucci Island', 'Busca el garaje de una villa', seg(t, 7.2, 10));
  }
  ilus(t, 10, 12.9, () => {
    garaje(t); eclipse(540, 1250, 1.8);
    tituloG('PASO 2', 'EL ECLIPSE VERDE', P.verde);
    etiquetaG('MAIBATSU PENUMBRA', 540, 1560, '#ffffff', '#1a0a2a', seg(t, 11.4, 11.8), 46, .03);
    etiquetaG('〰 rayas azules', 300, 900, '#2b7cff', '#ffffff', seg(t, 10.8, 11.2), 40, -.05);
  });
  ilus(t, 13, 15.9, (k) => {
    garaje(t); eclipse(540, 1250, 1.8);
    // vidrio roto tachado vs ganzua
    const a1 = seg(t, 13.4, 13.8), a2 = seg(t, 14.6, 15);
    x.save(); x.globalAlpha *= a1; x.translate(300, 820);
    x.fillStyle = '#bfe6ff'; rr(-110, -80, 220, 160, 14); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(-20, -10); x.lineTo(-90, -70); x.moveTo(-20, -10); x.lineTo(60, -70); x.moveTo(-20, -10); x.lineTo(80, 60); x.moveTo(-20, -10); x.lineTo(-70, 70); x.stroke();
    x.strokeStyle = '#ff2b2b'; x.lineWidth = 18; x.beginPath(); x.moveTo(-120, -90); x.lineTo(120, 90); x.moveTo(120, -90); x.lineTo(-120, 90); x.stroke();
    x.restore();
    etiquetaG('🚨 salta la alarma', 300, 960, '#ff4d6d', '#ffffff', a1, 36, -.04);
    x.save(); x.globalAlpha *= a2; x.translate(790, 820);
    x.strokeStyle = '#d0d6de'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(-90, 60); x.lineTo(60, -60); x.lineTo(80, -40); x.stroke();
    x.fillStyle = '#3dff7a'; x.font = `700 130px ${FR}`; x.textAlign = 'center'; x.fillText('✓', 60, 90);
    x.restore();
    etiquetaG('Usa la ganzúa (cap. 2)', 790, 960, '#3dff7a', '#06230f', a2, 36, .04);
    tituloG('PASO 3', 'NO ROMPAS EL VIDRIO', '#ff6b6b');
  });
  ilus(t, 16, 18.9, () => {
    garaje(t);
    // maletero abierto visto desde atras
    x.save(); x.translate(540, 1200);
    x.fillStyle = '#25c46a'; rr(-330, -120, 660, 260, 40); x.fill();
    x.fillStyle = '#1a1a22'; rr(-260, -100, 520, 150, 20); x.fill();
    const ab = ease(seg(t, 16.2, 16.8));
    x.fillStyle = '#1fa95b'; x.save(); x.translate(0, -110); x.scale(1, 1 - ab * 1.9); rr(-300, -10, 600, 130, 30); x.fill(); x.restore();
    x.fillStyle = '#ff2d2d'; rr(-320, 0, 70, 40, 10); x.fill(); rr(250, 0, 70, 40, 10); x.fill();
    x.fillStyle = '#1b1b24'; x.fillRect(-300, 140, 120, 60); x.fillRect(180, 140, 120, 60);
    x.restore();
    serpiente(540, 1120, 1.6, outBack(seg(t, 16.9, 17.4)));
    if (t > 17) etiquetaG('¡SSSSS! 🐍', 540, 640, '#3dff7a', '#06230f', seg(t, 17, 17.2), 70, .06 * Math.sin(t * 30) * (1 - seg(t, 17, 17.8)));
    tituloG('PASO 4', 'ABRE EL MALETERO', GOLD);
    etiquetaG('Guiño a Toy Story', 540, 1560, '#ffffff', '#1a0a2a', seg(t, 17.8, 18.2), 44);
  });
  ilus(t, 19, 22.3, () => {
    garaje(t); eclipse(540, 1250, 1.7);
    const k = outBack(seg(t, 19.6, 20.2));
    if (k > 0) { x.save(); x.translate(540, 800); x.scale(k, k); x.fillStyle = '#3dff7a'; rr(-260, -70, 520, 140, 70); x.fill(); x.fillStyle = '#06230f'; x.font = `700 64px ${FR}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('REGISTRADO ✓', 0, 4); x.restore(); }
    tituloG('¡Y QUEDA', 'TUYO! 🔑', P.verde);
    etiquetaG('Regístralo como vehículo personal', 540, 1560, '#ffffff', '#1a0a2a', seg(t, 20.4, 20.8), 38);
  });
  ilus(t, 22.3, 30, () => { garaje(t); eclipse(540, 1250, 1.5); });
  cierre(t, 22.4);
}
function drawCover() {
  performance_t = 1; garaje(0); eclipse(540, 1180, 1.9); serpiente(800, 1060, 1.1, 1);
  portadaArriba('EL AUTO DE', 'PAUL WALKER', ['#e8fff4', '#3dff7a', '#0f9e4a'], 190, 170);
  sello(300, 700, 56, -.07, '#2b7cff', 'RÁPIDO Y FURIOSO');
  portadaAbajo('ESTÁ EN GTA 6 🚗', 'Vespucci Island · con sorpresa 🐍', 'Paso a paso 📍');
}
