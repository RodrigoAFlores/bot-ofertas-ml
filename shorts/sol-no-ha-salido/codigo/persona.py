import bpy,math,random,sys
from mathutils import Vector
random.seed(3); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def meta(name,els,res=.03):
    mb=bpy.data.metaballs.new(name); mb.resolution=res; mb.render_resolution=res; mb.threshold=.1
    o=bpy.data.objects.new(name,mb); sc.collection.objects.link(o)
    for p,s,r in els:
        e=mb.elements.new(type='ELLIPSOID'); e.co=p; e.size_x,e.size_y,e.size_z=s; e.radius=1.0*r; e.stiffness=1.6
    bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    q=bpy.data.objects.new(name,me); sc.collection.objects.link(q)
    for f in me.polygons:f.use_smooth=True
    return q
def ell(name,p,s,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,location=p,rotation=rot); o=bpy.context.object; o.name=name; o.scale=s; bpy.ops.object.shade_smooth(); return o
def join(obs,name,vox,sm):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=name; bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; m.use_smooth_shade=True; s=o.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=sm
    for x in('r','s'): bpy.ops.object.modifier_apply(modifier=x)
    return o
def mat(n,c,r,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,m.node_tree,b
# de espaldas: camara en -Y, la persona mira a +Y. unidades ~ decimetros
head=join([ell('h',(0,0,0),(.76,.95,1.0)),ell('oc',(0,-.22,.12),(.74,.80,.82)),ell('jw',(0,.35,-.55),(.55,.6,.55)),ell('nk',(0,-.02,-1.25),(.60,.56,.95))],'cabeza',.03,14)
ears=[ell('e',(s*.80,.08,-.12),(.075,.19,.30),(0,s*.18,s*-.35)) for s in(-1,1)]
sk,nt,b=mat('piel',(.42,.22,.14),.5,Subsurface_Weight=.25,Subsurface_Scale=.12)
for o in [head]+ears: o.data.materials.append(sk)
parts=[ell('t',(0,.1,-3.9),(1.75,.92,2.1)),ell('tr',(0,.0,-2.15),(1.25,.62,.55))]
for s in(-1,1): parts+=[ell('s',(s*1.55,.05,-2.72),(.62,.60,.62)),ell('sl',(s*.95,.0,-2.28),(.98,.58,.52),(0,s*.36,0)),ell('a',(s*2.0,.12,-4.1),(.56,.62,1.6),(0,s*-.10,0))]
body=join(parts,'cuerpo',.035,60)
bpy.ops.mesh.primitive_torus_add(major_radius=.80,minor_radius=.21,major_segments=96,minor_segments=40,location=(0,-.03,-1.72),rotation=(.30,0,0)); t=bpy.context.object; t.scale=(1.02,.90,1.0)
hood=join([t,ell('hd',(0,-.72,-2.20),(.86,.26,.50),(-.18,0,0))],'capucha',.03,16)
cl,nt,b=mat('tela',(.035,.045,.065),.9,Sheen_Weight=.6,Sheen_Roughness=.4); L=nt.links.new
tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.9,.9,.45); L(tc.outputs['Object'],mp.inputs[0])
n1=nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=1.5; n1.inputs['Detail'].default_value=2; n1.inputs['Distortion'].default_value=1.1; L(mp.outputs[0],n1.inputs['Vector']); n2=nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=70; L(tc.outputs['Object'],n2.inputs['Vector'])
b1=nt.nodes.new('ShaderNodeBump'); b1.inputs['Strength'].default_value=.75; b1.inputs['Distance'].default_value=.5; L(n1.outputs['Fac'],b1.inputs['Height']); b2=nt.nodes.new('ShaderNodeBump'); b2.inputs['Strength'].default_value=.35; b2.inputs['Distance'].default_value=.02; L(n2.outputs['Fac'],b2.inputs['Height']); L(b1.outputs[0],b2.inputs['Normal']); L(b2.outputs[0],b.inputs['Normal'])
for o in(body,hood):o.data.materials.append(cl)
# pelo: mechones cortos sobre el craneo (curvas)
hm=bpy.data.materials.new('pelo'); hm.use_nodes=True; nt=hm.node_tree; nt.nodes.clear(); hb=nt.nodes.new('ShaderNodeBsdfHairPrincipled'); hb.parametrization='MELANIN'; hb.inputs['Melanin'].default_value=.93; hb.inputs['Melanin Redness'].default_value=.25; hb.inputs['Roughness'].default_value=.32; ou=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(hb.outputs[0],ou.inputs[0])
from mathutils.bvhtree import BVHTree
bv=BVHTree.FromObject(head,bpy.context.evaluated_depsgraph_get()); cu=bpy.data.curves.new('pelo','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0052; cu.bevel_resolution=0; cu.use_fill_caps=False
from mathutils import noise
k=0
while k<60000:
    d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()
    if d.z<(-.88 if d.y<0 else -.62) or (d.y>.55 and d.z<.35): continue
    h=bv.ray_cast(d*4,-d,8)
    if h[0] is None: continue
    p,n=h[0],h[1]
    if p.z<-.80: continue
    if abs(p.x)>.60 and p.z<.02 and p.y>-.25: continue
    edge=min(1,max(0,(p.z+.75)/1.35)); ln=(.13+.21*edge**1.5)*random.uniform(.7,1.2)
    crown=Vector((.08,-.45,.88)); g=(p-crown); g=g-n*g.dot(n); g=g.normalized() if g.length>.05 else Vector((1,0,0)); sw=noise.noise_vector(p*2.3)*.55; dr=(g+n.cross(g)*.35+sw).normalized()
    s=cu.splines.new('POLY'); s.points.add(4)
    for i in range(5):
        u=i/4; q=p-n*.01+n*(ln*(.14+.16*edge)*math.sin(u*1.7))+dr*(ln*u)+Vector((0,0,-.10*u*u*ln)); s.points[i].co=(*q,1); s.points[i].radius=1-.75*u
    k+=1
ho=bpy.data.objects.new('pelo',cu); sc.collection.objects.link(ho); cu.materials.append(hm)
for o in [head,ho]+ears: o.location=o.location+Vector((0,.0,-.34))
def area(p,tg,s,e,c):
    l=bpy.data.lights.new('l','AREA'); l.size=s; l.energy=e; l.color=c; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(tg)-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
area((-5.5,6,1.5),(0,0,-1),2.2,3200,(1,.50,.16)); area((4.5,6.5,3),(0,0,-1),2.5,900,(1,.52,.22)); area((0,-9,5),(0,0,-2),8,330,(.5,.58,1))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.32,.28,1); w.node_tree.nodes['Background'].inputs[1].default_value=.10
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; c.lens=70; c.sensor_width=36; o.location=(float(sys.argv[2]),float(sys.argv[3]),-1.0); o.rotation_euler=(Vector((0,0,-1.75))-o.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.samples=36; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6; sc.render.film_transparent=True; sc.render.resolution_x=1300; sc.render.resolution_y=1300; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.render.filepath=sys.argv[1]; bpy.ops.render.render(write_still=True)
