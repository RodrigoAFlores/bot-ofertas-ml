#!/usr/bin/env bash
# Convierte cualquier video a pixel art HD: contornos oscuros + paleta limitada + píxeles grandes y nítidos.
# Uso: pixel.sh entrada.mp4 salida.mp4 [480|640] [colores]
#   480 -> 270x480 (vertical) o 480x270 (horizontal), 64 colores: pixel más marcado
#   640 -> 360x640 o 640x360, 96 colores: más detalle (recomendado)
# El resultado se agranda con "vecino más cercano" a 1080x1920 / 1920x1080 para que cada píxel quede nítido.
set -euo pipefail
IN="$1"; OUT="$2"; NIVEL="${3:-640}"
WH=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$IN")
VW=${WH%,*}; VH=${WH#*,}
if [ "$NIVEL" = "480" ]; then LADO=480; CORTO=270; C=${4:-64}; else LADO=640; CORTO=360; C=${4:-96}; fi
if [ "$VW" -ge "$VH" ]; then W=$LADO; H=$CORTO; FW=1920; FH=1080; else W=$CORTO; H=$LADO; FW=1080; FH=1920; fi
FPS=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$IN")
PRE="scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H},unsharp=5:5:0.8:3:3:0,eq=saturation=1.2:contrast=1.08,format=rgb24,split[a][b];[b]edgedetect=low=0.08:high=0.22:mode=wires,negate,format=gray,lut=c0='if(lt(val\,128)\,80\,255)',format=rgb24[e];[a][e]blend=all_mode=multiply,format=rgb24"
TMP=$(mktemp -d)
ffmpeg -v error -y -i "$IN" -vf "${PRE},palettegen=max_colors=${C}:stats_mode=diff" "$TMP/paleta.png"
ffmpeg -v error -y -i "$IN" -i "$TMP/paleta.png" -lavfi "[0:v]${PRE}[p];[p][1:v]paletteuse=dither=sierra2_4a:diff_mode=rectangle,scale=${FW}:${FH}:flags=neighbor,format=yuv420p" \
  -map 0:a? -c:a copy -c:v libx264 -crf 18 -tune animation -r "$FPS" "$OUT"
rm -rf "$TMP"; echo "pixel art ${W}x${H} (${C} colores) -> $OUT"
