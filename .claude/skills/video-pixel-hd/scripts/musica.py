# Música épica generada con código (sin ElevenLabs), con golpes sincronizados a los cortes del plan.
# Uso: python3 musica.py plan_resuelto.json salida.wav
# Lee del plan: escenas (dur, impacto, flash, golpes), y opcional "musica": {bpm, tono, climax, intro}
import json, subprocess, sys
import numpy as np

plan = json.load(open(sys.argv[1])); SALIDA = sys.argv[2]
M = plan.get('musica', {})
SR = 44100
esc = plan['escenas']; inicios = np.cumsum([0] + [e['dur'] for e in esc])[:-1]; D = float(sum(e['dur'] for e in esc))
N = int(D * SR); rng = np.random.default_rng(M.get('semilla', 7))
BPM = M.get('bpm', 140); beat = 60 / BPM; TONO = M.get('tono', 0)
L = np.zeros(N); R = np.zeros(N)

# momentos fuertes: escenas de impacto/destello, golpes marcados y el inicio de la última escena (clímax)
grandes = []
for t0, e in zip(inicios, esc):
    if e.get('impacto') or e.get('flash') or e.get('entrada') == 'blanco': grandes.append(t0)
    for g in e.get('golpes', []): grandes.append(t0 + g)
CLIMAX = M.get('climax', inicios[-1] if len(esc) > 2 else D * .7)
INTRO = M.get('intro', min([g for g in grandes if g > 1.0] + [min(D * .22, 3.0)]))
FIN_ACCION = max(INTRO + 1, D - 1.0)
grandes = sorted(set(round(float(g), 2) for g in grandes + [INTRO, CLIMAX] if 0.3 < g < D - .3))
cortes = [t for t in inicios[1:] if all(abs(t - g) > .08 for g in grandes)]

def hz(m): return 440 * 2 ** ((m + TONO - 69) / 12)
def put(sig, at, v=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0: return
    s = sig[: N - i] * v; L[i:i + len(s)] += s * (1 - pan) ** .5; R[i:i + len(s)] += s * (1 + pan) ** .5
def tt(d): return np.arange(int(d * SR)) / SR
def saw(f, d, h=12):
    t = tt(d); return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, h + 1)) * (2 / np.pi)
def env(n, a, r):
    e = np.ones(n); a = int(a * SR); r = min(int(r * SR), n)
    if a: e[:a] = np.linspace(0, 1, a)
    e[n - r:] *= np.linspace(1, 0, r); return e
def lp(x, k=8): return np.convolve(x, np.ones(k) / k, 'same')
def taiko(v=1.0):
    t = tt(1.6); s = np.sin(2 * np.pi * (38 + 90 * np.exp(-t * 14)) * t) * np.exp(-t * 3.2)
    return (s + lp(rng.standard_normal(len(t)), 20) * np.exp(-t * 22) * .9) * v
def golpeGrande():
    t = tt(3.0); s = np.sin(2 * np.pi * (30 + 120 * np.exp(-t * 10)) * t) * np.exp(-t * 1.6) * 1.3
    return s + lp(rng.standard_normal(len(t)), 3) * np.exp(-t * 2.5) * .5
def caja():
    t = tt(.35); return (lp(rng.standard_normal(len(t)), 4) * .7 + np.sin(2 * np.pi * 190 * t) * .5) * np.exp(-t * 14)
def subida(d):
    t = tt(d); n = lp(rng.standard_normal(len(t)), 6) * (t / d) ** 2.5 * .6
    return n + np.sin(2 * np.pi * np.cumsum(120 + 900 * (t / d) ** 2) / SR) * (t / d) ** 2 * .25
def coro(notas, d, v=.12):
    t = tt(d); s = np.zeros(len(t))
    for m in notas:
        for det in (-.004, 0, .005):
            f = hz(m) * (1 + det) * (1 + .006 * np.sin(2 * np.pi * 5.2 * t + m)); ph = 2 * np.pi * np.cumsum(f) / SR
            s += np.sin(ph) + .45 * np.sin(2 * ph) + .3 * np.sin(3 * ph) + .12 * np.sin(5 * ph)
    return s * env(len(t), .5, .8) * v / len(notas)
def metal(notas, d, v=.2):
    s = sum(saw(hz(m), d, 10) for m in notas) / len(notas); return lp(s, 6) * env(len(s), .03, .3) * v

acordes = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [50, 53, 57]]   # Dm Bb C Dm
t = tt(D); put((np.sin(2 * np.pi * hz(38) * t) * .5 + saw(hz(26), D, 6) * .25) * env(N, 1.5, 1.5) * .35, 0)   # zumbido de fondo
for k in range(int(INTRO / beat)):   # intro: taiko cada 2 tiempos
    if k % 2 == 0: put(taiko(.6), k * beat)
pat = [38, 38, 41, 38, 45, 38, 48, 45]; tc, i = INTRO, 0   # cuerdas en corcheas, suben de tono hacia el clímax
while tc < FIN_ACCION:
    sube = 0 if tc < INTRO + (CLIMAX - INTRO) * .6 else 2 if tc < CLIMAX else 3
    n = int(beat / 2 * .95 * SR)
    put(lp(saw(hz(pat[i % 8] + sube), beat / 2 * .95, 14), 4) * env(n, .005, .08), tc, .22, -.3)
    put(lp(saw(hz(pat[i % 8] + sube + 12), beat / 2 * .95, 10), 4) * env(n, .005, .08), tc, .1, .3)
    tc += beat / 2; i += 1
tc = INTRO
while tc < FIN_ACCION:   # tambores
    put(taiko(.9), tc); put(taiko(.5), tc + beat * .75, pan=.2); put(caja(), tc + beat, .45, -.1); tc += beat * 2
for j, tc in enumerate(np.arange(INTRO, FIN_ACCION, beat * 4)): put(metal(acordes[j % 4], beat * 3.6, .18), tc)   # metales
tension = INTRO + (CLIMAX - INTRO) * .6   # coro
if CLIMAX - tension > 1: put(coro([62, 65, 69], CLIMAX - tension, .10), tension)
put(coro([62, 65, 69, 74], max(1.5, D - CLIMAX), .2), CLIMAX)
for c in cortes: put(taiko(.55), c, pan=.15)   # golpe en cada corte
for g in grandes:
    put(golpeGrande(), g, 1.0); d = min(1.8, max(.6, g - .2)); put(subida(d), g - d, .7)
ir_t = tt(2.2); ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 2.6); ir /= np.abs(ir).sum() / 6   # reverb
def rev(x):
    n = len(x) + len(ir); F = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)]
L = L + rev(L) * .35; R = R + rev(R) * .35
fo = int(1.2 * SR); L[-fo:] *= np.linspace(1, 0, fo); R[-fo:] *= np.linspace(1, 0, fo)
m = max(np.abs(L).max(), np.abs(R).max()); L /= m / .95; R /= m / .95
st = np.empty(2 * N, dtype='<i2'); st[0::2] = (L * 32767).astype('<i2'); st[1::2] = (R * 32767).astype('<i2')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.2', '-ar', '44100', SALIDA], input=st.tobytes(), check=True)
print(f'música {SALIDA}: {D:.2f} s, intro hasta {INTRO:.2f}, clímax {CLIMAX:.2f}, golpes grandes {grandes}')
