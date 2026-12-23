"""'No vas tarde': mar y amanecer con codigo. uso: mar.py toma i0 i1 salida [W H spp] | mar.py cuadro toma f out.png"""
import numpy as np,ctypes,sys,subprocess,os
from scipy.fft import ifft2,fft2
from scipy.ndimage import map_coordinates,gaussian_filter,zoom
os.environ['OMP_NUM_THREADS']='1'
lib=ctypes.CDLL(os.path.abspath(os.path.join(os.path.dirname(__file__),'libmar.so'))); FP=ctypes.POINTER(ctypes.c_float); p=lambda a:a.ctypes.data_as(FP)
rng=np.random.default_rng(5); N=256; LS=np.array([310.,57.,9.7],np.float32); G=9.81
def spec(L,lo,hi,U=5.5,wd=np.array([.35,-.94])):
    k=2*np.pi*np.fft.fftfreq(N,L/N); KX,KZ=np.meshgrid(k,k); K=np.hypot(KX,KZ); K[0,0]=1e-6
    l=U*U/G; c=(KX*wd[0]+KZ*wd[1])/K; P=np.exp(-1/(K*l)**2)/K**4*(.12+.88*np.clip(c,0,1)**2)*(c>-.2)
    c2=(KX*-.15+KZ*-.99)/K; P=P*.0042+ .55*np.exp(-((K-.105)/.022)**2)*np.clip(c2,0,1)**14
    lam=2*np.pi/K; P=P*((lam>lo)&(lam<=hi)); P[0,0]=0
    x=(rng.normal(size=(N,N))+1j*rng.normal(size=(N,N)))/np.sqrt(2); return x*np.sqrt(P)*(2*np.pi/L),KX,KZ,K
SP=[spec(310.,9.,400),spec(57.,1.4,9.),spec(9.7,.09,1.4)]
def field(c,t):
    h0,KX,KZ,K=SP[c]; h=h0*np.exp(-1j*np.sqrt(G*K+7.4e-5*K**3)*t); inv=lambda a:np.real(ifft2(a))*N*N
    H=inv(h)
    if c<2:
        dx=inv(1j*KX/K*h)*.95; dz=inv(1j*KZ/K*h)*.95; s=N/LS[c]; J,I=np.mgrid[0:N,0:N].astype(float); qi,qj=I,J
        for _ in range(4):
            a=map_coordinates(dx,[qj,qi],order=1,mode='grid-wrap'); b=map_coordinates(dz,[qj,qi],order=1,mode='grid-wrap'); qi=I-a*s; qj=J-b*s
        H=map_coordinates(H,[qj,qi],order=3,mode='grid-wrap'); F=fft2(H); sx=np.real(ifft2(1j*KX*F)); sz=np.real(ifft2(1j*KZ*F))
    else: sx=inv(1j*KX*h); sz=inv(1j*KZ*h)
    return np.ascontiguousarray(np.stack([H,sx,sz,sx*sx+sz*sz],-1),np.float32)
nr=np.random.default_rng(3); M=1024; f=np.fft.fftfreq(M)*M; R=np.hypot(*np.meshgrid(f,f)); nz=np.real(ifft2(fft2(nr.normal(size=(M,M)))*np.where(R>0,1/np.maximum(R,1)**1.55,0)*(R>2))); 
o=np.argsort(np.argsort(nz.ravel())).reshape(M,M)/(M*M); NOISE=np.ascontiguousarray(o,np.float32)
FPS=24; MIDE=None; RK=[1.236,2.56,1.388,1.432,1.356]
# toma: dur, altura, yaw, inclinacion, focal(xalto), elev sol, azimut sol, nubes, exposicion objetivo  (valores ini,fin)
D=np.pi/180
T=[dict(d=21.5,h=(3.2,3.2),yaw=(-4,2),pit=(13,8.5),foc=(1.05,1.12),sel=(-17,-12.5),saz=16,cov=.33,key=(.017,.032),st=1,fa=-22,t0=0),
   dict(d=19.5,h=(1.9,2.3),yaw=(10,5),pit=(-5.5,-2.5),foc=(1.25,1.3),sel=(-9.5,-7),saz=14,cov=.47,key=(.040,.065),st=.7,fa=-60,t0=40),
   dict(d=19.5,h=(3.0,3.0),yaw=(-9,-2),pit=(5,5),foc=(1.55,1.45),sel=(-5.2,-2.4),saz=10,cov=.54,key=(.085,.125),st=.25,fa=-13,t0=80),
   dict(d=19.5,h=(3.4,3.4),yaw=(4,6),pit=(2.2,2.8),foc=(2.7,2.35),sel=(-.75,1.55),saz=7,cov=.53,key=(.115,.15),st=0,fa=-3.5,t0=120),
   dict(d=20.,h=(2.4,4.2),yaw=(7,1),pit=(4,7),foc=(1.15,1.05),sel=(3.0,5.6),saz=8,cov=.55,key=(.17,.20),st=0,fa=-24,t0=160)]
sr=np.random.default_rng(9); NS=11000; sd=sr.normal(size=(NS,3)); sd[:,2]=abs(sd[:,2]); sd/=np.linalg.norm(sd,axis=1)[:,None]; mag=sr.pareto(1.35,NS)*.8+.3; mag=np.minimum(mag,26); col=np.stack([1+.25*sr.normal(size=NS),np.ones(NS),1+.3*sr.normal(size=NS)],1).clip(.5,1.6); tw=sr.uniform(0,6.28,NS)
def render(k,fr,W,H,spp):
    s=T[k]; t=fr/FPS; u=t/s['d']; e=u*u*(3-2*u)*.5+u*.5; g=lambda n:s[n][0]+(s[n][1]-s[n][0])*(u if n=='sel' else e)
    tm=t+s['t0']; ph=(tm%7.)/7.; lamp=np.exp(-((ph-.5)/.05)**2)+.02
    bob=.05*np.sin(tm*.5); h=g('h')+bob; yaw=g('yaw')*D+.0008*np.sin(tm*.7); pit=g('pit')*D+.001*np.sin(tm*.55+1); roll=.0025*np.sin(tm*.43); foc=g('foc')
    sel=g('sel')*D; night=3.0e-5
    se=g('sel'); lampI=lamp*(.012 if se<-9 else .05 if se<-3 else 0)
    P=np.array([h,yaw,pit,foc,sel,(s['saz']-s.get('dr',.4)*u)*D,s['cov'],tm*.030+k*31.7,s['fa']*D,lampI,k*133.+tm*.12,k*71+tm*.25,night,roll],np.float32)
    F=[field(c,tm) for c in range(3)]; out=np.empty((H,W,3),np.float32)
    lib.frame(p(F[0]),p(F[1]),p(F[2]),N,p(LS),p(NOISE),M,p(P),W,H,spp,k*5000+fr+1,p(out))
    # exposicion: ancla suave en cielo cercano al horizonte
    lum=out@np.array([.2126,.7152,.0722]); hy=int(np.clip(H/2+np.tan(pit)*foc*H-4,8,H)); sk=lum[:hy:2,::2]; rf=lambda q:np.exp(np.mean(np.log(np.minimum(q,np.percentile(q,97))+1e-7))); ref=rf(sk)
    if MIDE is not None: MIDE.append(ref/rf(lum))
    ref/=RK[k]; E=g('key')/ref
    if s['st']:
        ro=tm*.0009; c_,s_=np.cos(ro),np.sin(ro); q=sd.copy(); q[:,0],q[:,1]=c_*sd[:,0]-s_*sd[:,1],s_*sd[:,0]+c_*sd[:,1]
        cy,sy,cp,sp_=np.cos(yaw),np.sin(yaw),np.cos(pit),np.sin(pit); fw=np.array([sy*cp,sp_,cy*cp]); rt=np.array([cy,0,-sy]); up=np.array([-sy*sp_,cp,-cy*sp_])
        z=q@fw; ok=(z>.1)&(q[:,1]>.012); a=q@rt/np.where(ok,z,1)*foc*H+W/2; b=H/2-q@up/np.where(ok,z,1)*foc*H; ok&=(a>3)&(a<W-4)&(b>3)&(b<H-4)
        sc=H/1080; rowm=np.median(lum,axis=1)
        for i in np.where(ok)[0]:
            x,y=int(a[i]),int(b[i]); L0=out[y,x]
            if lum[y,x]<.25*ref and q[i,1]<.12: continue
            if lum[y,x]<.55*rowm[y]: continue
            cl=np.clip((lum[y,x]/rowm[y]-.55)*3,0,1)*np.clip(1.6-lum[y,x]/(ref*1.7),0,1)
            I=mag[i]*s['st']*.11/E*min(1,q[i,1]*5)*(1+.22*np.sin(tm*5+tw[i]))*cl; yy,xx=np.mgrid[y-2:y+4,x-2:x+4]; r2=((xx-a[i])**2+(yy-b[i])**2)/(.62*sc)**2/(1+.03*mag[i]); out[y-2:y+4,x-2:x+4]+=(I*np.exp(-r2/1.4))[...,None]*col[i]
    x=out*E; bl=np.minimum(x,14)[:H//4*4,:W//4*4].reshape(H//4,4,W//4,4,3).mean((1,3)); r=H/1080
    B=sum(w*gaussian_filter(bl,(q*r,q*r,0)) for q,w in((2.5,.05),(9,.035),(32,.022))); B=np.stack([zoom(B[...,i],(H/B.shape[0],W/B.shape[1]),order=1) for i in range(3)],-1); x=x*.93+B
    yy,xx=np.mgrid[-1:1:H*1j,-1:1:W*1j]; x*=(1-.16*(xx**2*.8+yy**2*.5))[...,None]
    # curva filmica con desaturacion en altas luces
    x=x*np.array([1.03,.955-.03*(k==3),1.04]); A=np.array([[.86,.11,.03],[.07,.87,.06],[.03,.10,.87]]); x=np.maximum(x@A.T,0)*.92; x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); x=np.clip(x,0,1)
    Y=x@np.array([.2126,.7152,.0722]); x=np.clip(Y[...,None]+(x-Y[...,None])*1.12,0,1); x=np.where(x<.0031308,x*12.92,1.055*x**(1/2.4)-.055)
    x+=np.random.default_rng(fr+k*9999).normal(0,.0075,(H,W,1)); return (np.clip(x,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='cuadro':
        from PIL import Image; import time; t=time.time(); W,H,S=map(int,sys.argv[5:8]); Image.fromarray(render(int(sys.argv[2]),int(sys.argv[3]),W,H,S)).save(sys.argv[4]); print(sys.argv[4],round(time.time()-t,2),'s')
    else:
        k,a,b=map(int,sys.argv[1:4]); W,H,S=map(int,sys.argv[5:8]); fn=sys.argv[4]
        if os.path.exists(fn): sys.exit()
        ff=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset veryfast -crf 11 -pix_fmt yuv420p -threads 1 -f mp4 {fn}.tmp'.split(),stdin=subprocess.PIPE)
        for i in range(a,b): ff.stdin.write(render(k,i,W,H,S).tobytes())
        ff.stdin.close(); ff.wait()==0 and os.rename(fn+'.tmp',fn)
