# Voz Kokoro (gratis). Crea voz/<id>.wav y tiempos.json con el inicio y fin de cada frase.
import json,sys,numpy as np,soundfile as sf
from concurrent.futures import ProcessPoolExecutor as P
G=json.load(open("guion.json"))
def f(s):
    from kokoro_onnx import Kokoro
    import onnxruntime as o
    k=Kokoro("/tmp/kokoro/kokoro-v1.0.onnx","/tmp/kokoro/voices-v1.0.bin")
    lento=.86 if s["id"]=="versiculo" else .96
    out=[];T=[];t=0
    for i,x in enumerate(s["frases"]):
        a,sr=k.create(x,voice="em_alex",speed=lento,lang="es")
        on=np.where(np.abs(a)>.01)[0];a=a[max(0,on[0]-400):on[-1]+1800]
        gap=1.0 if s["id"]=="versiculo" else (.75 if i==0 and s["titulo"] else .42)
        T.append((round(t,3),round(t+len(a)/sr,3)));p=np.zeros(int(sr*gap),a.dtype);out+=[a,p];t+=(len(a)+len(p))/sr
    sf.write(f"voz/{s['id']}.wav",np.concatenate(out),sr)
    return s["id"],{"dur":round(t,3),"frases":T}
if __name__=="__main__":
    with P(4) as p: R=dict(p.map(f,G))
    json.dump(R,open("tiempos.json","w"),indent=1);print({k:v["dur"] for k,v in R.items()},sum(v["dur"] for v in R.values())/60)
