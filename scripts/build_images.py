"""Crops and sizes the site photography. Usage: python3 scripts/build_images.py FOLDER_WITH_ORIGINALS
Originals (01.png to 12.png) live in the owner's Google Drive. Drinks labels are left visible at the owner's request (30 December 2026)."""
import sys, os
from PIL import Image
SRC=sys.argv[1]; OUT='public/img'; os.makedirs(OUT,exist_ok=True)
CROPS={ # name: (file, box, widths)
 'hero':('01',(0,0,1672,941),(960,1672)), 'hero-tall':('01',(960,30,1672,915),(712,)),
 'hotel':('02',(330,0,1536,1024),(640,1206)), 'hotel-wide':('02',(0,60,1536,960),(800,1536)),
 'pub':('03',(0,0,1536,1024),(640,1000,1536)), 'pub-tall':('03',(430,0,1250,1024),(640,820)),
 'restaurant':('04',(0,0,1536,1024),(640,1000,1536)),
 'wholesale':('05',(0,0,1536,1024),(640,1000,1536)),
 'leisure':('06',(0,0,1536,1024),(640,1000,1536)),
 'finance':('07',(330,0,1536,1024),(640,1206)),
 'counting':('08',(0,0,1536,1024),(640,1000,1536)), 'coins':('08',(100,130,1100,1000),(560,1000)),
 'desk':('09',(0,0,1536,1024),(640,1000,1536)),
 'stockroom':('10',(200,0,1536,1024),(640,1336)),
 'crate':('11',(0,0,1536,1024),(640,1000,1536)),
 'meeting':('12',(0,0,1536,1024),(640,1000,1536)), 'meeting-tall':('12',(370,60,1440,1000),(640,1070)),
}
for name,(f,box,ws) in CROPS.items():
    im=Image.open(f'{SRC}/{f}.png').convert('RGB')
    im=im.crop(box)
    for w in ws:
        h=round(im.height*w/im.width); im.resize((w,h),Image.LANCZOS).save(f'{OUT}/{name}-{w}.webp',quality=80 if w<900 else 76,method=6)
