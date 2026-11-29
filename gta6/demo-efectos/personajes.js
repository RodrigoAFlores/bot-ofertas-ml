// Personajes estilo "línea a mano + colores planos" (rough.js). Requiere x (contexto 2D), rc (rough.canvas), op() y TINTA.
// Opciones: dir (1 derecha / -1 izquierda), perfil (true = perfil completo), camina, sentada, habla,
// pose: 'cruza' | 'apunta' | 'entrega' | 'saluda' | 'teclea', carga (color carpeta), mochila, correa, maletin,
// falda, pantalon, ropa, capucha, pelo ('cola' | 'gorro' | 'liso' | 'moño'), colorPelo, zapato, sonrie, ceja, inclina.
function persona(px, py, s, o) {
  SEED = o.seed;
  const t = o.t || 0, d = o.dir || 1, paso = o.camina ? Math.sin(t * 8) : 0;
  const bob = o.camina ? Math.abs(Math.cos(t * 8)) * 10 : Math.sin(t * 2 + o.seed) * 2;
  const P = (fill, e = {}) => op(fill, { strokeWidth: 3.6, roughness: .9, bowing: .8, ...e });
  const sentada = !!o.sentada, cadera = sentada ? -210 : -300;   // altura de la cadera
  x.save(); x.translate(px, py); x.scale(s, s);
  x.fillStyle = 'rgba(40,50,80,.18)'; x.beginPath(); x.ellipse(10, 4, 90, 16, 0, 0, 7); x.fill();
  x.translate(0, -bob);
  // ----- piernas -----
  if (sentada) {
    for (const lx of [-14, 18]) { rc.curve([[lx, cadera + 10], [lx + d * 90, cadera + 20], [lx + d * 120, cadera + 30]], P(null, { strokeWidth: 4.5 })); rc.line(lx + d * 120, cadera + 30, lx + d * 116, -8, P(null, { strokeWidth: 4.5 })); rc.ellipse(lx + d * 130, -4, 46, 18, P(o.zapato || '#3b3b3b', { strokeWidth: 2.4 })); }
  } else {
    const pie = (lx, adelante) => { const fx = lx + adelante * 34; rc.curve([[lx, -270], [lx + adelante * 14, -140], [fx, -8]], P(null, { strokeWidth: 4.5 })); rc.ellipse(fx + d * 12, -4, 46, 18, P(o.zapato || '#3b3b3b', { strokeWidth: 2.4 })); };
    pie(-16, paso); pie(16, -paso);
  }
  const Y = sentada ? 90 : 0;   // todo el cuerpo baja al sentarse
  x.translate(0, Y);
  if (o.mochila) { rc.rectangle(-d * 40 - 45, -480, 90, 170, P(o.mochila)); rc.rectangle(-d * 40 - 32, -400, 64, 60, P(o.mochila, { strokeWidth: 2.2 })); }
  if (o.falda) sentada ? rc.polygon([[-52, -310], [52, -310], [52 + d * 90, -270], [-30 + d * 90, -250]], P(o.falda)) : rc.polygon([[-52, -310], [52, -310], [78, -150], [-78, -150]], P(o.falda));
  if (o.pantalon) sentada ? rc.polygon([[-50, -320], [50, -320], [50 + d * 100, -290], [-20 + d * 100, -260]], P(o.pantalon)) : rc.polygon([[-50, -320], [50, -320], [46, -230], [6, -228], [0, -250], [-6, -228], [-46, -230]], P(o.pantalon));
  // ----- torso -----
  const ropa = o.ropa;
  rc.path(`M -48 -470 Q -62 -400 -56 -305 L 56 -305 Q 62 -400 48 -470 Q 0 -490 -48 -470 Z`, P(ropa));
  rc.path(`M -14 -478 Q 0 -455 14 -478`, P(null, { strokeWidth: 2.6 }));
  if (o.capucha) rc.path(`M -40 -478 Q -60 -520 -20 -530 L 20 -530 Q 60 -520 40 -478`, P(ropa, { strokeWidth: 3 }));
  rc.line(-30, -350, 30, -352, P(null, { strokeWidth: 2, stroke: 'rgba(0,0,0,.35)' }));
  if (o.correa) rc.line(-d * 46, -468, d * 52, -318, P(null, { strokeWidth: 6, stroke: o.correa }));
  // ----- brazos -----
  const manga = lado => rc.polygon([[lado * 44, -470], [lado * 64, -460], [lado * 70, -410], [lado * 50, -404]], P(ropa, { strokeWidth: 3 }));
  const brazo = (lado, pts) => { manga(lado); rc.curve([[lado * 60, -410], ...pts], P(null, { strokeWidth: 4.2 })); const [hx, hy] = pts[pts.length - 1]; rc.circle(hx, hy, 22, P('#ffffff', { strokeWidth: 2.6 })); return [hx, hy]; };
  const sw = paso * 22, pose = o.pose;
  let manoCarga = null;
  if (pose === 'cruza') {
    manga(-1); manga(1);
    rc.curve([[-60, -410], [-30, -370], [40, -380]], P(null, { strokeWidth: 4.2 })); rc.curve([[60, -410], [30, -360], [-40, -372]], P(null, { strokeWidth: 4.2 }));
    rc.circle(40, -380, 22, P('#ffffff', { strokeWidth: 2.6 })); rc.circle(-40, -372, 22, P('#ffffff', { strokeWidth: 2.6 }));
  } else if (pose === 'teclea') {
    const k = Math.sin(t * 18) * 6;
    brazo(-1, [[-40 + d * 50, -360], [d * 90 - 20, -330 + k]]); brazo(1, [[40 + d * 50, -360], [d * 110 + 20, -330 - k]]);
  } else {
    brazo(-1, pose === 'cruza' ? [] : [[-74 - sw * .3, -360], [-66 - sw, -300]]);
    if (pose === 'saluda') brazo(1, [[120, -500], [150 + Math.sin(t * 11) * 22, -600]]);
    else if (pose === 'apunta') { const [hx, hy] = brazo(d, [[d * 130, -440], [d * 210, -450]]); rc.line(hx, hy, hx + d * 26, hy - 4, P(null, { strokeWidth: 4 })); }
    else if (pose === 'entrega') manoCarga = brazo(d, [[d * 120, -400], [d * 200, -390]]);
    else if (o.carga) manoCarga = brazo(1, [[80, -380], [30 * d, -360]]);
    else brazo(1, [[74 + sw * .3, -360], [66 + sw, -300]]);
  }
  if (o.carga && manoCarga) { const [hx, hy] = manoCarga; rc.polygon([[hx - 60, hy - 70], [hx + 50, hy - 80], [hx + 70, hy + 40], [hx - 40, hy + 52]], P(o.carga)); rc.polygon([[hx - 60, hy - 70], [hx - 20, hy - 74], [hx - 16, hy - 90], [hx - 56, hy - 86]], P(o.carga, { strokeWidth: 2.4 })); }
  if (o.maletin && !pose && !sentada) { const mx = 66 + sw - 50, my = -300; rc.rectangle(mx, my, 110, 80, P(o.maletin)); rc.path(`M ${mx + 35} ${my} Q ${mx + 55} ${my - 26} ${mx + 75} ${my}`, P(null, { strokeWidth: 4 })); rc.line(mx + 50, my + 12, mx + 60, my + 12, P(null, { strokeWidth: 5, stroke: '#d9b26a' })); }
  if (pose === 'teclea' && o.laptop) { rc.polygon([[d * 40 - 50, -330], [d * 150 + 30, -330], [d * 150 + 10, -310], [d * 40 - 40, -310]], P('#d9d5cc', { strokeWidth: 2.6 })); rc.polygon([[d * 150 + 30, -330], [d * 170 + 30, -440], [d * 160 + 20, -444], [d * 140 + 20, -330]], P('#7fa8d8', { strokeWidth: 2.6 })); }
  // ----- cabeza -----
  x.save(); x.translate(o.giroX || 0, -585); x.rotate((o.inclina || 0) + (o.camina ? Math.sin(t * 8) * .03 : 0) + (o.habla ? Math.sin(t * 5) * .025 : 0));
  const perfil = !!o.perfil;
  if (o.pelo === 'cola') { x.save(); x.translate(-d * 70, -20); x.rotate(-d * (.25 + Math.sin(t * 6) * (o.camina ? .2 : .06))); rc.ellipse(-d * 28, 40, 66, 150, P(o.colorPelo)); rc.path(`M ${-d * 10} -10 Q ${-d * 40} 50 ${-d * 30} 110`, P(null, { strokeWidth: 2 })); x.restore(); }
  if (o.pelo === 'moño') rc.circle(-d * 40, -86, 64, P(o.colorPelo));
  rc.circle(0, 0, 168, P('#ffffff', { strokeWidth: 4.4 }));
  if (perfil) rc.path(`M ${d * 82} -2 Q ${d * 98} 10 ${d * 82} 20`, P('#ffffff', { strokeWidth: 3 }));   // nariz
  // oreja
  if (perfil) rc.path(`M ${-d * 12} -10 Q ${-d * 34} 8 ${-d * 12} 26`, P('#ffffff', { strokeWidth: 3 }));
  else rc.path(`M ${-d * 70} -8 Q ${-d * 98} 4 ${-d * 72} 26`, P('#ffffff', { strokeWidth: 3 }));
  // pelo
  if (o.pelo === 'gorro') {
    rc.path(`M -84 -6 Q -80 -86 0 -90 Q 80 -86 84 -6 Q 0 -30 -84 -6 Z`, P(o.colorPelo));
    rc.path(`M ${d * 20} -14 Q ${d * 110} -16 ${d * 130} 6 Q ${d * 80} 8 ${d * 30} 0 Z`, P(o.colorPelo, { strokeWidth: 3 }));
  } else if (o.pelo === 'cola' || o.pelo === 'moño') {
    rc.path(`M ${-d * 86} 10 Q ${-d * 90} -80 ${d * 10} -88 Q ${d * 80} -80 ${d * 82} -30 Q ${d * 30} -60 ${-d * 10} -40 Q ${-d * 40} -20 ${-d * 50} 30 Z`, P(o.colorPelo));
    rc.path(`M ${d * 30} -70 Q 0 -50 ${-d * 30} -20`, P(null, { strokeWidth: 2 }));
  } else {
    rc.path(`M ${-d * 86} 20 Q ${-d * 96} -76 ${d * 6} -92 Q ${d * 70} -96 ${d * 86} -40 Q ${d * 60} -70 ${d * 20} -56 Q ${d * 30} -44 ${d * 4} -30 Q ${-d * 30} -60 ${-d * 50} -20 Q ${-d * 60} 0 ${-d * 60} 30 Z`, P(o.colorPelo));
  }
  // cara
  const parpadea = ((t + o.seed * .37) % 2.7) < .12;
  const ojo = (ex, ey, r) => { x.fillStyle = TINTA; x.beginPath(); x.ellipse(ex, ey, r * .75, parpadea ? 1.5 : r, 0, 0, 7); x.fill(); };
  const ex1 = perfil ? 58 : 52;
  ojo(d * ex1, 2, 8); if (!perfil) ojo(d * 14, 4, 7);
  x.strokeStyle = TINTA; x.lineWidth = 3.4; x.lineCap = 'round';
  x.beginPath(); x.moveTo(d * (ex1 - 12), -24); x.lineTo(d * (ex1 + 10), -20 - (o.ceja || 0)); x.stroke();
  const bx = d * (perfil ? 56 : 36), by = 38;
  if (o.habla) {   // boca que se abre y cierra al hablar
    const a = Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3 + 1)) * 12 + 2;
    x.fillStyle = '#5a2a2a'; x.beginPath(); x.ellipse(bx, by, 11, a, 0, 0, 7); x.fill(); x.stroke();
  } else {
    x.beginPath();
    if (o.sonrie) x.arc(bx, by - 4, 14, d > 0 ? .2 : .9, d > 0 ? 2.2 : 2.9);
    else { x.moveTo(bx - 10, by + 4); x.lineTo(bx + 10, by + 2); }
    x.stroke();
  }
  x.restore();
  x.restore();
}
