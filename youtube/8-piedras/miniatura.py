# Miniatura 1280x720 de 3 paneles
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageEnhance,ImageFilter
W,H=1280,720;im=Image.new("RGB",(W,H));F=lambda s:ImageFont.truetype("fuentes/montserrat-latin-800.ttf",s)
P=[("pil1",(.47,.40),.52,"PILATO"),("dan1",(.84,.67),.46,"DAVID"),("caif1",(.46,.52),.86,"CAIFÁS")];w=W//3+1
for i,(k,(cx,cy),z,t) in enumerate(P):
    a=Image.open(f"fotos/{k}.jpg").convert("RGB");h=a.height*z;q=h*w/H;x=min(max(0,a.width*cx-q/2),a.width-q);y=min(max(0,a.height*cy-h/2),a.height-h)
    c=a.crop((int(x),int(y),int(x+q),int(y+h))).resize((w,H),Image.LANCZOS);c=ImageEnhance.Contrast(ImageEnhance.Color(c).enhance(1.35)).enhance(1.25);im.paste(c,(i*(W//3),0))
g=np.asarray(im).astype(np.float32);y=np.linspace(0,1,H)[:,None,None];g*=1-.8*np.clip((y-.58)/.3,0,1)-.55*np.clip((.2-y)/.2,0,1);im=Image.fromarray(g.clip(0,255).astype("uint8"));d=ImageDraw.Draw(im)
for i,(_,_,_,t) in enumerate(P):
    d.text((i*W/3+W/6,H-172),t,font=F(84),fill=(255,214,40),anchor="mm",stroke_width=8,stroke_fill=(0,0,0))
    if i: d.rectangle([i*W//3-4,0,i*W//3+4,H],fill=(255,214,40))
d.rectangle([0,H-112,W,H],fill=(196,24,24));d.text((W/2,H-56),"SÍ EXISTIERON",font=F(88),fill="white",anchor="mm")
im.save("miniatura.jpg",quality=93)
