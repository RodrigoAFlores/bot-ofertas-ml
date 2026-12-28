"""Ajusta color de las capas 3D y las deja en capas/ (webp con transparencia). Uso: python preparar_capas.py <carpeta_png>"""
import sys, json, glob, os
from PIL import Image, ImageEnhance, ImageFilter
D = sys.argv[1]; os.makedirs("capas", exist_ok=True)
def sin_motas(im):  # borra puntitos sueltos que flotan sobre los techos
    import numpy as np; from scipy import ndimage as nd
    a = np.array(im); l, n = nd.label(a[..., 3] > 0, np.ones((3, 3))); t = np.bincount(l.ravel()); a[..., 3][(t < 900)[l]] = 0; return Image.fromarray(a)
def tono(im, n): 
    a = im.getchannel("A") if im.mode == "RGBA" else None; k = im.convert("RGB"); co, sa, br = (1.05, 1.1, 1.0) if n.startswith("noche") else (1.1, 1.22, 1.07)
    # contraste con pivote fijo, para que todas las capas calcen entre sí
    k = k.point([max(0, min(255, round((i * br - 128) * co + 128))) for i in range(256)] * 3); k = ImageEnhance.Color(k).enhance(sa)
    if a: k.putalpha(a)
    return k
for f in glob.glob(D + "/*.png"):
    n = os.path.basename(f)[:-4]; im = Image.open(f); fondo = n.endswith(("cielo", "todo")); im = tono(im.convert("RGB" if fondo else "RGBA"), n)
    if n.endswith("_casas"): im = sin_motas(im)
    im.save(f"capas/{n}.jpg", quality=94) if fondo else im.save(f"capas/{n}.webp", quality=93, method=4)
Image.open("plano.jpg").save("capas/plano.jpg", quality=93)
b = Image.open("capas/frente_cielo.jpg").convert("RGBA")
for n in ("frente_medio", "frente_casas"): b.alpha_composite(Image.open(f"capas/{n}.webp").convert("RGBA").resize(b.size))
b = b.convert("RGB").crop((108, 192, 1188, 2112)) if b.width == 1296 else b.convert("RGB"); b = ImageEnhance.Brightness(b.resize((1080, 1920)).filter(ImageFilter.GaussianBlur(16))).enhance(.5); b.save("capas/fondo.jpg", quality=90)
J = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(D + "/*.json")}; J["noche_cruz"] = J["frente"]["cruz"]; json.dump(J, open("capas/datos.json", "w"))
