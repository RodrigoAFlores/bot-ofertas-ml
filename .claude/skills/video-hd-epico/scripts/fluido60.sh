#!/usr/bin/env bash
# Para videos que NO hicimos con código (por ejemplo una grabación de pantalla o un clip):
# quita cuadros repetidos (conservando el tiempo original) y crea cuadros intermedios para que quede fluido a 60 fps.
# Uso: fluido60.sh entrada.mp4 salida.mp4 [recorte]   recorte opcional, ej. "1333:750:217:50" (ancho:alto:x:y)
# Los videos hechos con render.cjs ya salen a 60 fps reales: no necesitan esto.
set -euo pipefail
IN="$1"; OUT="$2"; CROP="${3:-}"
VF=""; [ -n "$CROP" ] && VF="crop=${CROP},"
VF="${VF}mpdecimate=hi=64*12:lo=64*5:frac=0.33,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=fdiff:scd_threshold=8"
ffmpeg -v error -stats -y -i "$IN" -vf "$VF" -an -c:v libx264 -crf 17 -pix_fmt yuv420p "$OUT"
echo "60 fps -> $OUT (sin audio: la música se agrega después)"
