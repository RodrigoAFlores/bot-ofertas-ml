# Sonido épico generado con código: pulso grave, golpes en cada corte, subidas y barridos.
import numpy as np, subprocess
SR = 44100; D = 7.0; N = int(D * SR); t = np.arange(N) / SR
mix = np.zeros(N); rng = np.random.default_rng(3)
def poner(x, at, v=1.0):
    i = int(at * SR); x = x[: max(0, N - i)]; mix[i:i + len(x)] += x * v
def golpe(d=1.2):
    tt = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (40 + 120 * np.exp(-tt * 18)) * tt) * np.exp(-tt * 3.5) + rng.standard_normal(len(tt)) * np.exp(-tt * 40) * .3
def subida(d=1.0):
    tt = np.arange(int(d * SR)) / SR; f = 200 + 1800 * (tt / d) ** 2
    return (rng.standard_normal(len(tt)) * .25 + np.sin(2 * np.pi * np.cumsum(f) / SR) * .3) * (tt / d) ** 2
def barrido(d=.5):
    n = rng.standard_normal(int(d * SR)); e = np.sin(np.linspace(0, np.pi, len(n))) ** 2
    return np.convolve(n, np.ones(30) / 30, 'same') * e
# pulso de fondo
mix += np.sin(2 * np.pi * 55 * t) * .18 * (.6 + .4 * np.sin(2 * np.pi * 2 * t)) + np.sin(2 * np.pi * 82.5 * t) * .07
for at in [1.4, 3.0, 4.8]: poner(subida(.9), at - .9, .8); poner(golpe(), at, 1.0)
for at in [0.0, 1.55, 3.15, 4.95, 6.2]: poner(barrido(), max(0, at - .1), .6)
fade = np.ones(N); fade[-int(.8 * SR):] = np.linspace(1, 0, int(.8 * SR)); mix *= fade
mix /= np.abs(mix).max() / .9
pcm = (mix * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', 'sonido.wav'], input=pcm, check=True)
