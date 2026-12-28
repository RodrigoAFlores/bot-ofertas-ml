"""Casas torcidas de Ámsterdam en 3D (recreación, 1 unidad = 1 metro).
Uso: python modelo3d.py <vista> <salida.png> [ancho] [muestras]   vistas: calle escalera gancho torcidas troncos noche
x = derecha, la fachada mira hacia -y, z = arriba."""
import bpy, sys, math, random, os, json
T = float(os.environ.get("T", 1))          # 0 = casas derechas, 1 = inclinadas
CAPA = os.environ.get("CAPA", "").split()    # si está, solo se ven esos objetos (fondo transparente)
SIN = os.environ.get("SIN", "").split()      # objetos que no se dibujan
from mathutils import Vector
VISTA, SAL = sys.argv[1], sys.argv[2]
ANCHO = int(sys.argv[3]) if len(sys.argv) > 3 else 540
SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 32
R = random.Random(11); TAU = math.tau; pi = math.pi; NOCHE = VISTA == "noche"
bpy.ops.wm.read_factory_settings(use_empty=True); esc = bpy.context.scene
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
def camara(pos, mira, lente, giro=0):
    c = bpy.data.cameras.new("c"); c.lens = lente; c.sensor_fit = "VERTICAL"; c.sensor_height = 36; c.clip_end = 6000; o = bpy.data.objects.new("c", c); o.location = pos; d = Vector(mira) - Vector(pos)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); esc.collection.objects.link(o); esc.camera = o; return c

def matladrillo(n, col, junta=(.42, .38, .33), e=1.0, rug=.85):  # ladrillos que siguen la inclinación de la casa
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = rug
    a = nt.nodes.new("ShaderNodeAttribute"); a.attribute_name = "loc"; s = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(a.outputs["Vector"], s.inputs[0]); ad = nt.nodes.new("ShaderNodeMath"); nt.links.new(s.outputs[0], ad.inputs[0]); nt.links.new(s.outputs[1], ad.inputs[1])
    c = nt.nodes.new("ShaderNodeCombineXYZ"); nt.links.new(ad.outputs[0], c.inputs[0]); nt.links.new(s.outputs[2], c.inputs[1]); k = nt.nodes.new("ShaderNodeTexBrick"); nt.links.new(c.outputs[0], k.inputs["Vector"])
    k.inputs["Scale"].default_value = 1; k.inputs["Brick Width"].default_value = .23 * e; k.inputs["Row Height"].default_value = .078 * e; k.inputs["Mortar Size"].default_value = .006 * e; k.inputs["Color1"].default_value = (*col, 1); k.inputs["Color2"].default_value = (*[q * .62 for q in col], 1); k.inputs["Mortar"].default_value = (*junta, 1)
    N = nt.nodes.new("ShaderNodeTexNoise"); N.inputs["Scale"].default_value = .7; N.inputs["Detail"].default_value = 10; nt.links.new(a.outputs["Vector"], N.inputs["Vector"]); r = nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[0].color = (.5, .47, .45, 1); r.color_ramp.elements[1].position = .65; nt.links.new(N.outputs[0], r.inputs[0])
    x = nt.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; nt.links.new(k.outputs[0], x.inputs[6]); nt.links.new(r.outputs[0], x.inputs[7]); nt.links.new(x.outputs[2], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .5; bp.inputs["Distance"].default_value = .02; bp.invert = True; nt.links.new(k.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"]); MATS[n] = m
def matagua(n="agua", col=(.012, .028, .024)):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = .04; b.inputs["IOR"].default_value = 1.33
    g = nt.nodes.new("ShaderNodeNewGeometry"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.55, 1.5, 1); nt.links.new(g.outputs["Position"], mp.inputs[0]); N = nt.nodes.new("ShaderNodeTexNoise"); N.inputs["Scale"].default_value = 1.1; N.inputs["Detail"].default_value = 4; nt.links.new(mp.outputs[0], N.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .22; bp.inputs["Distance"].default_value = .12; nt.links.new(N.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"]); MATS[n] = m
LAD = [(.21, .085, .05), (.13, .06, .04), (.27, .125, .07), (.085, .045, .035), (.3, .16, .1), (.17, .1, .07)]
for i, c in enumerate(LAD): matladrillo(f"lad{i}", c)
matladrillo("muelle", (.16, .09, .065), e=1.5); matladrillo("calzada", (.2, .11, .085), (.1, .09, .08), e=1.1); matladrillo("teja", (.3, .1, .05), (.08, .03, .02), e=1.6); matladrillo("tejaosc", (.05, .05, .06), (.02, .02, .02), e=1.6)
mat("crema", (.62, .54, .4), var=.25, esc_=.5); mat("negra", (.035, .033, .035), .5, var=.3); mat("gris", (.3, .33, .35), var=.25, esc_=.5)
mat("blanco", (.8, .78, .71), .45, var=.12); mat("vidrio", (.02, .03, .038), .03); mat("cortina", (.55, .53, .48), .7, var=.2, esc_=3); mat("piedra", (.36, .36, .35), .8, var=.3, esc_=1.5); mat("verdeosc", (.015, .055, .035), .35); mat("rojopuerta", (.25, .02, .02), .3); mat("azulpuerta", (.02, .05, .12), .3)
mat("madera", (.24, .12, .055), .55, var=.45, esc_=2.5, bump=.2); mat("maderaclara", (.42, .26, .13), .6, var=.4, esc_=3, bump=.15); mat("hierro", (.02, .02, .022), .4, .5); mat("soga", (.5, .37, .2), .9); mat("oro", (.7, .45, .1), .3, .8)
mat("luz", (1, .5, .15), emi=1.7 if NOCHE else 0); mat("farol", (1, .66, .3), emi=45 if NOCHE else 1.5)
mat("hoja", (.13, .21, .035), .6, var=.5, esc_=.8); mat("hoja2", (.24, .24, .03), .6, var=.4, esc_=.8); mat("tronco", (.11, .085, .06), var=.4, esc_=2); mat("goma", (.02, .02, .02), .6); mat("flor", (.7, .05, .12), .6); mat("bote", (.05, .12, .17), .35); mat("botei", (.35, .2, .1), .6)
mat("turba", (.055, .032, .018), .95, var=.6, esc_=.8, bump=.8); mat("arcilla", (.12, .1, .085), .9, var=.4, esc_=.6, bump=.5); mat("arena", (.42, .26, .1), .95, var=.35, esc_=1.2, bump=.5); mat("relleno", (.13, .09, .06), .95, var=.6, esc_=1.8, bump=.9)
mat("pilote", (.27, .165, .08), .8, var=.5, esc_=2.5, bump=.5); mat("podrido", (.045, .032, .022), 1, var=.7, esc_=5, bump=1.0); mat("yeso", (.62, .55, .43), .9, var=.18, esc_=.8, bump=.12); mat("papel", (.1, .17, .16), .8, var=.15); mat("losa", (.7, .68, .62), .3); mat("losan", (.04, .04, .045), .3)
matagua()

ID = lambda x, y, z: (x, y, z)
class Malla:
    def __init__(s, n): s.n, s.v, s.l, s.f, s.m, s.mi, s.sm, s.T = n, [], [], [], [], {}, [], ID
    def cara(s, pts, m, sm=False):
        i = len(s.v); s.l += pts; s.v += [s.T(*p) for p in pts]; s.f.append(tuple(range(i, i + len(pts)))); s.m.append(s.mi.setdefault(m, len(s.mi))); s.sm.append(sm)
    def caja(s, x0, y0, z0, x1, y1, z1, m):
        a = ((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))
        for q in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)): s.cara([a[i] for i in q], m)
    def torno(s, cx, cy, perf, m, n=16, sm=True):
        for (r0, z0), (r1, z1) in zip(perf, perf[1:]):
            for k in range(n): a, b = TAU * k / n, TAU * (k + 1) / n; s.cara([(cx + r0 * math.cos(a), cy + r0 * math.sin(a), z0), (cx + r0 * math.cos(b), cy + r0 * math.sin(b), z0), (cx + r1 * math.cos(b), cy + r1 * math.sin(b), z1), (cx + r1 * math.cos(a), cy + r1 * math.sin(a), z1)], m, sm)
    def tubo(s, pts, r, m, n=8):
        P = [Vector(p) for p in pts]
        def anillo(i):
            d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = d.cross(Vector((.13, .31, .94))).normalized(); w = d.cross(u); q = r[i] if isinstance(r, list) else r
            return [tuple(P[i] + u * q * math.cos(TAU * k / n) + w * q * math.sin(TAU * k / n)) for k in range(n)]
        A = [anillo(i) for i in range(len(P))]
        for a, b in zip(A, A[1:]):
            for k in range(n): s.cara([a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]], m, True)
        s.cara(A[0], m); s.cara(A[-1], m)
    def aro(s, cx, cy, cz, r, g, m, eje="y", n=28): s.tubo([(cx + r * math.cos(TAU * k / n), cy, cz + r * math.sin(TAU * k / n)) if eje == "y" else (cx, cy + r * math.cos(TAU * k / n), cz + r * math.sin(TAU * k / n)) for k in range(n + 1)], g, m, 6)
    def placa(s, pts, y0, y1, m):  # polígono (x, z) con espesor
        s.cara([(x, y0, z) for x, z in pts], m); s.cara([(x, y1, z) for x, z in reversed(pts)], m)
        for (x0, z0), (x1, z1) in zip(pts, pts[1:] + pts[:1]): s.cara([(x0, y0, z0), (x0, y1, z0), (x1, y1, z1), (x1, y0, z1)], m)
    def hacer(s):
        me = bpy.data.meshes.new(s.n); me.from_pydata(s.v, [], s.f)
        for m in s.mi: me.materials.append(MATS[m])
        me.polygons.foreach_set("material_index", s.m); me.polygons.foreach_set("use_smooth", s.sm); at = me.attributes.new("loc", "FLOAT_VECTOR", "POINT"); at.data.foreach_set("vector", [c for p in s.l for c in p]); me.update()
        import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=.0004); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); me.set_sharp_from_angle(angle=math.radians(40))
        o = bpy.data.objects.new(s.n, me); esc.collection.objects.link(o); return o

# ---------------- casa del canal ----------------
def ventana(M, x0, x1, z0, z1, Q, luz=.55):
    g = "luz" if NOCHE and Q.random() < luz else "vidrio"; M.cara([(x0, .2, z0), (x1, .2, z0), (x1, .2, z1), (x0, .2, z1)], g); t = .075; w = x1 - x0; h = z1 - z0
    if g == "vidrio" and Q.random() < .45: a = w * Q.uniform(.16, .3); M.caja(x0, .185, z0, x0 + a, .199, z1, "cortina"); M.caja(x1 - a, .185, z0, x1, .199, z1, "cortina")
    for a in ((x0, z0, x0 + t, z1), (x1 - t, z0, x1, z1), (x0, z0, x1, z0 + t), (x0, z1 - t, x1, z1), (x0, z0 + h * .55, x1, z0 + h * .55 + .06), (x0 + w / 2 - .022, z0, x0 + w / 2 + .022, z1)): M.caja(a[0], .08, a[1], a[2], .19, a[3], "blanco")
    for q in ((.27, .8) if h > 1.4 else (.3,)): M.caja(x0, .12, z0 + h * q - .015, x1, .19, z0 + h * q + .015, "blanco")
    M.caja(x0 - .08, -.07, z0 - .1, x1 + .08, .1, z0, "piedra")
def fila(M, w, z0, z1, vanos, a, b, m, e=.3):  # franja de muro con huecos entre a y b
    M.caja(0, 0, z0, w, e, a, m); M.caja(0, 0, b, w, e, z1, m); x = 0
    for v0, v1 in vanos + [(w, w)]:
        if v0 > x: M.caja(x, 0, a, v0, e, b, m)
        x = v1
def casa(M, x, w, y=0, pisos=4, tipo="cuello", muro="lad0", inc=.03, lad=0.0, sem=1, d=11, sotano=0, gancho=True, puerta=True, piv=None):
    Q = random.Random(sem); py = w / 2 if piv is None else piv; M.T = lambda a, b, c: (x + a + lad * c, y + b - inc * max(c, 0), c - lad * (a - py) - sotano)
    H = [3.5, 3.1, 2.75, 2.45, 2.2][:pisos]; z = .5; n = 3 if w > 5.1 else 2; vw = min(1.15, w / n * .62); xs = [w * (k + .5) / n for k in range(n)]
    M.caja(-.03, -.08, -1, w + .03, .3, .5, "piedra")
    for i, h in enumerate(H):
        van = [(c - vw / 2, c + vw / 2) for c in xs]; a, b = z + .55, z + h * .87; k = Q.choice((0, n - 1)) if i == 0 and puerta else -1
        if k >= 0:   # planta baja con puerta y escalones
            x0, x1 = van[k]; fila(M, w, z, z + h, van, z, b, muro)
            for j, (p, q) in enumerate(van):
                if j != k: M.caja(p, 0, z, q, .3, a, muro); ventana(M, p, q, a, b, Q)
            c = Q.choice(("verdeosc", "rojopuerta", "azulpuerta", "negra")); M.caja(x0, .16, z, x1, .22, z + 2.15, c); M.caja(x0 - .13, -.06, z, x0 + .02, .16, b + .1, "blanco"); M.caja(x1 - .02, -.06, z, x1 + .13, .16, b + .1, "blanco"); M.caja(x0 - .2, -.13, b, x1 + .2, .16, b + .18, "blanco"); M.caja(x0, .1, z + 2.15, x1, .2, z + 2.25, "blanco"); M.caja(x0, .19, z + 2.25, x1, .21, b, "luz" if NOCHE else "vidrio")
            for u in (.12, 1.15): M.caja(x0 + .14, .14, z + u, x1 - .14, .165, z + u + .85, c)
            M.caja(x1 - .2, .08, z + 1, x1 - .13, .16, z + 1.07, "oro")
            for s in range(3): M.caja(x0 - .2, -1.0 + .3 * s, 0, x1 + .2, 0, .17 * (s + 1), "piedra")
            for u in (x0 - .16, x1 + .16): M.tubo([(u, -.95, .1), (u, -.95, 1.05), (u, -.05, 1.5)], .022, "hierro", 6)
        else:
            fila(M, w, z, z + h, van, a, b, muro)
            for p, q in van: ventana(M, p, q, a, b, Q)
        for p, q in van:
            if muro.startswith("lad"): M.caja(p - .06, -.02, b, q + .06, .06, b + .2, "blanco" if sem % 3 == 0 else muro)
        if i and Q.random() < .8:
            for u in (w * .06, w * .94): M.caja(u - .025, -.05, z - .35, u + .025, 0, z + .35, "hierro")
        z += h
    M.caja(0, .3, -1, .3, d, z, muro); M.caja(w - .3, .3, -1, w, d, z, muro); M.caja(0, d - .3, -1, w, d, z, muro); M.caja(.3, .35, .1, w - .3, d - .3, z, "negra")
    M.caja(-.04, -.1, z - .12, w + .04, .1, z + .02, "blanco")
    c = w / 2; hw = w / 2
    if tipo == "escalon": g = 3.6; ns = 6; p = []; [p.extend([(hw * (1 - k / ns), z + g * k / ns), (hw * (1 - k / ns), z + g * (k + 1) / ns)]) for k in range(ns)]
    elif tipo == "cuello": g = 4.3; p = [(hw, z), (hw, z + .35)] + [(1.25 + (hw - 1.25) * (1 - math.sin(pi / 2 * k / 8)), z + .35 + 1.5 * (1 - math.cos(pi / 2 * k / 8))) for k in range(9)] + [(1.25, z + 3.4), (1.5, z + 3.4), (1.5, z + 3.55), (.75, z + 4.05), (.01, z + g)]
    elif tipo == "campana": g = 4.0; p = [(hw, z), (hw, z + .3)] + [(1.05 + (hw - 1.05) * (.5 + .5 * math.cos(pi * k / 12)) ** 1.25, z + .3 + 2.9 * k / 12) for k in range(13)] + [(.95 * math.cos(pi / 2 * k / 6) + .01, z + 3.2 + .8 * math.sin(pi / 2 * k / 6)) for k in range(7)]
    elif tipo == "pico": g = 4.0; p = [(hw, z), (hw, z + .4), (.55, z + 3.4), (.55, z + g)]
    else: g = 1.75; p = [(hw, z), (hw, z + g)]
    con = [(c + a, b) for a, b in p] + [(c - a, b) for a, b in reversed(p)]; bor = [(c + a + .11, b + (.12 if b > z else 0)) for a, b in p] + [(c - a - .11, b + (.12 if b > z else 0)) for a, b in reversed(p)]
    M.placa(con, 0, .32, muro); M.placa(bor, .06, .4, "blanco")
    if tipo == "cornisa":
        M.caja(-.12, -.4, z + g - .32, w + .12, .5, z + g + .05, "blanco"); M.caja(-.05, -.2, z + g - .6, w + .05, .1, z + g - .32, "blanco")
        for k in range(int(w / .55)): M.caja(.2 + k * .55, -.33, z + g - .5, .34 + k * .55, 0, z + g - .32, "blanco")
    ph = z + (.35 if tipo == "cornisa" else .55); hh = .95 if tipo == "cornisa" else 1.75; hw2 = .55
    M.caja(c - hw2 - .1, -.05, ph - .1, c + hw2 + .1, .1, ph + hh + .12, "blanco"); M.caja(c - hw2, -.08, ph, c - .01, 0, ph + hh, "verdeosc"); M.caja(c + .01, -.08, ph, c + hw2, 0, ph + hh, "verdeosc")
    zb = ph + hh + (.32 if tipo != "cornisa" else .55)
    if tipo in ("cuello", "campana"):
        for s in (-1, 1): M.tubo([(c + s * (.35 + .2 * k / 8 + .12 * math.sin(k)), -.04, zb + .35 + .4 * math.cos(pi / 2 * k / 8)) for k in range(9)], .06, "blanco", 6)
    if gancho: M.caja(c - .09, -1.15, zb, c + .09, .3, zb + .22, "madera" if sem % 2 else "blanco"); M.tubo([(c, -.98, zb), (c, -.98, zb - .16), (c + .07, -.98, zb - .24), (c, -.98, zb - .32), (c - .07, -.98, zb - .25)], .022, "hierro", 6)
    te = "teja" if sem % 2 else "tejaosc"; rt = z + (g if tipo != "cornisa" else 3.2) * .86; yb = .4 if tipo != "cornisa" else 1.6
    M.cara([(0, .4, z), (c, yb, rt), (c, d, rt), (0, d, z)], te); M.cara([(w, .4, z), (c, yb, rt), (c, d, rt), (w, d, z)], te); M.cara([(0, d, z), (w, d, z), (c, d, rt)], muro)
    if tipo == "cornisa": M.cara([(0, .4, z), (w, .4, z), (c, yb, rt)], te)
    cx = w * (.2 if sem % 2 else .8); M.caja(cx - .35, d * .55, z, cx + .35, d * .55 + .9, rt + .9, "lad1"); [M.torno(cx + u, d * .55 + .45, [(.12, rt + .9), (.1, rt + 1.35)], "teja", 10) for u in (-.17, .17)]
    M.T = ID; return z, zb, g
def arbol(M, x, y, s=1, h="hoja", sem=1, dens=1):
    Q = random.Random(sem); M.tubo([(x, y, 0), (x + .05 * s, y, 1.5 * s), (x - .05 * s, y + .1, 3.4 * s)], [.17 * s, .13 * s, .1 * s], "tronco"); C = []
    for k in range(11): a = Q.uniform(0, TAU); q = Q.uniform(.8, 2.3) * s; e = (x + q * math.cos(a), y + q * math.sin(a), Q.uniform(4.2, 8) * s); M.tubo([(x, y + .1, 3.2 * s), ((x + e[0]) / 2, (y + e[1]) / 2, e[2] * .72), e], [.08 * s, .05 * s, .02 * s], "tronco", 6); C.append(e)
    for e in C:
        for _ in range(int(420 * dens)): v = Vector(e) + Vector((Q.gauss(0, .55), Q.gauss(0, .55), Q.gauss(0, .5))) * s; p = Vector((Q.gauss(0, 1), Q.gauss(0, 1), Q.gauss(0, 1))).normalized() * .085; g = p.cross(Vector((.3, .5, .8))).normalized() * .055; M.cara([tuple(v - p), tuple(v + g), tuple(v + p), tuple(v - g)], h)
def bici(M, x, y, col="hierro"):
    for u in (0, 1.05): M.aro(x + u, y, .35, .33, .018, "goma"); [M.tubo([(x + u, y, .35), (x + u + .32 * math.cos(a), y, .35 + .32 * math.sin(a))], .003, "hierro", 4) for a in [TAU * k / 12 for k in range(12)]]
    for P in ([(x, y, .35), (x + .42, y, .33), (x + .85, y, .82), (x + .3, y, .8), (x + .42, y, .33)], [(x, y, .35), (x + .3, y, .8), (x + .26, y, .98)], [(x + 1.05, y, .35), (x + .85, y, .85), (x + .82, y, 1.08)], [(x + .7, y - .27, 1.05), (x + .82, y - .1, 1.1), (x + .82, y + .1, 1.1), (x + .7, y + .27, 1.05)]): M.tubo(P, .016, col, 6)
    M.caja(x + .12, y - .07, .97, x + .38, y + .07, 1.03, "goma"); M.caja(x - .3, y - .07, .7, x + .15, y + .07, .72, "hierro")
def farol(M, x, y):
    M.torno(x, y, [(.13, 0), (.13, .35), (.06, .5), (.045, 3.3), (.1, 3.4)], "verdeosc", 12); M.torno(x, y, [(.11, 3.4), (.19, 3.85), (.001, 3.85)], "farol", 6, False); M.torno(x, y, [(.25, 3.85), (.05, 4.08), (.001, 4.2)], "verdeosc", 6, False)
    if NOCHE: l = bpy.data.lights.new("p", "POINT"); l.energy = 520; l.color = (1, .62, .3); l.shadow_soft_size = .2; o = bpy.data.objects.new("p", l); o.location = (x, y - .35, 3.7); esc.collection.objects.link(o)
def bote(M, x, y, L=5, z=-1.35, m="bote"):
    S = 14; P = lambda t, e, k: (x + L * t, y + e * (.85 * math.sin(pi * min(1, .12 + t * .95)) ** .6) * k, z)
    for a in range(S):
        t0, t1 = a / S, (a + 1) / S
        for e in (-1, 1): p, q = P(t0, e, 1), P(t1, e, 1); r, s = P(t0, e, .7), P(t1, e, .7); M.cara([(r[0], r[1], z - .2), (s[0], s[1], z - .2), (q[0], q[1], z + .55), (p[0], p[1], z + .55)], m, True); r, s = P(t0, e, .88), P(t1, e, .88); M.cara([(p[0], p[1], z + .55), (q[0], q[1], z + .55), (s[0], s[1], z + .55), (r[0], r[1], z + .55)], "maderaclara")
        p, q, r, s = P(t0, -1, .85), P(t1, -1, .85), P(t1, 1, .85), P(t0, 1, .85); M.cara([(u[0], u[1], z + .18) for u in (p, q, r, s)], "botei")
    for t in (.3, .55, .8): a, b = P(t, -1, .85), P(t, 1, .85); M.caja(a[0] - .15, a[1], z + .36, a[0] + .15, b[1], z + .42, "maderaclara")
def canal(M, x0=-60, x1=60, borde=-6.5, hasta=-90):
    M.caja(x0, borde, -.3, x1, 25, 0, "calzada"); M.caja(x0, borde - .02, -4, x1, borde + .5, -.02, "muelle"); M.caja(x0, borde - .1, -.12, x1, borde + .45, .1, "piedra"); M.caja(x0, -1.6, 0, x1, 1, .08, "piedra"); M.cara([(x0, hasta, -1.5), (x1, hasta, -1.5), (x1, borde, -1.5), (x0, borde, -1.5)], "agua")
TIPOS = ["cuello", "escalon", "campana", "cornisa", "pico"]; MUR = ["lad0", "crema", "lad3", "lad2", "gris", "lad1", "lad4", "negra", "lad5"]
def hilera(M, x, n, inc=.03, lad=lambda k: 0, sem=1, y=0, **kw):
    Q = random.Random(sem); X = []
    for k in range(n): w = Q.uniform(4.6, 6.4); casa(M, x, w, y + Q.uniform(-.07, .07), Q.choice((3, 4, 4, 4, 5)), TIPOS[(k * 2 + sem) % 5], MUR[(k * 4 + sem) % 9], inc if not callable(inc) else inc(k), lad(k), sem * 10 + k, **kw); X.append(x); x += w + .03
    return X
def cajon(M, cx, cy, cz, s=.55):
    M.caja(cx - s, cy - s, cz - s, cx + s, cy + s, cz + s, "maderaclara"); e = s + .025
    for a in (-1, 1):
        for b in (-1, 1):
            q = s * .82
            M.caja(min(a * q, a * e) + cx, min(b * q, b * e) + cy, cz - e, max(a * q, a * e) + cx, max(b * q, b * e) + cy, cz + e, "madera"); M.caja(cx - e, min(a * q, a * e) + cy, min(b * q, b * e) + cz, cx + e, max(a * q, a * e) + cy, max(b * q, b * e) + cz, "madera"); M.caja(min(a * q, a * e) + cx, cy - e, min(b * q, b * e) + cz, max(a * q, a * e) + cx, cy + e, max(b * q, b * e) + cz, "madera")
def foco(p, t, e, col=(1, .75, .5), tam=1):
    l = bpy.data.lights.new("a", "AREA"); l.energy = e; l.color = col; l.size = tam; o = bpy.data.objects.new("a", l); o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat("-Z", "Y").to_euler(); esc.collection.objects.link(o)

# ---------------- vistas ----------------
DIA = [(0, (.66, .75, .86)), (.08, (.5, .66, .88)), (.35, (.16, .36, .72)), (1, (.06, .18, .5))]; ORO = [(0, (.95, .66, .42)), (.1, (.85, .66, .52)), (.3, (.38, .48, .66)), (1, (.1, .2, .42))]; NOC = [(0, (.42, .2, .16)), (.12, (.2, .13, .22)), (.4, (.035, .05, .13)), (1, (.012, .02, .06))]
PAL, NUBE = DIA, ((.95, .95, .96), .8); M = Malla("casas"); expo = .5
if VISTA == "calle":      # a ras de calle: las fachadas se inclinan sobre quien mira
    canal(M); hilera(M, -21, 9, inc=lambda k: T * (.085 + .025 * (k % 3)), lad=lambda k: .008 * math.sin(k * 2.1), sem=3); PAL = ORO; NUBE = ((1, .86, .74), .75); cielo(38, -48, 4.2, color=(1, .84, .65))
    for k in range(3): farol(M, 7 + k * 9, -5.9); bici(M, -4.6 + k * 1.9, -1.9 - .1 * k, ["hierro", "rojopuerta", "azulpuerta"][k % 3])
    arbol(M, 9.5, -5.2, 1.0, "hoja", 4); arbol(M, 19, -5.2, 1.1, "hoja2", 5); camara((-8.6, -5.9, 1.4), (1.6, .2, 9.6), 17)
elif VISTA == "torcidas": # casas que nacen del agua, torcidas hacia los lados
    M.cara([(-80, -90, -1.5), (80, -90, -1.5), (80, .1, -1.5), (-80, .1, -1.5)], "agua"); M.caja(-60, -.12, -4, 60, .6, .02, "muelle"); L = [-.05, -.055, -.05, -.035, .045, .055, .05, .05, .05]
    hilera(M, -24, 9, inc=.02, lad=lambda k: T * L[k], sem=5, sotano=.0, puerta=False); bote(M, -3.6, -4.2, 5.2); bote(M, 3.4, -2.6, 4.2, m="rojopuerta"); cielo(40, -38, 4.0, color=(1, .9, .76)); camara((.2, -46, 5), (.2, 0, 6.6), 47)
elif VISTA == "gancho":   # de perfil: la casa inclinada y la carga colgando sin tocar
    canal(M, x0=-60); z, zb, g = casa(M, 0, 5.6, 0, 4, "cuello", "lad2", .1 * T, 0, 21, puerta=True); hilera(M, 27, 6, inc=.05, sem=2)
    Y = -.98 - .1 * T * zb; zc = 7.2; F = M; M = Malla("caja"); cajon(M, 2.8, Y, zc); M.hacer(); M = Malla("sogas"); M.tubo([(2.8, Y, zb - .3), (2.8, Y, zc + 1.15)], .028, "soga")
    for a in (-1, 1):
        for b in (-1, 1): M.tubo([(2.8, Y, zc + 1.15), (2.8 + a * .55, Y + b * .55, zc + .56)], .02, "soga")
    M.aro(2.8, Y, zb - .42, .12, .045, "hierro", "x"); M.tubo([(2.8, Y - .12, zb - .42), (1.4, -4.6, 1.1)], .022, "soga"); M.hacer(); M = F
    cajon(M, 1.2, -3.6, .6, .5); cajon(M, 2.5, -3.9, .5, .42); cajon(M, 1.4, -3.5, 1.46, .36)
    farol(M, 13, -5.9); arbol(M, 21, -5.3, 1.05, "hoja", 8); arbol(M, 12, 9, 1.2, "hoja2", 9); arbol(M, 19, 5, 1.1, "hoja", 10); bote(M, 1, -8.2, 5.5); cielo(42, -62, 4.2, color=(1, .88, .72)); camara((-12.5, -9.2, 2.6), (2.3, -1.15, 8.3), 25)
elif VISTA == "escalera": # escalera angosta con un armario atascado
    w = .62; N = 15; hu, pr = .215, .2; zt = N * hu
    M.caja(-w - .15, -3.5, -.1, -w, 6, 7, "yeso"); M.caja(w, -3.5, -.1, w + .15, 6, 7, "yeso"); M.caja(-w, N * pr + 1.4, 0, w, N * pr + 1.5, 7, "yeso"); M.caja(-w, N * pr, zt - .1, w, N * pr + 1.4, zt, "madera"); M.caja(-w - .1, -3.5, 6.2, w + .1, 6, 6.3, "yeso")
    for i in range(8):
        for j in range(10): M.caja(-w + i * .155, -2.2 + j * .22, -.1, -w + i * .155 + .155, -2.2 + j * .22 + .22, 0, "losa" if (i + j) % 2 else "losan")
    for s in range(N): M.caja(-w, s * pr, 0, w, s * pr + .02, (s + 1) * hu, "blanco"); M.caja(-w, s * pr - .035, (s + 1) * hu - .035, w, (s + 1) * pr + .02, (s + 1) * hu, "maderaclara")
    for a in (-1, 1): M.placa([(-.2, .05), (-.2, .42), (N * pr, zt + .3), (N * pr, zt)], 0, 0, "madera") if 0 else M.cara([(a * (w - .012), -.1, .05), (a * (w - .012), -.1, .36), (a * (w - .012), N * pr, zt + .32), (a * (w - .012), N * pr, zt)], "madera")
    M.tubo([(w - .06, -.1 + k * .16, .95 + k * .172 - .05 * abs(math.sin(k * pi / 5))) for k in range(19)], .02, "soga")
    al, gi = math.radians(47), .2     # armario más ancho que el pasillo, cruzado
    def TA(x, y, z): X, Z = x * math.cos(gi) - z * math.sin(gi), x * math.sin(gi) + z * math.cos(gi); return (X, 1.55 + y * math.cos(al) - Z * math.sin(al) * -1 * .55, 2.15 + y * -math.sin(al) * .3 + Z * .95)
    F = M; M = Malla("armario"); M.T = TA; M.caja(-.56, -.3, -.85, .56, .3, .85, "madera"); M.caja(-.62, -.35, .85, .62, .33, .95, "maderaclara"); M.caja(-.62, -.35, -.95, .62, .33, -.85, "maderaclara")
    for a in (-1, 1): M.caja(min(a * .03, a * .52), -.325, -.78, max(a * .03, a * .52), -.3, .78, "maderaclara"); [M.caja(min(a * .1, a * .45), -.34, u, max(a * .1, a * .45), -.32, u + .62, "madera") for u in (-.7, .06)]; M.torno(a * .07, -.35, [(.001, -.03), (.03, -.03), (.03, .03), (.001, .03)], "oro", 12)
    M.hacer(); M = F; w_ = bpy.data.worlds.new("w"); esc.world = w_; w_.use_nodes = True; w_.node_tree.nodes["Background"].inputs[0].default_value = (.6, .5, .4, 1); w_.node_tree.nodes["Background"].inputs[1].default_value = .12
    foco((.1, -1.6, 4.4), (0, 1, 1.6), 60, (1, .82, .6), .5); foco((0, N * pr + .7, 5.9), (0, 1.6, 2.4), 110, (.75, .87, 1), .7); camara((0, -2.05, 1.35), (0, 1.5, 2.02), 24); expo = .7
elif VISTA == "troncos":  # corte del suelo: casas arriba, pilotes abajo
    y0 = -.6; NA = -4.4; B = -13.2
    for a, b, m in ((0, -1.5, "relleno"), (-1.5, -8.2, "turba"), (-8.2, B + .6, "arcilla"), (B + .6, -34, "arena")):
        nx = 120; q = lambda x, z, m=m: z + (0 if z in (0, -34) else .22 * math.sin(x * .8 + z) + .1 * math.sin(x * 2.3 + z * 2))
        for k in range(nx): u, v = -30 + k * .5, -29.5 + k * .5; M.cara([(u, y0, q(u, b)), (v, y0, q(v, b)), (v, y0, q(v, a)), (u, y0, q(u, a))], m)
    M.caja(-30, y0, -.2, 30, 40, 0, "calzada"); casa(M, -8.4, 5.5, 0, 4, "escalon", "lad2", .02, .0, 31); casa(M, 3.25, 5.6, 0, 4, "campana", "crema", .02, 0, 33); F = M; M = Malla("casa2"); casa(M, -2.75, 5.5, -.12, 4, "cuello", "lad3", .02, .055 * T, 32, sotano=.45 * T); M.hacer(); M = F; S_ = Malla("sanos"); P_ = Malla("malos")
    for k in range(17):
        x = -8.0 + k * 1.02; malo = 5 <= k <= 10; Q = random.Random(k); r = .21; j = -1.6 - (.25 if malo else 0); cor = -5.2 if malo else j
        F = M
        if malo:
            S_.tubo([(x, y0, -1.6), (x, y0, B)], [r, r * .8], "pilote", 14); S_.torno(x, y0, [(r * .8, B), (.01, B - .6)], "pilote", 14); M = P_
        if malo: n = 12; M.tubo([(x + .1 * Q.gauss(0, .5), y0, j - (j - cor) * i / n) for i in range(n + 1)], [r * Q.uniform(.3, .8) for _ in range(n + 1)], "podrido", 10)
        M.tubo([(x, y0, cor), (x, y0, B)], [r, r * .8], "pilote", 14); M.torno(x, y0, [(r * .8, B), (.01, B - .6)], "pilote", 14); M = F
    S_.hacer(); P_.hacer(); M.caja(-8.6, y0 - .22, -1.62, -2.9, y0 + .1, -1.3, "madera"); M.caja(3.1, y0 - .22, -1.62, 9, y0 + .1, -1.3, "madera"); V_ = Malla("viga"); V_.T = lambda a, b, c: (a, b, c - T * (.055 * a + .3)); V_.caja(-2.8, y0 - .22, -1.62, 2.9, y0 + .1, -1.3, "madera"); V_.hacer()
    m = bpy.data.materials.new("nivel"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (.0, .13, .3, 1); b.inputs["Roughness"].default_value = .9; b.inputs["Specular IOR Level"].default_value = 0; b.inputs["Alpha"].default_value = .38; MATS["nivel"] = m; W2 = Malla("nivel")
    for k in range(240): u, v = -30 + k * .25, -29.75 + k * .25; f = lambda x: NA + .06 * math.sin(x * 2.2); W2.cara([(u, y0 - .3, -34), (v, y0 - .3, -34), (v, y0 - .3, f(v)), (u, y0 - .3, f(u))], "nivel"); W2.cara([(u, y0 - .3, f(u)), (v, y0 - .3, f(v)), (v, y0, f(v)), (u, y0, f(u))], "nivel")
    W2.hacer().visible_shadow = False; cielo(36, -35, 3.6, color=(1, .92, .8)); arbol(M, -13, 4, 1.1, "hoja", 40); arbol(M, 13.5, 5, 1.1, "hoja2", 41); farol(M, -9.6, -.2); camara((.2, -52, 2.5), (.2, 0, 1.9), 49)
elif NOCHE:               # canal de noche, puente y reflejos
    PAL, NUBE = NOC, ((.32, .2, .24), .55); canal(M); L = [.01, -.02, .035, -.03, .02, .03, -.03, .01, .02]; hilera(M, -26, 10, inc=.035, lad=lambda k: L[k % 9], sem=7)
    for k in range(7): farol(M, -19 + k * 6.4, -5.9)
    arbol(M, -8.6, -5.2, .95, "hoja", 14, .8); arbol(M, 8.4, -5.2, 1.0, "hoja2", 15, .8); bote(M, -4.8, -8.0, 5.4); bote(M, 2.2, -8.2, 4.6, m="rojopuerta"); [bici(M, -1.6 + k * 1.4, -6.1) for k in range(3)]
    cielo(6, -70, .1, color=(.6, .7, 1), expo=.5); foco((0, -30, 26), (0, 0, 6), 5200, (.55, .65, 1), 14); camara((.4, -44, 4.6), (.4, 0, 6.3), 45); expo = .5
M.hacer(); esc.view_settings.exposure = expo
esc.render.engine = "CYCLES"; cy = esc.cycles; cy.device = "CPU"; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.max_bounces = 5; cy.sample_clamp_indirect = 6
esc.render.resolution_x = ANCHO; esc.render.resolution_y = ANCHO * 16 // 9; esc.render.filepath = SAL; esc.render.image_settings.file_format = "PNG"; esc.view_settings.view_transform = "AgX"
try: esc.view_settings.look = "AgX - Punchy"
except Exception as e: print(e)
for o in bpy.data.objects:
    if o.type == "MESH":
        if o.name in SIN: o.hide_render = True
        if CAPA: o.visible_camera = o.name in CAPA
if CAPA: esc.render.film_transparent = True; esc.render.image_settings.color_mode = "RGBA"
if os.environ.get("PROY"):
    from bpy_extras.object_utils import world_to_camera_view as wcv
    bpy.context.view_layer.update()
    def pr(*p): q = wcv(esc, esc.camera, Vector(p)); return [round(q.x * 1080, 1), round((1 - q.y) * 1920, 1)]
    J = {}
    if VISTA == "gancho": J = {"zb": zb, "gancho": [pr(2.8, -.98 - .1 * t * zb, zb - .3) for t in (0, 1)], "caja": [[pr(2.8, -.98 - .1 * t * zb, z) for z in (.6, 3, 6, 7.2, 9, 11, 12)] for t in (0, 1)], "muro": [pr(2.8, -.55, 7.2), pr(2.8, -.98, 7.2)], "polea": pr(1.4, -4.6, 1.1), "tope": pr(0, 0, 0), "techo": [pr(0, -1.4 * t, 14) for t in (0, 1)], "zs": [.6, 3, 6, 7.2, 9, 11, 12]}
    if VISTA == "troncos": J = {"suelo": pr(0, y0, 0), "agua": pr(0, y0, NA), "agua0": pr(0, y0, -1.35), "base": pr(0, -.12, 0), "metro": pr(1, -.12, 0)[0] - pr(0, -.12, 0)[0], "viga": pr(0, y0, -1.45), "malos": [pr(-8 + k * 1.02, y0, -3)[0] for k in range(5, 11)], "podrido": pr(0, y0, -5.2)}
    if VISTA == "calle": J = {"aleros": [pr(x, -1.2, 13.5) for x in (-6, 0, 5)]}
    json.dump(J, open(os.environ["PROY"], "w"))
bpy.ops.render.render(write_still=True)
