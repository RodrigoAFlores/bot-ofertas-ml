from PIL import Image
import reel,textos
WH,YE=textos.WH,textos.YE
textos.draw('txP.png',[(420,[('El sol que ves',WH)],112,'Black'),(560,[('NO ES REAL'if 0 else 'AÚN NO SALE',YE)],140,'Black')])
a=Image.fromarray(reel.frame(0,100,6)).convert('RGBA'); a.alpha_composite(Image.open('txP.png')); a.convert('RGB').save('portada.jpg',quality=94)
