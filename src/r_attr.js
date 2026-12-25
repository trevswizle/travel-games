
/* ==================================================================================
   CITY LIFE: ATTRIBUTES, PERKS, AND THE HAND YOU'RE DEALT (added on to CLR, no drawing)
   Seven attributes, 1 to 10. Every attempt in the game leans on one of them, and they grow when you use them.
   Every birthday deals you a hand of life cards. You have to play at least one before you can turn a year older.
   ================================================================================== */
const CL_ATR={str:['Strength','#ff8a75','arm',"Fights, sports, lifting"],per:['Senses','#93cdf0','eyes',"Notice things, read people"],grit:['Grit','#dcb877','brave',"Fear, pain, staying power"],cha:['Charm','#ff9fcf','tongue',"Talk, perform, persuade"],iq:['Smarts','#6fd0c4','bulb',"School, jobs, big ideas"],agi:['Speed','#9bd884','shoe',"Quick feet, light fingers"],luk:['Luck','#f4d35e','lucky',"Long shots, free money"]},CL_AK=Object.keys(CL_ATR);
/* which attribute can stand in for each trait. This is what opens up the third and fourth answers on a card */
const CL_T2A={tongue:'cha',clown:'cha',hustle:'luk',heart:'per',eyes:'per',ice:'grit',brave:'grit',photo:'iq',tinker:'iq',hands:'agi',fuse:'str'},CL_TR0=Object.keys(CL_TR);
/* perks: name, what it does, picture, the attribute it asks for */
const CL_PK={
 ox:["Ox","+2 Strength. Doors open for you, sometimes literally.",'arm',0],eagle:["Eagle Eyes","+2 Senses. You can read a menu across the street.",'eyes',0],skin:["Thick Skin","+2 Grit. It takes a lot more than that.",'brave',0],magnet:["Magnetic","+2 Charm. People pull up a chair.",'heart',0],brain:["Big Brain","+20 Smarts. You start correcting plaques.",'bulb',0],bolt:["Greased Lightning","+2 Speed. You're already there.",'shoe',0],clover:["Four-Leaf","+2 Luck. The toast lands butter side up.",'lucky',0],
 gifted:["Gifted","+1 to every attribute.",'star',0],
 gut:["Gut Feeling","See what an answer does before you pick it.",'eyes',['per',5]],nine:["Nine Lives","Once, you get up from your last card.",'animals',['luk',5]],deck:["Full Deck","One more life card every year.",'menu',['luk',4]],owl:["Night Owl","One more thing you can do every year.",'night',['grit',5]],quick:["Quick Exit","Trouble wears off twice as fast.",'late',['agi',5]],iron:["Iron Stomach","You lose half as much health.",'cake',['grit',5]],
 crush:["Heartthrob","Better odds in love.",'heart',['cha',5]],haggle:["Haggler","Everything costs you a quarter less.",'hustle',['luk',4]],bossy:["Born Boss","Better pay, and quicker promotions.",'boss',['iq',5]],worm:["Bookworm","Smarts go up twice as fast.",'school',['iq',5]],famous:["Main Character","Your name grows twice as fast.",'star',['cha',6]],penny:["Compound Interest","Your investments grow 4% more a year.",'money',['iq',6]],
 bounce:["Bounce Back","Happy never drops below 25.",'joyf',['grit',4]],learn:["Fast Learner","Attributes grow twice as fast.",'record',['iq',5]],fingers:["Light Fingers","Better odds on anything illegal.",'ghost',['agi',5]],guy:["Knows a Guy","Half the time inside.",'hall',['cha',6]],roots:["Family First","Your family never drifts.",'home',['per',4]],second:["Second Wind","The first thing that fails each year costs no time.",'sport',['grit',6]]};
const CL_PLUS={ox:['str',2],eagle:['per',2],skin:['grit',2],magnet:['cha',2],bolt:['agi',2],clover:['luk',2]},CL_PAGES=[8,13,18,24,30,37,45,54,64,75,88];
for(const k in CL_PK)CL_TR[k]=[CL_PK[k][0],CL_PK[k][1]];
/* when a check fails: the thing you tried, going wrong */
const CL_FAIL={
 tongue:["You start strong. Then you say “synergy.” It's over.","It comes out as one long word, and none of it is the word you wanted.","You talk for nine minutes. At the end, somebody asks if you're all right."],
 clown:["Nobody laughs. A chair creaks. The chair got a bigger laugh.","It's the wrong room for that joke. It might be the wrong century.","You commit completely. That makes it worse."],
 hustle:["You had a price in mind. They had a different one, and a lawyer.","The deal falls through. So does the table it was on.","You talk yourself down to zero, somehow."],
 heart:["You read it completely wrong. They weren't sad. That's just their face.","You mean well. It lands like a dropped piano.","You go in for the hug. It was a handshake."],
 eyes:["You look very closely, at the wrong thing.","You're sure you saw something. It was your own reflection, being sure.","You squint for so long that people start to worry."],
 ice:["Your voice cracks. So does the cup you're holding.","You were calm, right up until you had to speak.","You blink first. Then you keep blinking."],
 brave:["Your legs vote no.","You get halfway. Halfway is the worst possible place to stop.","The part of your brain that says “don't” turns out to be working fine."],
 photo:["You had it a second ago. It's gone. It started with a B.","You remember every word of the wrong page.","It's on the tip of your tongue. It stays there until Thursday."],
 tinker:["There are three screws left over. There weren't supposed to be any screws.","It works for four seconds, and they're loud seconds.","You take it apart beautifully."],
 hands:["You nearly had it. You had the air right next to it.","It goes up, it goes past you, and it goes through a window.","Your hands and your plan were working on different projects."],
 fuse:["You hit the table. The table wins.","You shout. It echoes. It sounds even worse the second time.","You puff yourself up. Somebody pats you on the head."]};
/* seven ways into anything, for when you don't like the answers on the card */
const CL_APR={
 str:{t:"Force it",h:"Push, lift, shout",o:.5,w:{rep:5,joy:5,heat:2},l:{hp:-6,joy:-2,rep:-2},win:["You put your shoulder into it. Something gives, and it isn't your shoulder.","You pick up the whole problem and carry it outside.","You say one word, very loudly, and stand very close. That does it.","It takes three tries and a noise you've never made before. It moves."],lose:["You push. It pushes back. It's been here longer than you.","You pull something. It's in your back.","You make a lot of noise and exactly no difference."]},
 per:{t:"Look closer",h:"Watch, listen, notice",o:.54,w:{iq:5,joy:4,rep:3},l:{joy:-3,iq:1},win:["You stop and really look. There's the thing nobody noticed, sitting right there.","You wait, and you listen. After a minute, everybody tells you everything.","One detail's wrong. You pull on it, and the whole thing comes undone, nicely."],lose:["You study it from every side. It looks back at you, equally confused.","You notice something important about the wallpaper.","You're so busy watching that it happens behind you."]},
 grit:{t:"Tough it out",h:"Stay, breathe, don't blink",o:.54,w:{hp:4,rep:4,joy:3},l:{hp:-7,joy:-3},win:["You don't move. Everything else does. In the end it goes around you.","It's awful, and you stay anyway, and then it's over, and you're still here.","You set your jaw and wait it out. It gets bored before you do."],lose:["You hold out for a very long time. It holds out for slightly longer.","You grit your teeth. One of them has an opinion about that.","You tough it out in the wrong place, facing the wrong way."]},
 cha:{t:"Talk your way",h:"Charm, joke, persuade",o:.5,w:{rep:6,joy:5,fam:1},l:{rep:-4,joy:-2},win:["You talk. Somewhere in the middle they start nodding, and then it was their idea.","You say something true and slightly funny, and the whole thing turns around.","By the end they're apologizing to you. You let them."],lose:["You start with a joke. You should've started with literally anything else.","They listen politely all the way to “no.”","You use their name. It isn't their name."]},
 iq:{t:"Think it through",h:"Plan, reason, invent",o:.52,w:{iq:7,joy:4,rep:2},l:{iq:2,joy:-3},win:["You draw it on a napkin. The napkin's right.","You turn the problem upside down. It was upside down before.","You do the boring thing first and the clever thing second, and it all just works."],lose:["You make a chart. The chart needs its own chart.","It was a brilliant plan for a slightly different problem.","You think about it until it's too late to do it."]},
 agi:{t:"Be quick",h:"Dodge, grab, run",o:.52,w:{joy:7,rep:2,hp:2},l:{hp:-5,joy:-2,heat:2},win:["You're gone before the sentence is finished. It was going to be a bad sentence.","You duck, you grab, you turn, and it's done. Somebody drops a sandwich, amazed.","You're through the gap before it's a gap."],lose:["You run directly into it.","You're very fast, in a circle.","You trip at the exact moment that everybody turns around."]},
 luk:{t:"Wing it",h:"No plan, just vibes",o:.46,w:{joy:9,cash:0,rep:4},l:{joy:-3,rep:-2,hp:-2},win:["You do the first thing that comes into your head. It's somehow the only thing that would've worked.","You flip a coin. It lands on its edge. Everybody agrees that means you win.","You have no idea what you're doing, and it goes beautifully."],lose:["You flip a coin. It rolls down a drain.","You trust the universe. The universe was on another call.","It goes about as well as things with no plan go."]}};
const clHash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%99991;return h},clScale=(o,f)=>{const r={...o};for(const k of['hp','joy','iq','rep','cash','fam','fr','riv','love','kb','perf','heat'])if(typeof r[k]==='number')r[k]=Math.round(r[k]*(f>1?(r[k]>0)===(k!=='heat')?f:1:f));return r};
/* things that happen whether you like it or not, and how often */
const CL_MUST={s_first:1,m_evict:.6,m_evict2:.6,m_repo:.5,m_inherit:.12,hundred:1,heartscare:.12,sick:.1,swerve:.06,flood:.08,w_layoff:.1,w_retirewatch:.5,l_sick:.06,l_leave:0,k_leave:.8,k_teen:.25,k_school:.6,k_word:.8,grand:.5,trainend:.05,funeralf:.12,pclear:.12,p_first:1,s_couchend:.35,t_past:.3,l_gold:.25};
(()=>{const old={born:CLR.born,chance:CLR.chance,add:CLR.add,apply:CLR.apply,ok:CLR.ok,ev:CLR.ev,fill:CLR.fill,pay:CLR.pay,now:CLR.now,birthday:CLR.birthday,bend:CLR.bend,book:CLR.book,time:CLR.time,end:CLR.end,adult:CLR.adult,jail:CLR.DO.jail,open:CLR.open},R=Math.random;
Object.assign(CLR,{
 pk:(S,id)=>S.traits.some(t=>t.id===id),
 at:(S,k)=>k==='iq'?clC(Math.round(S.st.iq/10),1,10):clC(Math.floor(((S.sp||{})[k]??5)+1e-6),1,10),
 /* a life started before there were attributes gets some that fit who it already is */
 mend(S){if(S.sp)return S;const h=k=>4+clHash(k+S.id)%3,sp={str:h('s'),per:h('p'),grit:h('g'),cha:h('c'),agi:h('a'),luk:h('l'),iq:clC(Math.round(S.st.iq/10),2,9)};for(const t of S.traits)if(CL_T2A[t.id]&&CL_T2A[t.id]!=='iq')sp[CL_T2A[t.id]]+=2;if(S.quirk==='clumsy')sp.agi-=2;for(const k in sp)sp[k]=clC(sp[k],1,10);S.sp=sp;S.v=2;S.hand=null;S.must=[];S.pl=0;S.folk=[];S.dealt={};S.soc={};S.left=0;S.yb=1;return S},
 born(o){const S=old.born.call(CLR,o),sp={str:5,per:5,grit:5,cha:5,iq:5,agi:5,luk:5,...o.sp};Object.assign(S,{v:2,sp,hand:null,must:[{id:'born'+(1+rand(3))}],pl:0,folk:[],dealt:{},soc:{},left:0,yb:1});S.st.iq=clC(sp.iq*8+2,8,84);S.st.hp=54+sp.grit*2;S.st.rep=10+sp.cha*2;return S},
 adult(S){old.adult.call(CLR,S);S.left=0;S.hand=null;return S},
 grow(S,k,x){if(!S.sp)return;x*=(CLR.pk(S,'learn')?2:1)*.5;const a=CLR.at(S,k);if(k==='iq')CLR.add(S,{iq:x*7});else S.sp[k]=clC(S.sp[k]+x*(S.sp[k]>5?Math.max(.12,1-(S.sp[k]-5)*.21):1),1,10);const b=CLR.at(S,k);if(b>a&&S.res)(S.res.lv=S.res.lv||[]).push([k,b])},
 perk(S,id){S.traits.push({id,rest:0});const p=CL_PLUS[id];if(p)S.sp[p[0]]=clC(S.sp[p[0]]+p[1],1,10);if(id==='brain')S.st.iq=clC(S.st.iq+20,0,100);if(id==='gifted'){CL_AK.forEach(k=>{if(k!=='iq')S.sp[k]=clC(S.sp[k]+1,1,10)});S.st.iq=clC(S.st.iq+10,0,100)}S.log.push({a:S.age,t:'New perk: '+CL_TR[id][0],k:''})},
 offer(S){const L=Object.keys(CL_PK).concat(CL_TR0).filter(id=>!CLR.pk(S,id)&&(!CL_PK[id]||!CL_PK[id][3]||CLR.at(S,CL_PK[id][3][0])>=CL_PK[id][3][1])),w=id=>(CL_PK[id]?CL_PK[id][3]?2.2:.8:1.1)*(id==='gifted'?.5:1),o=[];while(o.length<3&&L.length){let x=R()*L.reduce((a,b)=>a+w(b),0),i=0;while((x-=w(L[i]))>0&&i<L.length-1)i++;o.push(L.splice(i,1)[0])}return o},
 /* the attribute an answer leans on */
 attr:o=>o.at||({body:'str',show:'cha',sneak:'agi',tech:'iq',lie:'cha'})[o.k]||({hp:'str',iq:'iq',joy:'luk',rep:'cha',fam:'per',fr:'per',love:'per',job:'grit',x:'luk'})[o.by]||'luk',
 chance(S,o){const base=old.chance.call(CLR,{...S,cur:S.cur?{...S.cur,tip:0}:null},{...o,by:'x'}),k=CLR.attr(o),v=CLR.at(S,k),by=o.by,bond=by==='fam'?S.b.fam/3:by==='fr'?S.b.fr/3:by==='love'&&S.love?S.love.bond-44:by==='job'&&S.job?S.job.perf-50:0,e=S.cur&&CLR.ev(S.cur.id,S)||{},ill=e.act&&/steal|con|theft|score|scam|tax|cheat|rise|sneak|prank/.test(e.act)||o.bad;let c=base.c+(v-4.6)*.05+bond/240+(CLR.at(S,'luk')-5)*.01;
  if(S.traits.some(t=>CL_TAG[t.id]&&(CL_TAG[t.id].includes(o.k)||CL_TAG[t.id].includes(by))))c+=.1;if(CLR.pk(S,'crush')&&(e.act==='a_date'||e.act==='a_marry'||o.k==='flirt'))c+=.16;if(CLR.pk(S,'bossy')&&['a_promo','a_rise'].includes(e.act))c+=.14;if(CLR.pk(S,'fingers')&&ill)c+=.15;return{c:clC(c,.04,.97),q:base.q,k,v}},
 bend(S,o,at){const b=old.bend.call(CLR,S,o,at);if(b.odds)b.ak=CLR.attr(b);return b},
 /* every answer on the card: the two you swipe, and up to two more that ask for something */
 opts(S){const e=CLR.ev(S.cur.id,S),s=CLR.sides(S),L=[{key:'l',...s.l},{key:'r',...s.r}];if(e.last)return L;
  const P=Object.keys(e.p||{}).filter(t=>CL_T2A[t]).map(t=>{const own=CLR.pk(S,t),k=CL_T2A[t],h=clHash(e.id+t),need=(S.age<11?4:S.age<18?5:6)+h%3,v=CLR.at(S,k),c=own||v>=need?1:clC(.68-.16*(need-v)+(CLR.at(S,'luk')-5)*.012,.05,.9),w=CLR.bend(S,e.p[t],e.at),f=CL_FAIL[t];return{...w,key:'p:'+t,tr:t,own,ak:k,need,v,c,odds:1,by:'x',win:w,lose:{r:f[(h+S.age)%f.length],joy:-3,rep:-1,...(w.go?{}:{})},ord:(own?-2:0)-c+(h%7)/50}});
  P.sort((a,b)=>a.ord-b.ord);return L.concat(P.slice(0,2))},
 /* what an answer would do, for anybody with the eyes for it */
 peek(S,o){const n=CLR.pk(S,'gut')?9:CLR.at(S,'per');if(n<6)return[];const q=o.win||o,L=[];for(const k of['hp','joy','iq','rep','cash','fam','fr','riv','love','kb','perf','heat'])if(q[k]&&Math.abs(q[k])>(k==='cash'?0:1))L.push([k,q[k]>0]);if(q.pct)L.push(['cash',q.pct>0]);return L.slice(0,n>7?4:2)},
 /* did it work? 2 perfect, 1 yes, 3 only just, 0 no, -1 a disaster */
 test(S,o,r){if(r<o.c)return r<o.c*.11&&o.c<1?2:1;if(r<o.c+CLR.at(S,'luk')*.007)return 3;if(CLR.pk(S,'lucky')&&!S.did.lucky){S.did.lucky=1;return 3}return r>.972?-1:0},
 apply(S,o,x={}){let tier=null,q=o;if(o.odds&&!o.sure){const r=x.roll??S.cur.roll;tier=CLR.test(S,o,r);q={...o,c:tier>0?2:-1};if(tier===2)q.win=clScale(o.win,1.5);if(tier===-1)q.lose=clScale(o.lose,1.6)}const r=old.apply.call(CLR,S,q,x);if(tier!==null){r.tier=tier;r.ak=o.ak||CLR.attr(o);r.odds=o.c;if(tier<1&&CLR.pk(S,'second')&&!S.did.second){S.did.second=1;S.chips++}CLR.grow(S,r.ak,tier>0?.16:.08)}else if(o.k)CLR.grow(S,CLR.attr(o),.05);const up=(tier===null?o:tier>0?o.win:o.lose).up;for(const k in up||{})CLR.grow(S,k,up[k]);return r},
 choose(S,key){if(key==='l'||key==='r'){const o=CLR.sides(S)[key];return CLR.apply(S,o)}const r=(S.cur.roll*997.13)%1;if(key.startsWith('p:')){const o=CLR.opts(S).find(z=>z.key===key);return CLR.apply(S,o,{roll:r,trait:o.own?o.tr:''})}return CLR.apply(S,CLR.appr(S,key.slice(2),S.cur.say),{roll:r})},
 /* any attribute, thrown at any situation. say is what you typed, if you typed something */
 appr(S,k,say){const A=CL_APR[k],h=clHash(S.cur.id+k+(say||'')+S.age),v=CLR.at(S,k),big=S.ad?1:.8,x=say&&CLR.say?CLR.say(S,say,k):null,c=clC((x?x.o:A.o)+(v-5)*.075+(CLR.at(S,'luk')-5)*.01,.04,.96),w={...clScale(A.w,big),r:x?x.win:A.win[h%A.win.length]},l={...clScale(A.l,big),r:x?x.lose:A.lose[h%A.lose.length]};if(k==='luk'&&S.age>6)w.cash=S.ad?100+h%900:2+h%20;return{t:say||A.t,ak:k,at:k,odds:1,by:'x',c,win:w,lose:l}},
 /* numbers land here first, so attributes and perks get their say */
 add(S,o){o={...o};if(S.sp){const pk=k=>CLR.pk(S,k),g=CLR.at(S,'grit'),ch=CLR.at(S,'cha');if(o.hp<0)o.hp*=(1-(g-5)*.05)*(pk('iron')?.5:1);if(o.iq>0&&pk('worm'))o.iq*=2;if(o.rep>0&&pk('famous'))o.rep*=2;if(o.cash<0&&pk('haggle'))o.cash=Math.round(o.cash*.75);if(o.heat>0)o.heat=Math.max(1,Math.round(o.heat*(1-(CLR.at(S,'agi')-5)*.05)));for(const k of['fam','fr','love','kb'])if(o[k]>0)o[k]=Math.round(o[k]*(1+(ch-5)*.05))}const d=old.add.call(CLR,S,o);if(S.sp&&CLR.pk(S,'bounce')&&S.st.joy<25)S.st.joy=25;return d},
 pay:S=>old.pay.call(CLR,S)*(CLR.pk(S,'bossy')?1.12:1),
 now(S){if(S.fin&&CLR.pk(S,'nine')&&!S.f.nine){S.fin=0;S.f.nine=1;S.st.hp=Math.max(S.st.hp,48);return{id:'nine'}}return old.now.call(CLR,S)},
 ev(id,S){if(id==='try')return CLR.tryEv(S);const e=old.ev.call(CLR,id,S);return e&&e.mk&&S&&S.cur&&S.cur.g?{...e,...e.mk(S.cur.g,S)}:e},
 ok(S,e){return!CL_MUST[e.id]&&!e.act&&!e.last&&CLR.can(S,e)},
 can:(S,e)=>old.ok.call(CLR,S,e)&&!(S.f.nokids&&/^k_/.test(e.id)),
 time:S=>{const n=old.time.call(CLR,S);return n?n+(S.ad&&!S.jail?1:0)+(CLR.pk(S,'owl')?1:0):0},
 open:(S,x)=>old.open.call(CLR,S,x)&&!(x.id==='a_date'&&S.age<18),
 fill(S,t){t=String(t);const g=S.cur&&S.cur.g;if(g)t=t.replace(/\{(\d)\}/g,(m,i)=>g[i]??m);return old.fill.call(CLR,S,t.replace(/\{X\}/g,S.cur&&S.cur.X||'they').replace(/\{x\}/g,S.cur&&S.cur.x||'that'))},
 /* everything a card needs to know, settled when it's dealt: who's in it, and how the dice will fall */
 prep(S,q){const c={...q,P:clP(S.fam),roll:R()};if(q.id==='try')return c;const e=CLR.map&&CLR.map.get(q.id)||CLR.ev(q.id,S);if(!e)return c;if(e.gen&&!c.g)c.g=e.gen(S);if(!S.ad)return c;const K=CLR.kid(S,e);if(K.length)c.K=c.K??(e.kid||e.act==='a_kids'?clP(K):K.sort((a,b)=>S.kids[b].bond-S.kids[a].bond)[0]);if(e.act==='a_date'||e.date)c.C=CLR.someone(S);if(e.act==='a_baby'||e.baby)c.K2=clP(CL_NM.k.filter(n=>n!==S.name&&!S.kids.some(k=>k.name===n)));if(e.id==='grand')c.G=clP(CL_NM.k.filter(n=>n!==S.name&&!S.kids.some(k=>k.name===n)));return c},
 deal(S,q){const c=q.roll===undefined?CLR.prep(S,q):q;S.cur=c;const e=CLR.ev(c.id,S);S.used[c.id]=(S.used[c.id]||0)+1;if(!S.seen.includes(c.id))S.seen.push(c.id);S.lastAt=e.at;S.ph='card';(S.at=S.at||{})[c.id]=S.age},
 /* ----- the hand ----- */
 size:S=>S.age<1?0:(S.jail?3:S.age<3?2:S.age<6?3:S.age<13?4:5)+(CLR.pk(S,'deck')?1:0),
 weigh(S,e,past){let w=e.w||1;if(e.q)w*=2;if(S.traits.some(t=>e.p&&e.p[t.id]))w*=1.6;if(CL_LIKE[S.asp].includes(e.at))w*=1.4;if(e.b===S.age)w*=1.4;if(past.includes(e.id))w*=.4;const d=(S.dealt||{})[e.id];if(d!==undefined&&S.age-d<4)w*=.18;if(e.gen)w*=S.ad?.5:.42;if(S.home==='street'&&e.if&&[].concat(e.if).includes('street'))w*=2;if(e.gold)w*=.8+CLR.at(S,'luk')*.06;return w},
 dealHand(S,past=[]){const n=CLR.size(S),H=[],used=new Set(),ats={},take=pool=>{const W=pool.map(e=>CLR.weigh(S,e,past)*(ats[e.at]?.45:1)*(e.gold&&H.some(h=>CLR.map.get(h.id).gold)?.05:1));let x=R()*W.reduce((a,b)=>a+b,0),i=0;while((x-=W[i])>0&&i<pool.length-1)i++;const e=pool[i];used.add(e.id);ats[e.at]=1;(S.dealt=S.dealt||{})[e.id]=S.age;H.push(CLR.prep(S,{id:e.id}))};CLR.ev('friend',S);
  let P=CL_EV.filter(e=>CLR.ok(S,e)&&!e.first);while(H.length<n){const pool=P.filter(e=>!used.has(e.id));if(!pool.length)break;take(pool)}
  // a long life runs out of firsts, so old kinds of days come around again
  if(H.length<n){const seen=S.seen;S.seen=[];P=CL_EV.filter(e=>CLR.ok(S,e)&&!e.first&&!e.gold&&!used.has(e.id)&&S.age-((S.at||{})[e.id]??-99)>(S.jail?0:5)).sort((a,b)=>((S.at||{})[a.id]||0)-((S.at||{})[b.id]||0)).slice(0,24);S.seen=seen;while(H.length<n&&P.length){take(P);P=P.filter(e=>!used.has(e.id))}}
  S.hand=H;return H},
 /* the first card of the year is what the year costs. Any more take up your time */
 free:S=>!S.hand||!S.hand.length||S.pl<1,canAge:S=>S.age<1||S.pl>0||!S.hand||!S.hand.length,
 good(S,c){const e=CLR.map.get(c.id);if(!e)return false;const s=S.cur;S.cur=c;const r=(!S.ad||CLR.cast(S,e)&&(c.K===undefined||!!S.kids[c.K]))&&(!e.if||[].concat(e.if).every(k=>CLR.has(S,k)));S.cur=s;return r},
 playCard(S,i){const c=S.hand[i];if(!c)return false;if(S.pl>0){if(S.chips<1)return false;S.chips--}S.hand.splice(i,1);S.pl++;CLR.deal(S,c);return true},
 view(S,c,f){const s=S.cur;S.cur=c;try{return f(CLR.ev(c.id,S))}finally{S.cur=s}},
 title(S,l=0){return S.job?(CL_JOB[S.job.id][2][S.job.lvl+l]||['the top'])[0]:''},
 name:(S,c)=>CLR.view(S,c,e=>CLR.fill(S,e.ti||CL_TI[e.id]||CL_PL[e.at][0])),
 birthday(S){old.birthday.call(CLR,S);const a=S.age;S.left=0;S.hand=null;S.pl=0;S.soc={};const iqT=S.sp.iq*6+(S.ad?18:12);S.st.iq=clC(S.st.iq+(iqT-(S.ad?40:28))*(S.ad?.035:.045),0,100);if(CLR.pk(S,'roots'))S.b.fam=Math.min(100,S.b.fam+1.5);if(CLR.pk(S,'quick'))S.heat=Math.max(0,S.heat-4);if(CLR.pk(S,'penny'))S.inv=Math.round((S.inv||0)*1.04);if(CLR.pk(S,'bounce'))S.st.joy=Math.max(25,S.st.joy);
  if(a>50){const d=a>70?.08:.045;S.sp.str=Math.max(1,S.sp.str-d);S.sp.agi=Math.max(1,S.sp.agi-d);if(a>70)S.sp.per=Math.max(1,S.sp.per-.04)}else if(a<18){S.sp.str=Math.min(10,S.sp.str+.02);S.sp.agi=Math.min(10,S.sp.agi+.02)}
  (S.folk||[]).forEach(f=>{f.b=clC(f.b-(f.k==='enemy'?-1.5:2),-60,100);f.age=(f.age||a-1)+1});
  // what can't wait: things you set in motion, firsts, and the days that just happen to you
  const M=S.must=[];if(!S.jail){const due=S.later.filter(l=>l.at<=a&&CLR.ev(l.id,S)&&a>=CLR.ev(l.id,S).a&&(!S.ad||CLR.cast(S,CLR.ev(l.id,S)))).sort((x,y)=>x.at-y.at).slice(0,2);if(S.ad)S.later=S.later.filter(l=>l.at>a||due.includes(l)||l.at>a-3&&!CLR.cast(S,CLR.ev(l.id,S)));due.forEach(l=>{S.later.splice(S.later.indexOf(l),1);M.push({id:l.id,from:l.from,why:l.why})})}
  if(a===18&&!S.ad)M.push({id:'eighteen'});else for(const e of CL_EV)if((e.first||CL_MUST[e.id]&&R()<CL_MUST[e.id])&&!M.some(m=>m.id===e.id)&&CLR.can(S,e)&&(e.first||M.length<2))M.push({id:e.id});
  if(CL_PAGES.includes(a)&&!S.jail)S.pick=CLR.offer(S)},
 next(S,past){const nx=S.res&&S.res.next;S.cur=S.res=null;if(S.dead)return S.ph='over';if(nx){CLR.deal(S,{id:nx});return'card'}
  if(S.ad){const w=CLR.now(S);if(w){CLR.deal(S,w);return'card'}}else{if(S.st.hp<=0){CLR.deal(S,{id:'sos_hp'});return'card'}if(S.st.joy<=0){CLR.deal(S,{id:'sos_joy'});return'card'}}
  while(S.must&&S.must.length){const q=S.must.shift(),e=CLR.ev(q.id,S);if(e&&(!S.ad||CLR.cast(S,e))){CLR.deal(S,q);return'card'}}
  if(S.pick)return S.ph='perk';if(S.age>=18&&!S.ad){CLR.adult(S);return S.ph='doors'}
  if(!S.hand)CLR.dealHand(S,past);return S.ph='table'},
 takePerk(S,id){CLR.perk(S,id);S.pick=null;CLR.next(S,[])},
 draw(S,past){CLR.birthday(S);return CLR.next(S,past)},
 pick:()=>null,
 end(S){const b=old.end.call(CLR,S);b.sp=Object.fromEntries(CL_AK.map(k=>[k,CLR.at(S,k)]));b.traits=S.traits.map(t=>t.id);return b}});
const jobs0=CLR.jobs;CLR.jobs=S=>{const L=jobs0.call(CLR,S);L.forEach(j=>{if(!j.why&&S.age>({sport:38,space:52,fire:42,cop:48}[j.id]||999)){j.why='Needs younger knees';j.n+=10}});return L.sort((a,b)=>a.n-b.n)};
CLR.DO.jail=(S,n)=>{old.jail(S,n);if(CLR.pk(S,'guy')&&S.jail){S.jail.left=Math.max(1,Math.ceil(S.jail.left/2));S.res.note=`${S.jail.left} year${S.jail.left>1?'s':''} inside`}S.hand=null;S.must=[]};
/* somebody new in your life, who isn't family and isn't a date */
CLR.DO.folk=(S,k='friend')=>{const p=CLR.someone(S);S.folk=S.folk||[];if(S.folk.length>6)S.folk.sort((a,b)=>b.b-a.b).pop();const n=S.cur&&S.cur.C?S.cur.C:p,a=Math.max(3,S.age+rand(5)-2);S.folk.push({n:S.cur&&S.cur.X||n.name,look:n.look,v:n.v,k,b:k==='enemy'?-30:30,age:a});S.res.note=k==='enemy'?'You have a new enemy':'You have a new friend'};
CLR.DO.own=(S,id,v)=>{(S.own=S.own||{})[id]=v||1};
CLR.DO.sp=(S,k,n)=>{S.sp[k]=clC(S.sp[k]+n,1,10);(S.res.lv=S.res.lv||[]).push([k,CLR.at(S,k)])};
})();
if(typeof CLI!=='undefined'){Object.assign(CLI,{arm:'<path class="clA" d="M7 41V28q0-5 5-6l5-1 2-9q-1-6 4-7l6 1q3 1 2 5l-3 1-1 9q11 0 14 9 2 9-6 12-6 3-14 3z"/><path d="M21 25q6-3 11 1M13 34q5 2 9-1"/>',bulb:'<path class="clA" d="M24 4a15 15 0 0 1 9 27l-2 5H17l-2-5A15 15 0 0 1 24 4z"/><path class="clB" d="M17 36h14v4q0 4-7 4t-7-4z"/><path d="M19 22l5-4 5 4M24 18v13"/>',shoe:'<path class="clR" d="M4 35V20l9-3 6 9 15 4q9 2 9 9H4z"/><path class="clB" d="M4 36h39q1 6-3 6H7q-3 0-3-6z"/><path d="M19 26l5-3M24 28l5-3M30 12h12M33 18h11M28 6h9"/>',joyf:'<circle class="clA" cx="24" cy="24" r="18"/><circle class="clK" cx="18" cy="20" r="2.200"/><circle class="clK" cx="30" cy="20" r="2.200"/><path class="clR" d="M14 27h20q-2 9-10 9t-10-9z"/>',pen:'<path class="clA" d="M9 39l3-11L33 7l8 8-21 21z"/><path class="clB" d="M9 39l3-11 8 8z"/><path d="M29 11l8 8"/>'});for(const k in CL_PK)if(!CLI[k])CLI[k]=CLI[CL_PK[k][2]]||CLI.star}
