# Formato del plan (`plan.json`)

Las rutas (escenas.js, voces, imágenes opcionales) son relativas a la carpeta del plan. El video dura la suma de `dur` de las escenas
(o más, si hay voz: cada escena se alarga para que quepa su frase).

## Nivel superior

| campo | qué hace | valores |
|---|---|---|
| `titulo` | título del video (se usa en la portada si no hay otro) | texto, `\n` para salto de línea |
| `formato` | orientación | `"horizontal"` (1920×1080, el de siempre) o `"vertical"` (1080×1920, Reels) — si no se pone, sale vertical, así que escríbelo |
| `dibujos` | archivo con las escenas dibujadas con código | `"escenas.js"` (define `window.ESCENAS`) |
| `fps` | cuadros por segundo | `60` (por defecto) |
| `pixel` | versiones a entregar | `"ambos"` (por defecto: HD 480 + Full HD 640), `"640"`, `"480"`, `"no"` |
| `musica` | ajustes opcionales | `{"bpm":140, "tono":0, "climax":segundo, "intro":segundo, "semilla":7}` — `tono` sube/baja semitonos |
| `portada` | portada | `{"dibujo":"poster", "titulo":..., "subtitulo":..., "color":"#ffd23e", "y":0.16, "zoom":1.05, "cx":0.5, "cy":0.5}` |
| `escenas` | lista de escenas, en orden | ver abajo |

## Cada escena

| campo | qué hace |
|---|---|
| `dibujo` | nombre de la función en `escenas.js` que dibuja la escena (la cámara mueve el dibujo completo; con `acercar`/`empuje` dibuja un poco más allá de los bordes, por ejemplo cielos con `fillRect(-W,-H,3W,3H)`) |
| `img` | (opcional) imagen de fondo, por si algún día se usa una imagen propia |
| `color` | fondo de color liso en vez de imagen (útil para destellos) |
| `dur` | segundos |
| `cam` | movimiento: `acercar`, `alejar`, `izquierda`, `derecha`, `subir`, `bajar`, `empuje` (acercamiento fuerte), `fijo`; o a medida: `{"desde":[zoom,cx,cy], "hasta":[zoom,cx,cy]}` con cx/cy entre 0 y 1 (punto de la imagen que queda al centro) |
| `suave` | `false` = movimiento lineal en vez de acelerar/frenar |
| `capas` | imágenes en fondo verde encima del fondo: `[{"img":..., "desde":[x,y,escala], "hasta":[x,y,escala], "alto":0.8, "aura":"#7ff9ff", "verde":true}]` x,y entre 0 y 1 de la pantalla; `alto` = alto relativo a la pantalla; `aura` = resplandor de color alrededor |
| `fx` | efectos (abajo) |
| `golpes` | segundos (dentro de la escena) con destello + temblor + separación de colores, y golpe en la música |
| `impacto` | toda la escena como cuadro de impacto en blanco y negro: `true` o `"invertido"` (usar 0.12–0.2 s) |
| `flash` | toda la escena es un destello de ese color (`"#ffffff"`, `"rgba(255,20,40,.8)"`), 0.1–0.15 s |
| `entrada` | `"negro"` (aparece desde negro) o `"blanco"` (empieza con destello) |
| `salida` | `"negro"` (termina fundiendo a negro) |
| `texto` | título grande estilo GTA: `"TEXTO"` o `{"s":"TEXTO", "color":"#ffd23e", "en":0.3, "y":0.6, "tam":0.17}` (`en` = segundo en que aparece con rebote; `y` = altura 0–1) |
| `sub` | subtítulo: `"texto"` (toda la escena) o `[["texto", desde, hasta], ...]` en segundos de la escena |
| `voz` | archivo de voz (`"voz/03.mp3"`) — solo en la versión final; si el archivo no existe se ignora |
| `voz_en` | segundo de la escena en que empieza la voz (0.1 por defecto) |
| `aire` | segundos extra después de la voz (0.35 por defecto) |

### `fx`

| efecto | valores | cuándo |
|---|---|---|
| `brillo` | 0–1 (0.45 por defecto) | resplandor general; 0.7–0.9 en escenas mágicas |
| `tinte` | color CSS | gradación de color: `#2040a0` noche, `#a02060` peligro, `#20a080` bajo el agua |
| `temblor` | píxeles (5–15 suave, 30+ fuerte) | tensión, explosiones |
| `cromatico` | píxeles (3–20) | separación de colores rojo/azul |
| `particulas` | `true` o `{"color":"#ffb3ff", "n":60, "sube":true, "tam":1}` | brasas, chispas, polvo (con `sube:false` caen: nieve, ceniza) |
| `burbujas` | `true` o cantidad | bajo el agua |
| `rayosDeLuz` | `true` o 0–1 | luz entrando desde arriba (agua, bosque, iglesia) |
| `niebla` | `true` o 0–1 | misterio, mar de noche |
| `rayos` | `true` o `{"color":"#d9b3ff", "n":2, "ritmo":6}` | relámpagos, energía |
| `lineas` | `true` o 0–1; `colorLineas`: `"rgba(255,170,255,A)"` | líneas de velocidad estilo anime |
| `brilloObjeto` | `{"x":0.5, "y":0.6, "r":0.25, "color":"rgba(120,255,255,.9)", "pulso":6}` | halo que late sobre un objeto (arma, cristal) |
| `colorGolpe` | color | color del destello de los `golpes` (blanco por defecto) |
| `vineta` | `false` para quitar el oscurecido de bordes | |

## Biblioteca de dibujo (`scripts/dibujo.js`)

Posiciones y tamaños en fracciones de pantalla (0–1). `t` = segundos (para animar), `k` = avance 0–1 de la escena.

| función | qué dibuja |
|---|---|
| `D.cielo(arriba, medio, abajo)` | degradado de cielo |
| `D.estrellas(t, n, alto)` | estrellas que titilan en la parte de arriba |
| `D.astro(cx, cy, r, color, halo)` | luna o sol con resplandor |
| `D.nubes(t, y, color, vel, n)` | nubes que avanzan |
| `D.haz(x0, y0, ang, largo, ancho, 'rgba(r,g,b,')` | haz de luz (faro, linterna, ovni) |
| `D.montanas(y, color, semilla, amp)` | cordillera / dunas / colinas |
| `D.mar(t, y, arriba, abajo, brillo, reflejoX)` | mar con olas y reflejo del astro |
| `D.ciudad(y, color, ventanas, semilla)` | edificios con ventanas encendidas |
| `D.isla(cx, y, ancho, color)` | isla o roca |
| `D.faro(cx, base, alto, t, luz)` | faro blanco y rojo con haz giratorio |
| `D.agua(arriba, abajo)` | fondo bajo el agua |
| `D.fondoMarino(y, color, t)` | suelo marino con algas que se mecen |
| `D.jaula(cx, base, alto, color)` | jaula oxidada |
| `D.personaje(cx, base, alto, o)` | personaje anime. `o`: `t, dir (1/-1), ropa, pantalon, piel, pelo, gorro, capa, arma ('espada'/'cuchillo'), colorArma, brilloArma, pose ('quieto'/'alza'/'corre'), viento, silueta (color = contraluz)` |
| `D.arma(cx, cy, largo, ang, t, o)` | arma grande brillando. `o`: `color, oscuro, dentado, guarda, mango` |
| `D.tiburon(cx, cy, largo, t, dir, color)` | tiburón nadando |
| `D.barco(cx, base, ancho, t, o)` | velero; `o.fantasma = true` para barco fantasma verde |
| `D.monstruo(cx, cy, tam, t, ojos, color)` | silueta gigante con ojos brillantes |
| `D.fuego(cx, base, alto, t)` · `D.explosion(cx, cy, k)` · `D.aura(cx, cy, r, t, 'r,g,b')` | fuego, explosión (k 0→1), aura que late |

## Ejemplo con imágenes (formato antiguo, sirve igual cambiando `img` por `dibujo`)

```json
{
  "titulo": "EL CUCHILLO\nDEL TIBURÓN",
  "formato": "vertical",
  "pixel": "640",
  "escenas": [
    {"img": "imagenes/01.png", "dur": 2.6, "cam": "acercar", "entrada": "negro",
     "fx": {"tinte": "#2040a0", "niebla": 0.6, "particulas": {"color": "#bff4ff", "n": 30}},
     "texto": {"s": "GTA 6", "en": 0.5}, "sub": "En GTA 6 hay un arma que casi nadie encuentra"},
    {"img": "imagenes/02.png", "dur": 2.2, "cam": "bajar", "sub": "Está al norte de las islas"},
    {"img": "imagenes/03.png", "dur": 2.0, "cam": "empuje", "golpes": [1.4], "fx": {"lineas": 0.6, "temblor": 8},
     "sub": "Tienes que lanzarte al agua de noche"},
    {"img": "imagenes/04.png", "dur": 2.4, "cam": "bajar", "fx": {"rayosDeLuz": 1, "burbujas": 40, "tinte": "#20a080"},
     "sub": "y bajar hasta el fondo"},
    {"img": "imagenes/05.png", "dur": 0.15, "impacto": "invertido"},
    {"img": "imagenes/05.png", "dur": 1.8, "cam": "izquierda", "fx": {"temblor": 14, "cromatico": 6, "burbujas": 30},
     "sub": "pero no vas a estar solo"},
    {"img": "imagenes/06.png", "dur": 2.2, "cam": "alejar", "fx": {"niebla": 0.5, "burbujas": 25}, "sub": "Busca la jaula oxidada"},
    {"color": "#000", "dur": 0.12, "flash": "#ffffff"},
    {"img": "imagenes/07.png", "dur": 2.8, "cam": "empuje",
     "fx": {"brillo": 0.85, "brilloObjeto": {"x": 0.5, "y": 0.62, "r": 0.3}, "rayos": {"color": "#9fe7ff"}, "particulas": {"color": "#7ff9ff"}},
     "texto": {"s": "EL CUCHILLO\nDEL TIBURÓN", "color": "#7ff9ff", "en": 0.5, "y": 0.25}, "sub": "El Cuchillo del Tiburón"},
    {"img": "imagenes/10.png", "dur": 3.0, "cam": "alejar", "salida": "negro", "fx": {"brillo": 0.6, "particulas": true},
     "sub": "¿Lo vas a buscar? Déjalo en los comentarios"}
  ],
  "portada": {"img": "imagenes/10.png", "titulo": "EL CUCHILLO\nDEL TIBURÓN", "subtitulo": "GTA 6", "color": "#7ff9ff"}
}
```

Consejos:
- Revisa con `--preview` dónde cae cada título: si tapa la cara del personaje, cambia `y`.
- Los subtítulos van abajo, sobre la zona de botones de Reels; no pongas títulos grandes con `y` mayor a 0.7.
- Una imagen se puede usar en dos escenas seguidas (por ejemplo, cuadro de impacto y luego la escena normal).
