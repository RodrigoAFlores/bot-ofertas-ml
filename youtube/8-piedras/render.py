# Motor del video horizontal 1920x1080. Uso: render.py todo | render.py prueba 5 60 120
import json,sys,os,subprocess,numpy as np,cv2
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont,ImageFilter
cv2.setNumThreads(1)
W,H,FPS=1920,1080,30
G=json.load(open("guion.json"));T=json.load(open("tiempos.json"));L=json.load(open("linea.json"));P=json.load(open("planos.json"))
IMG=os.environ.get("IMGS","fotos")
ORO=(240,196,92);CREMA=(246,238,222);IDS=[s["id"] for s in G];NUM={s["id"]:8-i for i,s in enumerate([x for x in G if x["titulo"]])}
@lru_cache(None)
def F(n,s): return ImageFont.truetype({"T":"fuentes/cinzel-latin-900.ttf","t":"fuentes/cinzel-latin-700.ttf","m":"fuentes/montserrat-latin-700.ttf","M":"fuentes/montserrat-latin-800.ttf"}[n],s)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);r=np.hypot((xx-W/2)/(W/2),(yy-H/2)/(H/2))
VIN=(1-.62*np.clip(r-.45,0,1)**1.3)*(1-.5*np.clip((yy-H*.72)/(H*.28),0,1));VIN=(VIN[...,None]*np.array([1.03,.99,.93],np.float32)).astype(np.float32)
def ease(x): x=min(1,max(0,x));return x*x*(3-2*x)
@lru_cache(8)
def foto(k):
    a=cv2.cvtColor(cv2.imread(f"{IMG}/{k}.jpg"),cv2.COLOR_BGR2RGB);h,w=a.shape[:2]
    if max(h,w)>2600: q=2600/max(h,w);a=cv2.resize(a,None,fx=q,fy=q,interpolation=cv2.INTER_AREA)
    return a
@lru_cache(8)
def fondo(k):
    a=foto(k);h,w=a.shape[:2];q=max(W/w,H/h)*1.1;b=cv2.resize(a,None,fx=q,fy=q);y=(b.shape[0]-H)//2;x=(b.shape[1]-W)//2
    return (cv2.GaussianBlur(b[y:y+H,x:x+W],(0,0),38)*.38).astype(np.uint8)
def camara(pl,u):
    """pl: img, de/a=[cx,cy,zoom] (zoom 1 = llena la pantalla); modo 'marco' muestra la pieza completa sobre fondo borroso"""
    a=foto(pl["img"]);h,w=a.shape[:2];d,e=pl["de"],pl["a"];u=.15*ease(u)+.85*u;cx,cy,z=[d[i]+(e[i]-d[i])*u for i in range(3)]
    if pl.get("marco"):
        q=min(W*.86/w,H*.84/h)*z;M=np.float32([[q,0,W/2-q*w/2+(cx-.5)*W],[0,q,H*.47-q*h/2+(cy-.5)*H]])
        b=fondo(pl["img"]).copy();return cv2.warpAffine(a,M,(W,H),b,flags=cv2.INTER_AREA if q<.6 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_TRANSPARENT)
    q=max(W/w,H/h)*z;vx,vy=W/q/w/2,H/q/h/2;cx=min(1-vx,max(vx,cx));cy=min(1-vy,max(vy,cy))
    return cv2.warpAffine(a,np.float32([[q,0,W/2-q*w*cx],[0,q,H/2-q*h*cy]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
# --- capas de texto (se dibujan una vez)
def capa(fn):
    im=Image.new("RGBA",(W,H),(0,0,0,0));fn(ImageDraw.Draw(im),im);a=np.asarray(im).astype(np.float32);ys,xs=np.where(a[...,3]>0)
    if not len(ys): return None
    y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;c=a[y0:y1,x0:x1];return y0,x0,c[...,:3],c[...,3:]/255
def pon(f,c,o=1,dy=0,dx=0):
    if c is None or o<=.01: return
    y,x,rgb,al=c;y=int(y+dy);x=int(x+dx);h,w=al.shape[:2];a0,b0=max(0,-y),max(0,-x);a1,b1=min(h,H-y),min(w,W-x)
    if a1<=a0 or b1<=b0:return
    s=f[y+a0:y+a1,x+b0:x+b1].astype(np.float32);k=al[a0:a1,b0:b1]*o;f[y+a0:y+a1,x+b0:x+b1]=(s*(1-k)+rgb[a0:a1,b0:b1]*k).astype(np.uint8)
def centrado(txt,f,y,col,st=0,sombra=True):
    def g(d,im):
        for i,l in enumerate(txt.split("\n")):
            yy=y+i*f.size*1.22
            if sombra:
                s=Image.new("RGBA",(W,H),(0,0,0,0));ImageDraw.Draw(s).text((W/2,yy+4),l,font=f,fill=(0,0,0,235),anchor="mm",stroke_width=st+5,stroke_fill=(0,0,0,200));im.alpha_composite(s.filter(ImageFilter.GaussianBlur(7)))
            ImageDraw.Draw(im).text((W/2,yy),l,font=f,fill=col,anchor="mm",stroke_width=st,stroke_fill=(20,12,4))
    return capa(g)
CIFRAS=[("mil novecientos sesenta y uno","1961"),("mil novecientos setenta y nueve","1979"),("mil novecientos noventa y tres","1993"),("mil novecientos noventa","1990"),("mil ochocientos cuarenta y seis","1846"),("mil ochocientos sesenta y ocho","1868"),("mil ochocientos ochenta","1880"),("dos mil setecientos","2.700"),("dos mil seiscientos","2.600"),("cuarenta y seis ciudades","46 ciudades"),("quinientos metros","500 metros"),("sesenta años","60 años"),("trece años","13 años")]
def trozos(t,mx=46):
    for a,b in CIFRAS: t=t.replace(a,b)
    o=[];c=""
    for w in t.split():
        if c and (len(c)+len(w)+1>mx or (len(c)>20 and c[-1] in ".,:?")): o.append(c);c=w
        else: c=(c+" "+w).strip()
    if c:
        if o and len(c)<9 and len(o[-1])+len(c)<mx+10: o[-1]+=" "+c
        else: o.append(c)
    return o
@lru_cache(None)
def sub(t): return centrado(t,F("m",50),H-92,CREMA)
@lru_cache(None)
def golpe(t): return centrado(t,F("T",92 if max(map(len,t.split("\n")))<22 else 70),H*.72-(t.count("\n")*50),ORO,2)
@lru_cache(None)
def tarjeta(i):
    s=next(x for x in G if x["id"]==i);tam=104 if len(s["titulo"])<19 else 88
    return centrado(str(NUM[i]),F("T",330),H*.38,ORO,3),centrado(s["titulo"].upper(),F("T",tam),H*.68,CREMA,2)
@lru_cache(None)
def ficha(i):
    s=next(x for x in G if x["id"]==i)
    def g(d,im):
        ls=[(s["lugar"],F("M",40),CREMA),(s["anio"],F("m",32),ORO),(s["museo"],F("m",32),(214,206,192))];w=max(d.textlength(a,font=f) for a,f,_ in ls)
        d.rectangle([70,64,70+w+64,64+168],fill=(12,9,6,190));d.rectangle([70,64,78,64+168],fill=ORO+(255,));y=80
        for a,f,c in ls: d.text((104,y),a,font=f,fill=c);y+=f.size+13
    return capa(g)
@lru_cache(None)
def contador(n):
    def g(d,im):
        for k in range(8):
            x=W-90-k*34;on=(k+1)>=n;d.ellipse([x-9,80,x+9,98],fill=ORO+(255,) if on else (0,0,0,120),outline=ORO+(200,),width=2)
    return capa(g)
@lru_cache(None)
def verso(i):
    return centrado(["Jehová te bendiga,\ny te guarde.","Haga resplandecer Jehová\nsu rostro sobre ti, y haya\nde ti misericordia.","Jehová alce a ti su rostro,\ny ponga en ti paz."][i],F("t",94),H*.40-(60 if i==1 else 0),(255,246,222),1)
REF=centrado("Números 6:24-26",F("m",40),H*.80,ORO)
def planos_de(i):
    s=next(x for x in G if x["id"]==i);S=L["seg"][i];fr=T[i]["frases"];pre=S["voz"]-S["ini"];ps=P[i];o=[]
    for p in ps:
        a,b=fr[p["f"]];t0=(pre+a if p["f"] else 0)+(b-a)*p.get("en",0);o.append((t0,p))
    o.sort(key=lambda x:x[0]);return [(t,(o[k+1][0] if k+1<len(o) else S["dur"]),p) for k,(t,p) in enumerate(o)]
def cuadro(i,t,pls):
    s=next(x for x in G if x["id"]==i);S=L["seg"][i];pre=S["voz"]-S["ini"];fr=T[i]["frases"]
    k=max(j for j,(a,b,p) in enumerate(pls) if t>=a or j==0);a,b,p=pls[k];f=camara(p,(t-a)/(b-a+.5))
    if k and t-a<.45: q=pls[k-1];f=cv2.addWeighted(camara(q[2],(t-q[0])/(q[1]-q[0]+.5)),1-ease((t-a)/.45),f,ease((t-a)/.45),0)
    osc=1.0
    if s["titulo"]: osc=.34+.66*ease((t-2.5)/.7)
    if i=="versiculo": osc=.62
    f=np.clip(f.astype(np.float32)*VIN*osc,0,255).astype(np.uint8)
    if s["titulo"]:
        fin=1-ease((t-2.5)/.5);A,B=tarjeta(i);z=ease(t/.35);pon(f,A,z*fin,(1-z)*40);pon(f,B,ease((t-.25)/.4)*fin,(1-ease((t-.25)/.4))*30)
        pon(f,ficha(i),ease((t-3.2)/.5)*(1-ease((t-11)/.6)),0,-(1-ease((t-3.2)/.5))*60);pon(f,contador(NUM[i]),ease((t-3.2)/.5))
    tv=t-pre
    for j,(a,b) in enumerate(fr):
        if i=="versiculo":
            fin=fr[j+1][0]-.35 if j+1<len(fr) else 99;pon(f,verso(j),ease((tv-a+.1)/.6)*(1-ease((tv-fin)/.35)));continue
        if a-.05<=tv<b+.25 and not(j==0 and s["titulo"]):
            tr=trozos(s["frases"][j]);n=sum(map(len,tr));c=a
            for x in tr:
                e=c+(b-a)*len(x)/n
                if c-.05<=tv<(e if x is not tr[-1] else b+.25): pon(f,sub(x),1);break
                c=e
    if i=="versiculo": pon(f,REF,ease((t-.6)/.8))
    for g in P.get("_golpes",{}).get(i,[]):
        a,b=fr[g["f"]];a+= (b-a)*g.get("en",0);o=ease((tv-a)/.25)*(1-ease((tv-a-g.get("dur",2.6))/.4));pon(f,golpe(g["t"]),o,(1-ease((tv-a)/.3))*26)
    if i==IDS[-1] and t>S["dur"]-1.5: f=(f*max(0,(S["dur"]-t)/1.5)).astype(np.uint8)
    if i==IDS[0] and t<.3: f=(f*(.3+.7*t/.3)).astype(np.uint8)
    return f
def seg(i):
    ini=round(L["seg"][i]["ini"]*FPS);fin=round((L["seg"][i]["ini"]+L["seg"][i]["dur"])*FPS);pls=planos_de(i);os.makedirs("partes",exist_ok=True)
    p=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {FPS} -i - -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -threads 1 partes/{i}.mp4".split(),stdin=subprocess.PIPE)
    for n in range(fin-ini): p.stdin.write(cuadro(i,n/FPS,pls).tobytes())
    p.stdin.close();p.wait();return i
def prueba(t):
    i=[k for k in IDS if L["seg"][k]["ini"]<=t][-1];return cuadro(i,t-L["seg"][i]["ini"],planos_de(i))
# render.py partes jehu david  -> solo esos bloques | render.py unir -> junta con el audio
if __name__=="__main__":
    from multiprocessing import Pool
    if sys.argv[1]=="prueba":
        os.makedirs("prueba",exist_ok=True)
        with Pool(4) as p:
            fs=p.map(prueba,map(float,sys.argv[2:]))
        c=6;fs=[cv2.resize(x,(480,270),interpolation=cv2.INTER_AREA) for x in fs];fs+=[np.zeros_like(fs[0])]*(-len(fs)%c)
        Image.fromarray(np.vstack([np.hstack(fs[k:k+c]) for k in range(0,len(fs),c)])).save("prueba/hoja.jpg",quality=85)
    else:
        if sys.argv[1]!="unir":
          with Pool(4) as p:
            for x in p.imap_unordered(seg,sorted(sys.argv[2:] or IDS,key=lambda k:-L["seg"][k]["dur"]),chunksize=1): print(x,flush=True)
        if sys.argv[1] in("todo","unir"): open("partes/l.txt","w").write("".join(f"file '{i}.mp4'\n" for i in IDS))
        if sys.argv[1] in("todo","unir"): subprocess.run("ffmpeg -v error -y -f concat -safe 0 -i partes/l.txt -i audio.wav -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart 8-piedras.mp4",shell=True,check=True)
