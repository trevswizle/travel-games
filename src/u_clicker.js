/* ==================================================================================
   CITY CLICKER
   A blank paper page, one ink neighbor, and a town that grows if you care for it.
   Tap the page, a person, or a wish. Old g_clicker saves keep money and upgrades.
   ================================================================================== */
const CLK_ERA=[
 [0,'Blank page'],
 [1,'First marks'],
 [2,'Tiny hamlet'],
 [3,'Cozy town'],
 [4,'Bustling district'],
 [5,'Big city']];
const CLK_NAMES=['Mira','Theo','Lila','Jun','Nell','Omar','Pia','Remy','Soren','Ada','Bo','Cleo','Dex','Eve','Finn','Gus','Hana','Ivo','Jade','Kit','Lux','Moss','Nia','Otto','Pearl','Quin','Rue','Sol','Tess','Uma','Vesper','Wynn'];
const CLK_WISH={
 snack:{t:'a snack',need:'food',icon:'cup'},
 coffee:{t:'coffee',need:'food',icon:'cup'},
 chat:{t:'a chat',need:'social',icon:'chat'},
 rest:{t:'a rest',need:'energy',icon:'rest'},
 bench:{t:'a bench',need:'mood',icon:'bench',bld:'bench'},
 neighbor:{t:'a neighbor',need:'social',icon:'folk',up:'more'},
 shop:{t:'a little shop',need:'mood',icon:'shop',bld:'cafe'},
 park:{t:'the park',need:'mood',icon:'tree',bld:'park'}};
/* [id, name, what it does, first price, climb, max, unlock lifetime, era, kind] kind: up | bld | more */
const CLK_UP=[
 ['more','New neighbor','Someone else steps onto the page.',36,1.52,0,0,0,'more'],
 ['bench','Park bench','A place to sit and watch the page.',22,1.7,4,0,0,'bld'],
 ['camp','Tiny camp','The first marks of a home.',48,1.85,1,8,0,'bld'],
 ['mail','Mailbox','Letters, and a reason to linger.',90,2.05,1,20,0,'bld'],
 ['cottage','Cottage','A small house sketches itself in.',210,2.15,6,70,1,'bld'],
 ['cafe','Corner cafe','Coffee, snacks, and slower walks.',480,2.28,1,160,1,'bld'],
 ['square','Town square','The hamlet finds a middle.',1400,2.4,1,520,2,'bld'],
 ['post','Post office','The town starts keeping time with letters.',2600,2.5,1,900,2,'bld'],
 ['park','Pocket park','Trees, a path, room to breathe.',4800,2.55,1,1800,2,'bld'],
 ['market','Market row','Stalls, errands, a little bustle.',9200,2.62,1,3600,3,'bld'],
 ['homes','Neighborhood','More roofs, more neighbors.',22e3,2.7,4,8e3,3,'bld'],
 ['jobs','Better jobs','Everyone is worth a little more.',38e3,3.4,0,12e3,3,'up'],
 ['transit','Tram line','The district learns to commute.',7e4,2.85,1,24e3,4,'bld'],
 ['auto','Town helper','Looks after the page so you can rest.',95e3,2.9,0,32e3,3,'up'],
 ['hall','City hall','A landmark with a patient stamp.',18e4,3.2,1,7e4,4,'bld'],
 ['tower','Clock tower','A faint clock keeps the city honest.',32e4,3.35,1,12e4,4,'bld'],
 ['fair','Street fair','The whole page feels a little brighter.',48e4,2.5,8,18e4,4,'up'],
 ['bridge','River bridge','The last sketch before a real city.',9e5,4.2,1,4e5,5,'bld'],
 ['tap','Quicker finger','Taps leave a heavier mark.',160,3.05,0,40,1,'up'],
 ['luck','Lucky find','Some taps come back tenfold.',7e4,4.0,8,2e4,3,'up']];
const CLK_STAMP=[
 ['n1','First neighbor',S=>CLK.people(S)>=1],
 ['n2','Someone new',S=>CLK.people(S)>=2],
 ['n8','A little street',S=>CLK.people(S)>=8],
 ['n20','The page fills',S=>CLK.people(S)>=20],
 ['n40','Rush of coats',S=>CLK.people(S)>=40],
 ['care','Said hello',S=>(S.careN||0)>0],
 ['wish','A wish kept',S=>(S.wishN||0)>0],
 ['bench','A place to sit',S=>CLK.bld(S,'bench')>0],
 ['hamlet','Tiny hamlet',S=>CLK.era(S)>=2],
 ['town','Cozy town',S=>CLK.era(S)>=3],
 ['district','Bustling district',S=>CLK.era(S)>=4],
 ['city','Big city',S=>CLK.era(S)>=5],
 ['m100','Pocket change, no more',S=>S.t>=100],
 ['m1k','Four figures',S=>S.t>=1000],
 ['m10k','A serious envelope',S=>S.t>=1e4],
 ['m100k','City money',S=>S.t>=1e5],
 ['away','The town lived on',S=>(S.awayN||0)>0],
 ['boro','New borough',S=>S.boroughs>0]];
const CLK_OLD={cafe:'cafe',mail:'mail',tower:'tower',hall:'hall',bridge:'bridge',stall:'market',fair:'market',bike:'transit'};
const ckC=(v,a,b)=>Math.max(a,Math.min(b,v));
function ckRng(s){s=(s|0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ckHash(s,i){const r=ckRng((s|0)*997+(i|0)*131+17);return r()}
const CLK={
 folkNew(i,name){const seed=((Date.now()+i*7919+Math.random()*1e9)|0)>>>0,r=ckRng(seed);return{id:seed,name:name||CLK_NAMES[i%CLK_NAMES.length],seed,kind:CLK.kindOf(r,i),mood:72,energy:70,food:68,social:64,wish:null,wishAt:i?16+r()*20:9+r()*6,careAt:0}},
 kindOf(r,i){if(i===0)return 0;const x=typeof r==='function'?r():r;if(x<.07)return 10;if(x<.11)return 11;if(x<.15)return 12;if(x<.23)return 6;if(x<.31)return 5;if(x<.39)return 3;if(x<.47)return 4;if(x<.55)return 1;if(x<.62)return 2;if(x<.68)return 13;if(x<.73)return 14;if(x<.79)return 7;if(x<.84)return 8;if(x<.88)return 9;if(x<.93)return 15;if(x<.97)return 16;return 0},
 fresh(){const a=CLK.folkNew(0,'Mira');return{v:4,m:0,t:0,n:0,u:{},bld:{},stamps:[],boroughs:0,rushN:0,folk:[a],charm:0,careN:0,wishN:0,awayN:0,seen:Date.now(),log:['Mira is waiting on a blank page.']}},
 load(){const o=LS.get('g_clicker',null);if(!o||typeof o!=='object')return CLK.fresh();
  const S=CLK.fresh();S.m=Math.max(0,+o.m||0);S.t=Math.max(0,+o.t||0);S.n=Math.max(0,+o.n||0);
  S.u={};if(o.u&&typeof o.u==='object')for(const k in o.u){const n=+o.u[k];if(n>0)S.u[k]=n|0}
  S.bld={};if(o.bld&&typeof o.bld==='object')for(const k in o.bld){const n=+o.bld[k];if(n>0)S.bld[k]=n|0}
  for(const k in CLK_OLD)if(CLK.has(S,k)&&!S.bld[CLK_OLD[k]])S.bld[CLK_OLD[k]]=Math.max(1,CLK.has(S,k)>1?1:1);
  if(CLK.has(S,'mail')&&!S.bld.mail)S.bld.mail=1;if(CLK.has(S,'cafe')&&!S.bld.cafe)S.bld.cafe=1;
  S.stamps=Array.isArray(o.stamps)?o.stamps.filter(x=>typeof x==='string'):[];
  S.boroughs=Math.max(0,o.boroughs|0);S.rushN=Math.max(0,o.rushN|0);
  S.charm=Math.max(0,+o.charm||0);S.careN=Math.max(0,o.careN|0);S.wishN=Math.max(0,o.wishN|0);S.awayN=Math.max(0,o.awayN|0);
  S.log=Array.isArray(o.log)?o.log.filter(x=>typeof x==='string').slice(-12):S.log;
  S.seen=+o.seen||Date.now();
  if(Array.isArray(o.folk)&&o.folk.length){S.folk=o.folk.map((f,i)=>CLK.cleanFolk(f,i)).filter(Boolean);if(!S.folk.length)S.folk=[CLK.folkNew(0)]}
  else{const n=Math.max(1,1+Object.values(S.u).reduce((a,v)=>a+(v|0),0));S.folk=[];for(let i=0;i<n;i++)S.folk.push(CLK.folkNew(i,i?CLK_NAMES[i%CLK_NAMES.length]:'Mira'));
   if(n>1)S.log=['The old page kept its people. '+n+' neighbors are still here.']}
  if(!isFinite(S.m))S.m=0;if(!isFinite(S.t))S.t=0;return S},
 cleanFolk(f,i){if(!f||typeof f!=='object')return CLK.folkNew(i);const seed=(+f.seed||(+f.id)|| (i+1)*7919)>>>0;
  return{id:(+f.id||seed)>>>0,name:typeof f.name==='string'&&f.name?f.name.slice(0,16):CLK_NAMES[i%CLK_NAMES.length],seed,kind:ckC(f.kind|0,0,16),
   mood:ckC(+f.mood||70,18,100),energy:ckC(+f.energy||68,18,100),food:ckC(+f.food||66,18,100),social:ckC(+f.social||62,18,100),
   wish:f.wish&&CLK_WISH[f.wish]?f.wish:null,wishAt:Math.max(4,+f.wishAt||16),careAt:Math.max(0,+f.careAt||0)}},
 has:(S,id)=>(S.u&&S.u[id])||0,
 people:S=>S&&Array.isArray(S.folk)&&S.folk.length?S.folk.length:1+(S&&S.u?Object.values(S.u).reduce((a,v)=>a+(+v||0),0):0),
 era(S){const b=id=>CLK.bld(S,id),p=CLK.people(S),c=S.charm||0;
  if(b('bridge')||b('tower')&&b('hall')||p>=36&&c>=80)return 5;
  if(b('transit')||b('hall')||p>=22&&c>=48)return 4;
  if(b('square')||b('park')||b('market')||p>=12&&c>=28)return 3;
  if(b('cottage')||b('cafe')||p>=5&&c>=12)return 2;
  if(b('bench')||b('camp')||b('mail')||c>=3||S.t>=18)return 1;
  return 0},
 price:(S,u)=>{const n=u[8]==='bld'?CLK.bld(S,u[0]):CLK.has(S,u[0]);return Math.ceil(u[3]*Math.pow(u[4],n))},
 owned:(S,u)=>u[8]==='bld'?CLK.bld(S,u[0]):u[8]==='more'?Math.max(0,CLK.people(S)-1):CLK.has(S,u[0]),
 boro:S=>1+(S.boroughs||0)*.28,
 moodAvg(S){const F=S.folk||[];if(!F.length)return .7;return F.reduce((a,f)=>a+(f.mood+f.energy+f.food+f.social)/400,0)/F.length},
 syn(S){let m=1;if(CLK.bld(S,'cafe')&&CLK.bld(S,'mail'))m*=1.16;if(CLK.bld(S,'tower')&&CLK.has(S,'fair'))m*=1.14;if(CLK.has(S,'jobs')&&CLK.people(S)>=12)m*=1.12;if(CLK.bld(S,'park')&&CLK.bld(S,'bench'))m*=1.1;return m},
 all:S=>Math.pow(1.08,CLK.has(S,'fair'))*Math.pow(1.45,CLK.bld(S,'hall'))*Math.pow(1.12,CLK.bld(S,'tower'))*Math.pow(1.16,CLK.bld(S,'bridge'))*CLK.boro(S)*CLK.syn(S)*(0.72+CLK.moodAvg(S)*.5)*(1+(S.charm||0)*.008),
 each:S=>1+CLK.has(S,'jobs'),
 tap:S=>Math.max(.35,CLK.people(S)*(CLK.each(S)+CLK.has(S,'tap')*.55)*CLK.all(S)*.38),
 luck:S=>CLK.has(S,'luck')*.012,
 pays:S=>.018+CLK.bld(S,'mail')*.01+CLK.bld(S,'cafe')*.012+CLK.bld(S,'market')*.014+CLK.bld(S,'post')*.01,
 rushMul:(S,rush)=>rush?1.55:1,
 sec:(S,rush=0)=>(CLK.people(S)*CLK.each(S)*CLK.pays(S)*CLK.all(S)+CLK.has(S,'auto')*CLK.tap(S)*.55)*CLK.rushMul(S,rush),
 add(S,v){S.m+=v;S.t+=v},
 comboMul:c=>1+Math.min(18,c)*.018,
 hit(S,combo,rush){S.n++;const lucky=Math.random()<CLK.luck(S),v=Math.round(CLK.tap(S)*CLK.comboMul(combo)*CLK.rushMul(S,rush)*(lucky?10:1)*100)/100;CLK.add(S,v);return{v,lucky}},
 can(S,u){const n=CLK.owned(S,u);return S.m>=CLK.price(S,u)&&(!u[5]||n<u[5])&&S.t>=(u[6]||0)&&CLK.era(S)>=(u[7]||0)},
 buy(S,u){if(!CLK.can(S,u))return false;S.m-=CLK.price(S,u);
  if(u[8]==='more'){S.folk.push(CLK.folkNew(S.folk.length));S.charm+=1.4;S.log.push(S.folk[S.folk.length-1].name+' moved onto the page.')}
  else if(u[8]==='bld'){S.bld[u[0]]=CLK.bld(S,u[0])+1;S.charm+=1.1+CLK.era(S)*.3;S.log.push('The page gained a '+u[1].toLowerCase()+'.')}
  else S.u[u[0]]=CLK.has(S,u[0])+1;
  if(S.log.length>12)S.log.shift();return true},
 seenUp(S){const L=CLK_UP.filter(u=>CLK.owned(S,u)||S.t>=(u[6]||u[3]*.5)||u[0]==='more'||u[0]==='bench');const n=CLK_UP.find(u=>!L.includes(u));return n?L.concat([n]):L},
 annexOk:S=>CLK.era(S)>=5&&S.t>=8e5&&S.m>=2.4e5,
 annex(S){if(!CLK.annexOk(S))return false;S.m=Math.max(0,S.m-2.4e5);S.boroughs=(S.boroughs||0)+1;S.charm+=8;S.log.push('A new borough unfolds on the paper.');if(S.log.length>12)S.log.shift();return true},
 wishFor(S,f){const era=CLK.era(S),pool=['snack','chat','rest'];if(era>=1)pool.push('coffee','bench');if(CLK.people(S)<8)pool.push('neighbor');if(era>=1)pool.push('shop');if(era>=2)pool.push('park');
  const r=ckRng((f.seed+((S.wishN||0)+1)*17)>>>0);return pool[(r()*pool.length)|0]},
 care(S,f,act){if(!f)return null;const now=Date.now();if(f.careAt&&now-f.careAt<900&&act!=='wish')return{wait:1};
  let v=0,note='';
  if(act==='hi'){f.social=ckC(f.social+14,18,100);f.mood=ckC(f.mood+8,18,100);v=2.4+CLK.era(S)*.6;note=f.name+' waved back.'}
  else if(act==='feed'){f.food=ckC(f.food+18,18,100);f.mood=ckC(f.mood+6,18,100);v=3.1+CLK.bld(S,'cafe')*1.4;note=f.name+' took a snack.'}
  else if(act==='cozy'){f.energy=ckC(f.energy+16,18,100);f.mood=ckC(f.mood+7,18,100);v=2.6+CLK.bld(S,'bench')*.8;note=f.name+' settled in.'}
  else if(act==='wish'){if(!f.wish)return{none:1};const W=CLK_WISH[f.wish];
   if(W.bld&&!CLK.bld(S,W.bld)&&!(W.bld==='cafe'&&CLK.has(S,'cafe')))return{need:W.t,bld:W.bld};
   if(W.up==='more'&&CLK.people(S)<2)return{need:'a neighbor',up:'more'};
   f[W.need]=ckC(f[W.need]+20,18,100);f.mood=ckC(f.mood+12,18,100);v=8+CLK.era(S)*2.2;note=f.name+' got '+W.t+'.';f.wish=null;f.wishAt=22+ckHash(f.seed,S.wishN+3)*20;S.wishN=(S.wishN||0)+1}
  else return null;
  f.careAt=now;S.careN=(S.careN||0)+1;S.charm=+(S.charm+0.35).toFixed(2);CLK.add(S,v);S.log.push(note);if(S.log.length>12)S.log.shift();return{v,note}},
 tickFolk(S,dt){const F=S.folk;if(!F)return;for(const f of F){
   f.mood=ckC(f.mood-dt*.18,28,100);f.energy=ckC(f.energy-dt*.22,28,100);f.food=ckC(f.food-dt*.26,28,100);f.social=ckC(f.social-dt*.16,28,100);
   if(CLK.bld(S,'bench'))f.energy=ckC(f.energy+dt*.04,28,100);if(CLK.bld(S,'cafe'))f.food=ckC(f.food+dt*.05,28,100);if(CLK.people(S)>1)f.social=ckC(f.social+dt*.03,28,100);
   f.wishAt-=dt;if(!f.wish&&f.wishAt<=0){f.wish=CLK.wishFor(S,f);f.wishAt=26+ckHash(f.seed,S.n+9)*18}}},
 away(S){const now=Date.now(),gap=Math.max(0,now-(S.seen||now));S.seen=now;if(gap<90e3)return null;
  const hrs=Math.min(8,gap/36e5),pay=CLK.sec(S)*hrs*3600*.42;if(pay>0)CLK.add(S,pay);
  for(const f of S.folk){f.mood=ckC(f.mood-hrs*1.4,42,100);f.energy=ckC(48+f.energy*.4,42,100);f.food=ckC(f.food-hrs*2.1,40,100);f.social=ckC(f.social-hrs*1.1,42,100);
   if(!f.wish&&Math.random()<.55)f.wish=CLK.wishFor(S,f)}
  S.awayN=(S.awayN||0)+1;const who=S.folk[0]?S.folk[0].name:'Someone';
  const note=hrs<1?who+' kept the page company while you were gone.':who+' left a note: the town lived on, and '+CLK.cash(pay)+' found its way home.';
  S.log.push(note);if(S.log.length>12)S.log.shift();return{pay,note,hrs}},
 num(v){v=Math.floor(Math.max(0,+v||0));if(v<1e6)return v.toLocaleString('en-US');const U=['M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'],i=Math.min(U.length-1,Math.floor(Math.log10(v)/3+1e-9)-2),x=Math.floor(v/Math.pow(10,(i+2)*3)*100+1e-6)/100;return x>=1000?v.toExponential(2).replace('e+','e'):(x>=100?Math.floor(x):x>=10?(Math.floor(x*10)/10).toFixed(1):x.toFixed(2))+U[i]},
 cash(v){v=Math.max(0,+v||0);if(v<10)return'$'+(Math.floor(v*100+1e-9)/100).toFixed(2);if(v<1000){const n=Math.floor(v*100+1e-9)/100;return'$'+(n%1?n.toFixed(2):Math.floor(n).toLocaleString('en-US'))}return'$'+CLK.num(v)}};
CLK.bld=(S,id)=>{if(!S)return 0;const n=(S.bld&&S.bld[id])||0;if(n)return n;for(const k in CLK_OLD)if(CLK_OLD[k]===id&&S.u&&S.u[k])return 1;if(id==='mail'&&S.u&&S.u.mail)return 1;if(id==='cafe'&&S.u&&S.u.cafe)return 1;return 0};

/* ---- ink figures: feet at 0,0, about 100 tall, looking right ---- */
const CK_INK='#1a1814',CK_PAPER='#f3efe6';
function ckBrush(c,x0,y0,x1,y1,x2,y2,w0,w1){c.fillStyle=CK_INK;const n=14;for(let i=0;i<=n;i++){const t=i/n,u=1-t,x=u*u*x0+2*u*t*x1+t*t*x2,y=u*u*y0+2*u*t*y1+t*t*y2,w=w0+(w1-w0)*t;c.beginPath();c.ellipse(x,y,w*.55,w*.4,Math.atan2((2*u*(y1-y0)+2*t*(y2-y1)),(2*u*(x1-x0)+2*t*(x2-x1))||1),0,6.283);c.fill()}}
function ckLine(c,x0,y0,x1,y1,w0,w1){ckBrush(c,x0,y0,(x0+x1)/2,(y0+y1)/2,x1,y1,w0,w1==null?w0:w1)}
function ckHead(c,hx,hy,hair){c.fillStyle=CK_INK;c.beginPath();c.ellipse(hx,hy,7.8,9.1,.06,0,6.283);c.fill();
  if(hair===1){c.beginPath();c.ellipse(hx-1.4,hy-6.8,8.1,4.4,-.12,0,6.283);c.fill();c.beginPath();c.ellipse(hx-7,hy+.6,2.5,5.4,.22,0,6.283);c.fill()}
  else if(hair===2){c.beginPath();c.moveTo(hx-7.6,hy-.6);c.quadraticCurveTo(hx-8.8,hy-13.2,hx,hy-12.2);c.quadraticCurveTo(hx+8.6,hy-13,hx+7.8,hy);c.quadraticCurveTo(hx+2.8,hy-6.2,hx,hy-5.6);c.quadraticCurveTo(hx-3.8,hy-6.4,hx-7.6,hy-.6);c.fill();c.beginPath();c.ellipse(hx+7.1,hy+3.8,2.6,6.4,-.2,0,6.283);c.fill()}
  else if(hair===3){c.beginPath();c.ellipse(hx,hy-7.8,7,4,0,Math.PI,0);c.fill();c.beginPath();c.arc(hx-.4,hy-13.4,3.4,0,6.283);c.fill()}
  else if(hair===4){c.beginPath();c.moveTo(hx-7.8,hy);c.quadraticCurveTo(hx-1.8,hy-13.4,hx+8,hy-1.6);c.lineTo(hx+6.6,hy+2);c.quadraticCurveTo(hx,hy-5,hx-7.8,hy);c.fill()}}
function ckHat(c,hx,hy,kind){c.strokeStyle=CK_INK;c.lineCap='round';c.lineJoin='round';
  if(kind===1){c.lineWidth=2.6;c.beginPath();c.ellipse(hx+.2,hy-8.8,12.6,2.7,0,0,6.283);c.stroke();c.beginPath();c.moveTo(hx-6.8,hy-9);c.quadraticCurveTo(hx-5.4,hy-18,hx+1.2,hy-18.4);c.quadraticCurveTo(hx+7.2,hy-17,hx+6.6,hy-9);c.stroke()}
  else if(kind===2){c.lineWidth=2.7;c.beginPath();c.moveTo(hx-8.6,hy-7.6);c.quadraticCurveTo(hx,hy-8.4,hx+9,hy-7.4);c.lineTo(hx+6.6,hy-15);c.quadraticCurveTo(hx,hy-16.2,hx-6.2,hy-14.6);c.closePath();c.stroke();c.beginPath();c.moveTo(hx-11.4,hy-7.3);c.quadraticCurveTo(hx,hy-6.6,hx+11.6,hy-7.3);c.stroke()}
  else{c.lineWidth=2.4;c.beginPath();c.ellipse(hx,hy-8.4,10.6,2.5,0,0,6.283);c.stroke();c.beginPath();c.moveTo(hx-6,hy-8.4);c.quadraticCurveTo(hx,hy-17,hx+6.2,hy-8.4);c.stroke()}}
function ckBag(c,x,y,kind){c.strokeStyle=CK_INK;c.lineWidth=2.2;c.lineCap='round';c.lineJoin='round';
  if(kind==='brief'){c.beginPath();c.moveTo(x,y+1);c.quadraticCurveTo(x+7,y-.4,x+14.6,y+.6);c.lineTo(x+14.2,y+11.2);c.quadraticCurveTo(x+7,y+12,x+.3,y+11);c.closePath();c.stroke();c.beginPath();c.moveTo(x+4.2,y);c.quadraticCurveTo(x+7.2,y-5.4,x+10.4,y);c.stroke()}
  else if(kind==='shop'){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6.2,y+1.2,x+12.6,y);c.lineTo(x+11.2,y+14.8);c.quadraticCurveTo(x+6,y+16,x+1.1,y+14.4);c.closePath();c.stroke();c.beginPath();c.moveTo(x+2.2,y);c.quadraticCurveTo(x+6.2,y-6.4,x+10.4,y);c.stroke()}
  else if(kind==='case'){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6.6,y-.6,x+13.4,y+.4);c.lineTo(x+13,y+17.2);c.quadraticCurveTo(x+6.4,y+18,x+.2,y+16.8);c.closePath();c.stroke();ckLine(c,x+6.6,y,x+6.6,y-12,2.1,1.5);c.beginPath();c.arc(x+3.2,y+18.8,1.7,0,6.283);c.stroke();c.beginPath();c.arc(x+10.2,y+18.8,1.7,0,6.283);c.stroke()}
  else{c.beginPath();c.moveTo(x,y+2);c.quadraticCurveTo(x+5.4,y-1.2,x+10.8,y+2.2);c.quadraticCurveTo(x+11.4,y+9,x+10,y+14.4);c.quadraticCurveTo(x+5.2,y+16.2,x+.3,y+14);c.closePath();c.stroke()}}
function ckDog(c,ph){const b=Math.sin(ph*2)*1.1;c.fillStyle=CK_INK;c.strokeStyle=CK_INK;c.lineCap='round';
  c.beginPath();c.ellipse(27.4,-8.2+b,8.4,4.1,.08,0,6.283);c.fill();
  c.beginPath();c.ellipse(35.6,-12+b,4.3,3.4,.22,0,6.283);c.fill();
  ckLine(c,37.8,-13.4+b,41.6,-16.4+b,1.8,1);
  ckBrush(c,19.4,-8.4+b,13.8,-14.2+b,16.2,-21+b,2.3,1.1);
  ckLine(c,22.6,-4.4,21.2,0,2.1,1.2);ckLine(c,31,-4.4,32.4,0,2.1,1.2);
  ckBrush(c,11.2,-46.5,18.4,-28,26.8,-12.6+b,1.7,1.2)}
function ckLegs(c,ph,dress,idle){const sw=idle?.1:Math.sin(ph),sw2=idle?-.08:Math.sin(ph+Math.PI),lift=p=>idle?0:Math.max(0,Math.cos(p))*6.4;
  if(dress){
    ckBrush(c,-10.5,-51,-16.8,-32,-18.6,-15.5,5.8,3.1);ckBrush(c,11.2,-51,17.4,-32,19.2,-15.5,5.6,3);
    ckBrush(c,-17.4,-16.2,-1,-11.2,18,-16,3.2,3.2);
    ckBrush(c,-4.2,-14.5,-5.4+sw2*5,-8,-6.2+sw2*7,-1.1-lift(ph+Math.PI),3.3,2);
    ckBrush(c,4.8,-14.5,5.8+sw*5,-8,6.8+sw*7,-1.1-lift(ph),3.3,2);return}
  const L=(x,front)=>{const s=front?sw:sw2,X=x+s*11.5,Y=-1.2-lift(front?ph:ph+Math.PI);
    ckBrush(c,x,-47.5,x+s*4.2,-24,X,Y,5.8,2.5);
    ckBrush(c,X,Y,X+(front?3.6:-3.2),Y+.4,X+(front?8.2:-7.2),Y+.1,2.6,1.5)};
  L(-4.4,0);L(5,1)}
function ckBody(c,kind,bob){const y=bob;
  if(kind===2||kind===11){
    ckBrush(c,-8.2,-75+y,-11.4,-63+y,-10.2,-51+y,5.6,4.1);
    ckBrush(c,9.4,-75+y,12.2,-63+y,11.2,-51+y,5.4,4);
    ckBrush(c,-8,-75+y,0.6,-77.2+y,9.2,-75+y,4.6,4.6);return}
  if(kind===1||kind===13){
    ckBrush(c,-12.2,-77+y,-16.2,-58+y,-14.4,-33.5+y,6.6,4.4);
    ckBrush(c,13.2,-77+y,16.8,-58+y,15,-33.5+y,6.4,4.3);
    ckBrush(c,-12,-77+y,.4,-79+y,12.8,-77+y,5.2,5.2);
    ckBrush(c,-13.6,-34.5+y,0,-32.2+y,14.2,-34.5+y,3.5,3.5);
    ckLine(c,.5,-73+y,.2,-37+y,2.1,1.6);return}
  ckBrush(c,-10.2,-76+y,-13.1,-61+y,-11.2,-47.5+y,5.9,4.1);
  ckBrush(c,11.2,-76+y,13.8,-61+y,12,-47.5+y,5.7,4);
  ckBrush(c,-9.8,-76+y,.6,-78+y,10.6,-76+y,4.8,4.8)}
function ckArm(c,x,y,mx,my,x2,y2,w=3.9){ckBrush(c,x,y,mx,my,x2,y2,w,w*.58)}
function ckOne(c,ph,kind,opt={}){const idle=!!opt.idle,bob=idle?Math.sin(ph)*.65:-Math.abs(Math.cos(ph))*2.2,hair=opt.hair??(kind%5),dress=kind===2||kind===11,pose=opt.pose??kind;
  ckLegs(c,ph,dress,idle||pose===7||pose===8||pose===9||pose===15);ckBody(c,kind,bob);
  const hx=1.2,hy=-89+bob,ay=-69+bob;
  if(pose===7){ckArm(c,-11.2,ay,-16.5,-58+bob,-15.2,-48+bob);ckArm(c,12,ay-1,18.5,-80+bob,15.8,-93+bob+Math.sin(ph*2)*2.6,3.7)}
  else if(pose===8){ckArm(c,-11.2,ay,-16,-58+bob,-14.6,-49+bob);ckArm(c,11.4,ay,17.2,-78+bob,8.2,-86.5+bob,3.6)}
  else if(pose===9){ckArm(c,-11.2,ay,-21,-60+bob,-12.4,-50.5+bob);ckArm(c,12,ay,21.6,-60+bob,13,-50.5+bob)}
  else if(pose===15){ckArm(c,-10.6,ay,-2,-57+bob,10.4,-60.5+bob);ckArm(c,11.6,ay,2.4,-55+bob,-9.2,-58.5+bob)}
  else if(pose===16){ckArm(c,-11.2,ay,-16,-58+bob,-14.8,-48.5+bob);ckArm(c,12,ay,17.4,-81+bob,9.6,-91+bob,3.6)}
  else{const a=idle?.1:Math.sin(ph)*.5;ckArm(c,-11.2,ay,-15.8-a*6,-58+bob,-14.2-a*9,-47.5+bob+a*3);ckArm(c,12,ay,16.4+a*6,-58+bob,15.2+a*9,-47.5+bob-a*3)}
  ckHead(c,hx,hy,hair);if(kind===1)ckHat(c,hx,hy,1);if(kind===13)ckHat(c,hx,hy,2);if(kind===5||kind===16)ckHat(c,hx,hy,3);
  if(kind===3)ckBag(c,16.8,-51+bob,'brief');if(kind===4){ckBag(c,16.2,-49+bob,'shop');ckBag(c,-28.5,-47+bob,'shop')}
  if(kind===5)ckBag(c,18,-27.5+bob,'case');if(kind===14)ckBag(c,-17.4,-68+bob,'pack');if(kind===6)ckDog(c,ph)}
function ckPerson(c,ph,kind,idle){c.save();
  if(kind===10){c.save();c.translate(-16,0);ckOne(c,ph,0,{hair:1,pose:0});c.restore();c.save();c.translate(17,0);ckOne(c,ph+.35,2,{hair:2,pose:0});c.restore();ckBrush(c,-2.4,-58.5,6.2,-53.2,14.2,-58.2,2.7,2.3)}
  else if(kind===11){c.save();c.translate(-12,0);ckOne(c,ph,1,{idle:1,hair:0,pose:0});c.restore();c.save();c.translate(13,0);c.scale(-1,1);ckOne(c,ph+1,2,{idle:1,hair:2,pose:0});c.restore();ckBrush(c,-6.2,-63,0.4,-55.5,8.4,-62.5,2.9,2.4)}
  else if(kind===12){c.save();c.translate(-16,0);ckOne(c,ph,0,{idle:1,hair:4,pose:8});c.restore();c.save();c.translate(17,0);c.scale(-1,1);ckOne(c,ph+.7,2,{idle:1,hair:3,pose:9});c.restore()}
  else ckOne(c,ph,kind,{idle:idle||kind===7||kind===8||kind===9||kind===15,hair:kind%5,pose:kind});
  c.restore()}
const CK_IDLE=new Set([7,8,9,11,12,15]);

function ckInk(c,a){c.strokeStyle='rgba(26,24,20,'+a+')';c.fillStyle='rgba(26,24,20,'+a+')';c.lineWidth=1.35;c.lineCap='round';c.lineJoin='round'}
function ckHouse(c,x,y,s,kind){ckInk(c,.62);c.beginPath();
  if(kind==='cot'){c.moveTo(x-10*s,y);c.lineTo(x-10*s,y-12*s);c.lineTo(x,y-20*s);c.lineTo(x+10*s,y-12*s);c.lineTo(x+10*s,y);c.closePath();c.stroke();c.beginPath();c.moveTo(x-2.4*s,y);c.lineTo(x-2.4*s,y-7*s);c.lineTo(x+2.4*s,y-7*s);c.lineTo(x+2.4*s,y);c.stroke()}
  else if(kind==='shop'){c.strokeRect(x-12*s,y-14*s,24*s,14*s);c.beginPath();c.moveTo(x-13*s,y-14*s);c.lineTo(x,y-20*s);c.lineTo(x+13*s,y-14*s);c.stroke();c.strokeRect(x-4*s,y-8*s,8*s,8*s)}
  else if(kind==='hall'){c.strokeRect(x-16*s,y-16*s,32*s,16*s);c.beginPath();c.moveTo(x-18*s,y-16*s);c.lineTo(x,y-26*s);c.lineTo(x+18*s,y-16*s);c.stroke();c.beginPath();c.moveTo(x,y-26*s);c.lineTo(x,y-32*s);c.stroke()}
  else{c.strokeRect(x-8*s,y-18*s,16*s,18*s);c.beginPath();c.moveTo(x-9*s,y-18*s);c.lineTo(x+9*s,y-18*s);c.stroke()}}
function ckTown(c,S,w,h){const era=CLK.era(S),b=id=>CLK.bld(S,id),s=Math.min(w,h)/420;
  ckInk(c,.18);if(era>=1){c.beginPath();c.moveTo(16,20);c.lineTo(26,20);c.moveTo(16,20);c.lineTo(16,30);c.moveTo(w-16,20);c.lineTo(w-26,20);c.moveTo(w-16,20);c.lineTo(w-16,30);c.stroke()}
  if(b('camp')){ckInk(c,.7);c.beginPath();c.moveTo(w*.12,h*.78);c.lineTo(w*.16,h*.70);c.lineTo(w*.20,h*.78);c.closePath();c.stroke();c.beginPath();c.moveTo(w*.16,h*.78);c.lineTo(w*.16,h*.73);c.stroke()}
  if(b('bench')){ckInk(c,.7);const x=w*.5,y=h*.8;c.beginPath();c.moveTo(x-16*s,y-6*s);c.lineTo(x+16*s,y-6*s);c.moveTo(x-14*s,y-6*s);c.lineTo(x-14*s,y);c.moveTo(x+14*s,y-6*s);c.lineTo(x+14*s,y);c.moveTo(x-16*s,y-11*s);c.lineTo(x+16*s,y-11*s);c.stroke()}
  if(b('mail')){ckInk(c,.7);const x=w*.78,y=h*.76;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-16*s);c.stroke();c.strokeRect(x-5*s,y-22*s,12*s,8*s)}
  const nCot=b('cottage');for(let i=0;i<nCot;i++)ckHouse(c,w*(.14+i*.12),h*(.34+(i%2)*.04),s*(.9+i*.04),'cot');
  if(b('cafe'))ckHouse(c,w*.84,h*.38,s*1.05,'shop');
  if(b('square')){ckInk(c,.55);c.beginPath();c.ellipse(w*.5,h*.46,18*s,8*s,0,0,6.283);c.stroke();c.beginPath();c.moveTo(w*.5,h*.46);c.lineTo(w*.5,h*.40);c.stroke();c.beginPath();c.arc(w*.5,h*.392,3.2*s,0,6.283);c.stroke()}
  if(b('post'))ckHouse(c,w*.28,h*.30,s,'hall');
  if(b('park')){ckInk(c,.58);for(const[px,py]of[[.18,.52],[.24,.56],[.72,.54]]){c.beginPath();c.moveTo(w*px,h*py);c.lineTo(w*px,h*py-16*s);c.stroke();c.beginPath();c.ellipse(w*px,h*py-20*s,7*s,9*s,0,0,6.283);c.stroke()}}
  if(b('market')){ckInk(c,.6);for(let i=0;i<3;i++){const x=w*(.58+i*.08),y=h*.62;c.beginPath();c.moveTo(x-8*s,y);c.lineTo(x-8*s,y-10*s);c.lineTo(x+8*s,y-10*s);c.lineTo(x+8*s,y);c.stroke();c.beginPath();c.moveTo(x-10*s,y-10*s);c.lineTo(x,y-15*s);c.lineTo(x+10*s,y-10*s);c.stroke()}}
  const homes=b('homes');for(let i=0;i<homes*2;i++)ckHouse(c,w*(.1+(i%6)*.07),h*(.22+(i>5?.06:0)),s*.72,i%2?'flat':'cot');
  if(b('transit')){ckInk(c,.45);c.beginPath();c.moveTo(w*.08,h*.58);c.lineTo(w*.92,h*.58);c.stroke();c.setLineDash([5,6]);c.beginPath();c.moveTo(w*.08,h*.595);c.lineTo(w*.92,h*.595);c.stroke();c.setLineDash([]);c.strokeRect(w*.46,h*.55,18*s,10*s)}
  if(b('hall'))ckHouse(c,w*.5,h*.26,s*1.15,'hall');
  if(b('tower')){ckInk(c,.62);const x=w*.62,y=h*.28;c.strokeRect(x-5*s,y-28*s,10*s,28*s);c.beginPath();c.arc(x,y-32*s,6*s,0,6.283);c.stroke();c.beginPath();c.moveTo(x,y-32*s);c.lineTo(x,y-35*s);c.moveTo(x,y-32*s);c.lineTo(x+3*s,y-31*s);c.stroke()}
  if(b('bridge')||era>=5){ckInk(c,.5);c.beginPath();c.moveTo(w*.08,h*.2);c.quadraticCurveTo(w*.22,h*.14,w*.36,h*.2);c.stroke();c.beginPath();c.moveTo(w*.08,h*.2);c.lineTo(w*.08,h*.24);c.moveTo(w*.36,h*.2);c.lineTo(w*.36,h*.24);c.stroke()}
  if(era>=5){for(let i=0;i<7;i++)ckHouse(c,w*(.08+i*.12),h*.18,s*.62,i%3?'flat':'cot')}}
function ckWish(c,x,y,kind,s){ckInk(c,.82);c.beginPath();c.ellipse(x,y,11*s,9*s,0,0,6.283);c.stroke();c.beginPath();c.moveTo(x-2*s,y+8*s);c.lineTo(x,y+13*s);c.lineTo(x+3*s,y+8*s);c.stroke();
  const ic=CLK_WISH[kind]&&CLK_WISH[kind].icon;c.lineWidth=1.2;
  if(ic==='cup'){c.strokeRect(x-3.2*s,y-3*s,6.2*s,5.4*s);c.beginPath();c.arc(x+4.2*s,y-.4*s,1.8*s,-1.2,1.2);c.stroke()}
  else if(ic==='chat'){c.beginPath();c.ellipse(x,y-.4*s,4.2*s,3.2*s,0,0,6.283);c.stroke()}
  else if(ic==='bench'){c.beginPath();c.moveTo(x-4*s,y);c.lineTo(x+4*s,y);c.moveTo(x-3*s,y);c.lineTo(x-3*s,y+3*s);c.moveTo(x+3*s,y);c.lineTo(x+3*s,y+3*s);c.stroke()}
  else if(ic==='folk'){c.beginPath();c.arc(x,y-2.2*s,2.1*s,0,6.283);c.stroke();c.beginPath();c.moveTo(x,y);c.lineTo(x,y+3.4*s);c.stroke()}
  else if(ic==='shop'){c.strokeRect(x-3.6*s,y-1.4*s,7.2*s,5*s);c.beginPath();c.moveTo(x-4.2*s,y-1.4*s);c.lineTo(x,y-4.4*s);c.lineTo(x+4.2*s,y-1.4*s);c.stroke()}
  else if(ic==='tree'){c.beginPath();c.moveTo(x,y+3.4*s);c.lineTo(x,y-1*s);c.stroke();c.beginPath();c.ellipse(x,y-2.6*s,3.2*s,3.6*s,0,0,6.283);c.stroke()}
  else{c.beginPath();c.arc(x,y,2.4*s,0,6.283);c.stroke()}}

function CityClicker(){const R=document.documentElement,S=CLK.load();R.classList.add('clon','ckw');setTop('City Clicker',menu,'Menu');scrollTo(0,0);
 app.innerHTML=`<div class="ptx"><div class="ptx-f" id="ckf"><canvas aria-hidden="true"></canvas>
  <div class="ptx-i"><div><small id="cke"></small><b id="ckm">$0.00</b></div><div class="r"><b id="ckn"></b><small id="cks"></small></div></div>
  <div class="ptx-b" id="ckb" hidden></div><div class="ptx-k" id="ckk" hidden></div>
  <div class="ptx-care" id="ckcare" hidden></div></div>
  <div class="ptx-x" id="ckx" hidden></div><div class="ptx-u" id="cku"></div></div>`;
 const W=app.querySelector('.ptx'),F=$('#ckf'),cv=F.querySelector('canvas'),x=cv.getContext('2d'),U=$('#cku'),Xban=$('#ckx'),Care=$('#ckcare');
 let w=0,h=0,dpr=1,raf=0,last=0,over=false,shown=S.m,P=[],saveT=0,key='',txt={},combo=0,comboT=0,play=0,rush=0,rushWait=64,sel=null,stampQ=[],dabs=[],steps=[],awayNote=null;
 const cleanFns=[],put=(e,k,t)=>{if(txt[k]!==t){txt[k]=t;e.textContent=t}},save=()=>{S.seen=Date.now();LS.set('g_clicker',S)};
 const size=()=>{W.style.height=innerHeight-topb.offsetHeight+'px';const w0=w,h0=h;w=F.clientWidth;h=F.clientHeight;if(w===w0&&h===h0)return;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';if(h0)P.forEach(p=>{p.x=ckC(p.x*w/w0,8,w-8);p.y=ckC(p.y*h/h0,h*.28,h-10);p.tx=ckC(p.tx*w/w0,16,w-16);p.ty=ckC(p.ty*h/h0,h*.3,h-16)})};
 const tall=()=>{const pop=Math.max(1,CLK.people(S)),base=w<500?44:50;return Math.max(22,Math.min(base,h*.12)*Math.pow(pop,-.09))};
 const visN=()=>Math.min(CLK.people(S),w<500?40:58);
 const folkOf=id=>S.folk.find(f=>f.id===id);
 function bounds(){return{l:18,r:w-18,t:h*.30,b:h-14}}
 function pickTarget(p){const B=bounds(),r=ckRng((p.seed+((p.trips=(p.trips||0)+1)*19))>>>0);p.tx=B.l+r()*(B.r-B.l);p.ty=B.t+r()*(B.b-B.t);p.mode='walk';p.modeT=3.4+r()*4.8}
 function spawnWalker(f,inside){const B=bounds(),r=ckRng(f.seed),p={id:f.id,seed:f.seed,x:inside?B.l+r()*(B.r-B.l):(r()<.5?B.l:B.r),y:B.t+r()*(B.b-B.t),vx:0,vy:0,tx:0,ty:0,dir:r()<.5?1:-1,face:1,ph:r()*6.283,k:f.kind,s:.92+ckHash(f.seed,3)*.12,idle:0,mode:'walk',modeT:2+r()*3,trips:0,depth:.28+r()*.62,hair:(ckHash(f.seed,5)*5)|0};p.face=p.dir;pickTarget(p);if(!inside){p.x=p.tx<p.x?B.r+8:B.l-8}P.push(p);return p}
 function syncCrowd(inside){const want=visN(),have=new Set(P.map(p=>p.id)),need=S.folk.slice(0,want);
  for(const f of need)if(!have.has(f.id))spawnWalker(f,inside);
  if(P.length>want)P=P.filter(p=>need.some(f=>f.id===p.id)).slice(0,want);
  F.dataset.vis=String(P.length);F.dataset.people=String(CLK.people(S));F.dataset.era=String(CLK.era(S));F.dataset.circle='0'}
 function walk(dt){const B=bounds(),step=Math.min(dt,.05);let left=dt;while(left>1e-4){const d=Math.min(step,left);left-=d;
  for(const p of P){const f=folkOf(p.id);p.modeT-=d;
   if(p.mode!=='walk'&&p.modeT<=0){if(f&&!f.wish&&ckHash(p.seed,p.trips+4)<.28){p.mode=ckHash(p.seed,p.trips+8)<.5?'wave':'rest';p.modeT=1.4+ckHash(p.seed,p.trips+2)*1.8;p.idle=1}else pickTarget(p)}
   if(p.mode==='walk'&&Math.hypot(p.tx-p.x,p.ty-p.y)<10){p.mode='rest';p.modeT=1.1+ckHash(p.seed,p.trips)*2.2;p.idle=1}
   let ax=0,ay=0;if(p.mode==='walk'){const dx=p.tx-p.x,dy=p.ty-p.y,L=Math.hypot(dx,dy)||1,spd=14+p.depth*10+(rush?4:0);ax=dx/L*spd;ay=dy/L*spd*.72}
   const m=18;if(p.x<B.l+m)ax+=(B.l+m-p.x)*3.2;if(p.x>B.r-m)ax-=(p.x-(B.r-m))*3.2;if(p.y<B.t+m)ay+=(B.t+m-p.y)*3.2;if(p.y>B.b-m)ay-=(p.y-(B.b-m))*3.2;
   const ease=p.mode==='walk'?3.4:6.2;p.vx+=(ax-p.vx)*Math.min(1,d*ease);p.vy+=(ay-p.vy)*Math.min(1,d*ease);
   if(p.mode!=='walk'){p.vx*=Math.pow(.08,d);p.vy*=Math.pow(.08,d);p.idle=1}else p.idle=Math.hypot(p.vx,p.vy)<3.2?1:0;
   p.x+=p.vx*d;p.y+=p.vy*d;p.x=ckC(p.x,B.l-6,B.r+6);p.y=ckC(p.y,B.t-4,B.b+2);
   const spd=Math.hypot(p.vx,p.vy);p.ph+= (p.idle?.7:spd*.085)*d*6.1;
   if(p.vx>5)p.dir=1;else if(p.vx<-5)p.dir=-1;p.face+=(p.dir-p.face)*Math.min(1,d*8);
   if(!p.idle){const beat=Math.floor(p.ph/Math.PI);if(beat!==p.step){p.step=beat;if(steps.length<40)steps.push({x:p.x+(p.dir>0?3:-3),y:p.y+1,t:play,s:.45+p.depth*.4})}}}
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],dx=b.x-a.x,dy=b.y-a.y,gap=tall()*(a.k>=10||b.k>=10?.9:.62);const dist=Math.hypot(dx,dy);if(dist>0&&dist<gap){const push=(gap-dist)/gap*18;a.vx-=dx/dist*push*d*8;a.vy-=dy/dist*push*d*6;b.vx+=dx/dist*push*d*8;b.vy+=dy/dist*push*d*6;
    if(a.mode==='rest'&&b.mode==='rest'&&dist<gap*1.15&&ckHash(a.seed,b.seed|0)<.02){a.mode=b.mode='chat';a.modeT=b.modeT=1.8;a.dir=dx>=0?1:-1;b.dir=-a.dir}}}}
  CLK.tickFolk(S,dt)}
 function drawPaper(){x.fillStyle=CK_PAPER;x.fillRect(0,0,w,h);ckTown(x,S,w,h);
  for(let i=steps.length-1;i>=0;i--){const s=steps[i],age=play-s.t;if(age>1.6){steps.splice(i,1);continue}x.fillStyle=`rgba(26,24,20,${.08*(1-age/1.6)})`;x.beginPath();x.ellipse(s.x,s.y,4.4*s.s,1.5*s.s,0,0,6.283);x.fill()}
  for(let i=dabs.length-1;i>=0;i--){const d=dabs[i],age=play-d.t;if(age>.85){dabs.splice(i,1);continue}const u=age/.85,r=5+u*18;x.strokeStyle=`rgba(26,24,20,${.55*(1-u)})`;x.lineWidth=1.6;x.beginPath();x.arc(d.x,d.y,r,0,6.283);x.stroke();x.fillStyle=`rgba(26,24,20,${.42*(1-u)})`;x.beginPath();x.ellipse(d.x,d.y,4.2*(1-u*.4),3*(1-u*.4),.4,0,6.283);x.fill()}}
 function drawPeople(){const list=P.slice().sort((a,b)=>a.y-b.y),sc0=tall();
  for(const p of list){const sc=sc0*p.s*(.78+p.depth*.28)/100,face=Math.abs(p.face)<.18?(p.face<0?-.18:.18):p.face;x.setTransform(sc*face*dpr,0,0,sc*dpr,p.x*dpr,p.y*dpr);ckPerson(x,p.ph,p.k,p.idle||p.mode!=='walk');
   if(sel===p.id){x.setTransform(dpr,0,0,dpr,0,0);ckInk(x,.55);x.setLineDash([3,3]);x.beginPath();x.ellipse(p.x,p.y+2,sc0*.42,sc0*.12,0,0,6.283);x.stroke();x.setLineDash([])}
   const f=folkOf(p.id);if(f&&f.wish){x.setTransform(dpr,0,0,dpr,0,0);ckWish(x,p.x+8,p.y-sc0*p.s*.95,f.wish,Math.max(.72,sc0/36))}}
  x.setTransform(dpr,0,0,dpr,0,0)}
 function draw(){x.setTransform(dpr,0,0,dpr,0,0);drawPaper();drawPeople()}
 function shop(){const L=CLK.seenUp(S),k=L.map(u=>u[0]).join();if(k!==key){const old=new Set(key.split(','));key=k;U.innerHTML=L.map(u=>`<button data-u="${u[0]}"><b>${u[1]}</b><small></small><span><i></i><em></em></span></button>`).join('');size();if(old.size>1||old.has('more'))[...U.children].forEach(e=>{if(!old.has(e.dataset.u))anim(e,[{transform:'translateY(18px) scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:SPR.pop.d,easing:SPR.pop.e})})}
  for(const e of U.children){const u=CLK_UP.find(z=>z[0]===e.dataset.u),n=CLK.owned(S,u),c=CLK.price(S,u),top=u[5]&&n>=u[5],locked=S.t<(u[6]||0)||CLK.era(S)<(u[7]||0),far=!n&&locked,ok=CLK.can(S,u);const v=[ok,top,far,n,c,Math.floor(Math.min(1,S.m/c)*50)].join();if(e._v===v)continue;e._v=v;e.classList.toggle('ok',ok);e.classList.toggle('far',far);e.disabled=!!(top||far);e.style.setProperty('--p',top?0:Math.min(1,S.m/Math.max(1,c)));
   e.children[1].textContent=far?(CLK.era(S)<(u[7]||0)?`Reach ${CLK_ERA[u[7]][1]} to unlock`:`Collect ${CLK.cash(u[6]||u[3]*.5)} to unlock`):u[2];e.querySelector('i').textContent=top?'All of them':CLK.cash(c);e.querySelector('em').textContent=n||''}
  const ax=CLK.annexOk(S);Xban.hidden=!ax;if(ax)Xban.innerHTML=`<button id="ckax"><b>Open a borough</b><small>Keep the town. A new borough adds a permanent lift.</small><i>${CLK.cash(2.4e5)}</i></button>`}
 function paintCare(){const f=sel&&folkOf(sel);if(!f){if(!Care.hidden){Care.hidden=true;Care.innerHTML='';Care._v=''}return}Care.hidden=false;
  const v=[f.id,f.wish||'',Math.round(f.mood),Math.round(f.energy),Math.round(f.food),Math.round(f.social)].join();if(Care._v===v)return;Care._v=v;
  const bar=(k,lab)=>`<i title="${lab}"><b style="width:${Math.round(f[k])}%"></b></i>`;
  Care.innerHTML=`<div class="who"><b>${esc(f.name)}</b><small>${f.wish?('wants '+CLK_WISH[f.wish].t):'out for a walk'}</small></div><div class="nds">${bar('mood','Mood')}${bar('energy','Energy')}${bar('food','Appetite')}${bar('social','Social')}</div><div class="acts"><button data-c="hi">Say hi</button><button data-c="feed">Feed</button><button data-c="cozy">Cozy up</button><button data-c="wish"${f.wish?'':' disabled'}>Fulfill wish</button></div>`}
 function buy(id,e){const u=CLK_UP.find(z=>z[0]===id);if(!CLK.buy(S,u)){buzz('bad');e&&anim(e,{transform:['none','translateX(-5px)','translateX(5px)','translateX(-3px)','none']},{duration:240});return false}buzz('ok');e&&anim(e,{transform:['scale(.94)','scale(1.02)','scale(1)']},{duration:SPR.pop.d,easing:SPR.pop.e});syncCrowd(false);shop();nums(0);checkStamps();save();return true}
 {let ht=0,rp=0,sx=0,sy=0,held=false;const stop=()=>{clearTimeout(ht);clearInterval(rp)};U.addEventListener('pointerdown',e=>{const b=e.target.closest('button');stop();held=false;if(!b||b.disabled)return;sx=e.clientX;sy=e.clientY;const id=b.dataset.u;ht=setTimeout(()=>{held=true;rp=setInterval(()=>{const k=U.querySelector(`[data-u="${id}"]`);if(!CLK.can(S,CLK_UP.find(u=>u[0]===id))||!buy(id,k))stop()},120)},380)});U.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>9)stop()});['pointerup','pointercancel','pointerleave'].forEach(t=>U.addEventListener(t,stop));U.addEventListener('contextmenu',e=>e.preventDefault());U.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(held){held=false;return}buy(b.dataset.u,b)});cleanFns.push(stop)}
 Care.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;doCare(b.dataset.c)});
 Xban.addEventListener('click',e=>{if(!e.target.closest('#ckax'))return;showModal(`<h2>Open a borough?</h2><p>The town stays. A borough costs ${CLK.cash(2.4e5)} and leaves a permanent lift.</p><button class="btn" data-m="y">Open it</button><button class="btn alt" data-m="n">Not yet</button>`,{y:()=>{closeModal();if(CLK.annex(S)){shop();nums(0);save();buzz('win');toast('A new borough joins the city')}},n:closeModal})});
 function pop(v,X,Y,lucky){const f=document.createElement('span');f.className='ptx-p'+(lucky?' l':'');f.textContent='+'+CLK.cash(v);f.style.left=X+'px';f.style.top=Y+'px';F.appendChild(f);const d=(Math.random()-.5)*44,a=f.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:0},{transform:`translate(calc(-50% + ${d*.25}px),-95%) scale(${lucky?1.4:1.08})`,opacity:1,offset:.16},{transform:`translate(calc(-50% + ${d}px),${lucky?-280:-220}%) scale(${lucky?1.18:.94})`,opacity:0}],{duration:RM?500:lucky?1150:800,easing:'cubic-bezier(.2,.7,.4,1)'});a.onfinish=()=>f.remove()}
 function hitCanvas(e){const r=F.getBoundingClientRect(),now=performance.now();combo=now-comboT<680?combo+1:1;comboT=now;const k=CLK.hit(S,combo,rush),X=e&&e.clientX?e.clientX-r.left:w/2,Y=e&&e.clientY?e.clientY-r.top:h*.52;buzz(k.lucky||combo>=8?'win':'tap');if(dabs.length<18)dabs.push({x:X,y:Y,t:play});if(F.querySelectorAll('.ptx-p').length<24)pop(k.v,X,Y-18,k.lucky);shown=S.m;nums(0);checkStamps()}
 function doCare(act){const f=folkOf(sel);if(!f)return;const r=CLK.care(S,f,act);if(!r)return;if(r.wait){toast('Give them a moment',800);return}if(r.none){toast('No wish right now',900);return}if(r.need){toast(f.name+' still wants '+r.need,1400);buzz('bad');return}buzz('ok');toast(r.note+' · '+CLK.cash(r.v),1300);const p=P.find(z=>z.id===f.id);if(p){p.mode='wave';p.modeT=1.2;p.idle=1;if(dabs.length<18)dabs.push({x:p.x,y:p.y-tall()*.4,t:play});pop(r.v,p.x,p.y-tall()*.7)}paintCare();nums(0);checkStamps();save()}
 function pickAt(X,Y){const sc=tall();let best=null,bd=1e9;for(const p of P){const f=folkOf(p.id),hx=p.x,hy=p.y-sc*p.s*.45;if(f&&f.wish){const wx=p.x+8,wy=p.y-sc*p.s*.95;if(Math.hypot(X-wx,Y-wy)<16)return{p,wish:1}}
   const d=Math.hypot(X-hx,Y-hy);if(d<sc*.55&&d<bd){bd=d;best=p}}return best?{p:best}:null}
 F.addEventListener('pointerdown',e=>{if(e.target.closest('.ptx-care,.ptx-i'))return;const r=F.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top,hit=pickAt(X,Y);
  if(hit&&hit.wish){sel=hit.p.id;paintCare();doCare('wish');return}
  if(hit){sel=hit.p.id;paintCare();hit.p.mode='wave';hit.p.modeT=1;hit.p.idle=1;buzz('tap');if(dabs.length<18)dabs.push({x:X,y:Y,t:play});return}
  sel=null;paintCare();hitCanvas(e)});
 onKey=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(e.type!=='keyup')hitCanvas(null)}};
 function nums(dt){shown+=(S.m-shown)*(dt?Math.min(1,dt*14):1);if(Math.abs(S.m-shown)<.01)shown=S.m;put($('#ckm'),'m',CLK.cash(shown));put($('#cke'),'e',CLK_ERA[CLK.era(S)][1]+(S.boroughs?` · ${S.boroughs} borough${S.boroughs>1?'s':''}`:''));
  const n=CLK.people(S);put($('#ckn'),'n',n===1?'1 person':`${CLK.num(n)} people`);const s=CLK.sec(S,rush);put($('#cks'),'s',s<10?`$${s.toFixed(2)} a second`:`${CLK.cash(s)} a second`);
  const kb=$('#ckk'),bb=$('#ckb');if(combo>1){kb.hidden=false;kb.textContent='Combo x'+combo}else kb.hidden=true;if(rush>0){bb.hidden=false;bb.textContent='A lively hour on the page'}else bb.hidden=true}
 function checkStamps(quiet){for(const[id,name,ok]of CLK_STAMP)if(ok(S)&&!S.stamps.includes(id)){S.stamps.push(id);if(!quiet)stampQ.push(name)}if(stampQ.length){const n=stampQ.shift();toast('Stamp · '+n,1500);buzz('ok')}}
 function frame(t){if(over)return;raf=requestAnimationFrame(frame);if(document.hidden){last=0;return}const dt=last?Math.min(.08,(t-last)/1000):0;last=t;play+=dt;
  if(rush>0){rush-=dt;if(rush<=0){rush=0;rushWait=52+Math.random()*22}}
  else if((rushWait-=dt)<=0){rush=9;S.rushN=(S.rushN||0)+1;toast('The page feels lively',1400);buzz('win');checkStamps()}
  if(performance.now()-comboT>720)combo=0;
  CLK.add(S,CLK.sec(S,rush)*dt);walk(dt);draw();nums(dt);shop();if(sel)paintCare();if(stampQ.length)checkStamps();if((saveT+=dt)>4){saveT=0;save()}}
 function resetTown(){Object.assign(S,CLK.fresh());P=[];sel=null;syncCrowd(true);shown=0;key='';combo=0;shop();paintCare();nums(0);save();buzz('ok')}
 function menu(){buzz('tap');openMenu(act,`<button data-a="t"><span>Collected so far: ${CLK.cash(S.t)}</span></button><button data-a="l"><span>Town notes</span></button><button data-a="s"><span>Stamps: ${S.stamps.length} of ${CLK_STAMP.length}</span></button><button data-a="r"><span>Reset / New town</span>↺</button>`,{t:closeMenu,l:()=>{closeMenu();showModal(`<h2>Town notes</h2><p>${(S.log||[]).slice().reverse().map(esc).join('<br>')||'The page is quiet.'}</p><button class="btn" data-m="n">Back to the page</button>`,{n:closeModal})},s:()=>{closeMenu();showModal(`<h2>City stamps</h2><p>${S.stamps.length} of ${CLK_STAMP.length} collected.</p><p>${CLK_STAMP.map(z=>S.stamps.includes(z[0])?'✓ '+z[1]:'· '+z[1]).join('<br>')}</p><button class="btn" data-m="n">Back to the page</button>`,{n:closeModal})},r:()=>{closeMenu();showModal(`<h2>Reset / New town?</h2><p>The page goes blank again, with one person and $0. Old towns stay gone.</p><button class="btn" data-m="y">Start a new town</button><button class="btn alt" data-m="n">Keep my city</button>`,{y:()=>{closeModal();resetTown();toast('A blank page, one person')},n:closeModal})}})}
 const vis=()=>{if(document.hidden){save();last=0}else{last=0;const a=CLK.away(S);if(a){awayNote=a;toast(a.note,2200);shown=S.m;nums(0);checkStamps();save()}}},rs=()=>size();document.addEventListener('visibilitychange',vis);addEventListener('pagehide',save);addEventListener('resize',rs);
 cleanup=()=>{over=true;cancelAnimationFrame(raf);save();cleanFns.forEach(f=>f());document.removeEventListener('visibilitychange',vis);removeEventListener('pagehide',save);removeEventListener('resize',rs);closeMenu();onKey=null;R.classList.remove('clon','ckw')};
 awayNote=CLK.away(S);checkStamps(true);shop();size();syncCrowd(true);paintCare();nums(0);if(awayNote)toast(awayNote.note,2200);raf=requestAnimationFrame(frame);
 window.__clkDebug=()=>({vis:P.length,people:CLK.people(S),era:CLK.era(S),circle:!!document.querySelector('.ptx-d'),sel,folk:S.folk.map(f=>({id:f.id,name:f.name,wish:f.wish,mood:f.mood})),pos:P.map(p=>({id:p.id,x:p.x,y:p.y,vx:p.vx,vy:p.vy,mode:p.mode})),m:S.m,t:S.t,bld:{...S.bld},u:{...S.u}})}
