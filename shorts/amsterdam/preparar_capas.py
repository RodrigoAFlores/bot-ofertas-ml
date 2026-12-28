"""Ajusta color de los renders 3D y los deja en capas/. Uso: python preparar_capas.py <carpeta_renders> <carpeta_imagenes_aprobadas>"""
import sys, json, glob, os
from PIL import Image, ImageEnhance
from concurrent.futures import ThreadPoolExecutor
D, A = sys.argv[1:3]; os.makedirs("capas", exist_ok=True)
def tono(im, noche):
    a = im.getchannel("A") if im.mode == "RGBA" else None; co, sa, br = (1.05, 1.15, 1.0) if noche else (1.1, 1.27, 1.06)
    k = im.convert("RGB").point([max(0, min(255, round((i * br - 128) * co + 128))) for i in range(256)] * 3); k = ImageEnhance.Color(k).enhance(sa)
    if a: k.putalpha(a)
    return k
def uno(x):
    f, n = x; im = Image.open(f); alfa = n in ("casa2", "viga", "caja", "armario"); im = tono(im.convert("RGBA" if alfa else "RGB"), n == "noche")
    im.save(f"capas/{n}.webp", quality=93, method=4) if alfa else im.save(f"capas/{n}.jpg", quality=88 if "_s0" in n or "_s1" in n else 94)
L = [(f, os.path.basename(f)[:-4]) for f in glob.glob(D + "/*.png") if not f.endswith("/h.png")] + [(f"{A}/calle_1080.png", "calle1"), (f"{A}/torcidas_1080.png", "torcidas1"), (f"{A}/noche_1080.png", "noche")]
list(ThreadPoolExecutor(4).map(uno, L)); json.dump({os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(D + "/*.json")}, open("capas/datos.json", "w")); print(len(L), "capas")
