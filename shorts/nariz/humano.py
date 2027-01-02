"""Persona 3D a partir de los recursos libres de MakeHuman (malla, piel, ojos). Los recursos no van en el repo:
MH_DATOS = carpeta data del paquete makehuman-data 1.1.1; MH_BASE = carpeta data del repo makehuman (base.obj y .target)."""
import os, json, math, bpy, numpy as np
from mathutils import Vector, Matrix
D, B = os.environ["MH_DATOS"], os.environ["MH_BASE"]

def leer_base():
    V, T, F, FT, G, g = [], [], [], [], [], ""
    for l in open(f"{B}/3dobjs/base.obj"):
        if l.startswith("v "): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith("vt "): T.append([float(x) for x in l.split()[1:3]])
        elif l.startswith("g "): g = l.split()[1]
        elif l.startswith("f "):
            q = [p.split("/") for p in l.split()[1:]]; F.append([int(p[0]) - 1 for p in q]); FT.append([int(p[1]) - 1 for p in q]); G.append(g)
    return np.array(V), np.array(T), F, FT, np.array(G)
def blanco(V, ruta, k):
    for l in open(f"{B}/targets/{ruta}.target"):
        if l[0] == "#" or not l.strip(): continue
        a = l.split(); V[int(a[0])] += k * np.array([float(x) for x in a[1:4]])
def malla(nom, V, F, uv=None, FT=None, mat=None, sub=0):
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F]); me.update()
    if uv is not None:
        u = me.uv_layers.new(name="UV"); u.data.foreach_set("uv", np.array([uv[i] for f in FT for i in f], "f").ravel())
    me.polygons.foreach_set("use_smooth", [True] * len(F)); o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o)
    if mat: me.materials.append(mat)
    if sub: m = o.modifiers.new("s", "SUBSURF"); m.levels = m.render_levels = sub
    return o
def prenda(carpeta, nom, V):
    """Ajusta una pieza (.mhclo) al cuerpo ya deformado."""
    z = np.load(f"{D}/{carpeta}/{nom}.npz", allow_pickle=True); esc = np.ones(3); P = []; en = False
    for l in open(f"{D}/{carpeta}/{nom}.mhclo"):
        a = l.split()
        if not a or a[0][0] == "#": continue
        if a[0].endswith("_scale"): i = "xyz".index(a[0][0]); esc[i] = abs(V[int(a[1])][i] - V[int(a[2])][i]) / float(a[3]); continue
        if a[0] == "verts": en = True; continue
        if en:
            if not a[0].lstrip("-").isdigit(): en = False; continue
            if len(a) == 1: P.append(V[int(a[0])])
            elif len(a) >= 6: P.append(sum(float(a[3 + j]) * V[int(a[j])] for j in range(3)) + (np.array([float(x) for x in a[6:9]]) * esc if len(a) >= 9 else 0))
    f = [list(dict.fromkeys(x)) for x in z["fvert"].tolist()]; ft = [x[:len(y)] for x, y in zip(z["fuvs"].tolist(), f)]
    return np.array(P), f, z["texco"], ft

# ---------- materiales ----------
def img(r, nc=False): i = bpy.data.images.load(r, check_existing=True); i.colorspace_settings.name = "Non-Color" if nc else "sRGB"; return i
def nuevo(nom):
    m = bpy.data.materials.new(nom); m.use_nodes = True; t = m.node_tree; return m, t, t.nodes["Principled BSDF"]
def piel(nom, tex, rojo=0.0):
    m, t, p = nuevo(nom); N, L = t.nodes, t.links; i = N.new("ShaderNodeTexImage"); i.image = img(tex)
    hsv = N.new("ShaderNodeHueSaturation"); hsv.inputs["Saturation"].default_value = 1.08; hsv.inputs["Value"].default_value = 0.92; L.new(i.outputs[0], hsv.inputs["Color"])
    at = N.new("ShaderNodeAttribute"); at.attribute_name = "rojo"; mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mu = N.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.inputs[1].default_value = rojo
    L.new(at.outputs["Fac"], mu.inputs[0]); L.new(mu.outputs[0], mx.inputs["Factor"]); L.new(hsv.outputs[0], mx.inputs["A"]); mx.inputs["B"].default_value = (1.0, 0.36, 0.30, 1); ap = N.new("ShaderNodeAttribute"); ap.attribute_name = "parpado"; m2 = N.new("ShaderNodeMix"); m2.data_type = "RGBA"; L.new(ap.outputs["Fac"], m2.inputs["Factor"]); L.new(mx.outputs["Result"], m2.inputs["A"]); m2.inputs["B"].default_value = (.47, .235, .16, 1); L.new(m2.outputs["Result"], p.inputs["Base Color"])
    p.inputs["Subsurface Weight"].default_value = 0.22; p.inputs["Subsurface Radius"].default_value = (1.0, 0.35, 0.2); p.inputs["Subsurface Scale"].default_value = 0.05
    p.inputs["Roughness"].default_value = 0.46; p.inputs["Specular IOR Level"].default_value = 0.42
    tc = N.new("ShaderNodeTexCoord"); ant = None
    for esc, f, d in ((2600, 0.10, 0.0006), (500, 0.10, 0.0012)):
        n = N.new("ShaderNodeTexVoronoi" if esc > 1000 else "ShaderNodeTexNoise"); n.inputs["Scale"].default_value = esc / 2; b = N.new("ShaderNodeBump"); b.inputs["Strength"].default_value = f; b.inputs["Distance"].default_value = d
        L.new(tc.outputs["Object"], n.inputs["Vector"]); L.new(n.outputs[0], b.inputs["Height"]); 
        if ant: L.new(ant.outputs[0], b.inputs["Normal"])
        ant = b
    L.new(ant.outputs[0], p.inputs["Normal"]); return m
def recorte(nom, tex, col=None, rug=0.6):
    m, t, p = nuevo(nom); i = t.nodes.new("ShaderNodeTexImage"); i.image = img(tex); t.links.new(i.outputs["Alpha"], p.inputs["Alpha"])
    if col: p.inputs["Base Color"].default_value = (*col, 1)
    else: t.links.new(i.outputs[0], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = rug; return m
def pelo_mat(col):
    m, t, _ = nuevo("pelo"); t.nodes.clear(); h = t.nodes.new("ShaderNodeBsdfHairPrincipled"); h.inputs["Color"].default_value = (*col, 1); h.inputs["Roughness"].default_value = 0.32; h.inputs["Radial Roughness"].default_value = 0.4; [setattr(x, "default_value", 0.12) for x in h.inputs if x.name.startswith("Random ") and x.type == "VALUE"]
    i = t.nodes.new("ShaderNodeHairInfo"); t.links.new(i.outputs["Random"], h.inputs["Random"]); o = t.nodes.new("ShaderNodeOutputMaterial"); t.links.new(h.outputs[0], o.inputs[0]); return m

class Persona:
    """rasgos/gesto: {ruta de target: fuerza}. brazos: grados que bajan. Unidades finales: metros, z arriba, mira a -y."""
    def __init__(s, rasgos={}, gesto={}, brazos=42, cuello=(0, 0, 0), sexo="male", piel_tex="young_lightskinned_male_diffuse2", edad=0.35):
        s.dormido = gesto.get("eye-left-closure", 0) > .9; V, s.T, s.F, s.FT, s.G = leer_base(); s.tex = piel_tex
        for e, k in (("young", 1 - edad), ("old", edad)):
            blanco(V, f"macrodetails/caucasian-{sexo}-{e}", k); blanco(V, f"macrodetails/universal-{sexo}-{e}-averagemuscle-averageweight", k)
        for d in (rasgos, {f"expression/units/caucasian/{k}": v for k, v in gesto.items()}):
            for r, k in d.items(): blanco(V, r, k)
        R = json.load(open(f"{B}/rigs/default.mhskel")); W = json.load(open(f"{B}/rigs/default_weights.mhw"))["weights"]; J = {k: V[v].mean(0) for k, v in R["joints"].items()}; s.J = J
        hijos = {}
        for b, d in R["bones"].items(): hijos.setdefault(d["parent"], []).append(b)
        def bajo(b): return [b] + [x for h in hijos.get(b, []) for x in bajo(h)]
        giros = [(f"upperarm01.{l}", Matrix.Rotation(math.radians(sg * brazos), 4, "Z")) for l, sg in (("L", -1), ("R", 1))]
        giros += [(b, Matrix.Rotation(math.radians(cuello[0] / 3), 4, "X") @ Matrix.Rotation(math.radians(cuello[1] / 3), 4, "Y") @ Matrix.Rotation(math.radians(cuello[2] / 3), 4, "Z")) for b in ("neck01", "neck02", "head")]
        for b, M in giros:
            if abs(M.to_euler().x) + abs(M.to_euler().y) + abs(M.to_euler().z) < 1e-6: continue
            w = np.zeros(len(V)); 
            for x in bajo(b):
                for i, k in W.get(x, []): w[i] += k
            # ayudas (ojos, pestañas) que no tienen peso: siguen a la cabeza
            if b in ("neck01", "neck02", "head"):
                for i, (f, g) in enumerate(zip(s.F, s.G)):
                    if "eye" in g or "hair" in g or "teeth" in g or "tongue" in g: w[f] = 1
            j = V[R["joints"][R["bones"][b]["head"]]].mean(0); A = np.array(M.to_3x3()); w = np.clip(w, 0, 1)[:, None]; V = V * (1 - w) + ((V - j) @ A.T + j) * w
        s.V = V; s.cuerpo = np.array([g == "body" for g in s.G])
    @staticmethod
    def m(P): P = np.asarray(P) * 0.1; return np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)
    def construir(s, rojo=0.0, ojos="brown", ceja="eyebrow001", pelo=(0.010, 0.006, 0.004), sub=2, n_pelo=45000, largo=0.055, despeine=0.30, semilla=3):
        raiz = bpy.data.objects.new("persona", None); bpy.context.collection.objects.link(raiz); s.obj = []
        F = [f for f, c in zip(s.F, s.cuerpo) if c]; FT = [f for f, c in zip(s.FT, s.cuerpo) if c]; us = sorted({i for f in F for i in f}); mp = {v: i for i, v in enumerate(us)}
        P = s.m(s.V[us]); s.P = P; cab = P[:, 2] > P[:, 2].max() - 0.24; h = np.where(cab & (abs(P[:, 0]) < 0.012))[0]; s.nariz = P[h[P[h, 1].argmin()]].copy()
        o = malla("cuerpo", P, [[mp[i] for i in f] for f in F], s.T, FT, piel("piel", f"{D}/skins/textures/{s.tex}.png", rojo), sub); s.obj.append(o)
        d = np.linalg.norm((P - s.nariz - [0, 0.008, 0.004]) / [1, 1.3, 0.95], axis=1); a = o.data.attributes.new("rojo", "FLOAT", "POINT"); a.data.foreach_set("value", np.clip(1 - (d - 0.008) / 0.024, 0, 1).astype("f") ** 1.4)
        ojo = [s.m(s.V[sorted({i for f, g in zip(s.F, s.G) if g == f"helper-{l}-eye" for i in f})]).mean(0) for l in "lr"]; w = np.zeros(len(P))
        if s.dormido:
            for q in ojo: k = (P - q) / [.0200, .03, .0125]; w = np.maximum(w, np.where(P[:, 1] < q[1], np.clip((1.15 - np.linalg.norm(k[:, [0, 2]], axis=1)) / .35, 0, 1), 0))
        a = o.data.attributes.new("parpado", "FLOAT", "POINT"); a.data.foreach_set("value", (w * .9).astype("f"))
        for c, n, mt in [x for x in (("eyes/high-poly", "high-poly", None), (f"eyebrows/{ceja}", ceja, recorte("ceja", f"{D}/eyebrows/{ceja}/{ceja}.png", (0.05, 0.028, 0.016))), ("eyelashes/eyelashes01", "eyelashes01", recorte("pestaña", f"{D}/eyelashes/eyelashes01/eyelashes01.png", (0.02, 0.012, 0.01)))) if not (s.dormido and x[1] == "high-poly")]:
            Q, f, uv, ft = prenda(c, n, s.V)
            if mt is None:
                mt, t, p = nuevo("ojo"); i = t.nodes.new("ShaderNodeTexImage"); i.image = img(f"{D}/eyes/materials/{ojos}_eye.png"); t.links.new(i.outputs[0], p.inputs["Base Color"]); t.links.new(i.outputs["Alpha"], p.inputs["Alpha"]); p.inputs["Roughness"].default_value = 0.05; p.inputs["Coat Weight"].default_value = 1; p.inputs["Coat Roughness"].default_value = 0.02; p.inputs["Subsurface Weight"].default_value = 0.1; p.inputs["Subsurface Scale"].default_value = 0.005
            s.obj.append(malla(n, s.m(Q), f, uv, ft, mt, 1))
        if n_pelo: s.pelo(P, [[mp[i] for i in f] for f in F], FT, n_pelo, largo, despeine, pelo, semilla)
        for o in s.obj: o.parent = raiz
        s.raiz = raiz; return s
    def pelo(s, P, F, FT, n, largo, desp, col, sem):
        from PIL import Image, ImageFilter
        im = np.asarray(Image.open(f"{D}/skins/textures/{s.tex}.png").convert("L").resize((1024, 1024)).filter(ImageFilter.GaussianBlur(5)), float) / 255
        r = np.random.default_rng(sem); tri, tuv = [], []
        for f, t in zip(F, FT):
            if P[f][:, 2].min() > s.nariz[2] - 0.04: tri += [(f[0], f[1], f[2]), (f[0], f[2], f[3])]; tuv += [(t[0], t[1], t[2]), (t[0], t[2], t[3])]
        tri, tuv = np.array(tri), np.array(tuv); A, Bq, Cq = P[tri[:, 0]], P[tri[:, 1]], P[tri[:, 2]]; nr = np.cross(Bq - A, Cq - A); ar = np.linalg.norm(nr, axis=1); nr /= ar[:, None] + 1e-12
        k = r.choice(len(tri), n * 4, p=ar / ar.sum()); u, v = r.random(n * 4), r.random(n * 4); z = u + v > 1; u[z], v[z] = 1 - u[z], 1 - v[z]; b = np.stack([1 - u - v, u, v], 1)
        X = (P[tri[k]] * b[:, :, None]).sum(1); U = (s.T[tuv[k]] * b[:, :, None]).sum(1); osc = im[np.clip(((1 - U[:, 1]) * 1024).astype(int), 0, 1023), np.clip((U[:, 0] * 1024).astype(int), 0, 1023)]
        c = s.nariz; N = nr[k]; rel = X - c; osc = np.where(rel[:, 2] > .100, .3, osc); frente = (rel[:, 1] < 0.055) & (rel[:, 2] < 0.078); oreja = (rel[:, 1] < 0.125) & (rel[:, 2] < 0.035)
        ok = (r.random(n * 4) < np.clip((0.70 - osc) / 0.05, 0, 1)) & ~frente & ~oreja & (rel[:, 2] > -0.035); X, N = X[ok][:n], N[ok][:n]; m = len(X)
        centro = c + [0, 0.10, 0.06]; arriba = np.clip((X[:, 2] - centro[2]) / 0.1, 0, 1)
        fl = np.stack([0.5 + 0 * arriba, -0.55 * arriba, -0.9 * (1 - arriba)], 1); mech = r.integers(0, 900, m); g = np.random.default_rng(1).normal(size=(900, 3)); fl = fl + desp * g[mech] + 0.12 * r.normal(size=(m, 3)); fl -= N * (fl * N).sum(1)[:, None] * 0.9; fl /= np.linalg.norm(fl, axis=1)[:, None]
        L = largo * (0.35 + 0.65 * arriba ** 0.6) * r.uniform(0.7, 1.1, m); K = 7; pts = np.zeros((m, K, 3)); pts[:, 0] = X - N * 0.001; dd = N * 0.55 + fl * 0.75
        for j in range(1, K): w = j / K; q = dd * (1 - w) + (fl + N * 0.05) * w; q /= np.linalg.norm(q, axis=1)[:, None]; pts[:, j] = pts[:, j - 1] + q * (L / (K - 1))[:, None]
        cv = bpy.data.hair_curves.new("pelo"); cv.add_curves([K] * m); cv.attributes["position"].data.foreach_set("vector", pts.astype("f").ravel()); ra = cv.attributes.new("radius", "FLOAT", "POINT"); ra.data.foreach_set("value", np.tile(np.linspace(0.000085, 0.00003, K), m).astype("f"))
        o = bpy.data.objects.new("pelo", cv); bpy.context.collection.objects.link(o); cv.materials.append(pelo_mat(col)); s.obj.append(o)

def escena(ancho, alto, muestras, mundo=(0.02, 0.03, 0.06), fuerza=1.0):
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = muestras; sc.cycles.use_denoising = True; sc.cycles.device = "CPU"; sc.render.resolution_x, sc.render.resolution_y = ancho, alto; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; w = sc.world or bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (*mundo, 1); w.node_tree.nodes["Background"].inputs[1].default_value = fuerza; return sc
def camara(pos, mira, mm=50, giro=0.0, foco=None, f=4.0, arriba=(0, 0, 1)):
    c = bpy.data.cameras.new("cam"); o = bpy.data.objects.new("cam", c); bpy.context.collection.objects.link(o); o.location = pos; d = Vector(mira) - Vector(pos); z = -d.normalized(); x = Vector(arriba).cross(z).normalized(); y = z.cross(x); o.rotation_euler = (Matrix((x, y, z)).transposed() @ Matrix.Rotation(giro, 3, "Z")).to_euler(); c.lens = mm; c.sensor_fit = "VERTICAL"; c.sensor_height = 36; c.clip_start = 0.01
    if foco is not None: c.dof.use_dof = True; c.dof.focus_distance = (Vector(foco) - Vector(pos)).length; c.dof.aperture_fstop = f
    bpy.context.scene.camera = o; return o
def luz(pos, mira, w, tam, col=(1, 1, 1)):
    l = bpy.data.lights.new("l", "AREA"); l.energy = w; l.size = tam; l.color = col; o = bpy.data.objects.new("l", l); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(mira) - Vector(pos)).to_track_quat("-Z", "Y").to_euler(); return o
def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
