"""mar + musica (sintetizados) y voz opcional -> mezcla_voz.wav / mezcla_sinvoz.wav"""
import numpy as np,soundfile as sf,json,sys
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
sr=48000; DUR=31.0; n=int(sr*DUR); t=np.arange(n)/sr; r=np.random.default_rng(4)
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),x)
def sm(x): x=np.clip(x,0,1); return x*x*(3-2*x)
# mar: olas largas que suben, rompen suave y se retiran
sea=np.zeros((n,2))
for c in range(2):
    w=r.normal(size=n); low=bp(w,45,260)*1.6; mid=bp(w,260,1500); hi=bp(r.normal(size=n),1500,6500)
    sea[:,c]+=low*.30+mid*.10
    tt=-3.+c*.25; rr=np.random.default_rng(8); E=np.zeros(n);H=np.zeros(n)
    while tt<DUR:
        L=rr.uniform(6.5,9.5); a=rr.uniform(.6,1); u=(t-tt)/L; e=np.where((u>0)&(u<1.5),sm(u/.45)*np.exp(-np.clip(u-.45,0,9)*3.2),0)*a; E+=e; u2=u-.10; H+=np.where((u2>0)&(u2<1.7),sm(u2/.45)*np.exp(-np.clip(u2-.45,0,9)*2.4),0)*a; tt+=L*rr.uniform(.85,1.1)
    sea[:,c]+=low*E*.5+mid*E*.55+hi*H*.34
sea*=.16
# musica: colchon calido y piano lento, en Re mayor; gana cuerpo con la luz
mus=np.zeros((n,2)); f=lambda m:440*2**((m-69)/12)
CH=[(47,[59,62,66,69]),(43,[59,62,66,67]),(50,[57,62,66,69]),(45,[57,61,64,69])]   # Bm7 Gmaj7 D A
bar=5.2; cur=0; i=0
def pad(m,s,l,a,pan):
    a0=int(s*sr);a1=min(n,int((s+l+4)*sr)); q=np.arange(a1-a0)/sr; env=sm(q/3.2)*sm((l+4-q)/4.); x=sum(np.sin(2*np.pi*f(m)*(1+d)*q*h+p)/h**2.1 for h in(1,2,3) for d,p in((-.0017,0),(.0019,1.3),(.0004,2.1)))*env*a*(1+.1*np.sin(q*.9+m)); mus[a0:a1,0]+=x*(1-pan);mus[a0:a1,1]+=x*pan
def key(m,s,a,pan):
    a0=int(s*sr); 
    if a0>=n:return
    a1=min(n,a0+int(7*sr)); q=np.arange(a1-a0)/sr; x=sum(np.sin(2*np.pi*f(m)*h*(1+.0004*h*h)*q)*np.exp(-q*(.55+.42*h))/h**1.7 for h in range(1,8))*np.minimum(1,q/.006)*a; mus[a0:a1,0]+=x*(1-pan);mus[a0:a1,1]+=x*pan
MEL=[(78,74),(74,71),(81,78),(76,73)]; hr=np.random.default_rng(2)
while cur<DUR-6:
    b,ns=CH[i%4]; last=cur+bar>=DUR-7; 
    if last: b,ns=CH[2]
    g=.85+.5*cur/DUR; pad(b-12,cur,bar,.055*g,.5)
    for j,m in enumerate(ns): pad(m-12 if j<2 else m,cur,bar,.020*g,.25+.17*j)
    if cur>=0:
        key(b,cur+.02,.05*g,.45)
        for j,(m,o) in enumerate(zip([ns[1],ns[2],ns[3]]+list(MEL[i%4])*(cur>5),(.9,1.8,2.8,3.9,5.3))): key(m,cur+o+hr.uniform(-.03,.03),(.045 if j<3 else .062)*g,.35+.08*j)
    i+=1; cur+=bar
    if last: break
ir=r.normal(size=(int(3.6*sr),2))*np.exp(-np.arange(int(3.6*sr))/sr*1.9)[:,None]; ir=np.stack([bp(ir[:,c],180,5200) for c in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
rev=lambda x,w:x*(1-w*.4)+np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)*w
mus=rev(mus,.55)
fade=(sm(t/.5)*sm((DUR-t)/2.0))[:,None]
def out(name,vo):
    v=np.zeros((n,2)); duck=np.ones(n)
    if vo:
        for it in json.load(open('guion.json')):
            a,s=sf.read(f"../../voz/{vo}/{it['i']:02d}.wav"); a=resample_poly(a,sr//8000,s//8000); a=sosfilt(butter(2,75,'high',fs=sr,output='sos'),a); a=a+.25*bp(a,110,260)
            nz=np.where(np.abs(a)>.012)[0]; a=a[max(0,nz[0]-1200):nz[-1]+4800]; a=a*np.minimum(1,np.arange(len(a))/400)*np.minimum(1,np.arange(len(a))[::-1]/3000)
            a*=.115/np.sqrt((a[np.abs(a)>.02]**2).mean()); a=np.tanh(a*1.6)/1.6; p=int(it['t']*sr); v[p:p+len(a)]+=a[:,None]
        from scipy.ndimage import uniform_filter1d
        duck=1-.38*np.clip(uniform_filter1d((np.abs(v[:,0])>.004).astype(float),int(.9*sr))*1.6,0,1); v=rev(v,.09)
    m=(sea*.9+mus*.62)*duck[:,None]*fade+v*1.35; m*=.89/max(.89,np.abs(m).max()); sf.write(name,m,sr,subtype='PCM_24'); print(name,'pico',np.abs(m).max(),'mus',np.sqrt((mus*.62)**2).mean(),'mar',np.sqrt((sea*.9)**2).mean(),'voz',np.sqrt((v**2).mean()))
if __name__=='__main__':
    out('sinvoz.wav',None)
    if len(sys.argv)>1: out('voz.wav',sys.argv[1])
