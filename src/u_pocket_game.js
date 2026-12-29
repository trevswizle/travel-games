/* ==================================================================================
   POCKET CITY, the game: you lead one of the tribes, from a campfire to a rocket.
   Swipe the coins your people make, spend them on cards, put each card where its neighbors like it,
   and the town grows around what you choose. Nothing in here draws anything.
   ================================================================================== */
/* what stands next to what: every building belongs to one of six groups */
const PG_GRP={house:'home',duplex:'home',apt:'home',shop:'shop',cafe:'shop',market:'shop',works:'work',office:'work',park:'green',plaza:'green',pond:'green',fountain:'green',grove:'green',farm:'farm',barn:'farm'},pgG=t=>PG_GRP[t]||'town';
const PG_GN={home:'homes',shop:'shops',work:'work',green:'nature',farm:'farms',town:'town places'};
/* c: price, b: worth on its own, k: what it likes (and doesn't) within reach, o: how it feels about another one of the same */
const PG_C={
 house:{c:9,b:1,k:{green:1,shop:1,town:1,work:-1}},duplex:{c:13,b:3,k:{green:1,shop:1,town:1,work:-1}},apt:{c:24,b:6,k:{green:2,shop:1,town:1,work:-1}},
 farm:{c:11,b:3,k:{farm:2,green:1}},barn:{c:10,b:2,k:{farm:3}},
 grove:{c:5,b:1,k:{green:1,home:1}},pond:{c:12,b:2,k:{home:1,farm:1,green:1}},park:{c:15,b:3,k:{home:1,shop:1,work:-1}},plaza:{c:18,b:3,k:{shop:2,town:2}},fountain:{c:10,b:2,k:{green:2,town:1}},
 hall:{c:14,b:5,k:{home:1},o:-8},totem:{c:10,b:2,k:{home:1,green:1},o:-3},well:{c:9,b:2,k:{home:1,farm:1},o:-3},
 shop:{c:12,b:3,k:{home:1,town:1},o:-1},cafe:{c:13,b:3,k:{green:2,work:1}},market:{c:22,b:5,k:{farm:2,shop:2}},
 works:{c:20,b:7,k:{work:2,farm:1,home:-1}},office:{c:30,b:10,k:{work:2,shop:1}},
 school:{c:22,b:6,k:{home:1,green:1},o:-8},clinic:{c:16,b:5,k:{home:1},o:-6},tower:{c:12,b:3,k:{work:2,farm:1},o:-3},
 police:{c:22,b:6,k:{shop:2,home:1},o:-8},fire:{c:22,b:6,k:{work:2,home:1},o:-8},hospital:{c:32,b:9,k:{home:1,green:2},o:-12},arena:{c:40,b:14,k:{home:1,shop:1},o:-14},
 stones:{c:0,b:14,k:{home:1,green:1}},mill:{c:0,b:20,k:{farm:2,home:1}},cath:{c:0,b:26,k:{home:1,town:2}},wheel:{c:0,b:32,k:{home:1,shop:2}},rocket:{c:0,b:40,k:{work:3,town:2}}};
/* the cards each age can deal, and how many levels before its great work can be built */
const PG_AGE=[
 {pay:1,cost:1,lv:3,w:'stones',wc:75,party:'Drum circle',deck:{house:5,farm:4,pond:2,grove:3,totem:2,hall:2}},
 {pay:3,cost:1.35,lv:4,w:'mill',wc:85,party:'Harvest feast',deck:{house:4,farm:3,barn:2,pond:1,grove:2,well:2,hall:1,shop:4,cafe:3,market:2,works:3,park:3}},
 {pay:9,cost:1.9,lv:5,w:'cath',wc:95,party:'Royal feast',deck:{house:2,duplex:4,barn:1,farm:1,shop:3,cafe:3,market:2,works:3,school:2,clinic:2,plaza:2,fountain:2,park:3,grove:1}},
 {pay:27,cost:2.7,lv:6,w:'wheel',wc:105,party:'Grand fair',deck:{duplex:3,apt:4,shop:3,cafe:3,market:2,works:4,school:1,police:2,fire:2,hospital:2,tower:2,park:3,plaza:2,fountain:2}},
 {pay:81,cost:3.8,lv:7,w:'rocket',wc:120,party:'Street party',deck:{duplex:1,apt:4,office:5,shop:3,cafe:3,market:1,hospital:1,police:1,fire:1,school:1,park:3,plaza:3,fountain:2,arena:2}}];
/* the same card has another name in another age */
const PG_NAME={house:['Hut','Cottage','House','House','House'],hall:['Campfire','Longhouse','Castle','City hall','City hall'],works:['Smithy','Smithy','Forge','Factory','Workshop'],school:['School','School','Abbey','School','School'],clinic:['Healer','Healer','Healer','Clinic','Clinic'],cafe:['Inn','Inn','Inn','Cafe','Cafe'],shop:['Stall','Stall','Stall','Shop','Shop'],duplex:['Row houses','Row houses','Row houses','Row houses','Row houses'],park:['Meadow','Meadow','Garden','Park','Park'],farm:['Field','Field','Field','Farm','Farm'],market:['Market','Market','Market','Market','Market']};
const PG_WISH={farm:'a field',pond:'a pond',grove:'some trees',totem:'a totem',hall:'a gathering place',well:'a well',shop:'a shop',cafe:'an inn',market:'a market',works:'a workshop',park:'a park',house:'neighbors',duplex:'neighbors',apt:'neighbors',school:'a school',clinic:'a healer',plaza:'a square',fountain:'a fountain',police:'a police station',fire:'a fire house',hospital:'a hospital',tower:'a water tower',office:'offices',arena:'a stadium',barn:'a barn'};
/* pick one of three each time the town levels up. r: 0 plain, 1 rare, 2 great */
const PG_BOON={
 wage:{n:'Good wages',t:'Homes pay 40% more',m:5,r:0},trade:{n:'Busy shops',t:'Shops pay 50% more',m:5,r:0},green:{n:'Green thumb',t:'Nature and farms pay 60% more',m:4,r:0},craft:{n:'Hard workers',t:'Work and town places pay 50% more',m:4,r:0},
 cheap:{n:'Barter',t:'Cards cost 10% less',m:4,r:0},purse:{n:'Deep pockets',t:'Roofs hold twice as many coins',m:3,r:0},reach:{n:'Long fingers',t:'Your swipe reaches farther',m:2,r:0},fam:{n:'Open doors',t:'Every card brings 50% more families',m:3,r:0},
 combo:{n:'Hot streak',t:'Each coin in a row adds 1% more',m:3,r:1},coll:{n:'Collector',t:'Someone from town picks up coins for you',m:4,r:1},gold:{n:'Gold coins',t:'1 coin in 25 is gold and pays 10 times more',m:3,r:1},fest:{n:'Party people',t:'The party meter fills 35% faster',m:3,r:1},wish:{n:'Big hearts',t:'Wishes pay double',m:2,r:1},luck:{n:'Lucky town',t:'Surprises come 25% sooner',m:3,r:1},peek:{n:'Surveyor',t:'Shows the best spot for every card',m:1,r:1},
 chain:{n:'Chain reaction',t:'A coin can pop the ones next to it',m:3,r:2},twin:{n:'Two for one',t:'1 card in 8 stays in your hand when played',m:2,r:2},nbr:{n:'Good neighbors',t:'Everything cards like counts 25% more',m:3,r:2},long:{n:'Long party',t:'Parties last 6 seconds longer',m:2,r:2},hand:{n:'Bigger hand',t:'Hold one more card',m:1,r:2}};
/* what the old worlds leave behind: bought with legends, kept forever */
const PG_LEG={
 pay:{n:'Golden age',t:'All coins +25%',m:20,c:n=>2+n*2},start:{n:'Buried treasure',t:'Start each world with coins',m:6,c:n=>2+n*2},mem:{n:'Old wisdom',t:'Start each world with a power you pick',m:3,c:n=>4+n*5},learn:{n:'Fast learners',t:'Level up with 8% fewer points',m:5,c:n=>3+n*3},
 party:{n:'Party spirit',t:'The party meter fills 20% faster',m:5,c:n=>3+n*2},gold:{n:'Lucky charm',t:'Golden cards turn up more often',m:5,c:n=>3+n*3},amb:{n:'Good name',t:'Countries join you for 12% less',m:5,c:n=>3+n*3},dream:{n:'Sweet dreams',t:'Earn 50% more while you are away',m:3,c:n=>3+n*3}};
const pgFmt=n=>{n=Math.floor(n);if(n<10000)return n.toLocaleString('en-US');const U=['K','M','B','T','Qa','Qi','Sx','Sp','Oc'];let u=-1;while(n>=1000&&u<8){n/=1000;u++}n+=1e-9;return(n>=100?Math.floor(n):n>=10?Math.floor(n*10)/10:Math.floor(n*100)/100)+U[u]};

const PG={
 CYC:10,REACH:3,
 /* ---------- a new game: the first tribe is yours ---------- */
 begin(S,lg){lg=lg||PG.legends();S.g={v:1,c:S.cs[0].id,coin:0,all:0,lv:1,al:1,xp:0,hand:[],pend:0,offer:null,bn:{},wish:null,wt:22,sup:55,room:0,gt:0,meter:0,need:45,fest:0,na:0,n:0,free:0,won:0,W:[],t:0,nw:0,best:0,h:{...lg.have},gone:0};
  S.budget=0;S.auto=1;const g=S.g;g.coin=16+(g.h.start?[0,40,120,300,700,1500,3000][g.h.start]:0);g.pend=g.h.mem||0;for(const b of PG.list(S))b.pf=.75;PG.fill(S);return S},
 legends(){const o=LS.get('g_pocket_lg',null)||{};return{n:o.n|0,all:o.all|0,have:o.have&&typeof o.have==='object'?o.have:{}}},
 saveLegends(o){LS.set('g_pocket_lg',o)},
 on:S=>!!(S&&S.g),bn:(S,k)=>S.g.bn[k]||0,lg:(S,k)=>S.g.h[k]||0,
 home:S=>pcCap(S,S.g.c)||S.towns[0],age:S=>pcAge(S,PG.home(S)),A:S=>PG_AGE[PG.age(S)],
 /* which towns are mine, and every building in them */
 towns(S){const k=S.towns.length+'|'+(S.g.won||0),g=S.g;if(!g._T||g._Tk!==k){PG.hide(g,'_T',new Set(S.towns.filter(t=>t.c===g.c).map(t=>t.id)));PG.hide(g,'_Tk',k)}return g._T},
 hide(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})},
 mine:(S,b)=>PG.towns(S).has(b.tn),
 list(S){const g=S.g,k=S.rv+'|'+S.blds.length+'|'+S.towns.length+'|'+g.won;if(g._Lk!==k){const T=PG.towns(S);PG.hide(g,'_L',S.blds.filter(b=>T.has(b.tn)));PG.hide(g,'_Lk',k)}return g._L},
 pop(S){let n=0;const T=PG.towns(S);for(const t of S.towns)if(T.has(t.id))n+=t.pop||0;return n},
 /* where you stand among the countries of the world */
 table(S){const L=[];for(const K of S.cs){if(!pcCap(S,K.id))continue;L.push({K,p:PC.cpop(S,pcCap(S,K.id)),me:K.id===S.g.c})}return L.sort((a,b)=>b.p-a.p||(b.me?1:0)-(a.me?1:0))},
 rank(S){const L=PG.table(S);return{r:L.findIndex(o=>o.me)+1,n:L.length,L}},

 /* ---------- who's next to whom ---------- */
 near(S,b,ig){const[x,y,w,h]=PC.foot(b),R=PG.REACH,o=[],seen=new Set();for(let j=y-R;j<y+h+R;j++)for(let i=x-R;i<x+w+R;i++){if(!PC.inb(i,j))continue;const id=S.B[PC.I(i,j)];if(!id||id===b.id||seen.has(id)||ig&&ig.has(id))continue;const dx=i<x?x-i:i>=x+w?i-x-w+1:0,dy=j<y?y-j:j>=y+h?j-y-h+1:0;if(dx*dx+dy*dy>R*R+.5)continue;seen.add(id);const n=S.by.get(id);if(n)o.push(n)}return o},
 /* something came, went or moved here: it and its neighbors get counted again */
 touch(S,b){if(!S.g)return;PG.hide(b,'_pt',null);for(const n of PG.near(S,b))PG.hide(n,'_pt',null);PG.hide(S.g,'_dirty',1)},
 /* how much building a cares about having t next to it */
 like(S,a,t){const C=PG_C[a];if(!C)return 0;let v=a===t&&C.o!=null?C.o:C.k[pgG(t)]||0;if(v>0)v*=1+.25*PG.bn(S,'nbr');return v},
 pts(S,b,N){let p=PG_C[b.t]?PG_C[b.t].b:1;for(const n of N||PG.near(S,b))p+=PG.like(S,b.t,n.t);return p},
 /* the townspeople themselves: a dollar each */
 ppl(S,b){return b._pp||0},
 mult(S,b){const g=pgG(b.t),B=PG.bn;return(1+(g==='home'?.4*B(S,'wage'):g==='shop'?.5*B(S,'trade'):g==='green'||g==='farm'?.6*B(S,'green'):.5*B(S,'craft')))*(1+(b.st||0))*(b.gold?3:1)*(1+.25*PG.lg(S,'pay'))*PG.A(S).pay},
 /* what one building pays each round. Worked out again whenever the map changes */
 pay:(S,b)=>b._pay||0,
 count(S){const g=S.g,L=PG.list(S),H=new Map();for(const f of S.folk)if(f.h)H.set(f.h,(H.get(f.h)||0)+1);if(g._nb!==PG.bn(S,'nbr')){for(const b of L)PG.hide(b,'_pt',null);PG.hide(g,'_nb',PG.bn(S,'nbr'))}const jo=new Set(S.towns.filter(t=>t.jo).map(t=>t.id));let sum=0,P=0;for(const b of L){b._pp=H.get(b.id)||0;if(b._pt==null)PG.hide(b,'_pt',PG.pts(S,b));const home=pgG(b.t)==='home',p=home?(b._pp?Math.max(1,b._pp+b._pt-1):0):Math.max(1,b._pt);PG.hide(b,'_pay',p*PG.mult(S,b)*(jo.has(b.tn)?.5:1));if(!b.build||b.p0)sum+=b._pay;if(!jo.has(b.tn))P+=Math.max(1,b._pt)+b._pp}g.P=P;PG.hide(g,'_dirty',0);PG.hide(g,'rate',sum/PG.CYC);return sum},
 rate(S){if(S.g.rate==null)PG.count(S);return S.g.rate},

 /* ---------- cards ---------- */
 name:(S,t)=>PG_NAME[t]?PG_NAME[t][PG.age(S)]:PC_BLD[t].n,
 /* the bigger the town, the dearer the next thing. Powers, stars and friends don't count, so they really pay off */
 price(S,c){const g=S.g,a=PG.A(S);if(g.P==null)PG.count(S);if(c.w&&g.wp&&g.wp[0]===c.t)return PG.nice(g.wp[1]*(1-.1*PG.bn(S,'cheap')));const v=PG.nice((c.w?a.wc:PG_C[c.t].c*(c.gold?1.8:1))*a.pay*a.cost*(.12+g.P/PG.KP)*Math.min(1,.4+g.P/130)*(1-.1*PG.bn(S,'cheap')));/* the great work keeps the price it had when you first saw it, so saving up always gets you there */if(c.w)g.wp=[c.t,v/(1-.1*PG.bn(S,'cheap'))];return v},KP:7.5,
 nice:n=>{if(n<20)return Math.max(1,Math.round(n));const k=Math.pow(10,Math.floor(Math.log10(n))-1);return Math.round(n/k)*k},
 size:S=>3+(PG.bn(S,'hand')?1:0),
 draw(S,not){const g=S.g,A=PG.A(S),L=PG.list(S),n=t=>L.reduce((a,b)=>a+(b.t===t?1:0),0),W=[];let sum=0;for(const t in A.deck){if(g.hand.some(c=>c&&c.t===t)||not&&not.includes(t))continue;let w=A.deck[t];const o=PG_C[t].o;if(o<=-6&&n(t)*70>PG.pop(S)-10)w=n(t)?0:w*1.6;else if(o<=-6&&!n(t))w*=2;if(g.wish&&g.wish.k==='near'&&g.wish.t===t)w=Math.max(w,3)*4;if(!w)continue;sum+=w;W.push([t,sum])}
  let r=Math.random()*sum,t='house';for(const[k,v]of W)if(r<=v){t=k;break}const c={t};if(g.n>5&&Math.random()<.05+.02*PG.lg(S,'gold'))c.gold=1;return c},
 fill(S){const g=S.g,n=PG.size(S);while(g.hand.length<n)g.hand.push(null);for(let i=0;i<n;i++)if(!g.hand[i])g.hand[i]=g.n===0&&!g.gone&&i<3&&g.t<1?{t:['farm','house','grove'][i]}:PG.draw(S);return g.hand},
 shuffle(S){const g=S.g,c=PG.shufCost(S);if(g.coin<c)return false;g.coin-=c;const was=g.hand.map(c=>c&&c.t);g.free=50;for(let i=0;i<g.hand.length;i++)if(!g.hand[i]||!g.hand[i].gold)g.hand[i]=null;for(let i=0;i<g.hand.length;i++)if(!g.hand[i])g.hand[i]=PG.draw(S,was);return true},
 shufCost(S){return S.g.free>0?PG.nice(PG.price(S,{t:'house'})*.6):0},
 /* the great work of this age, once the town has learned enough */
 wonder(S){const g=S.g,a=PG.age(S);if(g.al<=PG_AGE[a].lv||g.W.includes(PG_AGE[a].w))return null;return{t:PG_AGE[a].w,w:1}},

 /* ---------- where a card may go ---------- */
 /* every spot for this card in my towns: next to a road (fields and gardens may also sit by a building), never where a street is planned */
 spots(S,t,at){const D=PC_BLD[t],T=PG.towns(S),out=[],soft=PG.age(S)>=2,free='pf'.includes(D.k);for(const tn of S.towns){if(!T.has(tn.id)||at&&Math.hypot(tn.x-at[0],tn.y-at[1])>at[2])continue;const pl=PC.plan(tn).tiles,R=Math.min(tn.sat?13:19,PC.radius(S,tn)+4.5);for(let rot=0;rot<(D.w===D.h?1:2);rot++){const w=rot?D.h:D.w,h=rot?D.w:D.h;for(let y=Math.max(1,Math.floor(tn.y-R));y+h<PC_N&&y<=tn.y+R;y++)spot:for(let x=Math.max(1,Math.floor(tn.x-R));x+w<PC_N&&x<=tn.x+R;x++){let over=0,road=0,by=0;
     for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=PC.I(x+i,y+j),id=S.B[k];if(S.R[k]||S.T[k]&1||pl.has(k))continue spot;if(id){const b=S.by.get(id);if(!b||b.name||b.st||b.gold||b.wonder||b.build&&b.own||!soft||b.t===t&&b.own)continue spot;over=Math.max(over,b.own?2:1)}}
     for(let i=0;i<w;i++){const a=S.R[PC.I(x+i,y-1)],b=S.R[PC.I(x+i,y+h)];if(a&&a!==4||b&&b!==4)road=1;if(free&&(S.B[PC.I(x+i,y-1)]||S.B[PC.I(x+i,y+h)]))by=1}for(let j=0;j<h;j++){const a=S.R[PC.I(x-1,y+j)],b=S.R[PC.I(x+w,y+j)];if(a&&a!==4||b&&b!==4)road=1;if(free&&(S.B[PC.I(x-1,y+j)]||S.B[PC.I(x+w,y+j)]))by=1}
     if(!road&&!by)continue;const q=PC.townAt(S,x,y);if(q&&!T.has(q.id))continue;out.push({x,y,rot,w,h,over})}}}return out},
 /* houses that would have to make way */
 under(S,s){const o=new Set();for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const id=S.B[PC.I(s.x+i,s.y+j)];if(id)o.add(id)}return o},
 /* what the card would be worth there: itself, and what it does for everyone around it */
 value(S,t,s){const ig=PG.under(S,s),b={id:-1,t,x:s.x,y:s.y,w:PC_BLD[t].w,h:PC_BLD[t].h,rot:s.rot},N=PG.near(S,b,ig),L=[];let own=PG_C[t].b,sum;for(const n of N){const v=PG.like(S,t,n.t)+PG.like(S,n.t,t);own+=PG.like(S,t,n.t);if(v)L.push([n,v])}sum=PG_C[t].b;for(const[,v]of L)sum+=v;/* and what is lost with whatever has to make way */for(const id of ig){const b=S.by.get(id);if(!b)continue;sum-=PG_C[b.t].b;for(const n of PG.near(S,b,ig))sum-=PG.like(S,b.t,n.t)+PG.like(S,n.t,b.t)}return{sum:Math.round(sum),own,L,ig}},
 best(S,t,L){let m=null,v=-1e9;for(const s of L||PG.spots(S,t)){const q=PG.value(S,t,s).sum-(s.over?3:0)+Math.random()*.2;if(q>v){v=q;m=s}}return m},
 /* put it down. Points move the town along, and the neighbors pay you on the spot */
 play(S,i,s){const g=S.g,c=i<0?PG.wonder(S):g.hand[i];if(!c)return null;const cost=PG.price(S,c);if(g.coin<cost)return null;const v=PG.value(S,c.t,s);g.coin-=cost;for(const id of v.ig){const b=S.by.get(id);if(b){S.ev.push({k:'down',b});PC.del(S,b)}}
  const b=PC.make(S,c.t,s.x,s.y,{rot:s.rot});b.own=1;if(c.gold)b.gold=1;b.face=PC.faceRoad(S,b);PC.start(b);b.bt=b.build=c.w?5:1.5;b.wait=.5;b.born=S.tick;PC.add(S,b);b.pf=0;S.ev.push({k:'site',b});g.n++;
  const pts=Math.max(1,v.sum)*(c.gold?2:1),cash=pts*PG.A(S).pay*(1+.25*PG.lg(S,'pay'));PG.get(S,cash);g.xp+=c.w?0:pts;g.room+=(c.w?5:.25+pts*.045)*(1+.5*PG.bn(S,'fam'));let stay=0;
  if(c.w){g.W.push(c.t);b.wonder=1}else{g.na++;stay=!c.gold&&Math.random()<.125*PG.bn(S,'twin')?1:0;if(!stay)g.hand[i]=null}PG.hide(g,'_dirty',1);const wd=PG.wishTry(S,b);PG.fill(S);return{b,pts,cash,L:v.L,cost,stay,wish:wd,c}},
 get(S,n){S.g.coin+=n;S.g.all+=n},
 needXP(S){const l=S.g.lv;return Math.round((9+l*9.5)*(1-.08*PG.lg(S,'learn')))},
 /* did that do it? One level at a time, so each one gets its moment */
 level(S){const g=S.g,n=PG.needXP(S);if(g.xp<n)return false;g.xp-=n;g.lv++;g.al++;g.pend++;if(g.lv>8&&g.lv%4===0)g.set=(g.set||0)+1;return true},
 /* three powers to pick from */
 offer(S){const g=S.g;if(g.offer&&g.offer.length)return g.offer;const P=Object.keys(PG_BOON).filter(k=>(g.bn[k]||0)<PG_BOON[k].m&&!(k==='chain'&&g.lv<4)&&!(k==='wish'&&g.lv<3)),o=[],w=k=>[10,5,2][PG_BOON[k].r]*(g.bn[k]?1.25:1);while(o.length<3&&P.length){let r=Math.random()*P.reduce((a,k)=>a+w(k),0),i=0;for(;i<P.length-1;i++){r-=w(P[i]);if(r<=0)break}o.push(P.splice(i,1)[0])}g.offer=o;return o},
 pick(S,k){const g=S.g;if(!g.pend)return;g.bn[k]=(g.bn[k]||0)+1;g.pend--;g.offer=null;PG.hide(g,'_dirty',1);PG.fill(S);PG.count(S)},
 /* the great work stands: the next age begins */
 ageUp(S){const g=S.g,T=PG.home(S);if(T.age>=4)return false;T.age++;T.at=S.tick;for(const t of S.towns)if(t.c===g.c&&t.age<T.age){t.age=T.age;t.at=S.tick}g.al=1;g.na=0;for(let i=0;i<g.hand.length;i++)g.hand[i]=null;PG.fill(S);g.room+=3;PG.hide(g,'_dirty',1);PG.count(S);g.set=(g.set||0)+(T.age>1?2:1);return true},
 /* one building steps into the new age */
 renew(S,b){const a=PG.age(S);if(b.era>=a||b.wonder)return false;const m=PC.make(S,b.t,b.x,b.y,{era:a});for(const k of['roof','fac','hatch','shape','props'])if(!b.lock[k])b[k]=m[k];b.era=a;S.rv++;return true},

 /* ---------- raising a building ---------- */
 upCost(S,b){if((b.st||0)>=5)return 0;const p=pgG(b.t)==='home'?Math.max(2,(b._pp||2)+(b._pt||0)-1):Math.max(2,b._pt||2);return PG.nice(p*PG.A(S).pay*PG.A(S).cost*14*Math.pow(3,b.st||0)*(b.gold?3:1)*(1-.05*PG.bn(S,'cheap')))},
 up(S,b){const c=PG.upCost(S,b);if(!c||S.g.coin<c)return false;S.g.coin-=c;b.st=(b.st||0)+1;b.own=1;const f=PC_BLD[b.t].fl;if(f[1]&&!b.lock.floors&&!b.wonder&&b.floors<Math.max(f[1],PC_AGES[b.era].fl))b.floors++;b.fx=1;S.rv++;PG.count(S);return true},

 /* ---------- countries ---------- */
 joinCost(S,K){const T=pcCap(S,K.id);if(!T)return 0;return PG.nice(Math.max(40,PC.cpop(S,T))*PG.A(S).pay*PG.A(S).cost*110*Math.pow(.88,PG.lg(S,'amb'))*(1+.2*S.g.won))},
 pour(S,K,n){const g=S.g,c=PG.joinCost(S,K);K.gift=K.gift||0;n=Math.min(n,g.coin,Math.max(0,c*(1-K.gift)));g.coin-=n;K.gift=Math.min(1,K.gift+n/c);if(K.gift>=.9995){PG.join(S,K);return 2}return n>0?1:0},
 join(S,K){const g=S.g;for(const t of S.towns)if(t.c===K.id){t.c=g.c;t.jo=1}g.won++;g.pend++;K.joined=1;PC.claims(S);PG.hide(g,'_dirty',1);PG.count(S);PC.stats(S)},

 /* ---------- wishes: somebody who really lives here wants something ---------- */
 wishNew(S){const g=S.g,T=PG.home(S),A=PG.A(S),F=S.folk.filter(f=>{const b=S.by.get(f.h);return b&&b.tn===T.id&&f.ag>7});if(!F.length)return null;const f=pcPick(F,Math.random),R=Math.random(),job=S.by.get(f.j);let w={f:f.id};
  if(R<.68||g.lv<3){const D=Object.keys(A.deck).filter(t=>!(PG_C[t].o<=-6&&PG.list(S).some(b=>b.t===t)));const t=pcPick(D,Math.random);w.k='near';w.t=t}
  else if(R<.82&&job&&PG.mine(S,job)&&f.ag>17&&(job.st||0)<3){w.k='up';w.b=job.id}else if(R<.92){w.k='streak';w.n=Math.min(30,8+g.lv)}else w.k='party';w.r=Math.max(12*A.pay,PG.rate(S)*28);return g.wish=w},
 wishText(S,w){const f=S.fk.get(w.f);if(!f)return'';if(w.k==='near')return`wants ${PG_WISH[w.t]} near home`;if(w.k==='up'){const b=S.by.get(w.b);return b?`wants ${PC.place(S,b)} upgraded`:''}if(w.k==='streak')return`dares you: ${w.n} coins in a row`;return'wants a party'},
 wishTry(S,b){const w=S.g.wish;if(!w||w.k!=='near')return null;const f=S.fk.get(w.f),h=f&&S.by.get(f.h);if(!h||!(b.t===w.t||pgG(b.t)==='home'&&pgG(w.t)==='home'))return null;const[x,y,W,H]=PC.foot(b),[u,v,P,Q]=PC.foot(h),dx=Math.max(0,x-u-P,u-x-W),dy=Math.max(0,y-v-Q,v-y-H);return Math.hypot(dx,dy)<=5?PG.grant(S):null},
 grant(S){const g=S.g,w=g.wish;if(!w)return null;const f=S.fk.get(w.f),r=w.r*(1+PG.bn(S,'wish')),x=Math.round(5+g.lv*1.5);g.wish=null;g.wt=16+Math.random()*12;g.nw++;PG.get(S,r);g.xp+=x;if(f)PC.recall(S,f,'wish',w.k==='near'?`Wished for ${PG_WISH[w.t]}, and got it`:'Had a wish come true');return{f,r,x,w}},

 /* ---------- the clock, called from every step ---------- */
 step(S,dt){const g=S.g,L=PG.list(S),fast=S.fast;g.t+=dt;if(g.free>0)g.free-=dt;
  g.ct=(g.ct||0)+dt;if(g.ct>1||g._dirty){g.ct=0;PG.count(S)}
  if(!fast){const hold=PG.hold(S),v=dt/PG.CYC*(g.fest>0?8:1);let over=0;for(const b of L){if(b.build&&!b.p0||!b._pay)continue;b.pf=(b.pf==null?Math.random()*.9:b.pf)+v;if(b.pf>hold){over+=(b.pf-hold)*b._pay;b.pf=hold}}if(over)PG.get(S,over*.35);if(g.fest>0){g.fest-=dt;if(g.fest<=0){g.fest=0;S.ev.push({k:'festEnd'})}}}
  /* families come because of what you build, and one now and then just because */
  g.room+=dt/42;g.gt+=dt;if(g.room>=1&&g.gt>(fast?4:1.4)){g.gt=0;if(PG.grow(S))g.room--;else g.gt=-3}
  g.rt=(g.rt||0)+dt;if(g.rt>3.1){g.rt=0;PG.streets(S);if(g.set>0&&!S.exp&&PC.setOut(S,g.c))g.set--}
  if(g.wish){const f=S.fk.get(g.wish.f);if(!f||!f.h||g.wish.k==='up'&&!S.by.get(g.wish.b))g.wish=null,g.wt=4}else if(!fast&&g.n>2&&(g.wt-=dt)<=0){if(PG.wishNew(S))S.ev.push({k:'wish'});else g.wt=5}},
 hold:S=>3*(1+PG.bn(S,'purse')),
 /* townspeople put up their own homes, close to what they like */
 grow(S){const T0=PG.home(S),L=S.towns.filter(t=>t.c===S.g.c),T=L.length>1&&Math.random()<.28?pcPick(L,Math.random):T0,a=pcAge(S,T),R=Math.random(),try1=t=>PC.put(S,T,t);if(S.blds.length>=PC_MAX+500)return false;
  const b=a>=3&&R<.34&&PC.cpop(S,T)>90&&try1('apt')||a>=2&&R<.6&&try1('duplex')||try1('house');if(!b)return false;b.bt=b.build=Math.min(b.build,2.2);PG.hide(S.g,'_dirty',1);return true},
 /* and lay the next street before they run out of room */
 streets(S){for(const T of S.towns){if(T.c!==S.g.c||S.q.some(q=>q.tn===T.id&&!q.up))continue;const p=PC.plan(T),r=Math.min(24,PC.radius(S,T)+4)|0;let n=0,h=0;for(const b of S.blds)if(b.tn===T.id)h++;for(let y=Math.max(1,T.y-r);y<=Math.min(PC_N-2,T.y+r);y++)for(let x=Math.max(1,T.x-r);x<=Math.min(PC_N-2,T.x+r);x++){const i=y*PC_N+x;if(S.R[i]||S.B[i]||S.T[i]&1||p.tiles.has(i))continue;if(S.R[i-1]||S.R[i+1]||S.R[i-PC_N]||S.R[i+PC_N])n++}if(n<(T.sat?8:16)+h*.3)PC.growRoad(S,T)}},
 /* ---------- parties ---------- */
 cheer(S,n){const g=S.g;if(g.fest>0)return false;const was=g.meter;g.meter=Math.min(g.need,g.meter+n*(1+.35*PG.bn(S,'fest'))*(1+.2*PG.lg(S,'party')));return was<g.need&&g.meter>=g.need},
 party(S){const g=S.g;if(g.meter<g.need||g.fest>0)return false;g.meter=0;g.need=Math.min(320,Math.round(g.need*1.22));g.fest=12+6*PG.bn(S,'long');for(const b of PG.list(S))b.pf=Math.max(b.pf||0,.7+Math.random()*.5);return g.wish&&g.wish.k==='party'?PG.grant(S)||true:true},
 /* swiping: how much each coin in a row adds */
 streak:(S,n)=>1+Math.min(n,60)*(.01+.01*PG.bn(S,'combo')),
 take(S,L,n){let v=0;for(const b of L){const k=Math.floor(b.pf||0);if(k<1)continue;v+=k*b._pay;b.pf-=k}if(!v)return null;const gold=PG.bn(S,'gold')&&Math.random()<.04*PG.bn(S,'gold')?10:1;v*=PG.streak(S,n)*gold;PG.get(S,v);return{v,gold:gold>1}},

 /* ---------- time away ---------- */
 /* a good welcome back, but never so much that it plays the game for you: about four minutes' worth for an hour away, ten at most */
 away(S,sec){return sec<60?0:PG.rate(S)*600*sec/(sec+5400)*(1+.5*PG.lg(S,'dream'))},
 /* ---------- the rock ---------- */
 worth(S){const g=S.g;return g.W.length*(g.W.length+1)+g.won*2+Math.floor((g.lv-1)/3)},
 /* saved with the city */
 pack(S){const g={...S.g};for(const k in g)if(typeof g[k]==='number'&&!Number.isInteger(g[k]))g[k]=+g[k].toFixed(2);return g},
 unpack(S,o){const g=S.g={...o};if(!S.cs.some(c=>c.id===g.c))g.c=S.cs[0].id;g.hand=(Array.isArray(g.hand)?g.hand:[]).filter(c=>!c||PG_C[c.t]).slice(0,4);g.bn=g.bn||{};g.h=PG.legends().have;g.W=Array.isArray(g.W)?g.W:[];g.fest=0;for(const k of['coin','all','xp','lv','al','pend','wt','sup','room','gt','meter','need','na','n','free','won','t'])g[k]=+g[k]||0;g.lv=Math.max(1,g.lv);g.al=Math.max(1,g.al);g.need=Math.max(45,g.need);PG.fill(S)}
};
