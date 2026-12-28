/* ==================================================================================
   POCKET CITY
   Cozy B&W ink isometric ant-farm city builder. Tiny people auto-build if you do nothing.
   ================================================================================== */
const PC_N=56;
const PC_HOME=28;
const PC_THEME={
 id:'ink',
 paper:'#ffffff',ink:'#111111',hair:'rgba(17,17,17,.16)',nightPaper:'#111111',nightInk:'#f4f4f4',
 nightHair:'rgba(244,244,244,.2)',slab:'#ffffff',nightSlab:'#111111'
};
const PC_THEMES={ink:PC_THEME};
const PC_ROADS={
 dirt:{id:'dirt',n:'Dirt Road',w:.42,cap:8,cost:4},
 street:{id:'street',n:'City Street',w:.62,cap:18,cost:12},
 avenue:{id:'avenue',n:'Avenue',w:.78,cap:32,cost:22},
 highway:{id:'highway',n:'Highway',w:.88,cap:48,cost:36},
 path:{id:'path',n:'Plaza Path',w:.7,cap:10,cost:8}
};
const PC_BLD={
 house:{id:'house',n:'House',k:'r',w:1,h:1,floors:1,cost:40,pop:4,jobs:0},
 duplex:{id:'duplex',n:'Duplex',k:'r',w:1,h:2,floors:2,cost:70,pop:8,jobs:0},
 apt:{id:'apt',n:'Apartments',k:'r',w:2,h:2,floors:3,cost:140,pop:18,jobs:0},
 shop:{id:'shop',n:'Shop',k:'c',w:1,h:1,floors:1,cost:50,pop:0,jobs:3},
 market:{id:'market',n:'Market',k:'c',w:2,h:2,floors:2,cost:120,pop:0,jobs:8},
 office:{id:'office',n:'Office',k:'c',w:2,h:2,floors:4,cost:180,pop:0,jobs:14},
 works:{id:'works',n:'Workshop',k:'i',w:2,h:2,floors:2,cost:110,pop:0,jobs:10},
 hall:{id:'hall',n:'City Hall',k:'l',w:2,h:2,floors:3,cost:200,pop:0,jobs:6},
 park:{id:'park',n:'Park',k:'p',w:2,h:2,floors:0,cost:60,pop:0,jobs:1,svc:'park',rad:6},
 plaza:{id:'plaza',n:'Plaza',k:'p',w:2,h:2,floors:0,cost:70,pop:0,jobs:1,svc:'park',rad:5},
 fountain:{id:'fountain',n:'Fountain',k:'p',w:1,h:1,floors:0,cost:30,pop:0,jobs:0,svc:'park',rad:3},
 police:{id:'police',n:'Police',k:'s',w:2,h:2,floors:2,cost:160,pop:0,jobs:6,svc:'police',rad:7},
 fire:{id:'fire',n:'Fire Dept',k:'s',w:2,h:2,floors:2,cost:160,pop:0,jobs:6,svc:'fire',rad:7},
 clinic:{id:'clinic',n:'Clinic',k:'s',w:1,h:2,floors:2,cost:120,pop:0,jobs:5,svc:'health',rad:6},
 hospital:{id:'hospital',n:'Hospital',k:'s',w:2,h:3,floors:4,cost:240,pop:0,jobs:12,svc:'health',rad:9}
};
const PC_ROOFS=['flat','gable','dome','mansard','spire','garden','tower','ac'];
const PC_FAC=['grid','arch','glass','bay','shutters','balcony'];
const PC_HATCH=['white','brick','cross','stipple','ink','glass'];
const PC_SHAPE=['box','step','L','court','bevel'];
const PC_PROPS=['tree','bush','fence','lamp','bench','car','fountain'];
const pcC=(v,a,b)=>Math.max(a,Math.min(b,v));
function pcRng(s){s=(s|0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pcHash(s,i){return pcRng(((s|0)*997+(i|0)*131+17)>>>0)()}
function pcWob(seed,n){return(pcHash(seed,n)-.5)*1.05}
function pcEmptyTiles(){return Array.from({length:PC_N},()=>Array.from({length:PC_N},()=>({r:null,b:0,up:{lamp:0,tree:0,bike:0,bench:0}})))}

const PC={
 fresh(){const S={v:2,name:'Pocket City',money:25000,budget:0,taxR:9,taxC:9,taxI:9,ord:{park:1,night:0,fest:0},
  tiles:pcEmptyTiles(),blds:[],next:1,pop:0,happy:72,speed:1,night:0,theme:'ink',cam:0,seen:Date.now(),tick:0,hist:[],
  pool:[],loan:0,ledger:[],popHist:[0],autoT:0,autoNeed:16,note:'',towns:[],nextTown:1,stage:1,ms:{},satT:0,jobs:0,homes:0,shops:0,roads:0};
  PC.seedHomestead(S);return S},
 seedHomestead(S,cx,cy,sat){cx=cx==null?PC_HOME:cx;cy=cy==null?PC_HOME:cy;
  const town={id:S.nextTown++,x:cx,y:cy,sat:sat?1:0,born:S.tick||0};S.towns.push(town);
  const hx=pcC(cx-1,1,PC_N-2),hy=pcC(cy-1,1,PC_N-2);
  const b=PC.mkBld(S,'house',hx,hy,0,{roof:'gable',fac:'shutters',hatch:'white',shape:'box',props:['tree']});
  b.build=0;b.floors=1;S.blds.push(b);
  PC.paintRoad(S,cx,cy-1,'dirt');PC.paintRoad(S,cx,cy,'dirt');PC.paintRoad(S,cx,cy+1,'dirt');
  if(!sat)PC.paintRoad(S,cx+1,cy+1,'path');
  PC.reindex(S);PC.stats(S);S.stage=PC.stageOf(S);return town},
 load(){const o=LS.get('g_pocket',null);if(!o||typeof o!=='object')return PC.fresh();
  if(o.v!==1&&o.v!==2)return PC.fresh();
  const S=PC.fresh();S.blds=[];S.towns=[];S.nextTown=1;S.tiles=pcEmptyTiles();
  try{
   S.name=typeof o.name==='string'?o.name.slice(0,24):S.name;S.money=Math.max(0,+o.money||0);S.budget=o.budget?1:0;
   S.taxR=pcC(o.taxR|0,0,20);S.taxC=pcC(o.taxC|0,0,20);S.taxI=pcC(o.taxI|0,0,20);
   S.ord=Object.assign({park:1,night:0,fest:0},o.ord||{});S.night=o.night?1:0;S.speed=pcC(o.speed|0,0,3);S.cam=pcC(o.cam|0,0,3);
   S.theme=PC_THEMES[o.theme]?o.theme:'ink';S.seen=+o.seen||Date.now();S.tick=+o.tick||0;S.loan=Math.max(0,+o.loan||0);
   S.pool=Array.isArray(o.pool)?o.pool.slice(0,24):[];S.ledger=Array.isArray(o.ledger)?o.ledger.slice(-24):[];
   S.popHist=Array.isArray(o.popHist)?o.popHist.slice(-48):[0];S.autoNeed=pcC(+o.autoNeed||16,12,25);S.satT=+o.satT||0;
   S.ms=o.ms&&typeof o.ms==='object'?o.ms:{};
   const srcN=Array.isArray(o.tiles)?o.tiles.length:0,off=srcN===24?Math.floor((PC_N-24)/2):0;
   if(srcN===PC_N||srcN===24)for(let y=0;y<srcN;y++)for(let x=0;x<srcN;x++){
    const t=o.tiles[y]&&o.tiles[y][x];if(!t)continue;const X=x+off,Y=y+off;if(!PC.inb(X,Y))continue;
    S.tiles[Y][X].r=PC_ROADS[t.r]?t.r:null;S.tiles[Y][X].b=t.b|0;
    S.tiles[Y][X].up=Object.assign({lamp:0,tree:0,bike:0,bench:0},t.up||{})}
   if(Array.isArray(o.blds))S.blds=o.blds.map(b=>{const c=PC.cleanB(b);if(!c)return null;c.x=pcC(c.x+off,0,PC_N-1);c.y=pcC(c.y+off,0,PC_N-1);return c}).filter(Boolean);
   S.next=Math.max(1,o.next|0,...S.blds.map(b=>b.id+1));
   if(Array.isArray(o.towns)&&o.towns.length)S.towns=o.towns.map(t=>({id:t.id|0,x:pcC((t.x|0)+off,0,PC_N-1),y:pcC((t.y|0)+off,0,PC_N-1),sat:t.sat?1:0,born:+t.born||0}));
   S.nextTown=Math.max(1,o.nextTown|0,...S.towns.map(t=>t.id+1));
   if(!S.blds.length&&!S.tiles.flat().some(t=>t.r)){return PC.fresh()}
   if(!S.towns.length)S.towns=[{id:1,x:PC_HOME,y:PC_HOME,sat:0,born:0}];
   PC.reindex(S);PC.stats(S);S.stage=PC.stageOf(S)}catch(e){return PC.fresh()}return S},
 cleanB(b){if(!b||!PC_BLD[b.t])return null;const d=PC_BLD[b.t];
  return{id:b.id|0,t:b.t,x:pcC(b.x|0,0,PC_N-1),y:pcC(b.y|0,0,PC_N-1),w:pcC(b.w||d.w,1,3),h:pcC(b.h||d.h,1,3),
   rot:b.rot&3,floors:pcC(b.floors||d.floors,d.k==='p'?0:1,18),roof:PC_ROOFS.includes(b.roof)?b.roof:'flat',
   fac:PC_FAC.includes(b.fac)?b.fac:'grid',hatch:PC_HATCH.includes(b.hatch)?b.hatch:'white',
   shape:PC_SHAPE.includes(b.shape)?b.shape:'box',props:Array.isArray(b.props)?b.props.filter(p=>PC_PROPS.includes(p)).slice(0,6):[],
   name:typeof b.name==='string'?b.name.slice(0,18):'',sign:typeof b.sign==='string'?b.sign.slice(0,16):'',
   face:b.face&3,dens:pcC(b.dens|0,0,2),build:Math.max(0,+b.build||0),lock:b.lock&&typeof b.lock==='object'?b.lock:{},
   pool:b.pool?1:0,seed:(b.seed|0)||((b.id||1)*7919)}},
 save(S){S.seen=Date.now();LS.set('g_pocket',{v:2,name:S.name,money:S.money,budget:S.budget,taxR:S.taxR,taxC:S.taxC,taxI:S.taxI,ord:S.ord,
  night:S.night,speed:S.speed,cam:S.cam,theme:S.theme,seen:S.seen,tick:S.tick,loan:S.loan,pool:S.pool,ledger:S.ledger,popHist:S.popHist,next:S.next,pop:S.pop,
  tiles:S.tiles.map(row=>row.map(t=>({r:t.r,b:t.b,up:t.up}))),blds:S.blds,towns:S.towns,nextTown:S.nextTown,autoNeed:S.autoNeed,satT:S.satT,ms:S.ms,stage:S.stage})},
 snap(S){return JSON.stringify({tiles:S.tiles,blds:S.blds,next:S.next,money:S.money,loan:S.loan,towns:S.towns,nextTown:S.nextTown})},
 pushHist(S,stack){stack.push(PC.snap(S));if(stack.length>40)stack.shift()},
 restore(S,raw){const o=JSON.parse(raw);S.tiles=o.tiles;S.blds=o.blds;S.next=o.next;S.money=o.money;S.loan=o.loan;if(o.towns)S.towns=o.towns;if(o.nextTown)S.nextTown=o.nextTown;PC.reindex(S);PC.stats(S)},
 inb:(x,y)=>x>=0&&y>=0&&x<PC_N&&y<PC_N,
 tile(S,x,y){return PC.inb(x,y)?S.tiles[y][x]:null},
 reindex(S){for(let y=0;y<PC_N;y++)for(let x=0;x<PC_N;x++)S.tiles[y][x].b=0;
  for(const b of S.blds){const fp=PC.foot(b);for(const[x,y]of fp)if(PC.inb(x,y))S.tiles[y][x].b=b.id}},
 foot(b){const w=b.rot&1?b.h:b.w,h=b.rot&1?b.w:b.h,o=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)o.push([b.x+i,b.y+j]);return o},
 canPlace(S,b,ignore){const fp=PC.foot(b);if(!fp.length)return false;
  for(const[x,y]of fp){if(!PC.inb(x,y))return false;const t=S.tiles[y][x];if(t.r)return false;if(t.b&&t.b!==ignore)return false}return true},
 roadNear(S,b){const fp=PC.foot(b);for(const[x,y]of fp)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const t=PC.tile(S,x+dx,y+dy);if(t&&t.r)return{x:x+dx,y:y+dy,dx,dy}}return null},
 faceRoad(S,b){const n=PC.roadNear(S,b);if(!n)return b.face||0;if(n.dx===1)return 0;if(n.dy===1)return 1;if(n.dx===-1)return 2;return 3},
 mkBld(S,type,x,y,rot,style){const d=PC_BLD[type],seed=((S.next*7919+x*13+y*7)|0)>>>0,r=pcRng(seed);
  const pool=S.pool.length&&r()<.55?S.pool[(r()*S.pool.length)|0]:null;
  const b=PC.cleanB({id:S.next++,t:type,x,y,w:d.w,h:d.h,rot:rot||0,floors:d.floors,seed,
   roof:style&&style.roof||pool&&pool.roof||PC_ROOFS[(r()*PC_ROOFS.length)|0],
   fac:style&&style.fac||pool&&pool.fac||PC_FAC[(r()*PC_FAC.length)|0],
   hatch:style&&style.hatch||pool&&pool.hatch||(r()<.72?'white':PC_HATCH[(r()*4)|0]),
   shape:style&&style.shape||pool&&pool.shape||PC_SHAPE[(r()*3)|0],
   props:style&&style.props||pool&&pool.props||(r()<.45?['tree']:[]),
   name:style&&style.name||'',sign:style&&style.sign||'',
   dens:0,build:3.2+r()*1.6,lock:{},pool:0});
  b.face=PC.faceRoad(S,b);return b},
 place(S,b){if(!PC.canPlace(S,b))return false;const d=PC_BLD[b.t];if(S.budget){if(S.money<d.cost)return false;S.money-=d.cost}
  S.blds.push(b);PC.reindex(S);PC.stats(S);return true},
 paintRoad(S,x,y,kind){if(!PC.inb(x,y)||S.tiles[y][x].b)return false;S.tiles[y][x].r=kind;return true},
 setRoad(S,x,y,kind){if(!PC.inb(x,y)||S.tiles[y][x].b)return false;const t=S.tiles[y][x];if(t.r===kind)return false;
  if(S.budget){const c=PC_ROADS[kind].cost;if(S.money<c)return false;S.money-=c}t.r=kind;return true},
 occupyFree(S,x,y){const t=PC.tile(S,x,y);return t&&!t.r&&!t.b},
 walkable(S,x,y){const ix=Math.floor(x),iy=Math.floor(y);if(!PC.inb(ix,iy))return false;const t=S.tiles[iy][ix];
  if(t.r)return true;if(t.b){const b=S.blds.find(z=>z.id===t.b);return !!(b&&PC_BLD[b.t].k==='p')}return true},
 blockedFoot(S,x,y){const t=PC.tile(S,Math.floor(x),Math.floor(y));if(!t||!t.b)return false;const b=S.blds.find(z=>z.id===t.b);return !!(b&&PC_BLD[b.t].k!=='p')},
 flora(x,y){const h=pcHash(x*47+y*91,x+3*y);if(h<.035)return'tree';if(h<.08)return'tuft';if(h<.105)return'flower';return null},
 findSpot(S,w,h,town){const spots=[];const cx=town?town.x:PC_HOME,cy=town?town.y:PC_HOME;
  for(let y=0;y<=PC_N-h;y++)for(let x=0;x<=PC_N-w;x++){
   const b={x,y,w,h,rot:0};if(!PC.canPlace(S,b))continue;if(!PC.roadNear(S,b)&&S.blds.length>1)continue;
   const dist=Math.abs(x-cx)+Math.abs(y-cy);if(town&&dist>16)continue;spots.push([x,y,dist])}
  if(!spots.length)return null;spots.sort((a,b)=>a[2]-b[2]);const pick=spots[Math.min(spots.length-1,(Math.random()*Math.min(6,spots.length))|0)];return[pick[0],pick[1]]},
 stats(S){let pop=0,jobs=0,homes=0,shops=0;const cov={police:0,fire:0,health:0,park:0};const svc=S.blds.filter(b=>PC_BLD[b.t].svc);
  for(const b of S.blds){if(b.build>0)continue;const d=PC_BLD[b.t],mul=1+b.dens*.7+(b.floors>d.floors?.15:0);
   pop+=Math.round(d.pop*mul);jobs+=Math.round(d.jobs*mul);if(d.k==='r')homes++;if(d.k==='c')shops++}
  let covered=0,need=0;for(const b of S.blds){if(PC_BLD[b.t].k!=='r'||b.build>0)continue;need++;
   let ok=0;for(const s of svc){const d=PC_BLD[s.t],dx=(b.x+b.w/2)-(s.x+s.w/2),dy=(b.y+b.h/2)-(s.y+s.h/2);if(Math.hypot(dx,dy)<=d.rad){cov[d.svc]=1;ok=1}}
   if(ok)covered++}
  const parks=S.blds.filter(b=>PC_BLD[b.t].svc==='park').length;
  let roads=0;for(let y=0;y<PC_N;y++)for(let x=0;x<PC_N;x++)if(S.tiles[y][x].r)roads++;
  const happy=pcC(52+(need?covered/need*20:12)+Math.min(16,parks*4)+Math.min(8,roads/10)+(S.ord.park?4:0)+(S.ord.fest?3:0)-(S.budget?Math.max(0,(S.taxR+S.taxC+S.taxI)/3-10):0),20,99);
  S.pop=pop;S.happy=Math.round(happy);S.jobs=jobs;S.homes=homes;S.shops=shops;S.cov=cov;S.roads=roads;
  S.svcBar={police:svc.some(b=>PC_BLD[b.t].svc==='police')?pcC(40+pop/8,0,100):8,
   fire:svc.some(b=>PC_BLD[b.t].svc==='fire')?pcC(40+pop/8,0,100):8,
   health:svc.some(b=>PC_BLD[b.t].svc==='health')?pcC(40+pop/8,0,100):8,
   park:pcC(parks*18+8,0,100)};
  S.stage=PC.stageOf(S);return S},
 stageOf(S){const n=S.blds.filter(b=>b.build<=0).length,pop=S.pop||0,sats=(S.towns||[]).filter(t=>t.sat).length;
  if(sats)return 4;if(n>=18||pop>=70)return 4;if(n>=10||pop>=36)return 3;if(n>=3||pop>=10)return 2;return 1},
 income(S){if(!S.budget)return 0;const r=S.pop*S.taxR*.08,c=(S.shops||0)*S.taxC*1.4,i=(S.blds.filter(b=>PC_BLD[b.t].k==='i').length)*S.taxI*2.2;
  const up=S.roads*.15+(S.ord.park?4:0)+(S.ord.night?3:0)+(S.ord.fest?5:0)+S.loan*.02;return r+c+i-up},
 land(S,b){let v=20+b.dens*10;const n=PC.roadNear(S,b);if(n)v+=12;if(S.cov&&S.cov.park)v+=8;if(S.happy>70)v+=8;return v},
 noteMs(S,key,text){if(S.ms[key])return null;S.ms[key]=1;S.note=text;return text},
 grow(S,dt){S.tick+=dt;S.autoT+=dt;S.satT+=dt;
  for(const b of S.blds)if(b.build>0)b.build=Math.max(0,b.build-dt);
  if(S.budget){const inc=PC.income(S)*dt*.35;S.money=Math.max(0,S.money+inc);if(S.money<=0&&S.loan<8000){S.loan+=2000;S.money+=2000;S.ledger.push('Loan +$2000')}
   if(S.ledger.length>24)S.ledger.shift()}
  PC.stats(S);
  if(S.autoT>=(S.autoNeed||16)){S.autoT=0;S.autoNeed=12+Math.random()*13;PC.auto(S)}
  PC.stats(S);
  if(!S.popHist.length||S.popHist[S.popHist.length-1]!==S.pop){S.popHist.push(S.pop);if(S.popHist.length>48)S.popHist.shift()}},
 auto(S){const notes=[];const push=t=>{if(t)notes.push(t)};
  const towns=S.towns.length?S.towns:[{id:1,x:PC_HOME,y:PC_HOME,sat:0}];
  const main=towns.find(t=>!t.sat)||towns[0];
  const n=S.blds.length,pop=S.pop||0,homes=S.blds.filter(b=>PC_BLD[b.t].k==='r').length;
  if((n>=18||pop>=80)&&S.satT>36&&towns.length<5){if(PC.foundSat(S)){S.satT=0;push(PC.noteMs(S,'sat'+towns.length,'A new satellite town was founded!'));S.note=notes[notes.length-1]||S.note;return}}
  for(const town of towns)PC.growTown(S,town);
  if(n>=6)push(PC.noteMs(S,'small','Small town taking shape'));
  if(n>=12)push(PC.noteMs(S,'grow','The town is growing into a city'));
  if(homes>=2)push(PC.noteMs(S,'homestead','Prairie homestead settled'));
  PC.maybeUpgrade(S);PC.connectTowns(S);PC.stats(S);
  if(notes.length)S.note=notes[notes.length-1]},
 growTown(S,town){const local=S.blds.filter(b=>Math.abs(b.x-town.x)+Math.abs(b.y-town.y)<18);
  const homes=local.filter(b=>PC_BLD[b.t].k==='r').length,shops=local.filter(b=>PC_BLD[b.t].k==='c').length;
  const roads=PC.townRoads(S,town);
  const before=S.blds.length, r0=S.roads;
  if(roads<5+homes)PC.extendRoad(S,town);
  if(homes<2)PC.autoBld(S,'house',town);
  else if(homes<6+(town.sat?2:0))PC.autoBld(S,Math.random()<.25?'duplex':'house',town);
  else if(shops<Math.max(1,homes/4|0))PC.autoBld(S,homes>8&&Math.random()<.4?'market':'shop',town);
  else if(homes>=5&&!local.some(b=>PC_BLD[b.t].svc==='park'))PC.autoBld(S,'park',town);
  else if(!town.sat&&homes>=7&&!S.blds.some(b=>b.t==='hall'))PC.autoBld(S,'hall',town);
  else if(homes>=8&&!local.some(b=>PC_BLD[b.t].svc==='police')&&!town.sat)PC.autoBld(S,'police',town);
  else if(homes>=9&&!local.some(b=>PC_BLD[b.t].svc==='fire')&&!town.sat)PC.autoBld(S,'fire',town);
  else if(homes>=8&&!local.some(b=>PC_BLD[b.t].svc==='health'))PC.autoBld(S,S.pop>50?'hospital':'clinic',town);
  else if(!town.sat&&S.pop>40&&!S.blds.some(b=>b.t==='office'))PC.autoBld(S,'office',town);
  else if(!town.sat&&S.pop>32&&!S.blds.some(b=>b.t==='works'))PC.autoBld(S,'works',town);
  else if(Math.random()<.7)PC.autoBld(S,S.pop>48&&Math.random()<.35?'apt':'house',town);
  else PC.extendRoad(S,town);
  if(S.blds.length===before&&S.roads===r0){PC.extendRoad(S,town);PC.autoBld(S,'house',town)}},
 townRoads(S,town){let n=0;for(let y=town.y-16;y<=town.y+16;y++)for(let x=town.x-16;x<=town.x+16;x++){const t=PC.tile(S,x,y);if(t&&t.r)n++}return n},
 extendRoad(S,town){const kind=(!town.sat&&S.pop>48)?'avenue':(!town.sat&&S.pop>22)?'street':'dirt';
  const ends=[];for(let y=town.y-18;y<=town.y+18;y++)for(let x=town.x-18;x<=town.x+18;x++){const t=PC.tile(S,x,y);if(!t||!t.r)continue;
   let nb=0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=PC.tile(S,x+dx,y+dy);if(u&&u.r)nb++}if(nb<=1)ends.push([x,y,nb])}
  if(!ends.length){for(let y=town.y-16;y<=town.y+16;y++)for(let x=town.x-16;x<=town.x+16;x++){const t=PC.tile(S,x,y);if(t&&t.r)ends.push([x,y,2])}}
  if(!ends.length){PC.paintRoad(S,town.x,town.y,kind);return}
  const shuffled=ends.sort(()=>Math.random()-.5);
  for(const e of shuffled){const dirs=[[1,0],[-1,0],[0,1],[0,-1]].sort(()=>Math.random()-.5);
   for(const[dx,dy]of dirs){const x=e[0]+dx,y=e[1]+dy;if(PC.occupyFree(S,x,y)&&Math.abs(x-town.x)+Math.abs(y-town.y)<22){PC.paintRoad(S,x,y,kind);return}}}
  for(const e of shuffled){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=e[0]+dx,y=e[1]+dy;if(PC.occupyFree(S,x,y)){PC.paintRoad(S,x,y,kind);return}}}},
 autoBld(S,type,town){const d=PC_BLD[type];let spot=PC.findSpot(S,d.w,d.h,town),rot=0;
  if(!spot){spot=PC.findSpot(S,d.h,d.w,town);rot=1}
  if(!spot){PC.extendRoad(S,town||S.towns[0]||{x:PC_HOME,y:PC_HOME});return}
  const b=PC.mkBld(S,type,spot[0],spot[1],rot);b.build=3.2+Math.random()*1.6;S.blds.push(b);PC.reindex(S)},
 maybeUpgrade(S){if(S.pop<16)return;const order=['dirt','street','avenue','highway'];
  const want=S.pop>70?'highway':S.pop>42?'avenue':S.pop>18?'street':null;
  if(want){let n=0;for(let y=0;y<PC_N&&n<4;y++)for(let x=0;x<PC_N&&n<4;x++){const t=S.tiles[y][x];if(!t.r||t.r==='path'||t.r==='highway')continue;
    if(order.indexOf(t.r)<order.indexOf(want)&&Math.random()<.18){t.r=want;n++}
    if(S.pop>20&&!t.up.lamp&&Math.random()<.08)t.up.lamp=1;if(S.pop>28&&(t.r==='avenue'||t.r==='highway')&&!t.up.tree)t.up.tree=1}}
  const cand=S.blds.filter(b=>b.build<=0&&PC_BLD[b.t].k!=='p'&&!b.lock.floors);
  if(!cand.length)return;const b=cand[(Math.random()*cand.length)|0],v=PC.land(S,b);
  if(b.dens<1&&v>38&&S.pop>18){b.dens=1;b.floors=Math.max(b.floors,PC_BLD[b.t].floors+1)}
  else if(b.dens<2&&v>52&&S.pop>48){b.dens=2;b.floors=Math.max(b.floors,PC_BLD[b.t].floors+3)}},
 foundSat(S){const spots=[];for(let i=0;i<40;i++){const x=4+((Math.random()*(PC_N-10))|0),y=4+((Math.random()*(PC_N-10))|0);
   if(S.towns.some(t=>Math.hypot(t.x-x,t.y-y)<16))continue;if(!PC.occupyFree(S,x,y)||!PC.occupyFree(S,x-1,y-1))continue;spots.push([x,y])}
  if(!spots.length)return false;const[x,y]=spots[0];PC.seedHomestead(S,x,y,1);return true},
 connectTowns(S){if(S.towns.length<2)return;const main=S.towns.find(t=>!t.sat)||S.towns[0];
  for(const t of S.towns){if(t===main)continue;if(S.tick-t.born<50)continue;
   let x=t.x,y=t.y,guard=0;while((x!==main.x||y!==main.y)&&guard++<80){if(x<main.x)x++;else if(x>main.x)x--;else if(y<main.y)y++;else if(y>main.y)y--;
    if(PC.occupyFree(S,x,y))PC.paintRoad(S,x,y,'dirt')}}},
 away(S){const gap=Date.now()-(S.seen||Date.now());if(gap<8000)return null;const hrs=Math.min(3,gap/36e5),steps=Math.min(36,Math.max(2,hrs*8+gap/20000|0));
  const p0=S.pop,r0=S.roads;for(let i=0;i<steps;i++)PC.grow(S,18);if(S.budget)S.money+=Math.max(0,PC.income(S)*hrs*18);
  return{note:`The prairie kept growing · ${S.pop-p0} new neighbors · ${S.roads-r0} road tiles`}},
 disaster(S,kind){const hit=[];for(const b of S.blds){if(Math.random()<(kind==='godzilla'?.28:kind==='tornado'?.22:.18))hit.push(b.id)}
  S.blds=S.blds.filter(b=>!hit.includes(b.id));for(let y=0;y<PC_N;y++)for(let x=0;x<PC_N;x++)if(Math.random()<(kind==='meteor'?.02:.01))S.tiles[y][x].r=null;
  PC.reindex(S);PC.stats(S);return hit.length}
};

function PocketCity(){
 const R=document.documentElement;let S=PC.load();R.classList.add('clon','pcw');if(S.night)R.classList.add('pcn');
 setTop('Pocket City',menu,'Menu');scrollTo(0,0);
 app.innerHTML=`<div class="pkt" data-noswipe>
  <div class="pc-hud"><div class="st"><div><small>People</small><b id="pcPop">0</b></div><div><small>Happy</small><b id="pcHap">0</b></div><div><small>Cash</small><b id="pcCash">∞</b></div></div>
   <div class="pc-spd"><button data-sp="0">II</button><button data-sp="1" class="on">1×</button><button data-sp="2">2×</button><button data-sp="3">3×</button>
    <button class="ib" id="pcNight" title="Day / Night">Night</button><button class="ib" id="pcStats">Stats</button></div></div>
  <div class="pc-svc"><div><small>Police</small><i><b id="pcSvP"></b></i></div><div><small>Fire</small><i><b id="pcSvF"></b></i></div><div><small>Health</small><i><b id="pcSvH"></b></i></div><div><small>Parks</small><i><b id="pcSvK"></b></i></div></div>
  <div class="pc-f" id="pcF"><canvas aria-hidden="true"></canvas><div class="pc-toast" id="pcToast"></div>
   <div class="pc-ghost" id="pcGhost" hidden><button id="pcRotB">Rotate</button><button class="ok" id="pcOk">✓ Place</button><button id="pcNo">✕</button></div>
   <div class="pc-draw" id="pcDraw"></div>
   <div class="pc-stats" id="pcStat"></div></div>
  <div class="pc-bar">
   <button data-t="build">Build</button><button data-t="custom">Style</button><button data-t="rot">Turn</button>
   <button data-t="move">Move</button><button data-t="doze">Erase</button><button data-t="undo">Undo</button></div></div>`;
 const W=app.querySelector('.pkt'),F=$('#pcF'),cv=F.querySelector('canvas'),ctx=cv.getContext('2d'),Draw=$('#pcDraw'),Ghost=$('#pcGhost'),Stat=$('#pcStat'),ToastEl=$('#pcToast');
 let w=0,h=0,dpr=1,raf=0,last=0,over=false,saveT=0,tool='pan',buildId='house',roadKind='street',fill=0,placeRot=0,ghost=null,moveId=0,sel=null,selRoad=null;
 let camX=0,camY=0,zoom=1,zoomTo=1,fitted=0,camA=S.cam,camTo=S.cam,camT=1,undo=[],redo=[],walkers=[],cars=[],drag=null,pinch=null,pointers=new Map();
 let lookX=PC_HOME,lookY=PC_HOME,panVX=0,panVY=0,lifeT=0,toastT=0,fpsN=0,fpsT=0,fps=60;
 const histU=undo,histR=redo;
 const theme=()=>PC_THEMES[S.theme]||PC_THEME;
 const ink=()=>S.night?theme().nightInk:theme().ink;
 const paper=()=>S.night?theme().nightPaper:theme().paper;
 const size=()=>{W.style.height=innerHeight-topb.offsetHeight+'px';w=F.clientWidth;h=F.clientHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';
  if(!fitted&&w){zoom=zoomTo=w<500?2.05:2.0;fitted=1}if(fitted)syncCam()};
 const TW=()=>34*zoom,TH=()=>17*zoom;
 function rotXY(x,y,a){const cx=x-PC_N/2,cy=y-PC_N/2,c=Math.cos(a),s=Math.sin(a);return[cx*c-cy*s+PC_N/2,cx*s+cy*c+PC_N/2]}
 function iso(x,y,z){const a=camA*Math.PI/2,p=rotXY(x,y,a),tw=TW(),th=TH();return[w/2+camX+(p[0]-p[1])*tw/2,h*.46+camY+(p[0]+p[1])*th/2-(z||0)*th]}
 function invIso(sx,sy){const tw=TW(),th=TH(),X=(sx-w/2-camX)/(tw/2),Y=(sy-h*.46-camY)/(th/2);let x=(X+Y)/2,y=(Y-X)/2;const a=-camA*Math.PI/2,p=rotXY(x,y,a);return[p[0],p[1]]}
 function tileAt(sx,sy){const p=invIso(sx,sy);return[Math.floor(p[0]),Math.floor(p[1])]}
 function depthOf(x,y){const p=rotXY(x,y,camA*Math.PI/2);return p[0]+p[1]}
 function syncCam(){const a=camA*Math.PI/2,p=rotXY(lookX,lookY,a),tw=TW(),th=TH();
  camX=-(p[0]-p[1])*tw/2;camY=(h*.48-h*.46)-(p[0]+p[1])*th/2}
 function focusHome(){const t=S.towns[0]||{x:PC_HOME,y:PC_HOME};lookX=t.x;lookY=t.y;syncCam()}
 function visBox(){const cs=[[-20,-20],[w+20,-20],[-20,h+20],[w+20,h+20]].map(([sx,sy])=>invIso(sx,sy));
  let minx=PC_N,maxx=0,miny=PC_N,maxy=0;for(const[x,y]of cs){minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
  return[Math.max(0,Math.floor(minx)-3),Math.min(PC_N-1,Math.ceil(maxx)+3),Math.max(0,Math.floor(miny)-3),Math.min(PC_N-1,Math.ceil(maxy)+3)]}
 function pushU(){PC.pushHist(S,histU);histR.length=0}
 function cash(){return S.budget?'$'+Math.round(S.money).toLocaleString('en-US'):'∞'}
 function inkToast(msg,ms){if(!msg)return;ToastEl.textContent=msg;ToastEl.classList.add('on');toastT=(ms||2400)/1000}
 function hud(){$('#pcPop').textContent=S.pop;$('#pcHap').textContent=S.happy;$('#pcCash').textContent=cash();
  const bar=(id,v)=>{const e=$(id);if(e)e.style.width=pcC(v,0,100)+'%'};
  bar('#pcSvP',S.svcBar.police);bar('#pcSvF',S.svcBar.fire);bar('#pcSvH',S.svcBar.health);bar('#pcSvK',S.svcBar.park);
  F.dataset.grid=String(PC_N);F.dataset.cam=String(Math.round(camA*100)/100);F.dataset.night=String(S.night);F.dataset.pop=String(S.pop);
  F.dataset.buildings=String(S.blds.length);F.dataset.roads=String(S.roads||0);F.dataset.tool=tool;F.dataset.zoom=String(Math.round(zoom*100)/100);
  F.dataset.towns=String((S.towns||[]).length);F.dataset.stage=String(S.stage||1);F.dataset.walkers=String(walkers.length);F.dataset.fps=String(Math.round(fps))}

 function stroke(c,seed,lw){c.strokeStyle=ink();c.lineWidth=(lw||1.35)*(S.night?1.2:1);c.lineJoin='round';c.lineCap='round'}
 function poly(c,pts,fill){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}c.stroke()}
 function hatchFace(c,pts,kind,seed){c.save();c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.clip();
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),minx=Math.min(...xs)-4,maxx=Math.max(...xs)+4,miny=Math.min(...ys)-4,maxy=Math.max(...ys)+4;
  c.strokeStyle=ink();c.lineWidth=.75;c.beginPath();
  const span=Math.max(maxx-minx,maxy-miny),step=Math.max(zoom<.8?8:5, span/7|0);
  if(kind==='ink'){for(let y=miny;y<maxy;y+=step){c.moveTo(minx,y);c.lineTo(maxx,y)}for(let i=minx-maxy;i<maxx+maxy;i+=step+1){c.moveTo(i,miny);c.lineTo(i+(maxy-miny),maxy)}}
  else if(kind==='brick'){for(let y=miny,r=0;y<maxy;y+=step,r++){c.moveTo(minx,y);c.lineTo(maxx,y);for(let x=minx+(r%2)*step;x<maxx;x+=step*2){c.moveTo(x,y);c.lineTo(x,y+step)}}}
  else if(kind==='cross'){for(let i=minx-maxy;i<maxx+maxy;i+=step){c.moveTo(i,miny);c.lineTo(i+(maxy-miny),maxy);c.moveTo(i,maxy);c.lineTo(i+(maxy-miny),miny)}}
  else if(kind==='stipple'){c.fillStyle=ink();for(let y=miny;y<maxy;y+=step)for(let x=minx;x<maxx;x+=step){if(pcHash(seed,x*3+y)>.45)c.fillRect(x,y,1.1,1.1)}}
  else if(kind==='glass'){for(let i=minx;i<maxx+maxy;i+=step+2){c.moveTo(i,miny);c.lineTo(i-10,maxy)}}
  if(kind!=='stipple')c.stroke();
  c.restore()}
 function drawSlab(){const z=-1.15,p00=iso(0,0,z),p10=iso(PC_N,0,z),p11=iso(PC_N,PC_N,z),p01=iso(0,PC_N,z);
  const t00=iso(0,0,0),t10=iso(PC_N,0,0),t11=iso(PC_N,PC_N,0),t01=iso(0,PC_N,0);
  stroke(ctx,1,1.6);poly(ctx,[t00,t10,p10,p00],paper());hatchFace(ctx,[t10,t11,p11,p10],S.night?'glass':'cross',3);
  poly(ctx,[t10,t11,p11,p10],paper());poly(ctx,[t00,t10,t11,t01],paper());
  ctx.strokeStyle=S.night?theme().nightHair:theme().hair;ctx.lineWidth=1;
  const[x0,x1,y0,y1]=visBox();
  const step=zoom<.45?2:1;ctx.beginPath();
  for(let i=x0;i<=x1+1;i+=step){const a=iso(i,y0,0),b=iso(i,y1+1,0);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}
  for(let i=y0;i<=y1+1;i+=step){const a=iso(x0,i,0),b=iso(x1+1,i,0);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}
  ctx.stroke()}
 function drawFlora(x,y){const t=S.tiles[y][x];if(t.r||t.b)return;const f=PC.flora(x,y);if(!f)return;const p=iso(x+.5,y+.55);
  if(f==='tree')drawTree(p[0],p[1],.42*zoom);
  else if(f==='tuft'){stroke(ctx,x+y,1);ctx.beginPath();ctx.moveTo(p[0]-3,p[1]);ctx.quadraticCurveTo(p[0]-1,p[1]-6*zoom,p[0],p[1]);ctx.moveTo(p[0]+2,p[1]);ctx.quadraticCurveTo(p[0]+1,p[1]-5*zoom,p[0]+3,p[1]-1);ctx.stroke()}
  else{stroke(ctx,x*y,1);ctx.beginPath();ctx.arc(p[0],p[1]-3*zoom,1.4*zoom,0,6.28);ctx.stroke();ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0],p[1]-3*zoom);ctx.stroke()}}
 function drawRoad(x,y){const t=S.tiles[y][x],k=t.r,info=PC_ROADS[k],inset=(1-info.w)/2;
  const p=[iso(x+inset,y+inset),iso(x+1-inset,y+inset),iso(x+1-inset,y+1-inset),iso(x+inset,y+1-inset)];
  stroke(ctx,x*9+y,1.25);poly(ctx,p,paper());
  if(k==='dirt'){ctx.setLineDash([3,3]);poly(ctx,p,null);ctx.setLineDash([])}
  if(k==='street'||k==='avenue'||k==='highway'){const m1=iso(x+.5,y+inset+.04),m2=iso(x+.5,y+1-inset-.04);ctx.beginPath();ctx.moveTo(m1[0],m1[1]);ctx.lineTo(m2[0],m2[1]);ctx.stroke()}
  if(k==='path')hatchFace(ctx,p,'stipple',x+y);
  if(k==='highway'){const q=[iso(x+.08,y+.08),iso(x+.92,y+.08),iso(x+.92,y+.92),iso(x+.08,y+.92)];poly(ctx,q,null)}
  if(t.up.lamp){const c=iso(x+.18,y+.18);ctx.beginPath();ctx.moveTo(c[0],c[1]);ctx.lineTo(c[0],c[1]-10*zoom);ctx.stroke();ctx.beginPath();ctx.arc(c[0],c[1]-11*zoom,2.2*zoom,0,6.28);ctx.stroke()}
  if(t.up.tree||k==='avenue'){drawTree(iso(x+.82,y+.2)[0],iso(x+.82,y+.2)[1],.55*zoom)}
  if(t.up.bike){const a=iso(x+.3,y+.7),b=iso(x+.7,y+.7);ctx.setLineDash([2,2]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.setLineDash([])}
  if(t.up.bench){const c=iso(x+.7,y+.75);ctx.strokeRect(c[0]-4,c[1]-2,8,3)}}
 function drawTree(x,y,s){stroke(ctx,x|0,1.1);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-8*s);ctx.stroke();ctx.beginPath();ctx.ellipse(x,y-11*s,5*s,6*s,0,0,6.28);ctx.stroke()}
 function drawPerson(x,y,ph,kind,sc){const s=sc||1,bob=Math.abs(Math.sin(ph))*1.15;ctx.save();ctx.translate(x,y-bob);ctx.scale(s,s);stroke(ctx,kind,1.15);
  ctx.beginPath();ctx.arc(0,-11,2.3,0,6.28);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-8.6);ctx.lineTo(0,-3.2);ctx.stroke();
  const sw=Math.sin(ph)*2.2;ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(-3.2,-5+sw*.2);ctx.moveTo(0,-7);ctx.lineTo(3.2,-5-sw*.2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-3.2);ctx.lineTo(-2.1+sw,0);ctx.moveTo(0,-3.2);ctx.lineTo(2.1-sw,0);ctx.stroke();
  if(kind%5===0){ctx.beginPath();ctx.moveTo(-2.4,-13.2);ctx.lineTo(2.4,-13.2);ctx.stroke()}
  if(kind%4===1){ctx.beginPath();ctx.arc(4.2,-4,1.6,0,6.28);ctx.stroke()}
  ctx.restore()}
 function drawCar(x,y,dir){ctx.save();ctx.translate(x,y);if(dir)ctx.scale(-1,1);stroke(ctx,2,1.15);ctx.strokeRect(-6,-3,12,5);ctx.beginPath();ctx.moveTo(-3,-3);ctx.lineTo(-1,-6);ctx.lineTo(3,-6);ctx.lineTo(5,-3);ctx.stroke();
  ctx.beginPath();ctx.arc(-3.4,2.2,1.3,0,6.28);ctx.arc(3.4,2.2,1.3,0,6.28);ctx.stroke();ctx.restore()}
 function bldCorners(b){const w0=b.rot&1?b.h:b.w,h0=b.rot&1?b.w:b.h;return{w0,h0,g:[iso(b.x,b.y),iso(b.x+w0,b.y),iso(b.x+w0,b.y+h0),iso(b.x,b.y+h0)]}}
 function bldDepth(b){const w0=b.rot&1?b.h:b.w,h0=b.rot&1?b.w:b.h;return Math.max(depthOf(b.x,b.y),depthOf(b.x+w0,b.y),depthOf(b.x+w0,b.y+h0),depthOf(b.x,b.y+h0))}
 function drawBld(b,ghosting){const d=PC_BLD[b.t],C=bldCorners(b),fl=Math.max(d.k==='p'?0:1,b.floors),ht=d.k==='p'?2:8+fl*7;
  const rise=b.build>0?(.28+.72*(1-Math.min(1,b.build/4.8))):1;
  const up=C.g.map(p=>[p[0],p[1]-ht*zoom*rise]);
  const faces=[[C.g[0],C.g[1],up[1],up[0]],[C.g[1],C.g[2],up[2],up[1]],[C.g[2],C.g[3],up[3],up[2]],[C.g[3],C.g[0],up[0],up[3]]];
  stroke(ctx,b.seed,1.3);if(ghosting)ctx.globalAlpha=.55;
  poly(ctx,C.g,paper());
  if(d.k==='p'){hatchFace(ctx,C.g,'stipple',b.seed);poly(ctx,C.g,null);if(b.t==='fountain'||b.props.includes('fountain')){const c=iso(b.x+.5,b.y+.5);ctx.beginPath();ctx.ellipse(c[0],c[1]-4,7*zoom,4*zoom,0,0,6.28);ctx.stroke()}
   else{drawTree(iso(b.x+.4,b.y+.5)[0],iso(b.x+.4,b.y+.5)[1],.8*zoom);drawTree(iso(b.x+C.w0-.4,b.y+C.h0-.4)[0],iso(b.x+C.w0-.4,b.y+C.h0-.4)[1],.7*zoom)}
   ctx.globalAlpha=1;return}
  const bcx=(C.g[0][0]+C.g[1][0]+C.g[2][0]+C.g[3][0])/4;
  const order=faces.map((f,i)=>({f,i,z:(f[0][1]+f[1][1])/2})).sort((a,b)=>a.z-b.z);
  const detail=zoom>.55;
  for(let n=0;n<order.length;n++){const it=order[n],front=n>=order.length-2;if(!front)continue;const f=it.f,fcx=(f[0][0]+f[1][0])/2,shadow=fcx>bcx+1;poly(ctx,f,paper());
   if(detail&&(shadow||b.hatch==='ink'||b.hatch==='brick'||b.hatch==='cross'||b.hatch==='stipple'||b.hatch==='glass')){
    const kind=b.hatch==='white'?(shadow?(S.night?'glass':'cross'):'white'):b.hatch;
    if(kind!=='white')hatchFace(ctx,f,kind,b.seed+it.i)}
   else if(shadow){ctx.save();ctx.globalAlpha=.18;poly(ctx,f,ink());ctx.restore();poly(ctx,f,null)}
   if(detail&&b.build<=0)drawWindows(f,b,fl)}
  poly(ctx,up,paper());drawRoof(b,up,ht);
  if(b.build>0){ctx.setLineDash([4,3]);stroke(ctx,b.seed,1.2);
   poly(ctx,C.g,null);poly(ctx,up,null);
   ctx.beginPath();ctx.moveTo(C.g[0][0],C.g[0][1]);ctx.lineTo(up[0][0],up[0][1]);ctx.moveTo(C.g[1][0],C.g[1][1]);ctx.lineTo(up[1][0],up[1][1]);
   ctx.moveTo(C.g[2][0],C.g[2][1]);ctx.lineTo(up[2][0],up[2][1]);ctx.stroke();ctx.setLineDash([]);
   const c=iso(b.x+.25,b.y+.25);ctx.beginPath();ctx.moveTo(c[0],c[1]);ctx.lineTo(c[0],c[1]-ht*zoom*rise-10);ctx.lineTo(c[0]+12,c[1]-ht*zoom*rise+3);ctx.stroke()}
  for(const p of b.props){if(p==='tree')drawTree(C.g[3][0]-6,C.g[3][1],.5*zoom);if(p==='lamp'){ctx.beginPath();ctx.moveTo(C.g[0][0],C.g[0][1]);ctx.lineTo(C.g[0][0],C.g[0][1]-12);ctx.stroke()}
   if(p==='car')drawCar(C.g[1][0],C.g[1][1],0);if(p==='bench')ctx.strokeRect(C.g[2][0]-5,C.g[2][1]-3,10,3);if(p==='fence'){ctx.beginPath();ctx.moveTo(C.g[0][0],C.g[0][1]);ctx.lineTo(C.g[1][0],C.g[1][1]);ctx.stroke()}}
  ctx.globalAlpha=1}
 function drawWindows(face,b,fl){const[a,c,d,e]=face;const cols=b.fac==='glass'?2:3,rows=Math.max(1,Math.min(fl,zoom>1.4?4:3));
  for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const u=(k+.5)/cols,v=(r+.55)/rows;
   const x=a[0]+(c[0]-a[0])*u+(e[0]-a[0])*v,y=a[1]+(c[1]-a[1])*u+(e[1]-a[1])*v;
   ctx.save();ctx.translate(x,y);ctx.strokeStyle=ink();ctx.fillStyle=S.night?'#ffffff':paper();
   const ww=S.night?2.6:2,hh=S.night?2.8:2.2;
   if(b.fac==='arch'){ctx.beginPath();ctx.rect(-ww,-1.2,ww*2,hh+1.2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,-1.2,ww,Math.PI,0);ctx.stroke()}
   else{ctx.fillRect(-ww,-hh,ww*2,hh*2);ctx.strokeRect(-ww,-hh,ww*2,hh*2)}
   if(b.fac==='shutters'){ctx.beginPath();ctx.moveTo(-3.2,-2);ctx.lineTo(-3.2,2);ctx.moveTo(3.2,-2);ctx.lineTo(3.2,2);ctx.stroke()}
   if(b.fac==='balcony'&&r===0){ctx.strokeRect(-3,2.2,6,1.4)}
   ctx.restore()}}
 function drawRoof(b,up,ht){const cx=(up[0][0]+up[2][0])/2,cy=(up[0][1]+up[2][1])/2;
  if(b.roof==='gable'){ctx.beginPath();ctx.moveTo(up[0][0],up[0][1]);ctx.lineTo(cx,cy-10*zoom);ctx.lineTo(up[1][0],up[1][1]);ctx.stroke();ctx.beginPath();ctx.moveTo(cx,cy-10*zoom);ctx.lineTo(up[2][0],up[2][1]);ctx.stroke()}
  else if(b.roof==='dome'){ctx.beginPath();ctx.ellipse(cx,cy,10*zoom,6*zoom,0,Math.PI,0);ctx.stroke()}
  else if(b.roof==='spire'){ctx.beginPath();ctx.moveTo(up[0][0],up[0][1]);ctx.lineTo(cx,cy-16*zoom);ctx.lineTo(up[2][0],up[2][1]);ctx.stroke()}
  else if(b.roof==='mansard'){poly(ctx,up.map(p=>[cx+(p[0]-cx)*.7,cy+(p[1]-cy)*.7-4]),paper())}
  else if(b.roof==='garden'){drawTree(cx-6,cy,.4*zoom);drawTree(cx+5,cy+2,.35*zoom)}
  else if(b.roof==='tower'){ctx.strokeRect(cx-3,cy-12*zoom,6,10*zoom)}
  else if(b.roof==='ac'){ctx.strokeRect(cx-5,cy-3,4,3);ctx.strokeRect(cx+1,cy-2,4,3)}
  if(b.shape==='step'){ctx.strokeRect(cx-8,cy-6,16,6)}}
 function coverRings(){if(tool!=='custom'&&tool!=='build')return;for(const b of S.blds){const d=PC_BLD[b.t];if(!d.svc)continue;const c=iso(b.x+b.w/2,b.y+b.h/2);ctx.setLineDash([4,4]);ctx.beginPath();ctx.ellipse(c[0],c[1],d.rad*TW()*.5,d.rad*TH()*.5,0,0,6.28);ctx.stroke();ctx.setLineDash([])}}
 function drawLabels(){const labels=[];
  for(const b of S.blds){if(b.build>0)continue;const text=(b.id===sel?(b.name||b.sign||PC_BLD[b.t].n):(zoom>1.55?(b.sign||b.name):''));if(!text)continue;
   const C=bldCorners(b),ht=(PC_BLD[b.t].k==='p'?2:8+Math.max(1,b.floors)*7);const c=iso(b.x+C.w0/2,b.y+C.h0/2,0);
   const tw=Math.max(28,text.length*6.2),box={x:c[0]-tw/2,y:c[1]-ht*zoom-18,w:tw,h:12,t:text.slice(0,14),id:b.id};
   if(b.id===sel){labels.push(box);continue}
   if(labels.some(o=>!(box.x+box.w<o.x||o.x+o.w<box.x||box.y+box.h<o.y||o.y+o.h<box.y)))continue;labels.push(box)}
  ctx.font=`700 ${Math.max(8,9*zoom)}px sans-serif`;ctx.textAlign='center';ctx.fillStyle=ink();
  for(const L of labels){ctx.globalAlpha=L.id===sel?1:.72;ctx.fillText(L.t,L.x+L.w/2,L.y+10)}ctx.globalAlpha=1}
 function draw(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=paper();ctx.fillRect(0,0,w,h);stroke(ctx,1,1.4);drawSlab();
  const[x0,x1,y0,y1]=visBox();
  const ground=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(zoom>.38)drawFlora(x,y);if(S.tiles[y][x].r)ground.push({z:depthOf(x+.5,y+.5),x,y})}
  ground.sort((a,b)=>a.z-b.z);for(const g of ground)drawRoad(g.x,g.y);
  const items=[];
  for(const b of S.blds){const C=bldCorners(b);if(C.g.every(p=>p[0]<-40||p[0]>w+40||p[1]<-80||p[1]>h+40))continue;items.push({z:bldDepth(b),k:'b',b})}
  if(ghost)items.push({z:bldDepth(ghost)+.05,k:'g',b:ghost});
  for(const c of cars)items.push({z:depthOf(c.x,c.y)+.02,k:'c',c});
  for(const p of walkers)items.push({z:depthOf(p.x,p.y)+.03,k:'p',p});
  items.sort((a,b)=>a.z-b.z);
  for(const it of items){if(it.k==='b'||it.k==='g')drawBld(it.b,it.k==='g');
   else if(it.k==='c'){const p=iso(it.c.x,it.c.y);drawCar(p[0],p[1]-2,it.c.dir)}
   else{const q=iso(it.p.x,it.p.y);drawPerson(q[0],q[1],it.p.ph,it.p.k,Math.max(.55,.72*zoom))}}
  coverRings();drawLabels();
  if(sel){const b=S.blds.find(z=>z.id===sel);if(b){const C=bldCorners(b);ctx.setLineDash([3,3]);poly(ctx,C.g,null);ctx.setLineDash([])}}}

 function roadTiles(){const roads=[];for(let y=0;y<PC_N;y++)for(let x=0;x<PC_N;x++)if(S.tiles[y][x].r)roads.push([x,y]);return roads}
 function sidewalkPoint(x,y,lane){const t=PC.tile(S,x|0,y|0);if(t&&t.r){const L=lane||.22;return[(x|0)+L,(y|0)+.5]}return[x,y]}
 function nearestOpen(x,y){const ix=Math.floor(x),iy=Math.floor(y);for(let r=0;r<8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const X=ix+dx,Y=iy+dy;if(PC.walkable(S,X+.5,Y+.5)&&!PC.blockedFoot(S,X+.5,Y+.5)){const t=PC.tile(S,X,Y);if(t&&t.r)return[X+.5,Y+.5];if(r>0)return[X+.5,Y+.5]}}return[pcC(x,1,PC_N-2),pcC(y,1,PC_N-2)]}
 function nextWalk(p){const ix=Math.floor(p.x),iy=Math.floor(p.y),opts=[];
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=ix+dx,y=iy+dy;if(!PC.walkable(S,x+.5,y+.5)||PC.blockedFoot(S,x+.5,y+.5))continue;
   const t=PC.tile(S,x,y);let s=1;if(t&&t.r)s=t.r==='path'?9:7;else if(t&&t.b)s=5;else s=.35;
   if(p.px===x&&p.py===y)s*=.15;opts.push({x,y,s})}
  if(!opts.length)return sidewalkPoint(ix,iy,p.lane);
  let tot=opts.reduce((a,o)=>a+o.s,0),r=Math.random()*tot,pick=opts[0];for(const o of opts){r-=o.s;if(r<=0){pick=o;break}}
  p.px=ix;p.py=iy;const t=PC.tile(S,pick.x,pick.y);
  if(t&&t.r){const horiz=pick.x!==ix;return horiz?[pick.x+.5,pick.y+p.lane]:[pick.x+p.lane,pick.y+.5]}
  return[pick.x+.45+Math.random()*.1,pick.y+.45+Math.random()*.1]}
 function spawnLife(){const roads=roadTiles();
  const wantP=Math.min(42,Math.max(roads.length?2:0,2+(S.pop/3|0))),wantC=Math.min(16,Math.max(0,(S.roads>8?S.roads/6:0)|0));
  while(walkers.length<wantP){const r=roads.length?roads[(Math.random()*roads.length)|0]:[PC_HOME,PC_HOME];
   const lane=Math.random()<.5?.22:.78;walkers.push({x:r[0]+lane,y:r[1]+.5,tx:r[0]+.5,ty:r[1]+.5,ph:Math.random()*6,k:(Math.random()*16)|0,lane,spd:.32+Math.random()*.1,px:r[0],py:r[1]})}
  if(walkers.length>wantP)walkers.length=wantP;
  while(cars.length<wantC&&roads.length){const r=roads[(Math.random()*roads.length)|0];cars.push({x:r[0]+.5,y:r[1]+.5,tx:r[0]+.5,ty:r[1]+.5,dir:0,spd:.7+Math.random()*.2,px:r[0],py:r[1]})}
  if(cars.length>wantC)cars.length=wantC;
  const sites=S.blds.filter(b=>b.build>0);for(const b of sites){if(walkers.length>=wantP+3)break;
   if(!walkers.some(p=>p.job===b.id)){const n=PC.roadNear(S,b);if(n)walkers.push({x:n.x+.3,y:n.y+.5,tx:n.x+.5,ty:n.y+.5,ph:0,k:3,lane:.28,spd:.28,px:n.x,py:n.y,job:b.id})}}}
 function stepLife(dt){if(dt<=0)return;
  for(const p of walkers){if(PC.blockedFoot(S,p.x,p.y)||!PC.walkable(S,p.x,p.y)){const n=nearestOpen(p.x,p.y);p.tx=n[0];p.ty=n[1]}
   p.ph+=dt*6.2;const dx=p.tx-p.x,dy=p.ty-p.y,L=Math.hypot(dx,dy);
   if(L<.03){const n=nextWalk(p);p.tx=n[0];p.ty=n[1]}
   else{const step=Math.min(L,p.spd*dt),nx=p.x+dx/L*step,ny=p.y+dy/L*step,here=PC.blockedFoot(S,p.x,p.y);if(!here&&PC.blockedFoot(S,nx,ny)){const n=nearestOpen(p.x,p.y);p.tx=n[0];p.ty=n[1]}else{p.x=nx;p.y=ny}}}
  for(const c of cars){const dx=c.tx-c.x,dy=c.ty-c.y,L=Math.hypot(dx,dy);
   if(L<.04){const opts=[];const ix=Math.floor(c.x),iy=Math.floor(c.y);
    for(const[ox,oy]of[[1,0],[-1,0],[0,1],[0,-1]]){const t=PC.tile(S,ix+ox,iy+oy);if(t&&t.r)opts.push([ix+ox,iy+oy])}
    const pick=opts.length?opts[(Math.random()*opts.length)|0]:[ix,iy];c.px=ix;c.py=iy;c.tx=pick[0]+.5;c.ty=pick[1]+.5;c.dir=pick[0]<ix?1:0}
   else{const step=Math.min(L,c.spd*dt);c.x+=dx/L*step;c.y+=dy/L*step;c.dir=dx<0?1:0}}}

 function openBuild(){tool='build';Draw.classList.add('on');Stat.classList.remove('on');
  Draw.innerHTML=`<h3>Build</h3><div class="pc-tabs">${['house','road','civic','svc','fill'].map(k=>`<button data-k="${k}" class="${(k==='house'&&PC_BLD[buildId]&&PC_BLD[buildId].k==='r')||(k==='road'&&tool==='road')?'on':''}">${k}</button>`).join('')}</div><div class="pc-grid" id="pcPal"></div>`;
  paintPal('house');Draw.querySelector('.pc-tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;Draw.querySelectorAll('.pc-tabs button').forEach(x=>x.classList.toggle('on',x===b));paintPal(b.dataset.k)};
  barOn('build')}
 function paintPal(k){const pal=$('#pcPal');if(k==='road'){tool='road';pal.innerHTML=Object.values(PC_ROADS).map(r=>`<button data-r="${r.id}" class="${roadKind===r.id?'on':''}"><b>${r.n}</b><small>drag to draw</small></button>`).join('');
   pal.onclick=e=>{const b=e.target.closest('button');if(!b)return;roadKind=b.dataset.r;paintPal('road');inkToast('Drag a road · snaps straight or L')};return}
  if(k==='fill'){tool='fill';pal.innerHTML=`<button data-f="r"><b>Homes brush</b><small>auto-fill neighborhood</small></button><button data-f="c"><b>Shops brush</b><small>fill commercial</small></button>`;
   pal.onclick=e=>{const b=e.target.closest('button');if(!b)return;fill=b.dataset.f;inkToast('Tap empty tiles to auto-fill')};return}
  const list=Object.values(PC_BLD).filter(d=>k==='house'?d.k==='r'||d.k==='c'||d.k==='i':k==='civic'?d.k==='l'||d.k==='p':d.k==='s');
  pal.innerHTML=list.map(d=>`<button data-b="${d.id}" class="${buildId===d.id?'on':''}"><b>${d.n}</b><small>${d.w}×${d.h} · ${d.cost}</small></button>`).join('');
  pal.onclick=e=>{const b=e.target.closest('button');if(!b)return;buildId=b.dataset.b;tool='build';placeRot=0;ghost=null;Ghost.hidden=true;paintPal(k);inkToast('Tap a tile for a ghost, then confirm')}}
 function openCustom(){tool='custom';Draw.classList.add('on');barOn('custom');
  if(selRoad){const t=S.tiles[selRoad[1]][selRoad[0]];Draw.innerHTML=`<h3>Street style</h3><div class="pc-row">${['lamp','tree','bike','bench'].map(k=>`<button data-u="${k}" class="${t.up[k]?'on':''}">${k}</button>`).join('')}</div>
    <div class="pc-row">${Object.values(PC_ROADS).map(r=>`<button data-r="${r.id}" class="${t.r===r.id?'on':''}">${r.n}</button>`).join('')}</div>`;
   Draw.onclick=e=>{const b=e.target.closest('button');if(!b)return;pushU();if(b.dataset.u)t.up[b.dataset.u]=t.up[b.dataset.u]?0:1;if(b.dataset.r)t.r=b.dataset.r;openCustom();PC.save(S)};return}
  const b=S.blds.find(z=>z.id===sel);if(!b){Draw.innerHTML=`<h3>Customize</h3><p>Tap a building or road to edit it.</p>`;return}
  const lock=k=>b.lock[k]?'🔒':'🔓';
  Draw.innerHTML=`<h3>${b.name||PC_BLD[b.t].n}</h3><div class="pc-cust">
   <label>Name <input id="pcNm" maxlength="18" value="${esc(b.name)}"></label>
   <label>Sign <input id="pcSg" maxlength="16" value="${esc(b.sign)}"></label>
   <div class="pc-lock"><span>Floors ${b.floors}</span><button data-l="floors">${lock('floors')}</button></div>
   <input id="pcFl" type="range" min="${PC_BLD[b.t].k==='p'?0:1}" max="18" value="${b.floors}">
   <div class="pc-lock"><span>Roof</span><button data-l="roof">${lock('roof')}</button></div><div class="pc-row" id="pcRf">${PC_ROOFS.map(r=>`<button data-v="${r}" class="${b.roof===r?'on':''}">${r}</button>`).join('')}</div>
   <div class="pc-lock"><span>Facade</span><button data-l="fac">${lock('fac')}</button></div><div class="pc-row" id="pcFc">${PC_FAC.map(r=>`<button data-v="${r}" class="${b.fac===r?'on':''}">${r}</button>`).join('')}</div>
   <div class="pc-lock"><span>Hatch</span><button data-l="hatch">${lock('hatch')}</button></div><div class="pc-row" id="pcHt">${PC_HATCH.map(r=>`<button data-v="${r}" class="${b.hatch===r?'on':''}">${r}</button>`).join('')}</div>
   <div class="pc-lock"><span>Shape</span><button data-l="shape">${lock('shape')}</button></div><div class="pc-row" id="pcSh">${PC_SHAPE.map(r=>`<button data-v="${r}" class="${b.shape===r?'on':''}">${r}</button>`).join('')}</div>
   <div class="pc-lock"><span>Props</span><button data-l="props">${lock('props')}</button></div><div class="pc-row" id="pcPr">${PC_PROPS.map(r=>`<button data-v="${r}" class="${b.props.includes(r)?'on':''}">${r}</button>`).join('')}</div>
   <div class="pc-row"><button id="pcFace">Rotate 90°</button><button id="pcShuf">Shuffle Style</button><button id="pcPool" class="${b.pool?'on':''}">Allow in Auto-Build Pool</button></div>
   </div>`;
  const apply=()=>{PC.save(S);openCustom()};
  Draw.querySelector('#pcNm').onchange=e=>{b.name=e.target.value.slice(0,18);apply()};
  Draw.querySelector('#pcSg').onchange=e=>{b.sign=e.target.value.slice(0,16);apply()};
  Draw.querySelector('#pcFl').oninput=e=>{b.floors=+e.target.value;PC.save(S)};
  Draw.onclick=e=>{const L=e.target.closest('[data-l]');if(L){b.lock[L.dataset.l]=b.lock[L.dataset.l]?0:1;apply();return}
   const rf=e.target.closest('#pcRf [data-v]');if(rf){b.roof=rf.dataset.v;apply();return}
   const fc=e.target.closest('#pcFc [data-v]');if(fc){b.fac=fc.dataset.v;apply();return}
   const ht=e.target.closest('#pcHt [data-v]');if(ht){b.hatch=ht.dataset.v;apply();return}
   const sh=e.target.closest('#pcSh [data-v]');if(sh){b.shape=sh.dataset.v;apply();return}
   const pr=e.target.closest('#pcPr [data-v]');if(pr){const v=pr.dataset.v;b.props=b.props.includes(v)?b.props.filter(x=>x!==v):b.props.concat([v]).slice(0,6);apply();return}
   if(e.target.id==='pcFace'){b.face=(b.face+1)&3;b.rot=(b.rot+1)&3;apply();return}
   if(e.target.id==='pcShuf'){if(!b.lock.roof)b.roof=PC_ROOFS[(Math.random()*PC_ROOFS.length)|0];if(!b.lock.fac)b.fac=PC_FAC[(Math.random()*PC_FAC.length)|0];
    if(!b.lock.hatch)b.hatch=PC_HATCH[(Math.random()*PC_HATCH.length)|0];if(!b.lock.shape)b.shape=PC_SHAPE[(Math.random()*PC_SHAPE.length)|0];
    if(!b.lock.floors)b.floors=1+((Math.random()*10)|0);if(!b.lock.props)b.props=PC_PROPS.filter(()=>Math.random()<.35);apply();return}
   if(e.target.id==='pcPool'){b.pool=b.pool?0:1;if(b.pool)S.pool.push({roof:b.roof,fac:b.fac,hatch:b.hatch,shape:b.shape,props:b.props.slice()});apply()}}}
 function barOn(t){W.querySelectorAll('.pc-bar button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))}
 function setGhost(x,y){const d=PC_BLD[buildId];ghost=PC.mkBld(S,buildId,x,y,placeRot);ghost.build=0;Ghost.hidden=false;inkToast(PC.canPlace(S,ghost)?'Confirm to place':'Blocked')}
 function confirmPlace(){if(!ghost)return;if(!PC.canPlace(S,ghost)){buzz('bad');return}pushU();ghost.build=3.2+Math.random()*1.6;if(!PC.place(S,ghost)){buzz('bad');histU.pop();return}ghost=null;Ghost.hidden=true;buzz('ok');PC.save(S);inkToast('Construction started')}
 function roadLine(a,b){const pts=[],x0=a[0],y0=a[1],x1=b[0],y1=b[1];if(Math.abs(x1-x0)>Math.abs(y1-y0)){const sx=x1>=x0?1:-1;for(let x=x0;x!==x1+sx;x+=sx)pts.push([x,y0]);const sy=y1>=y0?1:-1;for(let y=y0+sy;y!==y1+sy;y+=sy)pts.push([x1,y])}
  else{const sy=y1>=y0?1:-1;for(let y=y0;y!==y1+sy;y+=sy)pts.push([x0,y]);const sx=x1>=x0?1:-1;for(let x=x0+sx;x!==x1+sx;x+=sx)pts.push([x,y1])}return pts}
 function doUndo(){if(!histU.length)return;histR.push(PC.snap(S));PC.restore(S,histU.pop());PC.save(S);hud()}
 function doRedo(){if(!histR.length)return;histU.push(PC.snap(S));PC.restore(S,histR.pop());PC.save(S);hud()}
 function rotateCam(dir){camTo=(camTo+(dir||1)+4)%4;camT=0;S.cam=camTo;buzz('tap')}
 function toggleNight(){S.night=S.night?0:1;R.classList.toggle('pcn',!!S.night);$('#pcNight').classList.toggle('on',!!S.night);PC.save(S)}
 function openStats(){Stat.classList.toggle('on');if(!Stat.classList.contains('on'))return;
  Stat.innerHTML=`<h3>City stats</h3><p>Happiness ${S.happy} · homes ${S.homes||0} · shops ${S.shops||0} · jobs ${S.jobs||0}</p>
   <p>Towns ${(S.towns||[]).length} · stage ${S.stage||1} · Police ${Math.round(S.svcBar.police)} · Fire ${Math.round(S.svcBar.fire)} · Health ${Math.round(S.svcBar.health)} · Parks ${Math.round(S.svcBar.park)}</p>
   <p>Budget ${S.budget?'on':'sandbox'} · loan $${Math.round(S.loan)} · income ${S.budget?Math.round(PC.income(S))+'/tick':'∞'}</p>
   <p>${(S.ledger||[]).slice(-6).join(' · ')||'No ledger yet'}</p><canvas id="pcGraph" width="280" height="72"></canvas>
   <div class="pc-row"><button id="pcBud">${S.budget?'Sandbox mode':'Budget mode'}</button></div>
   <label>R tax ${S.taxR}<input id="pcTR" type="range" min="0" max="20" value="${S.taxR}"></label>
   <label>C tax ${S.taxC}<input id="pcTC" type="range" min="0" max="20" value="${S.taxC}"></label>
   <label>I tax ${S.taxI}<input id="pcTI" type="range" min="0" max="20" value="${S.taxI}"></label>
   <div class="pc-row"><button data-o="park" class="${S.ord.park?'on':''}">Park ordinance</button><button data-o="fest" class="${S.ord.fest?'on':''}">Festival</button><button data-o="night" class="${S.ord.night?'on':''}">Night market</button></div>
   <div class="pc-row"><button data-d="meteor">Meteor</button><button data-d="tornado">Tornado</button><button data-d="godzilla">Godzilla</button></div>`;
  const g=$('#pcGraph').getContext('2d'),H=S.popHist;g.strokeStyle=S.night?'#fff':'#111';g.beginPath();H.forEach((v,i)=>{const x=i/(Math.max(1,H.length-1))*280,y=68-v/Math.max(8,...H)*60;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();
  Stat.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='pcBud'){S.budget=S.budget?0:1;openStats();hud();return}
   if(b.dataset.o){S.ord[b.dataset.o]=S.ord[b.dataset.o]?0:1;openStats();return}
   if(b.dataset.d){pushU();const n=PC.disaster(S,b.dataset.d);inkToast(b.dataset.d+' hit '+n+' buildings');PC.save(S);openStats()}};
  ['pcTR','pcTC','pcTI'].forEach((id,i)=>{const el=$('#'+id);if(el)el.oninput=e=>{S[['taxR','taxC','taxI'][i]]=+e.target.value}})}
 function menu(){buzz('tap'); openMenu(act,`<button data-a="n"><span>${esc(S.name)}</span></button><button data-a="s"><span>Stats & budget</span></button><button data-a="d"><span>Day / Night</span></button><button data-a="u"><span>Redo</span></button><button data-a="r"><span>Reset / New City</span>↺</button>`,
  {n:closeMenu,s:()=>{closeMenu();openStats()},d:()=>{closeMenu();toggleNight()},
   u:()=>{closeMenu();doRedo()},
   r:()=>{closeMenu();showModal(`<h2>Reset / New City?</h2><p>The notebook prairie returns. One house, a dirt path, and room to grow.</p><button class="btn" data-m="y">Start a new city</button><button class="btn alt" data-m="n">Keep my city</button>`,
    {y:()=>{closeModal();S=PC.fresh();undo.length=redo.length=0;walkers=[];cars=[];ghost=null;R.classList.remove('pcn');PC.save(S);fitted=0;lookX=PC_HOME;lookY=PC_HOME;size();hud();inkToast('Prairie homestead settled')},n:closeModal})}})}

 W.querySelector('.pc-bar').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;
  if(t==='build'){openBuild();return}if(t==='custom'){openCustom();return}if(t==='rot'){rotateCam(1);return}
  if(t==='move'){tool='move';Draw.classList.remove('on');barOn('move');inkToast('Tap a building, then tap a new tile');return}
  if(t==='doze'){tool='doze';Draw.classList.remove('on');barOn('doze');inkToast('Tap to erase');return}
  if(t==='undo'){doUndo();return}};
 W.querySelector('.pc-spd').onclick=e=>{const b=e.target.closest('[data-sp]');if(!b)return;S.speed=+b.dataset.sp;W.querySelectorAll('[data-sp]').forEach(x=>x.classList.toggle('on',x===b))};
 $('#pcNight').onclick=toggleNight;$('#pcStats').onclick=openStats;
 $('#pcRotB').onclick=()=>{if(!ghost)return;placeRot=(placeRot+1)&3;ghost.rot=placeRot;inkToast('Rotated')};
 $('#pcOk').onclick=confirmPlace;$('#pcNo').onclick=()=>{ghost=null;Ghost.hidden=true};
 Ghost.addEventListener('pointerdown',e=>e.stopPropagation());

 function ptr(e){const r=F.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
 F.addEventListener('pointerdown',e=>{if(e.target.closest('.pc-draw,.pc-ghost,.pc-stats'))return;F.setPointerCapture(e.pointerId);pointers.set(e.pointerId,ptr(e));panVX=panVY=0;
  if(pointers.size===2){const a=[...pointers.values()];pinch={d:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),z:zoomTo};drag=null;return}
  const[x,y]=ptr(e),tile=tileAt(x,y);drag={x,y,cx:camX,cy:camY,tile,moved:0,road:tool==='road',t:performance.now()};
  if(tool==='road'&&PC.inb(tile[0],tile[1])){pushU();PC.setRoad(S,tile[0],tile[1],roadKind)}});
 F.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,ptr(e));
  if(pinch&&pointers.size===2){const a=[...pointers.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);zoomTo=pcC(pinch.z*(d/pinch.d),.18,2.6);return}
  if(!drag)return;const[x,y]=ptr(e);if(Math.hypot(x-drag.x,y-drag.y)>8)drag.moved=1;
  if(tool==='road'&&drag.road){const t=tileAt(x,y);if(PC.inb(t[0],t[1]))for(const p of roadLine(drag.tile,t))PC.setRoad(S,p[0],p[1],roadKind);return}
  if(drag.moved&&tool!=='road'){const nx=drag.cx+(x-drag.x),ny=drag.cy+(y-drag.y);panVX=nx-camX;panVY=ny-camY;camX=nx;camY=ny;
    const mid=invIso(w/2,h*.48);lookX=mid[0];lookY=mid[1];drag.t=performance.now()}});
 F.addEventListener('pointerup',e=>{pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;if(!drag)return;const tap=!drag.moved,tile=drag.tile;drag=null;if(!tap){if(tool==='road')PC.save(S);return}
  if(!PC.inb(tile[0],tile[1]))return;const T=S.tiles[tile[1]][tile[0]];
  if(tool==='build'){setGhost(tile[0],tile[1]);return}
  if(tool==='fill'){pushU();const typ=fill==='c'?'shop':'house';for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=tile[0]+i,y=tile[1]+j;if(PC.occupyFree(S,x,y)){const b=PC.mkBld(S,typ,x,y,0);b.build=3.4;S.blds.push(b)}}PC.reindex(S);PC.save(S);return}
  if(tool==='doze'){pushU();if(T.b){S.blds=S.blds.filter(b=>b.id!==T.b);if(S.budget)S.money=Math.max(0,S.money-6)}else T.r=null;PC.reindex(S);PC.stats(S);PC.save(S);return}
  if(tool==='move'){if(!moveId&&T.b){moveId=T.b;inkToast('Now tap a new tile');return}if(moveId){const b=S.blds.find(z=>z.id===moveId);if(b){pushU();const ox=b.x,oy=b.y;b.x=tile[0];b.y=tile[1];if(!PC.canPlace(S,b,b.id)){b.x=ox;b.y=oy;buzz('bad')}else{b.face=PC.faceRoad(S,b);PC.reindex(S);PC.save(S)}}moveId=0}return}
  if(tool==='custom'){sel=T.b||null;selRoad=T.r&&!T.b?tile:null;openCustom();return}
  sel=T.b||null});
 F.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);drag=null;pinch=null});
 F.addEventListener('wheel',e=>{e.preventDefault();zoomTo=pcC(zoomTo*(e.deltaY>0?.92:1.08),.18,2.6)},{passive:false});
 F.addEventListener('dragover',e=>e.preventDefault());
 onKey=e=>{if(e.key==='q'||e.key==='Q')rotateCam(-1);if(e.key==='e'||e.key==='E')rotateCam(1);if(e.key==='z'&&(e.metaKey||e.ctrlKey))doUndo();if(e.key==='y'&&(e.metaKey||e.ctrlKey))doRedo();if(e.key==='n'||e.key==='N')toggleNight();if(e.key==='r'||e.key==='R'){if(ghost){placeRot=(placeRot+1)&3;ghost.rot=placeRot}}};

 function frame(t){if(over)return;raf=requestAnimationFrame(frame);if(document.hidden){last=0;return}const dt=last?Math.min(.05,(t-last)/1000):0;last=t;
  fpsN++;fpsT+=dt;if(fpsT>=.5){fps=fpsN/fpsT;fpsN=0;fpsT=0}
  zoom+=(zoomTo-zoom)*Math.min(1,dt*10);
  if(!drag&&!pinch){if(panVX||panVY){camX+=panVX;camY+=panVY;const mid=invIso(w/2,h*.48);lookX=mid[0];lookY=mid[1];panVX*=Math.pow(.08,dt);panVY*=Math.pow(.08,dt);if(Math.abs(panVX)<.02)panVX=0;if(Math.abs(panVY)<.02)panVY=0}syncCam()}
  else if(!drag)syncCam();
  if(camT<1){camT=Math.min(1,camT+dt/.25);const from=(camTo+3)%4;let a=from,b=camTo;if(camTo===0&&from===3){a=3;b=4}camA=a+(b-a)*(camT<.5?2*camT*camT:1-Math.pow(-2*camT+2,2)/2);if(camT>=1)camA=camTo;syncCam()}
  if(S.speed){PC.grow(S,dt*S.speed);if(S.note){inkToast(S.note,2600);S.note=''}}
  lifeT+=dt;if(lifeT>.8){lifeT=0;spawnLife()}
  stepLife(dt*(S.speed||0));
  if(toastT>0){toastT-=dt;if(toastT<=0)ToastEl.classList.remove('on')}
  draw();if((hud._t=(hud._t||0)+dt)>.12){hud._t=0;hud()}if((saveT+=dt)>3){saveT=0;PC.save(S)}}
 const vis=()=>{if(document.hidden){PC.save(S);last=0}else{last=0;const a=PC.away(S);if(a){inkToast(a.note,2400);hud();PC.save(S)}}},rs=()=>{fitted=fitted;size()};
 document.addEventListener('visibilitychange',vis);addEventListener('pagehide',()=>PC.save(S));addEventListener('resize',rs);
 cleanup=()=>{over=true;cancelAnimationFrame(raf);PC.save(S);document.removeEventListener('visibilitychange',vis);removeEventListener('pagehide',()=>PC.save(S));removeEventListener('resize',rs);closeMenu();onKey=null;R.classList.remove('clon','pcw','pcn');delete window.__pocket};
 const away=PC.away(S);size();PC.stats(S);spawnLife();hud();inkToast(away?away.note:'Prairie homestead settled',2600);raf=requestAnimationFrame(frame);
 window.__pocket={get S(){return S},PC,place:(type,x,y,rot)=>{const b=PC.mkBld(S,type||'house',x??4,y??4,rot||0);b.build=0;PC.place(S,b);PC.save(S);return b},
  road:(x,y,k)=>PC.setRoad(S,x??5,y??5,k||'street'),rotate:d=>rotateCam(d||1),night:()=>toggleNight(),
  custom:id=>{sel=id|| (S.blds[0]&&S.blds[0].id);tool='custom';openCustom()},
  move:(id,x,y)=>{const b=S.blds.find(z=>z.id===id)||S.blds[0];if(!b)return false;pushU();b.x=x;b.y=y;PC.reindex(S);return true},
  doze:id=>{pushU();S.blds=S.blds.filter(b=>b.id!==id);PC.reindex(S);PC.stats(S)},
  undo:doUndo,redo:doRedo,grow:n=>{const steps=Math.max(1,n||12);for(let i=0;i<steps;i++)PC.grow(S,1.2);hud();spawnLife();return{pop:S.pop,blds:S.blds.length,towns:S.towns.length,stage:S.stage,roads:S.roads}},
  ff:sec=>{const t=Math.max(1,sec||60);for(let i=0;i<t;i++)PC.grow(S,1);hud();spawnLife();return{pop:S.pop,blds:S.blds.length,towns:S.towns.length,stage:S.stage,roads:S.roads,tick:S.tick}},
  ghost:(x,y)=>{tool='build';setGhost(x??6,y??6)},confirm:confirmPlace,setTool:t=>{tool=t},pause:()=>{S.speed=0},
  zoom:z=>{zoomTo=pcC(z||1,.18,2.6);zoom=zoomTo;syncCam()},
  free:(bw,bh)=>{for(let y=0;y<=PC_N-(bh||1);y++)for(let x=0;x<=PC_N-(bw||1);x++){if(PC.canPlace(S,{x,y,w:bw||1,h:bh||1,rot:0}))return[x,y]}return[1,1]},
  cam:()=>({camA,camTo,zoom,camX,camY,zoomTo,lookX,lookY}),
  walkers:()=>walkers.map(p=>({x:p.x,y:p.y,tx:p.tx,ty:p.ty,blocked:PC.blockedFoot(S,p.x,p.y)})),
  debug:()=>({pop:S.pop,blds:S.blds.length,roads:S.roads,night:S.night,cam:camA,tool,happy:S.happy,money:S.money,grid:PC_N,towns:S.towns.length,stage:S.stage,walkers:walkers.length,fps,zoom})}}
