
/* ---------- ARCADE ENGINE (canvas games) ---------- */
const DISP='"DIN Condensed","DIN Alternate","Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';
function palette(){const p=document.createElement('i');document.body.appendChild(p);const o={};for(const k of ['paper','card','kraft','kraft2','ink','ink2','line','taxi','brick','sign','sky','gry']){p.style.color=`var(--${k})`;o[k]=getComputedStyle(p).color}p.remove();return o}
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)};
const ICO={pause:'<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',play:'<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z" fill="currentColor"/></svg>',
 up:'<svg viewBox="0 0 24 24"><path d="M5 15l7-7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 rot:'<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 drop:'<svg viewBox="0 0 24 24"><path d="M12 4v12M6 11l6 6 6-6M5 21h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
const arrow=d=>ICO.up.replace('<svg ',`<svg style="transform:rotate(${{up:0,right:90,down:180,left:270}[d]}deg)" `);
function lockScreen(on){document.documentElement.classList.toggle('lock',on);
  // iPhone treats two fingers as pinch-zoom and cancels both touches; while a game holds the screen, block zoom/scroll gestures so every finger reaches the game
  if(!lockScreen.wired){lockScreen.wired=true;const L=()=>document.documentElement.classList.contains('lock'),ok=t=>t.closest&&t.closest('input,select,textarea,.modal');
   document.addEventListener('touchstart',e=>{if(L()&&e.touches.length>1&&!ok(e.target))e.preventDefault()},{passive:false});
   document.addEventListener('touchmove',e=>{if(L()&&!ok(e.target))e.preventDefault()},{passive:false});
   for(const g of ['gesturestart','gesturechange'])document.addEventListener(g,e=>{if(L())e.preventDefault()},{passive:false})}}
function Arcade(def){
  let best=LS.get('best_'+def.id,0),state='ready',G=null,raf=0,last=0,acc=0,C=palette();const STEP=1/120,ptrs=new Map();
  setTop(def.n,()=>restart(),'Restart');
  app.innerHTML=`${def.top?def.top():''}<div class="hud"><div class="chip"><small>${def.l1||'Score'}</small><b id="hs">0</b></div><div class="chip"><small>${def.l2||'Best'}</small><b id="hb">${def.l2?'—':best}</b></div>${def.extra?`<div class="chip"><small>${def.extra}</small><b id="hx">—</b></div>`:''}<button class="pause" id="hp" aria-label="Pause">${ICO.pause}</button></div>
  ${def.strip&&def.strip()==='both'?'<div class="strip top" id="st1"><i class="knob"></i><span>◀ top player slides here ▶</span></div>':''}<div class="stage" id="stg"><canvas id="cv"></canvas><div class="ov" id="ov"><b>${def.n}</b><span>${def.how}</span><em>Tap to start</em></div></div>
  ${def.strip?'<div class="strip" id="st2"><i class="knob"></i><span>◀ slide here ▶</span></div>':''}${def.pad==='dpad'?`<div class="dpad">${['up','left','down','right'].map(d=>`<button data-d="${d}" aria-label="${d}">${arrow(d)}</button>`).join('')}</div>`:def.pad==='fire'?`<div class="fpad"><button class="fire off" id="fireb" aria-label="Fire"><span class="fb"><i></i><b id="firel">Fire</b></span></button></div>`:def.pad==='blocks'?`<div class="bpad">${[['left',arrow('left')],['rot',ICO.rot],['right',arrow('right')],['down',arrow('down')],['hard',ICO.drop]].map(([d,i])=>`<button data-d="${d}" aria-label="${d}">${i}</button>`).join('')}</div>`:''}`;
  const cv=$('#cv'),ctx=cv.getContext('2d'),stg=$('#stg'),ov=$('#ov'),hs=$('#hs'),hb=$('#hb'),hx=$('#hx'),hp=$('#hp');let scale=1;
  function fit(){const pad=document.querySelector('.dpad,.bpad,.fpad,#st2'),ph=pad?pad.offsetHeight+12:0,top=stg.getBoundingClientRect().top+scrollY,avH=Math.max(220,innerHeight-top-ph-18),avW=app.clientWidth-24-3;
    scale=Math.min(avW/def.W,avH/def.H);const w=Math.floor(def.W*scale),h=Math.floor(def.H*scale),dpr=Math.min(3,devicePixelRatio||1);
    stg.style.width=w+3+'px';stg.style.height=h+3+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);ctx.setTransform(w*dpr/def.W,0,0,h*dpr/def.H,0,0)}
  let shA=0;const parts=[];
  const api={W:def.W,H:def.H,C,buzz,toast,score:n=>swap(hs,n),extra:v=>swap(hx,v),knob:(bot,top)=>{const a=$('#st2 .knob'),b=$('#st1 .knob');if(a)a.style.left=(bot*100).toFixed(1)+'%';if(b&&top!=null)b.style.left=(top*100).toFixed(1)+'%'},over:o=>gameOver(o),start:()=>start(),get state(){return state},
   shake:a=>{if(!RM)shA=Math.max(shA,a)},
   burst:(x,y,n,col,o={})=>{if(RM)n=Math.ceil(n/3);for(let i=0;i<n;i++){const an=(o.ang??-Math.PI/2)+(Math.random()-.5)*(o.spread??Math.PI*2),sp=(o.sp??120)*(.4+Math.random()*.8),l=(o.life??.6)*(.7+Math.random()*.5);parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,l,m:l,s:(o.size??3)*(.6+Math.random()*.7),col,g:o.g??500,r:Math.random()*6,vr:(Math.random()-.5)*14,sq:o.sq})}}};
  function restart(){closeModal();parts.length=0;shA=0;G=def.create(api);state='ready';showOv(def.n,def.how,'Tap to start');swap(hs,def.l1?G.label1():0);if(hx&&G.extra0!=null)hx.textContent=G.extra0;hp.innerHTML=ICO.pause}
  function showOv(b,s,em){ov.innerHTML=`<b>${b}</b><span>${s}</span><em>${em}</em>`;ov.hidden=false;blurIn(ov)}
  function hideOv(){const a=anim(ov,{opacity:[1,0],filter:['blur(0)','blur(6px)']},{duration:130,easing:'ease-in'});const f=()=>{ov.hidden=true};a?a.onfinish=f:f()}
  function start(){if(state==='ready'){state='play';hideOv();G.start&&G.start()}else if(state==='paused'){state='play';hideOv();hp.innerHTML=ICO.pause}}
  function pause(){if(state!=='play')return;state='paused';showOv('Paused',def.how,'Tap to resume');hp.innerHTML=ICO.play}
  function gameOver(o={}){if(state==='over')return;state='over';const sc=o.score??0,nb=!def.l2&&sc>best;if(nb){best=sc;LS.set('best_'+def.id,best);swap(hb,best)}buzz(o.win?'win':'bad');
    later(()=>showModal(`<h2>${o.title||'Game over'}</h2><p>${o.text||`Score ${sc}${nb?' · new best!':best?` · best ${best}`:''}`}</p><button class="btn" data-m="n">Play again</button><button class="btn alt" data-m="h">All games</button>`,{n:()=>{restart()},h:()=>{closeModal();location.hash=''}}),550)}
  hp.onclick=()=>state==='play'?pause():start();
  const loc=e=>{const r=cv.getBoundingClientRect();return{x:Math.max(0,Math.min(def.W,(e.clientX-r.left)/r.width*def.W)),y:Math.max(0,Math.min(def.H,(e.clientY-r.top)/r.height*def.H))}};
  // the whole screen is the controller: swipe/drag on the board or anywhere around it (empty space at the bottom too)
  const SKIP='.top:not(.strip),button,a,input,select,.seg,.modal,.menu,.hud,.dpad,.bpad';
  const pd=e=>{if(e.button>0||!modal.hidden)return;const t=e.target;if(t.closest&&t.closest(SKIP))return;if(!stg.contains(t)&&e.clientX<=26)return;e.preventDefault();
    if(state==='ready'||state==='paused'){start();if(!def.tapStart)return}if(state!=='play')return;const p=loc(e);ptrs.set(e.pointerId,{sx:e.clientX,sy:e.clientY,t:performance.now()});G.down&&G.down(p.x,p.y,e.pointerId,e)};
  const pm=e=>{if(state!=='play'||!ptrs.has(e.pointerId))return;const p=loc(e);G.move&&G.move(p.x,p.y,e.pointerId,e);
    if(def.liveSwipe&&G.swipe){const s=ptrs.get(e.pointerId);if(def.swipeOnce&&s.fired)return;const dx=e.clientX-s.sx,dy=e.clientY-s.sy;if(Math.max(Math.abs(dx),Math.abs(dy))>=16){G.swipe(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));s.sx=e.clientX;s.sy=e.clientY;s.fired=true}}};
  const up=e=>{const s=ptrs.get(e.pointerId);if(!s)return;ptrs.delete(e.pointerId);if(state!=='play')return;if(s.fired){G.up&&G.up(e.pointerId);return}const dx=e.clientX-s.sx,dy=e.clientY-s.sy,d=Math.hypot(dx,dy),p=loc(e);
    if(d<12&&performance.now()-s.t<350)G.tap&&G.tap(p.x,p.y);else if(d>=28)G.swipe&&G.swipe(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));G.up&&G.up(e.pointerId)};
  document.addEventListener('pointerdown',pd,{passive:false});document.addEventListener('pointermove',pm);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
  lockScreen(true);
  document.querySelectorAll('.dpad button,.bpad button').forEach(b=>{let rt=null;const d=b.dataset.d;
    b.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='ready'||state==='paused')start();if(state!=='play')return;buzz('tap');b.classList.add('dn');G.dir(d);if(['left','right','down'].includes(d)&&def.pad==='blocks'){rt=setTimeout(function rep(){if(state==='play')G.dir(d);rt=setTimeout(rep,55)},180)}});
    const s=()=>{clearTimeout(rt);b.classList.remove('dn')};b.addEventListener('pointerup',s);b.addEventListener('pointercancel',s);b.addEventListener('pointerleave',s)});
  onKey=e=>{const K={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key];
    if(e.key==='p'||e.key==='P'){state==='play'?pause():start();return}
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(state!=='play'){start();if(!def.tapStart)return}if(G.key)G.key('space');else if(G.tap)G.tap(def.W/2,def.H/2);return}
    if(K){e.preventDefault();if(state==='ready'||state==='paused')start();if(state==='play')(G.dir||(()=>{}))(K)}};
  function frame(t){raf=requestAnimationFrame(frame);const dt=Math.min(.05,last?(t-last)/1000:0);last=t;
    if(state==='play'&&modal.hidden&&!document.hidden){acc+=dt;while(acc>=STEP){G.update(STEP);acc-=STEP;if(state!=='play'){acc=0;break}}}
    if(state!=='paused'){for(const p of parts){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.l-=dt}for(let i=parts.length-1;i>=0;i--)if(parts[i].l<=0)parts.splice(i,1);shA*=Math.exp(-dt*12)}
    ctx.save();if(shA>.15)ctx.translate((Math.random()-.5)*shA*2,(Math.random()-.5)*shA*2);G.draw(ctx,t/1000);
    for(const p of parts){ctx.globalAlpha=Math.max(0,Math.min(1,p.l/p.m*1.4));ctx.fillStyle=p.col;if(p.sq){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s);ctx.restore()}else{ctx.beginPath();ctx.arc(p.x,p.y,p.s/2,0,7);ctx.fill()}}ctx.globalAlpha=1;ctx.restore()}
  const vis=()=>{if(document.hidden)pause()};document.addEventListener('visibilitychange',vis);
  const rs=()=>fit();addEventListener('resize',rs);
  if(def.setup)def.setup(restart);
  requestAnimationFrame(()=>{fit();restart();raf=requestAnimationFrame(frame)});
  cleanup=()=>{cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',vis);removeEventListener('resize',rs);document.removeEventListener('pointerdown',pd);document.removeEventListener('pointermove',pm);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);lockScreen(false)};
}


/* ---------- FUN CITY PALETTE + scene helpers ---------- */
const FUN={teal:'#2bb3a3',mint:'#8fe3c7',coral:'#ff6f59',pink:'#ff8fb1',mustard:'#f4b63f',orange:'#ff9f1c',plum:'#7b4ba0',lilac:'#b69be0',sky:'#56a8e6',navy:'#22305e',night:'#171a33',lime:'#8fd14f',red:'#e8483b',cream:'#fff4e0',ink:'#1f1d1a',asph:'#3d4050',neonP:'#ff4fa8',neonB:'#4fe0ff',neonY:'#ffe45c'};
const FUNC=[FUN.coral,FUN.teal,FUN.mustard,FUN.lilac,FUN.pink,FUN.sky,FUN.lime,FUN.orange];
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function neon(c,t,x,y,col,sz,al='center',glow=12){c.save();c.font=`700 ${sz}px ${DISP}`;c.textAlign=al;c.shadowColor=col;c.shadowBlur=glow;c.fillStyle=col;c.fillText(t,x,y);c.shadowBlur=0;c.fillStyle='rgba(255,255,255,.55)';c.fillText(t,x,y);c.restore()}
function cityRow(seed,W,hMin,hMax,wMin,wMax){const r=seeded(seed),o=[];let x=-10;while(x<W+10){const w=wMin+r()*(wMax-wMin),h=hMin+r()*(hMax-hMin),wins=[];for(let wy=10;wy<h-6;wy+=12)for(let wx=5;wx<w-7;wx+=9)wins.push([wx,wy,r()]);o.push({x,w,h,col:FUNC[Math.floor(r()*FUNC.length)],wins,ant:r()<.35,tank:r()<.25});x+=w+2}return{o,span:x+10}}
function drawCity(c,row,base,off,W,o={}){for(const b of row.o){const x0=((b.x-off)%row.span+row.span)%row.span-10;
  // a building keeps scrolling until it has fully left the screen on the left; only then does its copy appear on the right
  for(const x of [x0,x0-row.span]){if(x>W+10||x+b.w<-4)continue;const y=base-b.h;
  c.globalAlpha=o.alpha??1;c.fillStyle=o.col||b.col;c.fillRect(x,y,b.w,b.h+2);
  if(o.edge){c.strokeStyle=o.edge;c.lineWidth=1.5;c.strokeRect(x+.75,y+.75,b.w-1.5,b.h)}
  if(b.ant){c.fillStyle=o.col||b.col;c.fillRect(x+b.w/2-1,y-14,2,14);if(o.blink){c.fillStyle=Math.sin(o.blink*3+b.x)>0?'#ff4f4f':'#7a2a2a';c.beginPath();c.arc(x+b.w/2,y-15,2.4,0,7);c.fill()}}
  if(o.wins)for(const[wx,wy,q] of b.wins){if(q<o.wins){c.fillStyle=q<o.wins*.35?FUN.neonY:'rgba(255,244,224,.75)';c.fillRect(x+wx,y+wy,4.5,6)}}}}c.globalAlpha=1}
function cloud(c,x,y,s,col){c.fillStyle=col;c.beginPath();c.arc(x,y,12*s,0,7);c.arc(x+14*s,y-6*s,15*s,0,7);c.arc(x+30*s,y,12*s,0,7);c.rect(x,y,30*s,10*s);c.fill()}
function car(c,x,y,w,h,col,fwd,kind){c.save();c.translate(x+w/2,y+h/2);if(!fwd)c.scale(-1,1);const W2=w/2,H2=h/2;
  c.fillStyle='rgba(0,0,0,.25)';rr(c,-W2+2,-H2+4,w-4,h-4,7);c.fill();
  c.fillStyle=col;c.strokeStyle=FUN.ink;c.lineWidth=1.6;rr(c,-W2+2,-H2+2,w-4,h-6,7);c.fill();c.stroke();
  if(kind==='bus'){c.fillStyle='#bfe7ff';for(let i=-W2+8;i<W2-14;i+=13)c.fillRect(i,-H2+6,9,7);c.save();if(!fwd)c.scale(-1,1);c.fillStyle=FUN.cream;c.font=`700 8px ${DISP}`;c.textAlign='center';c.fillText('CITY TOUR',0,H2-7);c.restore()}
  else if(kind==='truck'){c.fillStyle='#bfe7ff';c.fillRect(W2-16,-H2+6,9,8);c.fillStyle=FUN.cream;rr(c,-W2+8,-H2+6,w-30,h-14,3);c.fill();c.fillStyle=FUN.mustard;c.beginPath();c.moveTo(-6,-H2-1);c.lineTo(-1,-H2-12);c.lineTo(4,-H2-1);c.fill();c.fillStyle=FUN.pink;c.beginPath();c.arc(-1,-H2-12,4,0,7);c.fill()}
  else{c.fillStyle='#bfe7ff';rr(c,-W2+w*.38,-H2+5,w*.34,h-14,3);c.fill();if(kind==='taxi'){c.fillStyle=FUN.ink;c.fillRect(-W2+w*.2,-H2+h*.42,w*.6,3)}}
  c.fillStyle=FUN.neonY;c.fillRect(W2-5,-H2+4,3,4);c.fillRect(W2-5,H2-9,3,4);c.fillStyle=FUN.ink;c.fillRect(-W2+6,-H2,7,3);c.fillRect(W2-13,-H2,7,3);c.fillRect(-W2+6,H2-4,7,3);c.fillRect(W2-13,H2-4,7,3);c.restore()}

/* ---------- BLOCK DROP ---------- */
const BSH={I:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1],[0,0,0]],S:[[0,1,1],[1,1,0],[0,0,0]],Z:[[1,1,0],[0,1,1],[0,0,0]],J:[[1,0,0],[1,1,1],[0,0,0]],L:[[0,0,1],[1,1,1],[0,0,0]]};
const BCOL={I:'#2bb3a3',O:'#f4b63f',T:'#9b5fd0',S:'#6cc04a',Z:'#ff6f59',J:'#4a8fe0',L:'#ff9f1c'};
const rotM=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse());
function blockCell(c,x,y,s,col){c.fillStyle=col;rr(c,x+1,y+1,s-2,s-2,3);c.fill();c.fillStyle='rgba(255,255,255,.22)';c.fillRect(x+3,y+3,s-6,2.5);c.lineWidth=1.6;c.strokeStyle='#1f1d1a';c.stroke();c.fillStyle='rgba(255,248,232,.6)';c.fillRect(x+s*.32,y+s*.3,s*.36,s*.28)}
const spr=(x,t,v,k,dt,z=.9)=>{const a=k*(t-x)-2*Math.sqrt(k)*z*v;v+=a*dt;return[x+v*dt,v]};
const BlockDrop=()=>Arcade({id:'blocks',n:'Block Drop',how:'Tap to turn · drag to slide · swipe down to drop',W:330,H:480,extra:'Lines',pad:'blocks',
 create(api){const CO=10,RO=20,S=24,B=Array.from({length:RO},()=>Array(CO).fill(0));let bag=[],cur,next,gT=0,lockT=0,lines=0,level=1,score=0,moves=0,gx=0,g0x=0,g0y=0,gAxis=null,gDrop=false;
  let px=0,py=0,vx=0,vy=0,rv=0,rvv=0,drop=null,clr=null,landT=0,landCells=[],nextPop=1;const rowOff=Array(RO).fill(0),rowV=Array(RO).fill(0);
  const take=()=>{if(!bag.length)bag=shuffle(Object.keys(BSH));return bag.pop()};
  const hit=(m,x,y)=>{for(let r=0;r<m.length;r++)for(let c=0;c<m[r].length;c++)if(m[r][c]){const X=x+c,Y=y+r;if(X<0||X>=CO||Y>=RO)return true;if(Y>=0&&B[Y][X])return true}return false};
  const spawn=()=>{const k=next||take();next=take();nextPop=0;const m=BSH[k].map(r=>r.slice());cur={k,m,x:Math.floor((CO-m[0].length)/2),y:k==='I'?-1:0};lockT=0;moves=0;gT=0;px=cur.x;py=cur.y-1.2;vx=vy=0;rv=rvv=0;if(hit(cur.m,cur.x,cur.y))api.over({score})};
  const grounded=()=>hit(cur.m,cur.x,cur.y+1);
  const mv=(dx,dy)=>{if(!hit(cur.m,cur.x+dx,cur.y+dy)){cur.x+=dx;cur.y+=dy;if(moves<15){lockT=0;if(dx)moves++}return true}if(dx){vx+=dx*-3}return false};
  const turn=()=>{if(cur.k==='O'){rv=.25;return true}const m=rotM(cur.m);for(const k of [0,-1,1,-2,2])if(!hit(m,cur.x+k,cur.y)){cur.m=m;cur.x+=k;rv=-Math.PI/2;rvv=0;if(moves<15){lockT=0;moves++}return true}return false};
  const grav=()=>Math.max(.05,.8*Math.pow(.84,level-1));
  const ghost=()=>{let y=cur.y;while(!hit(cur.m,cur.x,y+1))y++;return y};
  const cellsOf=(y=cur.y)=>{const o=[];cur.m.forEach((row,r)=>row.forEach((v,c)=>{if(v)o.push([cur.x+c,y+r])}));return o};
  const lock=(hard)=>{let top=false;const cs=cellsOf();cs.forEach(([x,y])=>{if(y<0)top=true;else B[y][x]=cur.k});if(top)return api.over({score});
    landCells=cs;landT=.22;const bottom=Math.max(...cs.map(c=>c[1]));cs.filter(c=>c[1]===bottom).forEach(([x,y])=>api.burst((x+.5)*S,(y+1)*S,hard?5:2,api.C.ink2,{ang:-Math.PI/2,spread:2.6,sp:hard?120:60,life:.45,size:2.2,g:420}));
    api.shake(hard?4:1.2);api.buzz(hard?'ok':'tap');
    const full=[];for(let r=0;r<RO;r++)if(B[r].every(Boolean))full.push(r);
    if(full.length){clr={rows:full,t:0};full.forEach(r=>{for(let x=0;x<CO;x++)api.burst((x+.5)*S,(r+.5)*S,3,FUNC[rand(8)],{sp:180,life:.8,size:4,sq:1,g:600})});api.shake(2+full.length*1.5);api.buzz(full.length>=4?'win':'ok');cur=null}
    else spawn()};
  const finishClear=()=>{const rows=clr.rows,keep=[];for(let r=0;r<RO;r++)if(!rows.includes(r))keep.push(r);
    const nb=[...Array(rows.length)].map(()=>Array(CO).fill(0)).concat(keep.map(r=>B[r]));
    keep.forEach((r,i)=>{const nr=rows.length+i,below=rows.filter(x=>x>r).length;rowOff[nr]=-below;rowV[nr]=0});for(let i=0;i<rows.length;i++){rowOff[i]=0;rowV[i]=0}
    for(let r=0;r<RO;r++)B[r]=nb[r];lines+=rows.length;score+=[0,100,300,500,800][rows.length]*level;level=1+Math.floor(lines/10);api.score(score);api.extra(lines);clr=null;spawn()};
  const hard=()=>{if(drop||!cur)return;const y=ghost(),d=y-cur.y;score+=2*d;api.score(score);drop={from:py,to:y,t:0,d:Math.min(.2,.05+.011*d)};cur.y=y};
  spawn();
  return{extra0:0,
   update(dt){landT=Math.max(0,landT-dt);nextPop=Math.min(1,nextPop+dt*5);
    for(let r=0;r<RO;r++)if(rowOff[r]<0||rowV[r]){rowV[r]+=70*dt;rowOff[r]+=rowV[r]*dt;if(rowOff[r]>=0){rowOff[r]=0;if(rowV[r]>4)rowV[r]*=-.2;else rowV[r]=0}}
    if(clr){clr.t+=dt;if(clr.t>=.2)finishClear();return}if(!cur)return;
    if(drop){drop.t+=dt;const k=Math.min(1,drop.t/drop.d);py=drop.from+(drop.to-drop.from)*k*k;px=cur.x;if(k>=1){drop=null;py=cur.y;lock(true)}return}
    if(!grounded()){gT+=dt;if(gT>=grav()){gT=0;mv(0,1)}lockT=0}else{lockT+=dt;if(lockT>.5){lock(false);return}}
    const ty=cur.y+(grounded()?0:Math.min(1,gT/grav()));[px,vx]=spr(px,cur.x,vx,1300,dt);[py,vy]=spr(py,ty,vy,900,dt);[rv,rvv]=spr(rv,0,rvv,620,dt,.62)},
   dir(d){if(drop||!cur)return;if(d==='left')mv(-1,0);else if(d==='right')mv(1,0);else if(d==='down'){if(mv(0,1)){score++;api.score(score);gT=0}}else if(d==='rot'||d==='up')turn();else if(d==='hard')hard()},
   key(k){if(k==='space')hard()},tap(){if(cur&&!drop&&!gDrop)turn()},swipe(d){if(d==='down'){if(!gDrop)hard();gDrop=true}else if(d==='up'&&cur&&!gDrop)turn()},
   // one gesture = one intent: once a swipe is clearly heading down it can no longer slide the piece sideways,
   // the drop fires mid-swipe, and nothing moves sideways again until the finger lifts and touches down anew
   down(x,y){gx=x;g0x=x;g0y=y;gAxis=null;gDrop=false},
   move(x,y){if(gAxis===null){const dx=x-g0x,dy=y-g0y;if(dy>S*.55&&dy>Math.abs(dx)*1.1)gAxis='v';else if(Math.abs(dx)>=S*.85)gAxis='h'}
    if(gAxis==='v'){if(!gDrop&&y-g0y>S*1.4){gDrop=true;hard()}return}
    if(gDrop||!cur||drop)return;while(x-gx>=S*.85){mv(1,0);gx+=S*.85}while(gx-x>=S*.85){mv(-1,0);gx-=S*.85}},
   draw(c,time){const d=this._d||(this._d={city:cityRow(7,240,60,190,24,44)});
    const g=c.createLinearGradient(0,0,0,480);g.addColorStop(0,'#1b1f45');g.addColorStop(.7,'#3b2a62');g.addColorStop(1,'#5a2f5e');c.fillStyle=g;c.fillRect(0,0,240,480);
    for(let i=0;i<26;i++){c.globalAlpha=.25+.35*(.5+.5*Math.sin(time*2+i*1.7));c.fillStyle=FUN.cream;c.fillRect((i*53)%236+2,(i*97)%250+4,1.8,1.8)}c.globalAlpha=1;
    c.fillStyle='rgba(255,228,92,.85)';c.beginPath();c.arc(190,60,16,0,7);c.fill();c.fillStyle='#1b1f45';c.beginPath();c.arc(197,55,15,0,7);c.fill();
    drawCity(c,d.city,480,0,240,{col:'rgba(12,12,34,.62)',wins:.22,blink:time});
    c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let i=1;i<CO;i++){c.beginPath();c.moveTo(i*S,0);c.lineTo(i*S,480);c.stroke()}for(let i=1;i<RO;i++){c.beginPath();c.moveTo(0,i*S);c.lineTo(240,i*S);c.stroke()}
    c.fillStyle='#b9473a';c.fillRect(240,0,90,480);c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=1;for(let y=0;y<480;y+=8){c.beginPath();c.moveTo(240,y);c.lineTo(330,y);c.stroke();for(let x=240+(y/8%2?6:0);x<330;x+=14){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+8);c.stroke()}}
    c.fillStyle=FUN.ink;c.fillRect(240,0,3,480);
    for(const[y,h] of [[10,92],[112,70],[192,70]]){c.fillStyle='#15183a';rr(c,248,y,76,h,8);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=2;c.stroke()}
    neon(c,'NEXT',286,30,FUN.neonP,17);neon(c,'LEVEL',286,134,FUN.neonB,15);neon(c,String(level),286,172,FUN.neonY,30);neon(c,'LINES',286,214,FUN.mint,15);neon(c,String(lines),286,252,FUN.neonY,30);
    if(next){const m=BSH[next],s=15,e=1-Math.pow(1-nextPop,3),ox=286-m[0].length*s/2,oy=44;c.save();c.translate(286,64);c.scale(e,e);c.translate(-286,-64);m.forEach((row,r)=>row.forEach((v,k)=>{if(v)blockCell(c,ox+k*s,oy+r*s,s,BCOL[next])}));c.restore()}
    c.save();c.translate(286,330);for(let i=0;i<3;i++){c.fillStyle=['#ff4f4f',FUN.neonY,'#4fd66f'][i];c.globalAlpha=Math.floor(time*.8)%3===i?1:.25;c.beginPath();c.arc(0,-24+i*24,8,0,7);c.fill()}c.globalAlpha=1;c.restore();
    for(let r=0;r<RO;r++){const fl=clr&&clr.rows.includes(r);for(let k=0;k<CO;k++)if(B[r][k]){
      if(fl){const t=clr.t/.2,s=S*(1-t*.9);c.globalAlpha=1-t;blockCell(c,k*S+(S-s)/2,r*S+(S-s)/2,s,FUN.cream);c.globalAlpha=1;continue}
      const land=landT>0&&landCells.some(([x,y])=>x===k&&y===r);blockCell(c,k*S,(r+rowOff[r])*S,S,BCOL[B[r][k]]);if(land){c.fillStyle=`rgba(255,250,235,${landT/.22*.6})`;c.fillRect(k*S+1,(r+rowOff[r])*S+1,S-2,S-2)}}}
    if(cur){const n=cur.m.length;if(!drop){const gy=ghost();cur.m.forEach((row,r)=>row.forEach((v,k)=>{if(v&&gy+r>=0){c.strokeStyle='rgba(255,244,224,.5)';c.setLineDash([3,3]);c.lineWidth=1.4;c.strokeRect((px+k)*S+3,(gy+r)*S+3,S-6,S-6);c.setLineDash([])}}))}
     if(drop){for(let i=3;i>=1;i--){const ty=py-i*.9;if(ty<drop.from)continue;c.globalAlpha=.14*(4-i);cur.m.forEach((row,r)=>row.forEach((v,k)=>{if(v)blockCell(c,(px+k)*S,(ty+r)*S,S,BCOL[cur.k])}));c.globalAlpha=1}}
     c.save();c.translate((px+n/2)*S,(py+n/2)*S);c.rotate(rv);cur.m.forEach((row,r)=>row.forEach((v,k)=>{if(v&&py+r>-1)blockCell(c,(k-n/2)*S,(r-n/2)*S,S,BCOL[cur.k])}));c.restore()}}}}});

/* ---------- RACCOON RUN ---------- */
const RW=17,RH=21;
function rMaze(){const g=Array.from({length:RH},()=>Array(RW).fill('#'));for(const r of [1,4,7,10,13,16,19])for(let c=1;c<RW-1;c++)g[r][c]='.';for(const c of [1,4,8,12,15])for(let r=1;r<RH-1;r++)g[r][c]='.';
  for(const [r,c] of [[2,6],[3,6],[5,10],[6,10],[14,6],[15,6],[17,10],[18,10],[8,2],[9,2],[11,14],[12,14]])g[r][c]='.';
  g[10][0]='.';g[10][RW-1]='.';for(const [r,c] of [[1,1],[1,15],[19,1],[19,15]])g[r][c]='o';g[10][8]=' ';g[16][8]=' ';return g}
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
const RaccoonRun=()=>Arcade({id:'raccoon',liveSwipe:true,n:'Raccoon Run',how:'Swipe or use the arrows. Eat every crumb, grab pizza to chase the rats.',W:340,H:420,extra:'Lives',pad:'dpad',
 create(api){let M,left,level=1,score=0,lives=3,dying=0,combo=0,tick=0;const T=20;
  const open=(c,r)=>r>=0&&r<RH&&M[r][(c+RW)%RW]!=='#';
  const P={};const rats=[0,1,2,3].map(i=>({i}));
  function reset(full){if(full){M=rMaze();left=0;M.forEach(r=>r.forEach(v=>{if(v==='.'||v==='o')left++}))}
    Object.assign(P,{c:8,r:16,t:0,dir:[-1,0],want:[-1,0]});rats.forEach((z,i)=>Object.assign(z,{c:8,r:10,t:0,dir:D4[i],mode:'wait',wait:1+i*2.2,fr:0}))}
  reset(true);
  function adv(e,sp,dt,choose){let d=sp*dt,g=0;while(d>1e-6&&g++<6){if(!e.dir[0]&&!e.dir[1]){choose(e);if(!e.dir[0]&&!e.dir[1])return}const rem=1-e.t;if(d<rem){e.t+=d;d=0}else{d-=rem;e.t=0;e.c=(e.c+e.dir[0]+RW)%RW;e.r+=e.dir[1];e.arrive&&e.arrive();choose(e)}}}
  P.arrive=()=>{const v=M[P.r][P.c];if(v==='.'){M[P.r][P.c]=' ';score+=10;left--;api.score(score)}else if(v==='o'){M[P.r][P.c]=' ';score+=50;left--;api.score(score);combo=0;api.buzz('ok');api.burst(P.c*T+10,P.r*T+10,12,api.C.taxi,{sp:120,life:.5,size:3,g:0});rats.forEach(z=>{if(z.mode==='run'){z.fr=Math.max(3,7.5-level*.6);z.dir=[-z.dir[0],-z.dir[1]];z.t=0}})}
    if(left<=0){level++;score+=500;api.score(score);api.buzz('win');api.toast('Block cleared! Level '+level);reset(true)}};
  const choP=e=>{const w=e.want;if(w&&open(e.c+w[0],e.r+w[1]))e.dir=w;else if(!open(e.c+e.dir[0],e.r+e.dir[1]))e.dir=[0,0]};
  const choR=z=>{let opts=D4.filter(d=>open(z.c+d[0],z.r+d[1])&&!(d[0]===-z.dir[0]&&d[1]===-z.dir[1]));if(!opts.length)opts=D4.filter(d=>open(z.c+d[0],z.r+d[1]));
    if(z.fr>0||Math.random()<.12){z.dir=opts[rand(opts.length)];return}
    let tx=P.c,ty=P.r;if(z.i===1){tx+=P.dir[0]*4;ty+=P.dir[1]*4}else if(z.i===2&&Math.hypot(P.c-z.c,P.r-z.r)<6){tx=1;ty=19}else if(z.i===3&&(tick|0)%8<4){tx=15;ty=1}
    let best=1e9;for(const d of opts){const dd=Math.hypot(z.c+d[0]-tx,z.r+d[1]-ty);if(dd<best){best=dd;z.dir=d}}};
  const pos=e=>[e.c+e.dir[0]*e.t,e.r+e.dir[1]*e.t];
  const want=d=>{const v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];if(!v)return;P.want=v;if(P.t>0&&v[0]===-P.dir[0]&&v[1]===-P.dir[1]){P.c=(P.c+P.dir[0]+RW)%RW;P.r+=P.dir[1];P.t=1-P.t;P.dir=v}else if(!P.dir[0]&&!P.dir[1])choP(P)};
  return{extra0:3,dir:want,swipe:want,
   update(dt){tick+=dt;if(dying>0){dying-=dt;if(dying<=0){if(lives<=0)return api.over({score});reset(false)}return}
    adv(P,6.2,dt,choP);const rs=Math.min(6.1,4.7+.3*(level-1));
    for(const z of rats){if(z.mode==='wait'||z.mode==='home'){z.wait-=dt;if(z.wait<=0){z.mode='run';z.c=8;z.r=10;z.t=0;z.fr=0;choR(z)}continue}
     if(z.fr>0)z.fr-=dt;adv(z,z.fr>0?3.1:rs,dt,choR);
     const[a,b]=pos(P),[x,y]=pos(z);if(Math.hypot(a-x,b-y)<.7){if(z.fr>0){score+=200*2**combo;combo=Math.min(3,combo+1);api.score(score);api.buzz('ok');z.mode='home';z.wait=3}else{lives--;api.extra(lives);api.buzz('bad');api.shake(6);dying=1.3;return}}}},
   draw(c,time){let d=this._d;if(!d||d.M!==M){const reg=Array.from({length:RH},()=>Array(RW).fill(-1)),bb=[];let id=0;
      for(let r=0;r<RH;r++)for(let k=0;k<RW;k++)if(M[r][k]==='#'&&reg[r][k]<0){const st=[[r,k]];reg[r][k]=id;const b=[k,r,k,r];while(st.length){const[a,z]=st.pop();b[0]=Math.min(b[0],z);b[1]=Math.min(b[1],a);b[2]=Math.max(b[2],z);b[3]=Math.max(b[3],a);for(const[dx,dy] of D4){const y=a+dy,x=z+dx;if(y>=0&&y<RH&&x>=0&&x<RW&&M[y][x]==='#'&&reg[y][x]<0){reg[y][x]=id;st.push([y,x])}}}bb.push(b);id++}
      const edges=new Set();for(let r=0;r<RH;r++)for(let k=0;k<RW;k++)if((r===0||k===0||r===RH-1||k===RW-1)&&reg[r][k]>=0)edges.add(reg[r][k]);d=this._d={M,reg,bb,edges}}
    const op=(r,k)=>r>=0&&r<RH&&k>=0&&k<RW&&M[r][k]!=='#';
    c.fillStyle=FUN.asph;c.fillRect(0,0,340,420);
    for(let r=0;r<RH;r++)for(let k=0;k<RW;k++){const x=k*T,y=r*T;
     if(M[r][k]==='#'){const id=d.reg[r][k],ed=d.edges.has(id),col=ed?'#2a2f55':FUNC[id%FUNC.length];c.fillStyle=col;c.fillRect(x,y,T,T);
      if(!ed){const lit=(r*7+k*3+id)%5===0;c.fillStyle=lit?FUN.neonY:'rgba(255,244,224,.6)';c.fillRect(x+5,y+5,4,5);c.fillRect(x+11,y+5,4,5);c.fillStyle='rgba(255,244,224,.6)';c.fillRect(x+5,y+11,4,5);c.fillRect(x+11,y+11,4,5)}
      c.strokeStyle=FUN.ink;c.lineWidth=2;c.beginPath();if(op(r-1,k)){c.moveTo(x,y);c.lineTo(x+T,y)}if(op(r+1,k)){c.moveTo(x,y+T);c.lineTo(x+T,y+T)}if(op(r,k-1)){c.moveTo(x,y);c.lineTo(x,y+T)}if(op(r,k+1)){c.moveTo(x+T,y);c.lineTo(x+T,y+T)}c.stroke()}
     else{const n=D4.filter(([dx,dy])=>op(r+dy,k+dx)).length;if(n>=3){c.fillStyle='rgba(255,244,224,.14)';for(let i=0;i<3;i++)c.fillRect(x+3+i*5,y+3,3,14)}
      const v=M[r][k];if(v==='.'){c.save();c.translate(x+10,y+10);c.rotate((r*7+k*3)%6);c.fillStyle=FUNC[(r+k)%8];rr(c,-3.5,-1.3,7,2.6,1.3);c.fill();c.restore()}
      else if(v==='o'){const s=1+.14*Math.sin(time*6);c.save();c.translate(x+10,y+10);c.scale(s,s);c.shadowColor=FUN.neonY;c.shadowBlur=10;c.fillStyle=FUN.mustard;c.strokeStyle=FUN.ink;c.lineWidth=1.5;c.beginPath();c.moveTo(-7,-6);c.lineTo(7,-6);c.lineTo(0,8);c.closePath();c.fill();c.shadowBlur=0;c.stroke();c.fillStyle=FUN.red;c.beginPath();c.arc(-2,-2,1.8,0,7);c.arc(2.5,0,1.6,0,7);c.fill();c.restore()}}}
    const SIGNS=['PIZZA','CAFE','OPEN','DINER','HOTEL','24/7','ARCADE','BAGELS'];let si=0;
    d.bb.forEach((b,i)=>{if(d.edges.has(i))return;const w=(b[2]-b[0]+1)*T,h=(b[3]-b[1]+1)*T;if(w>=60&&h>=40&&si<SIGNS.length){const col=[FUN.neonP,FUN.neonB,FUN.neonY][si%3],fl=Math.sin(time*9+i*5)>-.92;c.fillStyle='rgba(15,16,40,.75)';rr(c,b[0]*T+(w-48)/2,b[1]*T+h/2-9,48,16,4);c.fill();if(fl)neon(c,SIGNS[si],b[0]*T+w/2,b[1]*T+h/2+4,col,11,'center',8);si++}});
    c.strokeStyle=FUN.ink;c.lineWidth=3;c.strokeRect(1.5,1.5,337,417);
    for(const z of rats){if(z.mode==='home')continue;const[x,y]=pos(z),X=x*T+10,Y=y*T+10,fr=z.fr>0,blink=fr&&z.fr<1.6&&Math.sin(time*20)>0,fd=z.dir[0]||1;
     c.save();c.translate(X,Y);c.scale(fd<0?-1:1,1);c.strokeStyle=FUN.cream;c.lineWidth=1.4;c.beginPath();c.moveTo(-7,1);c.quadraticCurveTo(-13,-6,-15,2);c.stroke();
     if(fr){c.shadowColor=FUN.neonB;c.shadowBlur=10}c.fillStyle=fr?(blink?FUN.cream:FUN.sky):['#9a8b7c','#a1866b','#8c8f9e','#9f7e86'][z.i];c.beginPath();c.ellipse(0,1,8,6,0,0,7);c.fill();c.shadowBlur=0;c.strokeStyle=FUN.ink;c.lineWidth=1.3;c.stroke();
     c.fillStyle=FUN.pink;c.beginPath();c.arc(3,-5,2.6,0,7);c.fill();c.fillStyle=fr?FUN.ink:'#fff';c.beginPath();c.arc(5,-1,1.5,0,7);c.fill();c.restore()}
    const[x,y]=pos(P),X=x*T+10,Y=y*T+10,dd=dying>0?Math.max(0,dying/1.3):1;c.save();c.translate(X,Y);c.scale(dd,dd);
    c.fillStyle='#a39b90';c.strokeStyle=FUN.cream;c.lineWidth=1.6;c.beginPath();c.moveTo(-8,-4);c.lineTo(-6,-11);c.lineTo(-2,-6);c.moveTo(8,-4);c.lineTo(6,-11);c.lineTo(2,-6);c.fill();
    c.beginPath();c.arc(0,0,8.5,0,7);c.fill();c.stroke();c.fillStyle='#2a2622';rr(c,-8,-3.5,16,5,2.5);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-3.5,-1,1.5,0,7);c.arc(3.5,-1,1.5,0,7);c.fill();
    c.fillStyle='#e6ded2';c.beginPath();c.ellipse(0,4,3.8,2.8,0,0,7);c.fill();c.fillStyle=FUN.ink;c.beginPath();c.arc(0,3,1.3,0,7);c.fill();c.restore();
    if(dying>0&&lives>0)neon(c,'OUCH!',170,214,FUN.neonP,32)}}}});

/* ---------- FROG CROSSING ---------- */
const FDIST=[['Downtown','#f1d9b5','#d9b88f'],['Old Town','#ead0c4','#c9a291'],['Harbor','#dfe3d8','#b9c2b0'],['Chinatown','#f2cfc4','#d49b8b'],['Midtown','#e7dcc5','#c6b593'],['Uptown','#d9dbe6','#b3b6c8'],['Arts District','#f0d6e4','#cfa6bd']];
const fh=(a,b)=>{let h=(a*374761393+b*668265263+1013904223)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const FrogCrossing=()=>Arcade({id:'frog',liveSwipe:true,swipeOnce:true,n:'Frog Crossing',how:'Hop as far as you can. Dodge traffic and trains, ride logs and lily pads. The city never ends.',W:324,H:468,extra:'Lives',pad:'dpad',
 create(api){const CO=9,S=36,H=468;let score=0,best=0,lives=3,dying=0,topW=10,target=10,genTo=2,lastHaz='',dist=0;
  const rows=new Map();
  const diff=w=>Math.min(1,Math.max(0,w)/320);
  const mkLane=(w,type,sp,len,gap,extra)=>{const P=len+gap,n=Math.ceil((CO+len)/P)+1,off=Math.random()*P;return Object.assign({w,type,sp,len,span:n*P,xs:Array.from({length:n},(_,i)=>i*P+off-len),kinds:Array.from({length:n},()=>Math.random())},extra||{})};
  const safeRow=(w,park)=>{const R={w,type:park?'park':'walk',block:new Set(),obj:{}};
    if(w>3){const n=park?1+(Math.random()<.5+diff(w)*.3?1:0)+(Math.random()<.25?1:0):(Math.random()<.55?1:0)+(Math.random()<.3?1:0);
     for(let i=0;i<n;i++){const c=rand(CO);R.block.add(c);R.obj[c]=park?(Math.random()<.75?'tree':'bush'):['planter','hydrant','bench','cart'][rand(4)]}}
    return R};
  const fixPath=(lo,hi)=>{// make sure every open stretch of a safe row can reach an open cell in the safe row above it
    for(let w=lo;w<hi;w++){const A=rows.get(w),B=rows.get(w+1);if(!A||!B||!A.block||!B.block)continue;
     let c=0;while(c<CO){if(A.block.has(c)){c++;continue}let s=c;while(c<CO&&!A.block.has(c))c++;let ok=false;for(let k=s;k<c;k++)if(!B.block.has(k))ok=true;if(!ok)for(let k=s;k<c;k++)B.block.delete(k)}}};
  const genChunk=()=>{const w0=genTo+1,d=diff(w0);let pick=Math.random(),haz;
    if(w0<8)haz='road';else if(pick<.44)haz='road';else if(pick<.76)haz='river';else haz='rail';
    if(haz===lastHaz&&haz==='rail')haz='road';lastHaz=haz;let w=w0;
    if(haz==='road'){const n=1+rand(2)+Math.round(d*2+Math.random()*1.6);let dir=Math.random()<.5?1:-1;
     for(let i=0;i<n;i++,w++){const len=Math.random()<.18+d*.12?3:Math.random()<.35?2:1,sp=(.9+Math.random()*1.3)*(1+d*.9)*dir,gap=Math.max(1.7,(2.4+Math.random()*2.2)*(1-d*.35)+len*.35);rows.set(w,mkLane(w,'road',sp,len,gap));if(Math.random()<.75)dir=-dir}}
    else if(haz==='river'){const n=1+rand(2)+Math.round(d*1.5+Math.random()*1.4);let dir=Math.random()<.5?1:-1;
     for(let i=0;i<n;i++,w++){if(n>=2&&i>0&&Math.random()<.28){const pads=new Set();const k=3+rand(2);while(pads.size<k)pads.add(rand(CO));rows.set(w,{w,type:'pads',pads});continue}
      const len=Math.max(2,4-Math.floor(d*1.6+Math.random()*1.4)),sp=(.8+Math.random()*1.0)*(1+d*.6)*dir,gap=2+Math.random()*1.4+d*1.1;rows.set(w,mkLane(w,'log',sp,len,gap));dir=-dir}}
    else{const n=Math.random()<.3?2:1;for(let i=0;i<n;i++,w++)rows.set(w,{w,type:'rail',sp:(Math.random()<.5?1:-1)*(13+d*5),len:11,xs:[],t:1.5+Math.random()*3.5,warn:false,col:[FUN.teal,FUN.red,FUN.sky,FUN.orange,FUN.lilac][rand(5)],kinds:[0]})}
    const ns=1+(Math.random()<.35?1:0),park=Math.random()<.35;for(let i=0;i<ns;i++,w++)rows.set(w,safeRow(w,park));
    fixPath(w0-1,w-1);genTo=w-1};
  const row=w=>{while(genTo<w)genChunk();if(!rows.has(w))rows.set(w,safeRow(w,false));return rows.get(w)};
  for(let w=-4;w<=2;w++)rows.set(w,{w,type:'walk',block:new Set(),obj:{}});
  let F={x:4,w:0,hop:0,fx:4,fw:0,safeW:0,safeX:4},vX=4,vW=0;
  const sy=w=>(topW-w)*S;
  const die=(kind,hit)=>{if(dying>0)return;lives--;api.extra(lives);api.buzz('bad');dying=1.1;F.dead=kind;const R=row(F.w),wet=kind==='water';if(kind==='car'){R.stop=true;R.hit=hit}api.shake(wet?3:6);api.burst((vX+.5)*S,sy(vW)+S/2,wet?16:12,wet?'#cfe3ee':api.C.ink,{sp:wet?150:130,life:.6,size:wet?4:3.5,g:wet?600:300,sq:!wet})};
  const hop=(dx,dy)=>{if(dying>0)return;const nw=F.w-dy,nx=F.x+dx;if(nx<-.4||nx>CO-.6)return;if(nw<Math.floor(topW)-11)return;
    const R=row(nw);if(R.block&&R.block.has(Math.round(nx))){F.bump=.15;F.bdx=dx;F.bdy=dy;return}
    F.fx=vX;F.fw=vW;F.w=nw;F.x=nx;F.hop=.14;if(R.type!=='log')F.x=Math.round(F.x);
    target=Math.max(target,nw+9);
    if(nw>best){best=nw;score=best*10;api.score(score);const dd=Math.floor(best/50);
     if(dd>dist){dist=dd;api.buzz('win');api.toast(FDIST[dd%FDIST.length][0]+' · '+best+' rows');if(lives<5){lives++;api.extra(lives)}api.burst(nx*S+18,sy(nw),22,FUNC[rand(8)],{sp:170,life:.8,size:4,sq:1,g:400})}}};
  const dirMap={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  return{extra0:3,dir:d=>{const v=dirMap[d];if(v)hop(v[0],v[1])},swipe:d=>{const v=dirMap[d];if(v)hop(v[0],v[1])},tap:()=>hop(0,-1),
   update(dt){row(Math.ceil(topW)+3);
    for(const R of rows.values()){if(R.stop)continue;
     if(R.type==='road'||R.type==='log')R.xs=R.xs.map(x=>{x+=R.sp*dt;if(R.sp>0&&x>CO)x-=R.span;if(R.sp<0&&x+R.len<0)x+=R.span;return x});
     else if(R.type==='rail'){if(R.xs.length){R.xs[0]+=R.sp*dt;if(R.xs[0]>CO+1||R.xs[0]+R.len<-1){R.xs=[];R.t=2+Math.random()*4}}else{R.t-=dt;R.warn=R.t<1.3;if(R.t<=0){R.warn=false;R.xs=[R.sp>0?-R.len:CO]}}}}
    topW+=(target-topW)*Math.min(1,dt*5);
    const low=Math.min(Math.floor(topW)-16,F.safeW-2);for(const w of rows.keys())if(w<low)rows.delete(w);
    if(F.hop>0)F.hop-=dt;if(F.bump>0)F.bump-=dt;
    if(dying>0){dying-=dt;if(dying<=0){if(lives<=0)return api.over({score});for(const R of rows.values())R.stop=false;F={x:F.safeX,w:F.safeW,hop:0,fx:F.safeX,fw:F.safeW,safeW:F.safeW,safeX:F.safeX};vX=F.x;vW=F.w;target=Math.max(F.w+9,Math.min(target,F.w+11))}return}
    const R=row(F.w),cx=F.x+.5;
    if(R.type==='walk'||R.type==='park'){if(F.hop<=0){F.safeW=F.w;F.safeX=Math.round(F.x)}}
    else if(R.type==='log'){if(F.hop<=0){const on=R.xs.some(x=>cx>=x+.04&&cx<=x+R.len-.04);if(!on)return die('water')}F.x+=R.sp*dt;if(F.x<-.45||F.x>CO-.55)die('water')}
    else if(R.type==='pads'){if(F.hop<=0&&!R.pads.has(Math.round(F.x)))die('water')}
    else if(F.hop<=0){const hit=R.xs.findIndex(x=>F.x+.74>x+.12&&F.x+.26<x+R.len-.12);if(hit>=0)die('car',hit)}},
   draw(c,time){const pal=FDIST[Math.floor(Math.max(0,F.w)/50)%FDIST.length];
    const wTop=Math.ceil(topW)+1,wBot=Math.floor(topW)-13;
    for(let w=wTop;w>=wBot;w--){const R=row(w),y=sy(w),t=R.type,dp=FDIST[Math.floor(Math.max(0,w)/50)%FDIST.length];
     if(t==='walk'){c.fillStyle=dp[1];c.fillRect(0,y,324,S);c.strokeStyle='rgba(120,90,60,.22)';c.lineWidth=1;for(let i=0;i<=18;i++){c.beginPath();c.moveTo(i*18,y);c.lineTo(i*18,y+S);c.stroke()}c.fillStyle=dp[2];c.fillRect(0,y+S-4,324,4);
      for(let i=0;i<CO;i++){const X=i*S+S/2,o=R.obj[i],h=fh(w,i);
       if(o==='planter'){c.fillStyle='#a8743f';rr(c,X-13,y+16,26,14,3);c.fill();c.strokeStyle=FUN.ink;c.lineWidth=1.4;c.stroke();for(let k=0;k<4;k++){c.fillStyle=FUNC[(k+w)%8];c.beginPath();c.arc(X-9+k*6,y+13,3.6,0,7);c.fill()}}
       else if(o==='hydrant'){c.fillStyle=FUN.red;rr(c,X-5,y+9,10,19,3);c.fill();c.fillRect(X-8,y+15,16,5);c.fillStyle=FUN.ink;c.fillRect(X-6,y+26,12,3)}
       else if(o==='bench'){c.fillStyle='#8a5a34';c.fillRect(X-15,y+12,30,5);c.fillRect(X-15,y+20,30,5);c.fillStyle=FUN.ink;c.fillRect(X-13,y+25,3,6);c.fillRect(X+10,y+25,3,6)}
       else if(o==='cart'){c.fillStyle=FUN.cream;rr(c,X-14,y+14,28,14,3);c.fill();c.strokeStyle=FUN.ink;c.lineWidth=1.4;c.stroke();c.fillStyle=[FUN.red,FUN.teal,FUN.mustard][w%3];c.beginPath();c.moveTo(X-16,y+13);c.lineTo(X,y+3);c.lineTo(X+16,y+13);c.closePath();c.fill();c.fillStyle=FUN.ink;c.beginPath();c.arc(X-8,y+30,3,0,7);c.arc(X+8,y+30,3,0,7);c.fill()}
       else if(h<.06){c.fillStyle='#6b6157';c.beginPath();c.arc(X,y+S/2,8,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1;c.beginPath();c.arc(X,y+S/2,5,0,7);c.stroke()}}}
     else if(t==='park'){c.fillStyle='#7cc35a';c.fillRect(0,y,324,S);for(let i=0;i<12;i++){const h=fh(w,i+20);c.fillStyle=[FUN.pink,FUN.neonY,FUN.cream][i%3];c.beginPath();c.arc(h*324,y+5+fh(w,i+40)*26,2,0,7);c.fill()}
      for(let i=0;i<CO;i++){const X=i*S+S/2,o=R.obj[i];if(o==='tree'){c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(X+2,y+S-6,13,4,0,0,7);c.fill();c.fillStyle='#7a5230';c.fillRect(X-3,y+18,6,12);c.fillStyle='#2e8b6e';c.beginPath();c.arc(X,y+14,13,0,7);c.fill();c.fillStyle='#45b088';c.beginPath();c.arc(X-4,y+10,7,0,7);c.fill()}
       else if(o==='bush'){c.fillStyle='#3a9a6b';c.beginPath();c.arc(X-6,y+21,8,0,7);c.arc(X+6,y+21,8,0,7);c.arc(X,y+15,9,0,7);c.fill();c.fillStyle=FUN.pink;c.beginPath();c.arc(X-3,y+15,2,0,7);c.arc(X+5,y+19,2,0,7);c.fill()}}}
     else if(t==='road'){c.fillStyle='#45475a';c.fillRect(0,y,324,S);const up=rows.get(w+1);if(up&&up.type==='road'){const yel=(up.sp>0)!==(R.sp>0);c.strokeStyle=yel?FUN.mustard:'rgba(255,244,224,.6)';c.setLineDash(yel?[]:[12,10]);c.lineWidth=2;c.beginPath();c.moveTo(0,y);c.lineTo(324,y);c.stroke();c.setLineDash([])}}
     else if(t==='log'||t==='pads'){c.fillStyle=w%2?'#2bb3a3':'#26a596';c.fillRect(0,y,324,S);c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.6;for(let i=0;i<6;i++){const wx=((i*60+time*22*(w%2?1:-1))%360+360)%360-20;c.beginPath();c.moveTo(wx,y+22);c.quadraticCurveTo(wx+6,y+16,wx+12,y+22);c.stroke()}
      c.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<4;i++){const sx=((i*97+w*31+time*30)%340);c.globalAlpha=.5+.5*Math.sin(time*5+i+w);c.fillRect(sx,y+8+(i*7)%20,2,2)}c.globalAlpha=1;
      if(t==='pads')for(const p of R.pads){const X=p*S+S/2,Y=y+S/2+Math.sin(time*2+p)*1.2;c.fillStyle='#4fae5c';c.beginPath();c.moveTo(X,Y);c.arc(X,Y,14,.35,Math.PI*2-.05);c.closePath();c.fill();c.strokeStyle='#2f7d3e';c.lineWidth=1.4;c.stroke();if(fh(w,p)<.4){c.fillStyle=FUN.pink;c.beginPath();c.arc(X-5,Y-4,3.2,0,7);c.fill();c.fillStyle=FUN.neonY;c.beginPath();c.arc(X-5,Y-4,1.3,0,7);c.fill()}}}
     else if(t==='rail'){c.fillStyle='#9a8f83';c.fillRect(0,y,324,S);c.fillStyle='#7a5a3c';for(let i=0;i<19;i++)c.fillRect(i*18+3,y+4,7,S-8);c.fillStyle='#c9ccd3';c.fillRect(0,y+9,324,3);c.fillRect(0,y+S-12,324,3);
      const on=R.warn&&Math.sin(time*18)>0;for(const lx of [10,314]){c.fillStyle=FUN.ink;c.fillRect(lx-1,y+2,2,8);c.fillStyle=on?'#ff3b3b':'#5a2a2a';c.beginPath();c.arc(lx,y+5,4,0,7);c.fill();if(on){c.fillStyle='rgba(255,59,59,.25)';c.beginPath();c.arc(lx,y+5,10,0,7);c.fill()}}
      if(R.warn){c.fillStyle=`rgba(255,59,59,${(.08+.08*Math.sin(time*18)).toFixed(3)})`;c.fillRect(0,y,324,S)}}}
    for(let w=wTop;w>=wBot;w--){const R=rows.get(w);if(!R||!R.xs)continue;const y=sy(w);R.xs.forEach((x,i)=>{const X=x*S,wd=R.len*S;
     if(R.type==='log'){c.fillStyle='#a8743f';rr(c,X+2,y+6,wd-4,S-12,10);c.fill();c.strokeStyle=FUN.ink;c.lineWidth=1.6;c.stroke();c.strokeStyle='rgba(0,0,0,.22)';c.beginPath();c.moveTo(X+10,y+14);c.lineTo(X+wd-14,y+14);c.moveTo(X+16,y+22);c.lineTo(X+wd-10,y+22);c.stroke();c.fillStyle='#d6a66c';c.beginPath();c.ellipse(X+wd-8,y+S/2,4,8,0,0,7);c.fill()}
     else if(R.type==='rail'){const n=Math.round(R.len/3.6),cw=wd/n;for(let k=0;k<n;k++){const cx0=X+k*cw;c.fillStyle=R.col;rr(c,cx0+2,y+3,cw-4,S-6,6);c.fill();c.strokeStyle=FUN.ink;c.lineWidth=1.6;c.stroke();c.fillStyle='rgba(255,255,255,.85)';for(let q=0;q<4;q++)c.fillRect(cx0+10+q*(cw-20)/4,y+9,(cw-20)/4-5,8);c.fillStyle=FUN.cream;c.fillRect(cx0+4,y+S-13,cw-8,3)}
      const nose=R.sp>0?X+wd-6:X+6;c.fillStyle=FUN.neonY;c.beginPath();c.arc(nose,y+S/2,3.5,0,7);c.fill()}
     else{if(R.stop&&R.hit===i){c.strokeStyle='rgba(20,18,15,.55)';c.lineWidth=3;const back=R.sp>0?X-10:X+wd+10,dir=R.sp>0?-1:1;for(const yy of [y+10,y+S-10]){c.beginPath();c.moveTo(back,yy);c.lineTo(back+dir*34,yy);c.stroke()}}
      const kind=R.len===3?'bus':R.len===2?(R.kinds[i]<.5?'truck':'taxi'):'car',col=kind==='bus'?FUN.red:kind==='truck'?FUN.pink:kind==='taxi'?FUN.mustard:[FUN.teal,FUN.coral,FUN.lilac,FUN.sky,FUN.orange,FUN.lime][Math.floor(R.kinds[i]*6)];car(c,X+2,y+4,wd-4,S-6,col,R.sp>0,kind)}})}
    const k=F.hop>0?1-F.hop/.14:1,e=1-Math.pow(1-k,3);vX=F.fx+(F.x-F.fx)*e;vW=F.fw+(F.w-F.fw)*e;if(F.hop<=0){F.fx=F.x;F.fw=F.w}
    const bmp=F.bump>0?Math.sin((1-F.bump/.15)*Math.PI)*5:0,lift=Math.sin(k*Math.PI),X=vX*S+S/2+(F.bump>0?F.bdx*bmp:0),Y=sy(vW)+S/2-lift*7+(F.bump>0?F.bdy*bmp:0),hs=1+lift*.22;
    c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(vX*S+S/2,sy(vW)+S/2+10,10-lift*3,4,0,0,7);c.fill();c.save();c.translate(X,Y);c.scale(hs*(1-lift*.06),hs*(1+lift*.1));
    const frog=()=>{c.fillStyle='#7bd34a';c.strokeStyle=FUN.ink;c.lineWidth=1.6;c.beginPath();c.ellipse(0,3,11,10,0,0,7);c.fill();c.stroke();for(const s of [-1,1]){c.fillStyle='#7bd34a';c.beginPath();c.arc(s*6,-7,4.5,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(s*6,-7.5,2.4,0,7);c.fill();c.fillStyle=FUN.ink;c.beginPath();c.arc(s*6,-7,1.2,0,7);c.fill();c.fillStyle='rgba(255,143,177,.8)';c.beginPath();c.arc(s*7,4,2.4,0,7);c.fill()}
     c.strokeStyle=FUN.ink;c.beginPath();c.moveTo(-12,8);c.lineTo(-15,13);c.moveTo(12,8);c.lineTo(15,13);c.moveTo(-3,7);c.quadraticCurveTo(0,9,3,7);c.stroke()};
    if(dying>0){const t=1-dying/1.1;if(F.dead==='water'){const s2=Math.max(0,1-t*1.8);if(s2>0){c.save();c.scale(s2,s2);c.globalAlpha=s2;frog();c.restore()}c.restore();c.save();c.translate(X,Y+4);for(let q=0;q<3;q++){const r2=(t*34+q*10)%34+4;c.strokeStyle=`rgba(255,255,255,${(.8*(1-r2/38)).toFixed(2)})`;c.lineWidth=2.2;c.beginPath();c.ellipse(0,0,r2,r2*.45,0,0,7);c.stroke()}c.restore();c.save();neon(c,'SPLASH!',X,Y-24,FUN.neonB,16)}
     else{c.save();c.scale(1.55,.3);frog();c.restore();c.restore();c.save();if(Math.sin(t*30)>-.3)neon(c,'BEEP!',X,Y-24,FUN.neonY,18)}}else frog();c.restore();
    c.save();c.font='700 11px ui-monospace,monospace';c.textAlign='left';const lab=pal[0].toUpperCase()+' · ROW '+Math.max(0,best);const tw=c.measureText(lab).width+14;c.fillStyle='rgba(20,18,15,.55)';rr(c,6,6,tw,18,9);c.fill();c.fillStyle='#fff';c.fillText(lab,13,19);c.restore()}}}});

/* ---------- PIGEON FLAP ---------- */
const PigeonFlap=()=>Arcade({id:'pigeon',n:'Pigeon Flap',how:'Tap to flap between the towers. Don’t hit the street.',W:300,H:500,tapStart:true,
 create(api){let y=230,vy=0,tw=[],spT=0,score=0,sp=135,dist=0,wing=0,dead=false;const PX=80,R=11,GY=440;
  const flap=()=>{if(dead)return;vy=-390;wing=.18;api.buzz('tap')};
  return{start:flap,down:flap,key:flap,dir:d=>{if(d==='up')flap()},
   update(dt){if(dead)return;vy+=1350*dt;y+=vy*dt;wing=Math.max(0,wing-dt);dist+=sp*dt;spT-=dt;
    if(spT<=0){spT=1.55;const gap=Math.max(118,152-score*1.6);tw.push({x:310,g:100+Math.random()*(GY-200),gap,p:false,h:Math.random()})}
    tw.forEach(t=>{t.x-=sp*dt;if(!t.p&&t.x+52<PX){t.p=true;score++;api.score(score);api.buzz('tap')}});tw=tw.filter(t=>t.x>-60);sp=135+Math.min(60,score*2);
    const hitR=(x,yy,w,h)=>{const cx=Math.max(x,Math.min(PX,x+w)),cy=Math.max(yy,Math.min(y,yy+h));return Math.hypot(PX-cx,y-cy)<R};
    if(y+R>GY||y<R||tw.some(t=>hitR(t.x,0,52,t.g-t.gap/2)||hitR(t.x,t.g+t.gap/2,52,GY))){dead=true;api.shake(6);api.burst(PX,y,14,'#8f8b86',{sp:160,life:1,size:5,g:250,sq:1});api.over({score})}},
   draw(c,time){const d=this._d||(this._d={far:cityRow(3,300,90,190,30,56),mid:cityRow(9,300,50,130,26,46)});
    const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#ff8fb1');g.addColorStop(.55,'#ffb36b');g.addColorStop(1,'#ffe3a8');c.fillStyle=g;c.fillRect(0,0,300,GY);
    c.save();c.shadowColor='#fff1c2';c.shadowBlur=30;c.fillStyle='#fff1c2';c.beginPath();c.arc(205,300,52,0,7);c.fill();c.restore();
    for(let i=0;i<4;i++){const cx=((i*120-dist*.08-time*6)%460+460)%460-80;cloud(c,cx,60+i*38,.9+(i%2)*.4,'rgba(255,255,255,.75)')}
    const bx=((time*14)%520)-110;c.save();c.translate(bx,96);c.fillStyle=FUN.lilac;c.strokeStyle=FUN.ink;c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,40,13,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(-36,-2);c.lineTo(-48,-12);c.lineTo(-48,10);c.closePath();c.fill();c.stroke();c.fillStyle=FUN.ink;rr(c,-10,11,20,6,2);c.fill();c.fillStyle=FUN.cream;c.font=`700 9px ${DISP}`;c.textAlign='center';c.fillText('TRAVEL GAMES',0,3);c.restore();
    drawCity(c,d.far,GY,dist*.15,300,{col:'#9a5fb0',alpha:.55});
    drawCity(c,d.mid,GY,dist*.35,300,{col:'#d65a7a',alpha:.85,wins:.35});
    tw.forEach((t,ti)=>{if(!t.col){t.col=FUNC[rand(8)];t.sign=['HOTEL','EAT','JAZZ','OPEN','BAR','DELI'][rand(6)];t.sc=[FUN.neonP,FUN.neonB,FUN.neonY][rand(3)]}
     const top=t.g-t.gap/2,bot=t.g+t.gap/2;
     for(const [yy,h,isTop] of [[0,top,1],[bot,GY-bot,0]]){c.fillStyle=t.col;c.fillRect(t.x,yy,52,h);c.fillStyle='rgba(0,0,0,.14)';c.fillRect(t.x+38,yy,14,h);c.strokeStyle=FUN.ink;c.lineWidth=2;c.strokeRect(t.x,yy,52,h);
      for(let wy=yy+8;wy<yy+h-8;wy+=14)for(let wx=t.x+7;wx<t.x+44;wx+=12){const lit=((wx*7+wy*3)|0)%5===0;c.fillStyle=lit?FUN.neonY:'rgba(255,244,224,.8)';c.fillRect(wx,wy,6,7)}
      c.fillStyle=FUN.ink;if(isTop){c.fillRect(t.x-4,yy+h-10,60,10);c.fillStyle=t.col;c.fillRect(t.x-2,yy+h-8,56,4)}else{c.fillRect(t.x-4,yy,60,10);c.fillRect(t.x+24,yy-14,2,14);c.fillStyle=Math.sin(time*4+ti)>0?'#ff4f4f':'#7a2a2a';c.beginPath();c.arc(t.x+25,yy-15,3,0,7);c.fill()}}
     if(GY-bot>70){c.fillStyle='rgba(15,16,40,.85)';rr(c,t.x+8,bot+20,36,14,3);c.fill();neon(c,t.sign,t.x+26,bot+31,t.sc,10,'center',8)}});
    c.fillStyle='#f1d9b5';c.fillRect(0,GY,300,12);c.fillStyle='#45475a';c.fillRect(0,GY+12,300,48);c.strokeStyle=FUN.mustard;c.lineWidth=3;c.setLineDash([18,14]);c.lineDashOffset=dist;c.beginPath();c.moveTo(0,GY+36);c.lineTo(300,GY+36);c.stroke();c.setLineDash([]);
    const py=api.state==='ready'?230+Math.sin(time*3)*8:y,ang=api.state==='ready'?0:Math.max(-.5,Math.min(1.1,vy/600));c.save();c.translate(PX,py);c.rotate(ang);
    c.fillStyle='#9a96a0';c.strokeStyle=FUN.ink;c.lineWidth=1.6;c.beginPath();c.ellipse(0,2,13,9,0,0,7);c.fill();c.stroke();
    c.fillStyle='#5aa58f';c.beginPath();c.arc(9,-5,6,0,7);c.fill();c.stroke();c.fillStyle='#b46fc4';c.beginPath();c.arc(7,0,3.5,0,7);c.fill();c.fillStyle='#ff9f1c';c.beginPath();c.arc(11,-6,1.7,0,7);c.fill();c.fillStyle=FUN.mustard;c.beginPath();c.moveTo(14,-5);c.lineTo(19,-3.5);c.lineTo(14,-2);c.fill();
    const wf=wing>0||api.state==='ready'&&Math.sin(time*12)>0?-1:1;c.fillStyle='#7d7984';c.beginPath();c.ellipse(-3,wf>0?1:-3,9,wf>0?4.5:3.2,wf>0?-.2:.35,0,7);c.fill();c.stroke();
    c.fillStyle=FUN.ink;c.beginPath();c.moveTo(-12,2);c.lineTo(-19,5);c.lineTo(-12,6);c.fill();c.restore();
    if(api.state!=='ready'){c.font=`700 56px ${DISP}`;c.textAlign='center';c.lineWidth=6;c.strokeStyle=FUN.ink;c.strokeText(score,150,80);c.fillStyle=FUN.cream;c.fillText(score,150,80)}}}}});

/* ---------- PADDLE BALL ---------- */
let pMode=LS.get('pmode','cpu');
const PaddleBall=()=>Arcade({id:'paddle',n:'Paddle Ball',how:'Slide in the strip under the court (or anywhere) to move. First to 7 wins.',strip:()=>pMode==='2p'?'both':'bottom',W:300,H:480,l1:'Score',l2:'First to',
 top:()=>`<div class="row"><div class="seg" id="pmode"><button data-pm="cpu" class="${pMode==='cpu'?'on':''}">vs Phone</button><button data-pm="2p" class="${pMode==='2p'?'on':''}">2 Players</button></div><span class="meta">${pMode==='2p'?'Each player slides their strip':'Your thumb goes in the strip'}</span></div>`,
 setup(restart){$('#pmode').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.pm===pMode)return;pMode=b.dataset.pm;LS.set('pmode',pMode);setTimeout(route,260)};$('#hb').textContent='7'},
 create(api){const W=300,H=480,PW=70,R=7;const top={x:150},bot={x:150},b={x:150,y:240,vx:0,vy:0},s=[0,0],tr=[];let serve=.8,dirS=1,sp=260,err=0,own=new Map(),done=false;
  const lab=()=>`${s[0]}–${s[1]}`;
  const doServe=()=>{b.x=150;b.y=240;sp=260;const a=(Math.random()-.5)*.8;b.vx=sp*Math.sin(a);b.vy=dirS*sp*Math.cos(a)};
  const hitP=(p,py,sign)=>{if(Math.abs(b.x-p.x)<PW/2+R&&((sign>0&&b.vy>0&&b.y+R>=py-5&&b.y<py+6)||(sign<0&&b.vy<0&&b.y-R<=py+5&&b.y>py-6))){const off=Math.max(-1,Math.min(1,(b.x-p.x)/(PW/2)));sp=Math.min(620,sp*1.06);const a=off*1.05;b.vx=sp*Math.sin(a);b.vy=-sign*sp*Math.cos(a);b.y=py-sign*(6+R);err=(Math.random()-.5)*50;api.buzz('tap')}};
  return{label1:lab,
   update(dt){if(done)return;if(serve>0){serve-=dt;if(serve<=0)doServe();return}
    b.x+=b.vx*dt;b.y+=b.vy*dt;tr.push([b.x,b.y]);if(tr.length>9)tr.shift();if(b.x<R){b.x=R;b.vx=Math.abs(b.vx)}if(b.x>W-R){b.x=W-R;b.vx=-Math.abs(b.vx)}
    if(pMode==='cpu'){const tx=b.vy<0?b.x+err:150,m=(230+s[0]*12)*dt;top.x+=Math.max(-m,Math.min(m,tx-top.x));top.x=Math.max(PW/2,Math.min(W-PW/2,top.x))}
    hitP(bot,H-44,1);hitP(top,44,-1);
    if(b.y>H+20||b.y<-20){const w=b.y<0?0:1;s[w]++;api.shake(4);tr.length=0;api.score(lab());api.buzz(pMode==='cpu'&&w===1?'bad':'ok');dirS=w===0?-1:1;serve=.9;b.vx=b.vy=0;b.x=150;b.y=240;
     if(s[w]>=7){done=true;const t=pMode==='cpu'?(w===0?'You win!':'Phone wins'):(w===0?'Bottom player wins!':'Top player wins!');api.over({title:t,text:`Final score ${lab()}`,win:pMode==='2p'||w===0})}}},
   down(x,y,id){own.set(id,pMode==='2p'&&y<H/2?top:bot);this.move(x,y,id)},move(x,y,id){const p=own.get(id);if(p)p.x=Math.max(PW/2,Math.min(W-PW/2,x))},up(id){own.delete(id)},
   dir(d){if(d==='left')bot.x=Math.max(PW/2,bot.x-26);if(d==='right')bot.x=Math.min(W-PW/2,bot.x+26)},
   draw(c,time){const d=this._d||(this._d={b:(()=>{const r=seeded(5),o=[];for(let i=0;i<26;i++)o.push([r()*W,r()*H,4+r()*10,FUNC[Math.floor(r()*8)]]);return o})()});
    c.fillStyle=FUN.night;c.fillRect(0,0,W,H);d.b.forEach(([x,y,s,col],i)=>{c.globalAlpha=.16+.08*Math.sin(time*1.5+i);c.fillStyle=col;c.beginPath();c.arc(x,y,s,0,7);c.fill()});c.globalAlpha=1;
    c.fillStyle='#2b3d75';rr(c,12,12,W-24,H-24,14);c.fill();c.strokeStyle='rgba(79,224,255,.55)';c.lineWidth=2;c.stroke();
    c.strokeStyle='rgba(79,224,255,.35)';c.setLineDash([8,8]);c.beginPath();c.moveTo(12,H/2);c.lineTo(W-12,H/2);c.stroke();c.setLineDash([]);c.beginPath();c.arc(W/2,H/2,38,0,7);c.stroke();
    c.beginPath();c.arc(W/2,12,46,0,Math.PI);c.stroke();c.beginPath();c.arc(W/2,H-12,46,Math.PI,0);c.stroke();
    c.fillStyle=FUN.cream;c.globalAlpha=.12;c.font=`700 110px ${DISP}`;c.textAlign='center';c.fillText(s[1],150,190);c.fillText(s[0],150,370);c.globalAlpha=1;
    c.save();c.shadowColor=FUN.neonB;c.shadowBlur=14;c.fillStyle=FUN.teal;rr(c,top.x-PW/2,38,PW,11,5.5);c.fill();c.shadowColor=FUN.neonP;c.fillStyle=FUN.coral;rr(c,bot.x-PW/2,H-49,PW,11,5.5);c.fill();c.restore();api.knob(bot.x/W,top.x/W);
    tr.forEach((t,i)=>{c.globalAlpha=i/tr.length*.35;c.fillStyle=FUN.orange;c.beginPath();c.arc(t[0],t[1],R*(.4+.6*i/tr.length),0,7);c.fill()});c.globalAlpha=1;
    if(serve<=0||b.vx||b.vy){c.fillStyle=FUN.orange;c.strokeStyle=FUN.ink;c.lineWidth=1.4;c.beginPath();c.arc(b.x,b.y,R,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(b.x-R,b.y);c.lineTo(b.x+R,b.y);c.moveTo(b.x,b.y-R);c.lineTo(b.x,b.y+R);c.stroke()}}}}});

/* ---------- SUBWAY SNAKE ---------- */
const SubwaySnake=()=>Arcade({id:'snake',liveSwipe:true,n:'Subway Snake',how:'Swipe or use the arrows to steer. Pick up riders, don’t hit the walls or your own cars.',W:300,H:360,pad:'dpad',
 create(api){const CO=15,RO=18,T=20;let sn=[{x:7,y:9},{x:6,y:9},{x:5,y:9}],old={x:4,y:9},grew=false,dir=[1,0],q=[],st=0,iv=.14,score=0,food,dead=false,deadT=0,overSent=false,pulse=0,bulges=[],foodT=1;
  const place=()=>{let p;do{p={x:rand(CO),y:rand(RO)}}while(sn.some(s=>s.x===p.x&&s.y===p.y));food=p;foodT=0};place();
  const turn=d=>{const v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];if(!v||dead)return;const l=q.length?q[q.length-1]:dir;if(v[0]===-l[0]&&v[1]===-l[1]||v[0]===l[0]&&v[1]===l[1])return;if(q.length<2){if(!q.length)st=Math.max(st,iv*.6);q.push(v)}};
  const cx=p=>p.x*T+10,cy=p=>p.y*T+10;
  return{dir:turn,swipe:turn,
   update(dt){pulse+=dt;foodT+=dt;if(dead){deadT+=dt;if(deadT>.55&&!overSent){overSent=true;api.over({score})}return}
    st+=dt;if(st<iv)return;st-=iv;iv=Math.max(.07,.14-sn.length*.002);if(q.length)dir=q.shift();
    const h={x:sn[0].x+dir[0],y:sn[0].y+dir[1]},grow=h.x===food.x&&h.y===food.y;
    if(h.x<0||h.y<0||h.x>=CO||h.y>=RO||sn.slice(0,grow?sn.length:-1).some(s=>s.x===h.x&&s.y===h.y)){dead=true;st=iv;api.shake(7);api.buzz('bad');api.burst(cx(sn[0]),cy(sn[0]),16,FUN.coral,{sp:180,life:.6,size:3.5,sq:1,g:300});return}
    sn.unshift(h);bulges=bulges.map(b=>b+1).filter(b=>b<sn.length);
    if(grow){grew=true;score+=10;api.score(score);api.buzz('ok');bulges.push(0);api.burst(cx(food),cy(food),12,food.col||FUN.mustard,{sp:110,life:.5,size:3,g:0});place()}else{grew=false;old=sn.pop()}},
   draw(c){const d=this._d||(this._d=1);
    c.fillStyle='#fbf3e4';c.fillRect(0,0,300,360);c.fillStyle='#cfe8b8';rr(c,180,210,110,90,18);c.fill();c.fillStyle='#bfe3f2';c.beginPath();c.moveTo(0,250);c.bezierCurveTo(60,230,100,300,170,290);c.lineTo(170,330);c.bezierCurveTo(100,340,60,270,0,290);c.fill();
    const LN=[[FUN.coral,[[0,90],[110,90],[160,140],[300,140]]],[FUN.sky,[[210,0],[210,360]]],[FUN.lime,[[40,0],[40,200],[120,280],[120,360]]],[FUN.mustard,[[0,40],[300,40]]],[FUN.lilac,[[300,300],[240,240],[240,180],[300,120]]]];
    c.lineCap='round';c.lineJoin='round';for(const[col,p] of LN){c.strokeStyle=col;c.globalAlpha=.55;c.lineWidth=6;c.beginPath();c.moveTo(p[0][0],p[0][1]);p.slice(1).forEach(q=>c.lineTo(q[0],q[1]));c.stroke()}c.globalAlpha=1;
    for(const[x,y] of [[40,40],[210,40],[210,140],[110,90],[40,90],[240,240],[120,280]]){c.fillStyle='#fff';c.strokeStyle=FUN.ink;c.lineWidth=2;c.beginPath();c.arc(x,y,5,0,7);c.fill();c.stroke()}
    c.fillStyle='rgba(0,0,0,.08)';for(let y=0;y<RO;y++)for(let x=0;x<CO;x++)c.fillRect(x*T+9,y*T+9,2,2);
    if(!food.col)food.col=[FUN.pink,FUN.teal,FUN.orange,FUN.lilac,FUN.coral][rand(5)];
    const ft=foodT,fs=ft>1?1+.08*Math.sin(pulse*7):1-Math.exp(-9*ft)*Math.cos(16*ft);c.save();c.translate(cx(food),cy(food));c.scale(fs,fs);c.fillStyle=food.col;c.strokeStyle=FUN.ink;c.lineWidth=1.5;c.beginPath();c.arc(0,0,8.5,0,7);c.fill();c.stroke();c.fillStyle=FUN.cream;c.beginPath();c.arc(0,-3,2.4,0,7);c.fill();rr(c,-3.2,0,6.4,5,2);c.fill();c.fillStyle=FUN.ink;c.fillRect(-3,-6.6,6,1.6);c.restore();
    const p=dead?1:Math.min(1,st/iv),L=(a,b)=>[cx(a)+(cx(b)-cx(a))*p,cy(a)+(cy(b)-cy(a))*p];
    const pts=[L(sn[1],sn[0]),...sn.slice(1).map(s=>[cx(s),cy(s)])];const last=sn[sn.length-1];pts.push(grew?[cx(last),cy(last)]:L(old,last));
    const path=()=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1])};
    c.strokeStyle=FUN.ink;c.lineWidth=17;path();c.stroke();const CAR=[FUN.coral,FUN.mustard,FUN.teal,FUN.sky,FUN.lilac,FUN.pink];
    for(let i=0;i<pts.length-1;i++){c.strokeStyle=CAR[i%CAR.length];c.lineWidth=12.5;c.beginPath();c.moveTo(pts[i][0],pts[i][1]);c.lineTo(pts[i+1][0],pts[i+1][1]);c.stroke()}
    bulges.forEach(b=>{const i=Math.min(pts.length-1,b+1),a=pts[Math.max(0,i-1)],z=pts[i],q2=[a[0]+(z[0]-a[0])*p,a[1]+(z[1]-a[1])*p];c.fillStyle=CAR[i%CAR.length];c.strokeStyle=FUN.ink;c.lineWidth=2;c.beginPath();c.arc(q2[0],q2[1],9.5,0,7);c.fill();c.stroke()});
    c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=4;c.setLineDash([5,7]);c.lineDashOffset=-4;path();c.stroke();c.setLineDash([]);
    const[hx,hy]=pts[0],[bx,by]=pts[1],dl=Math.hypot(hx-bx,hy-by)||1,ux=dl>.5?(hx-bx)/dl:dir[0],uy=dl>.5?(hy-by)/dl:dir[1];
    c.fillStyle=dead&&Math.sin(deadT*40)>0?FUN.red:FUN.ink;c.beginPath();c.arc(hx,hy,9,0,7);c.fill();c.save();c.shadowColor=FUN.neonY;c.shadowBlur=8;c.fillStyle=FUN.neonY;for(const s of[-1,1]){c.beginPath();c.arc(hx+ux*4-uy*4*s,hy+uy*4+ux*4*s,2.4,0,7);c.fill()}c.restore()}}}});

/* ---------- BRICK BREAKER ---------- */
const BrickBreaker=()=>Arcade({id:'bricks',n:'Brick Breaker',how:'Slide in the strip under the board to move. Tap to launch.',strip:()=>'bottom',W:300,H:460,extra:'Lives',
 create(api){const W=300,H=460,PW=66,R=6,PY=430;let px=150,b={x:150,y:PY-R-6,vx:0,vy:0},stuck=true,lives=3,level=1,score=0,bricks=[],sp=290,trail=[],squash=0;
  const COLS=FUNC;
  const build=()=>{bricks=[];const rows=Math.min(8,4+level),bw=(W-20-7*4)/8;for(let r=0;r<rows;r++)for(let k=0;k<8;k++)bricks.push({x:10+k*(bw+4),y:48+r*18,w:bw,h:14,hp:level>=3&&r<2?2:1,col:COLS[r%COLS.length]})};build();
  const launch=()=>{if(!stuck)return;stuck=false;sp=290+level*18;const a=(Math.random()-.5)*.6;b.vx=sp*Math.sin(a);b.vy=-sp*Math.cos(a)};
  return{extra0:3,tap:launch,key:launch,down(x){px=Math.max(PW/2,Math.min(W-PW/2,x))},move(x){px=Math.max(PW/2,Math.min(W-PW/2,x))},
   dir(d){if(d==='left')px=Math.max(PW/2,px-24);if(d==='right')px=Math.min(W-PW/2,px+24);if(d==='up')launch()},
   update(dt){squash=Math.max(0,squash-dt*6);if(stuck){b.x=px;b.y=PY-R-6;trail=[];return}b.x+=b.vx*dt;b.y+=b.vy*dt;trail.push([b.x,b.y]);if(trail.length>10)trail.shift();
    if(b.x<R){b.x=R;b.vx=Math.abs(b.vx)}if(b.x>W-R){b.x=W-R;b.vx=-Math.abs(b.vx)}if(b.y<R){b.y=R;b.vy=Math.abs(b.vy)}
    if(b.vy>0&&b.y+R>=PY&&b.y<PY+10&&Math.abs(b.x-px)<PW/2+R){const off=Math.max(-1,Math.min(1,(b.x-px)/(PW/2))),a=off*1.05;b.vx=sp*Math.sin(a);b.vy=-sp*Math.cos(a);b.y=PY-R;api.buzz('tap');squash=1}
    for(const k of bricks){if(k.hp<=0)continue;const cx=Math.max(k.x,Math.min(b.x,k.x+k.w)),cy=Math.max(k.y,Math.min(b.y,k.y+k.h));if(Math.hypot(b.x-cx,b.y-cy)<R){
      const ox=Math.min(b.x+R-k.x,k.x+k.w-(b.x-R)),oy=Math.min(b.y+R-k.y,k.y+k.h-(b.y-R));if(ox<oy)b.vx=-b.vx;else b.vy=-b.vy;k.hp--;api.burst(k.x+k.w/2,k.y+k.h/2,k.hp<=0?9:3,k.c2||k.col,{sp:k.hp<=0?150:80,life:.9,size:4.5,sq:1,g:800});if(k.hp<=0){score+=10*level;api.score(score);api.shake(1.6);k.dead=0}sp=Math.min(520,sp*1.006);break}}
    if(bricks.every(k=>k.hp<=0)){level++;score+=200;api.score(score);api.buzz('win');api.toast('Level '+level);build();stuck=true}
    if(b.y>H+10){lives--;api.extra(lives);api.buzz('bad');api.shake(5);stuck=true;if(lives<=0)api.over({score})}},
   draw(c,time){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b1f45');g.addColorStop(1,'#4a2c63');c.fillStyle=g;c.fillRect(0,0,W,H);
    for(let i=0;i<30;i++){c.globalAlpha=.25+.35*(.5+.5*Math.sin(time*2+i*1.3));c.fillStyle=FUN.cream;c.fillRect((i*67)%296+2,60+(i*131)%300,1.8,1.8)}c.globalAlpha=1;
    c.save();c.shadowColor='#fff1c2';c.shadowBlur=24;c.fillStyle='#fff1c2';c.beginPath();c.arc(250,330,24,0,7);c.fill();c.restore();c.fillStyle='rgba(27,31,69,.9)';c.beginPath();c.arc(260,324,21,0,7);c.fill();
    c.fillStyle='#15183a';c.fillRect(0,0,W,38);neon(c,'LEVEL '+level,12,26,FUN.neonP,18,'left');neon(c,'♥'.repeat(Math.max(0,lives)),W-12,26,FUN.neonY,16,'right',8);
    c.fillStyle='#b9473a';const top=Math.min(...bricks.map(k=>k.y))-8,bot=Math.max(...bricks.map(k=>k.y+k.h))+8;c.globalAlpha=.35;c.fillRect(4,top,W-8,bot-top);c.globalAlpha=1;
    for(const k of bricks){if(k.hp<=0)continue;if(!k.c2)k.c2=FUNC[(Math.round(k.y)/18+Math.round(k.x)/40|0)%8];
     c.fillStyle=k.hp>1?FUN.ink:k.c2;rr(c,k.x,k.y,k.w,k.h,3);c.fill();c.strokeStyle=k.hp>1?k.c2:FUN.ink;c.lineWidth=k.hp>1?2.4:1.4;c.stroke();
     c.fillStyle='rgba(255,244,224,.45)';c.fillRect(k.x+3,k.y+3,k.w/2-4,k.h-6);c.fillRect(k.x+k.w/2+1,k.y+3,k.w/2-4,k.h-6)}
    trail.forEach((t,i)=>{c.globalAlpha=i/trail.length*.4;c.fillStyle=FUN.neonY;c.beginPath();c.arc(t[0],t[1],R*(.4+.6*i/trail.length),0,7);c.fill()});c.globalAlpha=1;
    const sq=Math.sin(squash*Math.PI)*.35,pw=PW*(1+sq*.3),ph=12*(1-sq);c.save();c.translate(px,PY+sq*3);c.fillStyle=FUN.mustard;c.strokeStyle=FUN.ink;c.lineWidth=1.6;rr(c,-pw/2,0,pw,ph,6);c.fill();c.stroke();
    c.fillStyle=FUN.ink;for(let i=-pw/2+6;i<pw/2-6;i+=8)c.fillRect(i,ph/2-2,4,4);c.fillStyle=FUN.neonY;c.fillRect(pw/2-5,2,3,3);c.fillRect(-pw/2+2,2,3,3);c.restore();
    c.save();c.shadowColor='#fff';c.shadowBlur=12;c.fillStyle='#fff';c.beginPath();c.arc(b.x,b.y,R,0,7);c.fill();c.restore();api.knob(px/W);
    if(stuck&&api.state==='play')neon(c,'TAP TO LAUNCH',150,PY-40,FUN.neonB,20)}}}});
