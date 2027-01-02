"""Imágenes 3D del reel de la nariz tapada. Uso: modelo3d.py <vista> <salida.png> [ancho] [muestras]
Vistas: cama, tunel, almohadas, lado, cornetes, spray, duerme. Variables: T (0..1 estado), PELO (cantidad)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humano import *
from mathutils import noise
V, SAL = sys.argv[1:3]; AN = int(sys.argv[3]) if len(sys.argv) > 3 else 540; MU = int(sys.argv[4]) if len(sys.argv) > 4 else 64
T = float(os.environ.get("T", 1)); NP = int(os.environ.get("PELO", 60000)); AL = AN * 16 // 9
limpiar(); col = bpy.context.collection
PREOCUPADO = {"eyebrows-left-inner-up": .75, "eyebrows-right-inner-up": .75, "eyebrows-left-down": .25, "eyebrows-right-down": .25, "mouth-depression": .22, "mouth-compression": .2}
DORMIDO = {"eye-left-closure": 1, "eye-right-closure": 1, "mouth-corner-puller": .22}

def tela(nom, c, c2=None, esc=900, rug=0.85, patron=None):
    m, t, p = nuevo(nom); N, L = t.nodes, t.links; tc = N.new("ShaderNodeTexCoord"); w = N.new("ShaderNodeTexWave"); w.inputs["Scale"].default_value = esc / 6; w.inputs["Distortion"].default_value = 1.5; L.new(tc.outputs["UV"], w.inputs["Vector"])
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 9; n.inputs["Detail"].default_value = 6; L.new(tc.outputs["UV"], n.inputs["Vector"]); b = N.new("ShaderNodeBump"); b.inputs["Strength"].default_value = 0.25; b.inputs["Distance"].default_value = 0.012; L.new(n.outputs[0], b.inputs["Height"])
    b2 = N.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = 0.12; b2.inputs["Distance"].default_value = 0.0005; L.new(w.outputs[0], b2.inputs["Height"]); L.new(b.outputs[0], b2.inputs["Normal"]); L.new(b2.outputs[0], p.inputs["Normal"])
    p.inputs["Base Color"].default_value = (*c, 1); p.inputs["Roughness"].default_value = rug; p.inputs["Sheen Weight"].default_value = 0.35; p.inputs["Sheen Roughness"].default_value = 0.4; p.inputs["Specular IOR Level"].default_value = 0.2
    if patron:
        s = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["UV"], s.inputs[0]); a = N.new("ShaderNodeMath"); a.operation = "MULTIPLY"; a.inputs[1].default_value = patron; f = N.new("ShaderNodeMath"); f.operation = "FRACT"; g = N.new("ShaderNodeMath"); g.operation = "GREATER_THAN"; g.inputs[1].default_value = 0.86
        L.new(s.outputs[0], a.inputs[0]); L.new(a.outputs[0], f.inputs[0]); L.new(f.outputs[0], g.inputs[0]); x = N.new("ShaderNodeMix"); x.data_type = "RGBA"; x.inputs["A"].default_value = (*c, 1); x.inputs["B"].default_value = (*c2, 1); L.new(g.outputs[0], x.inputs["Factor"]); L.new(x.outputs["Result"], p.inputs["Base Color"])
    return m
def madera(c=(0.16, 0.075, 0.035)):
    m, t, p = nuevo("madera"); N, L = t.nodes, t.links; tc = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.2, 9, 9); n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 5; n.inputs["Detail"].default_value = 9; n.inputs["Distortion"].default_value = 1.2
    r = N.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = (*[x * .45 for x in c], 1); r.color_ramp.elements[1].color = (*[x * 1.5 for x in c], 1); L.new(tc.outputs["Object"], mp.inputs[0]); L.new(mp.outputs[0], n.inputs["Vector"]); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], p.inputs["Base Color"]); p.inputs["Roughness"].default_value = 0.42; return m
def liso(nom, c, rug=.8, emi=0):
    m, t, p = nuevo(nom); p.inputs["Base Color"].default_value = (*c, 1); p.inputs["Roughness"].default_value = rug
    if emi: p.inputs["Emission Color"].default_value = (*c, 1); p.inputs["Emission Strength"].default_value = emi
    return m
def caja(c, d, mat, bisel=0.01):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.object; o.scale = d; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(mat)
    if bisel: b = o.modifiers.new("b", "BEVEL"); b.width = bisel; b.segments = 4
    return o
def rejilla(nx, ny, f, mat, nom="g", sub=0):
    P = [f(i / nx, j / ny) for j in range(ny + 1) for i in range(nx + 1)]; F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    return malla(nom, P, F, np.array([(i / nx, j / ny) for j in range(ny + 1) for i in range(nx + 1)]), F, mat, sub)
def choque(o, g=0.004):
    bpy.context.view_layer.update(); m = o.modifiers.new("c", "COLLISION"); o.collision.thickness_outer = g; o.collision.thickness_inner = 0.02; o.collision.cloth_friction = 30; return o
def copia_choque(p):   # cuerpo de baja resolución, fijo, para que la tela se apoye
    bpy.context.view_layer.update(); o = p.obj[0]; me = o.data.copy(); me.transform(o.matrix_world); me.materials.clear(); k = bpy.data.objects.new("choque", me); col.objects.link(k); k.hide_render = True; return choque(k)
def simular(objs, cuadros):
    sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = cuadros
    for o in objs:
        for m in o.modifiers:
            if m.type == "CLOTH": m.point_cache.frame_start = 1; m.point_cache.frame_end = cuadros
    for f in range(1, cuadros + 1): sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); o.modifiers.clear(); o.data = me; me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); s = o.modifiers.new("s", "SUBSURF"); s.levels = s.render_levels = 1
def paño(o, calidad=8, masa=0.3, tens=15, flex=0.5, presion=None, auto=False, encoge=0.0):
    m = o.modifiers.new("t", "CLOTH"); s = m.settings; s.quality = calidad; s.mass = masa; s.tension_stiffness = s.compression_stiffness = tens; s.shear_stiffness = tens / 2; s.bending_stiffness = flex; s.air_damping = 2; s.shrink_min = encoge; m.collision_settings.distance_min = 0.004; m.collision_settings.use_self_collision = auto; m.collision_settings.self_distance_min = 0.004
    if presion: s.use_pressure = True; s.uniform_pressure_force = presion
    return o
def almohada(c, rot=0, ancho=0.72, largo=0.46, alto=0.085, mat=None, hundir=None, sem=0):
    """cojín con arrugas; hundir=(x,y,radio,hasta_z): la cabeza lo aplasta"""
    obs = []
    for s in (1, -1):
        def f(u, v):
            x, y = (u - .5) * 2, (v - .5) * 2; b = max(0, (1 - abs(x) ** 3.2)) ** .5 * max(0, (1 - abs(y) ** 3.0)) ** .5; X, Y = x * ancho / 2 * (1 - .05 * (1 - y * y) * abs(x) ** 3), y * largo / 2 * (1 - .07 * (1 - x * x) * abs(y) ** 3); z = s * alto * b
            a = math.atan2(y, x); z += s * (0.011 * math.sin(a * 22 + 3 * noise.noise((x * 2, y * 2, sem))) * (1 - b) * b * 2.2 + .012 * noise.noise((x * 2.6 + sem, y * 2.6, 1)) * b)
            cr, sr = math.cos(rot), math.sin(rot); px, py, pz = c[0] + X * cr - Y * sr, c[1] + X * sr + Y * cr, c[2] + z
            if hundir and s > 0:
                hx, hy, r, hz = hundir; d = math.hypot((px - hx), (py - hy)) / r; k = math.exp(-d ** 3.0) * min(1, b * 2.2); pz = min(pz, pz * (1 - k) + hz * k) + min(1, b * 1.5) * (0.012 * math.exp(-((d - 1.25) / .35) ** 2) + .006 * math.sin(math.atan2(py - hy, px - hx) * 13 + 2 * noise.noise((px * 9, py * 9, 0))) * math.exp(-((d - 1.15) / .3) ** 2))
            return (px, py, pz)
        obs.append(rejilla(90, 60, f, mat, "almohada", 1))
    return obs
ALM = lambda: tela("almohada", (0.80, 0.80, 0.82)); SAB = lambda: tela("sabana", (0.62, 0.68, 0.78), (0.30, 0.42, 0.62), patron=26); FRA = lambda: tela("frazada", (0.06, 0.15, 0.34), rug=.95); POL = lambda: tela("polera", (0.52, 0.55, 0.58))
def polera(p):
    """Polera: copia alisada e inflada de la piel del torso; el cuello redondo se recorta en el material"""
    me = p.obj[0].data; z0 = p.nariz[2]; P = np.array([v.co[:] for v in me.vertices]); ok = (P[:, 2] < z0 - .075) & (P[:, 2] > z0 - 0.95); F = [list(f.vertices) for f in me.polygons if all(ok[i] for i in f.vertices)]; us = sorted({i for f in F for i in f}); mp = {v: i for i, v in enumerate(us)}; Q = P[us]; G = [[mp[i] for i in f] for f in F]
    S = Q.copy(); A = [set() for _ in us]; [A[f[i]].add(f[i - 1]) or A[f[i - 1]].add(f[i]) for f in G for i in range(len(f))]; A = [list(x) for x in A]; tor = np.clip((z0 - .20 - Q[:, 2]) / .05, 0, 1)[:, None]
    for _ in range(14): S = S * (1 - .6 * tor) + .6 * tor * np.array([S[x].mean(0) for x in A])
    uv = np.stack([Q[:, 0] * 2, Q[:, 2] * 2], 1); k = malla("polera", S, G, uv, G, None, 0); N = np.array([v.normal[:] for v in k.data.vertices]); d = np.maximum(((Q - S) * N).sum(1), 0) * .8 + .008 + np.array([noise.noise((x * 8, y * 8, z * 4)) * .007 for x, y, z in Q]); k.data.vertices.foreach_set("co", (S + N * d[:, None]).astype("f").ravel())
    yc = p.nariz[1] + .115; f = np.sqrt((Q[:, 0] / .080) ** 2 + ((Q[:, 1] - yc) / .086) ** 2 + (np.minimum(Q[:, 2] - z0 + .135, 0) / .062) ** 2); f = np.where((Q[:, 2] > z0 - .128) & (np.hypot(Q[:, 0], Q[:, 1] - yc) < .088), .5, f); t = k.data.attributes.new("cuello", "FLOAT", "POINT"); t.data.foreach_set("value", f.astype("f"))
    m = POL(); k.data.materials.append(m); T_ = m.node_tree; N_ = T_.nodes; p_ = N_["Principled BSDF"]; at = N_.new("ShaderNodeAttribute"); at.attribute_name = "cuello"; g = N_.new("ShaderNodeMath"); g.operation = "GREATER_THAN"; g.inputs[1].default_value = 1.0; T_.links.new(at.outputs["Fac"], g.inputs[0]); T_.links.new(g.outputs[0], p_.inputs["Alpha"])
    r = N_.new("ShaderNodeValToRGB"); r.color_ramp.interpolation = "CONSTANT"; E = r.color_ramp.elements; E[0].color = (.20, .26, .36, 1); E[1].position = .6; E[1].color = (.50, .54, .58, 1); h = N_.new("ShaderNodeMath"); h.operation = "MULTIPLY"; h.inputs[1].default_value = .5; T_.links.new(at.outputs["Fac"], h.inputs[0]); T_.links.new(h.outputs[0], r.inputs[0]); T_.links.new(r.outputs[0], p_.inputs["Base Color"])
    s = k.modifiers.new("s", "SUBSURF"); s.levels = s.render_levels = 2; s = k.modifiers.new("g", "SOLIDIFY"); s.thickness = 0.005; k.parent = p.raiz; p.obj.append(k); return k
def frazada(p, y0, y1, ancho=1.66, n=150):
    """manta: se posa sobre el cuerpo (altura máxima suavizada) y se relaja como tela"""
    from mathutils.bvhtree import BVHTree
    bpy.context.view_layer.update(); o = next(x for x in p.obj if x.name.startswith("polera")); dg = bpy.context.evaluated_depsgraph_get(); ar = []
    for o in p.obj[:1] + [o]: me = o.evaluated_get(dg).to_mesh(); ar.append(BVHTree.FromPolygons([o.matrix_world @ v.co for v in me.vertices], [f.vertices[:] for f in me.polygons]))
    ny = int(n * (y1 - y0) / ancho); H = np.zeros((ny + 1, n + 1)); h = ancho / n
    for j in range(ny + 1):
        for i in range(n + 1):
            for t in ar:
                c = t.ray_cast(Vector(((i / n - .5) * ancho, y0 + j * h, 2)), Vector((0, 0, -1)))[0]
                if c: H[j, i] = max(H[j, i], c.z)
    H0 = H.copy()
    for _ in range(40):   # tela tensa: nunca por debajo del cuerpo
        K = np.pad(H, 1, mode="edge"); H = np.maximum(H0, (K[:-2, 1:-1] + K[2:, 1:-1] + K[1:-1, :-2] + K[1:-1, 2:]) / 4)
    for _ in range(6): K = np.pad(H, 1, mode="edge"); H = (K[:-2, 1:-1] + K[2:, 1:-1] + K[1:-1, :-2] + K[1:-1, 2:] + 2 * H) / 6
    def f(u, v):
        i, j = min(n, round(u * n)), min(ny, round(v * ny)); x, y = (u - .5) * ancho, y0 + v * (y1 - y0); q = noise.noise((x * 3, y * 2, 7)); r1 = (1 - abs(noise.noise((x * 5 + y * 2.5 + q, y * 1.6 - x * 1.5, 1.3)))) ** 5; r2 = (1 - abs(noise.noise((x * 2 - y * 4 + 9, y * 5 + q, 4.1)))) ** 7; borde = math.exp(-((1 - v) * (y1 - y0) / .035) ** 2)
        return (x + .012 * noise.noise((x * 6, y * 6, 0)), y + .018 * noise.noise((x * 5, 3, 1)) * v + .0, H[j, i] + .014 + .030 * r1 + .022 * r2 + .010 * noise.noise((x * 4, y * 4, 2)) + .012 * borde)
    k = rejilla(n, ny, f, FRA(), "frazada", 1); s = k.modifiers.new("g", "SOLIDIFY"); s.thickness = 0.02; s.offset = 1; b = k.modifiers.new("b", "BEVEL"); b.width = .006; b.segments = 3; b.limit_method = "ANGLE"
    pl = rejilla(n, 14, lambda u, v: (lambda a: (a[0], a[1], a[2] + .036 + .014 * math.sin(v * math.pi) ** .6))(f(u, 1 - v * .13 * 1.3 / (y1 - y0))), tela("sabana2", (.66, .70, .78), esc=0, rug=.9), "vuelta", 1); s = pl.modifiers.new("g", "SOLIDIFY"); s.thickness = .012; s.offset = 1
    return k
def cuarto(lampara=True):
    caja((0, -1.0, -0.16), (1.7, 2.6, 0.30), SAB(), 0.06); m = madera(); caja((0, 0.36, 0.25), (1.9, 0.07, 1.3), m, 0.015)

def cama(gesto, rojo, cuello=(0, 0, 0), giro=0.0):
    cuarto(); p = Persona(gesto=gesto, cuello=cuello).construir(rojo=rojo, n_pelo=NP); polera(p); n = p.nariz; nuca = p.P[p.P[:, 2] > n[2] - .02][:, 1].max(); espalda = p.P[(p.P[:, 2] < n[2] - .3) & (p.P[:, 2] > n[2] - .5)][:, 1].max()
    p.raiz.rotation_euler = (-math.pi / 2, 0, 0); ALT = 0.0 + espalda + 0.0; p.raiz.location = (0, 0.02 - n[2], ALT)   # cabeza en y≈0, espalda apoyada en z=0
    bpy.context.view_layer.update(); p.n = p.raiz.matrix_world @ Vector(n); p.nucaz = ALT - nuca; return p
sc = escena(AN, AL, MU)
if V in ("cama", "duerme"):
    despierto = V == "cama"; p = cama(PREOCUPADO if despierto else DORMIDO, .72 if despierto else .0); n = p.n; print("info nariz", n, "nuca z", p.nucaz)
    almohada((0, .07, .045), .03, mat=ALM(), hundir=(0, .06, .135, p.nucaz - .002), alto=.075); frazada(p, -1.7, -.30)
    if despierto: luz((-1.3, .5, 1.5), n, 30, .6, (.45, .6, 1)); luz((.95, .15, .55), n, 9, .22, (1, .58, .28)); escena(AN, AL, MU, (.03, .05, .12), .8)
    else: luz((-1.2, .2, 1.6), n, 34, .9, (.62, .74, 1)); luz((1.1, -.4, .9), n, 7, .4, (1, .72, .5)); escena(AN, AL, MU, (.06, .08, .15), .9)
    camara((.05, -.42, 1.50), (0, -.10, .12), 44, .0, n, 5.6, (.06, 1, 0))
elif V == "almohadas":
    cuarto(); sube = T; p = Persona(gesto=DORMIDO, cuello=(-14 * sube, 0, 0)).construir(rojo=.5 * (1 - T), n_pelo=NP); polera(p); n = p.nariz
    esp = p.P[(p.P[:, 2] < n[2] - .3) & (p.P[:, 2] > n[2] - .5)][:, 1].max(); zc = n[2] - .9; a = math.radians(13 * sube); R = Matrix.Rotation(a, 4, "X") @ Matrix.Rotation(-math.pi / 2, 4, "X"); p.raiz.matrix_world = Matrix.Translation((0, -.9, esp)) @ R @ Matrix.Translation((0, 0, -zc)); bpy.context.view_layer.update(); M = p.raiz.matrix_world; n = M @ Vector(n)
    Q = np.array([M @ Vector(v) for v in p.P[p.P[:, 2] > p.nariz[2] - .03]]); nz = Q[:, 2].min(); ny = Q[Q[:, 2].argmin()][1]; print("info", n, nz, ny)
    mt = ALM()
    if T > .5: almohada((0, .08, .055), .0, mat=tela("a2", (.42, .55, .74)), alto=.075, sem=4); almohada((0, .075, nz - .01), .05, mat=mt, hundir=(0, ny, .14, nz - .002), alto=.085)
    else: almohada((0, .08, .045), .0, mat=mt, hundir=(0, ny, .135, nz - .002), alto=.075)
    frazada(p, -1.9, -.55)
    caja((-1.35, .1, .05), (.5, .45, .7), madera((.22, .11, .05))); bpy.ops.mesh.primitive_cone_add(radius1=.16, radius2=.10, depth=.22, location=(-1.35, .05, .78)); bpy.context.object.data.materials.append(liso("pantalla", (1, .62, .30), .9, 5)); bpy.ops.mesh.primitive_cylinder_add(radius=.025, depth=.3, location=(-1.35, .05, .55)); bpy.context.object.data.materials.append(liso("pie", (.6, .5, .4), .3)); caja((-2.3, -.6, .8), (.05, 5, 3.2), liso("muro", (.10, .15, .24)))
    luz((-1.1, .1, .95), n, 9, .25, (1, .6, .3)); luz((.9, -.7, 1.5), n, 20, .8, (.55, .7, 1)); escena(AN, AL, MU, (.04, .06, .13), .9); camara((1.75, -.40, .62), (0, -.06, .33), 56, 0, n, 4)
elif V == "lado":
    cuarto(); p = Persona(gesto=DORMIDO, cuello=(4, 9, 0)).construir(rojo=.0, n_pelo=NP); polera(p); n = p.nariz; hom = .155
    p.raiz.matrix_world = Matrix.Translation((0.0, 0.02 - n[2], hom)) @ Matrix.Rotation(math.radians(82), 4, "Y") @ Matrix.Rotation(-math.pi / 2, 4, "X"); bpy.context.view_layer.update(); M = p.raiz.matrix_world; n = M @ Vector(n); Q = np.array([M @ Vector(v) for v in p.P[p.P[:, 2] > p.nariz[2] - .03]]); nz = Q[:, 2].min(); k = Q[Q[:, 2].argmin()]; print("info", n, nz, k)
    almohada((-.15, .09, max(.05, nz - .03)), .04, mat=ALM(), hundir=(k[0], k[1], .13, nz - .002), alto=.095); frazada(p, -1.9, -.55)
    caja((-2.0, -.6, .8), (.05, 5, 3.2), liso("muro", (.10, .15, .24))); luz((.9, .7, 1.4), n, 20, .7, (.55, .7, 1)); luz((1.0, -1.0, .7), n, 7, .4, (1, .66, .4)); escena(AN, AL, MU, (.05, .07, .14), .9); camara((1.40, -.14, .46), (0, .0, .24), 54, 0, n, 4)
elif V == "spray":
    p = Persona(gesto={"eyebrows-left-inner-up": .3, "eyebrows-right-inner-up": .3}, cuello=(-12, 0, 0)).construir(rojo=.25, n_pelo=NP); polera(p); n = p.raiz.matrix_world @ Vector(p.nariz); bl = liso("plastico", (.85, .9, .95), .25); az = liso("azul", (.02, .22, .62), .3); base = n + Vector((.016, -.012, -.014)); eje = Vector((.30, -.42, -1)).normalized(); q = eje.to_track_quat("Z", "Y")
    for d, r1, r2, l, mt in ((.012, .0032, .0048, .024, bl), (.040, .0055, .010, .032, bl), (.060, .017, .017, .010, bl), (.098, .019, .019, .066, az)):
        bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=l, vertices=64, location=base + eje * d); o = bpy.context.object; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = q; o.data.materials.append(mt); [setattr(f, "use_smooth", True) for f in o.data.polygons]; b = o.modifiers.new("b", "BEVEL"); b.width = .0015; b.segments = 4; b.limit_method = "ANGLE"
    luz(n + Vector((.5, -.7, .5)), n, 9, .5, (1, .93, .86)); luz(n + Vector((-.8, -.2, .2)), n, 7, .5, (.55, .72, 1)); caja(n + Vector((0, 1.6, 0)), (6, .05, 4), liso("fondo", (.05, .20, .30))); escena(AN, AL, MU, (.12, .2, .28), .8); camara(n + Vector((.26, -.66, .0)), n + Vector((.004, .05, .012)), 62, 0, n, 5.6)
elif V in ("tunel", "cornetes"):
    import nariz_dentro; nariz_dentro.hacer(V, T, AN, AL, MU)
sc = bpy.context.scene; sc.render.filepath = SAL; bpy.ops.render.render(write_still=True)
