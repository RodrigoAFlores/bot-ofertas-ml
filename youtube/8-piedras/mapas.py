import json,math,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont,ImageFilter
t=json.load(open('wa/package/countries-10m.json'));sx,sy=t['transform']['scale'];tx,ty=t['transform']['translate'];A=[]
for a in t['arcs']:
    x=y=0;o=[]
    for dx,dy in a: x+=dx;y+=dy;o.append((x*sx+tx,y*sy+ty))
    A.append(o)
def ring(r):
    o=[]
    for i in r: o+=(A[i] if i>=0 else A[~i][::-1])[(1 if o else 0):]
    return o
R=[]
for g in t['objects']['countries']['geometries']:
    for pol in ([g['arcs']] if g['type']=='Polygon' else g.get('arcs',[])): R.append([ring(r) for r in pol])
R=[p for p in R if max(x for x,y in p[0])>18 and min(x for x,y in p[0])<60 and max(y for x,y in p[0])>15 and min(y for x,y in p[0])<46]
fp='/home/user/bot-ofertas-ml/youtube/8-piedras/fuentes/'
def mapa(k,lon,lat,nom,ancho,refs):
    W,H=2560,1440;q=W/ancho;my=lambda a:math.degrees(math.log(math.tan(math.pi/4+math.radians(a)/2)));cy=my(lat)
    P=lambda p:(W/2+(p[0]-lon)*q,H/2-(my(p[1])-cy)*q)
    im=Image.new('RGB',(W,H),(23,38,50));d=ImageDraw.Draw(im)
    for p in R: d.polygon([P(x) for x in p[0]],fill=(150,122,82))
    for p in R: d.line([P(x) for x in p[0]],fill=(92,70,42),width=3,joint='curve')
    n=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,(H,W)).astype(np.float32),(0,0),9);n=n/n.std()
    n2=np.random.default_rng(2).normal(0,1,(H,W));a=np.asarray(im).astype(np.float32)*(1+.05*n+.03*n2)[...,None];im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));d=ImageDraw.Draw(im)
    for rn,rl,rt in refs:
        x,y=P((rl,rt));d.ellipse([x-8,y-8,x+8,y+8],fill=(50,34,18));d.text((x+20,y),rn,font=ImageFont.truetype(fp+'montserrat-latin-700.ttf',38),fill=(40,26,12),anchor='lm')
    x,y=W/2,H/2;gl=Image.new('RGBA',(W,H),(0,0,0,0));ImageDraw.Draw(gl).ellipse([x-90,y-90,x+90,y+90],fill=(255,200,80,210));im.paste(gl.filter(ImageFilter.GaussianBlur(36)),(0,0),gl.filter(ImageFilter.GaussianBlur(36)));d=ImageDraw.Draw(im)
    d.ellipse([x-46,y-46,x+46,y+46],outline=(255,236,180),width=6);d.ellipse([x-20,y-20,x+20,y+20],fill=(214,60,34),outline=(255,255,255),width=5)
    d.text((x,y-100),nom,font=ImageFont.truetype(fp+'cinzel-latin-900.ttf',96),fill=(255,244,214),anchor='mm',stroke_width=7,stroke_fill=(30,18,6));im.save(f'img/{k}.jpg',quality=92)
je=('Jerusalén',35.23,31.78)
mapa('mjehu',43.33,36.10,'NIMRUD',26,[je,('Babilonia',44.42,32.54),('Damasco',36.3,33.5)])
mapa('mmesha',35.78,31.50,'DIBÁN',7,[je,('Damasco',36.3,33.5)])
mapa('msen',43.15,36.36,'NÍNIVE',26,[je,('Babilonia',44.42,32.54),('Damasco',36.3,33.5)])
mapa('mpil',34.89,32.50,'CESAREA',5,[je,('Nazaret',35.30,32.70)])
mapa('mdan',35.65,33.25,'TEL DAN',5,[je,('Damasco',36.3,33.5),('Nazaret',35.30,32.70)])
mapa('mjer',35.23,31.78,'JERUSALÉN',5,[('Cesarea',34.89,32.5),('Nazaret',35.30,32.70)])
