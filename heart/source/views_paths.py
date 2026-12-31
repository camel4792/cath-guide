"""Simplifies the traces from views_paths.js into short SVG paths (VP in index.html). Usage: python3 views_paths.py FOLDER"""
import json,sys,io,base64,numpy as np
from PIL import Image,ImageFilter
O=json.load(open(sys.argv[1]+'/views.json'))
def rdp(P,e):
    P=np.array(P,float)
    if len(P)<3:return P
    a,b=P[0],P[-1];d=b-a;n=np.hypot(*d) or 1e-9
    h=np.abs(d[0]*(P[:,1]-a[1])-d[1]*(P[:,0]-a[0]))/n if n>1e-6 else np.hypot(*(P-a).T);i=int(h.argmax())
    return np.vstack([rdp(P[:i+1],e)[:-1],rdp(P[i:],e)]) if h[i]>e else np.array([a,b])
def smooth(P,k=3):
    P=np.array(P,float)
    for _ in range(k):P[1:-1]=.5*P[1:-1]+.25*(P[:-2]+P[2:])
    return P
def outline(m):
    im=Image.open(io.BytesIO(base64.b64decode(m.split(',')[1]))).split()[3].filter(ImageFilter.GaussianBlur(5));A=np.array(im)>127
    # outer edge, sampled by angle steps along the boundary (marching around the largest region)
    H,W=A.shape;s=np.argwhere(A)[0];p=(int(s[0]),int(s[1]));d=0;D=[(0,1),(1,1),(1,0),(1,-1),(0,-1),(-1,-1),(-1,0),(-1,1)];C=[];st=p
    while True:
        for k in range(8):
            q=(d+6+k)%8;y,x=p[0]+D[q][0],p[1]+D[q][1]
            if 0<=y<H and 0<=x<W and A[y,x]:p=(y,x);d=q;break
        C.append((p[1]-200,p[0]-200))
        if p==st or len(C)>9000:break
    C=np.array(C[::7],float)
    for _ in range(4):C=.5*C+.25*(np.roll(C,1,0)+np.roll(C,-1,0))
    return C
R={}
for n,v in O.items():
    o={k:np.array(p,float) for k,p in v['o'].items()}
    # start each branch on its parent, so there are no gaps where they join
    for k in o:
        par='LM' if k in('LAD','LCx') else 'LAD' if k[0] in 'DS' else 'LCx' if k[:2]=='OM' else 'RCA' if k!='LM' and k!='RCA' else None
        if par:
            q=o[par];c=q[-1] if par=='LM' or k in('PDA','PL') else q[np.hypot(*(q-o[k][0]).T).argmin()];o[k]=np.vstack([c,o[k][1:] if len(o[k])>6 else o[k]])
    r={}
    for k,p in o.items():
        d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];m=max(5,int(d[-1]/7));u=np.linspace(0,d[-1],m)
        r[k]=[[round(float(x)),round(float(y))] for x,y in rdp(smooth(np.c_[np.interp(u,d,p[:,0]),np.interp(u,d,p[:,1])],6),.45)]
    r['H']=[[round(float(x)),round(float(y))] for x,y in rdp(np.vstack([outline(v['m'])]),1.6)]
    R[n]=' '.join(k+':'+','.join(f'{x} {y}' for x,y in p) for k,p in r.items())
print(json.dumps(R))
