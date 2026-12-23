
/* ---------- SUBWAY SNAKE: fills the whole screen, seven modes ---------- */
// walls: the edge of the map ends the run. food: riders waiting at once. grow: cars added per rider. iv: seconds per square at the start.
const SNK=[
 {id:'classic',k:'C',n:'Classic',d:'Pick up riders. Don’t hit the walls or your own cars.',c:FUN.coral,walls:1,food:2},
 {id:'loop',k:'L',n:'Loop Line',d:'No walls. Leave one side and come back on the other.',c:FUN.sky,food:2,iv:.12},
 {id:'rush',k:'R',n:'Rush Hour',d:'60 seconds. Quick pickups score extra, a crash costs 5.',c:FUN.orange,walls:1,food:6,iv:.105},
 {id:'work',k:'W',n:'Track Work',d:'New barriers go up as you pick up riders.',c:FUN.mustard,walls:1,food:2},
 {id:'transfer',k:'T',n:'Transfer',d:'Go in one station and come out at its twin.',c:FUN.lilac,walls:1,food:2},
 {id:'rival',k:'X',n:'Rival Train',d:'It wants your riders too. Make it crash for 50.',c:FUN.lime,walls:1,food:3},
 {id:'duo',k:'2',n:'Two Players',d:'Each swipes on their own half. First to 3 wins.',c:FUN.pink,walls:1,food:4,grow:2}];
const SNKD={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function SubwaySnake(){
  const root=document.documentElement,run=()=>++runId;let runId=0,raf=0,last=0;
  setTop('Subway Snake',null);topb.hidden=true;tiEl.style.viewTransitionName='';app.innerHTML='';
  const el=document.createElement('div');el.className='snk';
  el.innerHTML=`<canvas id="snkm"></canvas><canvas id="snkc"></canvas>
   <div class="snkh"><button class="snkb" id="snkx" aria-label="Change mode"><svg viewBox="0 0 24 24"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="snks" id="snks"></div><button class="snkb" id="snkp" aria-label="Pause">${ICO.pause}</button></div>
   <div class="snkt" id="snkt" hidden></div>
   <div class="snkpad" id="snkpad" hidden>${['up','left','down','right'].map(d=>`<button data-d="${d}" aria-label="${d}">${arrow(d)}</button>`).join('')}</div>
   <div class="snkg" id="snkg"></div>`;
  document.body.appendChild(el);
  const map=$('#snkm'),cv=$('#snkc'),mc=map.getContext('2d'),c=cv.getContext('2d'),hint=$('#snkt'),pad=$('#snkpad'),sign=$('#snkg'),stats=$('#snks');
  // use the whole display, down past the home bar, but only while this game is open
  const vp=document.querySelector('meta[name=viewport]'),vp0=vp.content,tcs=[...document.querySelectorAll('meta[name=theme-color]')],tc0=tcs.map(t=>t.content);
  vp.content=vp0+',viewport-fit=cover';root.classList.add('snkon');
  const lum=(palette().paper.match(/[\d.]+/g)||[255]).slice(0,3).reduce((a,b)=>a+ +b,0),night=lum<330;
  const TH=night?{g:'#1b1d2b',chk:'rgba(255,255,255,.028)',out:'#11121b',park:'#23392f',tree:'#2f5040',water:'#1c3552',la:.5,ink:'#0b0c12',st:'#e9e2d2',txt:'#fff4e0'}:{g:'#fbf3e4',chk:'rgba(31,29,26,.034)',out:'#e6d8bd',park:'#cfe8b8',tree:'#a9d089',water:'#bfe3f2',la:.5,ink:FUN.ink,st:'#fff',txt:FUN.ink};
  const edge=col=>{root.style.setProperty('--snkg',col||'var(--paper)');tcs.forEach((t,i)=>t.content=col||tc0[i])};

  let m=null,state='pick',W=0,H=0,C=15,R=26,T=26,fx=0,fy=0,dpr=1;
  let tr=[],food=[],walls=[],parts=[],pops=[],st=0,iv=.13,clock=0,score=0,best=0,time=0,combo=0,comboT=9,eaten=0,wins=[0,0],cnt=0,note=null,backT=0,padOn=LS.get('snake_pad',false);
  const bk=id=>id==='classic'?'best_snake':'best_snake_'+id;

  /* --- layout --- */
  function fit(){const b=el.getBoundingClientRect(),s=getComputedStyle(el),i=k=>parseFloat(s['padding'+k])||0,fresh=state==='pick'||state==='ready';W=b.width;H=b.height;dpr=Math.min(3,devicePixelRatio||1);
    const showPad=padOn&&m&&m.id!=='duo';pad.hidden=!showPad||state==='pick';
    const top=i('Top')+62,bot=Math.max(i('Bottom'),10)+(showPad?130:0),pw=W-i('Left')-i('Right')-10,ph=H-top-bot;
    if(fresh){const t=Math.max(22,Math.min(44,Math.min(pw,ph)/15));C=Math.max(10,Math.floor(pw/t));R=Math.max(10,Math.floor(ph/(pw/C)))}
    T=Math.min(pw/C,ph/R);fx=i('Left')+5+(pw-C*T)/2;fy=top+(ph-R*T)/2;
    for(const k of[map,cv]){k.width=Math.round(W*dpr);k.height=Math.round(H*dpr)}drawMap()}

  /* --- the map: transit lines, a river and a park, drawn once per size --- */
  function drawMap(){const g=mc,md=m||SNK[0],X=x=>fx+(x+.5)*T,Y=y=>fy+(y+.5)*T,ro=Math.round;g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle=TH.g;g.fillRect(0,0,W,H);
    g.globalAlpha=night?.1:.09;g.fillStyle=md.c;g.fillRect(0,0,W,H);g.globalAlpha=1;
    g.fillStyle=TH.water;g.beginPath();const ry=H*.66,rh=T*2.4;g.moveTo(-5,ry);g.bezierCurveTo(W*.3,ry-T*2,W*.45,ry+T*3.4,W+5,ry+T*1.2);g.lineTo(W+5,ry+T*1.2+rh);g.bezierCurveTo(W*.45,ry+T*3.4+rh,W*.3,ry-T*2+rh,-5,ry+rh);g.fill();
    const px=X(ro(C*.5))-T/2,py=Y(ro(R*.36))-T/2,pw=X(C-2)-px+T/2,ph=T*Math.max(4,ro(R*.2));g.fillStyle=TH.park;rr(g,px,py,pw,ph,T*.9);g.fill();const rnd=seeded(77);g.fillStyle=TH.tree;for(let i=0;i<13;i++){g.beginPath();g.arc(px+T*.8+rnd()*(pw-T*1.6),py+T*.8+rnd()*(ph-T*1.6),T*(.22+rnd()*.2),0,7);g.fill()}
    {const u=X(ro(C*.55))-T/2,v=Y(ro(R*.88))-T/2,w=X(C-2)-u+T/2,h=T*Math.max(2,ro(R*.09));g.fillStyle=TH.park;rr(g,u,v,w,h,T*.9);g.fill();g.fillStyle=TH.tree;for(let i=0;i<6;i++){g.beginPath();g.arc(u+T*.7+rnd()*(w-T*1.4),v+T*.6+rnd()*(h-T*1.2),T*(.2+rnd()*.18),0,7);g.fill()}}
    g.fillStyle=TH.chk;for(let y=0;y<R;y++)for(let x=y&1;x<C;x+=2)g.fillRect(fx+x*T,fy+y*T,T,T);
    const a=ro(C*.16),b=ro(C*.72),k=ro(C*.36),y1=ro(R*.1),y2=ro(R*.25),y3=ro(R*.52),y4=ro(R*.84),e=C-2,q=ro(R*.6);
    const LN=[[FUN.mustard,[[-9,Y(y1)],[W+9,Y(y1)]]],[FUN.coral,[[-9,Y(y2)],[X(k),Y(y2)],[X(k+3),Y(y2+3)],[W+9,Y(y2+3)]]],[FUN.sky,[[X(b),-9],[X(b),H+9]]],[FUN.lime,[[X(a),-9],[X(a),Y(y3)],[X(a+4),Y(y3+4)],[X(a+4),H+9]]],
     [FUN.lilac,[[X(e)+T*6,Y(q)-T*10],[X(e),Y(q-4)],[X(e),Y(q)],[X(e)+T*6,Y(q)+T*6]]],[FUN.teal,[[-9,Y(y4)],[X(k),Y(y4)],[X(k+2),Y(y4-2)],[W+9,Y(y4-2)]]]];
    g.lineCap='round';g.lineJoin='round';g.lineWidth=T*.28;g.globalAlpha=TH.la;for(const[col,p]of LN){g.strokeStyle=col;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}g.globalAlpha=1;
    for(const[x,y]of[[a,y1],[b,y1],[a,y2],[k,y2],[b,y2+3],[a+4,y3+4],[e,q],[a+4,y4],[b,y4-2]]){g.fillStyle=TH.st;g.strokeStyle=TH.ink;g.lineWidth=T*.09;g.beginPath();g.arc(X(x),Y(y),T*.22,0,7);g.fill();g.stroke()}
    const fw=C*T,fh=R*T;
    if(md.walls){g.fillStyle=TH.out;g.globalAlpha=night?.72:.8;g.beginPath();g.rect(0,0,W,H);g.rect(fx,fy,fw,fh);g.fill('evenodd');g.globalAlpha=1;g.lineWidth=7;g.strokeStyle=TH.ink;rr(g,fx-2,fy-2,fw+4,fh+4,5);g.stroke();g.lineWidth=3.5;g.strokeStyle=md.c;g.stroke()}
    else{g.fillStyle=md.c;const tri=(x,y,dx,dy)=>{const s=T*.2;g.beginPath();g.moveTo(x+dx*s,y+dy*s);g.lineTo(x-dy*s-dx*s*.4,y+dx*s-dy*s*.4);g.lineTo(x+dy*s-dx*s*.4,y-dx*s-dy*s*.4);g.fill()};for(let x=1;x<C;x+=3){tri(X(x),fy-T*.24,0,-1);tri(X(x),fy+fh+T*.24,0,1)}g.globalAlpha=.8;for(let y=1;y<R;y+=3){tri(fx+T*.14,Y(y),-1,0);tri(fx+fw-T*.14,Y(y),1,0)}g.globalAlpha=1}
    if(md.id==='duo'){g.strokeStyle=TH.txt;g.globalAlpha=.4;g.lineWidth=2;g.setLineDash([T*.4,T*.4]);g.beginPath();g.moveTo(fx,fy+fh/2);g.lineTo(fx+fw,fy+fh/2);g.stroke();g.setLineDash([]);g.globalAlpha=1}}

  /* --- trains, riders, barriers --- */
  const COLS=[FUN.coral,FUN.mustard,FUN.teal,FUN.sky,FUN.lilac,FUN.pink];
  const train=(x,y,d,o={})=>{const dir=SNKD[d],n=o.len||4;return{c:Array.from({length:n},(_,i)=>({x:x-dir[0]*i,y:y-dir[1]*i})),old:null,grew:true,grow:0,dir,q:[],bul:[],dead:false,deadT:0,wait:0,port:false,cols:o.cols||COLS,head:o.head||FUN.red,lamp:o.lamp||FUN.neonY,ai:!!o.ai,age:0}};
  const same=(a,b)=>a.x===b.x&&a.y===b.y,inside=(x,y)=>x>=0&&y>=0&&x<C&&y<R;
  function taken(){const s=new Set();for(const t of tr)if(!t.dead)for(const k of t.c)s.add(k.y*C+k.x);for(const w of walls)s.add(w.y*C+w.x);for(const f of food)s.add(f.y*C+f.x);return s}
  function freeCell(ok){const s=taken(),o=[];for(let i=0;i<C*R;i++)if(!s.has(i)){const p={x:i%C,y:i/C|0};if(!ok||ok(p))o.push(p)}return o.length?o[rand(o.length)]:null}
  const near=(p,n)=>tr.some(t=>!t.dead&&Math.abs(t.c[0].x-p.x)+Math.abs(t.c[0].y-p.y)<n);
  const rider=p=>({...p,t:0,col:[FUN.pink,FUN.teal,FUN.orange,FUN.lilac,FUN.coral,FUN.sky][rand(6)]});
  function stock(){if(m.id==='transfer'){if(food.length)return;const a=freeCell(p=>!near(p,3));if(!a)return;const f=rider(a);food.push(f);const b=freeCell(p=>Math.abs(p.x-a.x)+Math.abs(p.y-a.y)>6&&!near(p,3)&&p.x>0&&p.y>0&&p.x<C-1&&p.y<R-1)||freeCell();if(!b)return;const g={...rider(b),col:f.col};food.push(g);f.twin=g;g.twin=f;return}
    while(food.length<m.food){const p=freeCell(p=>!near(p,3))||freeCell();if(!p)return;food.push(rider(p))}}
  // a barrier may never seal off part of the map or leave a dead end
  function barrier(){for(let n=0;n<25;n++){const p=freeCell(p=>!near(p,6)&&p.x>0&&p.y>0&&p.x<C-1&&p.y<R-1);if(!p)return;const B=new Set(walls.map(w=>w.y*C+w.x));B.add(p.y*C+p.x);
      const open=(x,y)=>inside(x,y)&&!B.has(y*C+x);let bad=false,total=0,first=-1;for(let i=0;i<C*R;i++){if(B.has(i))continue;total++;first=i;const x=i%C,y=i/C|0;if(open(x+1,y)+open(x-1,y)+open(x,y+1)+open(x,y-1)<2){bad=true;break}}if(bad)continue;
      const seen=new Set([first]),qu=[first];while(qu.length){const i=qu.pop(),x=i%C,y=i/C|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(open(x+a,y+b)){const j=(y+b)*C+x+a;if(!seen.has(j)){seen.add(j);qu.push(j)}}}
      if(seen.size<total)continue;walls.push({...p,t:0,on:false});return}}
  const solid=(x,y)=>walls.some(w=>w.on&&w.x===x&&w.y===y);

  /* --- the rival: heads for the nearest rider, and usually checks it won't box itself in --- */
  function think(t){const B=new Set();for(const o of tr)if(!o.dead)o.c.forEach((k,i)=>{if(i<o.c.length-1)B.add(k.y*C+k.x)});for(const w of walls)B.add(w.y*C+w.x);
    const D=Object.values(SNKD),h=t.c[0],open=(x,y)=>inside(x,y)&&!B.has(y*C+x),me=tr[0]&&tr[0]!==t&&!tr[0].dead?tr[0]:null;
    const room=(x,y)=>{const s=new Set([y*C+x]),q=[y*C+x],lim=t.c.length*2+8;while(q.length&&s.size<lim){const i=q.pop(),a=i%C,b=i/C|0;for(const[u,v]of D)if(open(a+u,b+v)){const j=(b+v)*C+a+u;if(!s.has(j)){s.add(j);q.push(j)}}}return s.size};
    const moves=D.filter(([a,b])=>open(h.x+a,h.y+b)).map(d=>{const x=h.x+d[0],y=h.y+d[1];return{d,x,y,room:room(x,y),risk:me&&Math.abs(me.c[0].x-x)+Math.abs(me.c[0].y-y)<=1?1:0}});if(!moves.length)return;
    const from=new Map([[h.y*C+h.x,-1]]),q=[h.y*C+h.x];let goal=-1;for(let n=0;n<q.length&&goal<0;n++){const i=q[n],x=i%C,y=i/C|0;for(const[a,b]of D)if(open(x+a,y+b)){const j=(y+b)*C+x+a;if(from.has(j))continue;from.set(j,i);if(food.some(f=>f.x===x+a&&f.y===y+b)){goal=j;break}q.push(j)}}
    let pick=null;if(goal>=0){let i=goal;while(from.get(i)!==h.y*C+h.x)i=from.get(i);pick=moves.find(v=>v.y*C+v.x===i)}
    const careful=Math.random()>.12;if(!pick||careful&&(pick.room<t.c.length||pick.risk))pick=moves.slice().sort((a,b)=>(b.room-b.risk*6)-(a.room-a.risk*6))[0];t.dir=pick.d}
  function sendRival(){const me=tr[0].c[0],s=taken(),spots=[[5,1,'right'],[C-6,1,'left'],[5,R-2,'right'],[C-6,R-2,'left']].filter(([x,y,d])=>[0,1,2,3,-1,-2].every(i=>!s.has(y*C+x-SNKD[d][0]*i))).sort((a,b)=>Math.hypot(b[0]-me.x,b[1]-me.y)-Math.hypot(a[0]-me.x,a[1]-me.y));
    if(!spots.length){backT=1;return}const[x,y,d]=spots[0];tr[1]=train(x,y,d,{ai:true,cols:[FUN.plum,'#5a4a8f'],head:'#3a2f5c',lamp:'#ff5a4a'})}

  /* --- one step along the track --- */
  function turn(who,d){const t=tr[who];if(!t||t.dead)return;const v=SNKD[d],l=t.q.length?t.q[t.q.length-1]:t.dir;if(v[0]===-l[0]&&v[1]===-l[1]||v[0]===l[0]&&v[1]===l[1])return;if(t.q.length<2)t.q.push(v)}
  function step(){const live=tr.filter(t=>!t.dead&&t.wait<=0);
    for(const w of walls)if(!w.on&&w.t>1.3&&!tr.some(t=>!t.dead&&t.c.some(k=>same(k,w)))&&!near(w,3))w.on=true;
    for(const t of live){if(t.ai)think(t);else if(t.q.length)t.dir=t.q.shift();let x=t.c[0].x+t.dir[0],y=t.c[0].y+t.dir[1];if(!m.walls){x=(x+C)%C;y=(y+R)%R}
      t.nx={x,y};t.hit=!inside(x,y)||solid(x,y);t.f=t.hit?null:food.find(f=>f.x===x&&f.y===y)||null;if(t.f&&!t.f.twin)t.grow+=m.grow||1;t.pop=!!(t.f&&t.f.twin)||t.grow<=0;if(!t.pop)t.grow--}
    const occ=new Set();for(const t of tr)if(!t.dead)t.c.forEach((k,i)=>{if(!(i===t.c.length-1&&t.pop&&t.wait<=0))occ.add(k.y*C+k.x)});
    for(const t of live)if(!t.hit&&(occ.has(t.nx.y*C+t.nx.x)||live.some(o=>o!==t&&!o.hit&&same(o.nx,t.nx))))t.bump=true;
    const lost=[];for(const t of live){if(t.hit||t.bump){t.bump=false;lost.push(t);continue}
      t.c.unshift({...t.nx});t.port=false;t.bul=t.bul.map(b=>b+1).filter(b=>b<t.c.length+1);if(t.f){if(t.f.twin){t.c.unshift({x:t.f.twin.x,y:t.f.twin.y,cut:true});t.port=true}take(t,t.f)}
      if(t.pop){t.old=t.c.pop();t.grew=false}else t.grew=true}
    if(lost.length)crash(lost)}
  function take(t,f){const at=[f.x,f.y];food=food.filter(x=>x!==f&&x!==f.twin);burst(f.x,f.y,12,f.col,{sp:5.5,life:.5,size:.15});if(f.twin)burst(f.twin.x,f.twin.y,12,f.col,{sp:5.5,life:.5,size:.15});
    if(!t.port)t.bul.push(0);if(t.ai){stock();return}buzz('ok');eaten++;
    if(m.id==='rush'){combo=comboT<2?Math.min(5,combo+1):1;comboT=0;pops=[]}const pts=10*(m.id==='rush'?combo:1);if(m.id!=='duo'){score+=pts;pops.push({x:at[0],y:at[1],s:'+'+pts,t:0,big:pts>10});if(score>best)pops[pops.length-1].best=1}
    if(m.id==='work'&&eaten%2===0)barrier();stock();show()}
  function crash(ts){for(const t of ts){t.dead=true;t.deadT=0;burst(t.c[0].x,t.c[0].y,18,t.head,{sp:8,life:.65,size:.17,sq:1,g:12})}bump(7);
    if(ts.every(t=>t.ai)){score+=50;pops.push({x:ts[0].c[0].x,y:ts[0].c[0].y,s:'+50',t:0,big:1});buzz('win');backT=2.6;ts[0].c.filter((k,i)=>i%2===1&&inside(k.x,k.y)).slice(0,6).forEach(k=>{if(!food.some(f=>same(f,k)))food.push(rider({x:k.x,y:k.y}))});show();return}
    buzz('bad');
    if(m.id==='rush'){time=Math.max(0,time-5);pops.push({x:ts[0].c[0].x,y:ts[0].c[0].y,s:'−5 sec',t:0,big:1});combo=0;show();return}
    if(m.id==='duo'){const L=ts.length>1?-1:tr.indexOf(ts[0]);if(L>=0)wins[1-L]++;note={s:L<0?['Draw','Draw']:L===0?['Crash!','Point!']:['Point!','Crash!'],t:0};show();state='dead';const id=runId;later(()=>{if(id!==runId)return;const w=wins.indexOf(3);if(w>=0)return finish({title:w?'Top player wins!':'Bottom player wins!',text:`${wins[w]} to ${wins[1-w]}`,win:true});round()},1500);return}
    finish({title:'End of the line'})}

  /* --- runs --- */
  function finish(o){state='dead';const id=runId,sc=score,nb=m.id!=='duo'&&sc>best;if(nb){best=sc;LS.set(bk(m.id),best)}if(o.win)buzz('win');
    later(()=>{if(id!==runId)return;state='over';show();showModal(`<h2>${o.title}</h2><p>${o.text||`Score ${sc}${nb?' · new best!':best?` · best ${best}`:''}`}</p><button class="btn" data-m="n">Play again</button><button class="btn alt" data-m="c">Change mode</button><button class="btn alt" data-m="h">All games</button>`,{n:()=>{closeModal();begin()},c:()=>{closeModal();pick()},h:()=>{closeModal();location.hash=''}})},o.win?300:800)}
  function begin(md){if(md)m=md;run();state='ready';parts=[];pops=[];walls=[];food=[];tr=[];score=0;eaten=0;combo=0;comboT=9;time=60;wins=[0,0];note=null;backT=0;st=0;clock=0;best=LS.get(bk(m.id),0);LS.set('snake_mode',m.id);fit();lockScreen(true);{const q=mc.getImageData(4,4,1,1).data;edge(`rgb(${q[0]},${q[1]},${q[2]})`)}
    if(m.id==='duo'){head([['Bottom','0'],['Top','0']]);round();return}
    iv=m.iv||.13;tr=[train(Math.floor(C/2)+1,Math.floor(R/2),'right')];if(m.id==='rival')sendRival();stock();
    head(m.id==='rush'?[['Time','60'],['Score','0'],['Best',best]]:[['Score','0'],['Best',best]]);
    hint.innerHTML=`<b>Swipe to go</b><span>${m.d}</span>`;hint.hidden=false;blurIn(hint)}
  function round(){run();state='count';cnt=2.1;note=null;walls=[];food=[];parts=[];st=0;clock=0;iv=.13;hint.hidden=true;
    tr=[train(Math.max(4,Math.floor(C*.3)),Math.floor(R*.75),'right',{cols:[FUN.coral,FUN.orange,FUN.mustard],head:FUN.red}),train(Math.min(C-5,Math.ceil(C*.7)-1),Math.floor(R*.25),'left',{cols:[FUN.teal,FUN.sky,FUN.lime],head:'#1d7f74'})];stock()}
  function go(d){const t=tr[0];if(d){const v=SNKD[d];if(v[0]===-t.dir[0]&&v[1]===-t.dir[1]){t.c.reverse();t.dir=v}else turn(0,d)}state='play';st=iv;const a=anim(hint,{opacity:[1,0],filter:['blur(0)','blur(6px)']},{duration:140,easing:'ease-in'}),f=()=>{hint.hidden=true};a?a.onfinish=f:f()}
  function pause(){if(state!=='play'&&state!=='count')return;state='paused';showModal(`<h2>Paused</h2><p>${m.n}</p><button class="btn" data-m="r">Resume</button><button class="btn alt" data-m="n">Restart</button><button class="btn alt" data-m="c">Change mode</button>`,{r:()=>{closeModal();resume()},n:()=>{closeModal();begin()},c:()=>{closeModal();pick()}})}
  function resume(){if(state!=='paused')return;state='count';cnt=1.5}

  /* --- station sign: choose a mode --- */
  function pick(){run();state='pick';edge();hint.hidden=true;lockScreen(false);pad.hidden=true;
    sign.innerHTML=`<div class="snkgt"><button class="snkb" id="snkhome" aria-label="All games"><svg viewBox="0 0 24 24"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span class="snki" style="view-transition-name:gicon">${gicon('snake')}</span><h1>Subway Snake</h1></div>
     <div class="snkl">${SNK.map(x=>{const b=LS.get(bk(x.id),0);return`<button class="snkr" data-k="${x.id}"><i style="background:${x.c}">${x.k}</i><span><b>${x.n}</b><small>${x.d}</small></span>${b?`<em><small>Best</small>${b}</em>`:''}</button>`}).join('')}</div>
     <button class="snka" id="snka" role="switch" aria-checked="${padOn}"><span>Arrow buttons</span><i class="${padOn?'on':''}"></i></button>`;
    const was=sign.hidden;sign.hidden=false;if(was)anim(sign,[{transform:'translateY(-100%)'},{transform:'none'}],{duration:SPR.snap.d,easing:SPR.snap.e});
    sign.querySelectorAll('.snkr').forEach((b,i)=>{anim(b,[{opacity:0,transform:'translateY(10px)',filter:'blur(4px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:SPR.snap.d,easing:SPR.snap.e,delay:30*i,fill:'backwards'});b.onclick=()=>{const md=SNK.find(x=>x.id===b.dataset.k);const a=anim(sign,[{transform:'none'},{transform:'translateY(-100%)'}],{duration:260,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'}),f=()=>{sign.hidden=true;a&&a.cancel()};begin(md);a?a.onfinish=f:f()}});
    $('#snkhome').onclick=()=>goBack();$('#snka').onclick=()=>{padOn=!padOn;LS.set('snake_pad',padOn);$('#snka').setAttribute('aria-checked',padOn);$('#snka i').classList.toggle('on',padOn)}}
  function head(a){stats.innerHTML=a.map(([l,v])=>`<div><small>${l}</small><b>${v}</b></div>`).join('');stats.classList.remove('low')}
  function show(){const b=stats.querySelectorAll('b');if(m.id==='duo'){swap(b[0],wins[0]);swap(b[1],wins[1])}else if(m.id==='rush'){const s=Math.ceil(time);if(b[0].textContent!==String(s))b[0].textContent=s;stats.classList.toggle('low',s<=10);swap(b[1],score);swap(b[2],Math.max(best,score))}else{swap(b[0],score);swap(b[1],Math.max(best,score))}}

  /* --- frame --- */
  let shake=0;const bump=a=>{if(!RM)shake=Math.max(shake,a)};
  function burst(x,y,n,col,o){if(RM)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*6.28,s=o.sp*(.4+Math.random()*.8),l=o.life*(.7+Math.random()*.5);parts.push({x:x+.5,y:y+.5,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l,m:l,s:o.size*(.6+Math.random()*.7),col,g:o.g||0,sq:o.sq,r:Math.random()*6})}}
  function tickTime(dt){clock+=dt;for(const f of food)f.t+=dt;for(const w of walls)w.t+=dt;for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<.9);if(note)note.t+=dt;
    for(const t of tr)if(t.dead)t.deadT+=dt;for(const p of parts){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*8;p.l-=dt}parts=parts.filter(p=>p.l>0);
    if(state==='count'){cnt-=dt;if(cnt<=0){state='play';if(m.id==='duo'&&!st)st=iv}return}
    if(state!=='play')return;comboT+=dt;for(const t of tr)if(t.wait>0)t.wait-=dt;
    if(m.id==='rush'){const a=Math.ceil(time);time-=dt;const b=Math.ceil(time);if(a!==b){show();if(b>0&&b<=3)buzz('tap')}if(time<=0){time=0;show();return finish({title:'Time’s up'})}
      if(tr[0].dead&&tr[0].deadT>.7){const s=taken();let y=Math.floor(R/2);tr=[train(Math.floor(C/2)+1,y,'right')];tr[0].wait=.35;food=food.filter(f=>!tr[0].c.some(k=>same(k,f)));stock()}}
    if(m.id==='rival'&&tr[1]&&tr[1].dead&&(backT-=dt)<=0)sendRival();
    const n=tr[0].c.length;iv=m.id==='duo'?Math.max(.08,.13-clock*.0006):m.id==='rush'?m.iv:Math.max(.068,(m.iv||.13)-(n-4)*.0013);
    // a waiting turn hurries the train to the next square, so swipes land fast without any jump
    st+=dt*(tr.length===1&&tr[0].q.length?1.9:1);if(st>=iv){st=Math.min(st-iv,iv*.9);step()}}

  /* --- drawing, in squares: (0,0) is the top-left square --- */
  const near1=(a,n)=>a>1?a-n:a<-1?a+n:a;
  // the train as smooth lines from nose to tail; a transfer splits it in two, and on the Loop Line it runs past the edge and wraps when drawn
  function lines(t,p){const cs=t.c,out=[];let i=t.port?1:0,ch=[];if(t.port)out.push([[cs[0].x,cs[0].y]]);
    const d=(a,b)=>m.walls?[a.x-b.x,a.y-b.y]:[near1(a.x-b.x,C),near1(a.y-b.y,R)];
    let ux=cs[i].x,uy=cs[i].y;if(cs[i+1]&&!cs[i].cut){const v=d(cs[i],cs[i+1]);ch.push([ux-v[0]*(1-p),uy-v[1]*(1-p)])}else ch.push([ux,uy]);
    for(let k=i+1;k<cs.length;k++){if(cs[k-1].cut){out.push(ch);ch=[];ux=cs[k].x;uy=cs[k].y}else{const v=d(cs[k-1],cs[k]);ux-=v[0];uy-=v[1]}ch.push([ux,uy])}
    const z=cs[cs.length-1];if(!t.grew&&t.old&&!z.cut&&p<1){const v=d(z,t.old);ch.push([ux-v[0]*(1-p),uy-v[1]*(1-p)])}out.push(ch);return out}
  // the stretch of a line between two distances from its start
  function cut(ch,a,b){const o=[];let s=0;for(let i=0;i+1<ch.length;i++){const[x,y]=ch[i],[u,v]=ch[i+1],l=Math.hypot(u-x,v-y);if(!l)continue;const e=s+l;if(e>a&&s<b){const f=Math.max(0,(a-s)/l),g=Math.min(1,(b-s)/l);if(!o.length)o.push([x+(u-x)*f,y+(v-y)*f]);o.push([x+(u-x)*g,y+(v-y)*g])}s=e;if(s>=b)break}return o}
  const len=ch=>{let s=0;for(let i=0;i+1<ch.length;i++)s+=Math.hypot(ch[i+1][0]-ch[i][0],ch[i+1][1]-ch[i][1]);return s};
  const trace=ch=>{c.beginPath();ch.forEach(([x,y],i)=>i?c.lineTo(x+.5,y+.5):c.moveTo(x+.5,y+.5))};
  function drawTrain(t,p){const L=lines(t,p),fl=t.dead&&Math.sin(t.deadT*38)>0;c.lineCap='round';c.lineJoin='round';if(t.dead&&(t.ai||m.id==='rush'))c.globalAlpha=Math.max(0,1-t.deadT*1.6);
    let off=0;for(const ch of L){const n=len(ch);if(ch.length>1&&n>.01){c.strokeStyle=TH.ink;c.lineWidth=.86;trace(ch===L[L.length-1]&&n>.7?cut(ch,0,n-.34):ch);c.stroke();
       for(let k=Math.floor(off);k<off+n;k++){const a=Math.max(0,k+.05-off),b=Math.min(n,k+.95-off);if(b-a<.04)continue;const q=cut(ch,a,b);if(q.length<2)continue;c.lineCap='butt';c.strokeStyle=fl?FUN.red:t.cols[k%t.cols.length];c.lineWidth=.66;trace(q);c.stroke();
         c.strokeStyle='rgba(255,255,255,.88)';c.lineWidth=.2;for(const[u,v]of[[.2,.42],[.58,.8]]){const w=cut(ch,Math.max(0,k+u-off),Math.min(n,k+v-off));if(w.length>1){trace(w);c.stroke()}}}
       c.lineCap='round';for(const b of t.bul){const s=b+p-off;if(s<.2||s>n)continue;const q=cut(ch,Math.max(0,s-.01),s+.01);if(q.length){c.fillStyle=t.cols[Math.floor(s+off)%t.cols.length];c.strokeStyle=TH.ink;c.lineWidth=.1;c.beginPath();c.arc(q[0][0]+.5,q[0][1]+.5,.47,0,7);c.fill();c.stroke()}}}off+=n}
    // cab: painted nose, windshield and headlights
    const ch=L[0],[hx,hy]=ch[0];let dx=t.dir[0],dy=t.dir[1];c.save();c.translate(hx+.5,hy+.5);c.rotate(Math.atan2(dy,dx));if(t.port)c.scale(Math.min(1,.2+p),Math.min(1,.2+p));
    if(night&&!t.dead){const g=c.createLinearGradient(.4,0,3.4,0);g.addColorStop(0,t.ai?'rgba(255,90,74,.3)':'rgba(255,228,92,.3)');g.addColorStop(1,'rgba(255,228,92,0)');c.fillStyle=g;c.beginPath();c.moveTo(.35,-.25);c.lineTo(3.4,-1.05);c.lineTo(3.4,1.05);c.lineTo(.35,.25);c.fill()}
    c.fillStyle=fl?FUN.red:t.head;c.strokeStyle=TH.ink;c.lineWidth=.1;rr(c,-.42,-.43,.88,.86,.3);c.fill();c.stroke();c.fillStyle='#bfe7ff';rr(c,-.02,-.28,.2,.56,.07);c.fill();c.fillStyle=t.lamp;for(const s of[-1,1]){c.beginPath();c.arc(.33,.23*s,.1,0,7);c.fill()}c.restore();c.globalAlpha=1}
  function drawRider(f){const t=f.t,s=RM?1:t>1?1+.06*Math.sin(clock*6+f.x):1-Math.exp(-9*t)*Math.cos(16*t);c.save();c.translate(f.x+.5,f.y+.5);
    if(f.twin){c.strokeStyle=f.col;c.lineWidth=.1;c.setLineDash([.28,.2]);c.lineDashOffset=RM?0:-clock*.8;c.beginPath();c.arc(0,0,.62,0,7);c.stroke();c.setLineDash([])}
    c.scale(s,s);c.fillStyle=f.col;c.strokeStyle=TH.ink;c.lineWidth=.08;c.beginPath();c.arc(0,0,.42,0,7);c.fill();c.stroke();c.fillStyle=FUN.cream;c.beginPath();c.arc(0,-.14,.12,0,7);c.fill();rr(c,-.17,.01,.34,.24,.1);c.fill();c.fillStyle=FUN.ink;c.fillRect(-.15,-.32,.3,.08);c.restore()}
  function drawWall(w){c.save();c.translate(w.x+.5,w.y+.5);if(!w.on){c.globalAlpha=.45+.4*Math.sin(w.t*14);c.strokeStyle=FUN.orange;c.lineWidth=.1;c.setLineDash([.2,.14]);rr(c,-.42,-.42,.84,.84,.12);c.stroke();c.restore();return}
    c.fillStyle='#fff';rr(c,-.45,-.45,.9,.9,.12);c.fill();c.save();c.clip();c.fillStyle=FUN.orange;for(let i=-3;i<3;i++){c.beginPath();c.moveTo(i*.44,-.5);c.lineTo(i*.44+.22,-.5);c.lineTo(i*.44+1.22,.5);c.lineTo(i*.44+1,.5);c.fill()}c.restore();c.strokeStyle=TH.ink;c.lineWidth=.1;rr(c,-.45,-.45,.9,.9,.12);c.stroke();c.restore()}
  function say(s,x,y,px,col,flip,al=1){c.save();c.setTransform(dpr,0,0,dpr,x*dpr,y*dpr);if(flip)c.rotate(Math.PI);c.globalAlpha=al;c.font=`700 ${px}px ${DISP}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=px*.16;c.strokeStyle=TH.ink;if(al>.5)c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
  function draw(){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);if(!m||!tr.length)return;const mx=fx+C*T/2,top=fy+R*T*.25,bot=fy+R*T*.75;
    if(m.id==='duo'){say(wins[0],mx,bot,120,FUN.coral,false,.16);say(wins[1],mx,top,120,FUN.teal,true,.2)}
    c.setTransform(dpr*T,0,0,dpr*T,fx*dpr,fy*dpr);const p=state==='ready'||(state==='count'&&!st)?1:Math.min(1,st/iv);
    // tunnel mouths stay open while a train is still passing through
    for(const t of tr)for(let i=0;i+1<t.c.length;i++)if(t.c[i].cut)for(const k of[t.c[i],t.c[i+1]]){c.fillStyle=FUN.ink;c.strokeStyle=FUN.lilac;c.lineWidth=.12;c.beginPath();c.arc(k.x+.5,k.y+.5,.6,0,7);c.fill();c.stroke()}
    walls.forEach(drawWall);food.forEach(drawRider);
    if(!m.walls){c.save();c.beginPath();c.rect(0,0,C,R);c.clip()}
    for(const t of tr){if(t.dead&&t.ai&&t.deadT>.7)continue;const q=t.dead||t.wait>0?1:p;if(m.walls){drawTrain(t,q);continue}
      const xs=[],ys=[];lines(t,q).forEach(ch=>ch.forEach(([x,y])=>{xs.push(x);ys.push(y)}));const x0=Math.min(...xs)-1,x1=Math.max(...xs)+1,y0=Math.min(...ys)-1,y1=Math.max(...ys)+1;
      for(let a=Math.ceil(-x1/C);a*C+x0<C;a++)for(let b=Math.ceil(-y1/R);b*R+y0<R;b++){c.save();c.translate(a*C,b*R);drawTrain(t,q);c.restore()}}
    if(!m.walls)c.restore();
    for(const q of parts){c.globalAlpha=Math.min(1,q.l/q.m*1.4);c.fillStyle=q.col;if(q.sq){c.save();c.translate(q.x,q.y);c.rotate(q.r);c.fillRect(-q.s/2,-q.s/2,q.s,q.s);c.restore()}else{c.beginPath();c.arc(q.x,q.y,q.s/2,0,7);c.fill()}}c.globalAlpha=1;
    for(const q of pops){const k=q.t/.9,x=Math.max(fx+30,Math.min(fx+C*T-30,fx+(q.x+.5)*T)),y=Math.max(fy+16,fy+q.y*T-10-k*T*1.1);say(q.s,x,y,q.big?30:22,q.s[0]==='−'?'#ff7a6b':FUN.neonY,false,k<.6?1:1-(k-.6)/.4)}
    if(state==='count'){const n=String(Math.max(1,Math.ceil(cnt/(m.id==='duo'?.7:.5))));if(m.id==='duo'){say(n,mx,bot,96,FUN.neonY);say(n,mx,top,96,FUN.neonY,true)}else say(n,mx,fy+R*T/2,110,FUN.neonY)}
    if(note){say(note.s[0],mx,bot,64,FUN.neonY);say(note.s[1],mx,top,64,FUN.neonY,true)}
    if(m.id==='rush'&&combo>1&&comboT<2&&state==='play'){c.setTransform(dpr,0,0,dpr,0,0);const w=C*T*.5*(1-comboT/2);c.fillStyle=TH.ink;rr(c,mx-C*T*.25-3,fy+9,C*T*.5+6,12,6);c.fill();c.fillStyle=FUN.orange;rr(c,mx-w/2,fy+12,Math.max(6,w),6,3);c.fill();say('×'+combo,mx,fy+40,30,FUN.neonY)}}
  function frame(t){raf=requestAnimationFrame(frame);const dt=Math.min(.05,last?(t-last)/1000:0);last=t;if(state==='pick'&&sign.hidden===false&&!tr.length)return;if(modal.hidden&&!document.hidden||state==='over'||state==='dead')tickTime(dt);
    shake*=Math.exp(-dt*12);const s=shake>.2?`translate(${((Math.random()-.5)*shake*2).toFixed(1)}px,${((Math.random()-.5)*shake*2).toFixed(1)}px)`:'';if(cv.style.transform!==s)cv.style.transform=map.style.transform=s;draw()}

  /* --- fingers: a swipe anywhere steers, several turns without lifting; in Two Players the half you start on is yours --- */
  const pt=new Map(),UI='button,.modal,.menu,.snkg';
  const pd=e=>{if(e.button>0||!modal.hidden||state==='pick'||(e.target.closest&&e.target.closest(UI)))return;e.preventDefault();if(state==='over')return begin();if(state==='paused')return resume();pt.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now(),who:m.id==='duo'&&e.clientY<fy+R*T/2?1:0,n:0})};
  const steer=(who,d)=>{if(state==='ready')go(d);else if(state==='play'||state==='count')turn(who,d)};
  const pm=e=>{const s=pt.get(e.pointerId);if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y,a=Math.abs(dx),b=Math.abs(dy);if(Math.max(a,b)<14||Math.max(a,b)<1.15*Math.min(a,b))return;steer(s.who,a>b?(dx>0?'right':'left'):(dy>0?'down':'up'));s.x=e.clientX;s.y=e.clientY;s.n++};
  const pu=e=>{const s=pt.get(e.pointerId);pt.delete(e.pointerId);if(s&&!s.n&&state==='ready'&&performance.now()-s.t<400)go()};
  const ts=e=>{if(state!=='pick'&&!(e.target.closest&&e.target.closest(UI)))e.preventDefault()};
  document.addEventListener('pointerdown',pd,{passive:false});document.addEventListener('pointermove',pm);document.addEventListener('pointerup',pu);document.addEventListener('pointercancel',pu);el.addEventListener('touchstart',ts,{passive:false});
  pad.querySelectorAll('button').forEach(b=>{const u=()=>b.classList.remove('dn');b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('dn');buzz('tap');steer(0,b.dataset.d)});b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('pointerleave',u);b.dataset.quiet=1});
  $('#snkx').onclick=()=>state==='play'||state==='count'?pause():pick();$('#snkp').onclick=()=>state==='ready'?go():pause();
  onKey=e=>{if(state==='pick')return;const A={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key],B={w:'up',s:'down',a:'left',d:'right'}[e.key.toLowerCase()];if(A||B){e.preventDefault();steer(B&&m.id==='duo'?1:0,A||B)}else if(e.key==='p'||e.key==='P')pause();else if(e.key===' '||e.key==='Enter'){e.preventDefault();state==='ready'?go():state==='paused'?resume():state==='over'?begin():pause()}};
  const vis=()=>{if(document.hidden)pause()},rs=()=>{const f=state==='ready';fit();if(f)begin()};document.addEventListener('visibilitychange',vis);addEventListener('resize',rs);
  cleanup=()=>{runId++;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',vis);removeEventListener('resize',rs);document.removeEventListener('pointerdown',pd);document.removeEventListener('pointermove',pm);document.removeEventListener('pointerup',pu);document.removeEventListener('pointercancel',pu);lockScreen(false);el.remove();vp.content=vp0;tcs.forEach((t,i)=>t.content=tc0[i]);root.classList.remove('snkon');root.style.removeProperty('--snkg')};
  m=SNK.find(x=>x.id===LS.get('snake_mode'))||SNK[0];fit();pick();raf=requestAnimationFrame(frame)}
