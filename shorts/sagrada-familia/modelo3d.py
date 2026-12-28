"""Sagrada Familia y su barrio en 3D (recreación a escala aproximada, 1 unidad = 1 metro).
Uso: python modelo3d.py <vista> <salida.png> [ancho] [muestras]
x = derecha mirando el templo desde la calle Mallorca; y = hacia el ábside; z = arriba."""
import bpy, sys, math, random
from mathutils import Vector
import os, json
VISTA, SAL = sys.argv[1], sys.argv[2]
CAPAS = os.environ.get("CAPAS")  # si está definida, saca cada capa por separado con 20 % de margen
ANCHO = int(sys.argv[3]) if len(sys.argv) > 3 else 540
SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 32
R = random.Random(7); TAU = math.tau; pi = math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); esc = bpy.context.scene

# ---------------- materiales ----------------
MATS = {}
def mat(n, col, rug=0.85, met=0.0, var=0.0, esc_=0.35, emi=0, bump=0.0, col2=None):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = met
    if emi: b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = emi
    if var or bump:
        g = nt.nodes.new("ShaderNodeNewGeometry"); N = nt.nodes.new("ShaderNodeTexNoise"); N.inputs["Scale"].default_value = esc_; N.inputs["Detail"].default_value = 9; N.inputs["Roughness"].default_value = 0.68
        mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1, 1, 0.28); nt.links.new(g.outputs["Position"], mp.inputs[0]); nt.links.new(mp.outputs[0], N.inputs["Vector"])
        if var:
            r = nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = 0.3; r.color_ramp.elements[1].position = 0.72
            r.color_ramp.elements[0].color = (*(col2 or [c * (1 - var) for c in col]), 1); r.color_ramp.elements[1].color = (*[min(1, c * (1 + var * 0.35)) for c in col], 1)
            nt.links.new(N.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Base Color"])
        if bump:
            N2 = nt.nodes.new("ShaderNodeTexNoise"); N2.inputs["Scale"].default_value = 2.2; N2.inputs["Detail"].default_value = 6; nt.links.new(g.outputs["Position"], N2.inputs["Vector"])
            bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = 0.25; nt.links.new(N2.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    MATS[n] = m
NOCHE = VISTA in ("noche",)
mat("piedra", (0.47, 0.33, 0.19), var=0.5, bump=0.5); mat("piedravieja", (0.31, 0.205, 0.12), var=0.6, bump=0.6, esc_=0.5); mat("piedranueva", (0.55, 0.415, 0.26), var=0.3, bump=0.35)
mat("oscuro", (0.025, 0.02, 0.018)); mat("blanco", (0.86, 0.85, 0.8), 0.25, var=0.1); mat("oro", (0.85, 0.55, 0.12), 0.3, 0.7); mat("rojo", (0.55, 0.06, 0.04), 0.35); mat("verde", (0.12, 0.33, 0.12), 0.5)
mat("vidrio", (0.03, 0.045, 0.06), 0.08); mat("luz", (1, 0.62, 0.26), emi=5 if NOCHE else 0.0)
mat("cruz", (0.92, 0.93, 0.9), 0.12, emi=2.2 if NOCHE else 0.0)
mat("asfalto", (0.055, 0.055, 0.06), 0.9, var=0.3); mat("acera", (0.33, 0.31, 0.28), 0.9, var=0.25); mat("linea", (0.75, 0.75, 0.72)); mat("pasto", (0.07, 0.14, 0.03), 0.95, var=0.5); mat("tierra", (0.32, 0.24, 0.15), var=0.3)
mat("hoja", (0.075, 0.16, 0.03), 0.6, var=0.5, esc_=0.6); mat("tronco", (0.16, 0.12, 0.08)); mat("hierro", (0.03, 0.03, 0.03), 0.5); mat("persiana", (0.1, 0.17, 0.11), 0.7); mat("persiana2", (0.27, 0.15, 0.08), 0.7); mat("marco", (0.62, 0.58, 0.5))
mat("grua", (0.85, 0.5, 0.05), 0.5); mat("terraza", (0.42, 0.2, 0.12), 0.9, var=0.35, esc_=0.8); mat("tejado", (0.35, 0.32, 0.29), 0.9, var=0.3)
for i, c in enumerate([(0.62, 0.5, 0.33), (0.66, 0.57, 0.43), (0.55, 0.38, 0.25), (0.7, 0.62, 0.5), (0.5, 0.41, 0.32), (0.6, 0.45, 0.36), (0.55, 0.52, 0.45)]): mat(f"muro{i}", c, var=0.28, esc_=0.25)
mat("ladrillo", (0.42, 0.19, 0.11), var=0.25); mat("setenta", (0.72, 0.66, 0.56), var=0.2); mat("azulado", (0.2, 0.24, 0.3), 0.3)
for i, c in enumerate([(0.7, 0.7, 0.7), (0.05, 0.05, 0.06), (0.4, 0.03, 0.03), (0.06, 0.1, 0.25), (0.95, 0.75, 0.02)]): mat(f"auto{i}", c, 0.2, 0.2)
mat("lejos", (0.3, 0.27, 0.25), var=0.45, esc_=0.02); mat("cerro", (0.17, 0.21, 0.2), var=0.3, esc_=0.004); mat("geranio", (0.75, 0.03, 0.08), 0.6); mat("barro", (0.5, 0.2, 0.1), 0.8); mat("lata", (0.25, 0.45, 0.4), 0.35, 0.3); mat("madera", (0.3, 0.17, 0.08), 0.5); mat("cafe", (0.05, 0.02, 0.01), 0.1)
mat("rojozona", (0.8, 0.02, 0.01), 0.6, emi=0.9)

# ---------------- acumulador de mallas ----------------
class Malla:
    def __init__(s, n): s.n, s.v, s.f, s.m, s.mi, s.sm = n, [], [], [], {}, []
    def cara(s, pts, m, sm=False):
        i = len(s.v); s.v += pts; s.f.append(tuple(range(i, i + len(pts)))); s.m.append(s.mi.setdefault(m, len(s.mi))); s.sm.append(sm)
    def caja(s, x0, y0, z0, x1, y1, z1, m, T=None):
        T = T or (lambda x, y, z: (x, y, z)); a = [T(*p) for p in ((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]
        for q in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)): s.cara([a[i] for i in q], m)
    def torno(s, cx, cy, perf, m, n=24, sm=True, a0=0, a1=TAU):  # perf: [(r, z)…]
        for (r0, z0), (r1, z1) in zip(perf, perf[1:]):
            for k in range(n):
                a, b = a0 + (a1 - a0) * k / n, a0 + (a1 - a0) * (k + 1) / n
                s.cara([(cx + r0 * math.cos(a), cy + r0 * math.sin(a), z0), (cx + r0 * math.cos(b), cy + r0 * math.sin(b), z0), (cx + r1 * math.cos(b), cy + r1 * math.sin(b), z1), (cx + r1 * math.cos(a), cy + r1 * math.sin(a), z1)], m, sm)
    def bola(s, x, y, z, r, m, n=10, ez=1): s.torno(x, y, [(r * math.sin(pi * i / 7) + 1e-3, z - r * ez * math.cos(pi * i / 7)) for i in range(8)], m, n)
    def arco(s, x, y, z, w, h, m, T, prof=0.0, n=10):  # vano apuntado (x, z en el plano de la fachada)
        p = [(-w, 0)] + [(-w * math.cos(pi / 2 * i / n) , h * 0.55 + h * 0.45 * math.sin(pi / 2 * i / n) ** 1.0) for i in range(n + 1)]
        q = p + [(-a, b) for a, b in reversed(p[:-1])]; s.cara([T(x + a, y - prof, z + b) for a, b in q], m)
    def hacer(s):
        me = bpy.data.meshes.new(s.n); me.from_pydata(s.v, [], s.f)
        for m in s.mi: me.materials.append(MATS[m])
        me.polygons.foreach_set("material_index", s.m); me.polygons.foreach_set("use_smooth", s.sm); me.update()
        if s.n in ("terraza1", "templo"):  # une vértices para que las curvas se vean lisas
            import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=.0008); b.to_mesh(me); b.free(); me.set_sharp_from_angle(angle=math.radians(42))
        o = bpy.data.objects.new(s.n, me); esc.collection.objects.link(o); return o

# ---------------- templo ----------------
PER = lambda r, t, p=2.5: r * (1 - t ** p) ** 0.78 * (1 - 0.08 * t) + 0.35
def torre(M, cx, cy, z0, z1, r, N=12, abre=0.36, paso=1.75, m="piedra", p=2.5, pin=True):
    zz = lambda t: z0 + (z1 - z0) * t; S = 44
    M.torno(cx, cy, [(PER(r, i / S * abre, p), zz(i / S * abre)) for i in range(S // 2 * 2 + 1) if i % 4 == 0], m, 36)
    M.torno(cx, cy, [(PER(r, abre + (1 - abre) * i / 20, p) * 0.74, zz(abre + (1 - abre) * i / 20)) for i in range(21)], "oscuro", 18)
    for k in range(N):   # nervios de piedra
        a = TAU * k / N; ds = 0.34 * TAU / N
        for i in range(S):
            q = []
            for t in (i / S, (i + 1) / S):
                R0 = PER(r, t, p); q.append([(cx + R0 * f * math.cos(a + d), cy + R0 * f * math.sin(a + d), zz(t)) for f, d in ((0.72, -ds), (1.06, -ds * 0.8), (1.06, ds * 0.8), (0.72, ds))])
            for j in range(3): M.cara([q[0][j], q[0][j + 1], q[1][j + 1], q[1][j]], m)
    z = zz(abre) + 0.3
    while z < zz(0.955):  # tornavoces inclinados
        t = (z - z0) / (z1 - z0); R0 = PER(r, t, p); h = paso * 0.62
        M.torno(cx, cy, [(R0 * 0.72, z + h), (R0 * 0.99, z + 0.12), (R0 * 0.99, z), (R0 * 0.72, z + h - 0.15)], m, N * 2, False); z += paso
    if pin:  # pináculo de mosaico
        z = z1 - 1.2; M.torno(cx, cy, [(1.5, z), (1.15, z + 2.4), (0.75, z + 3.2), (1.0, z + 4.2), (0.55, z + 6), (0.8, z + 6.6)], "oro", 10); M.torno(cx, cy, [(0.8, z + 6.6), (0.5, z + 8)], "rojo", 10)
        for k in range(12): M.bola(cx + 1.75 * math.cos(k * TAU / 12), cy, z + 9.2 + 1.75 * math.sin(k * TAU / 12), 0.42, "blanco", 6)
        M.torno(cx, cy, [(0.01, z + 7.4), (1.3, z + 8.4), (1.3, z + 10), (0.01, z + 11)], "blanco", 8)
def torreventanas(M, cx, cy, z0, z1, r, N, filas, m, p=2.7, abre=0.1):  # torres centrales con ventanas triangulares
    zz = lambda t: z0 + (z1 - z0) * t; S = 60
    M.torno(cx, cy, [(PER(r, i / S, p), zz(i / S)) for i in range(S + 1)], m, N * 4)
    for k in range(N):
        a = TAU * k / N; ds = 0.09 * TAU / N * 2
        for i in range(S):
            q = [[(cx + PER(r, t, p) * f * math.cos(a + d), cy + PER(r, t, p) * f * math.sin(a + d), zz(t)) for f, d in ((0.98, -ds), (1.055, -ds * .6), (1.055, ds * .6), (0.98, ds))] for t in (i / S, (i + 1) / S)]
            for j in range(3): M.cara([q[0][j], q[0][j + 1], q[1][j + 1], q[1][j]], m)
        am = TAU * (k + 0.5) / N
        for j in range(filas):
            t0 = abre + (0.93 - abre) * j / filas; t1 = t0 + (0.93 - abre) / filas * 0.74; w = 0.29 * TAU / N; inv = j % 2
            def P(t, d, f): return (cx + PER(r, t, p) * f * math.cos(am + d), cy + PER(r, t, p) * f * math.sin(am + d), zz(t))
            for f, e, mm in ((1.035, 1.22, m), (1.05, 1.0, "luz" if NOCHE and (j + k) % 3 == 0 else "oscuro")):
                tm = (t0 + t1) / 2; ta, tb = tm - (tm - t0) * e, tm + (t1 - tm) * e
                M.cara([P(ta, -w * e, f), P(ta, w * e, f), P(tb, w * 0.12, f), P(tb, -w * 0.12, f)] if not inv else [P(ta, -w * .12, f), P(ta, w * .12, f), P(tb, w * e, f), P(tb, -w * e, f)], mm)
def cruz(M, z):  # cruz de cuatro brazos, 17 m
    e = [(1.7, 0), (1.25, 2.2), (1.45, 6), (1.45, 9.5), (1.25, 13), (1.95, 17)]; M.torno(0, 0, [(r * 1.15, z + h) for r, h in e] + [(0.01, z + 17)], "cruz", 8, False)
    for a in range(4):
        ca, sa = math.cos(a * pi / 2), math.sin(a * pi / 2); T = lambda x, y, zq: (x * ca - y * sa, x * sa + y * ca, zq); pr = [(0.6, 1.3), (3.8, 1.15), (6.75, 1.85)]
        for (x0, r0), (x1, r1) in zip(pr, pr[1:]):
            for k in range(8):
                A, B = TAU * k / 8, TAU * (k + 1) / 8; M.cara([T(x0, r0 * math.cos(A), z + 8 + r0 * math.sin(A)), T(x0, r0 * math.cos(B), z + 8 + r0 * math.sin(B)), T(x1, r1 * math.cos(B), z + 8 + r1 * math.sin(B)), T(x1, r1 * math.cos(A), z + 8 + r1 * math.sin(A))], "cruz")
        M.cara([T(6.75, 1.85 * math.cos(TAU * k / 8), z + 8 + 1.85 * math.sin(TAU * k / 8)) for k in range(8)], "cruz")
def templo(gloria=False):
    M = Malla("templo"); I = lambda x, y, z: (x, y, z)
    # naves
    M.caja(-22.5, -50, 0, 22.5, 16, 31, "piedranueva"); M.caja(-15, -50, 31, 15, 16, 46, "piedranueva"); M.caja(-7.5, -50, 46, 7.5, 16, 56, "piedranueva"); M.caja(-31, -15, 0, 31, 15, 46, "piedranueva"); M.caja(-23, -15, 46, 23, 15, 58, "piedranueva")
    M.torno(0, 12, [(24, 0), (24, 38), (20, 44), (15, 47), (15, 60), (9, 66)], "piedra", 28)
    # basamento de las torres centrales
    M.torno(0, 0, [(22, 56), (21, 62), (16, 68), (10, 74)], "piedranueva", 32)
    # ventanales laterales y remates
    for s in (-1, 1):
        for i in range(5):
            y = -46.2 + i * 7.5; T = lambda a, b, z, s=s: (s * (22.5 + b * 1), a, z)
            for (w, h, z, m, o) in ((2.9, 13, 4, "piedra", .15), (2.3, 11.6, 4.6, "vidrio", .22), (2.9, 11, 18.5, "piedra", .15), (2.3, 9.8, 19, "vidrio", .22)): M.arco(y, o, z, w, h, m, T)
            M.caja(y - .15, .2, 4.6, y + .15, .4, 15, "piedra", T); M.bola(s * 18.8, y, 34, 1, "oro"); M.torno(s * 22, y + 3.7, [(1.2, 0), (1.2, 31), (1.5, 34), (0.9, 37), (1.4, 38.4), (.2, 41)], "piedranueva", 10)
            T2 = lambda a, b, z, s=s: (s * (15 + b), a, z); M.arco(y, .15, 33.5, 2.9, 11, "piedra", T2); M.arco(y, .22, 34, 2.3, 9.8, "vidrio", T2)
            M.cara([(s * 22.5, y - 3.7, 31), (s * 22.5, y, 38), (s * 22.5, y + 3.7, 31)], "piedranueva"); M.bola(s * 22.5, y, 39, 1.2, ["oro", "rojo", "verde", "oro", "rojo"][i], 10, 1.35)
    # muro frontal actual (donde irá la fachada de la Gloria)
    F = lambda a, b, z: (a, -50 - b, z)
    for x, w, h, z in ((-18.7, 2.6, 17, 9), (-11.2, 2.6, 19, 9), (0, 4.6, 26, 14), (11.2, 2.6, 19, 9), (18.7, 2.6, 17, 9), (-11.2, 2.4, 11, 33), (11.2, 2.4, 11, 33)):
        for e, m, o in ((1.22, "piedra", .15), (1.0, "vidrio", .3)): M.arco(x, o, z - (e - 1) * 3, w * e, h * (1 + (e - 1) * .5), m, F)
        for dx in (-w / 3, w / 3): M.caja(x + dx - .13, .3, z, x + dx + .13, .55, z + h * .8, "piedra", F)
        for q in range(1, 4): M.caja(x - w * .93, .3, z + h * .2 * q, x + w * .93, .5, z + h * .2 * q + .25, "piedra", F)
    for e, m, o in ((3.3, "piedra", .2), (2.6, "vidrio", .35)): M.cara([F(e * math.cos(k * TAU / 24), o, 47 + e * math.sin(k * TAU / 24)) for k in range(24)], m)
    for x in (-22.5, -15, -7.5, 7.5, 15, 22.5): M.torno(x, -50.2, [(1.25, 0), (1.05, 30 if abs(x) > 16 else 46), (.7, 33 if abs(x) > 16 else 50), (1.1, 35 if abs(x) > 16 else 52), (.1, 38 if abs(x) > 16 else 56)], "piedranueva", 10)
    M.cara([F(-7.5, 0, 56), F(0, 0, 64), F(7.5, 0, 56)], "piedranueva"); M.torno(0, -49.6, [(1.2, 60), (.8, 66), (1.4, 67.5), (.1, 71)], "blanco", 10)
    # torres
    for s in (-1, 1):
        v = "piedravieja" if s > 0 else "piedra"
        for y, h in ((-12.6, 98.5), (-5, 107), (5, 107), (12.6, 98.5)): torre(M, s * 37, y, 0, h - 9, 4.3, m=v)
        for k in range(7):  # pórtico
            y = -15 + k * 5; M.torno(s * 42, y, [(.9, 0), (.7, 18 + 9 * (1 - abs(k - 3) / 3)), (1.5, 22 + 9 * (1 - abs(k - 3) / 3)), (.1, 27 + 9 * (1 - abs(k - 3) / 3))], v, 9)
        M.caja(min(s * 30, s * 39), -16, 0, max(s * 30, s * 39), 16, 27, v)
    for x in (-1, 1):
        for y in (-1, 1):
            torreventanas(M, x * 13, y * 13, 44, 126, 6.3, 8, 15, "piedranueva"); M.torno(x * 13, y * 13, [(1.1, 125), (1.6, 128), (1.2, 131), (1.9, 133), (.2, 137)], "blanco", 12); 
            for k in (-1, 1): M.cara([(x * 13, y * 13, 129), (x * 13 + k * 3.6, y * 13, 134.5), (x * 13 + k * 3, y * 13, 129.6), (x * 13, y * 13, 127)], "blanco")
    torreventanas(M, 0, 27, 40, 128, 7.3, 8, 13, "piedra"); 
    for k in range(12):
        a = k * TAU / 12; q = lambda A, r: (r * math.cos(A), 27 + .0, 134 + r * math.sin(A)); M.cara([q(a - .26, 1.3), q(a, 4.6), q(a + .26, 1.3), (0, 26, 134)], "cruz"); M.cara([q(a - .26, 1.3), q(a, 4.6), q(a + .26, 1.3), (0, 28, 134)], "cruz")
    torreventanas(M, 0, 0, 56, 155.5, 10.4, 12, 14, "piedranueva", 2.9); cruz(M, 155.3)
    # claustro y sacristías
    for s in (-1, 1):
        M.caja(min(s * 38, s * 46), -52, 0, max(s * 38, s * 46), -17, 13, "piedra"); M.caja(min(s * 38, s * 46), 17, 0, max(s * 38, s * 46), 46, 13, "piedra")
        for i in range(7):
            y = -50 + i * 5; T = lambda a, b, z, s=s: (s * (46 + b), a, z); M.arco(y, .1, 2, 1.7, 9, "vidrio", T); M.cara([T(y - 2.5, 0, 13), T(y, 0, 17), T(y + 2.5, 0, 13)], "piedra")
        M.torno(s * 40, 40, [(8, 0), (8, 18), (7, 26), (4.4, 35), (1, 42), (.2, 47)], "piedranueva", 12)
    if gloria:
        for d, h in ((-23, 92), (23, 92), (-8.4, 103), (8.4, 103)): torre(M, d, -57, 0, h, 5.4, m="piedranueva", abre=.4)
        M.caja(-31, -63, 0, 31, -49, 30, "piedranueva")
        for i in range(17):
            u = (i - 8) / 8; x = u * 28.5; h = 31 + 25 * (1 - abs(u) ** 1.25); M.torno(x, -61.5, [(2.6, 0), (2.5, h - 8), (3.1, h - 5), (2.2, h - 2), (1.1, h + 4), (.1, h + 7)], "piedranueva", 12)
            for q in range(5): M.bola(x + R.uniform(-2.5, 2.5), -63.5 + R.uniform(-1, 1), h - 7 + R.uniform(-4, 3), R.uniform(1.2, 2.2), "piedranueva", 10, .7)
        G = lambda a, b, z: (a, -64.2 - b, z)
        for d, w, h in ((-26, 2.9, 19), (26, 2.9, 19), (-17.3, 3.2, 23), (17.3, 3.2, 23), (-8.8, 3.3, 27), (8.8, 3.3, 27), (0, 4, 34)):
            for k, (e, mm) in enumerate(((1.25, "piedra"), (1.1, "piedranueva"), (.95, "piedra"), (.8, "oscuro"))): M.arco(d, .1 + k * .12, 4, w * e, h * (1 + (e - 1) * .3), mm, G)
        for d in (-30, -21.6, -13, -4.8, 4.8, 13, 21.6, 30): M.torno(d, -66, [(.8, 4), (.6, 17), (1.6, 20), (2.1, 21)], "piedranueva", 12)
        # escalinata: terraza, puente sobre la calle Mallorca y bajada por la manzana de enfrente
        M.caja(-30, -88, 5, 30, -62, 6.2, "acera"); 
        for x in (-30, 30): M.caja(x - .5, -88, 5, x + .5, -62, 7.4, "piedranueva")
        for k in range(26): M.caja(-30 - k * .25, -88 - (k + 1) * 1.15, 0, 30 + k * .25, -88 - k * 1.15, 6.1 - k * .235, "piedranueva")
        for s in (-1, 1): M.caja(s * 33 - 2, -88, 0, s * 33 + 2, -86, 8, "piedranueva"); M.torno(s * 33, -87, [(1.5, 8), (.7, 10), (.6, 17), (1.8, 18.5), (.1, 22)], "piedranueva", 12)
    return M.hacer()

# ---------------- barrio ----------------
def edificio(M, T, w, d, h, near, tipo=None, hueco=False):
    """fachada en y=0 mirando a -y; T lleva a coordenadas del mundo"""
    if tipo == "70": m = "setenta"
    else: m = R.choice([f"muro{R.randrange(7)}"] * 6 + ["ladrillo"])
    if tipo == "70" and CAPAS: M = EXTRA["ed70"]
    M.caja(-w / 2, 0, 0, w / 2, d, h, m, T); M.caja(-w / 2 + .3, .3, h, w / 2 - .3, d - .3, h + .1, R.choice(["terraza", "terraza", "tejado"]), T)
    M.caja(-w / 2, -.25, h - .1, w / 2, .3, h + .9, m, T); M.caja(-w / 2, d - .3, h, w / 2, d, h + .9, m, T)
    for _ in range(2): x = R.uniform(-w / 2 + 2, w / 2 - 4); y = R.uniform(4, d - 5); M.caja(x, y, h, x + R.uniform(2, 4), y + R.uniform(2, 4), h + R.uniform(1.8, 3.2), R.choice(["muro3", "ladrillo", m]), T)
    fl = 3.15 if tipo == "70" else 3.5; pb = 4.4; n = max(2, round(w / (3.3 if tipo != "70" else 4.2))); per = R.choice(["persiana", "persiana2", "marco"])
    if near or R.random() < .8: M.caja(-w / 2 + .5, -.03, .3, w / 2 - .5, .1, pb - .9, "vidrio", T)
    if near:
        for i in range(n + 1): x = -w / 2 + w * i / n; M.caja(max(-w / 2, x - .35), -.12, 0, min(w / 2, x + .35), 0, pb - .5, m, T)
        M.caja(-w / 2, -.35, pb - .6, w / 2, 0, pb - .2, "marco", T)
    f = 0; z = pb
    if near:
        zz = pb
        while zz + fl <= h + .2:
            for i in range(n):
                x = -w / 2 + w * (i + .5) / n; on = NOCHE and R.random() < .4; M.caja(x - .75, d - .05, zz + .5, x + .75, d + .06, zz + 2.5, "luz" if on else "vidrio", T); M.caja(x - .9, d, zz + 2.5, x + .9, d + .15, zz + 2.7, "marco", T)
                if R.random() < .5 and not on: M.caja(x - .75, d, zz + R.uniform(.9, 2), x + .75, d + .1, zz + 2.5, per, T)
            M.caja(-w / 2 + .6, d, zz, w / 2 - .6, d + 1.3, zz + .15, "marco", T); M.caja(-w / 2 + .6, d + 1.25, zz + .1, w / 2 - .6, d + 1.3, zz + 1.05, R.choice([m, "hierro"]), T); zz += fl
    while z + fl <= h + .2:
        for i in range(n):
            x = -w / 2 + w * (i + .5) / n; ww = .62 if tipo != "70" else 1.55; hh = 2.35; on = NOCHE and R.random() < .45
            M.caja(x - ww, -.05, z + .25, x + ww, .05, z + .25 + hh, "luz" if on else "vidrio", T)
            if near:
                for a in (-1, 1): M.caja(x + a * ww - .09, -.16, z + .2, x + a * ww + .09, 0, z + .4 + hh, "marco", T)
                M.caja(x - ww - .15, -.2, z + .25 + hh, x + ww + .15, 0, z + .5 + hh, "marco", T); M.caja(x - .04, -.09, z + .25, x + .04, 0, z + .25 + hh, "marco", T)
                q = R.random()
                if q < .55 and not on: M.caja(x - ww, -.1, z + .25 + hh * (1 - R.uniform(.25, .8)), x + ww, -.04, z + .25 + hh, per, T)
                if tipo != "70":
                    M.caja(x - 1.15, -.95, z, x + 1.15, 0, z + .16, "marco", T); M.caja(x - 1.15, -.95, z + 1.1, x + 1.15, -.9, z + 1.17, "hierro", T)
                    for k in range(17): xx = x - 1.13 + k * .141; M.caja(xx, -.94, z + .1, xx + .03, -.91, z + 1.1, "hierro", T)
                    for a in (-1.15, 1.11):
                        for k in range(5): M.caja(x + a, -.9 + k * .19, z + .1, x + a + .03, -.87 + k * .19, z + 1.1, "hierro", T)
                        M.caja(x + a, -.95, z + 1.1, x + a + .04, 0, z + 1.17, "hierro", T)
                    if R.random() < .3:
                        for k in range(4): M.bola(x - .8 + k * .5, -.8, z + .55, .3, "hoja", 6)
            elif tipo != "70": M.caja(x - 1.1, -.8, z + .02, x + 1.1, 0, z + .14, "marco", T); M.caja(x - 1.1, -.82, z + .1, x + 1.1, -.78, z + 1, "hierro", T) if R.random() < .6 else None
        if tipo == "70":  # balcones corridos y toldos
            M.caja(-w / 2, -1.5, z - .15, w / 2, 0, z + .1, "setenta", T); M.caja(-w / 2, -1.5, z + .1, w / 2, -1.4, z + 1.0, "ladrillo", T)
            for i in range(0, n, 2): M.caja(-w / 2 + w * i / n, -1.5, z, -w / 2 + w * i / n + .2, 0, z + fl, "setenta", T)
            for i in range(n):
                if R.random() < .4: x = -w / 2 + w * (i + .5) / n; M.cara([T(x - 1.6, -.05, z + 2.8), T(x + 1.6, -.05, z + 2.8), T(x + 1.6, -1.7, z + 1.9), T(x - 1.6, -1.7, z + 1.9)], R.choice(["verde", "terraza", "oro", "persiana"]))
        z += fl; f += 1
TREES = []
EXTRA = {}; ZONA = [""]
def arbol(x, y, s=1): TREES.append((x, y, s, ZONA[0]))
def manzana(M, cx, cy, near=False, frente=False):
    L, ch = 56.5, 14.2; M.torno(cx, cy, [(0, .16)], "acera", 8) ; o = [(-L, -L + ch), (-L + ch, -L), (L - ch, -L), (L, -L + ch), (L, L - ch), (L - ch, L), (-L + ch, L), (-L, L - ch)]
    M.cara([(cx + x * 1.0, cy + y * 1.0, .16) for x, y in o], "tierra"); e = 1 + 4.5 / L; M.cara([(cx + x * e, cy + y * e, .12) for x, y in o], "acera")
    for i in range(8):
        a, b = Vector(o[i]), Vector(o[(i + 1) % 8]); u = (b - a).normalized(); n = Vector((-u.y, u.x)); lar = (b - a).length  # n apunta hacia adentro
        q = 0
        while q < lar - .5:
            w = lar if lar < 30 else min(R.uniform(11, 17), lar - q); w = lar - q if lar - q - w < 8 else w; h = 4.4 + 3.5 * R.choice([4, 5, 5, 5, 6, 6]) + .3; tipo = None
            if frente and i == 5:  # fachada norte: calle Mallorca, frente al templo
                if abs(q - 22) < 1e-6: w, h, tipo = 40, 4.4 + 3.15 * 10 + .3, "70"
                elif q < 22: w = 11
                else: w = max(11, (lar - q) / round((lar - q) / 11.5))
            h += R.uniform(0, .3) if tipo is None else 0  # evita techos exactamente a la misma altura
            c = a + u * (q + w / 2); T = lambda x, y, z, c=c, u=u, n=n: (cx + c.x + u.x * x + n.x * y, cy + c.y + u.y * x + n.y * y, z)
            edificio(M, T, w - .02, 19 if lar > 30 else 17, h, near, tipo); q += w
        if lar > 30:
            for k in range(9): p = a + u * (lar * (k + .5) / 9) - n * 3.4; arbol(cx + p.x, cy + p.y, R.uniform(.8, 1.15))
P = 133; CY = -8.5
def barrio(nivel, quita=None, radio=4, sin=()):
    M = Malla("barrio"); M.cara([(-9000, -9000, -.3), (9000, -9000, -.3), (9000, 9000, -.3), (-9000, 9000, -.3)], "lejos"); q = (radio + .5) * P + 12; M.cara([(-q, CY - q - 2 * P, 0), (q, CY - q - 2 * P, 0), (q, CY + q, 0), (-q, CY + q, 0)], "asfalto")
    for _ in range(5200):  # ciudad lejana
        a = R.uniform(-.75, pi + .75); d = q * 1.1 + 3400 * R.random() ** 1.5; x, y = d * math.cos(a), d * math.sin(a)
        if abs(x) < q and y < CY + q: continue
        w = R.uniform(9, 26); M.caja(x - w, y - w, 0, x + w, y + w, R.uniform(14, 28) + (R.uniform(10, 35) if R.random() < .04 else 0), R.choice(["muro0", "muro1", "muro3", "muro6", "ladrillo", "lejos"]))
    for f, (y0, al) in enumerate(((5200, 260), (6300, 430))):  # sierra de Collserola
        L = [(x * 260 - 9000, al * (.55 + .3 * math.sin(x * .19 + f * 2) + .18 * math.sin(x * .53 + f) + .05 * math.sin(x * 1.7))) for x in range(70)]
        for (x0, h0), (x1, h1) in zip(L, L[1:]): M.cara([(x0, y0 - 900, 0), (x1, y0 - 900, 0), (x1, y0, h1), (x0, y0, h0)], "cerro", True)
    if CAPAS: EXTRA["casas"] = Malla("casas"); EXTRA["ed70"] = Malla("casas_ed70"); sin = ()
    for i in range(-radio, radio + 1):
        for j in range(-radio, radio + 3):
            cx, cy = i * P, CY - j * P
            if (i, j) in sin: continue
            if j == 0 and i == 0: M.cara([(cx + x, cy + y, .12) for x, y in ((-61, -61), (61, -61), (61, 61), (-61, 61))], "acera"); continue
            if j == 0 and abs(i) == 1:  # plazas a los lados del templo
                M.cara([(cx + x, cy + y, .12) for x, y in ((-61, -61), (61, -61), (61, 61), (-61, 61))], "acera"); M.cara([(cx + x, cy + y, .2) for x, y in ((-52, -52), (52, -52), (52, 52), (-52, 52))], "pasto")
                for k in range(46): arbol(cx + R.uniform(-54, 54), cy + R.uniform(-54, 54), R.uniform(.9, 1.5))
                continue
            fr = i == 0 and j in (1, 2) and CAPAS; ZONA[0] = "casas" if fr else ""
            manzana(EXTRA["casas"] if fr else M, cx, cy, (i, j) in nivel, frente=(i, j) == (0, 1)); ZONA[0] = ""
    for i in range(-radio, radio + 1):  # marcas viales y autos
        for ax in (0, 1):
            g = (i + .5) * P if ax == 0 else CY + (i + .5) * P
            for k in range(-70, 70): M.cara([((g - .08, k * 6, .02), (g + .08, k * 6, .02), (g + .08, k * 6 + 3, .02), (g - .08, k * 6 + 3, .02)), ((k * 6, g - .08, .02), (k * 6 + 3, g - .08, .02), (k * 6 + 3, g + .08, .02), (k * 6, g + .08, .02))][ax], "linea")
            for k in range(26):
                s = R.uniform(-420, 420); l = g + R.choice([-4.6, -1.6, 1.6, 4.6]); m = R.choice(["auto0", "auto0", "auto1", "auto1", "auto2", "auto3", "auto4"])
                if VISTA == 'bloque' and ax == 1 and abs(g + 75) < 2 and s < -8: continue  # sin autos pegados a la cámara
                T = (lambda x, y, z, s=s, l=l: (l + x, s + y, z)) if ax == 0 else (lambda x, y, z, s=s, l=l: (s + y, l + x, z))
                M.caja(-.9, -2.1, .3, .9, 2.1, .95, m, T); M.caja(-.78, -1.3, .95, .78, 1.2, 1.5, "vidrio", T); M.caja(-.72, -1.0, 1.5, .72, .95, 1.56, m, T)
                for a in (-1.3, 1.3): M.caja(-.92, a - .33, 0, .92, a + .33, .62, "hierro", T)
    M.hacer(); mallas = []
    for e in EXTRA.values(): e.hacer()
    for v in range(4):  # plátanos de sombra
        A = Malla(f"arbol{v}"); A.torno(0, 0, [(.24, 0), (.17, 4), (.1, 7)], "tronco", 7); cs = [(R.uniform(-1.6, 1.6), R.uniform(-1.6, 1.6), R.uniform(5, 9.5), R.uniform(1.3, 2.1)) for _ in range(9)]
        for _ in range(1500):
            x, y, z, r = R.choice(cs); d = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized() * r * R.uniform(.7, 1.05); c = Vector((x, y, z)) + d; a = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, .6))).normalized() * .24; b = a.cross(d).normalized() * .24
            A.cara([tuple(c - a - b), tuple(c + a - b), tuple(c + a + b), tuple(c - a + b)], "hoja")
        o = A.hacer(); o.hide_render = True; mallas.append(o.data)
    for x, y, s, zo in TREES:
        o = bpy.data.objects.new("casas_arbol" if zo else "a", R.choice(mallas)); o.location = (x, y, .1); o.scale = (s, s, s); o.rotation_euler.z = R.uniform(0, TAU); esc.collection.objects.link(o)
def grua(x, y, h, giro):
    M = Malla("grua"); ca, sa = math.cos(giro), math.sin(giro); T = lambda a, b, z: (x + a * ca - b * sa, y + a * sa + b * ca, z)
    for a in (-.9, .9):
        for b in (-.9, .9): M.caja(a - .1, b - .1, 0, a + .1, b + .1, h, "grua", T)
    for k in range(int(h / 2)):
        z = k * 2
        for b in (-.9, .9): M.cara([T(-.9, b, z), T(-.9, b, z + .2), T(.9, b, z + 2.2), T(.9, b, z + 2)], "grua"); M.cara([T(b, -.9, z), T(b, -.9, z + .2), T(b, .9, z + 2.2), T(b, .9, z + 2)], "grua")
    for b, z in ((-.7, h), (.7, h), (0, h + 1.5)): M.caja(-16, b - .09, z, 48, b + .09, z + .18, "grua", T)
    for k in range(-8, 24):
        for b in (-.7, .7): M.cara([T(k * 2, b, h), T(k * 2 + .15, b, h), T(k * 2 + 1.1, 0, h + 1.5), T(k * 2 + .95, 0, h + 1.5)], "grua"); M.cara([T(k * 2 + 2, b, h), T(k * 2 + 1.85, b, h), T(k * 2 + .95, 0, h + 1.5), T(k * 2 + 1.1, 0, h + 1.5)], "grua")
    M.caja(-15, -1, h - 3, -11, 1, h, "acera", T); M.caja(-.1, -.1, h, .1, .1, h + 8, "grua", T); M.caja(30, -.03, h - 30, 30.06, .03, h, "hierro", T); M.hacer()

# ---------------- cámara, sol y cielo ----------------
def camara(pos, mira, lente, giro=0):
    c = bpy.data.cameras.new("c"); c.lens = lente; c.sensor_fit = "VERTICAL"; c.sensor_height = 36; c.clip_end = 6000; o = bpy.data.objects.new("c", c); o.location = pos; d = Vector(mira) - Vector(pos)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); esc.collection.objects.link(o); esc.camera = o; return c
def cielo(elev, azim, sol=3.2, fuerza=.32, expo=0, aire=1.0, color=(1, .93, .82)):
    w = bpy.data.worlds.new("w"); esc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]; bg.inputs[1].default_value = 1
    # degradado de cielo con nubes suaves
    tc = nt.nodes.new("ShaderNodeTexCoord"); sx = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Generated"], sx.inputs[0]); r = nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(sx.outputs[2], r.inputs[0])
    paleta = PAL; r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = paleta[0][0], (*paleta[0][1], 1); r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = paleta[-1][0], (*paleta[-1][1], 1)
    for p, c in paleta[1:-1]: e = r.color_ramp.elements.new(p); e.color = (*c, 1)
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.3, 1.3, 4.6); nt.links.new(tc.outputs["Generated"], mp.inputs[0]); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 2.6; n.inputs["Detail"].default_value = 12; n.inputs["Roughness"].default_value = .58; nt.links.new(mp.outputs[0], n.inputs["Vector"])
    rr = nt.nodes.new("ShaderNodeValToRGB"); rr.color_ramp.elements[0].position = .52; rr.color_ramp.elements[1].position = .74; rr.color_ramp.elements[1].color = (NUBE[1],) * 3 + (1,); nt.links.new(n.outputs[0], rr.inputs[0])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; nt.links.new(rr.outputs[0], mx.inputs[0]); nt.links.new(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*NUBE[0], 1); nt.links.new(mx.outputs[2], bg.inputs[0])
    l = bpy.data.lights.new("sol", "SUN"); l.energy = sol; l.angle = math.radians(.9); l.color = color; o = bpy.data.objects.new("sol", l); a = math.radians(azim); e = math.radians(elev)
    d = Vector((math.cos(e) * math.sin(a), -math.cos(e) * math.cos(a), math.sin(e))); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); esc.collection.objects.link(o); esc.view_settings.exposure = expo
DIA = [(0, (.62, .72, .85)), (.08, (.50, .66, .88)), (.35, (.16, .36, .72)), (1, (.06, .18, .5))]; ORO = [(0, (.95, .62, .36)), (.1, (.85, .62, .48)), (.3, (.38, .46, .62)), (1, (.1, .2, .42))]; NOC = [(0, (.34, .16, .14)), (.12, (.18, .12, .2)), (.4, (.035, .05, .13)), (1, (.012, .02, .06))]
PAL, NUBE = DIA, ((.95, .95, .96), .8)
C2 = {(0, 1), (-1, 1), (1, 1)}
if VISTA == "frente":     # el templo hoy, desde lo alto de la calle Mallorca
    PAL, NUBE = ORO, ((1, .84, .7), .75); templo(); barrio(C2, radio=3); grua(-30, -57, 78, 2.6); grua(27, 24, 118, .5); cielo(26, -52, 4.0, color=(1, .76, .52)); camara((-42, -285, 88), (0, -20, 84), 40)
elif VISTA == "calle":    # a ras de calle
    PAL, NUBE = DIA, ((.95, .95, .96), .8); templo(); barrio(C2, radio=2); grua(-30, -57, 78, 2.6); cielo(42, -40, 3.6); camara((-62, -84, 2.2), (-2, -22, 62), 21)
elif VISTA == "proyecto":
    PAL, NUBE = ORO, ((1, .86, .74), .7); templo(True); barrio(C2, radio=3, sin={(0, 1), (0, 2)}); M = Malla("paseo_piso"); M.caja(-56, -335, 0, 56, -87, .15, "acera"); M.caja(-30, -335, .15, 30, -122, .2, "muro3")
    for s in (-1, 1):
        M.caja(min(s * 35, s * 52), -330, .15, max(s * 35, s * 52), -96, .25, "pasto")
        for k in range(34): o = bpy.data.objects.new("paseo", bpy.data.objects["arbol%d" % (k % 4)].data); o.location = (s * (38 if k % 2 else 48), -98 - k * 6.7, .1); o.rotation_euler.z = k; o.scale = (1.1,) * 3; esc.collection.objects.link(o)
    M.hacer(); cielo(30, -42, 4.0, color=(1, .8, .58)); camara((-58, -285, 48), (0, -30, 68), 37)
elif VISTA == "terraza":  # la vecina: su terraza frente al templo
    PAL, NUBE = ORO, ((1, .84, .7), .75); templo(); barrio(C2, radio=2); cielo(26, -62, 4.2, color=(1, .76, .52)); Z = 36.2; M = Malla("terraza1"); M.caja(-14, -100, Z - .2, 14, -87, Z, "terraza"); M.caja(-14, -87.2, Z, 14, -87, Z + .35, "setenta"); M.caja(-14, -87.14, Z + 1.05, 14, -87.06, Z + 1.12, "hierro")
    for k in range(220): M.caja(-14 + k * .127, -87.11, Z + .3, -13.975 + k * .127, -87.09, Z + 1.08, "hierro")
    for x, y, e in ((-1.55, -87.6, 1), (-.95, -87.55, .8), (1.0, -87.6, .95), (1.75, -87.7, 1.15), (2.6, -87.6, .9), (-2.4, -87.6, 1.1)):
        M.torno(x, y, [(.13 * e, Z), (.2 * e, Z + .34 * e), (.22 * e, Z + .34 * e), (.22 * e, Z + .4 * e), (.01, Z + .39 * e)], "barro", 20)
        for _ in range(150): a, b, h = R.uniform(0, TAU), .36 * e * R.random() ** .6, Z + e * R.uniform(.42, .95); v = Vector((x + b * math.cos(a), y + b * math.sin(a), h)); p = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized() * .05; g = p.cross(Vector((.3, .5, .8))).normalized() * .05; M.cara([tuple(v - p), tuple(v + g), tuple(v + p), tuple(v - g)], "hoja")
        for _ in range(16): a, b = R.uniform(0, TAU), .34 * e * R.random() ** .5; M.bola(x + b * math.cos(a), y + b * math.sin(a), Z + e * R.uniform(.7, 1.02), .05, "geranio", 8)
    x, y = .28, -89.0; M.torno(x, y, [(.42, Z + .72), (.43, Z + .74), (.42, Z + .76), (.001, Z + .76)], "madera", 96); M.torno(x, y, [(.2, Z), (.03, Z + .05), (.03, Z + .73)], "hierro", 14)
    q = Z + .76; M.torno(x - .13, y + .02, [(.075, q), (.085, q + .012), (.001, q + .012)], "blanco", 48); M.torno(x - .13, y + .02, [(.03, q + .012), (.042, q + .05), (.045, q + .1), (.04, q + .1), (.038, q + .085)], "blanco", 48); M.torno(x - .13, y + .02, [(.039, q + .085), (.0005, q + .085)], "cafe", 24)
    X = x + .16; M.torno(X, y, [(.09, q), (.095, q + .16), (.05, q + .2), (.05, q + .22)], "lata", 48)  # regadera
    for k in range(60): t = k / 60; M.torno(X + .08 + .17 * t, y, [(.016, q + .05 + .17 * t), (.015, q + .062 + .17 * t)], "lata", 12)
    M.torno(X + .26, y, [(.016, q + .22), (.04, q + .25), (.001, q + .255)], "lata", 14)
    for k in range(70): a = pi * k / 70 + .5 * pi; M.bola(X - .08 + .08 * math.cos(a), y, q + .12 + .08 * math.sin(a), .011, "lata", 6)
    M.hacer(); camara((.05, -90.9, Z + 1.42), (0, -60, Z + 11.2), 20)
elif VISTA in ("aerea", "zonas"):
    if VISTA == "zonas":
        m = bpy.data.materials.new("zona"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (1, .03, .01, 1); e.inputs[1].default_value = .75; tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = .3; ou = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], ou.inputs[0]); MATS["zona"] = m
        Zm = Malla("zonas"); L, ch = 59, 14.8; oc = [(-L, -L + ch), (-L + ch, -L), (L - ch, -L), (L, -L + ch), (L, L - ch), (L - ch, L), (-L + ch, L), (-L, L - ch)]
        for j in (1, 2):
            b = CY - j * P; Zm.cara([(x, b + y, 40) for x, y in oc], "zona")
            for k in range(8): (x0, y0), (x1, y1) = oc[k], oc[(k + 1) % 8]; Zm.cara([(x0, b + y0, .5), (x1, b + y1, .5), (x1, b + y1, 40), (x0, b + y0, 40)], "zona")
        Zm.hacer().visible_shadow = False
    templo(); barrio(set(), radio=5); cielo(46, -50, 3.6); camara((-215, -520, 420), (0, -120, 0), 40)
elif VISTA == "bloque":   # el edificio de 11 pisos con el templo detrás
    PAL, NUBE = DIA, ((.95, .95, .96), .8); templo(); barrio(C2, radio=2); cielo(40, -112, 3.8, color=(1, .88, .72)); camara((-50, -58, 9), (-3, -84, 25), 17)
elif VISTA == "noche":
    PAL, NUBE = NOC, ((.32, .2, .24), .55); templo(); barrio(C2, radio=3); cielo(8, -70, .12, color=(1, .6, .4), expo=.6)
    for x, y, z, e, t in ((-45, -95, 30, 1.6e5, (0, -50, 40)), (45, -95, 30, 1.6e5, (0, -50, 40)), (-70, -40, 28, 2.2e5, (-20, 0, 90)), (70, -40, 28, 2.2e5, (20, 0, 90)), (0, -58, 60, 2.4e5, (0, 0, 125))):
        l = bpy.data.lights.new("f", "SPOT"); l.energy = e; l.color = (1, .72, .42); l.spot_size = 1.5; l.spot_blend = .8; l.shadow_soft_size = 2; o = bpy.data.objects.new("f", l); o.location = (x, y, z); o.rotation_euler = (Vector(t) - Vector((x, y, z))).to_track_quat("-Z", "Y").to_euler(); esc.collection.objects.link(o)
    camara((-42, -285, 88), (0, -20, 84), 40)
if not NOCHE: esc.view_settings.exposure = .55
esc.render.engine = "CYCLES"; cy = esc.cycles; cy.device = "CPU"; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .04 if CAPAS else .02; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.max_bounces = 5; cy.sample_clamp_indirect = 6
esc.render.resolution_x = ANCHO; esc.render.resolution_y = ANCHO * 16 // 9; esc.render.filepath = SAL; esc.render.image_settings.file_format = "PNG"
esc.view_settings.view_transform = "AgX"
try: esc.view_settings.look = "AgX - Punchy"
except Exception as e: print(e)
if not CAPAS: bpy.ops.render.render(write_still=True); sys.exit()
esc.camera.data.sensor_height *= 1.2; esc.render.resolution_x = ANCHO * 12 // 10; esc.render.resolution_y = ANCHO * 16 // 9 * 12 // 10
from bpy_extras.object_utils import world_to_camera_view as wcv
bpy.context.view_layer.update()
def pr(*p): q = wcv(esc, esc.camera, Vector(p)); return [round((q.x - .5) * 1296 + 540, 1), round((.5 - q.y) * 2304 + 960, 1)]
J = {}
if VISTA == "frente":
    J["torres"] = [[[pr(d + k * PER(5.4, i / 14), -57, h * i / 14) for i in range(4, 15)] for k in (-1, 1)] for d, h in ((-23, 92), (23, 92), (-8.4, 103), (8.4, 103))]
    J["cuerpo"] = [pr(x, -64, z) for x, z in ((-31, 0), (-31, 34), (-16, 50), (0, 62), (16, 50), (31, 34), (31, 0))]; J["arcos"] = [[pr(d + w * math.cos(pi - pi * k / 12), -64, h * math.sin(pi * k / 12) ** .7) for k in range(13)] for d, w, h in ((-26, 2.9, 22), (-17.3, 3.2, 26), (-8.8, 3.3, 31), (0, 4, 38), (8.8, 3.3, 31), (17.3, 3.2, 26), (26, 2.9, 22))]
    J["alto"] = [pr(-60, -20, z) for z in (0, 172.5)]; J["cruz"] = pr(0, 0, 164)
if VISTA == "bloque": J["pisos"] = [[pr(x, y, z) for x, y in ((21, -83.4), (-20.2, -83.4), (-20.2, -105))] for z in [0, 4.3] + [4.4 + 3.15 * k for k in range(1, 11)] + [38.5]]
if VISTA == "proyecto": J["escalera"] = [pr(*p) for p in ((-30, -62, 6.2), (30, -62, 6.2), (30, -88, 6.2), (36.5, -118, 0), (-36.5, -118, 0), (-30, -88, 6.2))]; J["casas"] = [pr(0, -85, 0), pr(0, -198, 0)]
if VISTA in ("aerea", "zonas"): J["centros"] = [pr(0, CY - j * P, 30) for j in (1, 2)]
json.dump(J, open(f"{SAL}/{VISTA}.json", "w"))
esc.render.image_settings.color_mode = "RGBA"
C_ = lambda o: o.name.startswith("casas"); T_ = lambda o: o.name.startswith("terraza1"); PA = lambda o: o.name.startswith("paseo"); E7 = lambda o: "ed70" in o.name; AR = lambda o: o.name.startswith("casas_arbol")
nada = lambda o: False
PLAN = {"terraza": [("cielo", nada, nada), ("medio", lambda o: not T_(o), nada), ("cerca", T_, lambda o: not T_(o))], "frente": [("cielo", nada, nada), ("medio", lambda o: not C_(o), nada), ("casas", C_, nada)],
  "proyecto": [("cielo", nada, nada), ("medio", lambda o: not C_(o), C_), ("casas", C_, PA)], "bloque": [("cielo", nada, nada), ("medio", lambda o: not E7(o) and not AR(o), E7), ("ed70", E7, nada), ("arboles", AR, nada)],
  "aerea": [("todo", lambda o: True, nada)], "zonas": [("todo", lambda o: True, nada)], "noche": [("cielo", nada, nada), ("medio", lambda o: not C_(o), nada), ("casas", C_, nada)]}
base = {o.name: o.hide_render for o in bpy.data.objects}
SOLO = os.environ.get("SOLO", "").split()
for n, ve, quita in PLAN[VISTA]:
    if SOLO and n not in SOLO: continue
    for o in bpy.data.objects:
        if o.type != "MESH": continue
        o.is_holdout = n == "ed70" and not E7(o) and not AR(o)  # el vecino de al lado recorta el costado del edificio
        o.visible_camera = bool(ve(o)) or o.is_holdout; o.hide_render = base[o.name] or bool(quita(o))
    esc.render.film_transparent = n not in ("cielo", "todo"); cy.samples = 8 if n == "cielo" else SPP; esc.render.filepath = f"{SAL}/{VISTA}_{n}.png"; bpy.ops.render.render(write_still=True)
