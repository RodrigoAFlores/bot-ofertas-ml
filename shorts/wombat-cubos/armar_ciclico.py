#!/usr/bin/env python3
"""Une cuadros + voz + música + efectos en un video que se repite sin corte.
Uso: python3 armar_ciclico.py audio | video"""
import json, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parent
C = json.loads((R / "config.json").read_text())
D = [a + b + c for a, b, c in zip(C["vo"], C["voz"], C["cola"])]
T = round(sum(D), 4)
ff = ["ffmpeg", "-v", "error", "-y"]
if sys.argv[1] == "audio":
    subprocess.run([sys.executable, str(R / "audio_ciclico.py"), str(R)], check=True)
    ent, fil = [], []
    for i in range(6):
        ent += ["-i", str(R / f"voz/v{i + 1}.mp3")]
        fil.append(f"[{i}]adelay={round((sum(D[:i]) + C['vo'][i]) * 1000)}:all=1[v{i}]")
    f = ";".join(fil) + ";" + "".join(f"[v{i}]" for i in range(6)) + "amix=inputs=6:normalize=0,aresample=44100,pan=mono|c0=c0,apad,asplit[a][b];"
    f += "[6]volume=0.35[m];[m][b]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=350[md];[7]volume=0.8[fx];"
    f += "[a][md][fx]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95:level=0,atrim=0:" + str(T) + "[o]"
    subprocess.run(ff + ent + ["-i", str(R / "musica.wav"), "-i", str(R / "efectos.wav"), "-filter_complex", f, "-map", "[o]", str(R / "mezcla.wav")], check=True)
else:
    subprocess.run(ff + ["-framerate", "60", "-i", str(R / "cuadros/%05d.png"), "-i", str(R / "mezcla.wav"), "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-t", str(T), "-movflags", "+faststart", str(R / (C["nombre"] + ".mp4"))], check=True)
