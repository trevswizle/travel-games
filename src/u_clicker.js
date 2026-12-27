/* ==================================================================================
   CITY CLICKER
   Tap the blank page for taxes. Ink figures wander a paper canvas.
   Every upgrade still brings one more person. Nothing is earned while the game is closed.
   Old saves keep their money and upgrades. New fields fill in with defaults.
   ================================================================================== */
const CLK_ERA=[
 [0,'Blank page'],
 [3500,'First marks'],
 [9e4,'Gathering'],
 [5e6,'The crowd'],
 [3e8,'Impression']];
/* [id, name, what it does, first price, climb, max, unlock lifetime, era] */
const CLK_UP=[
 ['more','New neighbor','Another figure steps onto the page.',28,1.46],
 ['cafe','Corner cafe','People linger. The marks get heavier.',180,1.92,0,90],
 ['tap','Quicker finger','The stamp pad barely has time to cool.',420,3.15,0,180],
 ['mail','Tax letters','Very polite. Very frequent.',780,2.35,0,360],
 ['bike','Bike lane','Faster errands. Fatter envelopes.',2400,2.45,8,1200],
 ['auto','Tax collector','Walks the page so your thumb can rest.',9800,2.78,0,4500],
 ['jobs','Better jobs','Everyone is worth a little more.',48e3,3.7,0,2e4],
 ['stall','Night stall','Rush hour hangs around for one more song.',72e3,2.55,10,28e3],
 ['luck','Lucky audit','Some taps come back tenfold.',18e4,4.1,10,9e4],
 ['fair','Street fair','The whole page pays a little extra.',55e4,2.38,12,28e4],
 ['tower','Clock tower','A faint clock keeps time on the paper.',16e5,3.35,6,7e5,2],
 ['hall','Bigger city hall','The stamp gets a second floor.',9e6,20,8,4e6,2],
 ['bridge','River bridge','A landmark with the soul of a toll booth.',5e7,4.8,5,22e6,3]];
const CLK_STAMP=[
 ['n2','First neighbor',S=>CLK.people(S)>=2],
 ['n10','A proper page',S=>CLK.people(S)>=10],
 ['n25','The canvas fills',S=>CLK.people(S)>=25],
 ['n50','Rush-hour regulars',S=>CLK.people(S)>=50],
 ['n100','A hundred taxpayers',S=>CLK.people(S)>=100],
 ['m100','Pocket change, no more',S=>S.t>=100],
 ['m1k','Four figures',S=>S.t>=1000],
 ['m10k','A serious envelope',S=>S.t>=1e4],
 ['m100k','City money',S=>S.t>=1e5],
 ['m1m','A million in the drawer',S=>S.t>=1e6],
 ['rush','Caught the rush',S=>S.rushN>0],
 ['era1','First marks',S=>CLK.era(S)>=1],
 ['era2','Gathering ink',S=>CLK.era(S)>=2],
 ['era3','The crowd',S=>CLK.era(S)>=3],
 ['era4','Impression',S=>CLK.era(S)>=4],
 ['boro','New borough',S=>S.boroughs>0]];
const CLK={
 fresh:()=>({v:3,m:0,t:0,n:0,u:{},stamps:[],boroughs:0,rushN:0}),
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
 syn(S){let m=1;if(CLK.has(S,'cafe')&&CLK.has(S,'mail'))m*=1.22;if(CLK.has(S,'tower')&&CLK.has(S,'fair'))m*=1.18;if(CLK.has(S,'jobs')&&CLK.has(S,'more')>=12)m*=1.16;if(CLK.has(S,'bike')&&CLK.has(S,'tap'))m*=1.12;return m},
 all:S=>Math.pow(1.07,CLK.has(S,'fair'))*Math.pow(1.62,CLK.has(S,'hall'))*Math.pow(1.12,CLK.has(S,'tower'))*Math.pow(1.18,CLK.has(S,'bridge'))*CLK.boro(S)*CLK.syn(S),
 each:S=>1+CLK.has(S,'jobs'),
 tap:S=>CLK.people(S)*(CLK.each(S)+CLK.has(S,'tap')*.7+CLK.has(S,'bike')*.28)*CLK.all(S)*.45,
 luck:S=>CLK.has(S,'luck')*.011,
 pays:S=>.04+CLK.has(S,'mail')*.02+CLK.has(S,'cafe')*.01,
 rushMul:(S,rush)=>rush?1.85+CLK.has(S,'stall')*.06:1,
 sec:(S,rush=0)=> (CLK.people(S)*CLK.each(S)*CLK.pays(S)*CLK.all(S)+CLK.has(S,'auto')*CLK.tap(S)*(1+CLK.luck(S)*9)*.7)*CLK.rushMul(S,rush),
 add(S,v){S.m+=v;S.t+=v},
 comboMul:c=>1+Math.min(24,c)*.022,
 hit(S,combo,rush){S.n++;const lucky=Math.random()<CLK.luck(S),v=Math.round(CLK.tap(S)*CLK.comboMul(combo)*CLK.rushMul(S,rush)*(lucky?10:1)*100)/100;CLK.add(S,v);return{v,lucky}},
 can:(S,u)=>S.m>=CLK.price(S,u)&&(!u[5]||CLK.has(S,u[0])<u[5])&&S.t>=(u[6]||0)&&CLK.era(S)>=(u[7]||0),
 buy(S,u){if(!CLK.can(S,u))return false;S.m-=CLK.price(S,u);S.u[u[0]]=CLK.has(S,u[0])+1;return true},
 seen(S){const L=CLK_UP.filter(u=>CLK.has(S,u[0])||S.t>=(u[6]||u[3]*.55)||u[0]==='more');const n=CLK_UP.find(u=>!L.includes(u));return n?L.concat([n]):L},
 annexOk:S=>CLK.era(S)>=3&&S.t>=5e6&&S.m>=18e5,
 annex(S){if(!CLK.annexOk(S))return false;const keep={t:S.t,n:S.n,stamps:S.stamps.slice(),boroughs:(S.boroughs||0)+1,rushN:S.rushN||0};Object.assign(S,CLK.fresh(),keep);return true},
 num(v){v=Math.floor(Math.max(0,+v||0));if(v<1e6)return v.toLocaleString('en-US');const U=['M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'],i=Math.min(U.length-1,Math.floor(Math.log10(v)/3+1e-9)-2),x=Math.floor(v/Math.pow(10,(i+2)*3)*100+1e-6)/100;return x>=1000?v.toExponential(2).replace('e+','e'):(x>=100?Math.floor(x):x>=10?(Math.floor(x*10)/10).toFixed(1):x.toFixed(2))+U[i]},
 cash(v){v=Math.max(0,+v||0);if(v<10)return'$'+(Math.floor(v*100+1e-9)/100).toFixed(2);if(v<1000){const n=Math.floor(v*100+1e-9)/100;return'$'+(n%1?n.toFixed(2):Math.floor(n).toLocaleString('en-US'))}return'$'+CLK.num(v)}};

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

function CityClicker(){const R=document.documentElement,S=CLK.load();R.classList.add('clon','ckw');setTop('City Clicker',menu,'Menu');scrollTo(0,0);
 app.innerHTML=`<div class="ptx"><div class="ptx-f" id="ckf"><canvas aria-hidden="true"></canvas>
  <div class="ptx-i"><div><small id="cke"></small><b id="ckm">$0.00</b></div><div class="r"><b id="ckn"></b><small id="cks"></small></div></div>
  <div class="ptx-b" id="ckb" hidden></div><div class="ptx-k" id="ckk" hidden></div>
  <button class="ptx-d" id="ckc" aria-label="Collect taxes"><span class="ptx-burst" id="ckburst" aria-hidden="true"></span><span class="face"><svg viewBox="0 0 160 160" aria-hidden="true"><ellipse class="sh" cx="86" cy="126" rx="48" ry="10"/><path class="rim" d="M36 80c1-30 24-49 46-49 25 0 48 18 49 46 1 27-18 48-48 49-29 1-49-18-47-46z"/><path class="side" d="M39 88c5 23 22 37 45 38 27 1 45-15 47-37"/><ellipse class="top" cx="80" cy="72" rx="41" ry="35"/><path class="hi" d="M52 56c9-11 24-15 36-12"/><path class="tick" d="M44 94l-9 7M120 91l10 6M78 120v10M58 112l-6 8"/></svg><b id="ckv"></b></span></button></div>
  <div class="ptx-x" id="ckx" hidden></div><div class="ptx-u" id="cku"></div></div>`;
 const W=app.querySelector('.ptx'),F=$('#ckf'),cv=F.querySelector('canvas'),x=cv.getContext('2d'),B=$('#ckc'),U=$('#cku'),Xban=$('#ckx');
 let w=0,h=0,dpr=1,raf=0,last=0,over=false,shown=S.m,P=[],saveT=0,key='',txt={},combo=0,comboT=0,play=0,rush=0,rushWait=56,visit=null,visitWait=26,sq=null,stampQ=[],dabs=[],steps=[];
 const cleanFns=[],put=(e,k,t)=>{if(txt[k]!==t){txt[k]=t;e.textContent=t}},save=()=>LS.set('g_clicker',S);
 const size=()=>{W.style.height=innerHeight-topb.offsetHeight+'px';const w0=w,h0=h;w=F.clientWidth;h=F.clientHeight;if(w===w0&&h===h0)return;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';if(h0)P.forEach(p=>{p.x*=w/w0;p.y*=h/h0})};
 const tall=()=>Math.max(52,Math.min(w<500?70:86,h*.16));
 function pickKind(){const r=Math.random(),era=CLK.era(S);if(r<.08)return 10;if(r<.12)return 11;if(r<.16)return 12;if(r<.24)return 6;if(r<.32)return 5;if(r<.4)return 3;if(r<.48)return 4;if(r<.56)return 1;if(r<.63)return 2;if(r<.69)return 13;if(r<.74)return 14;if(r<.8)return 7;if(r<.85)return 8;if(r<.89)return 9;if(r<.93)return 15;if(r<.97)return 16;return era>1&&r<.99?5:0}
 function come(inside){const s=tall(),left=Math.random()<.5,depth=.22+Math.random()*.68,p={x:inside?28+Math.random()*(w-56):(left?-s:w+s),y:h*(.28+depth*.62),depth,dir:left||inside&&Math.random()<.5?1:-1,v:.38+Math.random()*.26,ph:Math.random()*6.283,k:pickKind(),s:.9+Math.random()*.14,idle:0,wait:2+Math.random()*7,step:0};if(CK_IDLE.has(p.k))p.idle=1;P.push(p)}
 const crowd=inside=>{const n=Math.min(w<500?18:30,Math.max(6,CLK.people(S)+4+CLK.era(S)*2));while(P.length<n)come(inside);while(P.length>n)P.pop()};
 function walk(dt){for(const p of P){p.wait-=dt;if(p.wait<=0){if(CK_IDLE.has(p.k)||Math.random()<.2){p.idle=p.idle?0:1;p.wait=p.idle?1.8+Math.random()*3.6:4.2+Math.random()*7}else p.wait=3+Math.random()*6}
   const spd=(p.idle?0:1)*p.v*(16+tall()*.4)*(rush?1.28:1)*(.72+p.depth*.4);p.x+=p.dir*spd*dt;p.ph+=(p.idle?.85:spd*.11)*dt*6.2;const m=tall()*p.s;if(p.x<-m){p.x=w+m;p.dir=-1}if(p.x>w+m){p.x=-m;p.dir=1}
   const cx=w/2,cy=h*.52,hx=p.x,hy=p.y-tall()*p.s*.45,dx=hx-cx,dy=hy-cy,rad=Math.min(w,h)*.28+tall()*.35;if(dx*dx+dy*dy<rad*rad){const d=Math.hypot(dx,dy)||1;p.x=cx+dx/d*(rad+3);p.y=cy+dy/d*(rad+3)+tall()*p.s*.45;if(Math.abs(dx)<8)p.dir=dx<0?-1:1}
   if(!p.idle&&!CK_IDLE.has(p.k)){const beat=Math.floor(p.ph/Math.PI);if(beat!==p.step){p.step=beat;if(steps.length<48)steps.push({x:p.x+(p.dir>0?4:-4),y:p.y+1,t:play,s:.55+p.depth*.5})}}}
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];if(Math.abs(a.y-b.y)>18)continue;const dx=b.x-a.x,gap=tall()*(a.k>=10||b.k>=10?1.12:.7)*((a.depth+b.depth)/2+.35);if(Math.abs(dx)<gap){const push=(gap-Math.abs(dx))*.5*(dx<0?-1:1);a.x-=push;b.x+=push}}
  if(visit){visit.x+=visit.dir*visit.v*dt;visit.ph+=.16;if(visit.x<-40||visit.x>w+40){const pay=Math.max(4,CLK.sec(S,rush)*7);CLK.add(S,pay);toast('A visitor left a mark · '+CLK.cash(pay),1400);buzz('ok');visit=null;visitWait=28+Math.random()*18}}
  else if((visitWait-=dt)<=0){visit={x:Math.random()<.5?-30:w+30,dir:0,v:34+Math.random()*14,ph:0,y:h*.46};visit.dir=visit.x<0?1:-1;visitWait=99}}
 function drawPaper(){x.fillStyle=CK_PAPER;x.fillRect(0,0,w,h);
  const era=CLK.era(S);x.strokeStyle='rgba(26,24,20,.13)';x.lineWidth=1.2;x.lineCap='round';
  if(era>=1){x.beginPath();x.moveTo(18,22);x.lineTo(28,22);x.moveTo(18,22);x.lineTo(18,32);x.moveTo(w-18,22);x.lineTo(w-28,22);x.moveTo(w-18,22);x.lineTo(w-18,32);x.stroke()}
  if(era>=2){x.beginPath();x.moveTo(w*.12,h*.18);x.quadraticCurveTo(w*.16,h*.14,w*.2,h*.18);x.stroke();x.beginPath();x.arc(w*.84,h*.2,5,0,6.283);x.stroke()}
  if(era>=3){x.beginPath();x.arc(w*.5,h*.16,11,0,6.283);x.stroke();x.beginPath();x.moveTo(w*.5,h*.16);x.lineTo(w*.5,h*.145);x.moveTo(w*.5,h*.16);x.lineTo(w*.512,h*.168);x.stroke()}
  if(era>=4||CLK.has(S,'bridge')){x.beginPath();x.moveTo(w*.08,h*.22);x.quadraticCurveTo(w*.22,h*.17,w*.36,h*.22);x.stroke()}
  if(CLK.has(S,'tower')&&era<3){x.beginPath();x.arc(w*.5,h*.16,9,0,6.283);x.stroke()}
  for(let i=steps.length-1;i>=0;i--){const s=steps[i],age=play-s.t;if(age>1.6){steps.splice(i,1);continue}x.fillStyle=`rgba(26,24,20,${.09*(1-age/1.6)})`;x.beginPath();x.ellipse(s.x,s.y,5.2*s.s,1.8*s.s,0,0,6.283);x.fill()}
  for(let i=dabs.length-1;i>=0;i--){const d=dabs[i],age=play-d.t;if(age>.85){dabs.splice(i,1);continue}const u=age/.85,r=6+u*22;x.strokeStyle=`rgba(26,24,20,${.62*(1-u)})`;x.lineWidth=1.8;x.beginPath();x.arc(d.x,d.y,r,0,6.283);x.stroke();x.fillStyle=`rgba(26,24,20,${.5*(1-u)})`;x.beginPath();x.ellipse(d.x,d.y,4.6*(1-u*.4),3.3*(1-u*.4),.4,0,6.283);x.fill()}}
 function drawPeople(){const list=P.slice().sort((a,b)=>a.y-b.y);if(visit)list.push({x:visit.x,y:visit.y,depth:.4,dir:visit.dir,ph:visit.ph,k:5,s:1,idle:0});
  for(const p of list){const sc=tall()*p.s*(.72+p.depth*.38)/100;x.setTransform(sc*p.dir*dpr,0,0,sc*dpr,p.x*dpr,p.y*dpr);ckPerson(x,p.ph,p.k,p.idle)}
  x.setTransform(dpr,0,0,dpr,0,0)}
 function draw(){x.setTransform(dpr,0,0,dpr,0,0);drawPaper();drawPeople()}
 function shop(){const L=CLK.seen(S),k=L.map(u=>u[0]).join();if(k!==key){const old=new Set(key.split(','));key=k;U.innerHTML=L.map(u=>`<button data-u="${u[0]}"><b>${u[1]}</b><small></small><span><i></i><em></em></span></button>`).join('');size();if(old.size>1||old.has('more'))[...U.children].forEach(e=>{if(!old.has(e.dataset.u))anim(e,[{transform:'translateY(18px) scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:SPR.pop.d,easing:SPR.pop.e})})}
  for(const e of U.children){const u=CLK_UP.find(z=>z[0]===e.dataset.u),n=CLK.has(S,u[0]),c=CLK.price(S,u),top=u[5]&&n>=u[5],locked=S.t<(u[6]||0)||CLK.era(S)<(u[7]||0),far=!n&&locked,ok=CLK.can(S,u);const v=[ok,top,far,n,c,Math.floor(Math.min(1,S.m/c)*50)].join();if(e._v===v)continue;e._v=v;e.classList.toggle('ok',ok);e.classList.toggle('far',far);e.disabled=!!(top||far);e.style.setProperty('--p',top?0:Math.min(1,S.m/Math.max(1,c)));
   e.children[1].textContent=far?(CLK.era(S)<(u[7]||0)?`Reach ${CLK_ERA[u[7]][1]} to unlock`:`Collect ${CLK.cash(u[6]||u[3]*.55)} to unlock`):u[2];e.querySelector('i').textContent=top?'All of them':CLK.cash(c);e.querySelector('em').textContent=n||''}
  const ax=CLK.annexOk(S);Xban.hidden=!ax;if(ax)Xban.innerHTML=`<button id="ckax"><b>Annex a borough</b><small>Keep stamps and lifetime taxes. Start the page again with a permanent +35%.</small><i>${CLK.cash(18e5)}</i></button>`}
 function buy(id,e){const u=CLK_UP.find(z=>z[0]===id);if(!CLK.buy(S,u)){buzz('bad');e&&anim(e,{transform:['none','translateX(-5px)','translateX(5px)','translateX(-3px)','none']},{duration:240});return false}buzz('ok');e&&anim(e,{transform:['scale(.94)','scale(1.02)','scale(1)']},{duration:SPR.pop.d,easing:SPR.pop.e});come(false);crowd(false);shop();nums(0);checkStamps();save();return true}
 {let ht=0,rp=0,sx=0,sy=0,held=false;const stop=()=>{clearTimeout(ht);clearInterval(rp)};U.addEventListener('pointerdown',e=>{const b=e.target.closest('button');stop();held=false;if(!b||b.disabled)return;sx=e.clientX;sy=e.clientY;const id=b.dataset.u;ht=setTimeout(()=>{held=true;rp=setInterval(()=>{const k=U.querySelector(`[data-u="${id}"]`);if(!CLK.can(S,CLK_UP.find(u=>u[0]===id))||!buy(id,k))stop()},120)},380)});U.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>9)stop()});['pointerup','pointercancel','pointerleave'].forEach(t=>U.addEventListener(t,stop));U.addEventListener('contextmenu',e=>e.preventDefault());U.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(held){held=false;return}buy(b.dataset.u,b)});cleanFns.push(stop)}
 Xban.addEventListener('click',e=>{if(!e.target.closest('#ckax'))return;showModal(`<h2>Annex a borough?</h2><p>The treasury empties and the page starts over. Lifetime taxes, stamps, and a permanent +35% stay with you.</p><button class="btn" data-m="y">Annex</button><button class="btn alt" data-m="n">Not yet</button>`,{y:()=>{closeModal();if(CLK.annex(S)){P=[];crowd(true);shown=0;key='';shop();nums(0);save();buzz('win');toast('A new borough joins the city')}},n:closeModal})});
 function pop(v,X,Y,lucky){const f=document.createElement('span');f.className='ptx-p'+(lucky?' l':'');f.textContent='+'+CLK.cash(v);f.style.left=X+'px';f.style.top=Y+'px';F.appendChild(f);const d=(Math.random()-.5)*44,a=f.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:0},{transform:`translate(calc(-50% + ${d*.25}px),-95%) scale(${lucky?1.4:1.08})`,opacity:1,offset:.16},{transform:`translate(calc(-50% + ${d}px),${lucky?-280:-220}%) scale(${lucky?1.18:.94})`,opacity:0}],{duration:RM?500:lucky?1150:800,easing:'cubic-bezier(.2,.7,.4,1)'});a.onfinish=()=>f.remove()}
 function hit(e){const r=F.getBoundingClientRect(),now=performance.now();combo=now-comboT<680?combo+1:1;comboT=now;const k=CLK.hit(S,combo,rush),X=e&&e.clientX?e.clientX-r.left:w/2,Y=e&&e.clientY?e.clientY-r.top:h*.52;buzz(k.lucky||combo>=8?'win':'tap');if(dabs.length<18)dabs.push({x:X,y:Y,t:play});if(F.querySelectorAll('.ptx-p').length<24)pop(k.v,X,Y-18,k.lucky);shown=S.m;nums(0);checkStamps()}
 let pressed=0,keyHeld=0,lastRel=0;
 const burst=()=>{const box=$('#ckburst');if(!box)return;box.innerHTML='';for(let i=0;i<8;i++){const a=i*45+(Math.random()*10-5),el=document.createElement('i');el.style.setProperty('--a',a+'deg');box.appendChild(el);el.animate([{transform:`translate(-50%,-50%) rotate(${a}deg) translateX(28px) scaleX(.3)`,opacity:0},{transform:`translate(-50%,-50%) rotate(${a}deg) translateX(46px) scaleX(1)`,opacity:.95,offset:.28},{transform:`translate(-50%,-50%) rotate(${a}deg) translateX(72px) scaleX(.7)`,opacity:0}],{duration:RM?220:420,easing:'cubic-bezier(.15,.8,.3,1)'});}setTimeout(()=>{if(box)box.innerHTML=''},460)};
 const press=()=>{pressed=1;B.classList.remove('pop');B.classList.add('down')};
 const release=(e,fromKey)=>{if(!pressed&&!fromKey)return;if(performance.now()-lastRel<40)return;lastRel=performance.now();pressed=0;B.classList.remove('down');B.classList.remove('pop');void B.offsetWidth;B.classList.add('pop');burst();hit(e||{clientX:F.getBoundingClientRect().left+w/2,clientY:F.getBoundingClientRect().top+h*.52})};
 B.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();B.setPointerCapture?.(e.pointerId);press()});
 B.addEventListener('pointerup',e=>{e.preventDefault();e.stopPropagation();release(e)});
 B.addEventListener('pointercancel',()=>{pressed=0;B.classList.remove('down')});
 B.addEventListener('click',e=>{if(!e.detail&&performance.now()-lastRel>80)release(e,1)});
 B.addEventListener('contextmenu',e=>e.preventDefault());
 F.addEventListener('pointerdown',e=>{if(e.target.closest('.ptx-d'))return;hit(e)});
 onKey=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(e.type==='keyup'){if(keyHeld){keyHeld=0;release(null,1)}}else if(!keyHeld){keyHeld=1;press()}}};
 const keyUp=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(keyHeld){keyHeld=0;release(null,1)}}};addEventListener('keyup',keyUp);cleanFns.push(()=>removeEventListener('keyup',keyUp));
 function nums(dt){shown+=(S.m-shown)*(dt?Math.min(1,dt*14):1);if(Math.abs(S.m-shown)<.01)shown=S.m;put($('#ckm'),'m',CLK.cash(shown));put($('#cke'),'e',CLK_ERA[CLK.era(S)][1]+(S.boroughs?` · ${S.boroughs} borough${S.boroughs>1?'s':''}`:''));
  const n=CLK.people(S);put($('#ckn'),'n',n===1?'1 person':`${CLK.num(n)} people`);const s=CLK.sec(S,rush);put($('#cks'),'s',s<10?`$${s.toFixed(2)} a second`:`${CLK.cash(s)} a second`);put($('#ckv'),'v',`${CLK.cash(CLK.tap(S)*CLK.comboMul(combo)*CLK.rushMul(S,rush))} a tap`);
  const kb=$('#ckk'),bb=$('#ckb');if(combo>1){kb.hidden=false;kb.textContent='Combo x'+combo}else kb.hidden=true;if(rush>0){bb.hidden=false;bb.textContent='Rush hour · taxes rise'}else bb.hidden=true}
 function checkStamps(){for(const[id,name,ok]of CLK_STAMP)if(ok(S)&&!S.stamps.includes(id)){S.stamps.push(id);stampQ.push(name)}if(stampQ.length){const n=stampQ.shift();toast('Stamp · '+n,1500);buzz('ok')}}
 function frame(t){if(over)return;raf=requestAnimationFrame(frame);if(document.hidden){last=0;return}const dt=last?Math.min(.1,(t-last)/1000):0;last=t;play+=dt;
  if(rush>0){rush-=dt;if(rush<=0){rush=0;rushWait=48+Math.random()*22}}
  else if((rushWait-=dt)<=0){rush=10+CLK.has(S,'stall')*.5;S.rushN=(S.rushN||0)+1;toast('Rush hour on the page',1400);buzz('win');checkStamps()}
  if(performance.now()-comboT>720)combo=0;
  CLK.add(S,CLK.sec(S,rush)*dt);walk(dt);draw();nums(dt);shop();if(stampQ.length)checkStamps();if((saveT+=dt)>4){saveT=0;save()}}
 function menu(){buzz('tap');openMenu(act,`<button data-a="t"><span>Collected so far: ${CLK.cash(S.t)}</span></button><button data-a="s"><span>Stamps: ${S.stamps.length} of ${CLK_STAMP.length}</span></button><button data-a="r"><span>Start over</span>↺</button>`,{t:closeMenu,s:()=>{closeMenu();showModal(`<h2>City stamps</h2><p>${S.stamps.length} of ${CLK_STAMP.length} collected.</p><p>${CLK_STAMP.map(z=>S.stamps.includes(z[0])?'✓ '+z[1]:'· '+z[1]).join('<br>')}</p><button class="btn" data-m="n">Back to the page</button>`,{n:closeModal})},r:()=>{closeMenu();showModal(`<h2>Start over?</h2><p>Everybody leaves but one, and the money goes back to $0.</p><button class="btn" data-m="y">Start over</button><button class="btn alt" data-m="n">Keep my city</button>`,{y:()=>{closeModal();Object.assign(S,CLK.fresh());P=[];crowd(true);shown=0;key='';combo=0;shop();nums(0);save();buzz('ok')},n:closeModal})}})}
 const vis=()=>{if(document.hidden){save();last=0}},rs=()=>size();document.addEventListener('visibilitychange',vis);addEventListener('pagehide',save);addEventListener('resize',rs);
 cleanup=()=>{over=true;cancelAnimationFrame(raf);save();cleanFns.forEach(f=>f());document.removeEventListener('visibilitychange',vis);removeEventListener('pagehide',save);removeEventListener('resize',rs);closeMenu();onKey=null;R.classList.remove('clon','ckw')};
 checkStamps();shop();size();crowd(true);nums(0);raf=requestAnimationFrame(frame)}
