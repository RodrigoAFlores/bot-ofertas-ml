import json
from PIL import Image,ImageDraw,ImageFont,ImageFilter
# i=audio, t=entrada voz, fin=salida del texto
G=[(0,2.2,6.8,"Hay noches en que sientes que vas tarde."),(1,8.0,11.6,"Que todos ya llegaron…"),(2,12.2,16.4,"menos tú."),
(3,22.0,25.4,"Pero mira el mar."),(4,26.6,30.0,"Nunca se apura."),(5,31.4,36.6,"Y aun así, siempre llega a la orilla."),
(6,40.2,46.6,"Justo antes de amanecer,\nel cielo todavía parece noche."),(7,48.4,54.0,"Pero la luz ya viene en camino."),
(8,58.4,63.0,"Nadie le grita al sol que se apure."),(9,65.0,71.0,"Y nunca, ni una sola vez, ha faltado."),
(10,76.4,79.8,"Así que respira."),(11,81.2,85.0,"No vas tarde."),(12,86.2,91.6,"Estás amaneciendo.")]
json.dump([dict(i=i,t=t,fin=f,txt=s) for i,t,f,s in G],open('guion.json','w'),ensure_ascii=False,indent=1)
P='/usr/share/fonts/opentype/inter/InterDisplay-'
for i,t,f,s in G:
    big=i>=11; F=ImageFont.truetype(P+('Medium' if big else 'Regular')+'.otf',92 if big else 62); y=850
    m=Image.new('L',(1920,1080)); ImageDraw.Draw(m).multiline_text((960,y),s,font=F,fill=255,anchor='mm',align='center',spacing=18)
    g=m.filter(ImageFilter.GaussianBlur(26)).point(lambda v:min(175,int(v*2.3))); s2=m.filter(ImageFilter.GaussianBlur(4)).point(lambda v:min(150,int(v*1.1)))
    from PIL import ImageChops
    im=Image.new('RGBA',(1920,1080),(6,8,16,0)); im.putalpha(ImageChops.lighter(g,s2)); im.alpha_composite(Image.merge('RGBA',[Image.new('L',m.size,c) for c in(255,250,240)]+[m])); im.save(f'tx/{i:02d}.png')
a=Image.open('n1.png').convert('RGBA'); a.alpha_composite(Image.open('tx/06.png')); b=Image.open('n4.png').convert('RGBA'); b.alpha_composite(Image.open('tx/11.png'))
o=Image.new('RGB',(1280,1440)); o.paste(a.convert('RGB').resize((1280,720)),(0,0)); o.paste(b.convert('RGB').resize((1280,720)),(0,720)); o.save('tx/h.png')
