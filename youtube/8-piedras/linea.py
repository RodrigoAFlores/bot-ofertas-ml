# Línea de tiempo: cada bloque = (tarjeta) + voz + aire
import json
G=json.load(open("guion.json"));T=json.load(open("tiempos.json"));t=0;S={}
for s in G:
    pre=.5 if s["titulo"] else .25
    d=pre+T[s["id"]]["dur"]+(4 if s["id"]=="cierre" else .5)
    S[s["id"]]=dict(ini=round(t,3),voz=round(t+pre,3),dur=round(d,3));t+=d
json.dump(dict(total=round(t,3),seg=S),open("linea.json","w"),indent=1);print(t/60)
