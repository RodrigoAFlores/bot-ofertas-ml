"""Calcula las mezclas de cada nivel, sin que los vasos se atraviesen, y comprueba dónde termina la pelota."""
import json, random, math
NIV = [dict(pos=[(-1.38, 0), (0, 0), (1.38, 0)], r=1.0, n=6, dur=.60, ini=1, dobles=0, sem=3, fin=2),
       dict(pos=[(-.62, .85), (.62, .85), (-1.36, -.55), (1.36, -.55)], r=.92, n=11, dur=.40, ini=2, dobles=.25, sem=8, fin=1),
       dict(pos=[(-.80, .95), (.80, .95), (-1.42, -.55), (0, -.55), (1.42, -.55)], r=.80, n=19, dur=.27, ini=3, dobles=.45, sem=5, fin=0),
       # reto: el video no muestra la respuesta
       dict(pos=[(-1.22, 1.0), (0, 1.0), (1.22, 1.0), (-1.36, -.62), (0, -.62), (1.36, -.62)], r=.74, n=24, dur=.23, ini=4, dobles=.6, sem=11, fin=3, abierto=True)]
def lugar(a, b, u, lado):   # recorre media elipse
    e = u * u * (3 - 2 * u); dx, dz = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dz); k = math.sin(e * math.pi) * lado; c = (1 - math.cos(e * math.pi)) / 2
    return a[0] + dx * c - dz / L * k, a[1] + dz * c + dx / L * k
def choca(P, movs, r):
    m = {}; [m.update({a: (a, b, l), b: (b, a, l)}) for a, b, l in movs]; d = 9
    for q in range(1, 30):
        X = [lugar(P[i], P[m[i][1]], q / 30, m[i][2]) if i in m else P[i] for i in range(len(P))]
        d = min([d] + [math.dist(X[i], X[j]) for i in range(len(P)) for j in range(i)]); 
        if max(abs(x) for x, _ in X) > 1.95 or min(z for _, z in X) < -1.75: return True
    return d < 1.04 * r * .97
sal = []
for N in NIV:
    P, r = N["pos"], random.Random(N["sem"]); par = [(a, b, l) for a in range(len(P)) for b in range(a) for l in (.56 * N["r"], -.56 * N["r"], 1.1 * N["r"], -1.1 * N["r"]) if not choca(P, [(a, b, l)], N["r"])]
    for intento in range(200000):
        b, J, ult, toques = N["ini"], [], None, 0
        while len(J) < N["n"]:
            vueltas = locals().get("vueltas", 0) + 1; assert vueltas < 5e6, "sin solución"
            m = [r.choice(par)]; 
            if r.random() < N["dobles"]:
                o = [x for x in par if not set(x[:2]) & set(m[0][:2]) and not choca(P, [m[0], x], N["r"])]; m += [r.choice(o)] if o else []
            s = {frozenset(x[:2]) for x in m}
            if ult and s & ult: continue
            ult = s; J.append(m)
            for x, y, _ in m:
                if b in (x, y): b = y if b == x else x; toques += 1; break
        if b == N["fin"] and .55 * N["n"] <= toques <= .85 * N["n"]: break
    # comprobación independiente: seguir cada vaso
    vaso = list(range(len(P)))
    for m in J:
        for x, y, _ in m: vaso[x], vaso[y] = vaso[y], vaso[x]
    assert vaso.index(N["ini"]) == N["fin"]; print("nivel", len(sal) + 1, "pares", len(par), "la pelota se mueve", toques, "de", N["n"], "→ respuesta", N["fin"] + 1)
    sal.append(dict(pos=P, r=N["r"], dur=N["dur"], ini=N["ini"], fin=N["fin"], abierto=N.get("abierto", False), mov=J))
json.dump(sal, open("jugadas.json", "w"))
