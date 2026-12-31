// ---- the right leg run-off, drawn like an angiogram seen from the front (outside of the leg on the left). Contrast is black, and bone is a little darker than muscle, as on a cine run.
// LEGF.M holds the named vessels: points, then width at the start and end. more.js uses the same points for tapping.
{const W=330,H=770,TAU=Math.PI*2,mix=(a,b,u)=>a+(b-a)*u,cl=u=>Math.max(0,Math.min(1,u)),rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
const M={
ao:[[[226,-10],[226,20],[225,48],[224,72]],15,13.5],
cia:[[[223,68],[214,86],[205,99],[197,113]],9.4,8.4],
iia:[[[197,113],[203,126],[207,140],[204,158]],6,4.4],
eia:[[[197,113],[186,132],[177,150],[162,168],[152,183]],7.6,7],
cfa:[[[152,183],[148,194],[146,212]],7.4,7.2],
pfa:[[[146,210],[137,220],[130,240],[127,270],[127,304],[131,340],[134,368]],5.4,1.5],
sfa:[[[146,210],[150,236],[156,276],[160,318],[159,352],[153,384],[148,404]],6,5],
pop:[[[148,404],[144,424],[143,448],[141,470],[140,484]],5.2,4.4],
ata:[[[140,482],[133,487],[127,496],[124,516],[122,560],[121,610],[123,654],[129,690]],3.3,2.1],
tpt:[[[140,482],[141,494],[142,506]],4,3.6],
per:[[[142,505],[138,518],[134,545],[132,590],[131,634],[132,668]],2.9,1.2],
pta:[[[142,505],[149,520],[154,550],[156,600],[155,646],[153,684],[154,704]],3,2.2],
dp:[[[129,690],[132,708],[135,722],[137,736],[142,744],[150,740],[156,724],[154,704]],2.1,1.3]};
// smooth curve through points, one every 2 units, with a width at each
const spline=(P,a,b)=>{const o=[],n=P.length;for(let i=0;i<n-1;i++){const p=P[Math.max(0,i-1)],q=P[i],r=P[i+1],s=P[Math.min(n-1,i+2)],k=Math.max(2,Math.round(Math.hypot(r[0]-q[0],r[1]-q[1])/2));for(let j=0;j<k;j++){const t=j/k,f=d=>.5*(2*q[d]+(r[d]-p[d])*t+(2*p[d]-5*q[d]+4*r[d]-s[d])*t*t+(3*q[d]-p[d]-3*r[d]+s[d])*t*t*t);o.push([f(0),f(1)])}}o.push([...P[n-1]]);o.forEach((p,i)=>p.push(mix(a,b,i/(o.length-1))));return o};
const Q=[];// every vessel, main and small
const add=(P,a,b)=>Q.push(spline(P,a,b));
Object.values(M).forEach(m=>add(...m));
// the other leg's iliacs, running off the edge, and named side branches
[[[[225,68],[236,88],[247,104],[254,116]],9.2,8.2],[[[254,116],[250,132],[246,148],[250,162]],5.8,4],[[[254,116],[268,136],[280,154],[296,176],[304,204]],7.4,7],[[[304,204],[301,240],[296,290],[293,335],[297,400],[310,460],[340,520]],5.8,4.6],[[[304,204],[314,220],[320,250],[322,300]],5,2.4],
[[[222,34],[214,46],[211,66],[216,88],[222,108]],2.6,1.1],// inferior mesenteric
[[[205,140],[192,138],[172,130],[150,122],[132,124]],3.6,1.2],[[[172,130],[160,140],[146,144]],1.8,.8],[[[204,156],[196,172],[186,188],[180,204]],3,1.2],[[[204,156],[211,170],[212,184],[204,198]],2.4,.9],[[[207,140],[216,150],[221,166]],2,.8],// gluteal, obturator, pudendal
[[[156,177],[166,168],[176,148],[182,122],[185,98]],1.7,.7],[[[153,181],[140,170],[122,152],[108,134]],1.6,.7],// inferior epigastric, deep circumflex iliac
[[[134,226],[120,226],[106,220],[96,210]],2.6,.9],[[[122,227],[112,240],[106,268],[106,306],[112,350],[118,392]],2.4,.8],[[[137,221],[150,222],[162,230],[168,244]],2.2,.8],// lateral and medial circumflex femoral
[[[129,256],[118,266],[110,282]],1.8,.7],[[[127,284],[116,296],[108,312]],1.7,.6],[[[128,314],[118,326],[112,342]],1.5,.6],[[[129,268],[140,282],[146,302]],1.4,.5],
[[[158,362],[166,378],[172,398],[174,420]],1.8,.7],// descending genicular
[[[146,414],[158,412],[170,420],[174,434]],1.7,.7],[[[146,414],[132,412],[118,420],[114,434]],1.7,.7],[[[142,452],[154,456],[166,462],[172,452]],1.5,.6],[[[142,452],[130,456],[118,460],[114,450]],1.5,.6],// geniculates
[[[143,440],[150,460],[156,488],[158,520]],1.9,.6],[[[143,440],[134,462],[130,490],[130,522]],1.8,.6],// surals
[[[132,664],[126,674],[120,688]],1.2,.6],[[[132,668],[142,674],[153,680]],1.2,.8],[[[154,702],[146,716],[138,730],[130,742]],1.7,.9],[[[129,692],[120,704],[118,722]],1.2,.5]].forEach(a=>add(...a));
// small muscle branches, grown at random (but the same every time)
{const r=rnd(29),grow=(x,y,a,l,w,k)=>{const P=[[x,y]];let c=(r()-.5)*.5;for(let i=0;i<l;i+=5){a+=c*.16+(r()-.5)*.42;x+=Math.cos(a)*5;y+=Math.sin(a)*5;P.push([x,y]);if(k&&r()<.17)grow(x,y,a+(r()>.5?1:-1)*(.4+r()*.5),l*.5,w*.65,k-1)}if(P.length>2)add(P,w,.35)};
const along=(k,n,l,w,s)=>{const P=spline(...M[k]);for(let i=0;i<n;i++){const p=P[Math.floor((i+.5+(r()-.5)*.7)/n*(P.length-3))],d=(s||(i%2?1:-1));grow(p[0],p[1],Math.PI/2-d*(.35+r()*.6),l*(.6+r()*.7),w*(.7+r()*.6),2)}};
for(let i=0;i<4;i++)for(const d of[-1,1])grow(226+d*6,6+i*17,Math.PI/2-d*1.25,34,1.3,1);
along('iia',6,34,1.2);along('pfa',8,42,1.1);along('sfa',8,30,.8);along('pop',5,28,.8);along('ata',8,20,.6);along('per',7,18,.6);along('pta',7,18,.6);along('dp',5,12,.6,1);
for(const [x,y] of [[106,290],[108,330],[96,212],[134,124],[112,342],[174,420],[158,520],[130,520]])for(let i=0;i<2;i++)grow(x,y,Math.PI/2+(r()-.5)*2,24,.8,1)}
Q.sort((a,b)=>a[0][2]-b[0][2]);
const shade=w=>{const v=Math.round(mix(128,14,cl(w/6)**.55));return`rgb(${v},${v},${v+2})`};
const vessels=g=>{g.lineCap='round';g.lineJoin='round';for(const pass of[0,1])for(const P of Q)for(let i=0;i<P.length-1;i++){const w=(P[i][2]+P[i+1][2])/2;g.beginPath();g.moveTo(P[i][0],P[i][1]);g.lineTo(P[i+1][0],P[i+1][1]);if(pass){g.strokeStyle=shade(w);g.lineWidth=w}else{g.strokeStyle='rgba(60,62,66,.13)';g.lineWidth=w+2}g.stroke()}};
// bones: soft shapes with a denser rim
const B=['M80 96C92 74 128 66 158 80C176 90 186 104 196 108C186 128 172 144 164 160C172 176 186 182 200 190C214 196 216 208 204 212C190 214 176 208 168 212C160 226 146 230 136 222C120 214 108 200 112 184C100 160 78 128 80 96Z','M196 86C212 78 240 78 258 86C260 116 246 156 228 176C210 158 194 118 196 86Z',
'M330 74C300 70 276 88 258 106C268 128 282 146 288 160C282 176 266 184 252 190C240 196 238 208 250 212C264 214 276 208 284 212C296 226 312 228 330 218Z',
'M147 182C156 188 157 204 149 212C141 220 130 218 124 212C120 222 122 232 125 242C130 290 140 350 146 386C150 404 172 408 174 424C174 438 162 444 152 440C146 436 140 436 134 440C124 444 112 438 112 426C112 410 124 404 125 388C120 340 112 290 107 246C102 232 96 220 94 208C96 196 108 194 113 202C122 198 126 192 129 186C134 178 142 178 147 182Z',
'M112 450C126 444 160 444 174 450C176 462 166 474 162 490C156 540 156 610 162 670C166 684 166 696 158 698C148 692 138 692 130 694C126 684 130 674 134 660C140 600 138 540 130 490C126 474 110 464 112 450Z','M112 466C118 460 126 464 124 476C121 500 120 560 122 640C124 664 128 684 122 702C116 708 110 700 112 688C112 640 110 540 110 490Z',
'M124 698C136 690 154 692 164 700C168 716 166 730 162 740C150 746 134 746 122 742C116 728 116 708 124 698Z'],EX=['M160 414C160 424 152 430 144 430C136 430 130 422 130 414C130 404 137 399 145 399C153 399 160 404 160 414Z',...[120,130,140,150,160].map((x,i)=>`M${x-4} 744L${x-5+(i-2)*1.4} 774H${x+4+(i-2)*1.4}L${x+4} 744Z`),...[0,1,2].map(i=>`M208 ${-4+i*31}C216 ${-7+i*31} 236 ${-7+i*31} 244 ${-4+i*31}C240 ${6+i*31} 240 ${12+i*31} 245 ${21+i*31}C236 ${24+i*31} 216 ${24+i*31} 207 ${21+i*31}C212 ${12+i*31} 212 ${6+i*31} 208 ${-4+i*31}Z`)];
const bones=g=>{const lim=new Path2D('M60 -10H345V640C306 560 292 440 278 350C262 280 246 236 224 232C204 262 200 330 194 380C192 420 192 450 190 480C188 540 178 620 174 690C178 720 176 748 172 790H108C102 740 102 700 106 660C94 600 88 540 90 480C92 430 82 380 72 320C58 250 52 160 60 -10Z');g.fillStyle='#e9ebec';g.fillRect(0,0,W,H);g.save();g.shadowColor='rgba(120,124,130,.9)';g.shadowBlur=16;g.fillStyle='#c6c9cc';g.fill(lim);g.restore();
 for(const d of[...B,...EX]){const p=new Path2D(d);g.fillStyle='rgba(96,102,110,.3)';g.fill(p);g.save();g.clip(p);for(const[w,a]of[[9,.1],[5,.14],[2.2,.24]]){g.lineWidth=w;g.strokeStyle=`rgba(64,70,78,${a})`;g.stroke(p)}g.restore()}
 const r=rnd(3);for(let i=0;i<900;i++){const x=95+r()*90,y=180+r()*560;g.strokeStyle=r()>.5?'rgba(255,255,255,.05)':'rgba(40,45,50,.045)';g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*5,y+8+r()*12);g.stroke()}};
const layer=(k,f)=>{const c=document.createElement('canvas');c.width=W*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);f(g);return c};
let LV,LB,LS;
const film=(cv,sub,u)=>{const k=2.4;if(!LV){LV=layer(k,vessels);LB=layer(k,bones);LS=layer(k,g=>{g.fillStyle='#dcdedf';g.fillRect(0,0,W,H);for(const d of[...B,...EX]){const p=new Path2D(d);g.lineWidth=1.2;g.strokeStyle='rgba(255,255,255,.4)';g.stroke(p);g.save();g.translate(.7,.7);g.strokeStyle='rgba(120,124,128,.13)';g.stroke(p);g.restore()}});
  for(const c of[LB,LS]){const g=c.getContext('2d'),r=rnd(8);for(let i=0;i<26000;i++){g.fillStyle=r()>.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.045)';g.fillRect(r()*W,r()*H,.9,.9)}}}
 if(cv.width!=LV.width){cv.width=LV.width;cv.height=LV.height}const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,cv.width,cv.height);g.drawImage(LV,0,0);
 // contrast running down the leg: u is how far it has got, 0 to 1
 if(u<1){const y=(mix(-60,H+90,u))*k,m=g.createLinearGradient(0,y-80*k,0,y);m.addColorStop(0,'#000');m.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-in';g.fillStyle=m;g.fillRect(0,0,cv.width,cv.height)}
 g.globalCompositeOperation='destination-over';g.drawImage(sub?LS:LB,0,0);g.globalCompositeOperation='source-over'};
window.LEGF={W,H,M,film,d:k=>spline(...M[k]).filter((_,i,a)=>i%3==0||i==a.length-1).map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')}}
