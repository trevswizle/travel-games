/* ==================================================================================
   CITY CLICKER
   Tap the street for taxes. The city is a zoomed-out ink drawing: storefronts, sidewalks, traffic, and a crowd of hand-drawn people.
   Every upgrade still brings one more person. Nothing is earned while the game is closed.
   Old saves keep their money and upgrades. New fields fill in with defaults.
   ================================================================================== */
const CLK_ERA=[
 [0,'Quiet street'],
 [400,'Neighborhood'],
 [18000,'Downtown'],
 [8e5,'Metropolis'],
 [4e7,'Skyline']];
/* [id, name, what it does, first price, climb, max, unlock lifetime, era] */
const CLK_UP=[
 ['more','New neighbor','They brought a plant. And opinions about bins.',18,1.33],
 ['cafe','Corner cafe','People linger. The envelopes get heavier.',90,1.72,0,40],
 ['tap','Quicker finger','The stamp pad barely has time to cool.',240,2.85,0,80],
 ['mail','Tax letters','Very polite. Very frequent.',420,2.08,0,160],
 ['bike','Bike lane','Faster errands. Fatter envelopes.',1100,2.2,8,400],
 ['auto','Tax collector','Walks the block so your thumb can rest.',4800,2.52,0,1800],
 ['jobs','Better jobs','Everyone is worth a dollar more.',22000,3.45,0,8000],
 ['stall','Night stall','Rush hour hangs around for one more song.',36000,2.35,10,12000],
 ['luck','Lucky audit','Some taps come back tenfold.',9e4,3.85,10,4e4],
 ['fair','Street fair','The whole city pays a little extra.',28e4,2.18,12,12e4],
 ['tower','Clock tower','Downtown looks official. The bells keep time.',7e5,3.1,6,28e4,2],
 ['hall','Bigger city hall','The stamp gets a second floor.',45e5,18,8,16e5,2],
 ['bridge','River bridge','A landmark with the soul of a toll booth.',22e6,4.4,5,8e6,3]];
const CLK_STAMP=[
 ['n2','First neighbor',S=>CLK.people(S)>=2],
 ['n10','A proper block',S=>CLK.people(S)>=10],
 ['n25','The sidewalk fills',S=>CLK.people(S)>=25],
 ['n50','Rush-hour regulars',S=>CLK.people(S)>=50],
 ['n100','A hundred taxpayers',S=>CLK.people(S)>=100],
 ['m100','Pocket change, no more',S=>S.t>=100],
 ['m1k','Four figures',S=>S.t>=1000],
 ['m10k','A serious envelope',S=>S.t>=1e4],
 ['m100k','City money',S=>S.t>=1e5],
 ['m1m','A million in the drawer',S=>S.t>=1e6],
 ['rush','Caught the rush',S=>S.rushN>0],
 ['era1','Neighborhood ink',S=>CLK.era(S)>=1],
 ['era2','Downtown lights',S=>CLK.era(S)>=2],
 ['era3','Metropolis',S=>CLK.era(S)>=3],
 ['era4','Skyline',S=>CLK.era(S)>=4],
 ['boro','New borough',S=>S.boroughs>0]];
const CLK={
 fresh:()=>({v:2,m:0,t:0,n:0,u:{},stamps:[],boroughs:0,rushN:0}),
 load(){const o=LS.get('g_clicker',null);if(!o||typeof o!=='object')return CLK.fresh();
  const S=CLK.fresh();S.m=Math.max(0,+o.m||0);S.t=Math.max(0,+o.t||0);S.n=Math.max(0,+o.n||0);
  S.u={};if(o.u&&typeof o.u==='object')for(const k in o.u){const n=+o.u[k];if(n>0)S.u[k]=n|0}
  S.stamps=Array.isArray(o.stamps)?o.stamps.filter(x=>typeof x==='string'):[];
  S.boroughs=Math.max(0,o.boroughs|0);S.rushN=Math.max(0,o.rushN|0);
  if(!isFinite(S.m))S.m=0;if(!isFinite(S.t))S.t=0;return S},
 has:(S,id)=>(S.u&&S.u[id])||0,
 people:S=>1+CLK_UP.reduce((a,u)=>a+CLK.has(S,u[0]),0),
 era(S){let e=0;for(let i=0;i<CLK_ERA.length;i++)if(S.t>=CLK_ERA[i][0])e=i;return e},
 price:(S,u)=>Math.ceil(u[3]*Math.pow(u[4],CLK.has(S,u[0]))),
 boro:S=>1+(S.boroughs||0)*.35,
 syn(S){let m=1;if(CLK.has(S,'cafe')&&CLK.has(S,'mail'))m*=1.16;if(CLK.has(S,'tower')&&CLK.has(S,'fair'))m*=1.12;if(CLK.has(S,'jobs')&&CLK.has(S,'more')>=12)m*=1.1;if(CLK.has(S,'bike')&&CLK.has(S,'tap'))m*=1.08;return m},
 all:S=>Math.pow(1.08,CLK.has(S,'fair'))*Math.pow(1.72,CLK.has(S,'hall'))*Math.pow(1.14,CLK.has(S,'tower'))*Math.pow(1.2,CLK.has(S,'bridge'))*CLK.boro(S)*CLK.syn(S),
 each:S=>1+CLK.has(S,'jobs'),
 tap:S=>CLK.people(S)*(CLK.each(S)+CLK.has(S,'tap')+CLK.has(S,'bike')*.45)*CLK.all(S),
 luck:S=>CLK.has(S,'luck')*.014,
 pays:S=>.15+CLK.has(S,'mail')*.07+CLK.has(S,'cafe')*.035,
 rushMul:(S,rush)=>rush?2.15+CLK.has(S,'stall')*.08:1,
 sec:(S,rush=0)=> (CLK.people(S)*CLK.each(S)*CLK.pays(S)*CLK.all(S)+CLK.has(S,'auto')*CLK.tap(S)*(1+CLK.luck(S)*9)*.82)*CLK.rushMul(S,rush),
 add(S,v){S.m+=v;S.t+=v},
 comboMul:c=>1+Math.min(24,c)*.028,
 hit(S,combo,rush){S.n++;const lucky=Math.random()<CLK.luck(S),v=Math.round(CLK.tap(S)*CLK.comboMul(combo)*CLK.rushMul(S,rush)*(lucky?10:1));CLK.add(S,v);return{v,lucky}},
 can:(S,u)=>S.m>=CLK.price(S,u)&&(!u[5]||CLK.has(S,u[0])<u[5])&&S.t>=(u[6]||0)&&CLK.era(S)>=(u[7]||0),
 buy(S,u){if(!CLK.can(S,u))return false;S.m-=CLK.price(S,u);S.u[u[0]]=CLK.has(S,u[0])+1;return true},
 seen(S){const L=CLK_UP.filter(u=>CLK.has(S,u[0])||S.t>=(u[6]||u[3]*.45)||u[0]==='more');const n=CLK_UP.find(u=>!L.includes(u));return n?L.concat([n]):L},
 annexOk:S=>CLK.era(S)>=3&&S.t>=8e5&&S.m>=25e4,
 annex(S){if(!CLK.annexOk(S))return false;const keep={t:S.t,n:S.n,stamps:S.stamps.slice(),boroughs:(S.boroughs||0)+1,rushN:S.rushN||0};Object.assign(S,CLK.fresh(),keep);return true},
 num(v){v=Math.floor(v);if(v<1e6)return v.toLocaleString('en-US');const U=['M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'],i=Math.min(U.length-1,Math.floor(Math.log10(v)/3+1e-9)-2),x=Math.floor(v/Math.pow(10,(i+2)*3)*100+1e-6)/100;return x>=1000?v.toExponential(2).replace('e+','e'):(x>=100?Math.floor(x):x>=10?(Math.floor(x*10)/10).toFixed(1):x.toFixed(2))+U[i]},
 cash:v=>'$'+CLK.num(v)};

/* ---- ink people: feet at 0,0, about 100 tall, looking right ---- */
const CK_INK='#1f1d1a',CK_PAPER='#fffaf0';
function ckInk(c,w=3.6){c.strokeStyle=CK_INK;c.fillStyle=CK_PAPER;c.lineWidth=w;c.lineCap='round';c.lineJoin='round'}
function ckHead(c,hx,hy,hair){ckInk(c,3.2);c.beginPath();c.ellipse(hx,hy,8.6,9.8,.03,0,6.283);c.fill();c.stroke();
  c.fillStyle=CK_INK;c.beginPath();
  if(hair===1){c.ellipse(hx+.3,hy-7.1,8.8,5,0,Math.PI,0);c.fill();c.beginPath();c.ellipse(hx-7.2,hy-.4,2.6,5,.15,0,6.283);c.fill()}
  else if(hair===2){c.moveTo(hx-8.2,hy-1.4);c.quadraticCurveTo(hx-9.2,hy-13.4,hx,hy-12.4);c.quadraticCurveTo(hx+9,hy-13.2,hx+8.4,hy-.6);c.quadraticCurveTo(hx+3.4,hy-6.6,hx,hy-6);c.quadraticCurveTo(hx-4.2,hy-6.8,hx-8.2,hy-1.4);c.fill();c.beginPath();c.ellipse(hx+7.6,hy+3.2,2.8,6.2,-.15,0,6.283);c.fill()}
  else if(hair===3){c.ellipse(hx,hy-8.2,7.4,4.2,0,Math.PI,0);c.fill();c.beginPath();c.arc(hx-.6,hy-13.6,3.6,0,6.283);c.fill()}
  else if(hair===4){c.moveTo(hx-8.2,hy-.4);c.quadraticCurveTo(hx-2.4,hy-13.6,hx+8.2,hy-2.4);c.lineTo(hx+7,hy+1.6);c.quadraticCurveTo(hx,hy-5.4,hx-8.2,hy-.4);c.fill()}
  else{c.ellipse(hx+.2,hy-7.4,8.2,4.4,0,Math.PI,0);c.fill()}}
function ckHat(c,hx,hy,kind){ckInk(c,2.8);c.fillStyle=CK_PAPER;
  if(kind===1){c.beginPath();c.ellipse(hx,hy-9.2,12.4,3,0,0,6.283);c.fill();c.stroke();c.beginPath();c.moveTo(hx-7.2,hy-9.4);c.quadraticCurveTo(hx-5.6,hy-18.2,hx+1.2,hy-18.6);c.quadraticCurveTo(hx+7.4,hy-17.4,hx+7,hy-9.4);c.closePath();c.fill();c.stroke()}
  else if(kind===2){c.beginPath();c.moveTo(hx-9,hy-8);c.lineTo(hx+9.4,hy-8);c.lineTo(hx+7,hy-15.2);c.lineTo(hx-6.4,hy-14.8);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(hx-11.4,hy-7.8);c.lineTo(hx+11.8,hy-7.8);c.stroke()}
  else if(kind===3){c.beginPath();c.ellipse(hx,hy-8.8,10.6,2.7,0,0,6.283);c.fill();c.stroke();c.beginPath();c.moveTo(hx-6.2,hy-8.8);c.quadraticCurveTo(hx,hy-17.2,hx+6.4,hy-8.8);c.stroke()}}
function ckLegs(c,ph,dress,idle){ckInk(c,4);const sw=idle?.15:Math.sin(ph),sw2=idle?-.12:Math.sin(ph+Math.PI),lift=p=>idle?0:Math.max(0,Math.cos(p))*8;
  const leg=(x,front)=>{const X=x+(front?sw:sw2)*13,L=lift(front?ph:ph+Math.PI);c.beginPath();c.moveTo(x,-30);c.quadraticCurveTo(x+(X-x)*.5,-15-L*.25,X,-2-L);c.lineTo(X+(front?8:-7),-1.4-L+(L>1?1.8:0));c.stroke()};
  if(dress){c.fillStyle=CK_PAPER;c.beginPath();c.moveTo(-12,-52);c.lineTo(13,-52);c.lineTo(18,-16);c.quadraticCurveTo(0,-9,-18,-16);c.closePath();c.fill();c.stroke()}
  if(!dress){leg(-5,0);leg(5,1)}else{ckInk(c,3.6);c.beginPath();c.moveTo(-5,-16);c.lineTo(-6+sw2*6,-1);c.lineTo(-12+sw2*6,-1);c.moveTo(5,-16);c.lineTo(6+sw*6,-1);c.lineTo(13+sw*6,-1);c.stroke()}}
function ckArm(c,x,y,ang,len=18){ckInk(c,3.5);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.sin(ang)*len*.55,y+Math.cos(ang)*len*.52,x+Math.sin(ang)*len,y+Math.cos(ang)*len);c.stroke()}
function ckBody(c,kind,bob){ckInk(c,3.5);c.fillStyle=CK_PAPER;const y=bob;
  if(kind===2||kind===11){c.beginPath();c.moveTo(-9,-76+y);c.lineTo(10,-76+y);c.lineTo(13,-52+y);c.lineTo(-12,-52+y);c.closePath();c.fill();c.stroke();return}
  if(kind===1||kind===13){c.beginPath();c.moveTo(-13.5,-78+y);c.quadraticCurveTo(-16,-58+y,-14.5,-34+y);c.lineTo(14.5,-34+y);c.quadraticCurveTo(16,-58+y,13.5,-78+y);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(0,-76+y);c.lineTo(0,-36+y);c.stroke();return}
  c.beginPath();c.moveTo(-11.5,-77+y);c.quadraticCurveTo(-13.5,-58+y,-11.5,-46+y);c.lineTo(12.5,-46+y);c.quadraticCurveTo(14.5,-58+y,11.5,-77+y);c.closePath();c.fill();c.stroke()}
function ckBag(c,x,y,kind){ckInk(c,2.7);c.fillStyle=CK_PAPER;
  if(kind==='brief'){c.beginPath();c.roundRect(x,y,15,12,1.8);c.fill();c.stroke();c.beginPath();c.moveTo(x+4.5,y);c.quadraticCurveTo(x+7.5,y-5,x+10.5,y);c.stroke()}
  else if(kind==='shop'){c.beginPath();c.moveTo(x,y);c.lineTo(x+13,y);c.lineTo(x+12,y+15);c.lineTo(x+1,y+15);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(x+2.4,y);c.quadraticCurveTo(x+6.5,y-6,x+10.6,y);c.stroke()}
  else if(kind==='case'){c.beginPath();c.roundRect(x,y,14,18,2.2);c.fill();c.stroke();c.beginPath();c.moveTo(x+7,y);c.lineTo(x+7,y-12);c.stroke();c.beginPath();c.arc(x+3.4,y+19.4,2,0,6.283);c.stroke();c.beginPath();c.arc(x+10.6,y+19.4,2,0,6.283);c.stroke()}
  else if(kind==='pack'){c.beginPath();c.roundRect(x,y,11,15,2.2);c.fill();c.stroke()}}
function ckDog(c,ph){ckInk(c,2.7);c.fillStyle=CK_PAPER;const b=Math.sin(ph*2)*1.4;
  c.beginPath();c.ellipse(26,-9+b,9.4,5.2,0,0,6.283);c.fill();c.stroke();
  c.beginPath();c.ellipse(35,-13.4+b,5,4.2,.15,0,6.283);c.fill();c.stroke();
  c.beginPath();c.moveTo(37.4,-15.4+b);c.lineTo(41,-17.6+b);c.stroke();
  c.beginPath();c.moveTo(18.4,-9+b);c.quadraticCurveTo(13.4,-16+b,16,-21+b);c.stroke();
  c.beginPath();c.moveTo(21,-4.4);c.lineTo(20,0);c.moveTo(30,-4.4);c.lineTo(31.4,0);c.stroke();
  c.beginPath();c.moveTo(10,-48);c.quadraticCurveTo(18,-30,26,-13+b);c.stroke()}
function ckOne(c,ph,kind,opt={}){const idle=!!opt.idle,bob=idle?Math.sin(ph)*.8:-Math.abs(Math.cos(ph))*2.8,hair=opt.hair??(kind%5),dress=kind===2||kind===11;
  ckLegs(c,ph,dress,idle);ckBody(c,kind,bob);
  const hx=1.2,hy=-88+bob;
  if(kind===7){ckArm(c,-12.5,-69+bob,2.55);ckArm(c,13,-72+bob,-2.55+Math.sin(ph*2)*.4,20)}
  else if(kind===8){ckArm(c,-12.5,-69+bob,2.7);ckArm(c,11,-67+bob,.28,13);ckInk(c,2.3);c.strokeRect(13.5,-72+bob,7,10.5)}
  else if(kind===9){ckArm(c,-13,-67+bob,2.2,14);ckArm(c,13,-67+bob,-2.2,14);ckInk(c,2.7);c.beginPath();c.moveTo(-18,-54+bob);c.lineTo(-11,-50+bob);c.moveTo(18,-54+bob);c.lineTo(11,-50+bob);c.stroke()}
  else{const a=idle?.18:Math.sin(ph)*.62;ckArm(c,-12.5,-69+bob,2.58+a);ckArm(c,12.5,-69+bob,-2.58-a)}
  ckHead(c,hx,hy,hair);if(kind===1)ckHat(c,hx,hy,1);if(kind===13)ckHat(c,hx,hy,2);if(kind===5)ckHat(c,hx,hy,3);
  if(kind===3)ckBag(c,17,-52+bob,'brief');if(kind===4){ckBag(c,16,-50+bob,'shop');ckBag(c,-28,-48+bob,'shop')}
  if(kind===5)ckBag(c,18,-30+bob,'case');if(kind===14)ckBag(c,-18,-70+bob,'pack');if(kind===6)ckDog(c,ph)}
function ckPerson(c,ph,kind,idle){c.save();
  if(kind===10){c.save();c.translate(-16,0);ckOne(c,ph,0,{hair:1,idle});c.restore();c.save();c.translate(17,0);ckOne(c,ph+0.4,2,{hair:2,idle});c.restore();ckInk(c,2.8);c.beginPath();c.moveTo(-4,-60);c.quadraticCurveTo(5,-55,14,-60);c.stroke()}
  else if(kind===11){c.save();c.translate(-12,0);ckOne(c,ph,1,{idle:1,hair:0});c.restore();c.save();c.translate(13,0);c.scale(-1,1);ckOne(c,ph+1,2,{idle:1,hair:2});c.restore()}
  else if(kind===12){c.save();c.translate(-16,0);ckOne(c,ph,8,{idle:1,hair:4});c.restore();c.save();c.translate(17,0);c.scale(-1,1);ckOne(c,ph+.7,9,{idle:1,hair:3});c.restore()}
  else ckOne(c,ph,kind,{idle:idle||kind===7||kind===8||kind===9,hair:kind%5});
  c.restore()}
const CK_IDLE=new Set([7,8,9,11,12]);

function CityClicker(){const R=document.documentElement,S=CLK.load();R.classList.add('clon','ckw');setTop('City Clicker',menu,'Menu');scrollTo(0,0);
 app.innerHTML=`<div class="ptx"><div class="ptx-f" id="ckf"><canvas aria-hidden="true"></canvas>
  <div class="ptx-i"><div><small id="cke"></small><b id="ckm">$0</b></div><div class="r"><b id="ckn"></b><small id="cks"></small></div></div>
  <div class="ptx-b" id="ckb" hidden></div><div class="ptx-k" id="ckk" hidden></div>
  <button class="ptx-c" id="ckc" aria-label="Collect taxes"><span>CITY HALL</span><b id="ckv"></b></button></div>
  <div class="ptx-x" id="ckx" hidden></div><div class="ptx-u" id="cku"></div></div>`;
 const W=app.querySelector('.ptx'),F=$('#ckf'),cv=F.querySelector('canvas'),x=cv.getContext('2d'),B=$('#ckc'),U=$('#cku'),Xban=$('#ckx');
 let w=0,h=0,dpr=1,raf=0,last=0,over=false,shown=S.m,P=[],saveT=0,key='',txt={},combo=0,comboT=0,play=0,rush=0,rushWait=42,visit=null,visitWait=18,tod=0.18,sq=null,stampQ=[];
 const cleanFns=[],put=(e,k,t)=>{if(txt[k]!==t){txt[k]=t;e.textContent=t}},save=()=>LS.set('g_clicker',S);
 const size=()=>{W.style.height=innerHeight-topb.offsetHeight+'px';const w0=w,h0=h;w=F.clientWidth;h=F.clientHeight;if(w===w0&&h===h0)return;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';if(h0)P.forEach(p=>{p.x*=w/w0})};
 const lanes=()=>{const far=h*.60,near=h*.90;return{far,near,road0:h*.635,road1:h*.78}};
 const tall=()=>Math.max(48,Math.min(w<500?64:76,h*.145));
 function pickKind(){const r=Math.random(),era=CLK.era(S);if(r<.08)return 10;if(r<.12)return 11;if(r<.16)return 12;if(r<.24)return 6;if(r<.32)return 5;if(r<.42)return 3;if(r<.5)return 4;if(r<.58)return 1;if(r<.66)return 2;if(r<.72)return 13;if(r<.78)return 14;if(r<.84)return 7;if(r<.89)return 8;if(r<.93)return 9;return era>1&&r<.97?5:0}
 function come(inside){const L=lanes(),near=Math.random()<.55,s=tall()*(near?1:.8),left=Math.random()<.5;const p={x:inside?24+Math.random()*(w-48):(left?-s:w+s),y:near?L.near:L.far,near,dir:left||inside&&Math.random()<.5?1:-1,v:.42+Math.random()*.28,ph:Math.random()*6.283,k:pickKind(),s:.94+Math.random()*.12,idle:0,wait:2+Math.random()*7};if(CK_IDLE.has(p.k))p.idle=1;P.push(p)}
 const crowd=inside=>{const n=Math.min(w<500?16:28,Math.max(5,CLK.people(S)+3+CLK.era(S)*2));while(P.length<n)come(inside);while(P.length>n)P.pop()};
 function walk(dt){const L=lanes();for(const p of P){p.wait-=dt;if(p.wait<=0){if(CK_IDLE.has(p.k)||Math.random()<.18){p.idle=p.idle?0:1;p.wait=p.idle?1.6+Math.random()*3.4:4+Math.random()*7}else p.wait=3+Math.random()*6}
   const spd=(p.idle?0:1)*p.v*(18+tall()*.42)*(rush?1.35:1)*(p.near?1:.86);p.x+=p.dir*spd*dt;p.ph+= (p.idle?.9:spd*.11)*dt*6.2;const m=tall()*p.s;if(p.x<-m){p.x=w+m;p.dir=-1}if(p.x>w+m){p.x=-m;p.dir=1}
   if(p.near&&p.x>w-168){p.x=w-168;p.dir=-1}}
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];if(a.near!==b.near)continue;const dx=b.x-a.x,gap=tall()*(a.k>=10||b.k>=10?1.15:.72);if(Math.abs(dx)<gap){const push=(gap-Math.abs(dx))*.5*(dx<0?-1:1);a.x-=push;b.x+=push}}
  if(visit){visit.x+=visit.dir*visit.v*dt;if(visit.x<-40||visit.x>w+40){const pay=Math.max(12,CLK.sec(S,rush)*9);CLK.add(S,pay);toast('A visitor paid the tourist tax · '+CLK.cash(pay),1400);buzz('ok');visit=null;visitWait=22+Math.random()*16}}
  else if((visitWait-=dt)<=0){visit={x:Math.random()<.5?-30:w+30,dir:0,v:38+Math.random()*16,ph:0};visit.dir=visit.x<0?1:-1;visitWait=99}}
 function skyCol(t){const n=t>.72||t<.08;if(t<.18)return['#f3c9a0','#f6e2c4'];if(t<.55)return['#9ec9de','#e7f1f4'];if(t<.72)return['#e39a6a','#f0d2b0'];return['#1c2436','#2c3850']}
 function drawCity(t){const era=CLK.era(S),night=tod>.72||tod<.08,dusk=tod>.55&&tod<=.72,[sky0,sky1]=skyCol(tod);
  const g=x.createLinearGradient(0,0,0,h*.5);g.addColorStop(0,sky0);g.addColorStop(1,sky1);x.fillStyle=g;x.fillRect(0,0,w,h);
  const sunX=w*(.12+tod*.76),sunY=h*(.08+Math.sin(tod*Math.PI)*.1);x.fillStyle=night?'#f4ecd2':'#ffe45c';x.beginPath();x.arc(sunX,sunY,night?11:16,0,6.283);x.fill();x.strokeStyle=CK_INK;x.lineWidth=2;x.stroke();
  /* far skyline */
  x.fillStyle=night?'#243044':'#d9cbb3';let sx=-10;const seed=n=>{const z=Math.sin(n*127.1)*43758.5453;return z-Math.floor(z)};
  for(let i=0;i<18+era*3;i++){const bw=28+seed(i+3)*46,bh=h*(.08+seed(i+9)*(.1+era*.025));x.fillRect(sx,h*.34-bh,bw,bh+8);x.strokeStyle=CK_INK;x.lineWidth=1.6;x.strokeRect(sx,h*.34-bh,bw,bh+8);
   if(night||dusk){x.fillStyle='#ffe45c';for(let yy=h*.34-bh+6;yy<h*.33;yy+=9)for(let xx=sx+5;xx<sx+bw-6;xx+=8)if(seed(xx+yy)>.45)x.fillRect(xx,yy,3.2,4.2);x.fillStyle=night?'#243044':'#d9cbb3'}
   sx+=bw+4;if(sx>w+20)break}
  /* shops */
  const shops=3+era*2,base=h*.47;let bx=8;const gap=6,bw=(w-16-gap*(shops-1))/shops;
  for(let i=0;i<shops;i++){const bh=h*(.16+((i*3+era)%4)*.018),y=base-bh;x.fillStyle=i%2?'#f4ead6':'#efe3cc';x.fillRect(bx,y,bw,bh);x.strokeStyle=CK_INK;x.lineWidth=2.4;x.strokeRect(bx,y,bw,bh);
   x.fillStyle=i%3===0?'#ad4e37':i%3===1?'#d39f27':'#3d6a51';x.beginPath();x.moveTo(bx-2,y+bh*.38);x.lineTo(bx+bw+2,y+bh*.38);x.lineTo(bx+bw-4,y+bh*.5);x.lineTo(bx+4,y+bh*.5);x.closePath();x.fill();x.stroke();
   const cols=Math.max(2,bw/28|0);for(let r=0;r<2;r++)for(let c=0;c<cols;c++){const wx=bx+8+c*((bw-16)/cols),wy=y+10+r*18;x.fillStyle=(night||dusk||seed(i*9+r+c)>.62)?'#ffe45c':'#d7e6ee';x.fillRect(wx,wy,10,12);x.strokeRect(wx,wy,10,12)}
   x.fillStyle='#1f1d1a';x.fillRect(bx+bw*.38,base-22,bw*.24,22);x.font='700 11px var(--disp)';x.textAlign='center';x.fillStyle='#fffaf0';if(bw>78)x.fillText(['CAFE','TAX','MART','INK','POST','DELI','BOOK'][i%7],bx+bw/2,y+bh*.455);
   bx+=bw+gap}
  if(era>=2){x.fillStyle='#efe3cc';x.fillRect(w*.46,h*.12,w*.08,h*.36);x.strokeRect(w*.46,h*.12,w*.08,h*.36);x.beginPath();x.arc(w*.5,h*.16,10,0,6.283);x.fillStyle='#fffaf0';x.fill();x.stroke();x.beginPath();x.moveTo(w*.5,h*.16);x.lineTo(w*.5,h*.145);x.moveTo(w*.5,h*.16);x.lineTo(w*.512,h*.168);x.stroke()}
  if(era>=3){x.strokeStyle=CK_INK;x.lineWidth=2.6;x.beginPath();x.moveTo(0,h*.3);x.quadraticCurveTo(w*.2,h*.22,w*.4,h*.3);x.stroke();x.beginPath();x.moveTo(w*.6,h*.3);x.quadraticCurveTo(w*.8,h*.22,w,h*.3);x.stroke()}
  /* sidewalks and road */
  const L=lanes();x.fillStyle='#ddd2bc';x.fillRect(0,base,w,L.road0-base);x.fillStyle='#cfc3ad';x.fillRect(0,L.road0,w,L.road1-L.road0);x.fillStyle='#ddd2bc';x.fillRect(0,L.road1,w,h-L.road1);
  /* trees */
  for(let i=0;i<2+era;i++){const tx=36+i*(w/(2+era)),ty=h*.575;x.strokeStyle=CK_INK;x.lineWidth=2.4;x.beginPath();x.moveTo(tx,ty);x.lineTo(tx,ty-18);x.stroke();x.fillStyle='#6f9a62';x.beginPath();x.ellipse(tx,ty-28,11,13,0,0,6.283);x.fill();x.stroke()}
  x.strokeStyle=CK_INK;x.lineWidth=2.2;x.beginPath();x.moveTo(0,L.road0);x.lineTo(w,L.road0);x.moveTo(0,L.road1);x.lineTo(w,L.road1);x.stroke();
  x.setLineDash([16,14]);x.beginPath();x.moveTo(0,(L.road0+L.road1)/2);x.lineTo(w,(L.road0+L.road1)/2);x.stroke();x.setLineDash([]);
  /* steam */
  if(!RM){for(let i=0;i<3;i++){const px=w*(.2+i*.28),py=L.road0+10,u=(t*.4+i*.3)%1;x.strokeStyle=`rgba(31,29,26,${.28*(1-u)})`;x.lineWidth=2;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+6,py-10-u*18,px-2,py-22-u*26);x.stroke()}}
  /* traffic */
  const cars=1+era+(rush?2:0);for(let i=0;i<cars;i++){const dir=i%2?1:-1,cx=((t*(28+i*7)+(i*180))%(w+80))-40,cy=dir>0?L.road0+14:L.road1-16;x.save();x.translate(dir>0?cx:w-cx,cy);x.scale(dir,1);
   x.fillStyle=i%3===0?'#d39f27':i%3===1?'#ad4e37':'#3d6a51';x.strokeStyle=CK_INK;x.lineWidth=2;x.beginPath();x.roundRect(-18,-8,36,14,3);x.fill();x.stroke();x.fillStyle='#d7e6ee';x.fillRect(-8,-6,12,7);x.strokeRect(-8,-6,12,7);x.fillStyle=CK_INK;x.beginPath();x.arc(-10,7,3.2,0,6.283);x.arc(10,7,3.2,0,6.283);x.fill();x.restore()}
  if(CLK.has(S,'bike')){const bx=((t*46)%(w+50))-20,by=L.road0+8;x.strokeStyle=CK_INK;x.lineWidth=2;x.beginPath();x.arc(bx,by,6,0,6.283);x.arc(bx+16,by,6,0,6.283);x.stroke();x.beginPath();x.moveTo(bx,by);x.lineTo(bx+8,by-8);x.lineTo(bx+16,by);x.moveTo(bx+8,by-8);x.lineTo(bx+12,by-12);x.stroke()}
  /* pigeons */
  for(let i=0;i<2+era;i++){const px=((t*(12+i*3)+i*90)%(w+20)),py=L.far-8+Math.sin(t*3+i)*2;x.fillStyle='#5c584e';x.beginPath();x.ellipse(px,py,5,3,0,0,6.283);x.fill();x.beginPath();x.arc(px+5,py-2,2,0,6.283);x.fill()}
 }
 function drawPeople(){const list=P.slice().sort((a,b)=>a.y-b.y);if(visit)list.push({x:visit.x,y:lanes().far,near:0,dir:visit.dir,ph:visit.ph+=.18,k:5,s:1,idle:0});
  for(const p of list){const sc=tall()*p.s*(p.near?1:.8)/100;x.setTransform(sc*p.dir*dpr,0,0,sc*dpr,p.x*dpr,p.y*dpr);ckPerson(x,p.ph,p.k,p.idle)}
  x.setTransform(dpr,0,0,dpr,0,0)}
 function draw(){x.setTransform(dpr,0,0,dpr,0,0);drawCity(play);drawPeople()}
 function shop(){const L=CLK.seen(S),k=L.map(u=>u[0]).join();if(k!==key){const old=new Set(key.split(','));key=k;U.innerHTML=L.map(u=>`<button data-u="${u[0]}"><b>${u[1]}</b><small></small><span><i></i><em></em></span></button>`).join('');size();if(old.size>1||old.has('more'))[...U.children].forEach(e=>{if(!old.has(e.dataset.u))anim(e,[{transform:'translateY(18px) scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:SPR.pop.d,easing:SPR.pop.e})})}
  for(const e of U.children){const u=CLK_UP.find(z=>z[0]===e.dataset.u),n=CLK.has(S,u[0]),c=CLK.price(S,u),top=u[5]&&n>=u[5],locked=S.t<(u[6]||0)||CLK.era(S)<(u[7]||0),far=!n&&locked,ok=CLK.can(S,u);const v=[ok,top,far,n,c,Math.floor(Math.min(1,S.m/c)*50)].join();if(e._v===v)continue;e._v=v;e.classList.toggle('ok',ok);e.classList.toggle('far',far);e.disabled=!!(top||far);e.style.setProperty('--p',top?0:Math.min(1,S.m/Math.max(1,c)));
   e.children[1].textContent=far?(CLK.era(S)<(u[7]||0)?`Reach ${CLK_ERA[u[7]][1]} to unlock`:`Collect ${CLK.cash(u[6]||u[3]*.45)} to unlock`):u[2];e.querySelector('i').textContent=top?'All of them':CLK.cash(c);e.querySelector('em').textContent=n||''}
  const ax=CLK.annexOk(S);Xban.hidden=!ax;if(ax)Xban.innerHTML=`<button id="ckax"><b>Annex a borough</b><small>Keep stamps and lifetime taxes. Start the block again with a permanent +35%.</small><i>${CLK.cash(25e4)}</i></button>`}
 function buy(id,e){const u=CLK_UP.find(z=>z[0]===id);if(!CLK.buy(S,u)){buzz('bad');e&&anim(e,{transform:['none','translateX(-5px)','translateX(5px)','translateX(-3px)','none']},{duration:240});return false}buzz('ok');e&&anim(e,{transform:['scale(.94)','scale(1.02)','scale(1)']},{duration:SPR.pop.d,easing:SPR.pop.e});come(false);crowd(false);shop();nums(0);checkStamps();save();return true}
 {let ht=0,rp=0,sx=0,sy=0,held=false;const stop=()=>{clearTimeout(ht);clearInterval(rp)};U.addEventListener('pointerdown',e=>{const b=e.target.closest('button');stop();held=false;if(!b||b.disabled)return;sx=e.clientX;sy=e.clientY;const id=b.dataset.u;ht=setTimeout(()=>{held=true;rp=setInterval(()=>{const k=U.querySelector(`[data-u="${id}"]`);if(!CLK.can(S,CLK_UP.find(u=>u[0]===id))||!buy(id,k))stop()},120)},380)});U.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>9)stop()});['pointerup','pointercancel','pointerleave'].forEach(t=>U.addEventListener(t,stop));U.addEventListener('contextmenu',e=>e.preventDefault());U.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(held){held=false;return}buy(b.dataset.u,b)});cleanFns.push(stop)}
 Xban.addEventListener('click',e=>{if(!e.target.closest('#ckax'))return;showModal(`<h2>Annex a borough?</h2><p>The treasury empties and the block starts over. Lifetime taxes, stamps, and a permanent +35% stay with you.</p><button class="btn" data-m="y">Annex</button><button class="btn alt" data-m="n">Not yet</button>`,{y:()=>{closeModal();if(CLK.annex(S)){P=[];crowd(true);shown=0;key='';shop();nums(0);save();buzz('win');toast('A new borough joins the city')}},n:closeModal})});
 function pop(v,X,Y,lucky){const f=document.createElement('span');f.className='ptx-p'+(lucky?' l':'');f.textContent='+'+CLK.cash(v);f.style.left=X+'px';f.style.top=Y+'px';F.appendChild(f);const d=(Math.random()-.5)*44,a=f.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:0},{transform:`translate(calc(-50% + ${d*.25}px),-95%) scale(${lucky?1.5:1.1})`,opacity:1,offset:.16},{transform:`translate(calc(-50% + ${d}px),${lucky?-280:-220}%) scale(${lucky?1.25:.95})`,opacity:0}],{duration:RM?500:lucky?1150:800,easing:'cubic-bezier(.2,.7,.4,1)'});a.onfinish=()=>f.remove()}
 function hit(e){const r=F.getBoundingClientRect(),now=performance.now();combo=now-comboT<680?combo+1:1;comboT=now;const k=CLK.hit(S,combo,rush),X=e?e.clientX-r.left:w/2,Y=e?e.clientY-r.top:h*.62;buzz(k.lucky||combo>=8?'win':'tap');if(F.querySelectorAll('.ptx-p').length<24)pop(k.v,X,Y-14,k.lucky);if(sq)sq.cancel();sq=anim(B,[{transform:'scale(.9)'},{transform:'scale(1.045)',offset:.42},{transform:'none'}],{duration:260,easing:'ease-out'});shown=S.m;nums(0);checkStamps()}
 B.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();hit(e)});B.addEventListener('click',e=>{if(!e.detail)hit()});B.addEventListener('contextmenu',e=>e.preventDefault());
 F.addEventListener('pointerdown',e=>{if(e.target.closest('.ptx-c'))return;hit(e)});
 onKey=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();hit()}};
 function nums(dt){shown+=(S.m-shown)*(dt?Math.min(1,dt*14):1);if(Math.abs(S.m-shown)<.5)shown=S.m;put($('#ckm'),'m',CLK.cash(shown));put($('#cke'),'e',CLK_ERA[CLK.era(S)][1]+(S.boroughs?` · ${S.boroughs} borough${S.boroughs>1?'s':''}`:''));
  const n=CLK.people(S);put($('#ckn'),'n',n===1?'1 person':`${CLK.num(n)} people`);const s=CLK.sec(S,rush);put($('#cks'),'s',s<10?`$${s.toFixed(2)} a second`:`${CLK.cash(s)} a second`);put($('#ckv'),'v',`${CLK.cash(CLK.tap(S)*CLK.comboMul(combo)*CLK.rushMul(S,rush))} a tap`);
  const kb=$('#ckk'),bb=$('#ckb');if(combo>1){kb.hidden=false;kb.textContent='Combo x'+combo}else kb.hidden=true;if(rush>0){bb.hidden=false;bb.textContent='Rush hour · taxes doubled'}else bb.hidden=true}
 function checkStamps(){for(const[id,name,ok]of CLK_STAMP)if(ok(S)&&!S.stamps.includes(id)){S.stamps.push(id);stampQ.push(name)}if(stampQ.length){const n=stampQ.shift();toast('Stamp · '+n,1500);buzz('ok')}}
 function frame(t){if(over)return;raf=requestAnimationFrame(frame);if(document.hidden){last=0;return}const dt=last?Math.min(.1,(t-last)/1000):0;last=t;play+=dt;tod=(tod+dt/180)%1;
  if(rush>0){rush-=dt;if(rush<=0){rush=0;rushWait=38+Math.random()*18}}
  else if((rushWait-=dt)<=0){rush=11+CLK.has(S,'stall')*.6;S.rushN=(S.rushN||0)+1;toast('Rush hour on Tax Avenue',1400);buzz('win');checkStamps()}
  if(performance.now()-comboT>720)combo=0;
  CLK.add(S,CLK.sec(S,rush)*dt);walk(dt);draw();nums(dt);shop();if(stampQ.length)checkStamps();if((saveT+=dt)>4){saveT=0;save()}}
 function menu(){buzz('tap');openMenu(act,`<button data-a="t"><span>Collected so far: ${CLK.cash(S.t)}</span></button><button data-a="s"><span>Stamps: ${S.stamps.length} of ${CLK_STAMP.length}</span></button><button data-a="r"><span>Start over</span>↺</button>`,{t:closeMenu,s:()=>{closeMenu();showModal(`<h2>City stamps</h2><p>${S.stamps.length} of ${CLK_STAMP.length} collected.</p><p>${CLK_STAMP.map(z=>S.stamps.includes(z[0])?'✓ '+z[1]:'· '+z[1]).join('<br>')}</p><button class="btn" data-m="n">Back to the street</button>`,{n:closeModal})},r:()=>{closeMenu();showModal(`<h2>Start over?</h2><p>Everybody leaves but one, and the money goes back to $0.</p><button class="btn" data-m="y">Start over</button><button class="btn alt" data-m="n">Keep my city</button>`,{y:()=>{closeModal();Object.assign(S,CLK.fresh());P=[];crowd(true);shown=0;key='';combo=0;shop();nums(0);save();buzz('ok')},n:closeModal})}})}
 const vis=()=>{if(document.hidden){save();last=0}},rs=()=>size();document.addEventListener('visibilitychange',vis);addEventListener('pagehide',save);addEventListener('resize',rs);
 cleanup=()=>{over=true;cancelAnimationFrame(raf);save();cleanFns.forEach(f=>f());document.removeEventListener('visibilitychange',vis);removeEventListener('pagehide',save);removeEventListener('resize',rs);closeMenu();onKey=null;R.classList.remove('clon','ckw')};
 checkStamps();shop();size();crowd(true);nums(0);raf=requestAnimationFrame(frame)}
