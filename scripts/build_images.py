"""Sizes the site photography. Usage: python3 scripts/build_images.py FOLDER_WITH_ORIGINALS
Originals (01.png to 25.png) live in the owner's Google Drive. Names match src/data/photos.mjs. Drinks labels are shown at the owner's request."""
import sys, os
from PIL import Image
SRC=sys.argv[1]; OUT='public/img'; os.makedirs(OUT,exist_ok=True)
NAMES='hero hotel pub restaurant wholesale leisure finance count figures stockroom collection meeting fridge delivery bar minibar cafe conference coffee room-service breakfast terrace hotel-delivery canteen sorting'.split()
def save(name,im,ws):
    for w in ws:
        h=round(im.height*w/im.width); im.resize((w,h),Image.LANCZOS).save(f'{OUT}/{name}-{w}.webp',quality=80 if w<900 else 76,method=6)
for n,name in enumerate(NAMES,1):
    im=Image.open(f'{SRC}/{n:02d}.png').convert('RGB'); save(name,im,(640,1000,im.width))
    if name=='hero': save('hero-tall',im.crop((700,0,1672,941)),(640,972))
