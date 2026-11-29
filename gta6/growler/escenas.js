// Solo portada: el video del Growler viene hecho; aquí se dibuja su portada con las letras GTA.
const DUR_ANIM = 1;
window.K = [[0, 683, 935, 1], [1, 683, 935, 1]];
const FOTO = document.createElement('img'); FOTO.src = 'cuadro-portada.jpg'; FOTO.style.display = 'none'; document.body.appendChild(FOTO);
function drawAnim(t) {}
function drawCover() {
  x.setTransform(1, 0, 0, 1, 0, 0);
  // foto del video, un poco más cerca del auto
  x.drawImage(FOTO, -120, -60, W + 240, H + 120);
  const v = x.createRadialGradient(W/2, 1250, 200, W/2, H/2, 1150); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)');
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  // brillo rosado sobre el auto
  const g0 = x.createRadialGradient(W/2, 1250, 0, W/2, 1250, 520); g0.addColorStop(0, 'rgba(255,120,200,.35)'); g0.addColorStop(1, 'rgba(255,120,200,0)');
  x.fillStyle = g0; x.fillRect(0, 0, W, H);
  portadaArriba('AUTO GRATIS', 'ROSADO 💗', ['#ffe0f0', '#ff6fb5', '#d4007a'], 190, 170);
  sello(800, 700, 64, .08, '#3dff7a', 'GRATIS');
  sello(270, 760, 58, -.07, '#ffd23e', 'CLAVE SECRETA');
  portadaAbajo('EL GROWLER DE VANESSA', 'Contraseña + código del garaje', 'Antes del capítulo 4 ⚠️');
}
