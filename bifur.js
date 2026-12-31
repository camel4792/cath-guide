// ---- bifurcation stenting, step by step, about 14 units to a mm. Main vessel runs left to right (centre y 100), the branch leaves downward at 52 degrees.
// Steps work the same way as in closure.js: [caption, camera [x, y, zoom], moves [name, to, from second, to second], labels, seconds].
// Stents are rings of struts wrapped on a tube, front and back, so they bend, open, get crushed and part around a balloon the way the caption says.
{const {WD,HT,mix,cl,ez,rnd,line,curve,hose,run,STEEL}=window.CGA,CY=100,RP=29,RD=22,RB=17,dx=.616,dy=.788,at=(t,o=0)=>[188+dx*t-dy*o,100+dy*t+dx*o];
// The background and small tools are copied from trouble.js on purpose: a device can hold an older saved copy of another file, so this one only leans on closure.js.
const off=(mk,k=3)=>{let c;return()=>{if(c)return c;c=document.createElement('canvas');c.width=(WD+80)*k;c.height=(HT+60)*k;const g=c.getContext('2d');g.scale(k,k);g.translate(40,30);mk(g);return c}};
const grad=(g,x0,y0,x1,y1,...c)=>{const h=g.createLinearGradient(x0,y0,x1,y1);c.forEach((q,i)=>h.addColorStop(i/(c.length-1),q));return h};
const fat=(g,r,x0,x1,y0,y1,n)=>{for(let i=0;i<n;i++){const x=mix(x0,x1,r()),y=mix(y0,y1,r()),a=4+r()*6,b=3.5+r()*4;g.beginPath();g.ellipse(x,y,a,b,r()*3,0,7);const h=g.createRadialGradient(x-a*.3,y-b*.4,1,x,y,a);h.addColorStop(0,'#fdeab6');h.addColorStop(1,'#f0c777');g.fillStyle=h;g.fill();g.strokeStyle='rgba(190,130,50,.35)';g.lineWidth=.7;g.stroke()}};
const fibres=(g,r,y0,y1,n,x0=-40,x1=WD+40)=>{for(let i=0;i<n;i++){const x=mix(x0,x1,r()),y=mix(y0,y1,r()),l=22+r()*55,q=Math.sin(x/70)*7;g.strokeStyle=r()>.5?'rgba(255,205,190,.28)':'rgba(95,20,22,.24)';g.lineWidth=.7+r()*1.2;g.beginPath();g.moveTo(x,y+q);g.quadraticCurveTo(x+l/2,y+q+(r()-.5)*8,x+l,y+Math.sin((x+l)/70)*7);g.stroke()}};
const view=(g,cam)=>{g.save();g.translate(WD/2,HT/2);g.scale(cam[2],cam[2]);g.translate(-cam[0],-cam[1])},edge=g=>{const v=g.createRadialGradient(WD/2,HT/2,HT*.45,WD/2,HT/2,WD*.62);v.addColorStop(0,'rgba(40,10,10,0)');v.addColorStop(1,'rgba(40,10,10,.26)');g.fillStyle=v;g.fillRect(0,0,WD,HT)};
const heartBg=off(g=>{const r=rnd(11);g.fillStyle=grad(g,0,-30,0,46,'#b9cbd4','#dfe8ea');g.fillRect(-40,-30,WD+80,80);g.fillStyle=grad(g,0,46,0,92,'#f4d48c','#efc274');g.fillRect(-40,46,WD+80,150);fat(g,r,-40,WD+40,50,178,420);g.fillStyle=grad(g,0,176,0,292,'#b9524d','#8f3230');g.beginPath();g.moveTo(-40,182);for(let x=-40;x<=WD+40;x+=10)g.lineTo(x,180+Math.sin(x/45)*3);g.lineTo(WD+40,300);g.lineTo(-40,300);g.fill();fibres(g,r,186,292,330)});
const cell=(g,x,y,k,a)=>{g.beginPath();g.ellipse(x,y,k*1.25,k*.78,a,0,7);g.fillStyle='rgba(226,72,72,.72)';g.fill();g.beginPath();g.ellipse(x,y,k*.55,k*.32,a,0,7);g.fillStyle='rgba(140,18,26,.6)';g.fill()};
const PX=189,CX=227,sm=(a,b,v)=>ez(cl((v-a)/(b-a)));// the opening runs from PX to the carina at CX
const top=x=>CY-mix(RP,RD,sm(188,226,x)),low=x=>CY+(x<PX?RP:RD);
// lumen outline grown by o, as one path
const vessel=(g,o,k=1)=>{g.beginPath();g.moveTo(-90,CY-RP-o);for(let x=-90;x<=450;x+=6)g.lineTo(x,top(x)-o);const y=CY+RD+o,[ax,ay]=at((RD+o+dx*(RB+o))/dy*1,-(RB+o));g.lineTo(450,y);const q=(y-100+dx*(RB+o))/dy,c=at(q,-(RB+o));g.lineTo(c[0]+9*k,y);g.quadraticCurveTo(c[0]-1,y-1,...at(q+9*k,-(RB+o)));g.lineTo(...at(330,-(RB+o)));g.lineTo(...at(330,RB+o));const Y=CY+RP+o,p=(Y-100-dx*(RB+o))/dy,e=at(p,RB+o);g.lineTo(...at(p+12,RB+o));g.quadraticCurveTo(e[0],e[1],e[0]-15,Y);g.lineTo(-90,Y);g.closePath()};
// plaque on the wall, h tall: opposite the carina, before the opening, and on the outer wall of the branch
const lump=(g,P,Q)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));Q.reverse().forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle='#f0cf73';g.fill();g.strokeStyle='#b98a35';g.lineWidth=1;g.stroke();g.save();g.clip();const r=rnd(17);for(let i=0;i<60;i++){const p=P[r()*P.length|0],q=Q[0]&&P[0],x=p[0]+(r()-.5)*8,y=p[1]+(r()-.5)*26;g.beginPath();g.arc(x,y,.8+r()*1.9,0,7);g.fillStyle=r()>.4?'rgba(255,246,200,.75)':'rgba(170,110,35,.4)';g.fill()}g.restore()};
const plaque=(g,m,b)=>{const seg=(x0,x1,f,d,h)=>{const P=[],Q=[];for(let i=0;i<=24;i++){const u=i/24,x=mix(x0,x1,u),e=Math.sin(Math.PI*u)**.8*h*(1+.1*Math.sin(u*17));P.push(f(x,0));Q.push(f(x,e))}lump(g,P,Q)};
 seg(150,292,(x,e)=>[x,top(x)-1+e],1,m);seg(112,181,(x,e)=>[x,low(x)+1-e],1,m*.75);seg(30,104,(t,e)=>at(t,RB+1-e),1,b);seg(48,92,(t,e)=>at(t,-RB-1+e),1,b*.55)};
// a tube of struts. c: centre and normal at s; r: radius at s; bend moves a finished point
const PH=Math.PI*2,rings=(L,gap)=>Math.max(2,Math.round(L/gap));
const struts=({s0,s1,c,r,bend,n=6,rot=0})=>{const N=rings(s1-s0,10.6),w=(s1-s0)/N,out=[],pt=(s,t)=>{const[x,y,nx,ny]=c(s),R=r(s),h=Math.sin(t)*R,z=Math.cos(t);let p=[x+nx*h,y+ny*h,z,s,t];return bend?bend(p):p};
 for(let i=0;i<N;i++){const m=s0+(i+.5)*w,A=w*.41,f=i%2?1:-1,M=n*8;let l=[];for(let j=0;j<=M;j++){const t=rot+j/M*PH;l.push(pt(m+f*A*Math.cos(n*t),t))}out.push(l);if(i<N-1)for(let j=0;j<n;j+=2){const t=rot+(j+(f>0?0:.5)+(i%4>1?1:0))/n*PH;out.push([pt(m+A,t),pt(m+w/2,t+.02),pt(m+w-A,t)])}}return out};
const SI=[['#1d2831','#bcc8d2','#ffffff'],['#55636f','#90a0ac']],GO=[['#4a2c08','#e0a444','#fff0c4'],['#7d5a26','#b98a45']];
const mesh=(g,L,col,front,al=1)=>{if(al<.02)return;g.save();g.globalAlpha*=al;g.lineJoin='round';g.lineCap='round';const [f,b]=col;g.beginPath();for(const l of L){let on=0;for(const p of l){if((p[2]>=-.03)==front){on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=1}else on=0}}
 if(front){g.shadowColor='rgba(30,0,0,.45)';g.shadowBlur=3;g.shadowOffsetY=1.5;g.lineWidth=2.7;g.strokeStyle=f[0];g.stroke();g.shadowColor='transparent';g.lineWidth=1.75;g.strokeStyle=f[1];g.stroke();g.translate(-.25,-.4);g.lineWidth=.6;g.strokeStyle=f[2];g.stroke()}else{g.lineWidth=1.7;g.strokeStyle=b[0];g.globalAlpha*=.75;g.stroke();g.lineWidth=.8;g.strokeStyle=b[1];g.stroke()}g.restore()};
// struts pushed clear of an opening centred at s, t (angle), a long and b round; u how far open; to where they lean
const part=(p,s,t,a,b,u,lean=[0,0])=>{if(u<.01)return p;let d=((p[4]-t+Math.PI)%PH+PH)%PH-Math.PI;const x=(p[3]-s)/a,y=d/b,q=Math.hypot(x,y);if(q>=1)return p;return[x,y,q]};
// main stent: slides in crimped (mx), opens (m), its near end opens with the POT (pt), and it parts over the branch (ho)
const mainR=(s,x)=>{const o=mix(4.4,RD-1.2,s.m);return mix(o,mix(RP-1.2,RD-1.2,sm(192,224,x)),s.pt*s.m)};
const mainStent=s=>{const sl=mix(-250,0,s.mx);return struts({s0:78,s1:290,rot:.26,c:x=>[x+sl,CY,0,1],r:x=>mainR(s,x),bend:p=>{const u=s.ho;if(u<.01)return p;const q=part(p,208,Math.PI/2,31,1.12,u);if(q===p)return p;const[x,y,d]=q,k=mix(d,.88+.12*d,u)/Math.max(d,.05),X=208+x*k*31,t=Math.PI/2+y*k*1.12,R=mainR(s,X);return[X,CY+Math.sin(t)*R+u*3*(1-d),Math.cos(t),X,t]}})};
// straight branch stent, from t0 on the branch axis. crush folds what sticks out onto the wall; op clears that off the opening
const brStent=(s,t0)=>{const sl=mix(-215,0,s.bx);return struts({s0:t0,s1:122,rot:.1,c:t=>s.bx<1?[...along(PB,LB0+t+sl),0]:[...at(t),-dy,dx],r:t=>mix(4,mix(RB-1,RB+2.5,s.fl*(1-sm(26,58,t))),s.b),bend:p=>{let[x,y,z,a,t]=p;const w=low(x>PX&&x<CX?CX:x),h=w-y;if(s.cr>.01&&h>0&&x<CX+2){const X=x-h*.42,Y=w-1.2-1.7*(1+z)-h*.03;let q=X;if(s.op>.01&&X>PX-3&&X<CX)q=X<212?mix(X,PX-3-(212-X)*.28,s.op):mix(X,CX-1+(X-212)*.1,s.op);x=mix(x,q,s.cr);y=mix(y,Y+(X>PX-3&&X<CX&&X>=212?3*s.op:0),s.cr)}return[x,y,z,a,t]}})};
// paths as [x,y] lists walked by length
const bez=(a,b,c,n=14)=>Array.from({length:n+1},(_,i)=>{const u=i/n;return[0,1].map(k=>(1-u)**2*a[k]+2*u*(1-u)*b[k]+u*u*c[k])});
const path=P=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));P.L=L;return P};
const along=(P,d)=>{const L=P.L;let i=1;while(i<P.length-1&&L[i]<d)i++;const u=(d-L[i-1])/(L[i]-L[i-1]||1);return[0,1].map(k=>mix(P[i-1][k],P[i][k],u))};
const norm=(P,d)=>{const a=along(P,Math.max(0,d-4)),b=along(P,d+4),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};
const some=(P,d)=>{const o=[];for(let i=0;i<P.length&&P.L[i]<d;i++)o.push(P[i]);o.push(along(P,d));return o};
const PB=path([[-120,104],[60,103],[150,102],...bez([150,102],[190,102],at(44)),at(120),at(330)]);
const near=(P,q)=>{let b=0,m=1e9;for(let d=0;d<P.L.at(-1);d+=1){const p=along(P,d),e=Math.hypot(p[0]-q[0],p[1]-q[1]);if(e<m){m=e;b=d}}return b},LB0=near(PB,at(44))-44;
const PM=path([[-120,97],[120,97],[230,99],[460,100]]);
const PJ=path([[-120,122],[60,125],[160,127.5],...bez([160,127.5],[190,128],at(46,10)),at(110,4),at(330)]);// trapped behind the main stent
const PD=path([[-120,104],[120,101],[178,100],...bez([178,100],[216,101],at(48,-10)),at(110,-3),at(330)]);// back through the cell nearest the carina
const PP=path([[-120,106],[120,107],[162,109],...bez([162,109],[194,112],at(48,8)),at(110,2),at(330)]);// through a cell away from the carina
// culotte: the branch stent starts in the main vessel and turns down the branch
const PC=path([[60,100],[146,100],...bez([158,100],[190,100],at(40),18),at(130),at(330)]),C0=near(PC,[156,100]),C1=near(PC,at(122)),CH=near(PC,at(20));
const cuStent=s=>{const sl=mix(-240,0,s.cx);return struts({s0:C0,s1:C1,rot:.2,c:d=>{const e=Math.max(0,d+sl);if(d+sl<0)return[60+d+sl,100,0,1];return[...along(PC,e),...norm(PC,e)]},r:d=>mix(4,mix(RB-1,RP-1.4,s.cp*(1-sm(C0+18,C0+58,d))),s.c),bend:p=>{const u=s.co;if(u<.01)return p;const q=part(p,CH+2,-Math.PI/2,33,1.2,u);if(q===p)return p;const[x,y,d]=q,k=mix(d,.88+.12*d,u)/Math.max(d,.05),S=CH+2+x*k*33,t=-Math.PI/2+y*k*1.2,[X,Y]=along(PC,S),[nx,ny]=norm(PC,S),R=mix(RB-1,RP-1.4,s.cp*(1-sm(C0+18,C0+58,S)));return[X+nx*Math.sin(t)*R+u*4*(1-d),Y+ny*Math.sin(t)*R,Math.cos(t),S,t]}})};
// balloon along a path from a to b; R(d) full radius, u how full. See-through, with folds when flat, a shaft and two marker bands
const bal=(g,P,a,b,R,u)=>{if(u<.01)return;const sh=some(P,b+9),r=d=>{const e=Math.min(1,(d-a)/16,(b-d)/16),k=Math.sqrt(Math.max(0,1-(1-Math.max(0,e))**2));return mix(3,R(d),u)*mix(.5,1,k)*(e<=0?.4:1)};hose(g,sh,4.2,['#27343f','#7d8b97','#dfe6ec']);
 const side=(k,o=0)=>{const A=[],B=[];for(let d=a;d<=b+.1;d+=(b-a)/36){const[x,y]=along(P,d),[nx,ny]=norm(P,d),q=r(d);A.push([x+nx*(o*q-k*q),y+ny*(o*q-k*q)]);B.push([x+nx*(o*q+k*q),y+ny*(o*q+k*q)])}line(g,[...A,...B.reverse()]);g.closePath()};
 g.save();side(1);g.fillStyle='rgba(28,92,160,.72)';g.shadowColor='rgba(20,0,0,.4)';g.shadowBlur=5;g.fill();g.shadowColor='transparent';side(.86,-.04);g.fillStyle='rgba(94,164,226,.6)';g.fill();side(.5,-.2);g.fillStyle='rgba(176,216,248,.55)';g.fill();side(.13,-.5);g.fillStyle='rgba(255,255,255,.85)';g.fill();side(1);g.strokeStyle='#174a80';g.lineWidth=.9;g.stroke();g.restore();
 for(const d of[a+17,b-17]){const[x,y]=along(P,d),[nx,ny]=norm(P,d);g.lineCap='butt';line(g,[[x-nx*2.6,y-ny*2.6],[x+nx*2.6,y+ny*2.6]]);g.lineWidth=4.5;g.strokeStyle='#10171d';g.stroke()}g.lineCap='round'};
const AX=path([[-120,100],[460,100]]),X=x=>x+120;// main axis, by x
const K1=path([[-120,86],[186,86],...bez([186,86],[206,87],[232,99]),[460,100]]),K2=path([[-120,115],[164,115],...bez([164,115],[188,116],at(44,0)),at(330)]),BA=path([at(-60),at(330)]);
const wire=(g,P,u,c=STEEL)=>{if(u<.01)return;hose(g,some(P,u*P.L.at(-1)*.93),2.3,c)},WG=['#6b3d08','#e39b3f','#ffe8bd'];
const bg=(()=>{let c;return()=>c||=heartBg()})();
const scene=(g,d,s,cam)=>{view(g,cam);g.save();g.globalAlpha=1;g.drawImage(bg(),-140,-90,WD+280,HT+210);g.restore();
 // wall: loose outer coat, muscle, inner lining, then blood
 for(const[o,c]of[[11,'#c98f73'],[9,'#e8bda0'],[6.5,'#c4605a'],[2.4,'#f3cdbf']]){vessel(g,o);if(o==11){g.shadowColor='rgba(60,20,10,.45)';g.shadowBlur=9;g.shadowOffsetY=3}g.fillStyle=c;g.fill();g.shadowColor='transparent'}
 g.save();vessel(g,6.5);g.clip();g.lineWidth=.8;const r=rnd(5);g.strokeStyle='rgba(120,30,35,.3)';for(let i=0;i<150;i++){const x=-60+r()*480,y=62+r()*78;line(g,[[x,y],[x+16,y+(r()-.5)*2]]);g.stroke()}g.restore();
 vessel(g,0);g.fillStyle=grad(g,0,70,0,150,'#7d1016','#b3222b','#c5333a','#a01b23');g.fill();
 g.save();vessel(g,0);g.clip();g.lineWidth=7;g.strokeStyle='rgba(60,0,8,.28)';vessel(g,0);g.stroke();
 for(let i=0;i<46;i++){const dn=i%3==2,u=(s.T*(dn?.1:.13)+i*.618)%1,o=((i*.371)%1-.5)*1.6,P=dn?PB:AX,l=(P.L.at(-1)-20)*u,q=along(P,l),[nx,ny]=norm(P,l),R=dn&&q[0]>195?RB-4:RD-4;cell(g,q[0]+nx*o*R,q[1]+ny*o*R,2.1,i+u*5)}
 plaque(g,s.pm,s.pb);g.restore();
 // back to front: trapped wire, far struts, wires and balloons, near struts
 wire(g,PJ,s.wj,WG);
 const M=s.mx>.01?mainStent(s):0,B=s.bx>.01?brStent(s,d.t0):0,C=s.cx>.01?cuStent(s):0,al=Math.min(1,s.m*6+.8);
 if(B)mesh(g,B,GO,false);if(C)mesh(g,C,GO,false);if(M)mesh(g,M,SI,false,al);
 wire(g,PB,s.wb,WG);wire(g,PD,s.wd,WG);wire(g,PP,s.wp,WG);wire(g,PM,s.wm);
 bal(g,PB,LB0+d.t0-6,LB0+128,()=>RB-1.5,s.bb);bal(g,BA,60+d.t0+8,60+62,()=>RB+1.5,s.bf);bal(g,PC,C0-6,C1+6,()=>RB-1.5,s.bc);bal(g,K2,X(104),near(K2,at(88)),q=>mix(13.5,RB-1,sm(X(160),X(205),q)),s.k2);
 bal(g,AX,X(72),X(296),()=>RD-1.5,s.bm);bal(g,AX,X(96),X(230),q=>mix(RP-1.3,RD-1.2,sm(X(200),X(224),q)),s.bp);bal(g,K1,X(104),X(284),q=>mix(14,RD-1.8,sm(X(192),X(228),q)),s.k1);bal(g,AX,X(222),X(296),()=>RD-1.5,s.bw);
 if(B)mesh(g,B,GO,true);if(C)mesh(g,C,GO,true);if(M)mesh(g,M,SI,true,al);
 g.restore();edge(g)};
const Z={wm:0,wb:0,wj:0,wd:0,wp:0,mx:0,m:0,pt:0,ho:0,bx:0,b:0,fl:0,cr:0,op:0,cx:0,c:0,cp:0,co:0,bm:0,bp:0,bb:0,bf:0,bc:0,bw:0,k1:0,k2:0,pm:9,pb:7};
const W=[180,122,1.0],O=[200,112,1.75],N=[165,106,1.3];
// the pieces that repeat. t is when they start
const up=(n,t,a=1)=>[[n,a,t,t+1]],down=(n,t)=>[[n,0,t,t+.6]],pot=t=>[...up('bp',t),...down('bp',t+2.2)],kiss=t=>[...up('k2',t),['k2',.12,t+1.3,t+1.9],...up('k1',t+1.9),['k1',.12,t+3.2,t+3.8],['k1',1,t+4,t+4.8],['k2',1,t+4,t+4.8],...down('k1',t+6.4),...down('k2',t+6.4)];
const put=t=>[['mx',1,t,t+1.6],['bm',1,t+1.9,t+3],['m',1,t+1.9,t+3],['pm',2,t+1.9,t+3],...down('bm',t+4)];
const WIRE=[['wm',1,.2,1.6],['wb',1,1.3,2.9]];
const BF={
'Provisional':{t0:20,k:[
['Wire both vessels, the more difficult one first. Prepare the main vessel.',W,WIRE,[['main vessel',300,40,300,84,.4],['side branch',120,232,250,190,1.4],['plaque',110,40,215,80,2.2]],3.6],
['Stent the main vessel across the branch, sized 1:1 to the <b>distal</b> vessel. The branch wire is jailed behind it intentionally.',W,[['wj',1,0,.1],['wb',0,0,.1],...put(.4)],[['sized to here',300,38,276,80,3],['loose here',70,40,110,75,4.4],['trapped wire',84,224,140,127,4.8]],5.6],
['<b>POT.</b> A bigger balloon, 1:1 to the proximal vessel, with its far shoulder right at the carina. It seats the stent and opens the cells over the branch.',N,[['bp',1,.4,1.8],['pt',1,.9,1.8],['ho',.35,1,1.9],...down('bp',3.2)],[['POT balloon',80,36,130,84,1.2,3.5],['far shoulder at the carina',250,226,226,120,1.4,3.5]],4],
['Look at the branch. If flow is good and there is no significant stenosis, stop here and withdraw the jailed wire gently.',W,[['wj',0,1,3]],[['often done here',90,38,150,76,.4],['good flow?',130,232,236,170,.7]],3.4],
['Branch needs help: rewire through the cell <b>nearest the carina.</b> That pushes struts onto the ostium. Then remove the jailed wire.',O,[['wd',1,.4,2.6]],[['cell nearest the carina',240,232,219,117,1.6]],3.4],
['Kiss the two balloons, sized to each branch. POT, side balloon, POT is the simpler option.',[196,116,1.35],[...kiss(.2),['ho',1,.4,1.2],['pb',2.5,.4,1.4]],[['each one high alone',80,34,210,150,.6,2],['then together',84,34,150,100,4.8,6.5]],7.4],
['Final POT to round the proximal stent back out.',N,pot(.3),[['final POT',80,36,130,84,.9,3]],3.4],
['One stent, open to both vessels.',O,[['wd',0,.2,1.2],['wm',0,.4,1.6]],[['clear opening',110,232,208,126,1.4]],2.6]]},
'T and TAP':{t0:22,z:{wm:1,wd:1,mx:1,m:1,pt:1,ho:1,pm:2,pb:7},k:[
['Provisional stenting is done and the branch result is still inadequate. The branch is wired and its ostium has been ballooned.',[205,124,1.35],[],[['branch still tight',104,226,226,160,.4]],2.4],
['Bring a stent into the branch. Cover the whole opening and let it protrude into the main vessel <b>as little as possible.</b> Leave a balloon waiting, not inflated, in the main vessel.',[205,120,1.35],[['bw',.12,.2,.9],['bx',1,.6,2.4]],[['balloon waiting',290,42,262,97,1],['just covers the opening',104,226,206,120,2.4]],3.4],
['Deploy it.',[205,124,1.4],[['bb',1,.3,1.5],['b',1,.3,1.5],['pb',2,.3,1.5],...down('bb',2.6)],[['branch stent',100,226,230,160,1.2]],3.2],
['Pull its balloon back a little and inflate high to flare the opening.',O,[['bf',1,.4,1.5],['fl',1,.6,1.5],...down('bf',2.6)],[['flare',100,226,204,130,1.2]],3.2],
['Kiss right away with the balloon already waiting. No rewiring needed, which is the big advantage.',[196,116,1.35],[['bw',0,0,.3],['k1',.12,0,.3],...kiss(.3)],[['kiss',80,34,150,100,5,6.5]],7.4],
['Done, with a small new metal carina. If you POT again, keep the balloon short of it.',O,[['wd',0,.2,1.2],['wm',0,.4,1.6]],[['new metal carina',270,36,214,104,1.4]],2.8]]},
'Culotte (DK mini)':{t0:20,k:[
['Wire both vessels and prepare both.',W,[...WIRE,['pm',6,2.6,3.4],['pb',4.5,2.6,3.4]],[['main vessel',300,40,300,84,.4],['side branch',120,232,250,190,1.4]],3.6],
['Stent the <b>branch</b> first, 1:1 to it, reaching 1 to 3 mm back into the main vessel.',[190,120,1.25],[['cx',1,.2,2],['bc',1,2.3,3.4],['c',1,2.3,3.4],['pb',2,2.3,3.4],...down('bc',4.4)],[['1 to 3 mm back',84,36,164,86,3.4]],5],
['<b>POT</b> the proximal vessel so that stent opens to full size.',N,[...pot(.3),['cp',1,.5,1.3]],[['POT',70,36,130,84,.9,3]],3.4],
['The branch stent now covers the way forward. Rewire the main vessel through the cell <b>nearest the carina,</b> then pull the trapped main wire.',O,[['wm',0,.1,.7],['wm',1,1,3]],[['through the struts',262,36,216,99,2]],3.8],
['<b>First kiss.</b> This opens the way for the second stent.',[196,116,1.35],[...kiss(.2),['co',1,2.2,3]],[['first kiss',80,34,150,100,4.8,6.5]],7.4],
['Stent the main vessel, 1:1 to the distal vessel, covering the overlap. The branch wire comes out or stays trapped.',W,[['wb',0,0,1],...put(1)],[['main stent',300,38,276,80,4]],6],
['<b>POT</b> again.',N,[...pot(.3),['pt',1,.5,1.3],['ho',.35,.5,1.3]],[['POT',70,36,130,84,.9,3]],3.4],
['Rewire the branch, again through the cell nearest the carina.',O,[['wd',1,.4,2.6]],[['cell nearest the carina',240,232,219,117,1.6]],3.2],
['<b>Second kiss.</b> Each balloon high on its own, then together.',[196,116,1.35],[...kiss(.2),['ho',1,.4,1.2]],[['second kiss',80,34,150,100,4.8,6.5]],7.4],
['Final POT.',N,pot(.3),[['final POT',80,36,130,84,.9,3]],3.4],
['Two layers in the overlap, one layer in each branch, and full cover at the carina.',[190,112,1.4],[['wd',0,.2,1.2],['wm',0,.4,1.6]],[['two layers here',90,36,168,78,1.2],['covered carina',282,226,227,122,1.6]],3]]},
'DK crush':{t0:-4,k:[
['Wire both vessels and prepare both. Put a balloon in the main vessel <b>before</b> you stent the branch.',W,[...WIRE,['pm',6,2.6,3.4],['pb',4.5,2.6,3.4],['bp',.03,3,3.8]],[['crush balloon waiting',100,36,150,97,3.4]],4.4],
['Stent the branch with <b>2 to 3 mm</b> protruding into the main vessel. Less than that can miss the ostium.',[195,120,1.35],[['bx',1,.2,2],['bb',1,2.3,3.4],['b',1,2.3,3.4],['pb',2,2.3,3.4],...down('bb',4.4)],[['2 to 3 mm out',90,34,192,96,3.4]],5],
['Pull the stent balloon back a little and inflate higher. Take an angiogram and treat any distal problem now, while access is still easy.',O,[['bf',1,.4,1.5],['fl',.6,.6,1.5],...down('bf',2.6)],[['flare',100,226,204,130,1.2]],3.4],
['Remove the branch balloon and wire. Inflate the main balloon to <b>crush</b> the protruding segment against the wall.',[190,112,1.5],[['wb',0,.2,1.4],['bp',1,1.8,3.2],['cr',1,2,3.1],...down('bp',4.4)],[['crush',84,34,140,84,2.6,4.6],['flat against the wall',110,232,186,126,4.6]],5.4],
['Rewire the branch through a <b>proximal</b> cell of the crushed stent, not the distal one.',O,[['wp',1,.4,2.6]],[['proximal cell',90,226,197,121,1.6]],3.2],
['<b>First kiss.</b> Each balloon high on its own, then together. This clears the ostium.',[196,116,1.35],[...kiss(.2),['op',1,.4,1.2]],[['first kiss',80,34,150,100,4.8,6.5]],7.4],
['Remove the branch wire. Stent the main vessel, 1:1 to the distal vessel.',W,[['wp',0,0,1],...put(1)],[['main stent',300,38,276,80,4]],6],
['<b>POT.</b> This also keeps your next wire from slipping behind the stent.',N,[...pot(.3),['pt',1,.5,1.3],['ho',.35,.5,1.3]],[['POT',70,36,130,84,.9,3]],3.4],
['Rewire the branch through both stents. Again, stay out of the far distal cell.',O,[['wp',1,.4,2.6]],[['through both',90,226,197,122,1.6]],3.2],
['<b>Second kiss.</b>',[196,116,1.35],[...kiss(.2),['ho',1,.4,1.2]],[['second kiss',80,34,150,100,4.8,6.5]],7.4],
['Final POT, then look with IVUS or OCT.',N,pot(.3),[['final POT',80,36,130,84,.9,3]],3.4],
['Three layers where it was crushed, and both ostia clear.',O,[['wp',0,.2,1.2],['wm',0,.4,1.6]],[['three layers',84,226,176,127,1.2],['clear opening',282,226,210,126,1.6]],3]]}};
window.bifur=(box,n)=>{const d=BF[n];d.z={...Z,...d.z};d.scene=scene;run(box,d,'Animated drawing of the '+n+' technique')}}
