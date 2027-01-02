"""Uso: preparar_capas.py <carpeta de renders>"""
import sys
from PIL import Image, ImageEnhance
for n in "vaso1 vaso2 vaso3 vaso4 pelota".split(): i = Image.open(f"{sys.argv[1]}/{n}.png").convert("RGBA"); a = i.getchannel("A"); k = ImageEnhance.Brightness(ImageEnhance.Color(i.convert("RGB")).enhance(1.2)).enhance(1.1); k.putalpha(a); k.save(f"capas/{n}.webp", quality=94)
# lo que queda detrás de la mesa se difumina (luces suaves)
import numpy as np
from PIL import ImageFilter
cam, mira = np.array([0, -6.6, 4.7]), np.array([0, .25, .55]); f = (mira - cam) / np.linalg.norm(mira - cam); u = np.array([0, -f[2], f[1]]); a = np.linspace(0, np.pi, 721); d = np.stack([3.22 * np.cos(a), 3.22 * np.sin(a), 0 * a + .135], 1) - cam; p = d @ f
x, y = 540 + 1850 * d[:, 0] / p, 960 - 1850 * (d @ u) / p; o = np.argsort(x); borde = np.interp(np.arange(1080), x[o], y[o]); m = np.clip((borde[None] - 7 - np.arange(1920)[:, None]) / 8, 0, 1)[..., None]
for n in "1234":
    i = ImageEnhance.Brightness(ImageEnhance.Color(Image.open(f"{sys.argv[1]}/fondo{n}.png").convert("RGB")).enhance(1.15)).enhance(1.1); b = np.asarray(i.filter(ImageFilter.GaussianBlur(38)), float) * 1.25; Image.fromarray(np.clip(np.asarray(i, float) * (1 - m) + b * m, 0, 255).astype("uint8")).save(f"capas/fondo{n}.jpg", quality=93)
