"""Catheter paths inside the model's aortic root, in mm. Hand-set shapes, then checked against the real wall."""
import trimesh,numpy as np,json
from scipy.interpolate import splprep,splev
C=np.array([21,-122,1237.]);D='bp/assets/BodyParts3D_data/stl/FMA%s.stl'
ao=trimesh.load(D%'3736');ao.merge_vertices();pq=trimesh.proximity.ProximityQuery(ao)
raw=open('page/heart.js').read();head,js=raw.split('window.HEART=');H=json.loads(js.rstrip(';\n'));L={k:np.array(v)+C for k,v in H['l'].items()}
cz=lambda z:np.array([np.interp(z,[1262,1269,1280,1300],[9,8.5,6.6,4.5]),np.interp(z,[1262,1269,1280,1300],[-121.5,-123.5,-126.5,-126.2])])
OS={'L':np.array([23.6,-119.,1268.9]),'R':np.array([5.6,-134.3,1259.2])}
IN={'L':np.array([27.0,-119.8,1268.3]),'R':np.array([5.1,-136.6,1260.4])}
def frame(s):
    o=OS[s];e=o[:2]-cz(o[2]);return o,e/np.linalg.norm(e)
def wall(s,z,sgn):
    """distance from the axis to the wall, toward (+1) or away from (-1) the ostium"""
    o,e=frame(s);z=min(z,1301);c=np.r_[cz(z),z];h=ao.ray.intersects_location([c],[np.r_[sgn*e,0]])[0];return np.linalg.norm(h-c,axis=1).max()
def P(s,mode,v,dz,side=0):
    o,e=frame(s);z=o[2]+dz;c=cz(z);n=np.array([-e[1],e[0]])
    r=(-wall(s,z,-1)+v) if mode=='c' else (np.dot(o[:2]-c,e)-v if mode=='x' else v)
    return np.r_[c+e*r+n*side,z]
# c: mm from the opposite wall; x: mm short of the ostium; a: mm from the centre. then height above the ostium, sideways shift
import sys
BB=float(sys.argv[1]) if len(sys.argv)>1 else 12.2
SH={
'JL':('L',[('a',-7,46),('c',2.2,36),('c',1.1,29),('c',2.6,25),('a',-2,16),('x',12,7),('x',7.5,2.8),('x',3.5,.6)]),
'EBU':('L',[('a',-6,46),('c',2,34),('c',1.05,24),('c',1.05,15),('c',1.05,7),('c',2.4,0),('c',6.5,-4.5),('x',13,-5),('x',7,-3),('x',3,-.8)]),
'AL':('L',[('a',-5,46),('c',2.4,32),('c',1.4,20),('c',1.05,10),('c',1.6,2),('c',4.4,-4.4),('a',-1,-BB),('x',11,-BB+.6),('x',6.2,-4.4),('x',3,-1.1)]),
'JR':('R',[('a',-3,58),('a',-5.5,44),('a',-6.5,30),('a',-5.5,18),('a',-2,9),('x',9,3),('x',5,.9),('x',2.4,.1)]),
'AR':('R',[('a',-5,58),('c',2.6,42),('c',1.1,28),('c',1.05,18),('c',2.4,9),('a',-4.5,2.6),('x',9,-.6),('x',5,-1),('x',2.4,-.3)]),
'ALR':('R',[('a',-6,58),('c',2.2,40),('c',1.1,26),('c',1.1,14),('c',1.3,6),('c',3.1,1.2),('a',-3.5,-3.4),('x',9,-3.9),('x',5,-2.3),('x',2.4,-.6)]),
'3DRC':('R',[('a',-2,58),('a',-4,44,3),('a',-5,31,7),('a',-4,21,8),('a',-1.5,13,5),('x',9.5,6.5,1.5),('x',5.2,2.6),('x',2.4,.6)]),
'MP':('R',[('a',-4,58),('c',3,46),('c',2,36),('a',-8,26),('a',-3.6,16.5),('x',9.5,9.5),('x',5.4,4.6),('x',2.6,1.5)])}
def smooth(p,n):
    k=splprep(p.T,s=0,k=3)[0];q=np.array(splev(np.linspace(0,1,4*n),k)).T;s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];a=np.linspace(0,s[-1],n);return np.array([np.interp(a,s,q[:,i]) for i in range(3)]).T
out={}
for k,(s,pts) in SH.items():
    top=L['arch'][::-1][::7];top=top[top[:,2]>1310][:-1]
    top=top[np.linalg.norm(top-P(s,*pts[0]),axis=1)>9]
    e3=np.array([P(s,*q) for q in pts]);p=smooth(np.vstack([top,e3,OS[s],IN[s]]),150)
    low=p[:,2]<1301;d=np.full(len(p),9.);d[low]=pq.signed_distance(p[low])
    past=np.linalg.norm(p-OS[s],axis=1)<2.6;chk=low&~past&(np.arange(len(p))<145);bad=chk&(d<.85);t=(d<1.75)&low&~past;t[-16:]=False
    # turn sharpness
    v=np.diff(p,axis=0);st=np.linalg.norm(v,axis=1);an=np.degrees(np.arccos(np.clip((v[1:]*v[:-1]).sum(1)/st[1:]/st[:-1],-1,1)))/st.mean()
    # resting pose above the ostium: same length, pulled up and toward the middle
    pk=p.copy()
    for i,q in enumerate(p):
        w=np.clip((1325-q[2])/60,0,1);z=q[2]+17*w;c=np.r_[cz(min(z,1300)),z];pk[i]=np.r_[(q[:2]*(1-.45*w)+c[:2]*.45*w),z]
    print(k,'outside wall:',int(bad.sum()),'closest',round(d[chk].min(),2),'touch mm',round(t.sum()*st.mean()),'z',p[t][:,2].round()[[0,-1]] if t.any() else '','lowest',p[:,2].min().round(1),'gap there',d[np.argmin(p[:,2])].round(1),'tightest %.0f deg/mm'%an.max())
    out[k]={'s':s,'p':(p-C).round(2).tolist(),'q':(pk-C).round(2).tolist(),'t':''.join('1' if x else '0' for x in t)}
H['c']=out;H['o']={k:[(OS[k]-C).round(2).tolist(),((IN[k]-OS[k])/np.linalg.norm(IN[k]-OS[k])).round(3).tolist()] for k in OS}
import base64,fast_simplification as fs
m=trimesh.load(D%'3768');m.merge_vertices();v,f=fs.simplify(np.asarray(m.vertices,np.float32),np.asarray(m.faces),target_reduction=max(0.,1-3500/len(m.faces))) if len(m.faces)>3500 else (np.asarray(m.vertices,np.float32),np.asarray(m.faces));print('arch',len(m.faces),v.min(0).round(),v.max(0).round())
H['m']['arch']=[base64.b64encode(np.round((v-C)*100).astype('<i2').tobytes()).decode(),base64.b64encode(f.astype('<u2').tobytes()).decode()]
open('page/heart.js','w').write(head+'window.HEART='+json.dumps(H,separators=(',',':'))+';\n')
