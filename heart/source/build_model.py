import trimesh,numpy as np,json,base64,fast_simplification as fs
from seg import tree,paths,D
from scipy.spatial import cKDTree
C=np.array([21,-122,1237.])
def load(i):
    m=trimesh.load(D%i);m.merge_vertices();return m
def trace(m,st):
    c,par,lev,l,sm=tree(m,np.array(st,float));ch,L=paths(c,par,lev);r=[k for k in range(len(c)) if par[k]<0 and lev[k]==0][0]
    return dict(c=c,ch=ch,L=L,r=r,l=l,kd=cKDTree(sm.vertices))
def trunk(t,k=None):
    k=t['r'] if k is None else k;o=[k]
    while t['ch'][k]:k=max(t['ch'][k],key=lambda j:t['L'][j]);o.append(k)
    return o
def below(t,k):
    s=[k];o=[]
    while s:
        x=s.pop();o.append(x);s+=t['ch'][x]
    return o
def arc(p):return np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
seg={};line={}
def addseg(n,m,mask):
    f=m.faces[mask]
    if len(f):
        u,i=np.unique(f,return_inverse=True);seg.setdefault(n,[]).append((np.asarray(m.vertices)[u],i.reshape(-1,3)))
def split(m,t,lab):
    vl=lab[t['l'][t['kd'].query(m.vertices)[1]]];f=vl[m.faces]
    fl=np.where(f[:,1]==f[:,2],f[:,1],f[:,0])
    for n in set(fl):addseg(n,m,fl==n)
def branches(t):
    tr=trunk(t);p=t['c'][tr];s=arc(p);o=[]
    for a,k in zip(s,tr):
        for j in t['ch'][k]:
            if j not in tr and t['L'][j]>7:o.append((a,j))
    return tr,p,s,o
# LAD
m=load('3862nsn');t=trace(m,(34,-123,1267));tr,p,s,br=branches(t);lab=np.full(len(t['c']),'LAD',object);line['LAD']=p
apexN=None
# at 60 mm the thicker, shorter-reaching limb stays in the septal groove: that is the LAD, the other limb is D2
j2=[j for a,j in br if 59<a<61][0];ks=[k for k in tr if j2 in t['ch'][k]][0];d2=tr[tr.index(ks)+1]
d1=[j for a,j in br if 37<a<40][0]
for n,j in(('D1',d1),('D2',d2)):lab[below(t,j)]=n;line[n]=t['c'][trunk(t,j)]
line['LAD']=np.r_[p[:tr.index(ks)+1],t['c'][trunk(t,j2)]]
split(m,t,lab)
m=load('4685');t=trace(m,(24,-119,1269));split(m,t,np.full(len(t['c']),'LM',object));line['LM']=t['c'][trunk(t)]
# Cx
m=load('3895');t=trace(m,(35,-121,1265));tr,p,s,br=branches(t);lab=np.full(len(t['c']),'LCx',object)
b=[(a,j) for a,j in br if 69<a<74][0];cut=np.searchsorted(s,b[0]+.5)
lab[below(t,b[1])]='OM1';line['OM1']=t['c'][trunk(t,b[1])]
lab[below(t,tr[cut])]='OM2';line['OM2']=p[cut:];line['LCx']=p[:cut];split(m,t,lab)
# RCA
m=load('3802');t=trace(m,(6,-133,1259));tr,p,s,br=branches(t);k=np.argmin(np.linalg.norm(p-[1,-121,1200],axis=1));print('RCA cut at',s[k].round(),p[k].round(),'of',s[-1].round())
lab=np.full(len(t['c']),'RCA',object);amo=np.argmin(np.linalg.norm(p-[-20,-150,1219],axis=1));kr=np.searchsorted(s,s[amo]+14);print('AM origin at',s[amo].round(),'short RCA ends',p[kr].round());lab[below(t,tr[kr])]='RCAd';lab[below(t,tr[min(k+2,len(tr)-1)])]='CRX';line['RCA']=p[:k+1];rl=p[k:];s_r,p_r=s,p;split(m,t,lab)
m=load('3818');rk=cKDTree(p)
for pc in m.split(only_watertight=False):
    st=pc.vertices[np.argmin(rk.query(pc.vertices)[0])];n='Conus' if st[2]>1260 else 'AM' if st[2]<1222 else 'RV'
    t=trace(pc,st);q=t['c'][trunk(t)];print(n,st.round())
    split(pc,t,np.full(len(t['c']),n,object))
    if n!='RV' or 'RV' not in line or st[2]<1240:line[n]=q
m=load('3840nsn');t=trace(m,(1,-121,1200));split(m,t,np.full(len(t['c']),'PDA',object));line['PDA']=t['c'][trunk(t)]
m=load('76994');t=trace(m,(29,-97,1198));split(m,t,np.full(len(t['c']),'PL',object));line['PL']=np.r_[rl,t['c'][trunk(t)]]
for i,k in(('71670','S'),('71669','SP')):m=load(i);addseg(k,m,np.ones(len(m.faces),bool));line.setdefault(k,np.asarray(max(m.split(only_watertight=False),key=lambda x:len(x.faces)).vertices)[::9])
# rings
def ring(P,order,lam):
    c=P.mean(0);n=np.linalg.svd(P-c)[2][2]
    e=np.cross(n,[0,0,1.]);e/=np.linalg.norm(e);g=np.cross(n,e)
    lo=((P-c)@np.c_[e,g]);cc=(lo.max(0)+lo.min(0))/2;c=c+cc[0]*e+cc[1]*g;q=P-c;x,y,h=q@e,q@g,q@n;th=np.arctan2(y,x)
    F=lambda a:np.c_[[np.ones_like(a)]+[f(k*a) for k in range(1,order+1) for f in(np.cos,np.sin)]].T
    B=F(th);R=np.diag([0]+[lam*k**2 for k in range(1,order+1) for _ in(0,1)]);S=lambda z:np.linalg.solve(B.T@B+R,B.T@z)
    a=np.linspace(0,2*np.pi,72,endpoint=False);G=F(a);r,hh=G@S(np.hypot(x,y)),G@S(h)
    return c+np.outer(r*np.cos(a),e)+np.outer(r*np.sin(a),g)+np.outer(hh,n),n
def res(p,d=2.):
    s=arc(p);a=np.linspace(0,s[-1],max(2,int(s[-1]/d)));return np.array([np.interp(a,s,p[:,i]) for i in range(3)]).T
av,na=ring(np.r_[res(line['RCA'])[8:],res(line['LCx'])],3,.6);iv,ni=ring(np.r_[res(line['LAD']),res(line['PDA'])],4,.4)
def ang(n):
    n=n if n[1]<0 else -n
    return round(np.degrees(np.arctan2(n[0],-n[1]))),round(np.degrees(np.arcsin(n[2])))
print('AV en face (LAO,cranial)',ang(na),'IV en face',ang(ni),'between',round(np.degrees(np.arccos(abs(na@ni)))))
for v in[(-30,0),(45,0),(0,0),(-30,-25),(45,-30),(0,38),(38,28)]:
    a,c=np.radians(v);d=np.array([np.sin(a)*np.cos(c),-np.cos(a)*np.cos(c),np.sin(c)]);print(v,'openness AV %.2f IV %.2f'%(abs(d@na),abs(d@ni)))
line['ringAV'],line['ringIV']=av,iv
# aorta centre for the catheter
for n,i,st in[('arch','3768',(10,-120,1303)),('desc','3784',(25,-60,1310))]:
    t=trace(load(i),st);line[n]=t['c'][trunk(t)];print(n,line[n][[0,len(line[n])//2,-1]].round())
print('ostia',line['LM'][0].round(),line['RCA'][0].round())
from scipy.ndimage import gaussian_filter1d as gf
for n in('arch','desc'):line[n]=gf(res(line[n],1.),14,axis=0,mode='nearest')
# left dominant: circumflex carried on around the back groove to the crux, and a right coronary that tapers off early
wm=load('7274');wm=max(wm.split(only_watertight=False),key=lambda x:len(x.faces));wv,wn=np.asarray(wm.vertices),np.asarray(wm.vertex_normals);wk=cKDTree(wv)
def tube(P,ra,rb,n=10):
    P=gf(res(P,1.),2,axis=0,mode='nearest');T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];u=np.cross(T[0],[.3,.5,.8]);V=[]
    for i,(c,d) in enumerate(zip(P,T)):
        u=u-d*(u@d);u/=np.linalg.norm(u);w=np.cross(d,u);q=ra+(rb-ra)*i/(len(P)-1);a=np.arange(n)*2*np.pi/n
        V.append(c+q*(np.outer(np.cos(a),u)+np.outer(np.sin(a),w)))
    F=[[i*n+j,i*n+(j+1)%n,(i+1)*n+j] for i in range(len(P)-1) for j in range(n)]+[[i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(len(P)-1) for j in range(n)]
    m=len(P)*n;V=np.r_[np.concatenate(V),P[-1:]+T[-1:]*rb*.7];F+=[[m-n+j,m-n+(j+1)%n,m] for j in range(n)]
    return V,np.array(F),P
def snap(P,off):
    c=P.mean(0)
    for _ in range(3):
        d,i=wk.query(P);cen=np.array([28,-122,1232.]);o=wv[i];nn=o-cen;nn/=np.linalg.norm(nn,axis=1)[:,None];P=gf(o+nn*off,2,axis=0,mode='nearest')
    return P
A0,B0=line['LCx'][-1],rl[-1];cst=load('4706');tc=trace(cst,(43,-81,1227));csl=res(tc['c'][trunk(tc)]);print('sinus',csl[[0,len(csl)//2,-1]].round(),'gap',A0.round(),B0.round())
mid=np.array([np.linspace(A0[i],B0[i],24) for i in range(3)]).T;bow=np.sin(np.linspace(0,np.pi,24))[:,None];out=mid-np.array([28,-122,1232.]);mid=mid+bow*8*out/np.linalg.norm(out,axis=1)[:,None]
mid=snap(mid,1.0);mid[0]=A0;mid[-1]=B0
v,f,P=tube(np.r_[line['LCx'][-3:],mid[1:-1],rl[::-1]],1.75,1.25);seg['LCxd']=[(v,f)];line['LCxd']=P;print('left extension length',arc(P)[-1].round(),'off wall',np.abs(wk.query(P)[0]).max().round(1))
kk=np.searchsorted(s_r,s_r[kr]);v,f,P=tube(p_r[kr-2:kr+14],1.35,.45);seg['RCAt']=[(v,f)];line['RCAs']=p_r[:kr+14]
# big parts
big={}
for n,i,k in[('wall','7274',44000),('ao','3736',1600),('pa','66326',99999),('svc','4720',9999),('ivc','10951',9999)]+[(f'sp{x}',x,1300) for x in('9922','9945','9968','9991','10014','10037','10059')]:
    m=load(i)
    if n=='wall':m=trimesh.util.concatenate([x for x in m.split(only_watertight=False) if len(x.faces)>150])
    if n=='pa':
        for o,d in[((-4,0,0),(1,0,0)),((0,-114,0),(0,-1,0)),((0,0,1255),(0,0,1))]:m=m.slice_plane(o,d)
        m=max(m.split(only_watertight=False),key=lambda x:len(x.faces))
    if n=='ivc':m=m.slice_plane((0,0,1174),(0,0,1))
    if n=='svc':m=m.slice_plane((0,0,1311),(0,0,-1))
    v,f=np.asarray(m.vertices,np.float32),np.asarray(m.faces)
    if len(f)>k:v,f=fs.simplify(v,f,target_reduction=1-k/len(f))
    big[n]=(v,f)
sp=[big.pop(k) for k in list(big) if k.startswith('sp')]
def join(L):
    V,F,o=[],[],0
    for v,f in L:V.append(v);F.append(f+o);o+=len(v)
    return np.concatenate(V),np.concatenate(F)
big['spine']=join(sp)
for n in seg:big['v_'+n]=join(seg[n])
Q=100.
def pk(v,f):
    a=np.round((v-C)*Q).astype('<i2');assert np.abs((v-C)*Q).max()<32767 and len(v)<65536
    return[base64.b64encode(a.tobytes()).decode(),base64.b64encode(np.asarray(f).astype('<u2').tobytes()).decode()]
out={'m':{n:pk(*x) for n,x in big.items()},'l':{n:(res(p,2.5)-C if not n.startswith('ring') else p-C).round(1).tolist() for n,p in line.items()}}
open('page/heart.js','w').write('// Shapes from BodyParts3D, (c) 2008 Life Science Integrated Database Center, CC BY-SA 2.1 Japan; trimmed, simplified and split into named branches.\nwindow.HEART='+json.dumps(out,separators=(',',':'))+';\n')
print({n:len(x[1]) for n,x in big.items()});import os;print(os.path.getsize('page/heart.js')//1024,'KB')
