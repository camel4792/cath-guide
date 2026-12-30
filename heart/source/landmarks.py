"""Adds the diaphragm to heart.js, with a skirt hung from its edge so the belly below it can be shaded for the fluoro look. Run after cath.py."""
import trimesh,numpy as np,json,base64,fast_simplification as fs
C=np.array([21,-122,1237.]);m=trimesh.load('bp/assets/BodyParts3D_data/stl/FMA13295.stl');m.merge_vertices()
m=max(m.split(only_watertight=False),key=lambda x:len(x.faces));print(len(m.faces),m.bounds.round(),'watertight',m.is_watertight)
v,f=fs.simplify(np.asarray(m.vertices,np.float32),np.asarray(m.faces),target_reduction=1-6000/len(m.faces))
# body below the dome: the mesh's footprint swept straight down
lo=C[2]-190;v=np.asarray(v);v[:,2]=np.maximum(v[:,2],lo)
top=np.array(v);up=v[:,2]>lo+1
skv=np.r_[v,np.c_[v[:,:2],np.full(len(v),lo)]];n=len(v)
# walls under every outline edge of the footprint seen from above are enough; hang one under each edge of a coarse copy
cv,cf=fs.simplify(np.asarray(m.vertices,np.float32),np.asarray(m.faces),target_reduction=1-1400/len(m.faces));cv=np.asarray(cv);cv[:,2]=np.maximum(cv[:,2],lo);k=len(cv)
e=trimesh.Trimesh(cv,cf,process=False).edges_unique
sv=np.r_[cv,np.c_[cv[:,:2],np.full(k,lo)]];sf=np.r_[np.c_[e[:,0],e[:,1],e[:,0]+k],np.c_[e[:,1],e[:,1]+k,e[:,0]+k]]
raw=open('page/heart.js').read();head,js=raw.split('window.HEART=');H=json.loads(js.rstrip(';\n'))
def pk(v,f):
    a=np.round((v-C)*100);assert np.abs(a).max()<32767 and len(v)<65536
    return[base64.b64encode(a.astype('<i2').tobytes()).decode(),base64.b64encode(np.asarray(f).astype('<u2').tobytes()).decode()]
H['m']['dia']=pk(v,f);H['m']['belly']=pk(sv,sf);r=v[v[:,0]<C[0]-20];H['l']['dome']=[(r[np.argmax(r[:,2])]-C).round(1).tolist()]
print('right dome top',H['l']['dome'],'left',(v[v[:,0]>C[0]+20][np.argmax(v[v[:,0]>C[0]+20][:,2])]-C).round(),len(f),len(sf))
open('page/heart.js','w').write(head+'window.HEART='+json.dumps(H,separators=(',',':'))+';\n')
