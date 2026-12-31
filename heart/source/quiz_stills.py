import json,random
from PIL import Image,ImageDraw,ImageFilter,ImageOps
import numpy as np
D='/home/claude/work/st/';A=json.load(open(D+'a.json'));W=[];P={}
import math
for n,k in A.items():
    if n=='box':continue
    im=Image.open(D+n+'.png').convert('L');w,h=im.size;s=min(w,h);x0=(w-s)//2;y0=max(0,min(h-s,20))
    im=im.crop((x0,y0,x0+s,y0+s)).resize((520,520),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.7))
    a=np.asarray(im).astype(float);yy,xx=np.mgrid[0:520,0:520];r=np.hypot(xx-260,yy-260)/368
    rng=np.random.default_rng(sum(map(ord,n)));g=rng.normal(0,1,(520,520));g=np.asarray(Image.fromarray((g*30+128).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6))).astype(float)-128
    a=(a-150)*1.12+138+g*.33-26*r**3
    out=Image.fromarray(a.clip(0,255).astype('uint8'));out.save('/home/claude/rhc-calculator/quiz/'+n+'.webp',quality=62,method=6)
    P[n]={v:[round((x-x0)/s*100,1),round((y-y0)/s*100,1)] for v,(x,y) in k.items()}
    c=out.convert('RGB');d=ImageDraw.Draw(c);d.text((8,8),n,fill='#c00',font_size=26)
    for v,(x,y) in P[n].items():
        d.ellipse([x*5.2-4,y*5.2-4,x*5.2+4,y*5.2+4],outline='red',width=2);d.text((x*5.2+6,y*5.2-8),v,fill='red',font_size=17)
    W.append(c)
S=Image.new('RGB',(5*400,4*400))
for i,c in enumerate(W):S.paste(c.resize((400,400)),(i%5*400,i//5*400))
S.save(D+'sheet.png');json.dump(P,open(D+'p.json','w'))
