import trimesh,numpy as np,sys
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
D='bp/assets/BodyParts3D_data/stl/FMA%s.stl'
def tree(m,start,step=1.6):
    """level-set skeleton: nodes with centre, radius, parent; and node id per vertex"""
    vv,ff=trimesh.remesh.subdivide_to_size(m.vertices,m.faces,.9,max_iter=12);m=trimesh.Trimesh(vv,ff,process=False);m.merge_vertices()
    v=np.asarray(m.vertices);e=m.edges_unique;w=np.linalg.norm(v[e[:,0]]-v[e[:,1]],axis=1)
    G=csr_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(v),)*2)
    s=np.argsort(np.linalg.norm(v-start,axis=1))[:6];d=dijkstra(G,indices=s,min_only=True)
    b=np.where(np.isfinite(d),d//step,-1).astype(int);same=b[e[:,0]]==b[e[:,1]];q=e[same]
    n,l=connected_components(csr_matrix((np.ones(len(q)),(q[:,0],q[:,1])),shape=(len(v),)*2),directed=False)
    c=np.array([np.bincount(l,v[:,i],n)/np.bincount(l,minlength=n) for i in range(3)]).T
    lev=np.zeros(n,int);lev[l]=b
    par=-np.ones(n,int);best=np.full(n,1e9)
    for x,y in e[~same]:
        for p,k in((x,y),(y,x)):
            if b[p]==b[k]-1 and d[p]<best[l[k]]:best[l[k]]=d[p];par[l[k]]=l[p]
    return c,par,lev,l,m
def paths(c,par,lev):
    ch=[[] for _ in c]
    for i,p in enumerate(par):
        if p>=0:ch[p].append(i)
    L=np.zeros(len(c))
    for i in np.argsort(-lev):
        if par[i]>=0:L[par[i]]=max(L[par[i]],L[i]+np.linalg.norm(c[i]-c[par[i]]))
    return ch,L
if __name__=='__main__':
    for n,i,s in [('rca','3802',(21,-120,1268)),('am','3818',None),('pda','3840nsn',(0,-120,1200)),('pl','76994',(19,-120,1200)),('lm','4685',(23,-118,1270)),('lad','3862nsn',(33,-123,1267)),('lcx','3895',(34,-123,1266)),('sepl','71670',None),('sepr','71669',None)]:
        m=trimesh.load(D%i);m.merge_vertices()
        for pc in m.split(only_watertight=False):
            st=s if s else pc.vertices[np.argmin(np.linalg.norm(pc.vertices-np.array((-5,-120,1240)),axis=1))]
            if n=='am':
                r=trimesh.load(D%'3802').vertices
                from scipy.spatial import cKDTree
                st=pc.vertices[np.argmin(cKDTree(r).query(pc.vertices)[0])]
            c,par,lev,l,_=tree(pc,np.array(st,float));ch,L=paths(c,par,lev)
            roots=[k for k in range(len(c)) if par[k]<0 and lev[k]==0]
            print('==',n,'start',c[roots[0]].round(),'len',L[roots[0]].round())
            k=roots[0];pos=0
            while ch[k]:
                o=sorted(ch[k],key=lambda j:-L[j])
                for j in o[1:]:
                    if L[j]>7:
                        t=j
                        while ch[t]:t=max(ch[t],key=lambda q:L[q])
                        print('   branch at',int(pos),'mm from',c[k].round(),'to',c[t].round(),'len',L[j].round())
                pos+=np.linalg.norm(c[o[0]]-c[k]);k=o[0]
            print('   trunk end',c[k].round())
