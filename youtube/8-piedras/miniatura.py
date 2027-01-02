# Miniatura 1280x720: la estela de David recortada, con "casa de David" encendido en dorado
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
W,H=1280,720;yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
# fondo: relieve asirio oscuro + resplandor cálido
b=cv2.imread("fotos/jehu1.jpg").astype(np.float32);q=H/b.shape[0]*1.05;b=cv2.resize(b,None,fx=q,fy=q)[:H,:W];b=cv2.GaussianBlur(b,(0,0),2.5)*.34
g=np.exp(-(((xx-900)/430)**2+((yy-330)/330)**2));b+=g[...,None]*np.array([30,105,205],np.float32)*.95
# recorte de la estela (fondo claro)
a=cv2.imread("fotos/dan1.jpg");h0,w0=a.shape[:2];q=690/w0;a=cv2.resize(a,None,fx=q,fy=q,interpolation=cv2.INTER_AREA);h,w=a.shape[:2]
m=np.full((h,w),cv2.GC_PR_BGD,np.uint8);hs=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);osc=(hs[...,2]<135);m[osc]=cv2.GC_PR_FGD;m[cv2.erode(osc.astype(np.uint8),np.ones((13,13)))>0]=cv2.GC_FGD;m[int(h*.945):]=cv2.GC_BGD
cv2.grabCut(a,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);f=((m==1)|(m==3)).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(f);f=(lab==1+np.argmax(st[1:,4])).astype(np.uint8);f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((9,9)));f=cv2.erode(f,np.ones((3,3)))
al=cv2.GaussianBlur(f.astype(np.float32),(0,0),1.1);s=a.astype(np.float32);s=(s-60)*1.35+66;s*=np.array([.86,.98,1.12],np.float32)
X,Y=590,-18
def pega(src,alpha,col=None):
    y0,x0=max(0,-Y),0;y1,x1=min(h,H-Y),min(w,W-X);k=alpha[y0:y1,x0:x1,None];d=b[Y+y0:Y+y1,X:X+x1];b[Y+y0:Y+y1,X:X+x1]=d*(1-k)+(src[y0:y1,x0:x1] if col is None else np.array(col,np.float32))*k
pega(None,np.clip(cv2.GaussianBlur(f.astype(np.float32),(0,0),24)*1.1,0,1)*.75,(70,170,255));pega(s,al)
b*=(1-.72*np.clip((620-xx)/520,0,1))[...,None]
im=Image.fromarray(cv2.cvtColor(b.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2RGB));d=ImageDraw.Draw(im);F=lambda n,s:ImageFont.truetype(f"fuentes/{n}.ttf",s);M="montserrat-latin-800"
# lupa sobre las letras "casa de David"
o=cv2.imread("fotos/dan1.jpg");cx,cy,lw=int(w0*.838),int(h0*.622),480;R=168;LX,LY=770,532
c=o[cy-lw//2:cy+lw//2,cx-lw//2:cx+lw//2];c=cv2.resize(c,(2*R,2*R),interpolation=cv2.INTER_AREA).astype(np.float32)
L=c.mean(2);lz=np.clip((L-cv2.GaussianBlur(L,(0,0),12)-14)/24,0,1)*(np.abs(np.arange(2*R)-R)<40)[:,None];c=c*.72*(1-lz[...,None])+np.array([255,236,120])[::-1]*lz[...,None]
c+=cv2.GaussianBlur(lz,(0,0),8)[...,None]*np.array([0,110,190])
lu=Image.fromarray(cv2.cvtColor(c.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2RGB));mk=Image.new("L",(8*R,8*R),0);ImageDraw.Draw(mk).ellipse([0,0,8*R-1,8*R-1],fill=255);mk=mk.resize((2*R,2*R),Image.LANCZOS)
q2=690/w0;px,py=int(X+cx*q2),int(Y+cy*q2);Y_=(255,214,40)
d.rounded_rectangle([px-76,py-22,px+76,py+22],10,outline=Y_,width=6);d.line([px-76,py+8,LX+R-22,LY-54],fill=Y_,width=6)
d.ellipse([LX-R-11,LY-R-11,LX+R+11,LY+R+11],fill=Y_);im.paste(lu,(LX-R,LY-R),mk)
d.text((40,44),"8 PIEDRAS",font=F(M,98),fill=Y_,stroke_width=8,stroke_fill=(0,0,0))
d.text((40,158),"QUE HABLAN",font=F(M,78),fill="white",stroke_width=8,stroke_fill=(0,0,0))
d.rounded_rectangle([40,436,566,640],14,fill=(200,22,22));d.text((303,490),"AQUÍ DICE",font=F(M,62),fill="white",anchor="mm");d.text((303,578),"“DAVID”",font=F(M,98),fill=Y_,anchor="mm")
im.save("miniatura.jpg",quality=93)
