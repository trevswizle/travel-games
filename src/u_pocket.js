/* ==================================================================================
   POCKET CITY, part 1: the rules
   A town that builds itself. Every town has a street plan of its own; streets get laid a tile at a
   time, lots fill in along them, the middle grows taller, and later on settlers walk out across the
   prairie to start a new town. Nothing in here draws anything.
   ================================================================================== */
const PC_N=256,PC_HOME=128,PC_FH=.34,PC_MAX=2600,PC_OLDN=56,PC_LAND=['','water','forest','hills'];
const pcC=(v,a,b)=>Math.max(a,Math.min(b,v));
function pcRng(s){s=(s|0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pcHash=(a,b)=>{let h=Math.imul((a|0)+101,374761393)+Math.imul((b|0)+7,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const pcPick=(a,r)=>a[(r()*a.length)|0];
/* roads by number, so the whole map saves as one short string. hw: half the width of the roadway, walk: where people walk */
const PC_RD=['','dirt','street','avenue','highway','path'];
const PC_ROADS={dirt:{id:'dirt',c:1,n:'Dirt road',cost:4,hw:.2,walk:.12},street:{id:'street',c:2,n:'City street',cost:12,hw:.27,walk:.385},avenue:{id:'avenue',c:3,n:'Avenue',cost:22,hw:.32,walk:.415},highway:{id:'highway',c:4,n:'Highway',cost:36,hw:.41,walk:.455},path:{id:'path',c:5,n:'Footpath',cost:8,hw:.34,walk:.15}};
const PC_WALK=[0,.12,.385,.415,.455,.15],PC_HW=[0,.2,.27,.32,.41,.34];
const PC_UP={lamp:1,tree:2,bike:4,bench:8},PC_MINE=16;/* 16: the player drew this road, so the town leaves its kind alone */
/* k: r homes, c shops, i work, l civic, p green, s services, f farmland. fl: floors, [least, most the town will build] */
const PC_BLD={
 house:{n:'House',k:'r',w:1,h:1,fl:[1,3],cost:40,pop:3,jobs:0,df:{roof:['gable','gable','gable','mansard'],fac:['grid','shutters','arch','bay'],hatch:['white','white','brick','stipple'],shape:['box','box','L','step']}},
 duplex:{n:'Row houses',k:'r',w:1,h:2,fl:[2,4],cost:70,pop:7,jobs:0,df:{roof:['gable','mansard','flat','gable'],fac:['bay','shutters','arch','grid'],hatch:['brick','white','brick'],shape:['box']}},
 apt:{n:'Apartments',k:'r',w:2,h:2,fl:[3,10],cost:140,pop:20,jobs:0,df:{roof:['flat','ac','garden','mansard'],fac:['balcony','grid','bay','balcony'],hatch:['white','brick','white','cross'],shape:['box','L','court','step']}},
 shop:{n:'Shop',k:'c',w:1,h:1,fl:[1,4],cost:50,pop:0,jobs:3,df:{roof:['flat','flat','gable','ac'],fac:['grid','arch','shutters','bay'],hatch:['white','brick','white'],shape:['box']}},
 cafe:{n:'Cafe',k:'c',w:1,h:1,fl:[1,3],cost:55,pop:0,jobs:3,df:{roof:['gable','flat','garden','mansard'],fac:['arch','shutters','grid'],hatch:['white','stipple','white'],shape:['box']}},
 market:{n:'Market hall',k:'c',w:2,h:2,fl:[1,3],cost:120,pop:0,jobs:10,df:{roof:['gable','dome','gable'],fac:['arch','grid'],hatch:['white','brick'],shape:['box']}},
 office:{n:'Offices',k:'c',w:2,h:2,fl:[4,18],cost:180,pop:0,jobs:20,df:{roof:['ac','flat','spire','tower'],fac:['glass','grid','glass','arch'],hatch:['glass','white','ink','white'],shape:['step','box','bevel','step']}},
 works:{n:'Workshop',k:'i',w:2,h:2,fl:[1,3],cost:110,pop:0,jobs:12,df:{roof:['saw','saw','gable'],fac:['grid','grid','arch'],hatch:['brick','white','brick'],shape:['box']}},
 farm:{n:'Farm field',k:'f',w:2,h:2,fl:[0,0],cost:30,pop:0,jobs:2,df:{}},
 barn:{n:'Barn',k:'f',w:1,h:2,fl:[2,2],cost:60,pop:0,jobs:3,df:{roof:['gable'],fac:['grid'],hatch:['white','brick'],shape:['box']}},
 hall:{n:'City hall',k:'l',w:2,h:2,fl:[2,4],cost:200,pop:0,jobs:8,df:{roof:['dome','tower','spire'],fac:['arch','grid'],hatch:['white'],shape:['box']}},
 school:{n:'School',k:'l',w:2,h:2,fl:[2,3],cost:150,pop:0,jobs:8,df:{roof:['tower','gable'],fac:['grid','arch'],hatch:['brick','white'],shape:['L','box']}},
 tower:{n:'Water tower',k:'l',w:1,h:1,fl:[0,0],cost:50,pop:0,jobs:0,df:{}},
 park:{n:'Park',k:'p',w:2,h:2,fl:[0,0],cost:60,pop:0,jobs:1,svc:'park',rad:7,df:{}},
 plaza:{n:'Plaza',k:'p',w:2,h:2,fl:[0,0],cost:70,pop:0,jobs:1,svc:'park',rad:6,df:{}},
 pond:{n:'Pond',k:'p',w:2,h:2,fl:[0,0],cost:50,pop:0,jobs:0,svc:'park',rad:6,df:{}},
 fountain:{n:'Fountain',k:'p',w:1,h:1,fl:[0,0],cost:30,pop:0,jobs:0,svc:'park',rad:4,df:{}},
 grove:{n:'Trees',k:'p',w:1,h:1,fl:[0,0],cost:10,pop:0,jobs:0,df:{}},
 police:{n:'Police',k:'s',w:2,h:2,fl:[2,4],cost:160,pop:0,jobs:8,svc:'police',rad:10,df:{roof:['flat','ac'],fac:['grid'],hatch:['white','brick'],shape:['box']}},
 fire:{n:'Fire house',k:'s',w:2,h:2,fl:[2,3],cost:160,pop:0,jobs:8,svc:'fire',rad:10,df:{roof:['flat','gable'],fac:['arch','grid'],hatch:['brick'],shape:['box']}},
 clinic:{n:'Clinic',k:'s',w:1,h:2,fl:[2,3],cost:120,pop:0,jobs:6,svc:'health',rad:9,df:{roof:['flat','ac'],fac:['grid'],hatch:['white'],shape:['box']}},
 hospital:{n:'Hospital',k:'s',w:2,h:3,fl:[4,8],cost:240,pop:0,jobs:18,svc:'health',rad:14,df:{roof:['ac','flat'],fac:['grid','glass'],hatch:['white'],shape:['step','L']}},
 totem:{n:'Totem',k:'l',w:1,h:1,fl:[0,0],cost:30,pop:0,jobs:0,df:{}},
 well:{n:'Well',k:'l',w:1,h:1,fl:[0,0],cost:30,pop:0,jobs:0,df:{}},
 arena:{n:'Stadium',k:'l',w:3,h:2,fl:[0,0],cost:300,pop:0,jobs:12,df:{}},
 /* the five great works, one for each age */
 stones:{great:1,n:'Standing stones',k:'l',w:3,h:3,fl:[0,0],cost:300,pop:0,jobs:2,df:{}},
 mill:{great:1,n:'Great windmill',k:'l',w:2,h:2,fl:[0,0],cost:300,pop:0,jobs:4,df:{}},
 cath:{great:1,n:'Cathedral',k:'l',w:3,h:3,fl:[0,0],cost:400,pop:0,jobs:8,df:{}},
 wheel:{great:1,n:'Ferris wheel',k:'l',w:3,h:3,fl:[0,0],cost:400,pop:0,jobs:6,df:{}},
 rocket:{great:1,n:'Rocket',k:'l',w:3,h:3,fl:[0,0],cost:500,pop:0,jobs:16,df:{}}
};
for(const k in PC_BLD){PC_BLD[k].id=k;PC_BLD[k].floors=PC_BLD[k].fl[0]}
const PC_ROOFS=['flat','gable','mansard','dome','spire','tower','garden','ac','saw'],PC_FAC=['grid','arch','shutters','bay','balcony','glass'],PC_HATCH=['white','brick','cross','stipple','ink','glass'],PC_SHAPE=['box','step','L','court','bevel'],PC_PROPS=['tree','bush','fence','lamp','bench','car','fountain'];
const PC_NAMES={
 roof:{flat:'Flat',gable:'Pitched',mansard:'Attic',dome:'Dome',spire:'Spire',tower:'Clock tower',garden:'Garden',ac:'Water tank',saw:'Sawtooth'},
 fac:{grid:'Plain',arch:'Arched',shutters:'Shutters',bay:'Bay',balcony:'Balcony',glass:'Glass'},
 hatch:{white:'Clean',brick:'Brick',cross:'Crosshatch',stipple:'Dotted',ink:'Solid ink',glass:'Glint'},
 shape:{box:'Block',step:'Stepped',L:'Corner',court:'Courtyard',bevel:'Cut corners'},
 props:{tree:'Tree',bush:'Bushes',fence:'Fence',lamp:'Lamp',bench:'Bench',car:'Parked car',fountain:'Fountain'}};
const PC_SIGNS={shop:['BOOKS','TOYS','DELI','HATS','SHOES','RECORDS','FLOWERS','BIKES','CLOCKS','PAINTS','SEEDS','TAILOR','CANDY','LAMPS'],cafe:['CAFE','TEA','DINER','NOODLES','PIZZA','BAKERY','SOUP','WAFFLES'],market:['MARKET'],works:['MILL','CO-OP','PRINTER','GLASS CO','IRON CO'],hall:['CITY HALL'],school:['SCHOOL'],police:['POLICE'],fire:['FIRE'],clinic:['CLINIC'],hospital:['HOSPITAL']};
const PC_TOWNS=[['Maple','Cedar','Dry','Little','Far','Willow','Stone','Fox','Bell','Clover','Long','Copper','Otter','Quill','Paper','Ink'],['Hollow','Creek','Ridge','Bend','Fork','Prairie','Flats','Grove','Crossing','Meadow','Springs','Landing']];
const PC_DIR=[[1,0],[0,1],[-1,0],[0,-1]];/* the four ways to face */
const PC_SYL=[['Av','Bel','Cor','Dun','El','Fen','Gal','Hal','Ish','Kor','Lor','Mar','Nor','Os','Pel','Quen','Ros','Sel','Tor','Ul','Val','Wes','Yar','Zan','Bran','Cal','Dor','Ev','Kal','Mir'],['a','e','i','o','an','ar','el','en','or','is','un','ath','ir'],['ia','or','and','mark','heim','ar','os','ica','ell','ovia','esh','ana','ok','ura']];
const pcLand=r=>{let n=pcPick(PC_SYL[0],r)+(r()<.55?pcPick(PC_SYL[1],r):'')+pcPick(PC_SYL[2],r);return n[0].toUpperCase()+n.slice(1).toLowerCase()};
/* ---------- the ages a town grows through ----------
   n: the age's name, pop/yrs: what the main town needs to move on, fl: tallest building, road: best road it lays,
   ok: what it can build, st: how buildings of that age tend to look */
const PC_AGES=[
 {n:'Tribal',w:'a tribe',pop:18,yrs:3,fl:1,road:1,ok:['house','farm','hall','grove','pond'],st:{}},
 {n:'Village',w:'a village',pop:55,yrs:4,fl:1,road:1,ok:['house','farm','hall','grove','pond','park','barn','market','shop','cafe','works'],st:{roof:['gable'],hatch:['stipple','stipple','white'],fac:['grid','shutters'],shape:['box']}},
 {n:'Kingdom',w:'a kingdom',pop:150,yrs:5,fl:3,road:2,ok:['house','farm','hall','grove','pond','park','barn','market','shop','cafe','works','duplex','school','clinic','plaza','fountain'],st:{roof:['gable','gable','mansard','spire'],hatch:['cross','cross','white','stipple'],fac:['shutters','arch','grid'],shape:['box','L']}},
 {n:'Industrial',w:'an industrial town',pop:360,yrs:5,fl:6,road:3,ok:['house','farm','hall','grove','pond','park','barn','market','shop','cafe','works','duplex','school','clinic','plaza','fountain','apt','police','fire','hospital','tower'],st:{roof:['flat','gable','saw','mansard'],hatch:['brick','brick','white','cross'],fac:['grid','arch','bay','shutters'],shape:['box','L','step']}},
 {n:'Modern',w:'a modern city',pop:1e9,yrs:0,fl:18,road:4,ok:null,st:null}];
const pcAge=(S,T)=>{if(!T){let a=-1;for(const t of S.towns)a=Math.max(a,t.age==null?4:t.age);return a<0?4:a}return T.age!=null?T.age:4},pcCap=(S,c)=>S.towns.find(t=>t.c===c&&!t.sat)||S.towns.find(t=>t.c===c),pcOk=(a,t)=>!PC_AGES[a].ok||PC_AGES[a].ok.includes(t);

const PCDB={ok:typeof indexedDB!=='undefined',db:null,open(){if(this.db)return Promise.resolve(this.db);return new Promise((res,rej)=>{const r=indexedDB.open('pocket-city',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>{this.db=r.result;res(r.result)};r.onerror=()=>rej(r.error)})},
 get(k){return this.open().then(db=>new Promise((res,rej)=>{const q=db.transaction('s').objectStore('s').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}))},
 put(k,v){return this.open().then(db=>new Promise((res,rej)=>{const t=db.transaction('s','readwrite');t.objectStore('s').put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)}))}};
const PC={
 I:(x,y)=>y*PC_N+x,inb:(x,y)=>x>=0&&y>=0&&x<PC_N&&y<PC_N,
 blank(){const n=PC_N*PC_N;return{v:3,name:'Pocket City',money:12000,budget:0,taxR:9,taxC:9,taxI:9,ord:{park:1,night:0,fest:0},night:0,speed:1,cam:0,theme:'ink',auto:1,
  seen:Date.now(),tick:0,R:new Uint8Array(n),U:new Uint8Array(n),F:new Uint8Array(n),B:new Uint16Array(n),blds:[],by:new Map(),next:1,towns:[],nextTown:1,pool:[],loan:0,ledger:[],hist:[],histT:0,
  ms:{},folk:[],fk:new Map(),nf:1,cenT:0,vac:0,openJ:0,idle:0,q:[],exp:null,autoT:8,autoNeed:12,expT:0,pop:0,jobs:0,happy:60,rv:1,ev:[],cov:{police:0,fire:0,health:0,park:0},cs:[],own:new Uint8Array(n),T:new Uint8Array(n)}},
 dry(S,x,y,r){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=x+i,Y=y+j;if(!PC.inb(X,Y)||S.T[Y*PC_N+X]&1)return false}return true},
 /* the land itself: hills where the ground is high, lakes where it's low, rivers running down from the hills, and forests where it's damp */
 terrain(S){const N=PC_N,sd=(Math.random()*1e6)|0,nz=(x,y,f,k)=>{const X=x/f,Y=y/f,x0=Math.floor(X),y0=Math.floor(Y),u=X-x0,v=Y-y0,s=t=>t*t*(3-2*t),h=(a,b)=>pcHash(a*7919+b*104729+k*31,sd);return h(x0,y0)*(1-s(u))*(1-s(v))+h(x0+1,y0)*s(u)*(1-s(v))+h(x0,y0+1)*(1-s(u))*s(v)+h(x0+1,y0+1)*s(u)*s(v)},
   fb=(x,y,k)=>nz(x,y,48,k)*.55+nz(x,y,22,k+1)*.3+nz(x,y,9,k+2)*.15,E=new Float32Array(N*N),T=S.T;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,e=fb(x,y,1),m=fb(x,y,5);E[i]=e;T[i]=e>.71?3:e<.27?1:m>.6?2:0}
  for(let r=0;r<5;r++){let i=-1;for(let k=0;k<200;k++){const j=Math.random()*N*N|0;if(E[j]>.62&&T[j]!==1){i=j;break}}if(i<0)continue;let last=-1;for(let n=0;n<700;n++){const x=i%N,y=i/N|0;if(x<1||y<1||x>N-2||y>N-2)break;T[i]=1;if(n%3===0&&x+1<N)T[i+1]=1;let best=-1,bv=1e9;for(const o of[1,-1,N,-N]){const j=i+o;if(j===last)continue;const v=E[j]+Math.random()*.05;if(v<bv){bv=v;best=j}}if(best<0)break;if(T[best]===1&&n>20&&E[best]<.3)break;E[i]+=.02;last=i;i=best}}},
 fresh(old,game){const S=PC.blank();S.world=old?(old.world||1)+1:1;S.past=old?(old.past||[]).concat([{w:old.world||1,n:old.towns[0]?old.towns[0].name:'',a:Math.max(...old.towns.map(t=>pcAge(old,t)),0),p:Math.max(old.peak||0,old.pop||0),y:Math.floor((old.tick||0)/180)+1}]).slice(-12):[];PC.terrain(S);const n=12,spots=[];for(let k=0;k<3000&&spots.length<n;k++){const x=16+(Math.random()*(PC_N-32)|0),y=16+(Math.random()*(PC_N-32)|0);if(PC.dry(S,x,y,6)&&spots.every(p=>Math.hypot(p[0]-x,p[1]-y)>=58-k/60))spots.push([x,y])}
  /* the player's tribe gets the best ground: open land, not too near the edge */if(game){const q=p=>{let n=0;for(let j=-18;j<=18;j++)for(let i=-18;i<=18;i++)if(PC.inb(p[0]+i,p[1]+j)){const t=S.T[PC.I(p[0]+i,p[1]+j)];n+=t===1||t===3?-1.5:t===2?.6:1}return n-Math.hypot(p[0]-PC_HOME,p[1]-PC_HOME)*2.5};spots.sort((a,b)=>q(b)-q(a))}
  const used=[];for(const[x,y]of spots){const r=Math.random;let nm='';for(let i=0;i<20&&(!nm||used.includes(nm));i++)nm=pcLand(r);used.push(nm);const c={id:S.cs.length+1,name:nm,pace:+(.75+Math.random()*.6).toFixed(2)};S.cs.push(c);const T=PC.homestead(S,x,y,0,'',0,c.id);/* in the game the others have a head start, some more than others */const n=game&&c.id>1?Math.round(3*Math.pow(1.4,c.id-2)):2;if(n>22)T.age=n>60?2:1;for(const b of S.blds)if(b.tn===T.id)b.era=T.age;for(let i=0;i<n;i++){if(i<3)PC.put(S,T,'house');else{PC.growTown(S,T);if(i%3===0)PC.growRoad(S,T);for(const q of S.q)for(const j of q.t)if(!S.B[j])PC.setR(S,j%PC_N,j/PC_N|0,1);S.q=[]}}for(const b of S.blds){b.build=0;b.wait=0;b.p0=0}}
  S.ev=[];PC.census(S,0,1);PC.claims(S);PC.stats(S);return S},
 /* a new town: one house on a bit of dirt road */
homestead(S,x,y,sat,fam,age,cid){const seed=(Math.random()*1e9)|0,r=pcRng(seed),used=S.towns.map(t=>t.name);let name='';for(let i=0;i<30&&(!name||used.includes(name));i++)name=(fam&&i<6?fam:pcPick(PC_TOWNS[0],r))+' '+pcPick(PC_TOWNS[1],r);
  const T={id:S.nextTown++,x,y,sat:sat?1:0,born:S.tick,seed,name,age:age==null?pcAge(S):age,at:S.tick,c:cid||0};S.towns.push(T);
  for(let i=-2;i<=2;i++)if(PC.inb(x+i,y)&&!S.B[PC.I(x+i,y)])PC.setR(S,x+i,y,1);
  const b=PC.make(S,'house',x,y-1,T.age<4?{face:1,era:T.age}:{face:1,roof:'gable',fac:'shutters',hatch:'white',shape:'box',props:['tree','fence']});b.build=0;if(PC.can(S,b))PC.add(S,b);
  if(!sat){const g=PC.make(S,'farm',x-2,y+1,{face:3});g.build=0;if(PC.can(S,g))PC.add(S,g)}return T},

 /* ---------- the map ---------- */
 setR(S,x,y,c){const i=PC.I(x,y);if(S.B[i])return false;if(S.R[i]===c)return false;S.R[i]=c;S.F[i]=1;if(!c)S.U[i]=0;S.rv++;S.ev.push({k:'tile',i});return true},
 foot(b){const w=b.rot&1?b.h:b.w,h=b.rot&1?b.w:b.h;return[b.x,b.y,w,h]},
 can(S,b,ig){const[x0,y0,w,h]=PC.foot(b);for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){if(!PC.inb(x,y))return false;const i=PC.I(x,y);if(S.R[i]||S.B[i]&&S.B[i]!==ig||S.T[i]&1)return false}return true},
 mark(S,b,id){const[x0,y0,w,h]=PC.foot(b);for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)if(PC.inb(x,y)){const i=PC.I(x,y);S.B[i]=id;S.F[i]=1;S.ev.push({k:'tile',i})}S.rv++;if(S.g)PG.touch(S,b)},
 add(S,b){S.blds.push(b);S.by.set(b.id,b);PC.mark(S,b,b.id);const t=PC.townAt(S,b.x,b.y);b.tn=t?t.id:0;return b},
 del(S,b){S.blds=S.blds.filter(z=>z!==b);S.by.delete(b.id);PC.mark(S,b,0)},
 townAt(S,x,y){let m=null,d=1e9;for(const t of S.towns){const q=Math.hypot(t.x-x,t.y-y);if(q<d){d=q;m=t}}return m},
 /* the road tiles along one side of a building */
 side(b,f){const[x,y,w,h]=PC.foot(b),o=[];if(f===0)for(let j=0;j<h;j++)o.push([x+w,y+j]);if(f===2)for(let j=0;j<h;j++)o.push([x-1,y+j]);if(f===1)for(let i=0;i<w;i++)o.push([x+i,y+h]);if(f===3)for(let i=0;i<w;i++)o.push([x+i,y-1]);return o},
 sideRoads(S,b,f){let n=0;for(const[x,y]of PC.side(b,f))if(PC.inb(x,y)&&S.R[PC.I(x,y)])n++;return n},
 faceRoad(S,b){let bf=-1,bn=0;for(const f of[1,0,3,2]){const n=PC.sideRoads(S,b,f);if(n>bn){bn=n;bf=f}}return bf<0?b.face:bf},
 door(S,b){for(const f of[b.face,1,0,3,2]){const s=PC.side(b,f);const m=s.length>>1,o=[s[m],s[m-1],...s];for(const t of o)if(t&&PC.inb(t[0],t[1])&&S.R[PC.I(t[0],t[1])])return{f,x:t[0],y:t[1]}}return null},

 /* ---------- buildings ---------- */
 make(S,t,x,y,st){st=st||{};const d=PC_BLD[t],seed=(Math.random()*1e9)|0,r=pcRng(seed),era=st.era!=null?st.era:pcAge(S,PC.townAt(S,x,y)),es=PC_AGES[era].st,df=es&&d.fl[1]?{...d.df,...es}:d.df,fam=S.pool.filter(p=>p.k===d.k),pl=fam.length&&!st.plain&&era>=4&&r()<.45?pcPick(fam,r):null,g=(k,l)=>st[k]||pl&&pl[k]||(df[k]?pcPick(df[k],r):l[0]);
  const pr=st.props||pl&&pl.props||(era<3?(d.k==='r'?['tree','bush','fence'].filter(()=>r()<.35):era===2&&d.k==='c'?['tree','bench'].filter(()=>r()<.3):[]):d.k==='r'&&d.w*d.h===1?['tree','bush','fence','car'].filter(()=>r()<.4):d.k==='r'?['tree','bush','bench'].filter(()=>r()<.5):d.k==='c'||d.k==='s'?['tree','lamp','bench'].filter(()=>r()<.35):[]);
  return PC.clean({id:S.next++,t,x,y,rot:st.rot||0,face:st.face==null?1:st.face,floors:Math.min(st.floors||d.fl[0]+(d.k==='r'&&d.fl[1]>1&&r()<.4?1:0),Math.max(d.fl[0],PC_AGES[era].fl)),era,roof:g('roof',PC_ROOFS),fac:g('fac',PC_FAC),hatch:g('hatch',PC_HATCH),shape:g('shape',PC_SHAPE),props:pr.slice(),name:st.name||'',sign:st.sign||'',dens:0,build:0,bt:0,p0:0,lock:{},pool:0,own:st.own?1:0,seed})},
 clean(b){const d=b&&PC_BLD[b.t];if(!d)return null;const has=(l,v,z)=>l.includes(v)?v:z;
  return{id:b.id|0,t:b.t,x:b.x|0,y:b.y|0,w:d.w,h:d.h,rot:b.rot&1,face:b.face&3,floors:d.fl[1]?pcC(b.floors|0||1,1,18):0,roof:has(PC_ROOFS,b.roof,'flat'),fac:has(PC_FAC,b.fac,'grid'),hatch:has(PC_HATCH,b.hatch,'white'),shape:has(PC_SHAPE,b.shape,'box'),
   props:Array.isArray(b.props)?b.props.filter(p=>PC_PROPS.includes(p)).slice(0,7):[],name:String(b.name||'').slice(0,18),sign:String(b.sign||'').slice(0,14),dens:pcC(b.dens|0,0,2),build:Math.max(0,+b.build||0),bt:+b.bt||4,p0:+b.p0||0,lock:b.lock&&typeof b.lock==='object'?{...b.lock}:{},pool:b.pool?1:0,own:b.own?1:0,...(b.st?{st:pcC(b.st|0,0,5)}:{}),...(b.gold?{gold:1}:{}),...(b.wonder?{wonder:1}:{}),...(b.off?{off:1}:{}),seed:(b.seed|0)||((b.id||1)*7919),tn:b.tn|0,era:b.era==null?4:pcC(b.era|0,0,4)}},
 /* scaffolding goes up and the building gets drawn from the ground */
 start(b,from){b.bt=3.4+Math.random()*1.4+(b.floors>6?1.4:0);b.build=b.bt;b.p0=from||0;b.wait=5;return b},
 mix:b=>{const d=PC_BLD[b.t],f=d.fl[0]||1;return{pop:Math.round(d.pop*(b.floors||1)/f),jobs:Math.round(d.jobs*(1+((b.floors||1)/f-1)*.7))}},

 /* ---------- street plans ---------- */
 plan(T){if(T._p)return T._p;const r=pcRng(T.seed),lim=T.sat?8:15,flip=r()<.5,line=(c,g)=>{const o=[c];for(const s of[1,-1]){let v=c;for(;;){v+=s*pcPick(g,r);if(Math.abs(v-c)>lim||v<3||v>PC_N-4)break;o.push(v)}}return o.sort((a,b)=>a-b)},A=[5,5,6],Z=[7,7,8,6];
  const xs=line(T.x,flip?A:Z),ys=line(T.y,flip?Z:A),segs=[],tiles=new Set();let k=0;
  const seg=(x0,y0,x1,y1)=>{k++;const o=[],n=Math.max(x1-x0,y1-y0);for(let i=0;i<=n;i++)o.push(PC.I(x0+Math.sign(x1-x0)*i,y0+Math.sign(y1-y0)*i));const mx=(x0+x1)/2-T.x,my=(y0+y1)/2-T.y,d=Math.hypot(mx,my);if(d>lim*.96||d>7&&pcHash(T.seed,k)<.13)return;segs.push({t:o,d:d+pcHash(T.seed,k+500)*4.5,k});o.forEach(i=>tiles.add(i))};
  for(const y of ys)for(let i=0;i<xs.length-1;i++)seg(xs[i],y,xs[i+1],y);for(const x of xs)for(let i=0;i<ys.length-1;i++)seg(x,ys[i],x,ys[i+1]);
  Object.defineProperty(T,'_p',{value:{segs,tiles,xs,ys},configurable:true,writable:true});return T._p},
 radius(S,T){let r=2.5;for(const b of S.blds)if(b.tn===T.id&&b.t!=='farm')r=Math.max(r,Math.hypot(b.x-T.x,b.y-T.y));return r},
 /* pick the next street of the plan that touches a road we already have */
 growRoad(S,T){const p=PC.plan(T);let best=null,bd=1e9,rev=0;for(const s of p.segs){const a=s.t[0],z=s.t[s.t.length-1];let left=0,bad=0,by=0,wet=0;for(const i of s.t){if(S.T[i]===3)bad=1;if(S.T[i]===1)wet++}if(wet>3)bad=1;for(const i of s.t){if(!S.R[i]){left++;const b=S.B[i]&&S.by.get(S.B[i]);if(b&&!(b.t==='farm'&&!b.own))bad=1;
     const x=i%PC_N,y=i/PC_N|0,h=s.t[1]-s.t[0]===1;for(const o of h?[-PC_N,PC_N]:[-1,1])if(i!==a&&i!==z&&S.R[i+o])by++}}
    if(!left||bad||by>left*.4)continue;const ca=S.R[a]||S.q.some(q=>q.t.includes(a)),cz=S.R[z];if(!ca&&!cz){const m=s.t.findIndex(i=>S.R[i]);if(m<0)continue}
    if(s.d<bd){bd=s.d;best=s;rev=!S.R[a]&&!!S.R[z]}}
  /* wiped off the map: start again from the middle */
  if(!best){let any=0;for(let j=-6;j<=6&&!any;j++)for(let i=-6;i<=6;i++)if(PC.inb(T.x+i,T.y+j)&&S.R[PC.I(T.x+i,T.y+j)]){any=1;break}if(!any&&!S.q.some(q=>q.tn===T.id))for(const s of[...p.segs].sort((a,b)=>a.d-b.d))if(!s.t.some(i=>S.B[i])){best=s;rev=0;break}}
  if(!best)return false;const big=!T.sat&&PC.cpop(S,T)>150;let t=best.t.filter(i=>!S.R[i]);if(rev)t.reverse();for(const i of t){const b=S.B[i]&&S.by.get(S.B[i]);if(b)PC.del(S,b)}S.q.push({t,c:big&&PC_AGES[pcAge(S,T)].road>=2?2:1,i:0,tn:T.id,w:.4});return true},
 /* a clean spot along a road. Shops like the middle, workshops and farms like the edge */
 lot(S,T,t,r){const d=PC_BLD[t],p=PC.plan(T),R=PC.radius(S,T),lim=T.sat?10:17,far=d.k==='f',soft=S.blds.length>16;let best=null,bs=1e9;
  const x0=pcC(T.x-lim,1,PC_N-2),x1=pcC(T.x+lim,1,PC_N-2),y0=pcC(T.y-lim,1,PC_N-2),y1=pcC(T.y+lim,1,PC_N-2);
  for(let rot=0;rot<(d.w===d.h?1:2);rot++){const w=rot?d.h:d.w,h=rot?d.w:d.h;
   for(let y=y0;y+h-1<=y1;y++)spot:for(let x=x0;x+w-1<=x1;x++){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=PC.I(x+i,y+j);if(S.R[k]||S.T[k]&1)continue spot;if(p.tiles.has(k))continue spot;if(S.B[k]){const o=S.by.get(S.B[k]);if(!(soft&&!far&&o&&o.t==='farm'&&!o.own))continue spot}}
    /* quick look round the edge first: no road (or, for a farm, nothing) next to it means no use */{let any=0;edge:for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){if(j>=0&&j<h&&i>=0&&i<w)continue;const u=x+i,v=y+j;if(!PC.inb(u,v))continue;const k=PC.I(u,v);if(S.R[k]&&S.R[k]!==4||far&&S.B[k]){any=1;break edge}}if(!any)continue}
    const b={x,y,w:d.w,h:d.h,rot};let f=-1,n=0,hi=0;for(const s of[1,0,3,2]){let c=0;for(const[u,v]of PC.side(b,s))if(PC.inb(u,v)){const k=S.R[PC.I(u,v)];if(k&&k!==4){c++;hi=Math.max(hi,k)}}if(c>n){n=c;f=s}}
    const want=Math.min(2,f<0?1:PC.side(b,f).length);let nb=0;for(const s of[0,1,2,3])for(const[u,v]of PC.side(b,s))if(PC.inb(u,v)&&S.B[PC.I(u,v)])nb++;
    if(far?!n&&!nb:n<want)continue;const D=Math.hypot(x+w/2-T.x-.5,y+h/2-T.y-.5);let s;
    if(far)s=Math.abs(D-R-1.5)+(D<4?3:0);else if(t==='office')s=D*1.9;else if(d.k==='c')s=D*1.15-(hi>1?1.6:0);else if(d.k==='i')s=Math.abs(D-R*.95);else if(t==='hall')s=Math.abs(D-3);else if(d.k==='p'||t==='school')s=Math.abs(D-R*.5);else if(d.k==='s'||d.k==='l')s=Math.abs(D-R*.55);else s=D+(D<3.2&&S.blds.length>6?2.5:0);
    s+=r()*3-Math.min(3,nb)*.7;if(s<bs){bs=s;best={x,y,rot,face:f<0?1:f}}}}
  return best},
 put(S,T,t,st){const l=PC.lot(S,T,t,Math.random);if(!l)return null;const b=PC.make(S,t,l.x,l.y,{...st,rot:l.rot,face:l.face}),[x,y,w,h]=PC.foot(b);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=S.by.get(S.B[PC.I(x+i,y+j)]);if(o)PC.del(S,o)}PC.start(b);PC.add(S,b);S.ev.push({k:'site',b});return b},

 /* ---------- growing ---------- */
 stats(S){let pop=0,jobs=0,homes=0,shops=0,work=0;const cov={police:0,fire:0,health:0,park:0},sv=S.blds.filter(b=>PC_BLD[b.t].svc&&!b.build);
  pop=S.folk.length;
  /* who's covered: each service marks the ground it reaches, then each home just looks down */let sg=sv.length;for(const e of sv)sg=(sg*31+e.id*7+e.x)|0;const fresh=!S._cg||S._cg.length!==PC_N*PC_N;const G=fresh?(S._cg=new Uint8Array(PC_N*PC_N)):S._cg,bit={police:1,fire:2,health:4,park:8};if(fresh||S._cs!==sg){S._cs=sg;G.fill(0);for(const e of sv){const D=PC_BLD[e.t],r=D.rad,r2=r*r,m=bit[D.svc];for(let y=Math.max(0,e.y-r);y<=Math.min(PC_N-1,e.y+r);y++){const dy=(y-e.y)*(y-e.y);for(let x=Math.max(0,e.x-r);x<=Math.min(PC_N-1,e.x+r);x++)if((x-e.x)*(x-e.x)+dy<=r2)G[y*PC_N+x]|=m}}}
  for(const b of S.blds){if(b.build&&!b.p0)continue;const d=PC_BLD[b.t],m=PC.mix(b);jobs+=m.jobs;if(d.k==='c')shops++;if(d.k==='i')work++;if(d.k!=='r')continue;homes++;const g=G[b.y*PC_N+b.x];if(g&1)cov.police++;if(g&2)cov.fire++;if(g&4)cov.health++;if(g&8)cov.park++}
  for(const k in cov)cov[k]=homes?Math.round(cov[k]/homes*100):0;let roads=0;for(let i=0;i<S.R.length;i++)if(S.R[i])roads++;
  const wk=pop?1-Math.min(1,(S.idle||0)/Math.max(4,pop*.4)):0,sm=homes<9?14:(cov.police+cov.fire+cov.health)/300*20,tax=S.budget?(S.taxR*1.4+S.taxC*.8+S.taxI*.8)/3-9:0;
  S.happy=Math.round(pcC(44+cov.park*.14+wk*14+sm+(S.ord.park?3:0)+(S.ord.fest?5:0)-tax*1.6,8,99));S.pop=pop;S.jobs=jobs;S.homes=homes;S.shops=shops;S.work=work;S.cov=cov;S.roads=roads;return S},
 income(S){if(!S.budget)return 0;return S.pop*S.taxR*.055+S.shops*S.taxC*1.1+S.work*S.taxI*2.4+(S.ord.night?S.shops*3:0)-(S.roads*.12+S.blds.reduce((a,b)=>a+(PC_BLD[b.t].svc?9:0),0)+(S.ord.park?14:0)+(S.ord.fest?30:0)+(S.ord.night?8:0)+S.loan*.012)},
 say(S,k,t){if(S.ms[k])return;S.ms[k]=1;S.ev.push({k:'say',t})},
 pay(S,c){if(!S.budget)return true;if(S.money<c)return false;S.money-=c;return true},
 step(S,dt){S.tick+=dt;let done=0,heavy=0;if(S.g)PG.step(S,dt);
  for(const b of S.blds)if(b.build>0){if(b.wait>0){b.wait-=dt;continue}b.build-=dt;if(b.build<=0){b.build=0;b.p0=0;done=1;S.ev.push({k:'done',b})}}
  if(S.budget)S.money=Math.max(0,S.money+PC.income(S)*dt/60);
  /* road crews lay one tile at a time */
  const q=S.q[0];if(q){q.w-=dt;while(q.w<=0&&q.i<q.t.length){const i=q.t[q.i++],x=i%PC_N,y=i/PC_N|0,o=S.R[i];q.w+=q.up?.42:.62;if(S.B[i])continue;if(o&&(S.U[i]&PC_MINE||o===5||o>=q.c&&!q.dn))continue;if(PC.setR(S,x,y,q.c)){if(q.c>=2&&(x+y)%3===0)S.U[i]|=1;if(q.c===3&&(x+y)%3!==0)S.U[i]|=2;S.ev.push({k:'lay',i})}}if(q.i>=q.t.length){S.q.shift();done=1}}
  if(S.exp)PC.trek(S,dt);
  /* the big jobs (who lives and works where, birthdays, new buildings, the numbers) take turns, so no single moment does them all */
  const cen=1+Math.min(3,S.folk.length/3000);S.cenT+=dt;if(S.cenT>=cen){PC.census(S,S.cenT,S.fast,!S.fast);S.cenT=0;heavy=1;if(S.sd)S.sd=2}
  if(!S.fast){S.lifeT=(S.lifeT==null?cen/2:S.lifeT)+dt;if(S.lifeT>=cen&&!heavy){PC.life(S,S.lifeT,0);S.lifeT=0;heavy=1}}
  if(S.auto){S.autoT+=dt;if(S.autoT>=S.autoNeed&&!heavy){heavy=1;S.autoT=0;const n=S.blds.length/Math.max(1,S.cs.length),sl=Math.max(1,Math.ceil(S.cs.length/3));S.autoNeed=(n<6?10+Math.random()*4:n<30?13+Math.random()*6:n<140?11+Math.random()*6:13+Math.random()*7)/sl;PC.auto(S);done=1}}
  S.histT+=dt;if(S.histT>12||!S.hist.length){S.histT=0;S.hist.push(S.pop);if(S.hist.length>72)S.hist.splice(1,1)}
  if(done&&!S.sd)S.sd=1;if(S.sd&&(S.fast||S.sd===2&&!heavy)){S.sd=0;PC.stats(S)}},
 auto(S){const T=S.towns;if(!T.length)return;const A0=S.g?S.cs.filter(c=>c.id!==S.g.c&&!c.joined).map(c=>c.id):S.cs.length?S.cs.map(c=>c.id):[0],sl=Math.max(1,Math.ceil(A0.length/3)),ai=S.ai=((S.ai|0)+1)%sl,C=A0.filter((c,i)=>i%sl===ai);for(const c of C){const L=T.filter(t=>(t.c||0)===c);if(!L.length)continue;const K=S.cs.find(k=>k.id===c);if(K&&Math.random()>Math.min(1,.55+(K.pace||1)*.4))continue;if(S.blds.length>=PC_MAX){PC.redo(S);continue}let t=L[0];if(L.length>1&&Math.random()<.42)t=L[1+(Math.random()*(L.length-1)|0)];if(!PC.growTown(S,t))PC.redo(S);else if(S.g&&S.tick<1100)PC.growTown(S,t)}if(ai===0)PC.claims(S);
  if(S.pop>24&&Math.random()<.5)PC.pave(S);if(S.pop>40){PC.taller(S);if(S.pop>300)PC.taller(S)}if(S.pop>90&&Math.random()<.5)PC.renew(S);
  S.expT++;if(!S.exp&&S.expT>16*Math.max(1,Math.ceil(S.cs.length/3))){const C=S.cs.length?S.cs.map(c=>c.id):[0],ok=C.filter(c=>{const L=T.filter(t=>(t.c||0)===c),p=L.reduce((a,t)=>a+(t.pop||0),0),b=S.blds.filter(b=>L.some(t=>t.id===b.tn)).length;return L.length<(S.cs.length?4:5)&&p>150*L.length&&b>40*L.length});if(ok.length)PC.setOut(S,pcPick(ok,Math.random))}
  S.peak=Math.max(S.peak||0,S.pop);PC.ages(S);
  if(T[0].age==null){if(S.homes>=4)PC.say(S,'hamlet',`${T[0].name} has neighbors now`);if(S.pop>=60)PC.say(S,'town',`${T[0].name} is a small town`);if(S.pop>=300)PC.say(S,'city',`${T[0].name} is a city now`);}if(pcAge(S)>=4&&S.pop>=1200)PC.say(S,'big',`${T[0].name} has a skyline`)},
 /* the main town moves to the next age once it's big enough and has spent long enough in this one; the others follow it */
 /* what a country is called in its age: a tribe, then a land, then a kingdom, then a nation */
 land(S,K){const T=pcCap(S,K.id),a=T?pcAge(S,T):4;return a===0?`the ${K.name} tribe`:a===2?`the Kingdom of ${K.name}`:K.name},
 /* each town claims the land around it for its country; the borders are drawn where claims meet */
 claims(S){if(!S.cs.length)return;const own=new Uint8Array(PC_N*PC_N),D=new Float32Array(PC_N*PC_N).fill(1e9);for(const t of S.towns){if(!t.c)continue;const r=PC.radius(S,t)+(t.sat?2.5:4),x0=Math.max(0,Math.floor(t.x-r)),x1=Math.min(PC_N-1,Math.ceil(t.x+r)),y0=Math.max(0,Math.floor(t.y-r)),y1=Math.min(PC_N-1,Math.ceil(t.y+r));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=Math.hypot(x+.5-t.x-.5,y+.5-t.y-.5)/r;if(d>1)continue;const i=y*PC_N+x;if(d<D[i]){D[i]=d;own[i]=t.c}}}
  const o=S.own;if(o&&o.length===own.length)for(let i=0;i<own.length;i++)if(o[i]!==own[i])S.ev.push({k:'tile',i});S.own=own},
 ages(S){const C=S.cs.length?S.cs.map(c=>c.id):[0];for(const c of C){const M=pcCap(S,c);if(!M||M.age==null||S.g&&c===S.g.c)continue;const K=S.cs.find(k=>k.id===c),pc=K&&K.pace||1,L=S.towns.filter(t=>(t.c||0)===c),pop=L.reduce((a,t)=>a+(t.pop||0),0),a=PC_AGES[M.age];if(M.age<4&&pop>=a.pop*Math.min(1,pc)&&S.tick-(M.at||0)>=a.yrs*180/pc){M.age++;M.at=S.tick;const who=K?K.name:M.name;S.ev.push({k:'age',a:M.age,c,t:`${['','The Village Age','The Age of Kingdoms','The Industrial Age','The Modern Age'][M.age]} begins in ${who}`})}
   for(const t of L)if(t!==M&&t.age!=null&&t.age<M.age){t.age=M.age;t.at=S.tick}}
  /* old buildings get rebuilt for the new age, a couple at a time */
  let n=0;const L=S.blds.filter(b=>!b.build&&!b.own&&b.era<pcAge(S,S.towns.find(t=>t.id===b.tn))&&!(S.g&&PG.mine(S,b))&&!'pf'.includes(PC_BLD[b.t].k));for(let i=0;i<2&&L.length;i++){const b=L.splice(Math.random()*L.length|0,1)[0],e=pcAge(S,S.towns.find(t=>t.id===b.tn)),m=PC.make(S,b.t,b.x,b.y,{era:e});for(const k of['roof','fac','hatch','shape','props','seed'])if(!b.lock[k])b[k]=m[k];b.era=e;if(b.floors>Math.max(PC_BLD[b.t].fl[0],PC_AGES[e].fl))b.floors=PC_AGES[e].fl;b.fx=1;PC.start(b,.3);S.rv++;S.ev.push({k:'site',b});n++}return n},
 cpop:(S,T)=>{if(!T||!T.c)return S.pop;let p=0;for(const t of S.towns)if(t.c===T.c)p+=t.pop||0;return p},
 growTown(S,T){const L=S.blds.filter(b=>b.tn===T.id),n=k=>L.filter(b=>PC_BLD[b.t].k===k).length,c=t=>L.filter(b=>b.t===t).length,h=n('r'),R=Math.random,try1=(t,st)=>PC.put(S,T,t,st);
  /* keep a few open lots ahead of the houses */
  const age=pcAge(S,T),A_=PC_AGES[age],CP=PC.cpop(S,T);const busy=S.q.filter(q=>q.tn===T.id&&!q.up).length;let open=0;if(!busy){const p=PC.plan(T);for(let y=Math.max(1,T.y-30);y<=Math.min(PC_N-2,T.y+30);y++)for(let x=Math.max(1,T.x-30);x<=Math.min(PC_N-2,T.x+30);x++){const i=y*PC_N+x;if(S.R[i]||S.B[i]||S.T[i]&1||p.tiles.has(i))continue;if(Math.abs(x-T.x)+Math.abs(y-T.y)>30||x<1||y<1||x>PC_N-2||y>PC_N-2)continue;if(S.R[i-1]||S.R[i+1]||S.R[i-PC_N]||S.R[i+PC_N])if(PC.townAt(S,x,y)===T)open++}if(open<4+h*.35)PC.growRoad(S,T)}
  const want=[],main_=!T.sat;const w=(ok,t,st)=>{if(ok)want.push([t,st])};
  w(c('farm')<(T.sat?1:1)+h/(T.sat?5:9)&&c('farm')<(T.sat?5:4)&&CP<900,'farm');w(h>=2&&!c('barn')&&R()<.5,'barn');w(h>=3&&c('shop')+c('cafe')<h/3.6,R()<.4?'cafe':'shop');w(h>=5&&!c('tower'),'tower');{/* people without work want work: whatever this town has least of */const id=(S.idle||0)-(S.openJ||0);if(id>6+CP*.04&&T.pop>CP*.2){want.unshift([age<1?'farm':main_&&T.pop>140?(R()<.6?'office':'works'):R()<.5?'works':R()<.5?'cafe':'shop']);if(R()<.5)want.unshift(want[0])}}
  w(h>=6&&c('works')<1+h/24,'works');w(h>=5&&n('p')<h/7,h>14&&!c('plaza')?'plaza':h>9&&!c('pond')?'pond':R()<.3?'fountain':'park');
  if(!T.sat){w(h>=(age<2?2:8)&&!c('hall'),'hall');w(h>=9&&!c('school'),'school');w(h>=11&&c('fire')<1+h/60,'fire');w(h>=12&&c('police')<1+h/60,'police');w(h>=20&&!c('market'),'market');w(CP>200&&!c('hospital'),'hospital');w(CP>130&&c('office')<CP/150,'office')}
  else{w(h>=9&&!c('school'),'school');w(h>=13&&!c('market'),'market')}
  w(h>=7&&!c('clinic')&&!c('hospital'),'clinic');
  /* plenty of open jobs already? Then it's homes that are missing */
  if((S.openJ||0)>8+CP*.2&&h>2)for(let i=want.length-1;i>=0;i--)if('ci'.includes(PC_BLD[want[i][0]].k)&&n(PC_BLD[want[i][0]].k))want.splice(i,1);
  for(let i=want.length-1;i>=0;i--)if(!pcOk(age,want[i][0]))want.splice(i,1);if(age<1&&c('farm')<2+h/4&&R()<.3)want.push(['farm']);
  const main=!T.sat;if(want.length&&(h<3||R()<.62)){const[t,st]=want[(R()*Math.min(3,want.length))|0];if(!PC_BLD[t].svc||PC.pay(S,PC_BLD[t].cost)){if(try1(t,st))return true}}
  const big=main&&CP>110;if(try1(big&&age>=3&&R()<.3?'apt':h>5&&age>=2&&R()<.24?'duplex':'house'))return true;return!!(try1('house')||S.q.length)},
 /* one whole stretch of road at a time gets paved: middle first, then the main streets become avenues */
 pave(S){if(S.q.some(q=>q.up))return;const T=S.cs.length?S.towns[(Math.random()*S.towns.length)|0]:S.towns[Math.random()<.75?0:(Math.random()*S.towns.length)|0],p=PC.plan(T),pop=T.pop||0;if(pop<24)return;let best=null,bs=1e9,bc=0;
  for(const s of p.segs){if(!s.t.every(i=>S.R[i]))continue;const lo=Math.min(...s.t.map(i=>S.U[i]&PC_MINE||S.R[i]===5?9:S.R[i])),x0=s.t[0]%PC_N,y0=s.t[0]/PC_N|0,z=s.t[s.t.length-1],ax=x0===T.x&&z%PC_N===T.x||y0===T.y&&(z/PC_N|0)===T.y;let c=lo===1&&s.d<3+pop/22?2:lo===2&&ax&&pop>220&&s.d<pop/45?3:0;if(!c||c>PC_AGES[pcAge(S,T)].road)continue;if(s.d<bs){bs=s.d;best=s;bc=c}}
  if(best){PC.roadJob(S,best.t,bc,T.id);return}
  /* the country road between two grown towns turns into a highway */
  if(S.pop>700&&pcAge(S)>=4)for(const t of S.towns)if(t.link&&!t.hw&&(t.pop||0)>40){t.hw=1;PC.roadJob(S,t.link.filter(i=>S.R[i]===1),4,t.id);PC.say(S,'hw'+t.id,`A highway to ${t.name}`);return}},
 roadJob(S,t,c,tn){t=t.filter(i=>S.R[i]<c&&S.R[i]!==5&&!(S.U[i]&PC_MINE));if(t.length)S.q.push({t,c,i:0,tn,w:.3,up:1})},
 /* how built-up a spot should be: 1 downtown, 0 out on the edge */
 mid(S,T,b){const R=PC.radius(S,T)+1;return pcC(1-Math.hypot(b.x+.5-T.x,b.y+.5-T.y)/(R*.95),0,1)},
 taller(S){const L=S.blds.filter(b=>!b.build&&!b.lock.floors&&PC_BLD[b.t].fl[1]>PC_BLD[b.t].fl[0]);for(let i=0;i<9&&L.length;i++){const b=L[(Math.random()*L.length)|0],d=PC_BLD[b.t],T=S.towns.find(t=>t.id===b.tn)||S.towns[0],m=PC.mid(S,T,b),g=pcC((T.pop||0)/(T.sat?700:1100),0,1),w=Math.min(Math.max(d.fl[0],PC_AGES[pcAge(S,T)].fl),Math.round(d.fl[0]+(d.fl[1]-d.fl[0])*Math.pow(m,1.35)*g*1.25*(.7+pcHash(b.seed,3)*.6)));if(b.floors>=Math.min(w,d.fl[1]))continue;const o=b.floors;b.floors=Math.min(d.fl[1],w,o+Math.max(1,Math.ceil((w-o)*.6)));b.dens=b.floors>=d.fl[0]+(d.fl[1]-d.fl[0])*.6?2:1;PC.start(b,o/b.floors);S.rv++;S.ev.push({k:'site',b});return}},
 /* downtown: little old buildings the player hasn't touched make way for one big one */
 renew(S){const L=S.towns.filter(t=>!t.sat&&pcAge(S,t)>=3);if(!L.length)return;const T=pcPick(L,Math.random),R=PC.radius(S,T),rr=Math.min(R*.55,3+S.pop/90),p=PC.plan(T);let best=null,bs=1e9;for(let y=pcC(T.y-14,1,PC_N-3);y<=pcC(T.y+14,1,PC_N-3);y++)spot:for(let x=pcC(T.x-14,1,PC_N-3);x<=pcC(T.x+14,1,PC_N-3);x++){const D=Math.hypot(x+.5-T.x,y+.5-T.y);if(D>rr)continue;const o=new Set();for(let j=0;j<2;j++)for(let i=0;i<2;i++){const k=PC.I(x+i,y+j);if(S.R[k]||S.T[k]&1||p.tiles.has(k))continue spot;if(S.B[k]){const b=S.by.get(S.B[k]);if(!b||b.own||b.name||b.build||b.w*b.h>2||!'rc'.includes(PC_BLD[b.t].k)||S.tick-(b.born||0)<90)continue spot;if(b.x<x||b.y<y||b.x+(b.rot?b.h:b.w)>x+2||b.y+(b.rot?b.w:b.h)>y+2)continue spot;o.add(b)}}if(o.size<2)continue;const B={x,y,w:2,h:2,rot:0,face:1};let f=PC.faceRoad(S,B);if(PC.sideRoads(S,B,f)<2)continue;const s=D+Math.random()*3;if(s<bs){bs=s;best={x,y,f,o,D}}}
  if(!best)return;for(const b of best.o){S.ev.push({k:'down',b});PC.del(S,b)}const t=best.D<rr*.8&&pcAge(S,T)>=4?pcPick(['office','office','apt'],Math.random):'apt',b=PC.make(S,t,best.x,best.y,{face:best.f});b.born=S.tick;PC.start(b);PC.add(S,b);S.ev.push({k:'site',b})},

 /* a full map never stands still: somebody is always fixing up an old place */
 redo(S){const L=S.blds.filter(b=>!b.build&&!b.own&&!b.name&&!b.sign&&'rc'.includes(PC_BLD[b.t].k)&&!Object.keys(b.lock).length);if(!L.length)return;const b=pcPick(L,Math.random),n=PC.make(S,b.t,b.x,b.y,{});for(const k of['roof','fac','hatch','shape','props','seed'])b[k]=n[k];b.rv=(b.rv||0)+1;PC.start(b,.35);S.rv++;S.ev.push({k:'site',b})},

 /* ---------- new towns ---------- */
 setOut(S,c){const m=c?pcCap(S,c):S.towns[0];if(!m)return false;let best=null,bs=-1e9;for(let i=0;i<220;i++){const x=7+(Math.random()*(PC_N-14)|0),y=7+(Math.random()*(PC_N-14)|0);if(c&&Math.hypot(m.x-x,m.y-y)>34)continue;let near=1e9,foe=1e9;for(const t of S.towns){near=Math.min(near,Math.hypot(t.x-x,t.y-y)-(t===m?6.5:0));if(c&&t.c!==c)foe=Math.min(foe,Math.hypot(t.x-x,t.y-y))}if(near<15||foe<20||!PC.dry(S,x,y,3))continue;let bad=0;for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){const q=PC.I(x+k,y+j);if(S.R[q]||S.B[q])bad++}if(bad)continue;let gap=1e9;for(const b of S.blds)gap=Math.min(gap,Math.hypot(b.x-x,b.y-y));if(gap<6)continue;const s=-Math.abs(near-17)+Math.random()*7;if(s>bs){bs=s;best=[x,y]}}
  S.expT=0;if(!best)return false;const p=PC.trail(S,best,c);if(!p)return false;const L=S.folk.filter(f=>f.ag>19&&f.ag<60&&f.h&&f.id===f.f&&(S.by.get(f.h)||{}).tn===m.id),f=L.length?pcPick(L,Math.random):null;S.exp={p,i:0,x:best[0],y:best[1],w:1.5,a:p[0],f:f?f.f:0,c:c||0};S.ev.push({k:'say',c:c||0,t:f?`The ${f.ln} family is leaving to start a new town`:`Settlers are leaving ${m.name}`});return true},
 /* the cheapest way across open ground, keeping straight where it can */
 trail(S,to,c,wide){/* look near the goal first; only search the whole world if nothing nearby connects */if(!wide){const r=PC.trail(S,to,c,72);return r||PC.trail(S,to,c,999)}const N=PC_N,n=N*N,D=new Float32Array(n*4).fill(1e9),P=new Int32Array(n*4).fill(-1),Q=[];const goal=PC.I(to[0],to[1]),far=(x,y)=>Math.abs(x-to[0])>wide||Math.abs(y-to[1])>wide;for(let i=0;i<n;i++)if(S.R[i]&&S.R[i]!==5&&!far(i%N,i/N|0)){const T=PC.townAt(S,i%N,i/N|0);if(c&&T&&T.c!==c)continue;const deg=[1,-1,N,-N].filter(o=>S.R[i+o]).length;for(let d=0;d<4;d++){D[i*4+d]=(deg<=1?0:3)+Math.hypot(i%N-to[0],(i/N|0)-to[1])*0;Q.push(i*4+d)}}
  if(!Q.length)return null;const B=[];for(const q of Q)(B[D[q]|0]=B[D[q]|0]||[]).push(q);let end=-1;for(let c=0;c<B.length&&end<0;c++)for(const q of B[c]||[]){if((D[q]|0)<c)continue;const i=q>>2,dr=q&3;if(i===goal){end=q;break}const x=i%N,y=i/N|0;for(let d=0;d<4;d++){const X=x+PC_DIR[d][0],Y=y+PC_DIR[d][1];if(X<2||Y<2||X>N-3||Y>N-3||far(X,Y))continue;const j=PC.I(X,Y);if(S.B[j]||S.T[j]===3)continue;let by=0;for(const o of[1,-1,N,-N])if(j+o!==i&&S.R[j+o])by=2;const w=Math.round((S.R[j]?1:2)+(S.T[j]===1?7:0)+(d===dr?0:5)+by+pcHash(j,9)*2),e=D[q]+w,k=j*4+d;if(e<D[k]){D[k]=e;P[k]=q;(B[e|0]=B[e|0]||[]).push(k)}}}
  if(end<0)return null;const o=[];for(let q=end;q>=0;q=P[q]){const i=q>>2;if(o[o.length-1]!==i)o.push(i)}return o.reverse()},
 trek(S,dt){const e=S.exp;e.w-=dt;while(e.w<=0&&e.i<e.p.length){const i=e.p[e.i++];e.w+=1.05;e.a=i;if(S.B[i]){continue}if(!S.R[i]){PC.setR(S,i%PC_N,i/PC_N|0,1);S.ev.push({k:'lay',i})}}
  if(e.i>=e.p.length){S.exp=null;for(let j=-1;j<=1;j++)for(let k=-2;k<=2;k++)if(S.B[PC.I(e.x+k,e.y+j)])return;const F=S.folk.filter(f=>e.f&&f.f===e.f),T=PC.homestead(S,e.x,e.y,1,F.length?F[0].ln:'',e.c?pcAge(S,pcCap(S,e.c)):pcAge(S),e.c||0);T.link=e.p.slice(1,-1);const b=S.by.get(S.B[PC.I(e.x,e.y-1)]);if(b){PC.start(b);if(F.length)PC.settle(S,F,b,0)}S.ev.push({k:'say',c:e.c||0,t:F.length?`The ${F[0].ln} family founded ${T.name}`:`Settlers founded ${T.name}`,at:[e.x,e.y]});PC.stats(S)}},

 /* ---------- the player's hands ---------- */
 lay(S,list,c){let n=0;for(const i of list){if(S.B[i]||S.R[i]===c)continue;if(!PC.pay(S,PC_ROADS[PC_RD[c]].cost))break;const x=i%PC_N,y=i/PC_N|0;PC.setR(S,x,y,c);S.U[i]|=PC_MINE;if(c>=2&&c<4&&(x+y)%3===0)S.U[i]|=1;n++}if(n)PC.stats(S);return n},
 place(S,b,ig){if(!PC.can(S,b,ig))return'blocked';if(!ig&&!PC.pay(S,PC_BLD[b.t].cost))return'money';b.own=1;b.born=S.tick;if(ig){PC.mark(S,b._was||b,0);delete b._was;PC.mark(S,b,b.id);const t=PC.townAt(S,b.x,b.y);b.tn=t?t.id:0}else{PC.start(b);PC.add(S,b)}PC.stats(S);return''},
 /* a street is everything between two corners */
 street(S,i){const out=[i],deg=j=>[1,-1,PC_N,-PC_N].filter(o=>S.R[j+o]).length;if(deg(i)>2)return out;for(const o of[1,-1,PC_N,-PC_N]){let p=i,q=i+o;while(S.R[q]&&!out.includes(q)&&out.length<40){out.push(q);if(deg(q)>2)break;const nx=[1,-1,PC_N,-PC_N].map(z=>q+z).filter(z=>z!==p&&S.R[z]&&!out.includes(z));p=q;if(!nx.length)break;q=nx[0]}}return out},
 brush(S,list,kind){let n=0;const L=list.filter(i=>!S.R[i]&&!S.B[i]);for(const i of L){const x=i%PC_N,y=i/PC_N|0;if(S.B[i])continue;const t=kind==='c'?pcPick(['shop','shop','cafe'],Math.random):kind==='g'?'grove':Math.random()<.12?'duplex':'house';let b=PC.make(S,t,x,y,{own:1});if(!PC.can(S,b)||b.h>1&&!L.includes(PC.I(x,y+1)))b=PC.make(S,kind==='c'?'shop':kind==='g'?'grove':'house',x,y,{own:1});b.face=PC.faceRoad(S,b);if(kind!=='g'&&!PC.sideRoads(S,b,b.face))continue;if(!PC.can(S,b)||!PC.pay(S,PC_BLD[b.t].cost))continue;b.own=0;PC.start(b);b.build+=n*.12;b.bt=b.build;PC.add(S,b);n++}if(n)PC.stats(S);return n},

 /* ---------- saving ---------- */
 enc(a){let s='',i=0;while(i<a.length){let j=i;while(j<a.length&&a[j]===a[i]&&j-i<999)j++;s+=(j-i>1?j-i:'')+String.fromCharCode(65+a[i]);i=j}return s},
 dec(s,n){const a=new Uint8Array((n||PC_N)*(n||PC_N));let i=0;for(const m of String(s||'').matchAll(/(\d*)([A-`])/g)){const n=+m[1]||1;a.fill(m[2].charCodeAt(0)-65,i,i+n);i+=n}return a},
 pack(S){const o={v:3,N:PC_N,cs:S.cs,T:PC.enc(S.T)};for(const k of['name','budget','taxR','taxC','taxI','ord','night','speed','cam','theme','auto','seen','loan','pool','ledger','hist','next','nextTown','ms','pop','rip','world','past','peak'])o[k]=S[k];o.money=Math.round(S.money);o.tick=Math.round(S.tick);o.R=PC.enc(S.R);o.U=PC.enc(S.U);o.F=PC.enc(S.F);o.exp=S.exp;o.q=S.q;
  if(S.g)o.g=PG.pack(S);o.nf=S.nf;o.folk=PC.packFolk(S);o.towns=S.towns.map(t=>({id:t.id,x:t.x,y:t.y,sat:t.sat,born:Math.round(t.born),seed:t.seed,name:t.name,link:t.link,hw:t.hw,age:t.age,at:t.at==null?undefined:Math.round(t.at),c:t.c||undefined,jo:t.jo}));
  o.blds=S.blds.map(b=>{const q={};for(const k of['id','t','x','y','rot','face','floors','roof','fac','hatch','shape','props','name','sign','dens','lock','pool','own','seed','st','gold','wonder','off'])if(b[k]&&(typeof b[k]!=='object'||Object.keys(b[k]).length))q[k]=b[k];if(b.era!==4)q.era=b.era;if(b.build){q.build=+b.build.toFixed(1);q.bt=+b.bt.toFixed(1);q.p0=+b.p0.toFixed(2)}return q});return o},
 /* a city saved on the old, smaller paper goes in the middle of the new one */
 grow(o){const n=o.N|0||PC_OLDN;if(n>=PC_N||o.v!==3)return o;const off=(PC_N-n)>>1,mv=i=>((i/n|0)+off)*PC_N+(i%n)+off,big=s=>{const a=PC.dec(s,n),b=new Uint8Array(PC_N*PC_N);for(let i=0;i<a.length;i++)if(a[i])b[mv(i)]=a[i];return PC.enc(b)};
  o={...o,N:PC_N,R:big(o.R),U:big(o.U),F:big(o.F),T:o.T?big(o.T):undefined};o.blds=(o.blds||[]).map(b=>({...b,x:(b.x|0)+off,y:(b.y|0)+off}));o.towns=(o.towns||[]).map(t=>({...t,x:(t.x|0)+off,y:(t.y|0)+off,link:Array.isArray(t.link)?t.link.map(mv):t.link}));
  if(o.exp&&Array.isArray(o.exp.p))o.exp={...o.exp,p:o.exp.p.map(mv),a:mv(o.exp.a|0),x:(o.exp.x|0)+off,y:(o.exp.y|0)+off};if(Array.isArray(o.q))o.q=o.q.map(q=>({...q,t:Array.isArray(q.t)?q.t.map(mv):[]}));return o},
 unpack(o){o=PC.grow(o);const S=PC.blank();if(o.v===3){for(const k of['name','budget','taxR','taxC','taxI','ord','night','speed','cam','theme','auto','seen','loan','pool','ledger','hist','money','tick','ms','exp','q'])if(o[k]!==undefined&&o[k]!==null)S[k]=o[k];S.world=Math.max(1,o.world|0);S.peak=+o.peak||0;S.past=Array.isArray(o.past)?o.past.filter(p=>p&&typeof p==='object').slice(-12).map(p=>({w:p.w|0,n:String(p.n||'').slice(0,30),a:pcC(p.a|0,0,4),p:p.p|0,y:p.y|0})):[];S.R=PC.dec(o.R);S.U=PC.dec(o.U);S.F=PC.dec(o.F);if(o.T)S.T=PC.dec(o.T);S.rip=Array.isArray(o.rip)?o.rip.filter(r=>Array.isArray(r)).slice(0,20).map(r=>[String(r[0]).slice(0,32),r[1]|0,r[2]|0]):[]}
  else{/* a city from the first Pocket City: same roads, same buildings, new ink */const src=Array.isArray(o.tiles)?o.tiles:[],off=src.length===24?(PC_N-24)>>1:0;S.budget=o.budget?1:0;S.night=o.night?1:0;if(+o.money>0)S.money=+o.money;S.seen=+o.seen||Date.now();src.forEach((row,y)=>row.forEach((t,x)=>{if(!t||!t.r)return;const X=x+off,Y=y+off,c=PC_RD.indexOf(t.r);if(!PC.inb(X,Y)||c<1)return;const i=PC.I(X,Y);S.R[i]=c;S.F[i]=1;const u=t.up||{};S.U[i]=(u.lamp?1:0)|(u.tree?2:0)|(u.bike?4:0)|(u.bench?8:0)}));(o.blds||[]).forEach(b=>{b.x+=off;b.y+=off});(o.towns||[]).forEach(t=>{t.x+=off;t.y+=off})}
  S.speed=pcC(S.speed|0,0,3);S.cam=pcC(S.cam|0,0,3);if(!S.ord)S.ord={park:1};let mx=0;
  for(const z of o.blds||[]){const b=PC.clean(z);if(!b||!PC.can(S,b))continue;if(!(o.v===3)){b.face=PC.faceRoad(S,b);if(b.floors>PC_BLD[b.t].fl[1])b.floors=Math.max(1,PC_BLD[b.t].fl[1])}S.blds.push(b);S.by.set(b.id,b);const[x0,y0,w,h]=PC.foot(b);for(let j=0;j<h;j++)for(let i=0;i<w;i++){S.B[PC.I(x0+i,y0+j)]=b.id;S.F[PC.I(x0+i,y0+j)]=1}mx=Math.max(mx,b.id)}
  S.next=Math.max(o.next|0,mx+1,1);const r=pcRng(5);S.towns=(o.towns||[]).map((t,n)=>({id:t.id|0||n+1,x:pcC(t.x|0,3,PC_N-4),y:pcC(t.y|0,3,PC_N-4),sat:t.sat?1:0,born:+t.born||0,seed:t.seed|0||(r()*1e9|0),name:t.name||pcPick(PC_TOWNS[0],r)+' '+pcPick(PC_TOWNS[1],r),link:t.link,hw:t.hw,...(t.age!=null?{age:pcC(t.age|0,0,4),at:+t.at||0}:{}),c:t.c|0,...(t.jo?{jo:1}:{})}));S.cs=Array.isArray(o.cs)?o.cs.filter(c=>c&&c.id).map(c=>({id:c.id|0,name:String(c.name||'').slice(0,20),pace:pcC(+c.pace||1,.5,2),...(c.gift?{gift:+c.gift}:{}),...(c.joined?{joined:1}:{})})):[];
  if(!S.towns.length)S.towns=[{id:1,x:PC_HOME,y:PC_HOME,sat:0,born:0,seed:7,name:'Maple Bend'}];S.nextTown=Math.max(o.nextTown|0,...S.towns.map(t=>t.id+1));for(const b of S.blds){const t=PC.townAt(S,b.x,b.y);b.tn=t.id}/* a city saved before people had names: everybody gets one now */if(Array.isArray(o.folk)&&o.folk.length)PC.unpackFolk(S,o.folk);PC.census(S,0,Array.isArray(o.folk)?2:1);PC.claims(S);if(o.g&&typeof o.g==='object'&&S.cs.length&&typeof PG!=='undefined')PG.unpack(S,o.g);S.ev=[];return S},
 slot:'g_pocket',
 load(){let o=LS.get(PC.slot,null);if(o&&o.idb){o=PC._pre;PC._pre=null}const play=PC.slot==='g_pocket_play',neu=()=>play?PG.begin(PC.fresh(null,1)):PC.fresh();if(!o||typeof o!=='object')return neu();try{const S=PC.unpack(o);PC.stats(S);if(!S.blds.length&&!S.roads||play&&!S.g)return neu();return S}catch(e){return neu()}},
 /* a big world is too much for the small store, so it goes in the browser's database and the small store keeps a note */
 save(S){S.seen=Date.now();const o=PC.pack(S),k=S.g?'g_pocket_play':'g_pocket';if(!PCDB.ok){LS.set(k,o);return}PCDB.put(k,o).then(()=>LS.set(k,{idb:1,seen:S.seen,pop:S.g?PG.pop(S):S.pop,blds:[1]})).catch(()=>{PCDB.ok=0;LS.set(k,o)})},
 /* before opening: fetch the saved world from the database if that's where it is */
 ready(go){const m=LS.get(PC.slot,null);if(!m||!m.idb||PC._pre)return go();PCDB.get(PC.slot).then(o=>{PC._pre=o||null;go()}).catch(()=>{PC._pre=null;go()})},
 /* a light catch-up for time away: never more than ten minutes' worth */
 away(S){const gap=(Date.now()-(S.seen||Date.now()))/1000;if(gap<45||!S.auto||!S.speed)return null;const t=Math.min(600,gap*.16),p=S.pop,b=S.blds.length,n=S.towns.length;S.fast=1;for(let i=0;i<t;i+=.5)PC.step(S,.5);S.fast=0;S.ev=[{k:'all'}];PC.stats(S);const nb=S.blds.length-b,np=S.pop-p;if(nb<1&&np<1)return null;
  return`While you were away: ${nb>0?`${nb} new building${nb>1?'s':''}`:'taller buildings'}${np>0?`, ${np} new ${np>1?'people':'person'}`:''}${S.towns.length>n?', a new town':''}`}
};
