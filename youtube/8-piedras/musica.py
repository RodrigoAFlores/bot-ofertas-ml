# Música ambiental y golpes, generados con código (sin derechos de terceros). Mezcla con la voz -> audio.wav
import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
G=json.load(open("guion.json"));T=json.load(open("tiempos.json"));L=json.load(open("linea.json"))
SR=44100;N=int(L["total"]*SR);v=np.zeros(N);rng=np.random.default_rng(3)
for s in G:
    a,sr=sf.read(f"voz/{s['id']}.wav");a=resample_poly(a,SR,sr);a=a/np.sqrt(np.mean(a[np.abs(a)>.01]**2))*.13
    i=int(L["seg"][s["id"]]["voz"]*SR);v[i:i+len(a)]+=a[:N-i]
def nota(f,n):
    t=np.arange(n)/SR;return sum(np.sin(2*np.pi*f*d*t+p)/(h**1.6) for h in(1,2,3) for d,p in((h*.9985,0),(h*1.0015,1.3)))
m=np.zeros(N);ac=[(73.42,146.83,174.61,220),(58.27,116.54,174.61,233.08),(87.31,130.81,174.61,220),(65.41,130.81,196,246.94)]
D=9*SR;X=3*SR;env=np.minimum(1,np.minimum(np.arange(D+X)/X,(D+X-np.arange(D+X))/X))
for k,i in enumerate(range(0,N,D)):
    c=sum(nota(f,D+X) for f in ac[k%4])*env;e=min(N,i+D+X);m[i:e]+=c[:e-i]
m=sosfilt(butter(2,900,fs=SR,output="sos"),m);m/=np.abs(m).max()
fx=np.zeros(N)
for s in G:
    if s["titulo"]:
        i=int(L["seg"][s["id"]]["ini"]*SR);n=int(2.5*SR);t=np.arange(n)/SR
        b=np.sin(2*np.pi*(48*t+18*np.exp(-t*9)))*np.exp(-t*2.2)+sosfilt(butter(2,300,fs=SR,output="sos"),rng.normal(size=n))*np.exp(-t*6)*.5
        fx[i:i+n]+=b[:N-i]*.32
w=np.convolve(np.abs(v[::100]),np.ones(300)/300,"same");g=1-.45*np.clip(np.interp(np.arange(N),np.arange(len(w))*100,w)/.05,0,1)
o=v+m*.13*g+fx;fd=3*SR;o[-fd:]*=np.linspace(1,0,fd);o=np.tanh(o*1.1)
sf.write("audio.wav",o.astype("float32"),SR)
