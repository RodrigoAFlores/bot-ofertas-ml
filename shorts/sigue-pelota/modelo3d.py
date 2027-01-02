"""Vasos, pelota y mesa del juego. Uso: modelo3d.py <vaso1|vaso2|vaso3|pelota|fondo1|fondo2|fondo3> <salida.png> [ancho] [muestras]"""
import bpy, sys, math, random
from mathutils import Vector, Matrix
V, SAL = sys.argv[1:3]; AN = int(sys.argv[3]) if len(sys.argv) > 3 else 540; MU = int(sys.argv[4]) if len(sys.argv) > 4 else 64
CAM, MIRA, F = Vector((0, -6.6, 4.7)), Vector((0, .25, .55)), 1850 / 1080   # la misma cámara está en escenas.js
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = bpy.context.collection
def mat(n, c, rug=.3, met=0, capa=0, emi=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]; p.inputs["Base Color"].default_value = (*c, 1); p.inputs["Roughness"].default_value = rug; p.inputs["Metallic"].default_value = met; p.inputs["Coat Weight"].default_value = capa; p.inputs["Coat Roughness"].default_value = .05
    if emi: p.inputs["Emission Color"].default_value = (*c, 1); p.inputs["Emission Strength"].default_value = emi
    return m
def torno(pts, m, n=128):
    vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in pts for i in range(n)]; fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pts) - 1) for i in range(n)]
    me = bpy.data.meshes.new("t"); me.from_pydata(vs, [], fs); me.polygons.foreach_set("use_smooth", [True] * len(fs)); o = bpy.data.objects.new("t", me); col.objects.link(o); me.materials.append(m); return o
def luz(p, a, w, t, c=(1, 1, 1)):
    l = bpy.data.lights.new("l", "AREA"); l.energy = w; l.size = t; l.color = c; o = bpy.data.objects.new("l", l); col.objects.link(o); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
luz((-3.5, -3.5, 6), (0, 0, 0), 420, 2.2, (1, .95, .88)); luz((4, -1, 4), (0, 0, .5), 160, 2.5, (.75, .85, 1)); luz((0, 4.5, 4), (0, 0, .6), 260, 2, (1, 1, 1))
K = {"1": ((.02, .16, .75), (.02, .08, .24)), "2": ((.36, .03, .62), (.14, .03, .26)), "3": ((.80, .02, .03), (.26, .02, .03)), "4": ((.012, .012, .018), (.01, .17, .09))}[V[-1] if V[-1] in "1234" else "1"]
if V.startswith("vaso"):   # boca abajo: ancho abajo, angosto arriba, con aros
    P = [(.43, 0), (.505, 0), (.52, .02), (.525, .055), (.51, .09), (.492, .10)]; h = 1.16
    for i in range(1, 40): z = .10 + (h - .16) * i / 40; r = .492 - .125 * i / 40; an = max(0, 1 - abs(z - .36) / .035) + max(0, 1 - abs(z - .44) / .035); P.append((r + .012 * an, z))
    P += [(.362, h - .05), (.355, h - .015), (.335, h), (.30, h), (.285, h - .012), (.27, h - .03), (.0, h - .035)]; torno(P, mat("vaso", K[0], .22, 0, .8)); torno([(.518, .012), (.531, .03), (.531, .07), (.516, .085)], mat("oro", (1, .68, .22), .18, 1))
elif V == "pelota":
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.30, segments=128, ring_count=64, location=(0, 0, .30)); o = bpy.context.object; [setattr(f, "use_smooth", True) for f in o.data.polygons]; o.data.materials.append(mat("pelota", (1, .50, .01), .18, 0, 1))
else:
    m = mat("paño", K[1], .95); t = m.node_tree; n = t.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 260; b = t.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .25; b.inputs["Distance"].default_value = .01; t.links.new(n.outputs[0], b.inputs["Height"]); t.links.new(b.outputs[0], t.nodes["Principled BSDF"].inputs["Normal"]); t.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = .5
    torno([(0, 0), (3.0, 0)], m); torno([(3.0, -.02), (3.0, .06), (3.05, .12), (3.18, .14), (3.30, .10), (3.34, 0), (3.30, -.25), (3.0, -.3)], mat("madera", (.16, .055, .02), .25, 0, .6)); torno([(2.62, .004), (2.68, .004)], mat("oro", (1, .68, .22), .3, 1))
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 14, 0), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(mat("telon", tuple(x * .25 for x in K[1]), 1)); r = random.Random(4)
    for i in range(46):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r.uniform(.05, .11), location=(r.uniform(-5, 5), r.uniform(6, 12), r.uniform(-3.5, 6.5))); bpy.context.object.data.materials.append(mat("b", r.choice([(1, .7, .3), (1, .85, .6), tuple(min(1, .15 + x * 1.3) for x in K[0])]), 1, 0, 0, r.uniform(14, 40)))
c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); col.objects.link(o); o.location = CAM; o.rotation_euler = (MIRA - CAM).to_track_quat("-Z", "Y").to_euler(); c.sensor_fit = "HORIZONTAL"; c.sensor_width = 36; c.lens = 36 * F; sc.camera = o
if V.startswith("fondo"): c.dof.use_dof = True; c.dof.focus_distance = (CAM - Vector((0, 0, .3))).length; c.dof.aperture_fstop = .9
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.25, .3, .4, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .35 if not V.startswith("fondo") else .12
sc.render.engine = "CYCLES"; sc.cycles.samples = MU; sc.cycles.use_denoising = True; sc.render.film_transparent = not V.startswith("fondo"); sc.render.resolution_x, sc.render.resolution_y = AN, AN * 16 // 9; sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.render.filepath = SAL; bpy.ops.render.render(write_still=True)
