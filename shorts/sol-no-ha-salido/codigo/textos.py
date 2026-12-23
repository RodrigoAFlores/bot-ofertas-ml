import json
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
W,H=1080,1920; P='/usr/share/fonts/opentype/inter/InterDisplay-'; WH=(255,255,255); YE=(255,205,25)
def draw(fn,lines,extra=None):
    m=Image.new('L',(W,H)); c=Image.new('RGB',(W,H)); dm=ImageDraw.Draw(m); dc=ImageDraw.Draw(c)
    for y,parts,sz,w in lines:
        F=ImageFont.truetype(P+w+'.otf',sz); tot=sum(F.getlength(t) for t,_ in parts); x=W/2-tot/2; assert tot<980,(fn,tot,parts)
        for t,col in parts: dm.text((x,y),t,font=F,fill=255,anchor='ls'); dc.text((x,y),t,font=F,fill=col,anchor='ls',stroke_width=3,stroke_fill=col); x+=F.getlength(t)
    if extra: extra(dm,dc)
    sh=ImageChops.lighter(m.filter(ImageFilter.GaussianBlur(22)).point(lambda v:min(200,int(v*1.9))),ImageChops.offset(m.filter(ImageFilter.GaussianBlur(6)),3,6).point(lambda v:min(210,int(v*1.3))))
    im=Image.new('RGBA',(W,H),(14,5,4,0)); im.putalpha(sh); t=c.convert('RGBA'); t.putalpha(m); im.alpha_composite(t); im.save(fn)
import math
f=8*1920; hor=960+math.tan(math.radians(.15))*f; ry=hor+math.tan(math.radians(.29))*f; rx=540+math.tan(math.radians(.0))*f; rad=.0052*f*1.0
def real(dm,dc):
    for i in range(26):
        if i%2==0:
            b=(rx-rad,ry-rad,rx+rad,ry+rad); a=i*360/26; dm.arc(b,a,a+360/26,fill=255,width=7); dc.arc((b[0]-3,b[1]-3,b[2]+3,b[3]+3),a-1,a+360/26+1,fill=YE,width=13)
def lab(y,t,col):
    def g(dm,dc):
        F=ImageFont.truetype(P+'Bold.otf',50); dm.text((700,y),t,font=F,fill=255,anchor='lm'); dc.text((700,y),t,font=F,fill=col,anchor='lm',stroke_width=2,stroke_fill=col)
    return g
def both(*g): return lambda a,b:[q(a,b) for q in g]
B='Black'; N='Bold'
T=[(.25,2.35,[(330,[('¿Sabías que cuando',WH)],84,N),(440,[('ves salir el sol…',WH)],100,B)]),
(2.45,5.1,[(330,[('el sol todavía',WH)],100,B),(465,[('NO HA SALIDO?',YE)],122,B)]),
(5.5,9.1,[(330,[('En realidad sigue',WH)],84,N),(450,[('DEBAJO',YE),(' del',WH)],108,B),(560,[('horizonte',WH)],108,B)]),
(9.4,12.6,[(330,[('El aire ',WH),('DOBLA',YE)],100,B),(445,[('su luz…',WH)],100,B),(545,[('y te la trae antes',WH)],76,N)]),
(13.2,17.6,[(330,[('Esa luz salió del sol',WH)],82,N),(465,[('HACE 8',YE)],136,B),(600,[('MINUTOS',YE)],136,B)]),
(18.3,21.4,[(330,[('Así que si hoy todavía',WH)],78,N),(440,[('no ves nada claro…',WH)],94,B)]),
(21.7,25.3,[(330,[('la luz ya viene',WH)],104,B),(460,[('EN CAMINO',YE)],136,B)]),
(25.9,30.6,[(330,[('¿A quién le hace falta',WH)],80,N),(440,[('escuchar esto hoy?',YE)],98,B),(1500,[('Etiquétalo en los comentarios',WH)],62,N),(1590,[('Sígueme para el próximo dato',WH)],62,N)])]
G=[]
for i,(a,b,l) in enumerate(T): draw(f'tx{i}.png',l); G.append([f'tx{i}.png',a,b])
draw('txA.png',[],both(lab(835,'El sol que ves',WH))); G.append(['txA.png',5.9,12.5])
draw('txB.png',[],both(real,lab(ry,'El sol real',YE))); G.append(['txB.png',7.0,12.5])
json.dump(G,open('tx.json','w'))
VO=[(0,.35),(1,5.5),(2,9.4),(3,13.2),(4,18.3),(5,21.7),(6,25.9)]; json.dump([dict(i=i,t=t) for i,t in VO],open('guion.json','w'))
