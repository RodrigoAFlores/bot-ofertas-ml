import soundfile as sf,os
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin'); os.makedirs('sol',exist_ok=True)
L=[("¿Sabías que cuando ves salir el sol... el sol todavía no ha salido?",.92),
("En ese momento, en realidad sigue debajo del horizonte.",.92),
("El aire dobla su luz... y te la trae antes.",.88),
("Y esa luz que te toca la cara... salió del sol hace ocho minutos.",.9),
("Así que si hoy todavía no ves nada claro...",.84),
("tranquilo. La luz ya viene en camino.",.8),
("¿A quién le hace falta escuchar esto hoy?",.92)]
for i,(t,s) in enumerate(L):
    a,sr=k.create(t,voice='em_alex',speed=s,lang='es-419'); sf.write(f'sol/{i:02d}.wav',a,sr); print(i,round(len(a)/sr,2),t)
from faster_whisper import WhisperModel
w=WhisperModel('base',compute_type='int8')
from scipy.signal import resample_poly
for i in range(len(L)):
    a,_=sf.read(f'sol/{i:02d}.wav'); print(i,''.join(x.text for x in w.transcribe(resample_poly(a,2,3).astype('float32'),language='es')[0]))
