// Escenas dibujadas con código para "El Cuchillo del Tiburón". Cada escena: (t, k, tl, e)
// t = segundos del video, k = avance de la escena 0..1, tl = segundos dentro de la escena.
// Usa la biblioteca D.* de scripts/dibujo.js; x, W, H son el lienzo y su tamaño.
window.ESCENAS = {
  noche(t, k) {   // mar de noche con luna y una aleta que corta el agua
    D.cielo('#050a26', '#1c2160', '#3b3a8a'); D.estrellas(t, 160, .5); D.astro(.72, .25, .11);
    D.nubes(t, .32, 'rgba(90,80,170,.45)', 18);
    D.isla(.15, .6, .12, '#0a0b22'); D.isla(.9, .6, .08, '#0a0b22');
    D.mar(t, .6, '#1b2a6b', '#040820', 'rgba(255,240,200,.55)', .72);
    const ax = .2 + k * .5; x.fillStyle = '#0b0f22';   // aleta + estela
    x.beginPath(); x.moveTo(ax * W, .66 * H); x.lineTo((ax - .03) * W, .56 * H); x.lineTo((ax - .055) * W, .66 * H); x.fill();
    x.fillStyle = 'rgba(220,230,255,.6)'; x.fillRect((ax - .3) * W, .662 * H, .25 * W, 3);
  },
  salto(t, k) {   // el héroe en el bote, de noche, a punto de lanzarse
    D.cielo('#0a0b2e', '#262a6e', '#4a3f8f'); D.estrellas(t, 120, .45); D.astro(.2, .2, .08);
    D.mar(t, .62, '#203078', '#050a24', 'rgba(255,240,200,.4)', .2);
    D.barco(.55, .64, .32, t, { casco: '#2a1a12', vela: '#cfc6b0' });
    D.personaje(.6 + k * .03, .6, .2, { t, ropa: '#ff7a2f', gorro: '#ff6fa8', pelo: '#2a1d14', arma: 'cuchillo', pose: k > .6 ? 'alza' : 'quieto', viento: 1 });
  },
  fondo(t, k) {   // bajo el agua: tiburones y la jaula oxidada
    D.agua('#0b5878', '#02101e');
    D.tiburon(1.2 - k * 1.5, .3, .35, t, -1, '#3a5578');
    D.tiburon(-.2 + k * .9, .5, .2, t, 1, '#34506e');
    D.fondoMarino(.88, '#1e1a12', t); D.jaula(.55, .9, .3);
    D.personaje(.3, .62 + Math.sin(t * 2) * .01, .18, { t, ropa: '#ff7a2f', pelo: '#2a1d14', viento: .3 });
  },
  cuchillo(t, k) {   // primer plano del cuchillo brillando en la arena
    D.agua('#0a4a66', '#020a14');
    D.aura(.5, .52, .5, t, '90,255,255');
    D.arma(.32, .56, .7, -.12 + Math.sin(t * 2) * .02, t, { color: '#7ff9ff', dentado: true, guarda: '#e8e0c8', mango: '#4a2c1a' });
    D.fondoMarino(.85, '#2a2418', t);
  },
  poster(t, k) {   // amanecer: el héroe alza el cuchillo y un tiburón gigante salta detrás
    D.cielo('#2a1450', '#d0487a', '#ffb35c'); D.astro(.5, .62, .14, '#fff0b0', 'rgba(255,200,120,.5)');
    D.nubes(t, .3, 'rgba(255,150,170,.45)', 12);
    D.tiburon(.7, .4 - k * .08, .45, t, -1, '#2a2240');
    D.mar(t, .64, '#5a3a8a', '#1a0d33', 'rgba(255,220,150,.8)', .5);
    D.barco(.25, .7, .26, t, { casco: '#2a1a12', vela: '#e8dcc0' });
    D.isla(.45, .74, .09, '#160b26');   // roca donde está parado
    D.aura(.45, .38, .18, t, '120,255,255');
    D.personaje(.45, .715, .26, { t, ropa: '#ff7a2f', gorro: '#ff6fa8', pelo: '#2a1d14', arma: 'cuchillo', brilloArma: 1, colorArma: '#7ff9ff', pose: 'alza', capa: '#c0283c' });
  },
};
