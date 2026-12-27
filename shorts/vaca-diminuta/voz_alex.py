# Uso: python3 voz_alex.py [n]  → genera solo las primeras n escenas (todas si no se indica)
import json, os, subprocess, sys, urllib.request
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
B = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
D = "/tmp/kokoro"; os.makedirs(D, exist_ok=True); os.makedirs("voz", exist_ok=True)
for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    if not os.path.exists(f"{D}/{f}"):
        urllib.request.urlretrieve(B + f, f"{D}/{f}.tmp"); os.replace(f"{D}/{f}.tmp", f"{D}/{f}")
k = Kokoro(f"{D}/kokoro-v1.0.onnx", f"{D}/voices-v1.0.bin")
hasta = int(sys.argv[1]) if len(sys.argv) > 1 else None
for i, escena in enumerate(json.load(open("voz.json"))[:hasta], 1):
    partes = []
    for frase in filter(None, (x.strip() for x in escena.split("/"))):
        a, sr = k.create(frase, voice="em_alex", speed=1.0, lang="es")
        on = np.where(np.abs(a) > 0.01)[0]
        a = a[max(0, on[0] - 400): on[-1] + 1200]
        partes += [a, np.zeros(int(sr * (0.55 if frase.endswith("...") else 0.35)), a.dtype)]
    sf.write("tmp.wav", np.concatenate(partes[:-1]), sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "tmp.wav", "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "44100", "-b:a", "192k", f"voz/v{i}.mp3"], check=True)
os.remove("tmp.wav")
