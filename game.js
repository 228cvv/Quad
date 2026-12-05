const $=id=>document.getElementById(id),cv=$('c'),g=cv.getContext('2d');
const UI={midnight:{n:'Midnight',bg:'#0b1721',bg2:'#12283a',ink:'#e6f1f7',mut:'#7d97a8',pan:'#10222f',acc:'#22b8ff'},
dusk:{n:'Dusk',bg:'#1a1226',bg2:'#2d1b45',ink:'#f1e8fa',mut:'#a893c4',pan:'#241838',acc:'#ff7ac8'},
paper:{n:'Paper',bg:'#eef1f4',bg2:'#dfe5ea',ink:'#16212b',mut:'#5b6b78',pan:'#ffffff',acc:'#1976d2'},
forest:{n:'Forest',bg:'#0e1a14',bg2:'#173126',ink:'#e4f3ea',mut:'#8bab99',pan:'#132a20',acc:'#5fd38d'},
ember:{n:'Ember',bg:'#1c1210',bg2:'#3a1f17',ink:'#fbeee6',mut:'#b99888',pan:'#2a1914',acc:'#ffa24a'}};
const BT={classic:{n:'Classic',a:'#ff1f5a',b:'#22b8ff',s:'line'},neon:{n:'Neon glass',a:'#ff2bd6',b:'#19f0ff',s:'glass'},
candy:{n:'Candy',a:'#ff7aa8',b:'#6fd0ff',s:'round'},pixel:{n:'Pixel',a:'#e63946',b:'#3a86ff',s:'pixel'},
earth:{n:'Earth',a:'#e07a3f',b:'#2a9d8f',s:'flat'},mono:{n:'Mono',a:'#f2f2f2',b:'#7a8794',s:'round'}};
let S={theme:'midnight',bg:'grid',dim:40,bt:'classic',vol:70,pack:'soft'};
try{Object.assign(S,JSON.parse(localStorage.getItem('corestack')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('corestack',JSON.stringify(S))}catch(e){}};
let bgImg=null;
function applyTheme(){const t=UI[S.theme]||UI.midnight;for(const k of['bg','bg2','ink','mut','pan','acc'])document.documentElement.style.setProperty('--'+k,t[k]);
 document.querySelectorAll('#themes .sw').forEach(b=>b.classList.toggle('sel',b.dataset.k===S.theme));
 document.querySelectorAll('#btheme .opt').forEach(b=>b.classList.toggle('sel',b.dataset.k===S.bt));
 $('bgSel').value=S.bg;$('dim').value=S.dim;$('vol').value=S.vol;$('pack').value=S.pack;drawPrev()}
$('themes').innerHTML=Object.entries(UI).map(([k,t])=>`<button class="sw" data-k="${k}" title="${t.n}" aria-label="${t.n}" style="background:linear-gradient(135deg,${t.bg} 50%,${t.acc} 50%)"></button>`).join('');
$('btheme').innerHTML=Object.entries(BT).map(([k,t])=>`<button class="opt" data-k="${k}"><span class="pv" style="width:34px;height:22px;background:linear-gradient(90deg,${t.a} 50%,${t.b} 50%)"></span> ${t.n}</button>`).join('');
$('themes').onclick=e=>{const k=e.target.dataset.k;if(k){S.theme=k;save();applyTheme()}};
$('btheme').onclick=e=>{const b=e.target.closest('.opt');if(b){S.bt=b.dataset.k;save();applyTheme()}};
$('bgSel').onchange=e=>{S.bg=e.target.value;save()};
$('dim').oninput=e=>{S.dim=+e.target.value;save()};
$('vol').oninput=e=>{S.vol=+e.target.value;save()};
$('pack').onchange=e=>{S.pack=e.target.value;save();sfx('place')};
$('bgFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{bgImg=im;S.bg='img';save();applyTheme()};im.src=URL.createObjectURL(f)};
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{for(const x of document.querySelectorAll('#tabs button'))x.classList.toggle('sel',x===b);
 for(const id of['look','blocks','sound'])$(id).style.display=id===b.dataset.t?'':'none'});
$('tabs').firstElementChild.click();

/* ---------- audio ---------- */
let ac,custom={};
const AC=()=>ac||(ac=new(window.AudioContext||window.webkitAudioContext)());
function tone(f,d,type,v,delay=0,slide=0){const a=AC(),t=a.currentTime+delay,o=a.createOscillator(),gn=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
 if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,t+d);gn.gain.setValueAtTime(v*S.vol/100,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn).connect(a.destination);o.start(t);o.stop(t+d)}
function sfx(k){if(!S.vol)return;try{const a=AC();if(a.state==='suspended')a.resume();
 if(custom[k]){const s=a.createBufferSource(),gn=a.createGain();s.buffer=custom[k];gn.gain.value=S.vol/100;s.connect(gn).connect(a.destination);s.start();return}
 const P={soft:['sine','triangle'],arcade:['square','sawtooth'],wood:['triangle','square']}[S.pack];
 if(k==='place')tone(P===0?0:220,.14,P[0],.3,0,.6);
 else if(k==='rot')tone(520,.06,P[0],.15);
 else if(k==='clear')[523,659,784,1046].forEach((f,i)=>tone(f,.25,P[1],.25,i*.07));
 else if(k==='over')[400,300,200].forEach((f,i)=>tone(f,.3,P[1],.3,i*.15))}catch(e){}}
document.querySelectorAll('.snd').forEach(i=>i.onchange=async e=>{const f=e.target.files[0];if(!f)return;
 try{custom[i.dataset.k]=await AC().decodeAudioData(await f.arrayBuffer());$('sndInfo').textContent='Loaded “'+f.name+'” as '+i.dataset.k+' sound.';sfx(i.dataset.k)}catch(x){$('sndInfo').textContent='Couldn’t read that audio file.'}});
$('sndReset').onclick=()=>{custom={};$('sndInfo').textContent='Using built-in sounds.'};

/* ---------- game ---------- */
const SH={I:[[-1,0],[0,0],[1,0],[2,0]],O:[[0,0],[1,0],[0,1],[1,1]],T:[[-1,0],[0,0],[1,0],[0,-1]],S:[[-1,0],[0,0],[0,-1],[1,-1]],Z:[[-1,-1],[0,-1],[0,0],[1,0]],L:[[-1,0],[0,0],[1,0],[1,-1]],J:[[-1,0],[0,0],[1,0],[-1,-1]]};
const SK=Object.keys(SH),K=(x,y)=>x+','+y,LO=-3,HI=3,FULL=(HI-LO+1)**2,R=8,E=14;
let G=null,W=0,H=0,cell=30,OX=0,OY=0,state='menu',bag=[],last=0;
const best=m=>{try{return +localStorage['csb'+m]||0}catch(e){return 0}};
const xy=k=>k.split(',').map(Number);
function rnd(){if(!bag.length){bag=[...SK];for(let i=6;i>0;i--){const j=Math.random()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}}const n=bag.pop();return{n,c:Math.random()<.5?0:1,s:SH[n].map(a=>a.slice())}}
function show(id){for(const o of document.querySelectorAll('.ov'))o.classList.toggle('on',o.id===id);$('gearB').hidden=!(id==='menu');$('pauseB').hidden=!(state==='play')}
const ext=()=>{let a=0,t=0,b=0;for(const k of G.cells.keys()){const[x,y]=xy(k);a=Math.max(a,Math.abs(x),Math.abs(y));if(y<t)t=y;if(y>b)b=y}return{a,t,b}};
const hitC=(s,x,y)=>s.some(([a,b])=>G.cells.has(K(x+a,y+b)));
function landY(s,x){const{t,b}=ext();for(let y=t-5;y<=b+3;y++)if(hitC(s,x,y+1))return y;return null}
const spawnY=()=>G.mode==='count'?-(E-2):ext().t-5;
function newGame(mode){G={mode,cells:new Map([[K(0,0),{c:2,t:0}]]),px:0,fl:null,rot:null,score:0,flash:0,best:best(mode)};state='play';spawn();show(null);hud()}
function spawn(){G.p=rnd();G.px=0}
const onScr=(s,x)=>s.every(([a])=>{const X=OX+(x+a)*cell;return X>=cell/2&&X<=W-cell/2});
function move(d){if(G&&state==='play'&&!G.fl&&!G.rot&&onScr(G.p.s,G.px+d))G.px+=d}
function rotate(){if(!G||state!=='play'||G.fl||G.rot||G.p.n==='O')return;const s=G.p.s.map(([x,y])=>[-y,x]);for(const d of[0,-1,1,-2,2])if(onScr(s,G.px+d)){G.p.s=s;G.px+=d;sfx('rot');return}}
function throwP(){if(!G||state!=='play'||G.fl||G.rot)return;let y1=landY(G.p.s,G.px);const miss=y1===null,y0=spawnY();if(miss)y1=ext().b+E+2;G.fl={y0,y1,t:0,miss,d:.1+.012*Math.abs(y1-y0)}}
function pts(n){if(G.mode!=='count')return;G.score+=n;if(G.score>G.best){G.best=G.score;G.newBest=true;try{localStorage['csb'+G.mode]=G.best}catch(e){}}}
function landed(){const f=G.fl,p=G.p;G.fl=null;if(f.miss){after();return}for(const[a,b]of p.s)G.cells.set(K(G.px+a,f.y1+b),{c:p.c,t:performance.now()});sfx('place');
 let l=0,r=0;for(const k of G.cells.keys()){const x=xy(k)[0];if(x<0)l++;else if(x>0)r++}
 G.rot={dir:l>r?-1:1,t:0}}
function turn(d){const m=new Map();for(const[k,v]of G.cells){const[x,y]=xy(k);m.set(d>0?K(-y,x):K(y,-x),v)}G.cells=m}
const inA=(x,y)=>x>=LO&&x<=HI&&y>=LO&&y<=HI;
const filled=()=>{let n=0;for(const k of G.cells.keys()){const[x,y]=xy(k);if(inA(x,y))n++}return n};
function pull(){for(let it=0;it<40;it++){let mv=false;const a=[...G.cells.keys()].map(xy).filter(([x,y])=>x||y).sort((p,q)=>Math.hypot(...p)-Math.hypot(...q));
 for(const[x,y]of a){const dx=Math.abs(x)>=Math.abs(y)?-Math.sign(x):0,dy=dx?0:-Math.sign(y),nk=K(x+dx,y+dy);if(!G.cells.has(nk)){G.cells.set(nk,G.cells.get(K(x,y)));G.cells.delete(K(x,y));mv=true}}
 if(!mv)break}}
function sealed(){const M=Math.max(R,HI)+1,seen=new Set(),q=[],push=(x,y)=>{const k=K(x,y);if(Math.abs(x)>M||Math.abs(y)>M||seen.has(k)||G.cells.has(k))return;seen.add(k);q.push([x,y])};
 push(M,M);while(q.length){const[x,y]=q.pop();push(x+1,y);push(x-1,y);push(x,y+1);push(x,y-1)}
 for(let x=LO;x<=HI;x++)for(let y=LO;y<=HI;y++){const k=K(x,y);if(!G.cells.has(k)&&!seen.has(k))return true}return false}
function after(){if(G.mode==='count'){
  for(let i=0;i<8&&filled()===FULL;i++){let n=0;for(const k of[...G.cells.keys()]){const[x,y]=xy(k);if(inA(x,y)){if(x||y)n++;G.cells.delete(k)}}
   G.cells.set(K(0,0),{c:2,t:0});pts(n);G.flash=1;sfx('clear');pull()}
  for(const k of G.cells.keys()){const[x,y]=xy(k);if(Math.abs(x)>R||Math.abs(y)>R){end();return}}
  if(sealed()){end();return}}
 spawn();hud()}
function end(){state='over';sfx('over');$('overT').textContent=(G.newBest?'New best! ':'')+'Score '+G.score+' · Best '+G.best;show('over')}
function update(dt){const f=G.fl,r=G.rot;
 if(f){f.t+=dt/f.d;if(f.t>=1)landed()}
 else if(r){if(r.t===0)sfx('rot');r.t+=dt/.55;if(r.t>=1){turn(r.dir);G.rot=null;after()}}}
function hud(){if(!G)return;$('hud').innerHTML=G.mode==='free'?'Free<small>'+(G.cells.size-1)+'</small>':'Score '+G.score+'<small>'+filled()+'/'+FULL+' · best '+G.best+'</small>'}

/* ---------- render ---------- */
const sx=x=>OX+(x-.5)*cell,sy=y=>OY+(y-.5)*cell;
function mix(h,a){const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`}
function rr(x,y,s,r){g.beginPath();g.roundRect(x,y,s,s,r)}
function block(x,y,col,sty,k){const s=cell,px=sx(x),py=sy(y),p=Math.max(1,s*.06),z=s-p*2,r=sty==='pixel'||sty==='flat'?0:s*.22;
 if(sty==='line'){if(k>0){g.fillStyle=mix(col,k);rr(px+p,py+p,z,s*.18);g.fill()}return}
 g.fillStyle=col;rr(px+p,py+p,z,r);g.fill();
 if(sty==='glass'){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.5;rr(px+p,py+p,z,r);g.stroke()}
 if(sty==='pixel'){g.fillStyle='rgba(255,255,255,.3)';g.fillRect(px+p,py+p,z,s*.12);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(px+p,py+s-p-s*.12,z,s*.12)}
 if(sty==='round'){g.fillStyle='rgba(255,255,255,.25)';rr(px+s*.2,py+s*.16,s*.3,s*.1);g.fill()}}
function outlines(m,col){g.strokeStyle=col;g.lineCap='square';g.lineWidth=Math.max(2,cell*.08);g.beginPath();
 for(const k of m){const[x,y]=xy(k),l=sx(x),t=sy(y);
  if(!m.has(K(x,y-1))){g.moveTo(l,t);g.lineTo(l+cell,t)}if(!m.has(K(x,y+1))){g.moveTo(l,t+cell);g.lineTo(l+cell,t+cell)}
  if(!m.has(K(x-1,y))){g.moveTo(l,t);g.lineTo(l,t+cell)}if(!m.has(K(x+1,y))){g.moveTo(l+cell,t);g.lineTo(l+cell,t+cell)}}g.stroke()}
function drawBg(now){const t=UI[S.theme]||UI.midnight,x0=((OX-cell/2)%cell+cell)%cell,y0=((OY-cell/2)%cell+cell)%cell;g.fillStyle=t.bg;g.fillRect(0,0,W,H);
 if(S.bg==='img'&&bgImg){const r=Math.max(W/bgImg.width,H/bgImg.height);g.drawImage(bgImg,(W-bgImg.width*r)/2,(H-bgImg.height*r)/2,bgImg.width*r,bgImg.height*r);g.fillStyle=t.bg;g.globalAlpha=S.dim/100;g.fillRect(0,0,W,H);g.globalAlpha=1}
 else if(S.bg==='glow'){const gr=g.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.7);gr.addColorStop(0,t.bg2);gr.addColorStop(1,t.bg);g.fillStyle=gr;g.fillRect(0,0,W,H)}
 else if(S.bg==='stars'){g.fillStyle=t.ink;for(let i=0;i<90;i++){const x=(i*9301%1000)/1000*W,y=(i*4973%1000)/1000*H;g.globalAlpha=.25+.5*Math.abs(Math.sin(now/900+i));g.fillRect(x,y,i%3?1.5:2.5,i%3?1.5:2.5)}g.globalAlpha=1}
 else if(S.bg==='grid'||S.bg==='dots'||S.bg==='lines'){
  if(S.bg==='lines'){const gr=g.createRadialGradient(W/2,H*.2,0,W/2,H*.2,H*.6);gr.addColorStop(0,mix(t.acc,.35));gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
  g.strokeStyle=g.fillStyle=t.ink;g.globalAlpha=S.bg==='lines'?.14:.07;g.lineWidth=1;g.beginPath();
  for(let x=x0;x<W;x+=cell){if(S.bg==='dots')for(let y=y0;y<H;y+=cell)g.fillRect(x-1,y-1,2,2);else{g.moveTo(x,0);g.lineTo(x,H)}}
  if(S.bg==='grid')for(let y=y0;y<H;y+=cell){g.moveTo(0,y);g.lineTo(W,y)}
  g.stroke();g.globalAlpha=1}}
function fit(dt){const half=G.mode==='count'?E:Math.max(E,ext().a+7),want=Math.min(46,(H-40)/(2*half),W/(2*(half-2)));cell+=(want-cell)*Math.min(1,dt*4);OX=W/2;OY=H/2}
function drawGame(now,dt){const bt=BT[S.bt]||BT.classic,col=[bt.a,bt.b],sty=bt.s,t=UI[S.theme]||UI.midnight;G.flash=Math.max(0,G.flash-dt*2);
 if(G.mode==='count'){g.save();g.lineCap='butt';g.setLineDash([cell*.28,cell*.2]);g.lineDashOffset=-now/60;g.strokeStyle=G.flash>0?col[1]:t.ink;g.lineWidth=Math.max(2,cell*.1);
  g.beginPath();g.roundRect(sx(LO),sy(LO),(HI-LO+1)*cell,(HI-LO+1)*cell,cell*.25);g.stroke();g.restore()}
 const r=G.rot,ang=r?r.dir*Math.PI/2*(r.t*r.t*(3-2*Math.min(r.t,1))):0;
 g.save();g.translate(OX,OY);g.rotate(ang);g.translate(-OX,-OY);
 const sets=[new Set(),new Set()];
 for(const[k,v]of G.cells){const[x,y]=xy(k);
  if(v.c===2){g.fillStyle=sty==='line'?'rgba(0,0,0,.6)':'#2b3844';g.fillRect(sx(x)+1,sy(y)+1,cell-2,cell-2);g.strokeStyle='#8a949c';g.lineWidth=Math.max(1,cell*.05);g.beginPath();g.arc(OX+x*cell,OY+y*cell,cell*.2,0,7);g.stroke();continue}
  sets[v.c].add(k);
  if(sty==='line'){g.fillStyle=mix(col[v.c],.24);g.fillRect(sx(x)+1,sy(y)+1,cell-2,cell-2);const a=Math.max(0,1-(now-v.t)/1400);if(a>0)block(x,y,col[v.c],'line',a)}
  else block(x,y,col[v.c],sty,1)}
 if(sty==='line'){outlines(sets[0],col[0]);outlines(sets[1],col[1])}
 g.restore();
 if(state!=='over'&&!G.rot){const p=G.p,f=G.fl;let py=spawnY();
  if(f)py=f.y0+(f.y1-f.y0)*Math.min(1,f.t*f.t);
  else{const gy=landY(p.s,G.px);if(gy!==null){g.fillStyle=mix(t.ink,.13);g.strokeStyle=mix(t.ink,.2);g.lineWidth=1.5;
   for(const[a,b]of p.s){rr(sx(G.px+a)+2,sy(gy+b)+2,cell-4,cell*.18);g.fill();g.stroke()}}}
  for(const[a,b]of p.s)block(G.px+a,py+b,col[p.c],sty==='line'?'vid':sty,1);
  g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.arc(OX+G.px*cell,OY+py*cell,cell*.21,0,7);g.fill()}}
function frame(now){const dt=Math.min(.05,(now-last)/1e3||0);last=now;
 if(G){fit(dt);if(state==='play')update(dt)}else{OX=W/2;OY=H/2}
 drawBg(now);if(G)drawGame(now,dt);requestAnimationFrame(frame)}
function drawPrev(){const c=$('bprev'),x=c.getContext('2d'),bt=BT[S.bt]||BT.classic;x.clearRect(0,0,400,90);
 [bt.a,bt.b].forEach((col,i)=>{for(let k=0;k<4;k++){const px=20+i*190+k*38+(i?14:0),py=24+(k===2?-10:0)+(k===3?14:0);x.fillStyle=col;x.beginPath();x.roundRect(px,py+20,32,32,bt.s==='pixel'||bt.s==='flat'?0:8);x.fill()}})}
function resize(){const d=devicePixelRatio||1;W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)}
addEventListener('resize',resize);resize();

/* ---------- keys & menus ---------- */
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(k==='escape'){if($('set').classList.contains('on'))$('setBack').click();else if(state==='play')pause();else if(state==='pause')$('resume').click();return}
 if(!G||state!=='play')return;AC();
 if(k==='a'||k==='arrowleft')move(-1);else if(k==='d'||k==='arrowright')move(1);else if(k==='r'||k==='arrowup')rotate();
 else if(k===' '){e.preventDefault();if(!e.repeat)throwP()}});
function pause(){state='pause';show('pause')}
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{AC();newGame(b.dataset.m)});
$('pauseB').onclick=pause;
$('resume').onclick=()=>{state='play';show(null)};
$('restart').onclick=()=>newGame(G.mode);$('again').onclick=()=>newGame(G.mode);
const bestTag=()=>{$('bestR').textContent=best('count')?'Best '+best('count'):''};bestTag();
const toMenu=()=>{bestTag();state='menu';G=null;$('hud').innerHTML='';show('menu')};
$('quit').onclick=toMenu;$('quit2').onclick=toMenu;
$('gearB').onclick=()=>{$('set').classList.add('on');$('gearB').hidden=true};
$('settingsB').onclick=()=>{$('pause').classList.remove('on');$('set').classList.add('on')};
$('setBack').onclick=()=>{$('set').classList.remove('on');show(state==='pause'?'pause':state==='menu'?'menu':null)};
applyTheme();requestAnimationFrame(frame);
