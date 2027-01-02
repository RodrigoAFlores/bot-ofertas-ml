"""Ajusta el color de los renders y los deja en capas/. Uso: preparar_capas.py <carpeta>"""
import sys, glob, os
from PIL import Image, ImageEnhance
os.makedirs("capas", exist_ok=True)
for f in sorted(glob.glob(sys.argv[1] + "/*.png")):
    n = os.path.basename(f)[:-4]; co, sa, br = (1.06, 1.05, 1.0) if n[:5] in ("tunel", "corne") else (1.06, 1.14, 1.13)
    k = Image.open(f).convert("RGB").point([max(0, min(255, round((i * br - 110) * co + 110))) for i in range(256)] * 3); ImageEnhance.Color(k).enhance(sa).save(f"capas/{n}.jpg", quality=94)
open('capas/datos.json', 'w').write('{}')
