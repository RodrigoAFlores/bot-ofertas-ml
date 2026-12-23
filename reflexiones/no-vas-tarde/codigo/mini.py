from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
import numpy as np,os
W,H=1920,1080
if not os.path.exists('bg.png'):
    import mar; mar.T[3].update(yaw=(2.5,2.5),pit=(2.2,2.2),foc=(1.75,1.75),saz=8.5,fa=-60*0-12,key=(.10,.10)); Image.fromarray(mar.render(3,330,W,H,8)).save('bg.png')
a=np.asarray(Image.open('bg.png').convert('RGB').filter(ImageFilter.GaussianBlur(2.2))).astype(float)/255
i=np.argmax(np.asarray(Image.open('bg.png').convert('L').filter(ImageFilter.GaussianBlur(4)))); sy,sx=divmod(i,W); print('sol',sx,sy)
yy,xx=np.mgrid[0:H,0:W]; a=np.clip(a,0,1)**1.18; L=a.mean(2,keepdims=True); a=L+(a-L)*1.22; a*=np.array([1.10,.93,.88])
g=np.exp(-np.hypot(xx-sx,yy-sy)/230)[...,None]; a=1-(1-np.clip(a,0,1))*(1-g*np.array([1.,.62,.25])*.62)
dk=np.clip(1-(xx/(W*.60)),0,1)**.75; a*=(1-.66*dk)[...,None]; a*=(1-.35*np.clip((yy-H*.62)/(H*.38),0,1))[...,None]
im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).convert('RGBA')
p=Image.open('persona.png').convert('RGBA'); p=p.crop(p.getbbox()); s=1.36; p=p.resize((int(p.width*s),int(p.height*s)),Image.LANCZOS)
q=np.asarray(p).astype(float); q[...,:3]=np.clip((q[...,:3]/255)**.86*1.18,0,1)*255
# contorno calido desde el sol
al=Image.fromarray(q[...,3].astype('uint8')); er=al.filter(ImageFilter.GaussianBlur(9)); rim=np.clip(np.asarray(al).astype(float)-np.asarray(er).astype(float),0,255)/255*2.0
rx=np.linspace(1.25,.45,q.shape[1])[None,:]; q[...,:3]=np.clip(q[...,:3]+(rim*rx)[...,None]*np.array([255,150,55])*.75,0,255)
p=Image.fromarray(q.astype('uint8')); px=1375-p.width//2+40; im.alpha_composite(p,(px,H-p.height+70)) if H-p.height+70>=0 else im.alpha_composite(p.crop((0,-(H-p.height+70),p.width,p.height)),(px,0))
# resplandor del sol por delante del borde
g2=np.exp(-np.hypot(xx-sx,yy-sy)/150); b=np.asarray(im.convert('RGB')).astype(float)/255; b=1-(1-b)*(1-g2[...,None]*np.array([1,.6,.25])*.40); im=Image.fromarray((b*255).astype('uint8')).convert('RGBA')
P='/usr/share/fonts/opentype/inter/InterDisplay-'
def tx(xy,t,sz,col,w='Black'):
    global im
    F=ImageFont.truetype(P+w+'.otf',sz); m=Image.new('L',(W,H)); ImageDraw.Draw(m).text(xy,t,font=F,fill=255,anchor='ls'); sh=ImageChops.offset(m.filter(ImageFilter.GaussianBlur(16)),6,10).point(lambda v:min(235,int(v*1.7)))
    im.paste((8,4,6),(0,0),sh); im.paste(col,(0,0),m); return F.getlength(t)
# etiqueta gancho
F=ImageFont.truetype(P+'Bold.otf',62); t='SI SIENTES QUE TODOS'; 
tx((92,250),'¿Todos llegaron',84,(255,255,255),'Bold'); tx((92,350),'menos tú?',84,(255,255,255),'Bold')
print(tx((80,650),'NO VAS',282,(255,255,255))); print(tx((80,925),'TARDE',300,(255,205,25)))
im=im.convert('RGB').resize((1280,720),Image.LANCZOS); im.save('miniatura.jpg',quality=93)
o=Image.new('RGB',(1280,940),(18,18,18)); o.paste(im,(0,0)); r=[Image.open(f'ref/{k:02d}.jpg').resize((320,180)) for k in(0,3,15)]
for k,z in enumerate([r[0],im.resize((320,180),Image.LANCZOS),r[1],r[2]]): o.paste(z,(k*320,740))
o.save('mini_prueba.png')
