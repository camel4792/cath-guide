// ---- The Medtronic 5392 dual-chamber box, as an option on the Pacing box page (Andrew's lab uses it; he asked, 2027-01-01).
// Stands alone, and loads after tvpbox.js: it puts a choice of box at the top of that page and hides the parts that belong to the other one.
// The controls, steps, limits and start-up values are from the 5392 technical manual. The drawing is our own, in the app's style, not a copy of the product.
// The model: a heart (HT) with its own P waves, conduction and escape, and a pacer timed from the last ventricular event, as in the manual. The mode isn't stored: it follows from the outputs, sensitivities and tracking (mode()), as on the real box.
{const $=i=>document.getElementById(i),pg=$('pbox');if(pg){const IN=pg.querySelector('.in'),old=[...IN.children];
const rg=(a,b,s)=>{const o=[];for(let x=a;x<=b+1e-6;x+=s)o.push(+x.toFixed(1));return o},OFF=0,AS=99;
const outs=m=>[OFF,.1,.2,.3,.4,.6,.8,...rg(1,5,.5),...rg(6,m,1)],L={rate:[...rg(30,50,5),...rg(52,100,2),...rg(105,170,5),...rg(176,200,6)],ao:outs(20),vo:outs(25),as:[...rg(.4,.8,.1),...rg(1,2,.2),2.5,3,...rg(4,10,1),AS],vs:[.8,1,1.5,2,2.5,3,...rg(4,10,1),...rg(12,20,2),AS],tr:[0,1],av:rg(20,300,10),ur:rg(80,230,10)};
const ACAP=1.5,VCAP=.8,AMV=2.5,VMV=8;// capture thresholds in mA, and P and R wave sizes in mV
const HT={slow:{n:'Complete heart block, 35',p:78,e:35},own:{n:'Own rhythm, 60',p:60,c:1},brady:{n:'Sinus bradycardia, 40',p:40,c:1},none:{n:'No rhythm underneath',p:78}};
const NOM=()=>({on:1,rate:80,ao:10,vo:10,as:.5,vs:2,tr:1,av:0,ur:0,lock:0,doo:0,ask:0,scr:'par',row:1,mrow:0});// av and ur at 0 mean automatic
let st={...NOM(),on:0,heart:'slow',wire:'v',noise:0,pause:0,msg:''},chg=0,sel='',gd='',gi=0;
const AVI=()=>st.av?st.av/1000:Math.min(250,Math.max(50,300-1.67*st.rate))/1000,UR=()=>st.ur||Math.max(110,Math.min(230,st.rate+30)),PV=()=>st.rate<=100?.3:st.rate<=150?.25:st.rate<=180?.23:.2;
const mode=()=>{const a=st.ao>0,v=st.vo>0;return a&&v?(st.as==AS&&st.vs==AS?'DOO':st.tr?'DDD':'DDI'):a?(st.as==AS?'AOO':'AAI'):v?(st.vs==AS?'VOO':'VVI'):'OOO'};
const MODES=['DDD','DDI','DOO','AAI','AOO','VVI','VOO','OOO'],setMode=m=>{const d=m[0]=='D',a=d||m[0]=='A',v=d||m[0]=='V',o=m[2]=='O';st.ao=a?st.ao||10:OFF;st.vo=v?st.vo||10:OFF;if(a)st.as=o?AS:st.as==AS?.5:st.as;if(v)st.vs=o?AS:st.vs==AS?2:st.vs;st.tr=m=='DDI'?0:1};
const ma=x=>x?`${x} mA`:'OFF',mv=x=>x==AS?'ASYNC':`${x} mV`;
const ROWS=[['as','A sensitivity',()=>st.ao?mv(st.as):'off'],['vs','V sensitivity',()=>st.vo?mv(st.vs):'off'],['av','A-V interval',()=>Math.round(AVI()*1000/10)*10+' ms'+(st.av?'*':'')],['ur','Upper rate',()=>mode()=='DDD'?UR()+(st.ur?'*':''):'off'],['tr','A tracking',()=>/DD[DI]/.test(mode())?(st.tr?'ON':'OFF'):'off'],['mode','Select a mode',()=>'Enter']];
// ---- what each part is
const PT={sock:['Sockets on top','<b>A is blue, V is white.</b> A transvenous wire in the right ventricle goes to V. Tip to negative, ring to positive. Push until it clicks, then tug gently.'],
lights:['Lights','<b>Green</b> flashes with each pulse the box sends. It does not mean the heart responded. <b>Blue</b> flashes when the box senses the patient’s own beat. One pair for A and one for V.'],
status:['Bottom of the upper screen','The mode, the battery and the lock. Look at the mode every time: the box starts in DDD, which isn’t what you want with a single ventricular wire.'],
rate:['RATE','30 to 200 a minute. Starts at 80. The A-V interval and upper rate follow it unless you set them yourself.'],
ao:['A OUTPUT','Strength of the atrial pulse, up to 20 mA. Starts at 10. <b>With only a ventricular wire, turn it down to OFF.</b> The mode then reads VVI.'],
vo:['V OUTPUT','Strength of the ventricular pulse, up to 25 mA. Starts at 10. Turned fully down it is OFF, and the ventricle isn’t paced at all.'],
doo:['DOO, the emergency key','Paces both chambers at once without sensing: A 20 mA, V 25 mA, at the current rate, or 80 if the box was off. <b>It works even when the box is locked or off.</b> Press Enter to leave it. The box goes to DDD and the outputs stay high, so reset the outputs and turn A off again.'],
pwr:['On and off','Hold it briefly to turn on. To turn off, press it once, then press Enter. If you don’t press Enter, it keeps pacing.'],
lock:['Lock','Stops changes. Pacing continues. The box also locks itself 60 seconds after the last change. Press it to unlock before you adjust anything. Pause doesn’t work while locked.'],
scr:['Lower screen','Where sensitivity and mode are set. Use the arrows to pick a line and the menu dial to change it. <b>A lower mV senses more.</b> An asterisk means it was set by hand.'],
menu:['Menu dial','Changes the highlighted line. For sensitivity, clockwise senses more (lower mV). Fully counterclockwise is ASYNC, which senses nothing.'],
up:['Arrows','Move up and down the lines on the lower screen.'],enter:['Enter','Opens or confirms the highlighted line. It also confirms turning off, and ends emergency pacing.'],
pause:['Pause','Hold it to stop pacing and sensing for up to 10 seconds and see the rhythm underneath. Here, one tap holds it. The manual prefers turning the rate down slowly while you watch the ECG, because Pause leaves the patient with no pacing at all.']};
// ---- guides: [words, what changes, heart, wire]. Words must match what the model then does
const V0={on:1,rate:80,ao:OFF,vo:5,as:.5,vs:2,tr:1,av:0,ur:0,lock:0,doo:0,ask:0,pause:0,noise:0,scr:'par',row:1};
const GD={set:['Set up for one wire',[
['Plug the cable into <b>V, the white socket.</b> Then turn the box on.',{...NOM(),on:0,noise:0,pause:0},'slow','v'],
['It starts in <b>DDD</b> at 80, with both outputs at 10 mA and V sensitivity at 2 mV. The atrial side is pacing with nothing attached.',{on:1}],
['Turn <b>A OUTPUT</b> all the way down to OFF. The mode now reads <b>VVI.</b>',{ao:OFF}],
['Check that a QRS follows every spike, and feel the pulse. Then find the threshold and set V OUTPUT to 2 to 3 times that number.',{vo:5}],
['Press the lock. Write down the mode, rate, output, sensitivity and wire depth.',{lock:1}]]],
cap:['Check capture',[
['Set the rate at least 10 above their own rhythm, so every beat is paced.',V0,'own','v'],
['Turn V OUTPUT down slowly. A QRS still follows every spike.',{vo:1}],
['Capture is lost. There are spikes with no QRS after them. Don’t stay here.',{vo:.6}],
['Turn it up until every spike has a QRS again. That number, 0.8 mA here, is the threshold. Under 1 mA is good.',{vo:.8}],
['Set V OUTPUT to 2 to 3 times the threshold. Many keep it no lower than 3 to 5 mA. Put the rate back and lock the box.',{vo:3,lock:1}]]],
sns:['Check sensing',[
['Only with a steady rhythm of their own. Set the rate at least 10 below it. Blue should flash on every beat.',{...V0,rate:45},'own','v'],
['Turn V OUTPUT to 0.1 mA, so a badly timed spike can’t capture.',{vo:.1}],
['On the lower screen, pick V sensitivity. Turn the menu dial counterclockwise until blue stops and green starts.',{vs:12}],
['Turn it clockwise until blue flashes on every beat again. That is the sensing threshold, 8 mV here.',{vs:8}],
['Set it to half of that or less, 4 mV here. Put the output back first, then the rate, and lock the box.',{vs:4,vo:3,rate:60,lock:1}]]],
und:['See the rhythm underneath',[
['The patient is paced at 80.',V0,'slow','v'],
['Turn RATE down slowly and watch. Their own rhythm appears once the box is slower than it is.',{rate:30}],
['Put the rate back. If they feel faint or have no rhythm, don’t wait.',{rate:80}]]],
loc:['Spikes, no QRS',[
['Failure to capture. Green flashes and spikes show, but no QRS follows.',{...V0,vo:.4},'slow','v'],
['Turn V OUTPUT all the way up, to 25 mA. Then find out why: the wire moved, high potassium, acidosis or a drug.',{vo:25}],
['Still no capture? Check the connections and battery, and start transcutaneous pacing while the wire is repositioned.',{}]]],
ous:['Spikes on their own beats',[
['Undersensing. The box can’t see their beats, so it fires on top of them. A spike on the T wave can start VT or VF.',{...V0,rate:50,vs:16},'own','v'],
['On the lower screen, lower the V sensitivity number. Blue flashes and the extra spikes stop.',{vs:2}]]],
ovr:['Pauses, no spikes',[
['Oversensing. The box counts noise as heartbeats and holds back. Blue flashes with no QRS on the monitor.',{...V0,vs:.8,noise:1},'none','v'],
['Raise the V sensitivity number. Pacing returns.',{vs:3}],
['If they have no rhythm and pacing still isn’t reliable, press <b>DOO.</b> Then look for a loose connection or a source of interference.',{ao:20,vo:25,as:AS,vs:AS,doo:1}]]],
emg:['Emergency',[
['Pacing has failed and there is no rhythm.',{...V0,vo:.1},'none','v'],
['Press <b>DOO.</b> It works even when locked. V goes to 25 mA with no sensing. Check for a pulse, not just spikes.',{ao:20,vo:25,as:AS,vs:AS,doo:1}],
['Once stable, press <b>Enter.</b> The box goes to <b>DDD,</b> not back to VVI, and the outputs stay at maximum.',{doo:0,as:.5,vs:2,tr:1}],
['Turn A OUTPUT to OFF, so the mode reads VVI. Recheck the threshold, set V OUTPUT, and lock the box.',{ao:OFF,vo:5,lock:1}]]],
ddd:['Two wires, DDD',[
['Wires in the atrium and the ventricle, usually after surgery. The sinus rate is 78 with complete heart block. With the rate at 60, the box senses each P wave and paces the ventricle after it.',{...V0,ao:10,vo:10,rate:60},'slow','av'],
['With the rate above the sinus rate, it paces both chambers.',{rate:90}],
['If the atrial rhythm is too fast to track, as in atrial fibrillation, turn A tracking OFF. That is DDI. It no longer follows the P waves.',{rate:60,tr:0,row:4}]]]};
// ---- the drawing: our own, laid out in the same order as the real controls
const A0=-135,pol=(x,y,r,a)=>[x+r*Math.sin(a*Math.PI/180),y-r*Math.cos(a*Math.PI/180)].map(v=>v.toFixed(1)).join(' ');
const DP={rate:[262,92,'RATE'],ao:[262,182,'A OUTPUT'],vo:[262,272,'V OUTPUT'],menu:[262,386,'MENU']},B=(k,l,x)=>`<g class="pt" data-eg="${k}" role="button" tabindex="0" aria-label="${l}">${x}</g>`;
const dial=k=>{const[x,y,n]=DP[k];let t='';for(let a=A0;a<=135;a+=27)t+=`<path d="M${pol(x,y,31,a)}L${pol(x,y,35,a)}" stroke="#aab4bd" stroke-width="1.6"/>`;return B(k,n+(k=='menu'?' dial':'')+'. Tap the left half to turn down, the right half to turn up.',`<circle cx="${x}" cy="${y}" r="42" fill="transparent"/>${t}<circle cx="${x}" cy="${y+2}" r="27" fill="#07090b"/><circle cx="${x}" cy="${y}" r="26" fill="url(#pbk)" stroke="#6c7780"/><g id="eg_k_${k}"><path d="M${x} ${y-23}V${y-10}" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/></g><text x="${x-38}" y="${y+5}" text-anchor="middle" class="tk">−</text><text x="${x+38}" y="${y+5}" text-anchor="middle" class="tk">+</text><text x="${x}" y="${y-39}" text-anchor="middle" class="tk">${n}</text>`)};
const key=(k,l,x,y,w,t,f)=>B(k,l,`<rect x="${x}" y="${y}" width="${w}" height="44" rx="10" fill="${f}" stroke="#aab4bd"/><text x="${x+w/2}" y="${y+27}" text-anchor="middle" class="tk w">${t}</text>`);
const led=(i,x,y,c)=>`<circle cx="${x}" cy="${y}" r="7.5" fill="#12171b" stroke="#6c7780"/><circle id="eg_l_${i}" cx="${x}" cy="${y}" r="6.5" fill="${c}" opacity=".12"/>`;
const row=(y,c,a)=>`<text x="34" y="${y}" class="tl w">${c}</text>${led(a+'p',62,y-5,'#54e07a')}${led(a+'s',100,y-5,'#4ea3ff')}<text x="192" y="${y+1}" text-anchor="end" class="eb" id="eg_v_${a}"></text>`;
const BOX=`<svg id="egs" viewBox="0 0 320 500" role="group" aria-label="A dual-chamber temporary pacing box with the Medtronic 5392’s controls">
<rect x="6" y="26" width="308" height="468" rx="22" fill="url(#pbc)" stroke="#7b868f" stroke-width="1.5"/>
${B('sock','Sockets: A is blue, V is white',`<rect x="66" y="2" width="188" height="42" fill="transparent"/><rect x="84" y="8" width="62" height="32" rx="7" fill="#2767b5" stroke="#cfd8df"/><text x="115" y="30" text-anchor="middle" class="tl w">A</text><rect x="174" y="8" width="62" height="32" rx="7" fill="#eef1f3" stroke="#8b959e"/><text x="205" y="30" text-anchor="middle" class="tl" style="fill:#111">V</text>`)}
${B('lights','Lights and readings',`<rect x="20" y="56" width="188" height="178" rx="10" fill="#050708" stroke="#6c7780"/><text x="34" y="84" class="tk">RATE</text><text x="192" y="92" text-anchor="end" class="eb" id="eg_v_r"></text><text x="62" y="113" text-anchor="middle" class="ts">pace</text><text x="101" y="113" text-anchor="middle" class="ts">sense</text>${row(144,'A','a')}${row(184,'V','v')}<path d="M28 202H200" stroke="#3a444c"/>`)}
${B('status','Mode, battery and lock',`<rect x="22" y="204" width="184" height="28" fill="transparent"/><text x="34" y="224" class="tl" id="eg_mode" style="fill:#ffd23f"></text><rect x="104" y="212" width="26" height="13" rx="2.5" fill="none" stroke="#aab4bd"/><path d="M132 216v5" stroke="#aab4bd" stroke-width="2"/><path d="M109 215v7M115 215v7M121 215v7" stroke="#54e07a" stroke-width="4"/><text x="192" y="224" text-anchor="end" class="tk" id="eg_lk"></text>`)}
${key('doo','DOO, emergency pacing',20,246,58,'DOO','#8f1d27')}${key('pwr','On or off',85,246,58,'On/Off','#2f6b3f')}${key('lock','Lock or unlock',150,246,58,'Lock','#3a4249')}
${B('scr','Lower screen',`<rect x="20" y="306" width="188" height="122" rx="10" fill="#050708" stroke="#6c7780"/><g id="eg_scr"></g>`)}
${key('up','Up arrow',20,438,42,'▲','#3a4249')}${key('down','Down arrow',68,438,42,'▼','#3a4249')}${key('enter','Enter',116,438,92,'Enter','#3a4249')}${key('pause','Pause',222,438,80,'Pause','#1a2025')}
${dial('rate')}${dial('ao')}${dial('vo')}${dial('menu')}</svg>`;
const SS=(h,x)=>`<section><h2>${h}</h2>${x}</section>`,sl=(k,n)=>`<div class="f"><label for="eg_r_${k}">${n}</label><span><input type="range" id="eg_r_${k}" min="0" max="${L[k].length-1}" step="1" data-er="${k}"><b id="eg_t_${k}"></b></span></div>`,bt=(a,k,n)=>`<button type="button" data-${a}="${k}">${n}</button>`;
const W=document.createElement('div');W.id='eg';W.innerHTML=`<section><h2>Medtronic 5392</h2><p>Its controls, in a drawing of our own. Tap the keys, turn the dials and watch the ECG.</p>
<div class="pbx"><canvas id="ege" height="140" role="img" aria-label="Moving ECG that follows the pacing box settings"></canvas><p class="n egw" id="egt" role="status"></p>${BOX}</div>
<div id="egi" class="rb2" aria-live="polite"></div><div class="pbd">${sl('rate','Rate')}${sl('ao','A output')}${sl('vo','V output')}</div>
<h3>Patient</h3><div class="ch" role="group" aria-label="Patient">${Object.entries(HT).map(([k,h])=>bt('eh',k,h.n)).join('')}</div>
<h3>Wires</h3><div class="ch" role="group" aria-label="Wires">${bt('ew','v','Ventricle only')}${bt('ew','av','Atrium and ventricle')}</div></section>
${SS('Walk through the 5392',`<p>Pick one. The settings move and the ECG responds.</p><div class="ch" role="group" aria-label="Guides">${Object.entries(GD).map(([k,g])=>bt('eq',k,g[0])).join('')}</div>`)}
${SS('What to know about this box',`<ul><li><b>It always starts in DDD:</b> rate 80, A and V output 10 mA, A sensitivity 0.5 mV, V sensitivity 2 mV. Settings are lost when it’s turned off.</li><li><b>One ventricular wire:</b> turn A OUTPUT to OFF, or select VVI on the lower screen.</li><li><b>After the emergency key,</b> it goes to DDD with the outputs still high. Set it up again.</li><li><b>It locks itself</b> 60 seconds after the last change. The emergency key still works.</li><li><b>Upper rate</b> is the set rate plus 30, and at least 110. The <b>A-V interval</b> shortens as the rate goes up.</li></ul>`)}
${SS('Rapid atrial pacing',`<p class="w">For a wire in the atrium only. Never use it with a wire in the ventricle: it can cause VF.</p><ul><li>It’s on the lower screen, under Rapid Atrial Pacing. It starts at 250 a minute and goes from 80 to 800.</li><li>It paces only while Enter is held, for up to 2 minutes.</li><li>There is no ventricular backup during it. Have a defibrillator ready.</li></ul>`)}
${SS('5392 battery',`<ul><li>Two AA alkaline batteries last at least 7 days at the starting settings.</li><li>When the low battery light flashes, about 24 hours remain.</li><li>Change them for each new patient, when the light flashes, and at least weekly.</li><li>With the batteries out, it keeps pacing for at least 30 seconds at a rate of 80 or less and 10 mA or less. Lock it first. If the patient depends on pacing, have a second box or transcutaneous pacing ready.</li></ul>`)}
<p class="src">Sources for the 5392: <a href="https://ia803209.us.archive.org/19/items/manual_Medtronic_5392_Technical_Manual/Medtronic_5392_Technical_Manual.pdf">technical manual</a>, <a href="https://www.medtronic.com/content/dam/medtronic-wide/public/canada/products/cardiac-vascular/cardiac-rhythm/pacing-systems/epg-5392-reference-guide.pdf">Medtronic reference guide</a>. The drawing is ours and isn’t made or checked by Medtronic. The lower screen is simplified: the real one has more menus. The patient’s thresholds here are examples.</p>`;
const pick=document.createElement('div');pick.className='ch egp';pick.setAttribute('role','group');pick.setAttribute('aria-label','Which box');pick.innerHTML=bt('eb','m','Medtronic 5392')+bt('eb','s','Three-dial box');
const ONLY=old.filter(s=>/^(Pacing box|Walk through it|On a dual-chamber box|Battery change)$/.test(s.querySelector('h2')?.textContent||''));IN.prepend(pick,W);
// the notes that fit both boxes go between the 5392's own parts and its sources
const common=old.filter(s=>s.tagName=='SECTION'&&!ONLY.includes(s)),srcs=W.querySelector('.src');
let which='m';const show=w=>{which=w;try{localStorage.setItem('cath-pbox',w)}catch{}W.hidden=w!='m';ONLY.forEach(s=>s.hidden=w=='m');const a=W.querySelectorAll('section')[2];if(w=='m')a.before(...common);else ONLY[1]?.after(...common);pick.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.eb==w))};
const css=document.createElement('style');css.textContent=`#pbox .in>svg{width:0!important;height:0!important;left:0;top:0;margin:0}.eqp .egp{margin:4px 0 22px}.eqp #egs{display:block;width:100%;height:auto;margin:0 auto;touch-action:manipulation}.eqp #egs text{font-family:Figtree,system-ui,sans-serif;fill:#dfe5ea}.eqp #egs .tk{font-size:12.5px;font-weight:600}.eqp #egs .ts{font-size:11px;font-weight:600}.eqp #egs .w{fill:#fff}.eqp #egs .tl{font-size:16px;font-weight:700}.eqp #egs .eb{font-size:25px;font-weight:700;fill:#fff;font-variant-numeric:tabular-nums}.eqp #egs .lr{font-size:13px;font-weight:600}#egs .pt{cursor:pointer;outline:none}#egs .pt:focus-visible>:first-child,#egs .pt.on>:first-child{stroke:#ffd23f;stroke-width:2}#egt{min-height:21px;text-align:center;margin:6px 0}#eg ul li{margin:7px 0}`;document.head.append(css);
// ---- screens and settings
const KA={rate:['rate'],ao:['ao'],vo:['vo']},frac=k=>L[k].indexOf(st[k])/(L[k].length-1);
const scr=()=>{const T=(y,a,b='',c='')=>`<text x="32" y="${y}" class="lr"${c}>${a}</text><text x="196" y="${y}" text-anchor="end" class="lr"${c}>${b}</text>`,Y=' style="fill:#ffd23f"';
 if(!st.on)return'';if(st.ask)return T(350,'Turn the box off?')+T(376,'Press Enter to confirm','',Y);if(st.doo)return T(342,'EMERGENCY','','  style="fill:#ff7b84"')+T(366,'Asynchronous pacing')+T(394,'Press Enter to exit','',Y);if(st.pause)return T(356,'PAUSED','','  style="fill:#ff7b84"')+T(382,'No pacing or sensing');if(st.lock)return st.msg?T(356,'Locked','',Y)+T(382,'Press Lock to unlock'):'';
 if(st.scr=='mode')return MODES.map((m,i)=>{const x=32+(i%2)*88,y=332+(i>>1)*25;return`${i==st.mrow?`<rect x="${x-6}" y="${y-16}" width="76" height="22" rx="5" fill="#ffd23f"/>`:''}<text x="${x}" y="${y}" class="lr"${i==st.mrow?' style="fill:#000"':''}>${m}</text>`}).join('');
 return ROWS.map((r,i)=>{const y=325+i*18.5,o=i==st.row;return`${o?`<rect x="25" y="${y-13.5}" width="178" height="18" rx="4" fill="#ffd23f"/>`:''}${T(y,r[1],r[2](),o?' style="fill:#000"':'')}`}).join('')};
const say={rate:()=>st.rate+' /min',ao:()=>ma(st.ao),vo:()=>ma(st.vo)};
const sync=()=>{for(const k of['rate','ao','vo']){const i=L[k].indexOf(st[k]);$('eg_k_'+k).setAttribute('transform',`rotate(${A0+270*frac(k)} ${DP[k][0]} ${DP[k][1]})`);const r=$('eg_r_'+k);r.value=i;r.disabled=!st.on;r.setAttribute('aria-valuetext',say[k]());$('eg_t_'+k).textContent=st.on?say[k]():'–'}
 const rk=ROWS[st.row]?.[0],lk=L[rk],cur=rk=='av'?Math.round(AVI()*100)*10:rk=='ur'?Math.round(UR()/10)*10:st[rk];let f=lk&&st.scr=='par'?Math.max(0,lk.indexOf(cur))/(lk.length-1):.5;if(rk=='as'||rk=='vs')f=1-f;$('eg_k_menu').setAttribute('transform',`rotate(${A0+270*f} ${DP.menu[0]} ${DP.menu[1]})`);
 $('eg_v_r').textContent=st.on?st.rate:'';for(const[a,k]of[['a','ao'],['v','vo']])$('eg_v_'+a).textContent=st.on?(st[k]?st[k].toFixed(st[k]<10?1:0):'OFF'):'';$('eg_mode').textContent=st.on?mode():'';$('eg_lk').textContent=st.on&&st.lock?'Locked':'';$('eg_scr').innerHTML=scr();
 W.querySelectorAll('[data-eh]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.eh==st.heart));W.querySelectorAll('[data-ew]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.ew==st.wire))};
const info=()=>{const b=$('egi');if(gd){const[n,S]=GD[gd];b.innerHTML=`<h3>${n}</h3><p>${S[gi][0]}</p><div class="b"><button type="button" data-em="-1"${gi?'':' disabled'}>Back</button>${gi<S.length-1?'<button type="button" class="rp" data-em="1">Next</button>':'<button type="button" class="rp" data-em="0">Done</button>'}</div><p class="n">Step ${gi+1} of ${S.length}</p>`}else if(sel){const p=PT[sel];b.innerHTML=`<h3>${p[0]}</h3><p>${p[1]}</p>`}else b.innerHTML=st.on?'<p>Tap a key, dial or screen to use it and see what it does.</p>':'<p>The box is off. Tap <b>On/Off</b>, or pick a guide below.</p>';
 W.querySelectorAll('#egs [data-eg]').forEach(e=>e.classList.toggle('on',!gd&&(e.dataset.eg==sel||sel=='up'&&e.dataset.eg=='down')));W.querySelectorAll('[data-eq]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.eq==gd))};
let T=0,tm=0,mt=0;
const locked=()=>{if(!st.lock||st.doo)return 0;st.msg=1;clearTimeout(mt);mt=setTimeout(()=>{st.msg='';sync()},4000);return 1},touch=()=>{chg=T};
const turn=(k,d)=>{if(!st.on||locked())return;const i=L[k].indexOf(st[k])+d;if(i>=0&&i<L[k].length)st[k]=L[k][i];touch()};
const menu=d=>{if(!st.on||st.doo||st.ask||st.pause||locked())return;if(st.scr=='mode'){st.mrow=Math.max(0,Math.min(7,st.mrow+d));touch();return}const k=ROWS[st.row][0];if(k=='mode')return;if(k=='as'&&!st.ao||k=='vs'&&!st.vo||k=='ur'&&mode()!='DDD'||k=='tr'&&!/DD[DI]/.test(mode()))return;
 const cur=k=='av'?Math.round(AVI()*100)*10:k=='ur'?Math.round(UR()/10)*10:st[k],i=L[k].indexOf(cur)+(k=='as'||k=='vs'?-d:d);if(i>=0&&i<L[k].length)st[k]=L[k][i];touch()};
const act={doo(){if(!st.on)st={...st,...NOM()};Object.assign(st,{ao:20,vo:25,as:AS,vs:AS,doo:1,ask:0,pause:0});touch()},
 pwr(){if(!st.on){st={...st,...NOM(),pause:0};rst();touch();return}if(locked())return;st.ask=T+30},
 lock(){if(st.on&&!st.doo){st.lock=st.lock?0:1;st.ask=st.pause=0;st.msg='';touch()}},
 up(){mv1(-1)},down(){mv1(1)},
 enter(){if(!st.on)return;if(st.ask){st.on=0;st.ask=0;ev=ev.filter(x=>x[0]<=T);return}if(st.doo){st.doo=0;st.as=.5;st.vs=2;st.tr=1;touch();return}if(locked()||st.pause)return;if(st.scr=='mode'){setMode(MODES[st.mrow]);st.scr='par';st.row=1}else if(ROWS[st.row][0]=='mode'){st.scr='mode';st.mrow=MODES.indexOf(mode())}touch()},
 pause(){if(!st.on||st.doo||locked())return;st.pause=st.pause?0:T+10;if(!st.pause)rst()}};
const mv1=d=>{if(!st.on||st.doo||st.ask||st.pause||locked())return;if(st.scr=='mode')st.mrow=(st.mrow+d+8)%8;else st.row=(st.row+d+ROWS.length)%ROWS.length;touch()};
// a guide moves dials one stop at a time, like a hand would
const go=(g,now)=>{clearInterval(tm);const was=st.on;for(const k in g)if(!L[k]||k=='tr'||g[k]==AS||st[k]==AS||!st[k]&&/^(av|ur)$/.test(k)||g[k]===0)if(!(k=='ao'&&!now))st[k]=g[k];if(!was&&st.on)rst();if(now)for(const k in g)st[k]=g[k];touch();const f=()=>{let left=0;for(const k of['rate','ao','vo','as','vs'])if(k in g&&st[k]!=g[k]){const i=L[k].indexOf(st[k]),j=L[k].indexOf(g[k]);st[k]=L[k][i+Math.sign(j-i)];if(st[k]!=g[k])left=1}sync();if(!left)clearInterval(tm)};f();if(!now)tm=setInterval(f,60)};
const step=i=>{const back=i<gi;gi=i;const x=GD[gd][1][i];if(x[2])st.heart=x[2];if(x[3])st.wire=x[3];st.pause=0;st.msg='';const g={};GD[gd][1].slice(0,i+1).forEach(y=>Object.assign(g,y[1]));if(!i||back)go(g,1);else go(g,/DOO|Enter/.test(x[0])&&('doo'in x[1])?1:0);info()};
const near3=()=>{const t=Math.max(0,$('nav').getBoundingClientRect().bottom);scrollBy({top:W.querySelector('.pbx').getBoundingClientRect().top-t-8,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
const press=(k,e,el)=>{clearInterval(tm);if(gd){gd='';st.noise=0}sel=k=='down'?'up':k;
 if(DP[k]){const r=el.getBoundingClientRect(),d=e.type=='keydown'||e.clientX>=r.left+r.width/2?1:-1;k=='menu'?menu(d):turn(k,d)}else act[k]?.();sync();info()};
pg.addEventListener('click',e=>{const x=e.target.closest('[data-eb],[data-eg],[data-eh],[data-ew],[data-eq],[data-em]');if(!x)return;const q=x.dataset;
 if(q.eb)show(q.eb);else if(q.eg)press(q.eg,e,x);else if(q.eh){gd='';st.noise=0;st.heart=q.eh;sync();info()}else if(q.ew){gd='';st.noise=0;st.wire=q.ew;sync();info()}else if(q.eq){gd=q.eq;sel='';gi=0;step(0);near3()}else{const m=+q.em;if(m)step(gi+m);else{gd='';st.noise=0;info()}$('egi').querySelector('.rp')?.focus({preventScroll:true})}});
W.addEventListener('keydown',e=>{const x=e.target.closest?.('#egs [data-eg]');if(!x)return;const k=x.dataset.eg,a={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(a&&DP[k]){e.preventDefault();if(gd){gd='';st.noise=0}sel=k;k=='menu'?menu(a):turn(k,a);sync();info()}else if(e.key=='Enter'||e.key==' '){e.preventDefault();press(k,e,x)}});
W.querySelectorAll('input[type=range]').forEach(e=>e.addEventListener('touchstart',x=>x.stopPropagation(),{passive:true}));
W.addEventListener('input',e=>{const k=e.target.dataset?.er;if(!k)return;clearInterval(tm);if(st.on&&!locked()){st[k]=L[k][+e.target.value];touch()}sync()});
// ---- the heart and the pacer, in seconds
let ev=[],lP=-9,lQ=-9,cond=-1,Ve=-9,Ae=-9,pend=-1,plen=0,done=0,nz=.7,fl={ap:-9,as:-9,vp:-9,vs:-9},seen=-9;
const rst=()=>{Ve=Ae=T-60/st.rate+.05;pend=-1;done=0};
const add=(t,k)=>ev.push([t,k]),both=()=>st.ao>0&&st.vo>0,live=()=>st.on&&!st.pause;
const sA=t=>{// the atrial channel sees a P wave
 if(!live()||st.wire!='av'||!st.ao||st.as==AS||AMV<st.as)return;if(both()){if(pend>=0||done||t-Ve<PV())return;fl.as=t;done=1;if(st.tr){pend=t;plen=Math.max(.03,AVI()-.03)}}else if(t-Ae>.2){fl.as=t;Ae=t}},
sV=(t,size=VMV)=>{if(!live()||!st.vo||st.vs==AS||size<st.vs||t-Ve<.2)return;fl.vs=t;Ve=t;pend=-1;done=0};
const pA=t=>{fl.ap=t;if(st.wire=='av'){add(t,'a');if(st.ao>=ACAP&&t-lP>.25){add(t+.02,'p');lP=t;cond=t+.18}}},pV=t=>{fl.vp=t;Ve=t;pend=-1;done=0;add(t,'s');if(st.vo>=VCAP&&t-lQ>.3){add(t+.02,'v');lQ=t;cond=-1;/* a paced beat travels back up and resets the sinus node, unless there is heart block */if(HT[st.heart].c)lP=t}};
const tick=t=>{const h=HT[st.heart],lri=60/st.rate;if(st.pause&&t>=st.pause){st.pause=0;rst();sync()}if(st.ask&&t>st.ask){st.ask=0;sync()}if(st.on&&!st.lock&&!gd&&t-chg>60){st.lock=1;st.pause=0;st.scr='par';sync()}
 if(t-lP>=60/h.p){add(t,'p');lP=t;cond=t+.16;sA(t+.04)}
 if(cond>=0&&t>=cond){cond=-1;if(h.c&&t-lQ>.3){add(t,'q');lQ=t;sV(t)}}
 if(h.e&&t-lQ>=60/h.e){add(t,'e');lQ=t;sV(t)}
 if(st.noise&&t>=nz){for(let i=0;i<9;i++)add(t+i*.035,'n');nz=t+.55+.25*Math.abs(Math.sin(t*7));sV(t,1)}
 if(live()){if(both()){if(pend<0&&!done&&t-Ve>=lri-AVI()){pA(t);pend=t;plen=AVI();done=1}if(pend>=0&&t-pend>=plen&&t-Ve>=60/UR())pV(t);else if(pend<0&&t-Ve>=lri)pV(t)}
  else if(st.ao){if(t-Ae>=lri){Ae=t;pA(t)}}else if(st.vo&&t-Ve>=lri)pV(t)}
 ev=ev.filter(x=>x[0]>t-9)};
const G=(x,m,w)=>Math.exp(-((x-m)**2)/(2*w*w)),wave=(k,x)=>k=='p'?.15*G(x,.05,.022):k=='q'?-.09*G(x,.012,.007)+G(x,.032,.011)-.22*G(x,.056,.01)+.24*G(x,.29,.05):k=='e'?.85*G(x,.05,.024)-.3*G(x,.1,.02)+.22*G(x,.36,.06):k=='v'?-.95*G(x,.075,.032)+.12*G(x,.02,.012)+.36*G(x,.33,.06):k=='n'?.13*Math.sin(x*200)*G(x,.03,.02):0;
const cv=$('ege'),SP=5,draw=()=>{const w=cv.clientWidth;if(!w)return;const k=Math.min(3,devicePixelRatio||1),h=140;if(cv.width!=Math.round(w*k)){cv.width=Math.round(w*k);cv.height=h*k}const g=cv.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,h);g.lineWidth=1;g.strokeStyle='rgba(84,224,122,.09)';for(let x=w-(T%.2)*w/SP;x>0;x-=w/SP*.2){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=15;y<h;y+=20){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 const X=t=>w-(T-t)*w/SP,Y=v=>92-v*50;g.beginPath();for(let px=0;px<=w;px++){const t=T-(w-px)*SP/w;let v=0;for(const[e,q]of ev)if(t>e-.05&&t<e+.7)v+=wave(q,t-e);px?g.lineTo(px,Y(v)):g.moveTo(px,Y(v))}g.lineWidth=2;g.lineJoin='round';g.strokeStyle='#54e07a';g.stroke();
 for(const[e,q]of ev)if(q=='s'||q=='a'){g.beginPath();g.moveTo(X(e),Y(q=='s'?.72:.45));g.lineTo(X(e),Y(-.12));g.lineWidth=2;g.strokeStyle=q=='s'?'#ffd23f':'#7fc4ff';g.stroke()}
 g.font='600 12px Figtree,system-ui,sans-serif';g.fillStyle='#ffd23f';g.fillText('yellow: V spike',10,16);if(st.wire=='av'){g.fillStyle='#7fc4ff';g.fillText('blue: A spike',104,16)}
 for(const k in fl)$('eg_l_'+k).setAttribute('opacity',st.on&&T-fl[k]<.13&&T>=fl[k]?1:.12);if(T-seen>.5){seen=T;const m=state();if($('egt').textContent!=m)$('egt').textContent=m}};
const state=()=>{const r=ev.filter(x=>x[0]>T-3.2&&x[0]<T-.4),n=k=>r.filter(x=>x[1]==k).length,sp=n('s'),c=r.filter(x=>x[1]=='s'&&ev.some(y=>y[1]=='v'&&Math.abs(y[0]-x[0]-.02)<.015)).length,o=n('q')+n('e'),a=n('a');if(!st.on)return'The box is off.';if(st.pause)return'Paused. No pacing or sensing.';if(st.noise&&st.vs<=1)return'Long pauses. Blue flashes with no beat.';if(sp&&o&&(st.vs==AS||st.vs>VMV))return'Not sensing. Spikes ignore the patient’s beats.';if(sp&&!c)return o?'No capture. Only the patient’s own rhythm.':'No capture, and nothing underneath.';if(sp&&c<sp)return'Some spikes don’t capture.';if(sp&&o)return'Pacing between the patient’s own beats.';if(sp)return a?'Pacing both chambers.':st.wire=='av'&&mode()=='DDD'?'Following each P wave with a paced beat.':'Every spike captures.';if(a)return'Pacing the atrium. Beats conduct on their own.';if(o)return'The patient’s own rhythm. The box is holding back.';return'No spikes and no beats.'};
const run=s=>{for(let i=0;i<Math.round(s/.01);i++){T+=.01;tick(T)}};
let sv='';try{sv=localStorage.getItem('cath-pbox')||''}catch{}show(sv=='s'?'s':'m');run(6);sync();info();
let raf=0,last=0,vis=false;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,loop=t=>{raf=0;if(!vis||!cv.offsetParent)return;const dt=Math.min(.06,(t-last)/1000||0);last=t;run(dt);draw();raf=requestAnimationFrame(loop)};
new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;if(vis&&!raf){last=performance.now();if(calm){run(5);draw()}else raf=requestAnimationFrame(loop)}}).observe(cv);
if(calm){const again=()=>{run(6);draw()};W.addEventListener('input',again);W.addEventListener('click',()=>setTimeout(again,1200))}
window.EPG={get st(){return st},run,draw,state,mode,act,turn,menu,sync,ev:()=>ev,GD,go:(k,i)=>{gd=k;gi=0;for(let j=0;j<=i;j++){gi=j;const x=GD[k][1][j];if(x[2])st.heart=x[2];if(x[3])st.wire=x[3]}const g={};GD[k][1].slice(0,i+1).forEach(y=>Object.assign(g,y[1]));go(g,1);info()}};
if(window.CGM)CGM.qa.push(['Temporary pacing','You connect a single right ventricular pacing wire to a Medtronic 5392 and turn it on. || What mode does it start in, and how do you get to VVI?','It starts in <b>DDD,</b> at 80 with both outputs at 10 mA. Turn <b>A OUTPUT to OFF,</b> or select VVI on the lower screen.','pbox'],['Temporary pacing','A paced patient has no pulse and no rhythm on the monitor, and the Medtronic 5392 is locked. || Which key do you press, and what does it do?','The <b>DOO emergency key.</b> It works even when locked: both chambers, no sensing, A at 20 mA and V at 25 mA. Check for a pulse, and have transcutaneous pacing ready.','pbox'],['Temporary pacing','You press Enter to leave emergency pacing on a Medtronic 5392 that had been in VVI. || What mode and outputs is it left in?','<b>DDD,</b> with the outputs still at their emergency values. Turn A OUTPUT to OFF, recheck the threshold and set V OUTPUT again.','pbox'])}}
