"""Une las frases de voz/partes/*.wav en una pista por escena, con sus silencios, y escribe config.json y capas/datos.json.
Con 'kokoro' genera antes la voz provisoria gratis."""
import json, os, subprocess, sys, numpy as np, soundfile as sf
T = json.load(open("voz_partes.json")); J = json.load(open("jugadas.json")); SR = 44100; os.makedirs("voz/partes", exist_ok=True); os.makedirs("capas", exist_ok=True)
if "kokoro" in sys.argv:
    from kokoro_onnx import Kokoro
    k = Kokoro("/tmp/kokoro/kokoro-v1.0.onnx", "/tmp/kokoro/voices-v1.0.bin")
    for n, x in T.items(): a, sr = k.create(x, voice="em_alex", speed=1.08, lang="es"); on = np.where(abs(a) > .01)[0]; sf.write(f"voz/partes/{n}.wav", a[max(0, on[0] - 300):on[-1] + 1000], sr)
def lee(n): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"voz/partes/{n}.wav", "-af", "loudnorm=I=-16:TP=-1.5", "-ar", str(SR), "-ac", "1", "t.wav"], check=True); return sf.read("t.wav")[0]
def pista(i, L): n = max(int(t * SR) + len(a) for t, a in L); o = np.zeros(n); [o.__setitem__(slice(int(t * SR), int(t * SR) + len(a)), o[int(t * SR):int(t * SR) + len(a)] + a) for t, a in L]; sf.write("t.wav", o, SR); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "t.wav", "-b:a", "192k", f"voz/v{i}.mp3"], check=True); return n / SR
voz = [pista(1, [(0, lee("intro"))])]; cola = [.45]; tiempos = []
for i, N in enumerate(J, 1):
    a = lee(f"n{i}"); baja = max(1.5, len(a) / SR - .35); ini = baja + .85; fin = ini + len(N["mov"]) * N["dur"]; sube = fin + 3.95; tiempos.append(dict(baja=baja, ini=ini, fin=fin, cuenta=fin + .95, sube=sube)); ab = N["abierto"]; voz.append(pista(i + 1, [(0, a), (fin + .1, lee(f"p{i}"))] + ([] if ab else [(sube + .25, lee(f"r{i}"))]))); cola.append(sube - .02 - voz[-1] if ab else max(.3, sube + 2.0 - voz[-1]))
voz.append(pista(len(J) + 2, [(0, lee("fin"))])); cola.append(2.2); os.remove("t.wav")
json.dump(dict(nombre="sigue_pelota", vo=[.15] + [.25] * (len(J) + 1), cola=cola, sigilo=[], voz=voz), open("config.json", "w"), indent=1); json.dump(dict(niveles=J, t=tiempos, intro=voz[0]), open("capas/datos.json", "w")); print(voz, cola)
