"""One-off: traces the owner's logo (brand/logo/source.png) into brand/logo/lettering.json."""
from PIL import Image
import numpy as np, cv2, potrace, json
im=Image.open('brand/logo/source.png').convert('RGBA'); bg=Image.new('RGBA',im.size,'white'); bg.alpha_composite(im); a=np.array(bg.convert('RGB')).astype(float)
X0,Y0=132,182; S=4
teal=np.array([3,120,116.]);navy=np.array([19,38,63.])
def cover(c):   # ink coverage 0..1 along white->colour
    d=c-255; return np.clip(((a-255)@d)/(d@d),0,1)
cn,ct=cover(navy),cover(teal)
dt=np.linalg.norm(a-(255+(teal-255)*ct[...,None]),axis=2); dn=np.linalg.norm(a-(255+(navy-255)*cn[...,None]),axis=2)
xs=np.arange(a.shape[1]); out={}
for nm,cov,own in (('deposit',cn,dn<=dt),('tally',ct,dt<dn)):
    c=np.where(own,cov,0); c[:,:520]=0
    # t and T touch at x~1494: split by column
    if nm=='deposit': c[:,1497:]=0
    else: c[:,:1494]=0
    b=cv2.resize(c.astype('float32'),None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC); b=cv2.GaussianBlur(b,(0,0),3)
    p=potrace.Bitmap(~(b>.5)).trace(turdsize=400,alphamax=1.0,opttolerance=.8)
    f=lambda q:f'{q.x/S-X0:.1f} {q.y/S-Y0:.1f}'
    d=''
    for cu in p:
        d+='M'+f(cu.start_point)
        for s in cu.segments: d+=('L'+f(s.c)+'L'+f(s.end_point)) if s.is_corner else ('C'+f(s.c1)+' '+f(s.c2)+' '+f(s.end_point))
        d+='Z'
    out[nm]=d; print(nm,len(d),len(p))
json.dump(out,open('brand/logo/lettering.json','w'))
