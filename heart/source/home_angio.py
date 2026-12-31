"""Packs the frames from home_angio.js into angio/frames.json and angio/still.webp. Usage: python3 home_angio.py FRAMES_FOLDER"""
import base64, io, json, os, sys
from PIL import Image
d=sys.argv[1];K=json.load(open(d+'/k.json'));n=len([f for f in os.listdir(d) if f.endswith('.png')])
s=next(k[0] for k in K if k[1]=='LAO cranial');held={k[0] for k in K}   # the tour starts on LAO cranial
def pack(i,w,q):
    m=Image.open(f'{d}/{i:03d}.png').convert('L');b=io.BytesIO();m.resize((w,round(w*m.height/m.width)),Image.LANCZOS).convert('RGB').save(b,'webp',quality=q,method=6);return b.getvalue()
os.makedirs('angio',exist_ok=True)
F=[pack((s+j)%n,*((760,72) if (s+j)%n in held else (600,45))) for j in range(n)]
V=sorted([[(k[0]-s)%n]+k[1:] for k in K])
json.dump({'v':V,'f':[base64.b64encode(x).decode() for x in F]},open('angio/frames.json','w'),separators=(',',':'))
open('angio/still.webp','wb').write(pack(s,760,80))
