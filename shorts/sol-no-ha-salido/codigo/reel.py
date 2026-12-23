import os; os.environ['OMP_NUM_THREADS']='1'
import mar,numpy as np,sys,subprocess
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter
W,H=1080,1920; b=dict(st=0,fa=-80,h=(3.,3.),cov=.52)
# persona: (archivo, escala ini, fin, x centro, y tope ini)
S=[dict(b,d=5.7,yaw=(0,0),pit=(1.25,1.25),foc=(4.6,4.9),sel=(.62,.95),saz=-2.05,key=(.085,.10),t0=300,per=('p1.png',1.08,1.15,650,740)),
   dict(b,d=8.1,yaw=(0,0),pit=(.15,.15),foc=(8.,8.),sel=(.27,.29),saz=0.,dr=0,key=(.10,.10),t0=340),
   dict(b,d=5.6,yaw=(0,0),pit=(2.5,3.5),foc=(1.55,1.4),sel=(2.0,2.9),saz=0.2,key=(.12,.135),t0=380,fa=-5.2,h=(2.2,3.2)),
   dict(b,d=8.2,yaw=(0,0),pit=(1.1,1.1),foc=(4.2,4.5),sel=(1.0,1.45),saz=2.2,key=(.10,.12),t0=420,per=('p2.png',1.16,1.08,430,690)),
   dict(b,d=5.4,yaw=(0,0),pit=(6,8),foc=(1.2,1.12),sel=(3.4,4.6),saz=.3,key=(.16,.19),t0=460,fa=-7,h=(2.6,4.))]
mar.T=S; mar.RK=[1.3]*5
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); PC={}
def per(f,s,cx,top,t):
    if f not in PC: q=Image.open(f).convert('RGBA'); PC[f]=q.crop(q.getbbox())
    q=PC[f]; br=1+.0035*np.sin(t*1.55); w,h=q.width*s,q.height*s
    sx=1.2*np.sin(t*.8)
    return q.transform((W,H),Image.AFFINE,(1/s,0,-(cx-w/2+sx)/s,0,br/s,-(top+(1-br)*0-3*np.sin(t*1.55))*br/s),Image.BICUBIC)
def frame(k,fr,spp=4):
    s=S[k]; t=fr/24; u=t/s['d']; e=u*u*(3-2*u)*.5+u*.5
    a=mar.render(k,fr,W,H,spp).astype(np.float32)/255
    foc=s['foc'][0]+(s['foc'][1]-s['foc'][0])*e; D=np.pi/180; sel=s['sel'][0]+(s['sel'][1]-s['sel'][0])*u; pit=s['pit'][0]+(s['pit'][1]-s['pit'][0])*e
    sy=H/2-np.tan((sel-pit)*D)*foc*H; sx=W/2+np.tan((s['saz']-s.get('dr',.4)*u)*D)*foc*H
    a=a**1.12; L=a.mean(2,keepdims=True); a=np.clip(L+(a-L)*1.18,0,1)*np.array([1.07,.945,.92],np.float32); r=np.hypot(xx-sx,yy-sy)
    if 'per' in s:
        a=np.stack([gaussian_filter(a[...,i],2.6) for i in range(3)],-1)
        g=np.exp(-r/210)[...,None]; a=1-(1-np.clip(a,0,1))*(1-g*np.array([1,.62,.25])*.60)
        f,s0,s1,cx,top=s['per']; sc=s0+(s1-s0)*e; q=np.asarray(per(f,sc,cx,top-(sc-s0)*300,t)).astype(np.float32)/255; al=q[...,3]; c=np.clip(q[...,:3]**.86*1.18,0,1)
        er=gaussian_filter(al,8); rim=np.clip(al-er,0,1)*2.*np.clip(1.5-r/900,.25,1.5); c=np.clip(c+rim[...,None]*np.array([1,.59,.22])*.8,0,1); a=a*(1-al[...,None])+c*al[...,None]
        a=1-(1-a)*(1-np.exp(-r/140)[...,None]*np.array([1,.6,.25])*.42)
    else: a=1-(1-np.clip(a,0,1))*(1-np.exp(-r/(170 if k==1 else 110))[...,None]*np.array([1,.62,.28])*.42)
    a*=(1-.38*np.clip((620-yy)/620,0,1))[...,None]
    a+=np.random.default_rng(fr+k*999).normal(0,.006,(H,W,1)); return (np.clip(a,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='c': Image.fromarray(frame(int(sys.argv[2]),int(sys.argv[3]),3)).save(sys.argv[4])
    else:
        k,i0,i1=map(int,sys.argv[1:4]); fn=sys.argv[4]
        if os.path.exists(fn): sys.exit()
        ff=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset veryfast -crf 11 -pix_fmt yuv420p -threads 1 -f mp4 {fn}.tmp'.split(),stdin=subprocess.PIPE)
        for i in range(i0,i1): ff.stdin.write(frame(k,i).tobytes())
        ff.stdin.close(); ff.wait()==0 and os.rename(fn+'.tmp',fn)
