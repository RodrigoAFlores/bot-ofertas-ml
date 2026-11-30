---
name: video-hd-epico
description: Convierte una secuencia de imágenes (normalmente generadas por el usuario en Google Flow, estilo anime) en un video épico HD vertical u horizontal a 60 fps reales, con cámara, paralaje, brillo, destellos de impacto, temblor, separación de colores, rayos, partículas, títulos estilo GTA, subtítulos nítidos, música épica hecha con código y, opcionalmente, pixel art HD. Úsala siempre que el usuario pida un video HD, épico, anime, "con efectos", "fluido a 60 fps", "en pixel art", animar imágenes de Flow/Gemini, preparar prompts para Flow para un video, o pasar a 60 fps / pixel un video que ya tiene, aunque no diga "skill". No es para videos de mapa paso a paso (eso usa gta6/motor) ni para reels "¿Sabías que…?" de animales.
---

# Video HD épico (imágenes → video con efectos, 60 fps, pixel art opcional)

El usuario hace contenido para la página "Datos curiosos" (Facebook) y `datos_curiosos_cl` (Instagram):
easter eggs de GTA 6, armas épicas, historias tipo anime. Habla en español y no es programador:
explícale todo en palabras simples, sin jerga.

La idea de fondo: **las imágenes las genera el usuario en Google Flow** (tiene suscripción) y nosotros
les damos vida con código. El video se arma con un "plan" de escenas; todo lo demás es automático.

## Reglas que no se negocian (vienen del CLAUDE.md del usuario)

- **ElevenLabs solo para voz y solo en la versión final aprobada.** Nada de imágenes, videos ni música con ElevenLabs.
  Demos, pruebas y borradores van sin voz. Antes de generar voz, el usuario tiene que haber aprobado el video mudo.
- Voz habitual: Sebastian (`Sk6HUnnfU78EAgS3Mgu3`, modelo `eleven_v4`), **una toma por frase** (`generations_count: 1`),
  nunca repetir una llamada para "reintentar" (cobra de nuevo).
- La música y los efectos de sonido se hacen con código (`scripts/musica.py`).
- En textos y videos **no decir que está hecho con IA**.
- No se puede entrar a Chrome ni a Google Flow desde esta sesión en la nube: las imágenes las genera el usuario
  y las sube al chat (o a `gta6/<proyecto>/imagenes/` en el repo). No prometas generarlas tú.

## Flujo de trabajo

### 1. Idea y prompts para Flow (si aún no hay imágenes)
Propón una historia corta de 8–12 planos con arco: gancho → tensión → impacto → revelación → póster final.
Escribe `gta6/<proyecto>/PROMPTS.md` con un prompt por imagen. Lee `references/prompts-flow.md` para el formato
que ya le funcionó al usuario (00 = hoja de personaje, vertical 9:16, "no text", personaje de referencia,
imágenes opcionales en fondo verde para paralaje). Luego espera las imágenes.

### 2. Revisar las imágenes
Mira cada imagen (Read) antes de planificar: de qué trata, dónde está el sujeto (para centrar la cámara),
si hay espacio arriba para títulos. Ordénalas como `imagenes/01.png`, `02.png`… dentro de la carpeta del proyecto.

### 3. Escribir el plan (`gta6/<proyecto>/plan.json`)
Formato completo con todas las opciones y un ejemplo en `references/plan.md` — léelo antes de escribir el primero.
Ideas clave para que se vea épico y no como un pase de diapositivas:
- Planos cortos (1.5–3 s) y **cada plano con su propio movimiento** (acercar, alejar, paneo, empuje).
- Antes de un momento fuerte, un **cuadro de impacto** de 0.12–0.2 s (`"impacto": "invertido"`) o un **destello** (`"flash"`).
- `golpes` dentro de una escena = destello + temblor + separación de colores en ese segundo (la música pone un golpe ahí).
- Efectos según el ambiente: bajo el agua → `burbujas` + `rayosDeLuz`; magia/arma → `brilloObjeto` + `rayos` + `particulas`;
  noche/misterio → `niebla` + `tinte` azul/morado; acción → `lineas` + `temblor`.
- Imágenes en fondo verde van como `capas` sobre un fondo: se recortan solas y se mueven distinto = profundidad.
- Títulos grandes (fuente estilo GTA) solo en 2–3 momentos; los subtítulos (`sub`) narran la historia.
- Duración total ideal para Reels: 15–40 s.

### 4. Vista previa (rápida, sin gastar nada)
```bash
python3 .claude/skills/video-hd-epico/scripts/hacer_video.py gta6/<proyecto>/plan.json --preview
```
Crea un cuadro por escena en `salida/preview/`. Míralos tú primero (corrige encuadres, títulos tapados,
colores) y muéstrale una hoja de cuadros al usuario si hay dudas de estilo.

### 5. Video completo (sin voz)
```bash
python3 .claude/skills/video-hd-epico/scripts/hacer_video.py gta6/<proyecto>/plan.json            # usa "pixel" del plan
python3 .claude/skills/video-hd-epico/scripts/hacer_video.py gta6/<proyecto>/plan.json --pixel 640
```
Hace: animación a 60 fps reales → pixel art (opcional) → subtítulos nítidos → música épica sincronizada con
los cortes → `salida/video.mp4`, `salida/video-web.mp4` (para subir) y `salida/portada.jpg`.
Tarda ~20 s de proceso por segundo de video a 60 fps; usa `--fps 30` para borradores rápidos.
Revisa 4–5 cuadros del resultado antes de enviarlo (SendUserFile con el `video-web.mp4`).

Pixel art: `640` (360×640, 96 colores) se ve más definido y es el recomendado; `480` (270×480, 64 colores)
es más "retro". En ambos se agrega contorno oscuro y la imagen se agranda sin suavizar, así queda nítida en HD.

### 6. Versión final con voz (solo cuando el usuario apruebe)
Escribe el guion por escena (frases cortas, tono de narrador de tráiler). Genera cada frase con ElevenLabs
(Sebastian, una toma), guárdalas como `voz/01.mp3`… y pon `"voz": "voz/01.mp3"` en cada escena. Al volver a correr
`hacer_video.py`, cada escena se alarga sola para que quepa su frase y la música baja cuando habla.
Normalmente el texto de `sub` es el mismo que dice la voz.

### 7. Textos y publicación
Escribe título y descripción (gancho + 2–3 líneas + pregunta para comentarios + hashtags; sin mencionar IA)
y agrégalos a `gta6/publicar/textos.json` / `gta6/PUBLICAR.md` como los demás videos. Copia `video-web.mp4`
y `portada.jpg` a `gta6/publicar/`, haz commit y push para tener URL pública (raw.githubusercontent).
Publica solo si el usuario lo pide: Facebook `facebook_organic` (cuenta 854260821107776, `create_reel`);
Instagram solo `datos_curiosos_cl` (17841476040650922, `create_video_post` con `cover_url`). Si Instagram
da timeout, **no reintentes** (puede quedar duplicado): pide al usuario que revise el perfil.

## Videos que ya existen (grabaciones, clips)
- Fluido a 60 fps: `scripts/fluido60.sh entrada.mp4 salida.mp4 [recorte]` (quita cuadros repetidos e interpola;
  el recorte `ancho:alto:x:y` sirve para sacar barras o interfaz de una grabación de pantalla).
- Pixel art HD: `scripts/pixel.sh entrada.mp4 salida.mp4 640`.
- Música para ese video: crea un plan mínimo con escenas `{"color":"#000","dur":N}` que marquen los cortes y corre
  `python3 scripts/musica.py plan.json musica.wav`; luego mézclala con ffmpeg.

## Archivos de la skill
- `scripts/hacer_video.py` — todo el proceso en un comando.
- `scripts/animar.html` + `scripts/render.cjs` — el motor de animación y efectos (Chromium + Playwright, ya instalados).
- `scripts/musica.py` — música épica con tambores, cuerdas, metales, coro y golpes en los cortes.
- `scripts/pixel.sh`, `scripts/fluido60.sh` — filtros de ffmpeg.
- `references/plan.md` — todas las opciones del plan con ejemplo.
- `references/prompts-flow.md` — cómo escribir los prompts para Google Flow.
- `assets/fonts/` — fuente estilo GTA (Anton) para títulos y subtítulos.

Si un efecto nuevo hace falta (por ejemplo fuego, agua que salpica), agrégalo como función en `animar.html`
y como opción en `fx`, y documenta la opción en `references/plan.md`, así queda disponible para los próximos videos.
