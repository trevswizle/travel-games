/* ==================================================================================
   POCKET CITY, the townspeople
   Every home and every job belongs to somebody. A person has a name, a family, a front door, a job
   (or a school, or a bench in the park) and friends they've met on the street.
   ================================================================================== */
const PC_HER=['Ada','Cleo','Dot','Fern','Hazel','June','Lena','Nora','Pearl','Rosa','Tess','Uma','Wren','Zoe','Bea','Dina','Flo','Iris','Mae','Opal','Ruth','Ivy','Maya','Lucia','Aiko','Priya','Greta','Nadia','Esme','Clara','Vera','Olive','Marta','Sofia','Yara','Ines','Leila','Hana','Tilda','Ruby','Alma','Freya','Joan','Edie','Paloma','Noor','Gwen','Elsa','Carmen','Mira','Faye','Lois','Zadie','Rina','Tova','Anya','Celia','Birdie','Lupe','Winnie'];
const PC_HIM=['Ben','Eli','Gus','Ivan','Moe','Otis','Sam','Vic','Yuri','Abel','Cy','Earl','Hank','Lou','Ned','Pip','Omar','Hugo','Felix','Kenji','Ravi','Mateo','Leon','Arlo','Emil','Tomas','Dev','Jonah','Silas','Walt','Amos','Bruno','Caleb','Dario','Ezra','Frank','Glen','Henry','Isaac','Jasper','Karl','Luis','Malik','Nico','Oscar','Paul','Rex','Stan','Theo','Umar','Vance','Wes','Andre','Boris','Clyde','Diego','Enzo','Finn','Gil','Harvey'];
const PC_LAST=['Marlow','Quill','Bird','Okafor','Reyes','Lund','Novak','Tanaka','Silva','Haddad','Kim','Park','Nguyen','Singh','Costa','Weber','Larsen','Moreau','Rossi','Diaz','Cole','Finch','Stone','Frost','Wells','Fox','Hart','Lane','Moss','Reed','Shaw','Vale','West','Abbott','Boone','Crane','Dale','Ellis','Flint','Grant','Hale','Ives','Judd','Kerr','Locke','Mercer','Nash','Oakes','Pike','Rowe','Swift','Tate','Upton','Voss','Webb','Yates','Zeller','Adeyemi','Bauer','Chen','Dubois','Eriksen','Farah','Gallo','Hassan','Ito','Jansen','Kowal','Lopez','Mbeki','Osei','Petrov','Quinn','Ramos','Sato','Torres','Ueda','Varga','Wolfe','Young'];
const PC_LIKES=['thunderstorms','pickles','old maps','brass bands','long walks','crosswords','pigeons','strong coffee','night trains','card tricks','burnt toast','ghost stories','paper boats','tap dancing','rainy windows','sharp pencils','loud hats','quiet libraries','fresh paint','apple pie','chess in the park','fishing','whistling','snow days','secondhand books','kites','roller skates','lemon cake','puppet shows','stargazing','hot soup','jazz records','bird watching','climbing trees','knock-knock jokes','window shopping','picnics','big dogs','tiny spoons','wood smoke'];
/* couples who look good together, one man and one woman each, by number in PC_LOOKS */
const PC_PAIRS=[[0,1],[2,7],[14,3],[18,13],[8,11],[10,19],[24,5],[16,27],[12,17],[20,21],[22,25],[26,9]];
const PC_GIRL=[3,7,15,19],PC_BOY=[0,2,10,16],PC_ELDER=[[8,12,22,14],[15,17,23,5]];
/* the first one listed runs the place */
const PC_ROLE={
 shop:['Shopkeeper','Clerk','Stock clerk','Window dresser','Delivery rider'],cafe:['Cook','Waiter','Dishwasher','Barista','Host'],
 market:['Market master','Grocer','Fishmonger','Cheese seller','Butcher','Fruit seller','Spice seller','Porter','Cashier','Egg seller','Potter'],
 office:['Director','Accountant','Architect','Editor','Lawyer','Designer','Engineer','Writer','Receptionist','Analyst','Typist','Mapmaker','Translator','Planner','Night guard'],
 works:['Foreman','Builder','Machinist','Welder','Builder','Carpenter','Packer','Truck driver','Builder','Mechanic','Painter'],
 farm:['Farmer','Farmhand'],barn:['Rancher','Stable hand','Milker'],hall:['Mayor','City clerk','Treasurer','Judge','Planner','Secretary','Guard','Caretaker'],
 school:['Principal','Teacher','Librarian','Teacher','Coach','Teacher','Lunch cook','Caretaker'],park:['Gardener'],plaza:['Street musician'],
 arena:['Head coach','Team captain','Goalkeeper','Striker','Referee','Groundskeeper','Popcorn seller','Announcer'],stones:['Keeper of the stones','Drummer'],mill:['Miller','Miller','Baker','Sail mender'],cath:['Bishop','Bell ringer','Choir singer','Organist','Glazier','Stonemason'],wheel:['Ride master','Ticket seller','Mechanic','Candy floss maker'],rocket:['Mission chief','Astronaut','Rocket engineer','Navigator','Fuel technician','Radio operator','Suit tailor'],
 police:['Police chief','Officer','Detective','Officer','Dispatcher','Officer','Desk clerk'],fire:['Fire chief','Firefighter','Engine driver','Firefighter','Firefighter','Mechanic'],
 clinic:['Doctor','Nurse','Receptionist','Nurse','Pharmacist'],hospital:['Head doctor','Surgeon','Nurse','Midwife','Nurse','Pharmacist','Porter','Doctor','Nurse','X-ray technician','Cook','Ambulance driver']};
const PC_TRADE={BOOKS:'Bookseller',TOYS:'Toymaker',DELI:'Deli owner',HATS:'Hatter',SHOES:'Shoemaker',RECORDS:'Record seller',FLOWERS:'Florist',BIKES:'Bike mechanic',CLOCKS:'Clockmaker',PAINTS:'Paint mixer',SEEDS:'Seed seller',TAILOR:'Tailor',CANDY:'Candy maker',LAMPS:'Lamp maker',CAFE:'Barista',TEA:'Tea brewer',DINER:'Diner cook',NOODLES:'Noodle chef',PIZZA:'Pizza maker',BAKERY:'Baker',SOUP:'Soup cook',WAFFLES:'Waffle maker',MILL:'Miller','CO-OP':'Co-op manager',PRINTER:'Printer','GLASS CO':'Glassblower','IRON CO':'Ironmaster'};
/* the same places, by age: who works there and what people call it */
const PC_ROLE_AGE={hall:[['Chief','Hunter','Gatherer','Toolmaker','Elder','Storyteller','Hunter','Water carrier'],['Village head','Priest','Scribe','Elder','Guard','Herald','Weaver','Potter'],['Ruler','Knight','Steward','Guard','Scribe','Herald','Cook','Stable hand']],
 works:[null,['Blacksmith','Apprentice','Charcoal burner','Carpenter','Wheelwright','Apprentice','Cooper'],['Master smith','Apprentice','Armorer','Carpenter','Mason','Wheelwright','Cooper','Apprentice'],['Foreman','Mill hand','Machinist','Stoker','Mill hand','Engine driver','Packer','Mill hand','Mechanic','Clerk','Mill hand']],
 shop:[null,['Merchant','Apprentice','Peddler'],['Merchant','Apprentice','Peddler','Clerk','Porter']],cafe:[null,['Innkeeper','Cook','Server','Stable hand'],['Innkeeper','Cook','Server','Brewer','Stable hand']],
 school:[null,null,['Abbot','Monk','Scribe','Teacher','Monk','Cook','Caretaker','Gardener']],clinic:[null,null,['Healer','Herbalist','Nurse','Apprentice','Midwife']],market:[null,['Market master','Fishmonger','Cheese seller','Butcher','Fruit seller','Weaver','Potter','Porter','Egg seller','Baker','Spice seller']]};
const PC_THE_AGE={hall:['the campfire','the longhouse','the castle'],school:[null,null,'the abbey'],clinic:[null,null,"the healer's house"],works:[null,'the smithy','the forge'],cafe:[null,'the inn','the inn'],market:[null,'the market square']};
const PC_THE={market:'the market',hall:'city hall',school:'school',police:'the police station',fire:'the fire house',clinic:'the clinic',hospital:'the hospital',farm:'the farm',barn:'the barn',park:'the park',plaza:'the plaza',pond:'the pond',fountain:'the fountain',tower:'the water tower',grove:'the trees',totem:'the totem',well:'the well',arena:'the stadium',stones:'the standing stones',mill:'the great windmill',cath:'the cathedral',wheel:'the Ferris wheel',rocket:'the rocket'};

Object.assign(PC,{
 /* how many households and how many jobs a building has room for */
 units:b=>b.t==='house'?1:b.t==='duplex'?Math.max(3,b.floors+1):b.t==='apt'?b.floors*3:0,
 slots:b=>PC_BLD[b.t].jobs?PC.mix(b).jobs:0,
 open:b=>!b.build||b.p0>0,
 sign:b=>(b.sign||(PC_SIGNS[b.t]?PC_SIGNS[b.t][b.seed%PC_SIGNS[b.t].length]:'')).toUpperCase(),
 role(b,i){const E=PC_ROLE_AGE[b.t],L=E&&b.era<4&&E[b.era]||PC_ROLE[b.t]||['Worker'];if(i===0)return!b.sign&&(b.era>=3||!E||!E[b.era])&&PC_TRADE[PC.sign(b)]||L[0];return L[1+(i-1)%Math.max(1,L.length-1)]||L[0]},
 title:s=>s.toLowerCase().replace(/(^|[\s-])\S/g,c=>c.toUpperCase()),
 poss:n=>n+(/s$/.test(n)?"'":"'s"),
 boss:(S,b)=>S.folk.find(f=>f.j===b.id&&f.i===0),
 /* what people call a place: Quill's Books, the Marlow home, the fire house */
 place(S,b){if(b.name)return b.name;const k=b.t,G=PC_THE_AGE[k];if(G&&b.era<4&&G[b.era]){if((k==='cafe'||k==='works')&&b.sign)return PC.title(b.sign);if(k==='works'||k==='cafe'){const f=PC.boss(S,b);if(f)return`${PC.poss(f.ln)} ${G[b.era].slice(4)}`}return G[b.era]}if(k==='house'&&b.era===0){const f=S.folk.find(f=>f.h===b.id);return f?`the ${f.ln} hut`:'an empty hut'}if((k==='shop')&&b.era<3){const f=PC.boss(S,b);return f?`${PC.poss(f.ln)} stall`:'a market stall'}if(k==='house'){const f=S.folk.find(f=>f.h===b.id);return f?`the ${f.ln} home`:'an empty house'}if(k==='duplex')return'the row houses';if(k==='apt')return'the apartments';if(k==='office'){if(b.sign)return PC.title(b.sign);const f=PC.boss(S,b);return f?`${f.ln} & Co`:'the offices'}
  if(k==='shop'||k==='cafe'){const s=PC.title(PC.sign(b));if(b.sign)return s;const f=PC.boss(S,b);return f?`${PC.poss(f.ln)} ${s}`:s}if(k==='works')return b.sign?PC.title(b.sign):'the '+PC.title(PC.sign(b));return PC_THE[k]||PC_BLD[k].n.toLowerCase()},
 Place(S,b){const s=PC.place(S,b);return s[0].toUpperCase()+s.slice(1)},
 door_(S,f){const b=S.by.get(f.h);if(!b)return'';return b.t==='duplex'?`Row house ${f.u+1}`:b.t==='apt'?`Apartment ${(f.u/3|0)+1}${'ABC'[f.u%3]}`:PC.Place(S,b)},
 work(S,f){const b=S.by.get(f.j);if(f.ag<2)return'A baby';if(f.ag<18){if(b)return b.era===2?'Learns at the abbey':'Goes to school';if(f.ag<6)return'Too little for school';const h=S.by.get(f.h),T=h&&S.towns.find(t=>t.id===h.tn);return T&&pcAge(S,T)<2?'Helps the family':'No school in town yet'}if(b){return`${PC.role(b,f.i)} at ${PC.place(S,b)}`}if(f.ag>65||f.ret){if(f.was)return'Retired '+f.was;const L=Object.values(PC_ROLE)[f.id%13];return'Retired '+L[f.id%L.length].toLowerCase()}return'Looking for work'},
 likes:f=>[PC_LIKES[pcHash(f.id,11)*PC_LIKES.length|0],PC_LIKES[pcHash(f.id,29)*PC_LIKES.length|0]].filter((v,i,a)=>a.indexOf(v)===i),
 kin:(S,f)=>S.folk.filter(o=>o.f===f.f&&o!==f),
 full:f=>f.fn+' '+f.ln,

 /* ---------- moving in ---------- */
 someone(S,g,ln,ag,k){const L=g?PC_HER:PC_HIM;let fn='';for(let i=0;i<14;i++){fn=pcPick(L,Math.random);if(!S.folk.some(f=>f.fn===fn&&f.ln===ln))break}const f={id:S.nf++,fn,ln,g:g?1:0,k,ag,h:0,u:0,f:0,j:0,i:0,a:Math.round(S.tick)};S.folk.push(f);S.fk.set(f.id,f);return f},
 household(S,b,u){const R=Math.random,r=R(),H=b.t==='house',ln=pcPick(PC_LAST,R),M=[],kid=()=>{const g=R()<.5?1:0;M.push(PC.someone(S,g,ln,3+R()*15|0,pcPick(g?PC_GIRL:PC_BOY,R)))},old=R()<(H?.1:.14),ag=()=>old?66+R()*22|0:20+R()*40|0;
  if(r<(H?.62:.42)){const a=ag(),p=pcPick(PC_PAIRS,R);M.push(PC.someone(S,0,ln,a,p[0]),PC.someone(S,1,ln,Math.max(19,Math.min(old?90:64,a-4+R()*9|0)),p[1]));M[0].pt=M[1].id;M[1].pt=M[0].id;if(!old&&R()<(H?.72:.42)){kid();if(R()<.5)kid();if(H&&R()<.2)kid()}}
  else{const g=R()<.5?1:0,o=[];PC_LOOKS.forEach((l,i)=>{if((l.f?1:0)===g)o.push(i)});M.push(PC.someone(S,g,ln,ag(),old?pcPick(PC_ELDER[g],R):pcPick(o,R)));if(!old&&R()<(H?.4:.12))kid()}
  for(const f of M){f.f=M[0].id;f.h=b.id;f.u=u;f.mem=[[PC.year(S),'in',`Moved to ${(S.towns.find(t=>t.id===b.tn)||S.towns[0]||{name:'town'}).name}`]]}for(const f of M)if(f.ag>=66)f.ret=1;const w=M.find(f=>f.ag>17&&R()<.13);if(w)w.dg=1;return M},
 settle(S,M,b,u){for(const f of M){f.h=b.id;f.u=u;f.lost=0;f.oh=0;const w=S.by.get(f.j);if(w&&w.tn!==b.tn){f.j=0}}},
 gone(S,f){S.folk=S.folk.filter(o=>o!==f);S.fk.delete(f.id)},
 /* once a second: who needs a home, which homes are empty, who needs a job, which jobs are open */
 census(S,dt,fast,noLife){if(!noLife)PC.life(S,dt,fast);const U=new Map(),J=new Map(),lost=new Map(),by=S.by,put=(m,k,v)=>{let s=m.get(k);if(!s)m.set(k,s=new Set());const n=s.has(v);s.add(v);return!n};
  for(const f of S.folk){let b=by.get(f.h);if(f.h&&(!b||f.u>=PC.units(b))){f.oh=f.h;f.h=0;f.lost=0;b=null}if(!f.h){f.lost=(f.lost||0)+dt;(lost.get(f.f)||lost.set(f.f,[]).get(f.f)).push(f)}else put(U,f.h,f.u);if(f.j){const w=by.get(f.j);if(!w||f.ag>17&&f.i<0||f.ag<18&&w.t!=='school'||f.ag>17&&(f.i>=PC.slots(w)||!put(J,f.j,f.i)))f.j=0}}
  const V=[],O=[];let nv=0,no=0;for(const b of S.blds){if(!PC.open(b))continue;const n=PC.units(b);if(n){const s=U.get(b.id);for(let u=0;u<n;u++)if(!s||!s.has(u)){nv++;V.push([b,u])}}const m=PC.slots(b);if(m){const s=J.get(b.id),e=[];for(let i=0;i<m;i++)if(!s||!s.has(i))e.push(i);if(e.length){no+=e.length;O.push({b,e})}}}
  /* people who lost their home go first: back to it if it's there again, or to the nearest empty one */
  if(fast!==2)for(const M of lost.values()){if(V.length){let n=V.findIndex(v=>v[0].id===M[0].oh);if(n<0){n=0;const x=M[0].x0==null?PC_HOME:M[0].x0,y=M[0].y0==null?PC_HOME:M[0].y0;let d=1e9;V.forEach((v,i)=>{const q=Math.hypot(v[0].x-x,v[0].y-y);if(q<d){d=q;n=i}})}const v=V.splice(n,1)[0];nv--;PC.settle(S,M,v[0],v[1]);if(!fast)S.ev.push({k:'moved',M,b:v[0]})}else if(M[0].lost>150)for(const f of M)PC.gone(S,f)}
  /* newcomers */
  const MT=S.g&&PG.towns(S);let n=fast===2?0:fast?V.length:Math.min(V.length,1+(V.length*.07|0)+(MT?1:0));if(!fast&&!MT&&V.length<4&&Math.random()<.45)n=0;while(n-->0){let vi=Math.random()*V.length|0;if(MT){const m=V.findIndex(v=>MT.has(v[0].tn));if(m>=0&&(n||Math.random()<.8))vi=m}const v=V.splice(vi,1)[0],M=PC.household(S,v[0],v[1]);nv--;if(!fast)S.ev.push({k:'new',M,b:v[0]})}
  /* jobs: near home if possible, and somebody has to run the place */
  const idle=S.folk.filter(f=>f.h&&!f.j&&f.ag>17&&f.ag<66&&!f.ret);let cap=fast===2?0:fast?1e9:2+idle.length*.12;const st=fast?0:Math.random()*idle.length|0;for(let z=0;z<idle.length&&cap-->0&&O.length;z++){const f=idle[(z+st)%idle.length],h=by.get(f.h);let best=-1,bs=1e9;O.forEach((o,i)=>{const s=Math.hypot(o.b.x-h.x,o.b.y-h.y)+(o.b.tn===h.tn?0:14)-(o.e[0]===0?4:0)+(o.b.id===f.pj?60:0)+Math.random()*5;if(s<bs){bs=s;best=i}});const o=O[best];if(bs>34)continue;f.j=o.b.id;f.i=o.e.shift();no--;if(!o.e.length)O.splice(best,1);if(fast!==2){const t=`${PC.role(o.b,f.i)} at ${PC.place(S,o.b)}`;if(f.pjT){PC.recall(S,f,'job',`Left ${f.pjT} to work as ${t.replace(/^\S/,c=>c.toLowerCase())}`);{const to=PC.place(S,o.b);PC.lifeEv(S,fast,'job',f,to===f.pjT?`${PC.full(f)} found a new job at another ${to.replace(/^the /,'')}`:`${PC.full(f)} left ${f.pjT} for a job at ${to}`)}}else PC.recall(S,f,'job',`Started as ${t.replace(/^\S/,c=>c.toLowerCase())}`)}delete f.pj;delete f.pjT;if(!fast)S.ev.push({k:'hired',f,b:o.b})}
  const sc=S.blds.filter(b=>b.t==='school'&&PC.open(b));if(sc.length)for(const f of S.folk)if(f.ag<18&&f.ag>5&&!f.j&&f.h){const h=by.get(f.h),b=sc.reduce((a,c)=>Math.hypot(c.x-h.x,c.y-h.y)<Math.hypot(a.x-h.x,a.y-h.y)?c:a);f.j=b.id;f.i=-1}
  S.pop=S.folk.length;S.vac=nv;S.openJ=no;S.idle=S.folk.reduce((a,f)=>a+(!f.j&&f.ag>17&&f.ag<66&&!f.ret?1:0),0);const T=new Map(S.towns.map(t=>[t.id,t]));for(const t of S.towns)t.pop=0;for(const f of S.folk){const b=by.get(f.h);if(b){f.x0=b.x;f.y0=b.y;const t=T.get(b.tn);if(t)t.pop++}}return S},
 befriend(a,b,S,at){if(a.f===b.f)return;for(const[p,q]of[[a,b],[b,a]]){p.fr=p.fr||[];if(p.fr.includes(q.id))continue;p.fr.unshift(q.id);if(p.fr.length>3)p.fr.pop();if(S&&!(p.met||[]).includes(q.id)){p.met=(p.met||[]).slice(-5).concat(q.id);PC.recall(S,p,'met',`Met ${PC.full(q)}${at?' by '+at:''}`)}}},
 /* one short row per person in the save */
 packFolk:S=>S.folk.map(f=>{const o=[f.id,f.fn,f.ln,f.g,f.k,f.ag,f.h,f.u,f.f,f.j,f.i,f.a],x={};for(const k of['dg','fr','hb','st','met','wd','pt','mem','yc','was','ret','lv','bb','pj','pjT'])if(f[k]&&(!f[k].length||f[k].length))x[k]=f[k];if(Object.keys(x).length)o.push(x);return o}),
 unpackFolk(S,L){S.folk=[];S.fk=new Map();S.nf=1;for(const o of L){if(!Array.isArray(o)||!o[1])continue;const f={id:o[0]|0,fn:String(o[1]).slice(0,14),ln:String(o[2]||'').slice(0,16),g:o[3]?1:0,k:pcC(o[4]|0,0,PC_LOOKS.length-1),ag:pcC(o[5]|0,0,110),h:o[6]|0,u:o[7]|0,f:o[8]|0,j:o[9]|0,i:o[10]|0,a:+o[11]||0,...(o[12]&&typeof o[12]==='object'?o[12]:{})};if(S.fk.has(f.id))continue;S.folk.push(f);S.fk.set(f.id,f);S.nf=Math.max(S.nf,f.id+1)}
  /* cities saved before people remembered anything: pair up the couples and give everyone the day they arrived */
  const old=!S.folk.some(f=>Array.isArray(f.mem));for(const f of S.folk){if(!Array.isArray(f.mem)){const b=S.by&&S.by.get(f.h),t=b&&S.towns.find(t=>t.id===b.tn);{const n=t?t.name:S.towns[0]?S.towns[0].name:'town',here=f.ag<(S.tick-(f.a||0))/PC_YEAR;f.mem=[[Math.floor((f.a||0)/PC_YEAR)+1,here?'born':'in',here?`Born in ${n}`:`Moved to ${n}`]]}}else f.mem=f.mem.filter(e=>Array.isArray(e)&&e.length===3).slice(0,8).map(e=>[e[0]|0,String(e[1]).slice(0,5),String(e[2]).slice(0,90)]);if(f.ag>=66&&!f.j)f.ret=1;if(!old||f.pt!=null)continue;const h=S.fk.get(f.f);if(h&&h!==f&&f.id===h.id+1&&f.g!==h.g&&f.ag>18&&h.ag>18&&Math.abs(f.ag-h.ag)<14&&h.pt==null){f.pt=h.id;h.pt=f.id}}}
});

/* ---------- lives that change: birthdays, love, babies, new jobs, growing up, retiring ----------
   One town year is PC_YEAR seconds of game time, so a city that's an hour old has seen about 20 years. */
const PC_YEAR=180;
Object.assign(PC,{
 year:S=>Math.floor((S.tick||0)/PC_YEAR)+1,
 /* a person remembers the big moments of their life, newest first */
 recall(S,f,k,t,at){const m=f.mem=f.mem||[];if(k==='met'){const n=m.filter(e=>e[1]==='met');if(n.length>=3)m.splice(m.lastIndexOf(n[n.length-1]),1)}m.unshift([at==null?PC.year(S):at,k,t]);while(m.length>8){let i=m.length-1;while(i>0&&(m[i][1]==='in'||m[i][1]==='born'))i--;m.splice(i,1)}},
 mate:(S,f)=>{const o=f.pt&&S.fk.get(f.pt);return o&&o.pt===f.id?o:null},
 town:(S,f)=>{const b=S.by.get(f.h),t=b&&S.towns.find(t=>t.id===b.tn);return t?t.name:S.towns[0]?S.towns[0].name:'town'},
 /* the empty homes right now, nearest first to x,y */
 vacant(S,x,y){const U=new Map();for(const f of S.folk)if(f.h){let s=U.get(f.h);if(!s)U.set(f.h,s=new Set());s.add(f.u)}const V=[];for(const b of S.blds){if(!PC.open(b))continue;const n=PC.units(b);for(let u=0;u<n;u++)if(!(U.get(b.id)||new Set()).has(u))V.push([b,u,Math.hypot(b.x-x,b.y-y)])}return V.sort((a,b)=>a[2]-b[2])},
 /* the oldest one left at home runs the family */
 rehead(S,fam){const L=S.folk.filter(o=>o.f===fam);if(!L.length||L.some(o=>o.id===fam))return;const h=L.reduce((a,o)=>o.ag>a.ag?o:a);for(const o of L)o.f=h.id},
 lifeEv(S,fast,k,f,t,o){if(!fast)S.ev.push({k:'life',w:k,f,o,t})},
 /* once a second, from the census */
 life(S,dt,fast){if(fast===2||!S.folk.length)return;const Y=PC_YEAR,now=S.tick,yr=PC.year(S),odds=r=>Math.random()<r*dt/Y,kids=fam=>S.folk.filter(o=>o.f===fam&&o.ag<18);let VC=null;const home=(x,y)=>{VC=VC||PC.vacant(S,0,0);let n=-1,d=1e9;VC.forEach((v,i)=>{const q=Math.hypot(v[0].x-x,v[0].y-y);if(q<d){d=q;n=i}});return n<0?null:VC.splice(n,1)[0]};
  const leave=[],dies=[];
  for(const f of S.folk.slice()){if(!S.fk.has(f.id))continue;
   /* birthdays, spread out over the year */
   if(f._nb==null||now>=f._nb){const ph=pcHash(f.id,7)*Y,c=Math.floor((now-ph)/Y);f._nb=ph+(c+1)*Y;if(f.yc==null)f.yc=c;
   if(c>f.yc){const n=Math.min(3,c-f.yc);f.yc=c;f.ag=Math.min(110,f.ag+n);
    if(f.ag===6&&f.h)PC.recall(S,f,'sch','Started school');
    const sc=f.ag===18&&S.by.get(f.j);if(sc&&sc.t==='school'){PC.recall(S,f,'sch','Finished school');f.j=0;f.i=0;PC.lifeEv(S,fast,'grad',f,`${PC.full(f)} finished school`)}
    else PC.lifeEv(S,fast,'bday',f,`${f.fn} turned ${f.ag}`);
    /* time to stop working */
    if(f.j&&f.ag>=65&&f.i>=0&&(f.ag>=72||Math.random()<.4)){const b=S.by.get(f.j);if(b){f.was=`${PC.role(b,f.i).toLowerCase()} at ${PC.place(S,b)}`;PC.recall(S,f,'ret',`Retired from ${PC.place(S,b)}`);PC.lifeEv(S,fast,'ret',f,`${PC.full(f)} retired from ${PC.place(S,b)}`)}f.j=0;f.ret=1}
    else if(!f.j&&f.ag>=66)f.ret=1;
    /* the oldest folks go to live by the sea, couples together, once the kids are grown */
    if(f.ag>=80&&f.h&&Math.random()<(f.ag-78)*.018&&!kids(f.f).some(k=>k!==f)){const m=PC.mate(S,f);leave.push(m&&m.ag>=60?[f,m]:[f])}
    /* and in time, everybody's story ends; never leaving children with no grown-up at home */
    else if(f.ag>=75&&Math.random()<(f.ag-73)*.03+(f.ag>=95?.3:0)&&!(kids(f.f).some(k=>k!==f)&&!S.folk.some(o=>o!==f&&o.f===f.f&&o.ag>=18)))dies.push(f)
   }}
   if(!f.h)continue;
   /* grown kids get a place of their own */
   if(f.f!==f.id&&f.ag>=19&&f.ag<40&&!PC.mate(S,f)&&odds(f.ag>24?.7:.3)){const v=home(f.x0||PC_HOME,f.y0||PC_HOME);if(v){const to=v[0].t==='house'?`a house of ${f.g?'her':'his'} own`:PC.place(S,v[0]),fam=f.f;f.f=f.id;f.h=v[0].id;f.u=v[1];PC.rehead(S,fam);PC.recall(S,f,'home',`Moved out of the family home into ${to}`);PC.lifeEv(S,fast,'out',f,`${PC.full(f)} moved into a place of ${f.g?'her':'his'} own`);if(!fast)S.ev.push({k:'moved',M:[f],b:v[0]});continue}}
   /* a new job now and then */
   if(f.j&&f.ag>17&&f.i>0&&f.ag<62&&odds(.06)){const b=S.by.get(f.j);if(b){f.pj=b.id;f.pjT=PC.place(S,b);f.j=0;f.i=0}}
   /* falling in love */
   if(f.ag>=20&&f.ag<=70&&!PC.mate(S,f)&&now-(f.wd||-1e9)>Y*2&&odds(.16)){const ok=o=>o!==f&&o.h&&now-(o.wd||-1e9)>Y*2&&o.f!==f.f&&o.ag>=20&&Math.abs(o.ag-f.ag)<=(o.ag>40?14:9)&&!PC.mate(S,o)&&(o.g!==f.g||Math.random()<.12);let o=(f.fr||[]).map(i=>S.fk.get(i)).find(o=>o&&ok(o));if(!o)for(let k=0;k<16&&!o;k++){const q=S.folk[Math.random()*S.folk.length|0];if(q&&ok(q)&&(S.by.get(q.h)||{}).tn===(S.by.get(f.h)||{}).tn)o=q}
    if(o){f.pt=o.id;o.pt=f.id;f.lv=o.lv=now;PC.recall(S,f,'love',`Fell in love with ${PC.full(o)}`);PC.recall(S,o,'love',`Fell in love with ${PC.full(f)}`);PC.lifeEv(S,fast,'love',f,`${PC.full(f)} and ${PC.full(o)} fell in love`,o)}}
  }
  for(const L of leave){if(!L.every(f=>S.fk.has(f.id)))continue;const fam=L[0].f;PC.lifeEv(S,fast,'sea',L[0],L.length>1?`${L[0].ln===L[1].ln?`${L[0].fn} and ${L[1].fn} ${L[0].ln}`:`${PC.full(L[0])} and ${PC.full(L[1])}`} retired to the seaside`:`${PC.full(L[0])} retired to the seaside`,L[1]);for(const f of L){for(const o of S.folk)if(o.fr&&o.fr.includes(f.id))o.fr=o.fr.filter(i=>i!==f.id);PC.gone(S,f)}for(const f of L)if(f.f!==fam)PC.rehead(S,f.f);PC.rehead(S,fam)}
  for(const f of dies){if(!S.fk.has(f.id))continue;const m=PC.mate(S,f),fam=f.f,who=PC.full(f);S.rip=S.rip||[];S.rip.unshift([who,f.ag,yr]);if(S.rip.length>20)S.rip.length=20;
   PC.lifeEv(S,fast,'rip',f,`${who} passed away at ${f.ag}`,m);
   if(m){PC.recall(S,m,'loss',`Lost ${f.g?'his wife':'her husband'}, ${f.fn}`.replace(f.g===m.g?/his wife|her husband/:/^$/,f.g?'her wife':'his husband'));m.pt=0;m.wd=now}
   for(const o of S.folk){if(o===f||o===m)continue;if(o.f===fam)PC.recall(S,o,'loss',`${who} passed away`);else if(o.fr&&o.fr.includes(f.id))PC.recall(S,o,'loss',`Said goodbye to ${who}`);if(o.fr&&o.fr.includes(f.id))o.fr=o.fr.filter(i=>i!==f.id)}
   PC.gone(S,f);PC.rehead(S,fam)}
  /* couples move in together, then sometimes a baby comes along */
  for(const f of S.folk){const o=PC.mate(S,f);if(!o||f.id>o.id||!f.h||!o.h)continue;
   if(f.h!==o.h||f.u!==o.u){if(now-(f.lv||0)<Y*.35)continue;
    /* whoever has a home of their own keeps it; if neither does, they find one together */
    const fh=f.f===f.id,oh=o.f===o.id,mine=M=>S.folk.filter(k=>k.f===M.f&&(k===M||k.ag<18&&M.f===M.id));let stay=fh&&!oh?f:oh&&!fh?o:fh&&oh?(mine(f).length>=mine(o).length?f:o):null,go=stay===f?o:f;
    if(!stay){const v=home(f.x0||PC_HOME,f.y0||PC_HOME);if(!v)continue;const F1=f.f,F2=o.f;const to=v[0].t==='house'?'a house':PC.place(S,v[0]);for(const k of[f,o]){k.f=f.ag>=o.ag?f.id:o.id;k.h=v[0].id;k.u=v[1]}PC.rehead(S,F1);PC.rehead(S,F2);for(const k of[f,o])PC.recall(S,k,'home',`Moved into ${to} with ${(k===f?o:f).fn}`);PC.lifeEv(S,fast,'wed',f,`${f.fn} and ${o.fn} moved in together`,o);if(!fast)S.ev.push({k:'moved',M:[f,o],b:v[0]});continue}
    const M=mine(go),old=go.f,b=S.by.get(stay.h);for(const k of M){k.f=stay.f;k.h=stay.h;k.u=stay.u}PC.rehead(S,old);PC.recall(S,go,'home',`Moved in with ${PC.full(stay)}`);PC.recall(S,stay,'home',`${go.fn} moved in`);PC.lifeEv(S,fast,'wed',go,`${go.fn} moved in with ${PC.full(stay)}`,stay);if(!fast)S.ev.push({k:'moved',M,b});continue}
   const y=Math.max(f.ag,o.ag);if(y<=44&&Math.min(f.ag,o.ag)>=20&&now-(f.bb||0)>Y*1.2&&odds(.22)&&kids(f.f).length<4){const g=Math.random()<.5?1:0,head=S.fk.get(f.f)||f,k=PC.someone(S,g,head.ln,0,pcPick(g?PC_GIRL:PC_BOY,Math.random));k.f=f.f;k.h=f.h;k.u=f.u;k.x0=f.x0;k.y0=f.y0;f.bb=o.bb=now;const how=f.g===o.g?'adopted':'had';PC.recall(S,k,'born',f.g===o.g?`Adopted by ${f.fn} and ${o.fn}`:`Born in ${PC.town(S,f)}`);for(const p of[f,o])PC.recall(S,p,'baby',`${how==='had'?'Had':'Adopted'} a baby ${g?'girl':'boy'}, ${k.fn}`);PC.lifeEv(S,fast,'baby',k,`${f.fn} and ${o.fn} ${how} a baby ${g?'girl':'boy'}, ${k.fn}`,f)}}
 }
});
