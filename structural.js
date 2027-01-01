// ---- structural procedures, step by step: SAPIEN, Evolut, transseptal puncture, MitraClip, Watchman, PFO, ASD and PE thrombectomy.
// Uses the player and a few tools that closure.js has always shared (CGA), and the heart in heartcut.js for the PE. A step is [words, camera, moves [value, to, from second, to second], labels [words, x, y, points at x, y, from second, to second], seconds, heading].
// The words must agree with the written steps on each page. Drawn on 360 by 262, about 2.5 to a mm in the aortic root.
{const {WD,HT,mix,cl,ez,rnd,line,curve,hose,run,STEEL,NAVY,GREY,CLEAR,BLUE,TEAL}=window.CGA,PI=Math.PI,TAU=PI*2;
const off=(mk,k=3)=>{let c;return()=>{if(c)return c;c=document.createElement('canvas');c.width=(WD+80)*k;c.height=(HT+60)*k;const g=c.getContext('2d');g.scale(k,k);g.translate(40,30);mk(g);return c}};
const grad=(g,x0,y0,x1,y1,...c)=>{const h=g.createLinearGradient(x0,y0,x1,y1);c.forEach((q,i)=>h.addColorStop(i/(c.length-1),q));return h};
const view=(g,cam)=>{g.save();g.translate(WD/2,HT/2);g.scale(cam[2],cam[2]);g.translate(-cam[0],-cam[1])},edge=g=>{g.restore();const v=g.createRadialGradient(WD/2,HT/2,HT*.45,WD/2,HT/2,WD*.62);v.addColorStop(0,'rgba(30,8,8,0)');v.addColorStop(1,'rgba(30,8,8,.3)');g.fillStyle=v;g.fillRect(0,0,WD,HT)};
// cut muscle, with fibres that follow a slow wave
const flesh=g=>{const r=rnd(23);g.fillStyle=grad(g,0,-30,360,292,'#b9605a','#a14843','#8a3734');g.fillRect(-40,-30,WD+80,HT+60);for(let i=0;i<900;i++){const x=-40+r()*(WD+80),y=-30+r()*(HT+60),l=14+r()*34,a=Math.sin(x/90)*.5+Math.cos(y/70)*.5;g.strokeStyle=r()>.5?'rgba(255,205,190,.17)':'rgba(80,16,20,.17)';g.lineWidth=.6+r();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l/2,y+Math.sin(a)*l/2+(r()-.5)*5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}};
const RED=['#c02833','#8d1620'],BLU=['#3c66b8','#22407e'];
// a blood-filled space with its lining: path, colors, and which way the light falls
const space=(g,p,c,rim='#efc0b4')=>{g.save();g.lineJoin='round';g.strokeStyle='rgba(70,14,18,.55)';g.lineWidth=11;g.stroke(p);g.strokeStyle='#d98f86';g.lineWidth=8;g.stroke(p);g.strokeStyle=rim;g.lineWidth=4;g.stroke(p);g.fillStyle=grad(g,0,0,WD,HT,...c);g.fill(p);g.restore()};
const cell=(g,x,y,a,k,s=1,al=.8)=>{if(al<=0)return;g.save();g.globalAlpha*=al;g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,0,3.4*s,2.1*s,0,0,TAU);g.fillStyle=k=='b'?'#86a9ec':'#ee6d6a';g.fill();g.beginPath();g.ellipse(0,0,1.4*s,.85*s,0,0,TAU);g.fillStyle=k=='b'?'#3a60b0':'#a9222b';g.fill();g.restore()};
const drift=(g,s,p,n,x0,y0,x1,y1,k,seed=3)=>{const r=rnd(seed);g.save();g.clip(p);for(let i=0;i<n;i++){const a=r()*TAU,q=s.T*(.16+r()*.2)+r()*9,x=mix(x0,x1,r())+Math.sin(q+a)*13,y=mix(y0,y1,r())+Math.cos(q*.9+a)*11;cell(g,x,y,a+q*.3,k,.95,.62)}g.restore()};
const PER=1.05,ph=T=>T/PER%1,sys=u=>u<.36?Math.sin(u/.36*PI):0;
// a mesh tube on a vertical axis. r(y) gives its half width; gone(y) hides the part still inside a sheath
const mesh=(g,cx,ya,yb,r,rows,N,o={})=>{const pt=(i,j)=>{const y=mix(ya,yb,i/rows),t=(j+(i%2)/2)/N*TAU;return[cx+r(y)*Math.sin(t),y+r(y)*.13*Math.cos(t),Math.cos(t),y]};g.save();g.lineCap='round';for(const f of [0,1])for(const [w,c] of f?[[o.w||2.6,'#3b3f44'],[(o.w||2.6)*.68,o.c||'#cfd6dc'],[.7,'#fff']]:[[1.7,'#5f666d']]){g.beginPath();for(let i=0;i<rows;i++)for(let j=0;j<N;j++)for(const q of i%2?[j,j+1]:[j-1,j]){const a=pt(i,j),b=pt(i+1,q);if((a[2]+b[2]>=0)!=!!f||o.gone&&(o.gone(a[3])||o.gone(b[3])))continue;g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.lineWidth=w;g.strokeStyle=c;g.globalAlpha=f?1:.55;g.stroke()}g.restore()};
const pipe=(g,P,w,c)=>hose(g,P,w,c);
const tip=(g,x,y,a,l,w,c)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-w);g.quadraticCurveTo(l*.7,-w*.7,l,0);g.quadraticCurveTo(l*.7,w*.7,0,w);g.closePath();g.fillStyle=c;g.fill();g.lineWidth=.8;g.strokeStyle='rgba(10,15,25,.6)';g.stroke();g.restore()};
const abp=(g,s,p,x=14,y=196)=>{const w=104,h=52;g.save();g.translate(x,y);g.fillStyle='rgba(10,14,18,.9)';g.beginPath();g.roundRect(0,0,w,h,8);g.fill();g.font='600 10px Figtree,system-ui,sans-serif';g.fillStyle='#d5dbe0';g.fillText('Aortic pressure',8,13);g.beginPath();for(let i=0;i<=w-16;i++){const q=((s.T-(w-16-i)/42)/(p<.45?.36:PER)%1+1)%1,v=(q<.36?Math.sin(q/.36*PI*.75):.7*Math.exp(-(q-.36)*2.2))*mix(5,28,p);i?g.lineTo(8+i,h-7-v):g.moveTo(8+i,h-7-v)}g.lineWidth=1.8;g.strokeStyle=p<.45?'#ffd166':'#ff8b90';g.stroke();g.restore()};

// ---- the aortic root. The left ventricle is below and the aorta above. The ring (annulus) is at y 172
const AN=172,CX=180,ROOT=new Path2D('M142 -40V96C142 104 146 108 146 114C146 122 128 128 128 146C128 160 146 166 150 172C152 184 144 206 138 300H222C216 206 208 184 210 172C214 166 232 160 232 146C232 128 214 122 214 114C214 108 218 104 218 96V-40Z'),COR=[new Path2D('M134 137C112 128 92 132 70 116C50 102 30 102 -50 92'),new Path2D('M226 137C248 128 268 132 290 116C310 102 330 102 410 92')];
const rootBg=off(g=>{flesh(g);const r=rnd(8);for(const e of [0,1])for(let i=0;i<120;i++){const x=e?246+r()*150:-30+r()*144,y=-30+r()*170,a=4+r()*6;if(x>120&&x<240)continue;g.beginPath();g.ellipse(x,y,a,a*.85,r()*3,0,TAU);const h=g.createRadialGradient(x-1,y-2,1,x,y,a);h.addColorStop(0,'#fbe7b0');h.addColorStop(1,'#e8bd6e');g.fillStyle=h;g.fill();g.strokeStyle='rgba(170,115,45,.35)';g.lineWidth=.7;g.stroke()}
 for(const c of COR)for(const [w,k] of [[19,'rgba(70,14,18,.5)'],[16,'#d98f86'],[13,'#efc0b4'],[10,'#a81f2a']]){g.lineWidth=w;g.strokeStyle=k;g.stroke(c)}space(g,ROOT,RED);for(const c of COR){g.lineWidth=10;g.strokeStyle='#a81f2a';g.save();g.beginPath();g.rect(118,120,124,30);g.clip();g.stroke(c);g.restore()}});
// native leaflets, thick with calcium. o: how far open, p: pushed aside by the new valve
const native=(g,o,p)=>{for(const e of [-1,1]){const hx=CX+e*30,hy=AN-1,cxl=mix(mix(CX+e*17,CX+e*26,o),CX+e*39,p),cy=mix(mix(158,150,o),148,p),tx=mix(mix(CX+e*2.5,CX+e*11,o),CX+e*37,p),ty=mix(mix(149,136,o),128,p);g.lineCap='round';for(const [w,c] of [[9,'#7c4a3a'],[6.6,'#e8d2ae'],[2.4,'#fbf0d6']]){g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo(cxl,cy,tx,ty);g.lineWidth=w;g.strokeStyle=c;g.stroke()}const r=rnd(e+9);for(let i=0;i<7;i++){const u=.15+r()*.8,x=(1-u)**2*hx+2*u*(1-u)*cxl+u*u*tx,y=(1-u)**2*hy+2*u*(1-u)*cy+u*u*ty;g.beginPath();g.arc(x+e*(r()*3),y+(r()-.5)*4,1.7+r()*2.3,0,TAU);g.fillStyle='#fffbea';g.fill();g.strokeStyle='#b9a27a';g.lineWidth=.8;g.stroke()}}};
const rootFlow=(g,s,open,jetw)=>{const u=ph(s.T),q=s.pace>.5?.12:sys(u),r=rnd(4);g.save();g.clip(ROOT);for(let i=0;i<46;i++){const v=(r()+s.T*(.10+.05*r())*(s.pace>.5?.25:1)+.12*Math.sin(u*TAU)*(s.pace>.5?.2:1)+9)%1,y=mix(290,-34,v),o=(r()-.5)*2,narrow=Math.exp(-(((y-150)/24)**2)),hw=mix(30,jetw,narrow);cell(g,CX+o*hw,y,-PI/2+o*.2,'r',1,.75)}g.restore();return q};
const pig=(g,s)=>{if(s.wr<.02)return;const e=mix(-30,226,s.wr),P=[[CX,-60],[CX,20],[CX,Math.min(e,150)]];if(e>150)P.push([CX+1,Math.min(e,196)]);if(e>200)P.push([CX+8,226],[CX+26,238],[CX+34,222],[CX+20,210],[CX+4,222],[CX+6,240]);pipe(g,P,2.8,STEEL)};
// new leaflets, opening and closing with the beat
const tissue=(g,u,y,hw)=>{const o=u<.36?Math.min(1,Math.sin(u/.36*PI)*2.2):0;for(const e of [-1,1]){g.beginPath();g.moveTo(CX+e*hw,y);g.quadraticCurveTo(CX+e*mix(hw*.55,hw*.92,o),y-3,CX+e*mix(1.5,hw*.8,o),y-19);g.lineWidth=5;g.strokeStyle='#8d7560';g.lineCap='round';g.stroke();g.lineWidth=3.2;g.strokeStyle='#fdf3e2';g.stroke()}};
const TAVR={
sap:{z:{wr:0,d:-90,b:0,dp:0,pace:0,bp:1,out:0},scene(g,d,s,cam,dt){view(g,cam);g.drawImage(rootBg(),-40,-30,WD+80,HT+60);const u=ph(s.T),q=rootFlow(g,s,1,s.dp>.9&&s.b<.1?26:6),R=mix(8,30.5,s.dp);native(g,s.pace>.5?.1:q,ez(cl((s.dp-.1)/.8)));
  const y=s.d,on=s.out<.99;if(on&&y>-80){pipe(g,[[CX,-70],[CX,Math.max(-60,y-40)],[CX,y-26]],13,BLUE);tip(g,CX,y+34,PI/2,17,6.5,'#2a7ed0')}pig(g,s);
  if(on&&y>-80&&s.b>.02){const w=mix(5,29,s.b);g.save();g.beginPath();g.moveTo(CX-4,y+34);g.bezierCurveTo(CX-w,y+30,CX-w,y+24,CX-w,y+16);g.lineTo(CX-w,y-18);g.bezierCurveTo(CX-w,y-26,CX-w,y-30,CX-4,y-34);g.lineTo(CX+4,y-34);g.bezierCurveTo(CX+w,y-30,CX+w,y-26,CX+w,y-18);g.lineTo(CX+w,y+16);g.bezierCurveTo(CX+w,y+24,CX+w,y+30,CX+4,y+34);g.closePath();g.fillStyle=grad(g,CX-w,0,CX+w,0,'rgba(150,185,215,.8)','rgba(235,246,255,.72)','rgba(120,160,195,.82)');g.fill();g.strokeStyle='#dcebf7';g.lineWidth=1.2;g.stroke();g.restore()}
  if(y>-80||s.dp>.9){const Y=s.dp>.9?AN-15:y,h=mix(27,22.5,s.dp);if(s.dp>.5){g.save();g.globalAlpha=.86;g.fillStyle=grad(g,CX-R,0,CX+R,0,'#cfc9bd','#fffdf6','#c7c0b2');g.beginPath();g.moveTo(CX-R,Y+2);g.lineTo(CX+R,Y+2);g.lineTo(CX+R,Y+h);g.quadraticCurveTo(CX,Y+h+7,CX-R,Y+h);g.fill();g.restore()}if(s.dp>.95&&s.b<.05)tissue(g,s.pace>.5?.9:u,Y+4,R-3);mesh(g,CX,Y-h,Y+h,()=>R,4,12)}
  edge(g);abp(g,s,s.bp)},
 k:[
 ['A stiff wire crosses the tight valve and curls in the left ventricle. The leaflets are thick with calcium and barely open.',[180,140,1.1],[['wr',1,.3,2.4]],[['calcified leaflet',62,176,154,154,.6],['wire curled in the LV',292,238,212,228,2.6]],4.8],
 ['Bring the crimped valve across on its balloon. Line it up with the ring, using the angle where all three cusps sit level.',[180,140,1.25],[['d',AN-15,.3,3]],[['crimped valve',290,164,192,158,2.8]],4.8],
 ['Rapid pace until systolic is 50 or less, so the heart does not eject against the balloon.',[180,150,1.35],[['pace',1,.4,.5],['bp',.08,.4,1.6]],[['pressure falls',94,150,64,196,1.6]],4],
 ['Inflate slowly. The frame opens and pins the old leaflets against the wall.',[180,150,1.45],[['b',1,.5,3.4],['dp',1,.9,3.4]],[['balloon up',290,80,196,132,1.6],['old leaflet pinned',66,112,140,146,3.2]],5],
 ['Balloon down, then stop pacing.',[180,150,1.45],[['b',0,.3,1.6],['pace',0,2,2.1],['bp',1,2,3.4]],[['new leaflets working',286,60,192,148,3]],4.6],
 ['Remove the delivery system. Check for leak around the frame, both coronaries, the rhythm, a new effusion and the access site.',[180,138,1.15],[['out',1,1.4,1.5],['d',-90,.1,1.5],['wr',0,1.8,3.4]],[['coronary still open',290,72,244,130,2.4],['no leak here',62,176,150,172,3.6]],6]]},
bav:{z:{wr:0,d:-90,b:0,pace:0,bp:.62,op:0},scene(g,d,s,cam,dt){view(g,cam);g.drawImage(rootBg(),-40,-30,WD+80,HT+60);const q=rootFlow(g,s,1,mix(5,13,s.op)),y=s.d;native(g,s.pace>.5?.1:q*mix(.55,1,s.op),Math.max(ez(s.b)*.92,s.op*.34*q));
  if(y>-80){pipe(g,[[CX,-70],[CX,Math.max(-60,y-40)],[CX,y-30]],8,BLUE)}pig(g,s);
  if(y>-80){const w=mix(4.5,27,s.b),h=38;g.save();g.beginPath();g.moveTo(CX-3,y+h);g.bezierCurveTo(CX-w,y+h-6,CX-w,y+h-12,CX-w,y+h-18);g.lineTo(CX-w*mix(1,.9,s.b),y);g.lineTo(CX-w,y-h+18);g.bezierCurveTo(CX-w,y-h+12,CX-w,y-h+6,CX-3,y-h);g.lineTo(CX+3,y-h);g.bezierCurveTo(CX+w,y-h+6,CX+w,y-h+12,CX+w,y-h+18);g.lineTo(CX+w*mix(1,.9,s.b),y);g.lineTo(CX+w,y+h-18);g.bezierCurveTo(CX+w,y+h-12,CX+w,y+h-6,CX+3,y+h);g.closePath();g.fillStyle=grad(g,CX-w,0,CX+w,0,'rgba(150,185,215,.82)','rgba(235,246,255,.74)','rgba(120,160,195,.84)');g.fill();g.strokeStyle='#dcebf7';g.lineWidth=1.2;g.stroke();for(const e of[-1,1]){g.fillStyle='#1a1f24';g.fillRect(CX-2,y+e*22-3,4,6)}g.restore()}
  edge(g);abp(g,s,s.bp)},
 k:[
 ['Cross the tight valve and curl a stiff wire in the left ventricle. Measure the gradient first.',[180,140,1.1],[['wr',1,.3,2.4]],[['calcified leaflet',62,176,154,154,.6],['wire curled in the LV',292,238,212,228,2.6]],4.8],
 ['Bring the balloon across, with the valve at its middle. Size it to the smallest annulus diameter or just below.',[180,145,1.25],[['d',AN-16,.3,2.8]],[['balloon across',290,160,186,156,2.6]],4.8],
 ['Rapid pace at 180 to 220 until systolic is under about 50, so the balloon isn’t thrown out.',[180,150,1.35],[['pace',1,.4,.5],['bp',.08,.4,1.6]],[['pressure falls',94,150,64,196,1.6]],4],
 ['Inflate fast, hold for a few seconds, and deflate fast. The calcium cracks and the leaflets loosen.',[180,150,1.4],[['b',1,.4,1.3],['op',1,1.2,1.4],['b',0,2.8,3.6]],[['leaflets pushed aside',66,112,142,148,1.3,3]],5],
 ['Stop pacing as soon as the balloon is down, and pull it back into the aorta so blood can pass.',[180,145,1.25],[['pace',0,.3,.4],['d',40,.4,1.6],['bp',.95,.5,2.4]],[['pressure returns',94,150,64,196,2]],4.6],
 ['Measure again. Aim for 30 to 50% less gradient. Check for regurgitation before you go up in size.',[180,140,1.1],[['d',-90,.3,1.6]],[['opens wider, still diseased',286,66,196,136,1]],5]]},
evo:{z:{wr:1,sh:-120,ed:204,out:0,pace:0,bp:1,hk:1},scene(g,d,s,cam,dt){view(g,cam);g.drawImage(rootBg(),-40,-30,WD+80,HT+60);const u=ph(s.T),full=s.ed<70,q=rootFlow(g,s,1,s.ed<120?24:6);const ya=AN+7,yb=76,frac=cl((190-s.ed)/70);native(g,q,ez(frac));
  // the frame: wide at both ends with a waist, opening from the bottom as the sheath draws back
  const prof=y=>{const v=(ya-y)/(ya-yb);return v<.34?mix(31,24.5,ez(v/.34)):mix(24.5,36,ez((v-.34)/.66))},r=y=>mix(7.5,prof(y),ez(cl((y-s.ed)/34)));
  pig(g,s);if(s.sh>-100||s.out>.5){const o=s.sh-(AN+7);if(s.sh<ya-2&&s.out<.5){pipe(g,[[CX,-60],[CX,0],[CX,s.sh+6]],16,NAVY);tip(g,CX,s.sh+6,PI/2,20,8,'#37608f')}else{if(s.ed<150){g.save();g.globalAlpha=.86;g.beginPath();const T=ya-40;g.moveTo(CX-r(ya),ya);for(let y=ya;y>=T;y-=4)g.lineTo(CX-r(y),y);for(let y=T;y<=ya;y+=4)g.lineTo(CX+r(y),y);g.quadraticCurveTo(CX,ya+8,CX-r(ya),ya);g.fillStyle=grad(g,CX-31,0,CX+31,0,'#cfc9bd','#fffdf6','#c7c0b2');g.fill();g.restore();if(s.ed<112)tissue(g,u,ya-34,23)}mesh(g,CX,ya,yb,r,8,12,{gone:y=>y<s.ed-2,w:2.3,c:'#d9d2c0'});if(s.out<.5){pipe(g,[[CX,s.ed<ya?s.ed:ya-8],[CX,ya+8],[CX,ya+16]],5,GREY);tip(g,CX,ya+14,PI/2,20,7,'#37608f');pipe(g,[[CX,-60],[CX,(s.ed-60)/2],[CX,Math.min(ya+8,s.ed)]],16,NAVY)}}}
  edge(g);abp(g,s,s.bp)},
 k:[
 ['Use the cusp overlap view. Bring the valve across in its sheath, over the stiff wire.',[180,140,1.15],[['sh',AN+7,.3,2.8]],[['valve inside its sheath',296,120,190,126,2.6]],4.6],
 ['Aim about 3 mm below the noncoronary cusp. Draw the sheath back slowly, and the bottom of the frame flares open first.',[180,150,1.4],[['ed',138,.6,3.6]],[['about 3 mm below the ring',292,214,212,180,2.8]],5.2],
 ['Keep going. The pressure dips as the frame crosses the valve, then comes back once the new leaflets start to work.',[180,142,1.3],[['bp',.4,.2,1],['ed',98,.4,2.8],['bp',.9,2.2,3.4]],[['new leaflets',296,132,190,140,2.8]],4.8],
 ['Stop and check before release. Under 1 mm or over 5 mm deep: recapture it and reposition.',[180,142,1.3],[['ed',150,1,2.2],['ed',98,3,4.4]],[['back into the sheath',290,84,194,120,1.6,3],['happy with the depth',292,214,212,180,4.4]],6.2],
 ['Release the top. The frame sits on the ring below and leans on the aorta above.',[180,130,1.15],[['ed',40,.4,2]],[['top opens in the aorta',300,60,216,84,1.8]],4],
 ['Center the nose cone and withdraw it gently. Check for leak, both coronaries, the rhythm, a new effusion and the access site.',[180,132,1.08],[['out',1,1.2,1.3],['wr',0,1.6,3.2]],[['coronary, behind the frame',280,62,248,130,2.4]],5.8]]}};

// ---- the atrial septum. Right atrium (blue) on the left, left atrium (red) on the right, feet at the bottom
const SX=190,RAp=new Path2D('M62 -40V40C40 56 26 90 28 132C30 172 44 196 62 210V300H118V214C140 206 168 200 183 190V178L187 168V96L183 86V58C160 44 134 42 118 38V-40Z'),LAp=new Path2D('M197 190C236 214 300 210 322 176C330 162 332 148 332 136C346 134 370 138 420 144V108C372 100 348 100 330 104C326 90 316 78 304 70C318 56 344 40 420 20V-14C336 6 296 32 280 52C250 40 216 44 197 58V86L193 96V168L197 178Z');
const sepBg=kind=>off(g=>{flesh(g);space(g,RAp,BLU,'#cfb6c6');space(g,LAp,RED);
 g.fillStyle='#b9605a';g.beginPath();g.moveTo(183,190);g.lineTo(197,190);g.lineTo(197,178);g.lineTo(193,168);g.lineTo(187,168);g.lineTo(183,178);g.fill()});
const SEP={tsp:sepBg(),pfo:sepBg(),asd:sepBg()};
// the thin middle of the septum (fossa), y 92 to 172. t: tenting toward the left atrium at yc; hole: half height of the gap there
const fossa=(g,t,yc,hole)=>{const f=y=>SX+t*34*Math.exp(-(((y-yc)/mix(24,13,t))**2));for(const [a,b] of hole>.4?[[84,yc-hole],[yc+hole,180]]:[[84,180]])for(const [w,c] of [[9,'#6d2a2c'],[6.6,'#e3a196'],[2.6,'#f7d8cd']]){g.beginPath();for(let y=a;;y=Math.min(b,y+3)){y==a?g.moveTo(f(y),y):g.lineTo(f(y),y);if(y>=b)break}g.lineWidth=w;g.lineCap='round';g.strokeStyle=c;g.stroke()}return f};
const atria=(g,s,bg)=>{g.drawImage(bg(),-40,-30,WD+80,HT+60);drift(g,s,RAp,34,30,-10,182,280,'b',5);drift(g,s,LAp,36,200,10,370,200,'r',9)};
const up=(x,y)=>[[92,300],[92,240],[90,y+56],[104,y+22],[140,y+4],[x-14,y],[x,y]];// from the IVC, turning toward the septum
// a double disc device seen from the side. l and r: how open each disc is; w: waist half height
const discs=(g,x,y,l,r,w,h,gap)=>{g.save();g.translate(x,y);const D=(X,o,e)=>{if(o<.02)return;const H=mix(4,h,o),W=mix(13,4.6,o);g.beginPath();g.ellipse(X,0,W,H,0,0,TAU);g.fillStyle=grad(g,X-W,0,X+W,0,'#7d868f','#eef2f5','#8b949d');g.fill();g.save();g.clip();g.strokeStyle='rgba(40,48,56,.6)';g.lineWidth=.8;for(let i=-20;i<20;i++){g.beginPath();g.moveTo(X-W,i*5-6);g.lineTo(X+W,i*5+6);g.moveTo(X-W,i*5+6);g.lineTo(X+W,i*5-6);g.stroke()}g.restore();g.beginPath();g.ellipse(X,0,W,H,0,0,TAU);g.lineWidth=1.2;g.strokeStyle='#30373e';g.stroke();g.beginPath();g.arc(X+e*W,0,2.6,0,TAU);g.fillStyle='#4b545d';g.fill()};g.fillStyle=grad(g,0,-w,0,w,'#8b949d','#f0f3f5','#7d868f');if(l>.3&&r>.02){g.beginPath();g.roundRect(-gap,-w,2*gap,2*w,2);g.fill();g.strokeStyle='#30373e';g.lineWidth=1;g.stroke()}D(gap+3,l,1);D(-gap-3,r,-1);g.restore()};
const TS={z:{wi:0,sh:0,sy:-10,t:0,n:0,cr:0,ad:0,ho:0,pv:0,bl:0,nd:1},scene(g,d,s,cam,dt){view(g,cam);atria(g,s,SEP.tsp);const yc=140,f=fossa(g,s.t,yc,s.ho);
  // the assembly: up in the SVC at first, then pulled down, with its tip leaning on the septum
  if(s.wi>.01&&s.sh<.05)pipe(g,[[92,300],[92,150],[90,mix(300,-30,s.wi)]],2.8,STEEL);
  if(s.sh>.01){const y=mix(290,s.sy,s.sh),lean=ez(cl((s.sy-30)/90));let P;if(s.sy<36)P=[[92,300],[92,(y+300)/2],[90,y+20],[mix(92,100,lean),y]];else{const tx=mix(100,SX-7,lean);P=[[92,300],[92,s.sy+90],[92,s.sy+46],[100,s.sy+20],[mix(100,130,lean),s.sy+5],[tx-10,s.sy],[tx,s.sy]]}
   const tent=s.t*30,tx=P[P.length-1][0],Y=P[P.length-1][1];if(s.wi>.5&&s.sy<30)pipe(g,[[90,Y+4],[90,Y-20],[90,-40]],2.8,STEEL);
   const X=tx+tent*(s.sy>100?1:0)+s.ad*56;const Q=s.ad>.01||tent?[...P.slice(0,-2),[tx-10,Y],[X,Y]]:P;
   if(s.pv>.01){const e=s.pv;pipe(g,[[X-6,Y],[X+20,Y-4],[mix(X+26,292,e),mix(Y-6,74,e)],[mix(X+30,330,e),mix(Y-8,38,e)],[mix(X+32,380,e),mix(Y-8,20,e)]],2.8,STEEL)}
   if(s.n>.01)pipe(g,[[X-4,Y],[X+6,Y],[X+mix(4,22,s.n),Y]],2.6,STEEL);
   pipe(g,Q,7,GREY);if(s.sy<30)tip(g,X,Y,-PI/2,13,3.4,'#cfd7de');else tip(g,X-1,Y,0,12,3.4,'#cfd7de');const S=Q.slice(0,-1),e=Q[Q.length-1];pipe(g,[...S,[e[0]-(s.ad>.5?4:12)*(s.sy>36?1:0),e[1]+(s.sy>36?0:14)]],11,TEAL);
   if(s.bl>.02)for(let i=0;i<9;i++){const q=(s.T*.7+i/9)%1;cell(g,mix(X+10,X-52,q),mix(Y,Y+3,q),0,'r',.8,s.bl*Math.min(1,q*5))}}
  edge(g)},
 k:[
 ['Right femoral vein, low. Take a wire to the SVC.',[150,120,1],[['wi',1,.3,2.4]],[['SVC',150,18,96,14,.4],['left atrium',300,232,268,170,.4]],3.8],
 ['Follow with the sheath and dilator. The needle stays just inside the tip.',[150,110,1.02],[['sh',1,.2,2.2]],[['sheath and dilator',210,30,102,20,2]],3.8],
 ['Arrow at 5 to 6 o’clock. Pull down slowly until it drops into the fossa, the thin middle of the septum.',[160,120,1.1],[['wi',.4,0,.3],['sy',140,.4,3.4]],[['fossa',286,120,196,132,2.8]],5],
 ['Push gently and it tents. Use echo here: bicaval for high or low, short axis for front or back, four chamber for height above the valve.',[186,134,1.6],[['t',1,.4,2.4]],[['tenting',292,206,218,142,1.8]],5.2],
 ['Advance the needle slowly. The tenting releases once you are across.',[190,136,1.7],[['n',1,.4,1.4],['ho',3,1.5,1.7],['t',.1,1.5,2]],[['needle in the left atrium',282,204,216,142,2]],4],
 ['Confirm the left atrium before the dilator goes: left atrial pressure, red blood, or contrast or bubbles on echo.',[180,138,1.5],[['bl',1,.3,1.2]],[['red blood back',90,212,160,146,1.2]],4.6],
 ['Then bring the dilator and sheath in 1 to 2 cm, and take the needle out.',[190,134,1.4],[['bl',0,0,.4],['ho',7,.4,1.4],['t',0,.4,1.4],['ad',1,.4,2],['n',0,2.2,3]],[['sheath across',286,206,226,146,2]],4.2],
 ['Wire to the left upper pulmonary vein, not the appendage. Full heparin, for an ACT of 250 to 300.',[210,110,1.1],[['pv',1,.4,2.8]],[['left upper pulmonary vein',250,20,326,40,2.4]],5.2]]};
// PFO: two flaps that overlap but don't seal
const flaps=(g,o)=>{const w=[[9,'#6d2a2c'],[6.6,'#e3a196'],[2.6,'#f7d8cd']];g.lineCap='round';for(const [k,c] of w){g.beginPath();g.moveTo(SX-2,84);g.quadraticCurveTo(SX-5,110,SX-5,142);g.lineWidth=k*1.5;g.strokeStyle=c;g.stroke();g.beginPath();g.moveTo(SX,180);g.quadraticCurveTo(SX+4,150,SX+6+o*13,112);g.lineWidth=k*.85;g.strokeStyle=c;g.stroke()}};
const closer=asd=>({scene(g,d,s,cam,dt){view(g,cam);atria(g,s,SEP.pfo);const yc=asd?132:126,X=SX+(asd?0:1),H=asd?21:0;if(asd)fossa(g,0,yc,H);else flaps(g,mix(s.op,-.25,s.sq));
  if(s.lk>.03){const u=ph(s.T);for(let i=0;i<13;i++){const q=(s.T*.6+i/13)%1,o=Math.sin(i*2.7);if(asd)cell(g,mix(SX+46,SX-56,q),yc+o*mix(20,13,Math.sin(q*PI)),PI,'r',1,s.lk*Math.sin(q*PI));else{const x=mix(SX-34,SX+44,q);cell(g,x,q<.45?mix(168,140,q/.45):mix(140,100,(q-.45)/.55)+o*3,-.7,'b',.95,s.lk*Math.sin(q*PI))}}}
  const Y=yc,far=mix(150,X+44,s.sh);if(s.wi>.01)pipe(g,[[92,300],[92,Y+90],[96,Y+44],[126,Y+18],[X-8,Y+(asd?0:8)],[X+10,Y-(asd?0:12)],[mix(X+12,292,s.wi),mix(Y-10,74,s.wi)],[mix(X+14,380,s.wi),mix(Y-10,20,s.wi)]],2.8,STEEL);
  const gap=asd?4:5.5,dx=s.pl*0,L=s.l,R=s.r,px=mix(X+34,X,s.pl);if(L>.01)discs(g,px,Y,L,R,asd?H-1:4,asd?40:36,gap);
  if(s.cb>.01){const e=px-gap-8;pipe(g,[[92,300],[92,Y+90],[96,Y+44],[122,Y+(s.rl>.5?18:16)],[mix(e,140,s.rl),Y+1+s.rl*8],[mix(e+2,150,s.rl),Y+s.rl*4]],2.6,STEEL)}
  if(s.sh>.01&&s.shx<.98){const e=mix(X+40,X-34,s.shx);pipe(g,[[92,300],[92,Y+90],[96,Y+44],[124,Y+17],[e-14,Y+(asd?0:1)],[e,Y]].map((p,i)=>i<4?p:[mix(130+i,p[0],s.sh),p[1]]),asd?12:10,TEAL)}
  edge(g)},z:{wi:0,sh:0,shx:0,l:0,r:0,pl:0,sq:0,lk:1,op:1,cb:0,rl:0},k:asd?[
 ['A defect in the thin central septum. Blood shunts from left to right, and the right heart carries the extra volume.',[190,132,1.25],[],[['left atrium',296,196,262,160,.3],['the hole',84,84,186,124,.6]],4.4],
 ['Wire through the hole into the left upper pulmonary vein, then the sheath over it.',[190,130,1.1],[['wi',1,.3,2],['sh',1,1.8,3.4]],[['sheath',290,204,224,136,3]],4.8],
 ['Open the left disc in the left atrium.',[196,132,1.35],[['wi',0,.1,.8],['cb',1,.9,1],['l',1,1,2.6]],[['left disc',300,196,236,150,2.2]],4],
 ['Pull back until the left disc lies flat on the septum. The waist sits in the hole.',[190,132,1.5],[['shx',.55,.4,2.2],['pl',1,.4,2.2],['lk',.3,1.8,2.6]],[['left disc on the septum',282,206,200,152,2.2]],4.2],
 ['Draw the sheath back and the right disc opens. The septum is now held between them.',[188,132,1.5],[['shx',1,.2,1.4],['r',1,.8,2.2],['lk',0,1.8,2.6]],[['right disc',84,84,178,112,2]],4],
 ['Check every rim, the valves and the veins on echo, with the cable still on. Then unscrew the cable and release.',[188,132,1.3],[['rl',1,2,3.6],['cb',0,3.6,4]],[['cable off',76,206,142,146,3]],5.4]]:[
 ['A flap that never fused. When right-sided pressure rises, as with a cough, it opens and lets blood, or a clot, across.',[190,130,1.35],[['op',.3,1.2,2],['op',1.1,2.4,3.2]],[['flap',290,92,206,116,.5],['right to left',80,206,176,152,1]],5],
 ['Wire through the gap into the left upper pulmonary vein, then the sheath over it.',[190,126,1.12],[['wi',1,.3,2],['sh',1,1.8,3.4]],[['sheath',290,204,224,130,3]],4.8],
 ['Open the left disc in the left atrium.',[196,128,1.4],[['wi',0,.1,.8],['cb',1,.9,1],['l',1,1,2.6]],[['left disc',300,192,236,146,2.2]],4],
 ['Pull back until it lies flat against the septum.',[190,128,1.55],[['shx',.55,.4,2.2],['pl',1,.4,2.2],['sq',.6,1.4,2.4]],[['flat on the septum',286,204,206,152,2]],3.8],
 ['Draw the sheath back and the right disc opens. The two flaps are pressed together.',[188,128,1.55],[['shx',1,.2,1.4],['r',1,.8,2.2],['sq',1,1.6,2.4],['lk',0,1.6,2.4]],[['right disc',84,84,178,108,2]],4],
 ['Check on echo with the cable still on: a disc on each side, with the septum between them. Then unscrew the cable and release.',[188,128,1.3],[['rl',1,2,3.6],['cb',0,3.6,4]],[['cable off',76,206,142,142,3]],5.4]]});

// ---- the mitral valve, seen like the echo view through the outflow tract. Left atrium above, ventricle below
const ML=[118,132],MR=[246,132],LAm=new Path2D('M118 132C96 120 70 98 66 66C62 34 80 4 118 -40H262C296 0 304 30 296 66C290 98 268 120 246 132Z'),LVm=new Path2D('M118 132C92 150 78 200 84 300H300C304 206 284 152 246 132Z');
const mitBg=off(g=>{flesh(g);space(g,LVm,RED);space(g,LAm,RED);g.fillStyle=grad(g,0,0,WD,HT,...RED);g.save();g.beginPath();g.rect(122,120,120,24);g.clip();g.fillRect(122,120,120,24);g.restore();for(const [x,y] of ([[112,132],[252,132]])){g.beginPath();g.ellipse(x,y,9,7,0,0,TAU);g.fillStyle='#ecc7a4';g.fill();g.strokeStyle='#8a5a44';g.stroke()}});
const leaflet=(g,h,c,t)=>{g.lineCap='round';g.lineJoin='round';for(const [w,k] of [[8.4,'#7a3f36'],[6,'#f0d3bb'],[2.2,'#fff3e6']]){g.beginPath();g.moveTo(...h);g.quadraticCurveTo(...c,...t);g.lineWidth=w;g.strokeStyle=k;g.stroke()}};
const TE={z:{gx:0,cy:-60,cx:180,ar:0,gr:0,ca:0,mr:1,rl:0,ad:0},scene(g,d,s,cam,dt){view(g,cam);g.drawImage(mitBg(),-40,-30,WD+80,HT+60);const u=ph(s.T),q=u<.42?Math.min(1,Math.sin(u/.42*PI)*1.7):0,o=1-q;// q: ventricle squeezing, valve closed
  drift(g,s,LAm,26,80,-10,286,120,'r',4);drift(g,s,LVm,30,96,146,290,270,'r',6);
  const C=s.cx,cl0=s.ca,cy=s.cy,A=[mix(mix(184,150,o),C-3.5,cl0),mix(mix(146,186,o),cy-12,cl0)],flail=s.mr*q,B=[mix(mix(mix(186,214,o),196,flail),C+3.5,cl0),mix(mix(mix(147,184,o),108,flail),cy-12,cl0)];
  // cords, then leaflets. The one to the back leaflet has torn
  g.lineWidth=1.3;g.strokeStyle='#f3dccb';for(const [t,p,tn] of [[A,[128,232],0],[[mix(ML[0],A[0],.6),mix(ML[1],A[1],.6)+4],[122,236],0],[[mix(MR[0],B[0],.55),mix(MR[1],B[1],.55)+4],[250,236],0],[B,[244,232],1]]){g.beginPath();if(tn&&cl0<.5){g.moveTo(...B);g.quadraticCurveTo(B[0]+6,B[1]+8,B[0]+3+q*4,B[1]+(flail>.3?-12:16));g.stroke();g.beginPath();g.moveTo(...p);g.quadraticCurveTo(p[0]-8,p[1]-14,p[0]-4,p[1]-24)}else{g.moveTo(...t);g.lineTo(...p)}g.stroke()}
  for(const x of [124,250]){g.beginPath();g.moveTo(x-17,300);g.quadraticCurveTo(x-13,232,x,228);g.quadraticCurveTo(x+13,232,x+17,300);g.fillStyle='#a8473f';g.fill();g.strokeStyle='#e2a298';g.lineWidth=1.5;g.stroke()}
  leaflet(g,ML,[mix(150,136,o),mix(130,166,o)],A);leaflet(g,MR,[mix(mix(218,234,o),222,flail),mix(mix(132,166,o),108,flail)],B);
  const jet=q*s.mr;if(jet>.05){const r=rnd(977);for(let i=0;i<44;i++){const v=(s.T*(1.5+r()*1.2)+r())%1,a=-PI/2-.34+(r()-.5)*.62,z=r();cell(g,188+(z-.5)*10+Math.cos(a)*v*122,124+Math.sin(a)*v*108,a+z,'r',1.05,jet*(1-v)*1.15)}}
  if(o>.5)for(let i=0;i<12;i++){const v=(s.T*1.1+i/12)%1,sd=i%2?1:-1,w=mix(16,cl0>.5?26:10,1);cell(g,183+sd*w*(cl0>.5?1:Math.abs(Math.sin(i))),mix(96,212,v),PI/2,'r',1,(o-.5)*1.4*Math.sin(v*PI))}
  // the guide comes through the septum from the right atrium; the clip hangs below it
  if(s.gx>.01){const e=mix(-30,128,s.gx);pipe(g,[[-60,64],[0,58],[Math.min(e,60),50],[e,46]],15,NAVY);if(cy>-40&&s.gx>.95&&s.rl<.99){const y0=cy-30*(1-s.rl*0)-s.rl*50;pipe(g,[[120,46],[144,45],[C-14,50],[C,66],[C,Math.max(74,y0)]],7,GREY)}}
  if(cy>-40){const a=s.ar*1.02;g.save();g.translate(C,cy);if(s.rl<.5)pipe(g,[[0,-32],[0,-20],[0,-10]],5,STEEL);for(const e of [-1,1]){g.save();g.rotate(e*mix(.07,a+.07,1));g.beginPath();g.roundRect(-3+e*2.6,-25,6,27,3);g.fillStyle=grad(g,-4,0,8,0,'#7d8791','#f2f5f7','#87919b');g.fill();g.lineWidth=1.1;g.strokeStyle='#2c3339';g.stroke();g.restore();// gripper: up, then down on the leaflet
    const ga=mix(.06,Math.max(.02,a-.17),s.gr);g.save();g.rotate(e*ga);g.beginPath();g.moveTo(e*1.4,-4);g.lineTo(e*1.4,-22);g.lineWidth=2.4;g.strokeStyle='#ffd166';g.stroke();g.restore()}g.beginPath();g.arc(0,0,5,0,TAU);g.fillStyle='#c4ccd3';g.fill();g.strokeStyle='#2c3339';g.stroke();g.restore()}
  edge(g)},
 k:[
 ['A ruptured chord leaves the posterior leaflet flail, and it prolapses into the left atrium. Blood regurgitates with every beat.',[182,124,1.12],[],[['flail leaflet',296,66,206,112,.6],['leak',104,22,166,66,1],['ventricle',182,246,182,206,.4]],5],
 ['The guide crosses the septum high and back, 4 to 4.5 cm above the valve. Steer the clip down, clear of the appendage.',[170,104,1.05],[['gx',1,.3,1.8],['cy',84,1.8,3.6]],[['guide',52,96,60,58,1.6],['clip',262,40,186,76,3.2]],5.4],
 ['Open the arms and line them up square to the closure line on the 3D view.',[180,112,1.35],[['ar',1,.5,2]],[['arms',290,66,202,72,1.8]],4],
 ['Cross into the ventricle with the arms open.',[182,140,1.25],[['cy',206,.4,2.6]],[['below the leaflets',292,218,200,200,2.4]],4],
 ['Pull back until both leaflets rest on the arms, then drop the grippers.',[184,142,1.55],[['cy',176,.4,2],['ca',1,1.4,2.4],['gr',1,2.4,3]],[['gripper',292,140,196,160,2.8]],4.4],
 ['Close the clip, and confirm insertion of both leaflets before release.',[184,136,1.45],[['ar',.06,.4,2.2],['cy',166,.4,2.2],['mr',.08,.8,2.2]],[['leaflets held together',292,196,192,156,2]],4.8],
 ['Recheck the leak, pulmonary vein flow, left atrial pressure, gradient and valve area. If satisfactory, release. The valve now opens on both sides of the clip.',[182,126,1.12],[['rl',1,2.2,3.8],['gx',0,3.6,5]],[['blood passes on both sides',286,222,212,184,3.6]],7]]};

// ---- the left atrial appendage
const LAA=new Path2D('M-50 -40H150C190 0 196 40 196 78C200 88 214 90 232 86C262 78 292 62 318 72C334 80 326 98 308 104C330 108 346 126 332 142C320 154 302 146 290 140C296 158 284 172 264 168C240 164 214 160 198 166C196 210 176 260 140 300H-50Z');
const laaBg=off(g=>{flesh(g);space(g,LAA,RED)});
const WT={z:{sh:0,pt:0,ex:0,ctr:0,dv:0,op:0,tug:0,rl:0,shx:0,gw:0},scene(g,d,s,cam,dt){view(g,cam);g.drawImage(laaBg(),-40,-30,WD+80,HT+60);drift(g,s,LAA,46,-10,0,190,250,'r',3);const seal=cl((s.op-.75)/.25);
  g.save();g.clip(LAA);if(s.ctr>.02){g.globalAlpha=s.ctr*.75;const f=g.createRadialGradient(262,116,8,262,116,84);f.addColorStop(0,'#26080b');f.addColorStop(1,'rgba(38,8,11,0)');g.fillStyle=f;g.fillRect(170,40,190,150);g.globalAlpha=1}if(seal<1){const r=rnd(12);for(let i=0;i<20;i++){const a=r()*TAU,q=s.T*(.3+r()*.3);cell(g,mix(210,314,r())+Math.sin(q+a)*7,mix(82,154,r())+Math.cos(q+a)*6,a,'r',.9,.6*(1-seal))}}g.restore();
  const tx=s.tug*Math.sin(s.T*5)*3,X=208+tx,Y=126;
  if(s.pt>.01&&s.dv<.01){const e=mix(120,284,s.pt);pipe(g,[[-60,176],[20,166],[100,146],[Math.min(e,190),128],[e-8,122],[e,116],[e+6,106],[e-3,99],[e-9,107]],5,GREY)}
  // the device opens from its far end as the sheath draws back: a ball first, then full
  if(s.dv>.01){const o=s.op,rr=mix(7,37,ez(o)),L=mix(66,48,ez(o));g.save();g.translate(X,Y);g.rotate(PI/2);g.translate(0,0);
   const R=y=>{const v=cl(-y/L);const full=rr*(v<.22?mix(.93,1,v/.22):v<.6?1:mix(1,.52,((v-.6)/.4)**1.6));const edgeY=-mix(L*1.02,-22,s.ex);return mix(6.5,full,ez(cl((edgeY-y)/16)))};
   mesh(g,0,0,-L,R,6,14,{w:2.2,c:'#c9d2d9'});if(o>.25){g.save();g.globalAlpha=.9*cl((o-.25)/.4);g.beginPath();const W=R(-2);g.moveTo(-W,-L*.42);g.quadraticCurveTo(-W*1.02,2,0,4);g.quadraticCurveTo(W*1.02,2,W,-L*.42);g.quadraticCurveTo(0,-L*.3,-W,-L*.42);g.fillStyle=grad(g,-W,0,W,0,'#d3d8dc','#ffffff','#c6ccd1');g.fill();g.strokeStyle='#7b858e';g.lineWidth=1;g.stroke();g.restore()}
   if(s.gw>.02){g.globalAlpha=s.gw;g.beginPath();g.moveTo(-41,-3);g.quadraticCurveTo(0,11,41,-3);g.lineWidth=7;g.strokeStyle='#e2a298';g.stroke();g.lineWidth=3;g.strokeStyle='#f7d8cd';g.stroke();g.globalAlpha=1}g.restore();
   if(s.rl<.99){const e=mix(X-3,120,s.rl);pipe(g,[[-60,176],[20,166],[100,mix(146,152,s.rl)],[e-16,mix(129,146,s.rl)],[e,mix(126,142,s.rl)]],3,STEEL)}}
  if(s.sh>.01&&s.shx<.98){const e=mix(mix(-40,270,s.sh),mix(270,150,s.ex),cl(s.dv*2))-s.shx*200;pipe(g,[[-60,176],[Math.min(20,e-60),166],[Math.min(100,e-30),146],[e-20,mix(134,125,cl(e/200))],[e,mix(130,124,cl(e/200))]],13,TEAL)}
  edge(g)},
 k:[
 ['Cross the septum low and back, which lines you up with the appendage. ACT at least 200 to 300. Exclude thrombus before you start.',[190,124,1.02],[],[['left atrium',80,60,90,110,.3],['appendage',286,212,270,150,.5]],5],
 ['Go into the appendage over a pigtail, which is atraumatic to its thin wall. Then bring the sheath in.',[220,124,1.25],[['pt',1,.4,2],['sh',1,2,3.8]],[['pigtail',300,52,286,100,1.8],['sheath',110,206,176,134,3.4]],5.2],
 ['A small contrast injection shows its shape. Measure the widest opening at 0, 45, 90 and 135 degrees on TEE.',[232,122,1.4],[['ctr',1,.4,1.4],['ctr',0,3,4]],[['widest opening',94,72,198,96,.8]],4.6],
 ['Pigtail out, device in. Draw the sheath back and the far end opens into a ball.',[232,124,1.45],[['pt',0,.1,.8],['dv',1,.9,1],['ex',.42,1.2,2.8],['op',.42,1.2,2.8]],[['ball',300,56,254,106,2.4]],4.6],
 ['Keep unsheathing, holding the device still. It opens to fill the ostium of the appendage.',[222,124,1.4],[['ex',1,.3,2.4],['op',1,.3,2.6]],[['widest part at the opening',96,60,204,92,2.4]],4.4],
 ['PASS before you release. Position: at or just past the opening. Anchor: tug gently, and both move together.',[216,124,1.4],[['tug',1,1.4,1.8],['tug',0,3.6,4]],[['gentle tug',82,190,150,136,1.6,4]],5.2],
 ['Size: compressed 10 to 30%. Seal: every lobe covered, with no leak over 5 mm.',[232,124,1.4],[],[['lobe covered',300,206,286,150,.6]],4.4],
 ['Then unscrew the cable and release. Over the next weeks, tissue grows across the face.',[206,124,1.2],[['rl',1,.4,1.8],['shx',1,.6,2],['gw',1,2.8,5]],[['tissue covers it',94,70,200,110,4]],6.4]]};

// ---- PE thrombectomy, inside the beating heart from heartcut.js
const PEv=()=>{const H=window.HEARTCUT;if(!H)return null;const C=H.path([[212,114],[186,109],[150,108],[96,112],[52,121]]);return{z:{w:0,c:0,as:0,cl:1,dl:0},scene(g,d,s,cam,dt){g.fillStyle='#0c0e10';g.fillRect(0,0,WD,HT);view(g,cam);H.scene(g,{p:mix(.55,1,1-s.cl),ch:[['RA',112,212],['RV',190,282]],d(g){const a=C.L*.36,b=mix(a,C.L*.98,s.cl);if(s.cl>.02){const w=q=>7.6*Math.min(1,(b-q)/16+.25);g.save();g.lineCap='round';for(const [k,c] of [[17,'#30070c'],[13.5,'#6b1520'],[6,'#8c2530']]){H.trace(g,C,a,b);g.lineWidth=k;g.strokeStyle=c;g.stroke()}const r=rnd(5);for(let i=0;i<30;i++){const q=mix(a,b,r()),[x,y]=H.at(C,q);g.beginPath();g.arc(x+(r()-.5)*8,y+(r()-.5)*10,1+r()*1.6,0,TAU);g.fillStyle=r()>.5?'rgba(170,60,66,.75)':'rgba(35,5,9,.8)';g.fill()}g.restore()}
   const P=H.V.pe;if(s.w>.01)H.tube(g,H.path([...P.filter((_,i)=>i%6==0),[120,110],[84,115],[52,122]]),2.4,'steel',0,s.w);if(s.c>.01){H.tube(g,P,12,'steel',0,s.c);if(s.dl>.02){const [x,y,t]=H.at(P,s.c*P.L);tip(g,x,y,t,16*s.dl,5,'#7fb0d8')}
    if(s.as>.02)for(let i=0;i<16;i++){const q=(s.T*1.1+i/16)%1,[x,y]=H.at(P,mix(P.L,P.L*.45,q)),r=rnd(i+2);g.save();g.globalAlpha=s.as*Math.min(1,q*6);if(i%2){g.beginPath();g.ellipse(x,y,4.6,3,i,0,TAU);g.fillStyle='#6b1520';g.fill();g.strokeStyle='#2c060a';g.lineWidth=.8;g.stroke()}else H.cell(g,x,y,0,'blue',1);g.restore()}}}},{T:s.T,u:s.T/1.05%1,bare:1},dt);edge(g)},
 k:[['A clot fills the right pulmonary artery. The right ventricle strains against it.',[176,190,.92],[],[['clot',62,40,92,113,.5]],4.2],
 ['Cross the tricuspid valve with an inflated balloon catheter, so nothing large passes between the chordae. Then position a stiff wire in a large lower-lobe branch.',[170,190,.95],[['w',1,.5,3.6]],[['wire past the clot',92,28,58,120,3.4]],6],
 ['Upsize to a 24F sheath and bring the large catheter up over the wire.',[176,170,1.05],[['dl',1,0,.1],['c',1,.4,3.4]],[['catheter',300,60,224,118,2.8]],5],
 ['Stop at the clot, close to it but not past it. Take the inner dilator out and confirm with a small injection.',[160,130,1.6],[['dl',0,.6,1.8]],[['close to the clot',92,56,158,107,1.6]],4.6],
 ['Aspirate forcefully with the large syringe. The clot comes back down the catheter. Return the blood through the filter.',[160,130,1.6],[['as',1,.5,.8],['cl',0,.8,3.4],['as',0,3.6,4.2]],[['clot coming out',290,60,204,114,1.4,3.8]],5.4],
 ['Stop when the pressures, oxygen and flow are better. Complete clearance of every branch is not the goal. Close with a stitch or preclose.',[172,190,.95],[['c',0,.6,2.6],['w',0,2,3.4]],[['flow is back',72,36,96,112,1.6]],6]]}};
const ST={bav:TAVR.bav,sapien:TAVR.sap,evolut:TAVR.evo,transseptal:TS,teer:TE,laao:WT,pfo:{...closer(false)},asd:{...closer(true)}},N={bav:'balloon aortic valvuloplasty',sapien:'a balloon-expandable aortic valve going in',evolut:'a self-expanding aortic valve going in',transseptal:'a transseptal puncture',teer:'a mitral clip',laao:'a left atrial appendage device',pfo:'PFO closure',asd:'ASD closure',pe:'large-bore PE thrombectomy'};
window.STRUCT={names:Object.keys(N),play:(box,k)=>{const d=k=='pe'?PEv():ST[k];if(d)run(box,d,'Animated drawing of '+N[k])}};
// each box plays by itself once it's on a page that's showing
const seen=new IntersectionObserver(e=>{for(const x of e)if(x.isIntersecting&&!x.target._on){x.target._on=1;seen.unobserve(x.target);STRUCT.play(x.target,x.target.dataset.st)}},{rootMargin:'200px'});
window.STRUCT.scan=()=>document.querySelectorAll('.dv[data-st]').forEach(b=>b._on||seen.observe(b))}
