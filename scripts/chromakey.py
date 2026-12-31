import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

SRC, DST = "art/raw", "public/art"

def key_image(name):
    im = Image.open(os.path.join(SRC, name + ".png")).convert("RGBA")
    a = np.asarray(im).astype(np.int16)
    r, g, b = a[...,0], a[...,1], a[...,2]
    metric = g - np.maximum(r, b)
    alpha = np.clip((70 - metric) / 45.0, 0.0, 1.0)
    bg = metric > 70
    lbl, n = ndimage.label(bg)
    border = set(lbl[0,:]) | set(lbl[-1,:]) | set(lbl[:,0]) | set(lbl[:,-1])
    background = np.isin(lbl, [l for l in border if l != 0])
    alpha = np.where(background, 0.0, alpha)
    alpha = ndimage.grey_erosion(alpha, size=(2,2))
    out = a.copy()
    spill = alpha < 1.0
    avg = ((r + b) // 2)
    out[...,1] = np.where(spill & (g > avg), avg, g)
    out[...,3] = (alpha * 255).astype(np.int16)
    out = np.clip(out, 0, 255).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")
    img = img.crop(img.getbbox())
    w, h = img.size
    s = 760 / max(w, h)
    if s < 1:
        img = img.resize((max(1,int(w*s)), max(1,int(h*s))), Image.LANCZOS)
    img.save(os.path.join(DST, name + ".webp"), "WEBP", quality=92, method=6)
    print(name, img.size, os.path.getsize(os.path.join(DST, name + ".webp"))//1024, "KB")

for f in sorted(os.listdir(SRC)):
    if f.endswith(".png"):
        key_image(f[:-4])
