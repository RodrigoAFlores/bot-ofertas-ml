---
name: video-pixel-hd
description: A partir de una idea (un arma épica, un easter egg de GTA 6, una leyenda, una batalla, un misterio), crea un video épico en pixel art 100% con código (fondos, personajes, objetos y efectos dibujados), fluido a 60 fps, con música épica generada por código, y lo entrega en dos resoluciones, HD (pixel 480) y Full HD (pixel 640), más versiones livianas para subir y portadas. Úsala siempre que el usuario dé una idea y pida "un video en HD", "en Full HD", "en pixel art", "épico", "como el de pixel que me mandaste", "a 60 fps" o "con música épica", aunque no diga "skill". No es para videos de mapa paso a paso (eso usa gta6/motor) ni para reels "¿Sabías que…?" de animales.
---

# Video pixel art HD / Full HD desde una idea

El usuario hace contenido para la página "Datos curiosos" (Facebook) y `datos_curiosos_cl` (Instagram).
Le gustó un video en pixel art a 60 fps con música épica que se entregó en dos versiones:
**HD (pixel 480)** y **Full HD (pixel 640)**, ambas en 1920×1080. Esta skill produce ese tipo de video
**a partir de una idea**: tú inventas la historia, dibujas todas las escenas con código y el proceso hace el resto.
Habla con el usuario en español y en palabras simples (no es programador).

## Reglas del usuario (de su CLAUDE.md)
- Todo se dibuja con código: **no** se generan imágenes, videos ni música con ElevenLabs ni con otra IA.
- ElevenLabs solo para la **voz**, y solo en la versión final que el usuario apruebe; las demos van sin voz.
  Voz: Sebastian (`Sk6HUnnfU78EAgS3Mgu3`, `eleven_v4`), una toma por frase, nunca repetir una llamada para reintentar.
- No decir en textos ni videos que está hecho con IA.

## Flujo

### 1. De la idea a la historia
Con la idea del usuario, escribe una historia corta de 5–8 planos (15–30 s) con arco épico:
**gancho** (lugar misterioso) → **llegada/acción** → **amenaza o impacto** → **revelación del objeto/secreto**
→ **póster final** con el título. Si es de GTA 6, usa el dato real (búscalo si hace falta). Cuéntale el plan
en 4–6 líneas y sigue; no hace falta esperar aprobación para hacer la vista previa.

### 2. Dibujar las escenas (`gta6/<proyecto>/escenas.js`)
Cada plano es una función que dibuja con canvas: `window.ESCENAS = { nombre(t, k, tl, e) {...} }`
(`t` segundos del video, `k` avance de la escena 0→1 para animar, `tl` segundos dentro de la escena).
Usa la biblioteca `D.*` de `scripts/dibujo.js` (cielo, estrellas, luna/sol, nubes, mar con reflejo, montañas,
ciudad, isla, faro con haz, bajo el agua, fondo marino con algas, personaje anime con pelo en punta, capa y arma,
arma grande brillando, tiburón, barco/barco fantasma, monstruo con ojos brillantes, fuego, explosión, aura, jaula).
Lee `references/plan.md` (sección "Biblioteca de dibujo") para los parámetros, y mira el ejemplo completo en
`assets/ejemplo/` (escenas.js + plan.json del "Cuchillo del Tiburón").

Para que se vea bien en pixel art:
- **Formas grandes y colores fuertes** con buen contraste entre sujeto y fondo; el detalle fino desaparece a 640×360.
- Paleta clara por escena (noche azul/morado, bajo el agua turquesa, amanecer rosado/naranjo, peligro rojo).
- Siempre algo en movimiento: olas, nubes, partículas, capa al viento, tiburón cruzando (usa `k` y `t`).
- Si falta algo (un dragón, un auto, un castillo), dibújalo en `escenas.js`; si sirve para futuros videos,
  agrégalo a `dibujo.js` como función `D.algo` y documéntalo en `references/plan.md`.

### 3. El plan (`gta6/<proyecto>/plan.json`)
Une las escenas con duración, movimiento de cámara y efectos: `"dibujos": "escenas.js"` y en cada escena
`"dibujo": "nombre"`. Todas las opciones en `references/plan.md`. Lo que hace que se sienta épico:
- Planos de 2–3.5 s, **cada uno con su movimiento de cámara** (acercar, alejar, paneo, empuje).
- Antes del momento fuerte, un **cuadro de impacto** de 0.15 s (`"impacto": "invertido"`) o un **destello** blanco de 0.12 s.
- `golpes` = destello + temblor + separación de colores en ese segundo (la música pone un golpe ahí).
- Efectos encima: `rayosDeLuz`, `burbujas`, `niebla`, `particulas`, `rayos`, `lineas`, `brillo`, `tinte`, `cromatico`.
- Título grande estilo GTA en 2–3 momentos (inicio, revelación); el póster final como portada.

Formato: **horizontal 1920×1080** por defecto (como el video que le gustó). Si el usuario lo quiere para
Reels/historias, usa `"formato": "vertical"` (1080×1920) y reacomoda los dibujos.

### 4. Vista previa (rápida)
```bash
python3 .claude/skills/video-pixel-hd/scripts/hacer_video.py gta6/<proyecto>/plan.json --preview
```
Deja un cuadro por escena en `salida/preview/`. Míralos (Read) y corrige lo que se vea mal: cosas flotando,
títulos tapando al personaje, figuras que no se distinguen del fondo.

### 5. Video final (las dos resoluciones)
```bash
python3 .claude/skills/video-pixel-hd/scripts/hacer_video.py gta6/<proyecto>/plan.json
```
Dibuja cada cuadro a 60 fps reales, hace la música épica sincronizada con los cortes y entrega en `salida/`:
- `video-HD-480.mp4` (pixel 480×270, 64 colores, más retro) y `video-FullHD-640.mp4` (pixel 640×360, 96 colores, más definido),
  ambos agrandados a 1920×1080 con píxeles nítidos;
- sus versiones `-web.mp4` (livianas, para enviar y subir) y `portada-HD-480.jpg` / `portada-FullHD-640.jpg`.

Tarda ~25 s de proceso por cada segundo de video (un video de 15 s, unos 7 minutos): avísale al usuario.
Para un borrador rápido: `--fps 30` o `--pixel 640` (una sola versión).
Revisa 3–4 cuadros del resultado y envía las versiones `-web` con SendUserFile.

### 6. Voz (solo si el usuario la pide para la versión final)
Escribe una frase corta por escena, genérala con ElevenLabs (Sebastian, una toma), guárdala en `voz/01.mp3`…,
pon `"voz": "voz/01.mp3"` y `"sub": "la misma frase"` en cada escena y vuelve a correr. Las escenas se alargan
solas para que quepa la frase y la música baja cuando habla.

### 7. Publicar (solo si lo pide)
Título y descripción (gancho + 2–3 líneas + pregunta + hashtags, sin mencionar IA) en `gta6/publicar/textos.json`
y `gta6/PUBLICAR.md`. Copia la versión `-web` y la portada a `gta6/publicar/`, commit + push para tener URL pública.
Facebook: `facebook_organic` cuenta 854260821107776 (`create_reel`). Instagram: solo `datos_curiosos_cl`
(17841476040650922, `create_video_post` con `cover_url`); si da timeout, no reintentar y pedir que revise el perfil.

## Archivos
- `scripts/hacer_video.py` — todo el proceso en un comando.
- `scripts/dibujo.js` — biblioteca de dibujo `D.*`.
- `scripts/animar.html` + `scripts/render.cjs` — cámara, efectos y render a 60 fps (Chromium + Playwright, ya instalados).
- `scripts/musica.py` — música épica (tambores taiko, cuerdas, metales, coro, subidas y golpes en los cortes).
- `scripts/pixel.sh` — pixel art HD (contornos + paleta + agrandado nítido). `scripts/fluido60.sh` — por si algún día hay que suavizar un video existente.
- `references/plan.md` — todas las opciones del plan y de la biblioteca de dibujo.
- `assets/ejemplo/` — proyecto de ejemplo completo. `assets/fonts/` — fuente estilo GTA.
