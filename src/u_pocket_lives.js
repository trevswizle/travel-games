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
 police:['Police chief','Officer','Detective','Officer','Dispatcher','Officer','Desk clerk'],fire:['Fire chief','Firefighter','Engine driver','Firefighter','Firefighter','Mechanic'],
 clinic:['Doctor','Nurse','Receptionist','Nurse','Pharmacist'],hospital:['Head doctor','Surgeon','Nurse','Midwife','Nurse','Pharmacist','Porter','Doctor','Nurse','X-ray technician','Cook','Ambulance driver']};
const PC_TRADE={BOOKS:'Bookseller',TOYS:'Toymaker',DELI:'Deli owner',HATS:'Hatter',SHOES:'Shoemaker',RECORDS:'Record seller',FLOWERS:'Florist',BIKES:'Bike mechanic',CLOCKS:'Clockmaker',PAINTS:'Paint mixer',SEEDS:'Seed seller',TAILOR:'Tailor',CANDY:'Candy maker',LAMPS:'Lamp maker',CAFE:'Barista',TEA:'Tea brewer',DINER:'Diner cook',NOODLES:'Noodle chef',PIZZA:'Pizza maker',BAKERY:'Baker',SOUP:'Soup cook',WAFFLES:'Waffle maker',MILL:'Miller','CO-OP':'Co-op manager',PRINTER:'Printer','GLASS CO':'Glassblower','IRON CO':'Ironmaster'};
const PC_THE={market:'the market',hall:'city hall',school:'school',police:'the police station',fire:'the fire house',clinic:'the clinic',hospital:'the hospital',farm:'the farm',barn:'the barn',park:'the park',plaza:'the plaza',pond:'the pond',fountain:'the fountain',tower:'the water tower',grove:'the trees'};

Object.assign(PC,{
 /* how many households and how many jobs a building has room for */
 units:b=>b.t==='house'?1:b.t==='duplex'?Math.max(3,b.floors+1):b.t==='apt'?b.floors*3:0,
 slots:b=>PC_BLD[b.t].jobs?PC.mix(b).jobs:0,
 open:b=>!b.build||b.p0>0,
 sign:b=>(b.sign||(PC_SIGNS[b.t]?PC_SIGNS[b.t][b.seed%PC_SIGNS[b.t].length]:'')).toUpperCase(),
 role(b,i){const L=PC_ROLE[b.t]||['Worker'];if(i===0)return!b.sign&&PC_TRADE[PC.sign(b)]||L[0];return L[1+(i-1)%Math.max(1,L.length-1)]||L[0]},
 title:s=>s.toLowerCase().replace(/(^|[\s-])\S/g,c=>c.toUpperCase()),
 poss:n=>n+(/s$/.test(n)?"'":"'s"),
 boss:(S,b)=>S.folk.find(f=>f.j===b.id&&f.i===0),
 /* what people call a place: Quill's Books, the Marlow home, the fire house */
 place(S,b){if(b.name)return b.name;const k=b.t;if(k==='house'){const f=S.folk.find(f=>f.h===b.id);return f?`the ${f.ln} home`:'an empty house'}if(k==='duplex')return'the row houses';if(k==='apt')return'the apartments';if(k==='office'){if(b.sign)return PC.title(b.sign);const f=PC.boss(S,b);return f?`${f.ln} & Co`:'the offices'}
  if(k==='shop'||k==='cafe'){const s=PC.title(PC.sign(b));if(b.sign)return s;const f=PC.boss(S,b);return f?`${PC.poss(f.ln)} ${s}`:s}if(k==='works')return b.sign?PC.title(b.sign):'the '+PC.title(PC.sign(b));return PC_THE[k]||PC_BLD[k].n.toLowerCase()},
 Place(S,b){const s=PC.place(S,b);return s[0].toUpperCase()+s.slice(1)},
 door_(S,f){const b=S.by.get(f.h);if(!b)return'';return b.t==='duplex'?`Row house ${f.u+1}`:b.t==='apt'?`Apartment ${(f.u/3|0)+1}${'ABC'[f.u%3]}`:PC.Place(S,b)},
 work(S,f){const b=S.by.get(f.j);if(f.ag<18)return b?'Goes to school':f.ag<6?'Too little for school':'No school in town yet';if(b){return`${PC.role(b,f.i)} at ${PC.place(S,b)}`}if(f.ag>65){const L=Object.values(PC_ROLE)[f.id%13];return'Retired '+L[f.id%L.length].toLowerCase()}return'Looking for work'},
 likes:f=>[PC_LIKES[pcHash(f.id,11)*PC_LIKES.length|0],PC_LIKES[pcHash(f.id,29)*PC_LIKES.length|0]].filter((v,i,a)=>a.indexOf(v)===i),
 kin:(S,f)=>S.folk.filter(o=>o.f===f.f&&o!==f),
 full:f=>f.fn+' '+f.ln,

 /* ---------- moving in ---------- */
 someone(S,g,ln,ag,k){const L=g?PC_HER:PC_HIM;let fn='';for(let i=0;i<14;i++){fn=pcPick(L,Math.random);if(!S.folk.some(f=>f.fn===fn&&f.ln===ln))break}const f={id:S.nf++,fn,ln,g:g?1:0,k,ag,h:0,u:0,f:0,j:0,i:0,a:Math.round(S.tick)};S.folk.push(f);S.fk.set(f.id,f);return f},
 household(S,b,u){const R=Math.random,r=R(),H=b.t==='house',ln=pcPick(PC_LAST,R),M=[],kid=()=>{const g=R()<.5?1:0;M.push(PC.someone(S,g,ln,3+R()*15|0,pcPick(g?PC_GIRL:PC_BOY,R)))},old=R()<(H?.1:.14),ag=()=>old?66+R()*22|0:20+R()*40|0;
  if(r<(H?.62:.42)){const a=ag(),p=pcPick(PC_PAIRS,R);M.push(PC.someone(S,0,ln,a,p[0]),PC.someone(S,1,ln,Math.max(19,Math.min(old?90:64,a-4+R()*9|0)),p[1]));if(!old&&R()<(H?.72:.42)){kid();if(R()<.5)kid();if(H&&R()<.2)kid()}}
  else{const g=R()<.5?1:0,o=[];PC_LOOKS.forEach((l,i)=>{if((l.f?1:0)===g)o.push(i)});M.push(PC.someone(S,g,ln,ag(),old?pcPick(PC_ELDER[g],R):pcPick(o,R)));if(!old&&R()<(H?.4:.12))kid()}
  for(const f of M){f.f=M[0].id;f.h=b.id;f.u=u}const w=M.find(f=>f.ag>17&&R()<.13);if(w)w.dg=1;return M},
 settle(S,M,b,u){for(const f of M){f.h=b.id;f.u=u;f.lost=0;f.oh=0;const w=S.by.get(f.j);if(w&&w.tn!==b.tn){f.j=0}}},
 gone(S,f){S.folk=S.folk.filter(o=>o!==f);S.fk.delete(f.id)},
 /* once a second: who needs a home, which homes are empty, who needs a job, which jobs are open */
 census(S,dt,fast){const U=new Map(),J=new Map(),lost=new Map(),by=S.by,put=(m,k,v)=>{let s=m.get(k);if(!s)m.set(k,s=new Set());const n=s.has(v);s.add(v);return!n};
  for(const f of S.folk){let b=by.get(f.h);if(f.h&&(!b||f.u>=PC.units(b))){f.oh=f.h;f.h=0;f.lost=0;b=null}if(!f.h){f.lost=(f.lost||0)+dt;(lost.get(f.f)||lost.set(f.f,[]).get(f.f)).push(f)}else put(U,f.h,f.u);if(f.j){const w=by.get(f.j);if(!w||f.ag<18&&w.t!=='school'||f.ag>17&&(f.i>=PC.slots(w)||!put(J,f.j,f.i)))f.j=0}}
  const V=[],O=[];let nv=0,no=0;for(const b of S.blds){if(!PC.open(b))continue;const n=PC.units(b);if(n){const s=U.get(b.id);for(let u=0;u<n;u++)if(!s||!s.has(u)){nv++;V.push([b,u])}}const m=PC.slots(b);if(m){const s=J.get(b.id),e=[];for(let i=0;i<m;i++)if(!s||!s.has(i))e.push(i);if(e.length){no+=e.length;O.push({b,e})}}}
  /* people who lost their home go first: back to it if it's there again, or to the nearest empty one */
  if(fast!==2)for(const M of lost.values()){if(V.length){let n=V.findIndex(v=>v[0].id===M[0].oh);if(n<0){n=0;const x=M[0].x0==null?PC_HOME:M[0].x0,y=M[0].y0==null?PC_HOME:M[0].y0;let d=1e9;V.forEach((v,i)=>{const q=Math.hypot(v[0].x-x,v[0].y-y);if(q<d){d=q;n=i}})}const v=V.splice(n,1)[0];nv--;PC.settle(S,M,v[0],v[1]);if(!fast)S.ev.push({k:'moved',M,b:v[0]})}else if(M[0].lost>150)for(const f of M)PC.gone(S,f)}
  /* newcomers */
  let n=fast===2?0:fast?V.length:Math.min(V.length,1+(V.length*.07|0));if(!fast&&V.length<4&&Math.random()<.45)n=0;while(n-->0){const v=V.splice(Math.random()*V.length|0,1)[0],M=PC.household(S,v[0],v[1]);nv--;if(!fast)S.ev.push({k:'new',M,b:v[0]})}
  /* jobs: near home if possible, and somebody has to run the place */
  const idle=S.folk.filter(f=>f.h&&!f.j&&f.ag>17&&f.ag<66);let cap=fast===2?0:fast?1e9:2+idle.length*.12;const st=fast?0:Math.random()*idle.length|0;for(let z=0;z<idle.length&&cap-->0&&O.length;z++){const f=idle[(z+st)%idle.length],h=by.get(f.h);let best=-1,bs=1e9;O.forEach((o,i)=>{const s=Math.hypot(o.b.x-h.x,o.b.y-h.y)+(o.b.tn===h.tn?0:14)-(o.e[0]===0?4:0)+Math.random()*5;if(s<bs){bs=s;best=i}});const o=O[best];if(bs>34)continue;f.j=o.b.id;f.i=o.e.shift();no--;if(!o.e.length)O.splice(best,1);if(!fast)S.ev.push({k:'hired',f,b:o.b})}
  const sc=S.blds.filter(b=>b.t==='school'&&PC.open(b));if(sc.length)for(const f of S.folk)if(f.ag<18&&f.ag>5&&!f.j&&f.h){const h=by.get(f.h),b=sc.reduce((a,c)=>Math.hypot(c.x-h.x,c.y-h.y)<Math.hypot(a.x-h.x,a.y-h.y)?c:a);f.j=b.id;f.i=-1}
  S.pop=S.folk.length;S.vac=nv;S.openJ=no;S.idle=S.folk.reduce((a,f)=>a+(!f.j&&f.ag>17&&f.ag<66?1:0),0);const T=new Map(S.towns.map(t=>[t.id,t]));for(const t of S.towns)t.pop=0;for(const f of S.folk){const b=by.get(f.h);if(b){f.x0=b.x;f.y0=b.y;const t=T.get(b.tn);if(t)t.pop++}}return S},
 befriend(a,b){if(a.f===b.f)return;for(const[p,q]of[[a,b],[b,a]]){p.fr=p.fr||[];if(p.fr.includes(q.id))continue;p.fr.unshift(q.id);if(p.fr.length>3)p.fr.pop()}},
 /* one short row per person in the save */
 packFolk:S=>S.folk.map(f=>{const o=[f.id,f.fn,f.ln,f.g,f.k,f.ag,f.h,f.u,f.f,f.j,f.i,f.a],x={};for(const k of['dg','fr','hb','st'])if(f[k]&&(!f[k].length||f[k].length))x[k]=f[k];if(Object.keys(x).length)o.push(x);return o}),
 unpackFolk(S,L){S.folk=[];S.fk=new Map();S.nf=1;for(const o of L){if(!Array.isArray(o)||!o[1])continue;const f={id:o[0]|0,fn:String(o[1]).slice(0,14),ln:String(o[2]||'').slice(0,16),g:o[3]?1:0,k:pcC(o[4]|0,0,PC_LOOKS.length-1),ag:pcC(o[5]|0,1,99),h:o[6]|0,u:o[7]|0,f:o[8]|0,j:o[9]|0,i:o[10]|0,a:+o[11]||0,...(o[12]&&typeof o[12]==='object'?o[12]:{})};if(S.fk.has(f.id))continue;S.folk.push(f);S.fk.set(f.id,f);S.nf=Math.max(S.nf,f.id+1)}}
});
