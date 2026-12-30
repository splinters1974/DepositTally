"""Crops and sizes the site photography. Usage: python3 scripts/build_images.py FOLDER_WITH_ORIGINALS
Originals (01.png to 12.png) live in the owner's Google Drive. Crops keep other companies' logos out of view."""
import sys, os
from PIL import Image, ImageFilter, ImageDraw
SRC=sys.argv[1]; OUT='public/img'; os.makedirs(OUT,exist_ok=True)
CROPS={ # name: (file, box, widths)
 'hero':('01',(0,0,1488,941),(960,1488)), 'hero-tall':('01',(850,30,1488,850),(638,)),
 'hotel':('02',(330,0,1536,1024),(640,1206)), 'hotel-wide':('02',(0,60,1536,960),(800,1536)),
 'pub':('03',(0,0,1536,1024),(640,1000,1536)), 'pub-tall':('03',(430,0,1250,1024),(640,820)),
 'restaurant':('04',(0,0,1536,1024),(640,1000,1536)),
 'wholesale':('05',(672,110,1392,930),(480,720)),
 'leisure':('06',(405,0,1536,704),(640,1131)),
 'finance':('07',(200,0,1160,1000),(560,960)),
 'counting':('08',(0,0,1536,1024),(640,1000,1536)), 'coins':('08',(100,130,1100,1000),(560,1000)),
 'desk':('09',(0,150,1200,1000),(640,1200)),
 'stockroom':('10',(60,0,1100,1024),(560,1040)),
 'crate':('11',(0,0,1536,1024),(640,1000,1536)),
 'meeting':('12',(0,0,1536,1024),(640,1000,1536)), 'meeting-tall':('12',(370,60,1440,1000),(640,1070)),
}
def soften(im,boxes,r):
    m=Image.new('L',im.size,0); d=ImageDraw.Draw(m)
    for b in boxes: d.rectangle(b,fill=255)
    return Image.composite(im.filter(ImageFilter.GaussianBlur(r)),im,m.filter(ImageFilter.GaussianBlur(5)))
for name,(f,box,ws) in CROPS.items():
    im=Image.open(f'{SRC}/{f}.png').convert('RGB')
    if f=='05': im=soften(im,[(834,188,914,415),(660,40,674,130)],9)
    im=im.crop(box)
    for w in ws:
        h=round(im.height*w/im.width); im.resize((w,h),Image.LANCZOS).save(f'{OUT}/{name}-{w}.webp',quality=80 if w<900 else 76,method=6)
