
/* ---------- DEEP CUTS (original rarest-answer trivia) ---------- */
// Prompts and answers live in deepcuts.js, and the Word Play dictionary in deepcuts-words.js. Both load when the game opens.
// They are built from the lists in the repo's deepcuts/ folder; see deepcuts/DEEP_CUTS.md for how to add answers.
const DC_TIERS=[{n:'Common',p:10,c:'#4d8fd1',sq:'🟦'},{n:'Uncommon',p:25,c:'#2f9e57',sq:'🟩'},{n:'Rare',p:50,c:'#8a5cd6',sq:'🟪'},{n:'Deep cut',p:100,c:'#e0a01e',sq:'🟨'}];
const DC_COUNTS=__DC_COUNTS__,DC_TOTAL=__DC_TOTAL__,DC_VER='__DC_VER__',DC_REPO='https://github.com/trevswizle/travel-games';
const DC_CATS=[
{id:"animals",n:"Animals",col:"#2bb3a3",ic:'<path d="M12 21c-3 0-6-2-6-4.5S9 12 12 12s6 2 6 4.5-3 4.5-6 4.5z"/><circle cx="6" cy="9" r="2.2"/><circle cx="10" cy="5.5" r="2.2"/><circle cx="14" cy="5.5" r="2.2"/><circle cx="18" cy="9" r="2.2"/>'},
{id:"food",n:"Food & Drink",col:"#ff9f1c",ic:'<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v6M9 3v6M17 21V3c-2 1-3 4-3 8h3"/>'},
{id:"places",n:"Places",col:"#56a8e6",ic:'<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'},
{id:"house",n:"Around the House",col:"#e8483b",ic:'<path d="M3 11l9-7 9 7M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'},
{id:"barbie",n:"Barbie",col:"#ff4fa8",fan:1,sub:"Dolls, movies, friends & more",ic:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M18.5 2.5l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z"/>'},
{id:"pony",n:"My Little Pony",col:"#8a5cd6",fan:1,sub:"Every generation, songs & places",ic:'<path d="M7 4v6a5 5 0 0 0 10 0V4"/><path d="M5 4h4M15 4h4"/><path d="M12 15.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z"/>'},
{id:"zelda",n:"Zelda",col:"#2f8f5b",fan:1,sub:"Every game, item, boss & shrine",ic:'<path d="M4 11V9a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/><path d="M3.5 11h17v8h-17z"/><path d="M10 11v2.5a2 2 0 0 0 4 0V11M7 11v8M17 11v8"/>'},
{id:"potter",n:"Harry Potter",col:"#d4485c",fan:1,sub:"Books, movies, spells & places",ic:'<path d="M2.5 18.5c3 2 16 2 19 0"/><path d="M6 18l4.5-11.5L16.5 3l-1.8 5L18 18"/><path d="M7.3 14.6c3 1.3 6.6 1.3 9.6 0"/>'},
{id:"sports",n:"Sports & Games",col:"#f4b63f",ic:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8"/>'},
{id:"science",n:"Science",col:"#2bb3a3",sub:"Space, bodies, tech & dinosaurs",ic:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>'},
{id:"music",n:"Music",col:"#8a5cd6",sub:"Artists, songs, albums & Broadway",ic:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'},
{id:"screen",n:"Movies & TV",col:"#e8483b",sub:"Films, shows, actors & characters",ic:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 6l2-3M13 6l2-3"/>'},
{id:"words",n:"Word Play",col:"#f4b63f",sub:"Any real word that fits counts",ic:'<path d="M4 20l5-16h2l5 16M6.5 14h7"/><path d="M17 8h4M19 6v4"/>'}];

// ---- loading ----
let dcReady=null,dcLoaded=false;
const dcScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('Could not load '+src))};document.head.appendChild(s)});
const dcFile=f=>dcScript(f+'?v='+DC_VER).catch(()=>dcScript(f));
function dcLoad(){return dcReady||(dcReady=Promise.all([self.DC_DATA?0:dcFile('deepcuts.js'),self.DC_WORDS?0:dcFile('deepcuts-words.js')]).then(()=>{
  for(const [id,ps] of self.DC_DATA){const c=DC_CATS.find(c=>c.id===id);if(c){c.ps=ps;for(const p of ps)p.c=c}}dcLoaded=true}).catch(e=>{dcReady=null;throw e}))}

// ---- the dictionary: sorted words, each with a rarity (0 common to 3 deep cut) ----
// Packed as one symbol (letters shared with the word before x 4 + rarity) followed by the new letters.
let dcWords=null;
function dcDict(){if(dcWords)return dcWords;const AB='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&()*+,-./:;<=>?@[]^_{|}~',s=self.DC_WORDS,w=[],t=[],n=s.length;let i=0,prev='';
  while(i<n){const k=AB.indexOf(s[i++]);let j=i;while(j<n){const c=s.charCodeAt(j);if(c<97||c>122)break;j++}prev=prev.slice(0,k>>2)+s.slice(i,j);w.push(prev);t.push(k&3);i=j}
  return dcWords={w,t}}
function dcFind(x){const {w}=dcDict();let a=0,b=w.length-1;while(a<=b){const m=(a+b)>>1;if(w[m]===x)return m;if(w[m]<x)a=m+1;else b=m-1}return -1}

// ---- matching: forgiving about case, accents, punctuation, "the", numbers, plurals and small typos ----
const DC_ASC={'ø':'o','ł':'l','ß':'ss','æ':'ae','œ':'oe','đ':'d','ð':'d','þ':'th','ı':'i','ə':'e'};
const DC_NUM={one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',ten:'10',eleven:'11',twelve:'12'},DC_ROM={ii:'2',iii:'3',iv:'4',vi:'6',vii:'7',viii:'8',ix:'9'};
const DC_ABBR={mt:'mount',mts:'mountains',ft:'fort',ave:'avenue',rd:'road',blvd:'boulevard',hwy:'highway',jr:'junior',dr:'doctor',mister:'mr',bros:'brothers',vs:'versus',w:'with'};
const DC_SKIP=new Set(['the','a','an','and','n']);
function dcBase(s){s=s.toLowerCase();if(!/^[a-z ]*$/.test(s))s=s.replace(/[øłßæœđðþıə]/g,c=>DC_ASC[c]).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/['’‘`´.]/g,'').replace(/[^a-z0-9]+/g,' ');
  const all=s.split(' ').filter(Boolean),L=all.length-1;let w=all.filter((x,i)=>!(DC_SKIP.has(x)&&(i<L||x==='the')));if(!w.length)w=all;
  const E=w.length-1;return w.map((x,i)=>DC_NUM[x]||(E&&DC_ABBR[x])||(x==='st'&&E?(i<E?'saint':'street'):0)||(i&&DC_ROM[x])||(i&&x==='v'&&i===E?'5':x))}
// the same letters run together with nothing swapped: "foursquare" = "four square"
const dcRaw=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const dcSg1=x=>x.length>3&&/[^s]s$/.test(x)?x.slice(0,-1):x,dcSg2=x=>x.length>4&&/ies$/.test(x)?x.slice(0,-3)+'y':x.length>4&&/(ches|shes|xes|sses|oes)$/.test(x)?x.slice(0,-2):dcSg1(x);
// every spelling we accept for a phrase: as typed, plus plural-stripped forms (berries→berry, ties→tie, dishes→dish)
const dcFormsW=w=>{const a=w.join(''),b=w.map(dcSg1).join(''),c=w.map(dcSg2).join('');return a===b&&b===c?[a]:[...new Set([a,b,c])]};
// words from the prompt itself are optional: "cheddar cheese" = "cheddar" for a cheese, "Lake Superior" = "Superior" for a lake
const dcTrim=(w,core)=>{const o=[];if(w.length>1){if(core.has(dcSg2(w[w.length-1])))o.push(w.slice(0,-1));if(core.has(dcSg2(w[0])))o.push(w.slice(1))}return o};
// first word with and without -ing: "sweep" = "sweeping", "make the bed" = "making the bed", "mop" = "mopping"
const dcIng=w=>{const m=/^(..+[a-z])ing$/.exec(w[0]);if(!m)return[];const b=m[1],o=[b,b+'e'];if(/([^aeiouls])\1$/.test(b))o.push(b.slice(0,-1));return o.map(x=>[x,...w.slice(1)])};
// how a word sounds, roughly: soft c = s, ph = f, silent letters and vowels dropped ("hoicen" = "hoisin")
const dcSound=x=>{const f=x[0],y=x.replace(/ph/g,'f').replace(/^kn/,'n').replace(/^wr/,'r').replace(/sch|tio|tia|sio|cio|cia|tch/g,'x').replace(/ght/g,'t').replace(/sc(?=[eiy])|c(?=[eiy])/g,'s').replace(/ch|sh/g,'x').replace(/ck|c|q/g,'k').replace(/z/g,'s').replace(/g(?=[eiy])|dg/g,'j').replace(/[aeiouyhw]/g,'').replace(/(.)\1+/g,'$1');return (/[aeiou]/.test(f)?'a':'')+y};
const DC_LEAD=/^(it'?s |its |um+ |i think |my |some |your |his |her |pair of |piece of |bag of |box of |cup of |glass of |bottle of |can of |a pair of |a piece of |a bag of |a box of |a cup of |a glass of |a bottle of |a can of |type of )+/i;
// typo distance (two swapped letters count as one slip), giving up once it passes lim
function dcLev(a,b,lim=2){const n=a.length,m=b.length;if(Math.abs(n-m)>lim)return 9;let o=new Uint8Array(m+1),p=new Uint8Array(m+1),c=new Uint8Array(m+1);for(let j=0;j<=m;j++)p[j]=j;
  for(let i=1;i<=n;i++){c[0]=i;let lo=i;const x=a.charCodeAt(i-1),y=i>1?a.charCodeAt(i-2):0;for(let j=1;j<=m;j++){const z=b.charCodeAt(j-1);let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(x===z?0:1));if(j>1&&x!==z&&x===b.charCodeAt(j-2)&&y===z)v=Math.min(v,o[j-2]+1);c[j]=v;if(v<lo)lo=v}
    if(lo>lim)return 9;const t=o;o=p;p=c;c=t}return p[m]}
// Get a prompt ready: p._e = answers we may show, p._m = every accepted spelling → answer, p._f = spellings close typos may match.
// A leading "=" means exact only. p.x answers count but are never shown, since they come straight from big public datasets.
function dcPrep(p){if(p._m)return p;
  if(p.w){const D=dcDict(),r=[[],[],[],[]];for(let i=0;i<D.w.length;i++)if(p.w(D.w[i]))r[D.t[i]].push(D.w[i]);p._r=r;p._m=1;return p}
  const M=new Map(),F=[],E=[],soft=[],core=new Set(dcBase(p.q).map(dcSg2).filter(x=>x.length>2&&x!=='name'));
  const add=(s,tier,hid,end)=>{for(const item of s.split('~')){if(!item)continue;const al=item.split('^'),e={show:al[0].replace(/^=/,''),tier};if(!hid)E.push(e);
    for(const a0 of al){const ex=a0[0]==='=',w=dcBase(ex?a0.slice(1):a0);if(!w.length)continue;if(end&&!end.every((x,i)=>w[w.length-end.length+i]===x))w.push(...end);for(const f of dcFormsW(w))if(!M.has(f)){M.set(f,e);if(!ex&&f.length>=(hid?7:5))F.push([f,e,hid])}
      if(!end){const r=dcRaw(a0);if(r&&!M.has(r))M.set(r,e)}
      if(!ex){for(const t of dcTrim(w,core))if(t.join('').length>3)soft.push([t,e]);for(const t of dcIng(w))soft.push([t,e])}}}};
  p.t.forEach((s,i)=>add(s,i,0));if(p.x)p.x.forEach((s,i)=>add(s,i+1,1));
  // p.r: other prompts whose answers count here too, as [category, number, optional last word]
  if(p.r)for(const [c,i,end] of p.r){const o=DC_CATS.find(x=>x.id===c).ps[i],E2=end?dcBase(end):null;o.t.forEach((s,i)=>add(s,Math.max(1,i),1,E2));if(o.x)o.x.forEach((s,i)=>add(s,i+1,1,E2))}
 for(const a of(LS.get('dc_ok',{})[p.q]||[]))add(a.replace(/[~^]/g,' '),2,1);
  for(const [t,e] of soft)for(const f of dcFormsW(t))if(!M.has(f))M.set(f,e);
  p._m=M;p._f=F;p._e=E;p._c=core;return p}
const dcPlain=s=>dcBase(s).join('');
function dcMatch(p,input){dcPrep(p);if(p.w){const w=input.toLowerCase().normalize('NFD').replace(/[^a-z]/g,''),i=w&&p.w(w)?dcFind(w):-1;return i<0?null:{show:w,tier:dcDict().t[i]}}
  const M=p._m,w0=dcBase(input);if(!w0.length)return null;const tries=[w0],lead=input.trim().replace(DC_LEAD,'');if(lead&&lead!==input.trim())tries.push(dcBase(lead));
  for(const w of tries.slice())tries.push(...dcTrim(w,p._c),...dcIng(w));
  if(M.has(dcRaw(input)))return M.get(dcRaw(input));const F=[];for(const w of tries)for(const f of dcFormsW(w)){if(!f)continue;if(M.has(f))return M.get(f);F.push(f)}
  // everyday things: a describing word in front is fine ("rubber mallet" = mallet, "old toys" = toys)
  if(/^Name (some|a (kitchen|household|cleaning|school|holiday|piece|room|tool|type of (bag|shoe|hat|vehicle|container|flower)|pizza|break|dess|sand|sauce|kind|job|car model))/.test(p.q)&&!/that[’']s/.test(p.q))for(const w of tries)for(let k=1;k<w.length;k++)for(const f of dcFormsW(w.slice(k)))if(f.length>3&&M.has(f))return M.get(f);
  if(p.inc){let b=null,bl=0;for(const [x,e,h] of p._f){if(h)continue;for(const y of F)if(x.length>bl&&y.includes(x)||y.length>5&&x.startsWith(y)&&y.length*2>=x.length&&y.length>bl){b=e;bl=Math.min(x.length,y.length)}}if(b)return b}
  let best=null,bd=9;for(const [x,e,h] of p._f){const lim=h||x.length<8?1:2;for(const y of F){if(y.length<4)continue;const d=dcLev(y,x,Math.min(lim,bd-1));if(d<=lim&&d<bd){bd=d;best=e}}}
  // still nothing: something that sounds the same and is spelled fairly close
  if(!best)for(const y of F){if(y.length<5)continue;const q=dcSound(y),lim=Math.max(2,Math.round(y.length*.4));if(q.length<2)continue;for(const [x,e] of p._f){if(x[0]!==y[0]||dcSound(x)!==q)continue;const d=dcLev(y,x,lim);if(d<=lim&&d<bd){bd=d;best=e}}}
  // "South Dakota" is not a typo for North Dakota: if what you typed is itself an answer elsewhere in the category, it's not a near miss
  return best&&p.c&&dcKnown(p.c,input)?null:best}
function dcKnown(c,input){const x=input.trim().replace(/^(the|an?) /i,'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’]/g,"['’]");if(x.length<4)return false;const re=new RegExp('(^|[~^])(the )?'+x+'($|[~^])','i');
  return c.ps.some(p=>!p.w&&(p.t.some(t=>re.test(t))||!!p.x&&p.x.some(t=>re.test(t))))}
// a few answers of one rarity to show after a round
function dcShow(p,tier,n,not){const L=(p.w?(p._r[tier]||[]):p._e.filter(e=>e.tier===tier).map(e=>e.show)).filter(x=>x!==not),o=[];while(o.length<n&&L.length)o.push(L.splice(rand(L.length),1)[0]);return o}

const dcHash=str=>{let h=2166136261;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const dcSeed=str=>seeded(dcHash(str)%2147483646+1);
const dcToday=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dcMix=(a,rng)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// A category round deals prompts you haven't had yet before it repeats any. The daily set takes one prompt from each of n categories.
function dcPick(cat,n,rng){if(!cat)return dcMix(DC_CATS,rng).slice(0,n).map(c=>[c,c.ps[Math.floor(rng()*c.ps.length)]]);
  const S=LS.get('dc_seen',{}),key=p=>dcHash(p.q).toString(36);let seen=new Set(S[cat.id]||[]),fresh=dcMix(cat.ps.filter(p=>!seen.has(key(p))),rng),pick=fresh.slice(0,n);
  if(pick.length<n){seen=new Set();pick=pick.concat(dcMix(cat.ps.filter(p=>!pick.includes(p)),rng).slice(0,n-pick.length))}
  pick.forEach(p=>seen.add(key(p)));S[cat.id]=[...seen];LS.set('dc_seen',S);return pick.map(p=>[cat,p])}

// ---- missing-answer log ----
// Every answer we turn down is kept here with its prompt, so the lists can be filled in later. Saved on this device; "Send to
// Claude" turns it into a GitHub issue. When the game runs inside Claude, entries are also saved to the artifact's own database.
let dcDb=null,dcDbQ=Promise.resolve();
const dcDbOpen=()=>{try{if(!dcDb&&self.claude&&claude.use)claude.use('db').then(d=>{dcDb=d}).catch(()=>{})}catch(e){}};
const dcKey=e=>dcHash(e.c+'|'+e.q+'|'+dcPlain(e.a)).toString(36);
const dcLog={all:()=>LS.get('dc_log',[]),
  save(L){if(L.length>500)L=L.slice().sort((a,b)=>(b.f||0)-(a.f||0)||(a.d<b.d?1:-1)).slice(0,500);LS.set('dc_log',L)},
  // e.s marks an entry the database already has; anything saved before it was ready goes up with the next one
  sync(){if(!dcDb)return;for(const e of this.all().filter(e=>!e.s)){const id=dcKey(e),n=e.n,f=e.f,v={category:e.c,prompt:e.q,answer:e.a,count:e.n,shouldCount:!!e.f,date:e.d};
    dcDbQ=dcDbQ.then(()=>dcDb.doc('dclog/'+id).set(v)).then(()=>{const L=this.all(),x=L.find(y=>dcKey(y)===id);if(x&&x.n===n&&x.f===f){x.s=1;LS.set('dc_log',L)}}).catch(()=>{})}},
  add(c,q,a,flag){a=a.trim().slice(0,60);const L=this.all(),k=dcKey({c,q,a});let e=L.find(x=>dcKey(x)===k);if(e){if(!flag)e.n++;e.d=dcToday()}else L.push(e={c,q,a,n:1,d:dcToday()});if(flag)e.f=1;delete e.s;this.save(L);this.sync()},
  drop(es){const K=new Set(es.map(dcKey));this.save(this.all().filter(e=>!K.has(dcKey(e))))},
  forget(e){this.drop([e]);const O=LS.get('dc_ok',{});if(O[e.q]){O[e.q]=O[e.q].filter(a=>dcPlain(a)!==dcPlain(e.a));if(!O[e.q].length)delete O[e.q];LS.set('dc_ok',O)}
    for(const c of DC_CATS)for(const p of c.ps||[])if(p.q===e.q)delete p._m;if(dcDb)dcDbQ=dcDbQ.then(()=>dcDb.doc('dclog/'+dcKey(e)).delete()).catch(()=>{})},
  accept(c,p,a){this.add(c.id,p.q,a,true);const O=LS.get('dc_ok',{}),l=O[p.q]=O[p.q]||[];if(!l.some(x=>dcPlain(x)===dcPlain(a)))l.push(a);LS.set('dc_ok',O);delete p._m},
  sorted(){return this.all().sort((a,b)=>(b.f||0)-(a.f||0)||b.n-a.n)},
  line:e=>[e.c,e.q,e.a.replace(/[|\n]/g,' '),e.n,e.f?'yes':''].join(' | '),
  text(es){return 'Missing answers from Deep Cuts ('+DC_VER+')\ncategory | prompt | answer | times tried | should count\n\n'+es.map(this.line).join('\n')},
  // as many entries as fit in a link GitHub will accept
  batch(){const o=[];let n=0;for(const e of this.sorted()){n+=encodeURIComponent(this.line(e)).length+3;if(o.length&&n>5600)break;o.push(e)}return o},
  link(es){return DC_REPO+'/issues/new?title='+encodeURIComponent('Deep Cuts: '+es.length+' missing answer'+(es.length>1?'s':'')+' ('+dcToday()+')')+'&body='+encodeURIComponent(this.text(es))}};

// ---- Deep Cuts full-screen drop: the camera falls with your answer through a skyscraper ----
// Common lands on the roof, Uncommon in the upper floors, Rare at street level, Deep cut smashes into the subway.
let dcDropKill=null;
function dcDrop(o){if(dcDropKill)dcDropKill();
  const cv=document.createElement('canvas');cv.className='dcdrop';document.body.appendChild(cv);const c=cv.getContext('2d');
  let W=0,H=0,dpr=1;const fit=()=>{const w=innerWidth,h=innerHeight;if(w===W&&h===H)return;W=w;H=h;dpr=Math.min(3,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px'};fit();
  const F=150,N=16,S=N*F,ST=50,P=S+ST+110+Math.max(330,Math.round(H*.6)),TK=24,tier=o.tier;
  // surfaces the answer can land on (token bottom): roof, top of floor 6, lobby floor, subway platform
  const target=[0,6*F,S,P][tier],slabs=[];for(let k=0;k<=N;k++)slabs.push({y:k*F,broken:false,k});
  const hsh=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
  let y=-H*.95,v=0,camY=y-H*.42,shake=0,landed=0,t0=performance.now(),last=t0,raf=0,done=false,fade=0,trainX=-2,hold=!!o.from;
  const parts=[],streaks=Array.from({length:14},()=>({x:Math.random(),y:Math.random(),l:.3+Math.random()*.7}));
  const font=(w,s)=>`${w} ${s}px ${DISP}`;
  function boom(wy,n,col,sp){for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.6;parts.push({x:W/2+(Math.random()-.5)*60,y:wy,vx:Math.cos(a)*sp*(.4+Math.random()),vy:Math.sin(a)*sp*(.4+Math.random()),r:Math.random()*6,vr:(Math.random()-.5)*12,s:3+Math.random()*6,col,l:1})}}
  function step(dt){
    if(!landed){v=Math.min(2300,v+2600*dt);const ny=y+v*dt;
      for(const s of slabs){if(s.broken||s.y>=target)continue;if(y<s.y&&ny>=s.y){s.broken=true;v*=.8;shake=Math.max(shake,s.k===N?14:6);boom(s.y,s.k===N?34:16,s.k===N?'#45475a':'#9a958c',s.k===N?520:380);buzz('tap')}}
      y=ny;if(y>=target){y=target;landed=performance.now();shake=tier===3?22:14;boom(target,tier===3?40:24,tier===3?'#e0a01e':'#c9c2b6',460);buzz(tier===3?'win':'ok');if(tier===3)confetti(90);o.onLand&&o.onLand()}}
    for(const p of parts){p.vy+=1800*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.l-=dt*.9}for(let i=parts.length-1;i>=0;i--)if(parts[i].l<=0)parts.splice(i,1);
    const lk=landed?Math.min(1,(performance.now()-landed)/700):0,want=y-H*.42-lk*lk*(3-2*lk)*H*(tier===3?.34:tier===0?.12:.18);camY+=(want-camY)*Math.min(1,dt*14);shake=Math.max(0,shake-dt*40);
    if(landed&&tier===3)trainX+=dt*1.6}
  function sky(){const g=c.createLinearGradient(0,-H*1.4,0,0);g.addColorStop(0,'#5bb4ff');g.addColorStop(1,'#d6efff');c.fillStyle=g;c.fillRect(0,-H*1.6,W,H*1.6+2);
    c.fillStyle='#fff1c2';c.beginPath();c.arc(W*.8,-H*.9,40,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<5;i++){const cx=(i*137+30)%W,cy=-H*1.3+i*H*.22;c.beginPath();c.arc(cx,cy,16,0,7);c.arc(cx+18,cy-8,20,0,7);c.arc(cx+40,cy,15,0,7);c.rect(cx,cy,40,12);c.fill()}
    // neighbouring rooftops in the distance
    for(let i=0;i<7;i++){const bw=50+hsh(i,1)*60,bh=80+hsh(i,2)*200,bx=i*W/6-20;c.fillStyle=['#9bb3d6','#a9bfdf','#8fa7cc'][i%3];c.fillRect(bx,-bh+60,bw,bh);c.fillStyle='rgba(255,244,224,.6)';for(let wy=-bh+70;wy<40;wy+=16)for(let wx=bx+6;wx<bx+bw-8;wx+=12)if(hsh(wx|0,wy|0)<.5)c.fillRect(wx,wy,5,7)}}
  function sign(x,yy,t1,t2,col){c.save();c.font=font(700,13);const w=Math.max(c.measureText(t1).width,c.measureText(t2).width)+24;c.fillStyle='#1f1d1a';rr(c,x,yy,w,46,10);c.fill();c.shadowColor=col;c.shadowBlur=12;c.fillStyle=col;c.textAlign='left';c.fillText(t1,x+12,yy+19);c.font=font(700,17);c.fillText(t2,x+12,yy+38);c.restore()}
  function roof(){c.fillStyle='#3d4050';c.fillRect(0,-14,W,14);c.fillStyle='#1f1d1a';c.fillRect(0,-16,W,4);
    c.fillStyle='#8d8a84';c.fillRect(W*.08,-58,54,44);c.fillStyle='#6f6c66';for(let i=0;i<3;i++)c.fillRect(W*.08+6+i*16,-52,10,32);
    c.fillStyle='#8a5a34';c.fillRect(W*.8-26,-110,52,62);c.fillStyle='#6f4628';for(let i=0;i<4;i++)c.fillRect(W*.8-26,-102+i*14,52,3);c.fillStyle='#1f1d1a';c.fillRect(W*.8-22,-48,4,34);c.fillRect(W*.8+18,-48,4,34);c.beginPath();c.moveTo(W*.8-30,-110);c.lineTo(W*.8,-134);c.lineTo(W*.8+30,-110);c.fill();
    sign(12,-140,'ROOFTOP','COMMON','#6db6ff')}
  function floors(top,bot){for(let k=Math.max(0,Math.floor(top/F));k<N&&k*F<bot;k++){const y0=k*F,lobby=k===N-1;
      c.fillStyle=lobby?'#e8ddf5':k<6?(k%2?'#e3f0e6':'#dcebdf'):(k%2?'#f3e6d0':'#eedfc5');c.fillRect(0,y0,W,F);
      if(lobby){c.fillStyle='#bfe3ff';c.fillRect(W*.1,y0+30,W*.8,F-30);c.strokeStyle='#1f1d1a';c.lineWidth=3;for(let i=0;i<=6;i++){c.beginPath();c.moveTo(W*.1+i*W*.8/6,y0+30);c.lineTo(W*.1+i*W*.8/6,y0+F);c.stroke()}c.strokeRect(W*.1,y0+30,W*.8,F-30);
        c.fillStyle='#45475a';c.fillRect(W*.1,y0+F-30,W*.8,30);c.fillStyle=FUN.mustard;c.fillRect(W*.55,y0+F-52,70,26);c.fillStyle='#1f1d1a';c.beginPath();c.arc(W*.55+16,y0+F-24,6,0,7);c.arc(W*.55+54,y0+F-24,6,0,7);c.fill();
        sign(12,y0+40,'STREET LEVEL','RARE','#c49bff')}
      else{for(let i=0;i<3;i++){const wx=W*(.12+i*.3),ww=W*.2;c.fillStyle='#1f1d1a';c.fillRect(wx-3,y0+24,ww+6,F*.48+6);const g=c.createLinearGradient(0,y0+27,0,y0+27+F*.48);g.addColorStop(0,'#7cc4ff');g.addColorStop(1,'#d6efff');c.fillStyle=g;c.fillRect(wx,y0+27,ww,F*.48);c.fillStyle='rgba(120,150,190,.55)';c.fillRect(wx,y0+27+F*.3,ww,F*.18)}
        const f=hsh(k,7),fx=W*(.15+f*.6),fy=y0+F;c.fillStyle='rgba(31,29,26,.75)';
        if(f<.33){c.fillRect(fx,fy-40,70,6);c.fillRect(fx+4,fy-34,5,34);c.fillRect(fx+61,fy-34,5,34);c.fillRect(fx+20,fy-64,28,22)}
        else if(f<.66){rr(c,fx,fy-36,90,36,8);c.fill();c.fillRect(fx-6,fy-48,14,48);c.fillRect(fx+82,fy-48,14,48)}
        else{c.fillRect(fx+8,fy-30,20,30);c.beginPath();c.arc(fx+18,fy-44,18,0,7);c.fill();c.fillRect(fx+60,fy-70,4,70);c.beginPath();c.moveTo(fx+48,fy-70);c.lineTo(fx+76,fy-70);c.lineTo(fx+70,fy-86);c.lineTo(fx+54,fy-86);c.fill()}
        c.fillStyle='rgba(31,29,26,.35)';c.font=font(700,16);c.textAlign='right';c.fillText('FLOOR '+(N-k),W-12,y0+F-12)}
      if(k===5)sign(12,y0+12,'UPPER FLOORS','UNCOMMON','#5fd38a')}}
  function slab(s){const yy=s.y,th=s.k===N?ST:16;if(s.k===0)return;c.fillStyle=s.k===N?'#45475a':'#9a958c';
    if(!s.broken){c.fillRect(0,yy,W,th)}else{const g=38;c.beginPath();c.moveTo(0,yy);c.lineTo(W/2-g,yy);c.lineTo(W/2-g+10,yy+th*.5);c.lineTo(W/2-g-4,yy+th);c.lineTo(0,yy+th);c.fill();c.beginPath();c.moveTo(W,yy);c.lineTo(W/2+g,yy);c.lineTo(W/2+g-8,yy+th*.6);c.lineTo(W/2+g+6,yy+th);c.lineTo(W,yy+th);c.fill()}
    c.fillStyle='#1f1d1a';c.fillRect(0,yy,s.broken?W/2-38:W,3);if(s.broken)c.fillRect(W/2+38,yy,W/2-38,3);
    if(s.k===N){c.strokeStyle=FUN.mustard;c.lineWidth=3;c.setLineDash([22,16]);c.beginPath();c.moveTo(0,yy+12);c.lineTo(s.broken?W/2-40:W,yy+12);c.stroke();c.setLineDash([])}}
  function under(){const u=S+ST;c.fillStyle='#5a4636';c.fillRect(0,u,W,110);c.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<30;i++)c.fillRect(hsh(i,3)*W,u+hsh(i,4)*100,4,4);
    c.fillStyle='#7d7f8c';c.fillRect(0,u+40,W,14);c.fillStyle='#4d8fd1';c.fillRect(0,u+70,W,10);
    const s0=u+110,lit=landed&&tier===3;c.fillStyle=lit?'#3a2f16':'#2a2638';c.fillRect(0,s0,W,P-s0+400);
    c.fillStyle=lit?'#f3dc9a':'#d9cfb5';c.fillRect(0,s0+10,W,P-s0-10);c.strokeStyle='rgba(31,29,26,.18)';c.lineWidth=1;for(let yy=s0+10;yy<P;yy+=14){c.beginPath();c.moveTo(0,yy);c.lineTo(W,yy);c.stroke()}
    c.fillStyle='#e0a01e';c.fillRect(0,s0+48,W,10);sign(12,Math.max(s0+16,P-290),'SUBWAY','DEEP CUT','#ffd76a');
    // train (behind the platform edge)
    if(tier===3&&landed){const tx=trainX*W,ty=P-200;c.fillStyle='#e0a01e';rr(c,tx,ty,W*1.4,84,14);c.fill();c.strokeStyle='#1f1d1a';c.lineWidth=3;c.stroke();c.fillStyle='#fff4e0';for(let i=0;i<9;i++)c.fillRect(tx+20+i*W*.15,ty+16,W*.1,26);c.fillStyle='#1f1d1a';c.fillRect(tx,ty+58,W*1.4,6)}
    c.fillStyle='#8d8a84';c.fillRect(0,P,W,40);c.fillStyle='#ffd76a';c.fillRect(0,P,W,6);c.fillStyle='#1f1d1a';c.fillRect(0,P+40,W,H*2);c.fillStyle='#3a3a44';c.fillRect(0,P+70,W,5);c.fillRect(0,P+92,W,5)}
  function token(sy){const sp=Math.min(1,v/2300),k=landed?Math.min(1,(performance.now()-landed)/260):1,sq=landed?1-.35*Math.sin(k*Math.PI)*(1-k*.4):1;
    c.save();c.translate(W/2,sy);c.scale(landed?1+(1-sq)*.9:1-sp*.08,landed?sq:1+sp*.35);c.font=font(700,22);const tw=Math.min(W*.8,c.measureText(o.text).width+34);
    c.fillStyle='#1f1d1a';rr(c,-tw/2,-TK-2,tw,TK*2+6,TK);c.fill();c.fillStyle=o.col;rr(c,-tw/2,-TK-4,tw,TK*2,TK);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(o.text,0,-4,tw-24);c.restore()}
  function frame(now){if(done)return;fit();const dt=Math.min(.033,(now-last)/1000);last=now;if(!hold)step(dt);
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);c.save();if(shake>0)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);c.translate(0,-camY);
    if(camY<0)sky();floors(camY,camY+H);if(camY<40&&camY+H>-200)roof();for(const s of slabs)if(s.y>camY-60&&s.y<camY+H+60)slab(s);if(camY+H>S)under();
    if(landed){const k=Math.min(1,(now-landed)/650);c.fillStyle=o.col;c.globalAlpha=.22*(1-k)*(1-k);c.fillRect(0,camY-20,W,H+40);c.globalAlpha=1}
    for(const p of parts){c.save();c.globalAlpha=Math.max(0,p.l);c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.col;c.fillRect(-p.s/2,-p.s/2,p.s,p.s);c.restore()}
    if(!hold)token(y-TK);c.restore();
    // speed lines while falling fast
    const sp=landed?0:Math.max(0,(v-700)/1600);if(sp>0){c.strokeStyle=`rgba(255,255,255,${(.55*sp).toFixed(2)})`;c.lineWidth=2;for(const s of streaks){s.y-=dt*(2+s.l*3)*sp;if(s.y<-.3)s.y=1.1;const sx=s.x<.5?s.x*W*.5:W-(1-s.x)*W*.5;c.beginPath();c.moveTo(sx,s.y*H);c.lineTo(sx,s.y*H+s.l*H*.25*sp);c.stroke()}}
    if(landed){const k=Math.min(1,(now-landed)/380),e=1-Math.pow(1-k,3);c.save();c.globalAlpha=e;c.textAlign='center';c.lineJoin='round';c.font=font(700,Math.round(54*(.7+.3*e)));c.lineWidth=8;c.strokeStyle='#1f1d1a';c.strokeText(o.name.toUpperCase(),W/2,H*.2);c.shadowColor=o.col;c.shadowBlur=18;c.fillStyle=o.col;c.fillText(o.name.toUpperCase(),W/2,H*.2);c.shadowBlur=0;
      c.font=font(700,22);c.fillStyle='#fff';c.strokeStyle='#1f1d1a';c.lineWidth=6;c.lineJoin='round';c.strokeText(o.pts,W/2,H*.2+36);c.fillText(o.pts,W/2,H*.2+36);
      if(now-landed>900){c.font=font(700,14);c.globalAlpha=.55+.35*Math.sin(now/220);c.lineWidth=4;c.strokeText('TAP TO CONTINUE',W/2,H-40);c.fillText('TAP TO CONTINUE',W/2,H-40)}c.restore()}
    if(fade>0){fade=Math.min(1,fade+dt*4);cv.style.opacity=1-fade;if(fade>=1)return finish()}
    if(landed&&!fade&&now-landed>(tier===3?2600:1900))fade=.01;raf=requestAnimationFrame(frame)}
  function finish(){if(done)return;done=true;cancelAnimationFrame(raf);cv.remove();dcDropKill=null;o.done&&o.done()}
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(hold)return;if(!landed){y=target-1;v=2300}else if(!fade)fade=.01});
  // the text box you typed in becomes the falling answer: it lifts off the page, flies to the drop point,
  // rounds into the coloured pill and swaps your typing for the answer's name, then the fall begins
  let morph=null;
  if(o.from){const r=o.from.rect;c.font=font(700,22);const tw=Math.min(W*.8,c.measureText(o.text).width+34),th=TK*2,tl=W/2-tw/2,tt=H*.42-TK*2-4,dur=RM?0:560;
    morph=document.createElement('div');morph.className='dcmorph';morph.innerHTML=`<span class="a">${o.from.typed.replace(/[&<>]/g,'')}</span><span class="b">${o.text.replace(/[&<>]/g,'')}</span>`;
    morph.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.appendChild(morph);o.from.el&&(o.from.el.style.color='transparent');
    cv.style.opacity=0;cv.animate&&cv.animate([{opacity:0},{opacity:1}],{duration:dur*.7,delay:dur*.15,fill:'forwards',easing:'ease-out'});
    const fin=()=>{cv.style.opacity=1;morph&&morph.remove();morph=null;hold=false;t0=last=performance.now()};
    if(!morph.animate||!dur)return void(fin(),raf=requestAnimationFrame(frame));
    const st=getComputedStyle(morph),bg0=st.backgroundColor,fg0=st.color;
    morph.animate([{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:'14px',background:bg0,color:fg0,fontSize:'19px',transform:'scale(1)',boxShadow:'0 0 0 2px #1f1d1a, 0 0 0 #1f1d1a'},
      {transform:'scale(1.07) translateY(-6px)',boxShadow:'0 0 0 2px #1f1d1a, 0 14px 24px rgba(0,0,0,.25)',offset:.25},
      {left:tl+'px',top:tt+'px',width:tw+'px',height:th+'px',borderRadius:TK+'px',background:o.col,color:'#fff',fontSize:'22px',transform:'scale(1)',boxShadow:'0 0 0 0 #1f1d1a, 0 4px 0 #1f1d1a'}],
      {duration:dur,easing:'cubic-bezier(.3,.7,.2,1)',fill:'forwards'});
    morph.querySelector('.a').animate([{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(4px)'}],{duration:dur*.35,delay:dur*.35,fill:'forwards'});
    morph.querySelector('.b').animate([{opacity:0,filter:'blur(4px)'},{opacity:1,filter:'blur(0)'}],{duration:dur*.35,delay:dur*.5,fill:'forwards'});
    setTimeout(fin,dur+30)}
  dcDropKill=()=>{done=true;cancelAnimationFrame(raf);cv.remove();if(morph)morph.remove();dcDropKill=null};
  raf=requestAnimationFrame(frame)}

function DeepCuts(){const ROUND=20,N=5;let raf=0,run=null,open=true;dcDbOpen();
  const stop=()=>{cancelAnimationFrame(raf);raf=0};
  cleanup=()=>{open=false;stop();onKey=null;if(dcDropKill)dcDropKill()};
  const icon=(c,sz=22)=>`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${c.ic}</svg>`;
  const card=(c,wide)=>`<button class="dcc${c.fan?' dcfan dcfan-'+c.id:''}${wide?' wide':''}" data-c="${c.id}" style="--cc:${c.col}"><i>${icon(c)}</i><b>${c.short||c.n}</b><small>${c.sub?c.sub+'<br>':''}${DC_COUNTS[c.id]} prompts · best ${LS.get('dc_best_'+c.id,0)}</small></button>`;
  function menu(){stop();run=null;setTop('Deep Cuts',null);const today=dcToday(),daily=LS.get('dc_daily',null),done=daily&&daily.date===today;
    app.innerHTML=`<div class="dc"><div class="dch"><b>Give the answer nobody else would.</b><span>Rarer answers score more. Answer fast for a bonus. Not on our list? Try again before time runs out, and we’ll save it so it can be added.</span></div>
     <button class="dcd${done?' done':''}" id="dcd"><small>${done?'Today’s set · done':'Today’s set · '+new Date().toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small><b>${done?daily.score+' pts':'Play daily'}</b><span>${done?daily.sq.join('')+' · tap to see':'5 prompts, 5 categories · same for everyone today'}</span></button>
     <div class="dcl">For the superfans</div><div class="dcg">${DC_CATS.filter(c=>c.fan).map(c=>card(c)).join('')}</div>
     <div class="dcl">Everyday categories</div><div class="dcg">${DC_CATS.filter(c=>!c.fan).map((c,i,a)=>card(c,i===a.length-1&&a.length%2)).join('')}</div>${missBtn()}</div>`;
    wireMiss();
    $('#dcd').onclick=()=>{if(done)return results(daily,true);start(null,true)};
    app.querySelectorAll('.dcc').forEach(b=>b.onclick=()=>start(DC_CATS.find(c=>c.id===b.dataset.c),false));blurIn(app.firstElementChild)}
  const missBtn=()=>{const n=dcLog.all().length;return `<button class="dcmiss" id="dcmiss"><b>Missing answers</b><span>${n?n+' saved':'None yet'}</span></button>`};
  const wireMiss=()=>{const b=$('#dcmiss');if(b)b.onclick=missing};
  // answers we turned down, ready to send so the lists can be filled in
  function missing(sent){stop();run=null;setTop('Answer log',null);const L=dcLog.sorted(),b=dcLog.batch(),nm=id=>{const c=DC_CATS.find(c=>c.id===id);return c?c.short||c.n:id},some=b.length<L.length;
    app.innerHTML=`<div class="dc"><div class="dch"><b>${L.length?L.length+(L.length>1?' answers':' answer')+' to look at':'Nothing missing yet'}</b><span>${!L.length?'When you type an answer we don’t have, it’s saved here with its prompt so it can be added.':dcDb?'These are saved for Claude already. In your chat, say “read the Deep Cuts log.”':'Send to Claude opens a new issue on your GitHub with this list. Post it, then tell Claude “read the Deep Cuts log.” Issues there are public.'}</span></div>
     ${!L.length||dcDb?'':sent===true?`<div class="dcask"><b>Did you post it?</b><span>Posted answers come off this list.</span><div><button class="btn" id="dcyes">Yes, posted</button><button class="btn alt" id="dcno">Not yet</button></div></div>`:`<a class="btn" id="dcsend" href="${esc(dcLog.link(b))}" target="_blank" rel="noopener">Send ${some?'first '+b.length+' ':''}to Claude</a>`}
     ${L.length?`<button class="btn alt" id="dccopy">Copy list</button><div class="dcrows">${L.slice(0,200).map((e,i)=>`<div class="dcmr"><div><b>${esc(e.a)}</b><span>${esc(nm(e.c))} · ${esc(e.q)}</span><small>${e.f?'You said it should count':''}${e.f&&e.n>1?' · ':''}${e.n>1?'Tried '+e.n+' times':''}</small></div><button data-i="${i}" aria-label="Remove ${esc(e.a)}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`).join('')}</div>`:''}
     <button class="btn alt" id="dcbk">All categories</button></div>`;
    if(sent!==true)blurIn(app.firstElementChild);$('#dcbk').onclick=menu;
    const on=(s,f)=>{const x=$(s);if(x)x.onclick=f};on('#dcsend',()=>setTimeout(()=>{if(open)missing(true)},400));
    on('#dcyes',()=>{dcLog.drop(b);toast('Thanks. Now tell Claude to read the log.',2600);missing()});on('#dcno',()=>missing());
    on('#dccopy',async()=>{try{await navigator.clipboard.writeText(dcLog.text(L));toast('Copied. Paste it in your chat with Claude.',2400)}catch(e){toast('Couldn’t copy here')}});
    app.querySelectorAll('.dcmr button').forEach(x=>x.onclick=()=>{dcLog.forget(L[+x.dataset.i]);missing(sent)})}
  // first open pulls in the answer lists; after that they're already here
  function start(cat,isDaily){if(dcLoaded)return begin(cat,isDaily);
    app.innerHTML=`<div class="dc"><div class="dcload"><i></i><b>Loading the answers</b><span>${DC_TOTAL.toLocaleString()} of them</span></div></div>`;
    dcLoad().then(()=>{if(open)begin(cat,isDaily)}).catch(()=>{if(!open)return;app.innerHTML=`<div class="dc"><div class="dcload"><b>Couldn’t load the answers</b><span>Open Deep Cuts once with internet. After that it works in airplane mode.</span></div><button class="btn" id="dcre">Try again</button><button class="btn alt" id="dcbk">All categories</button></div>`;$('#dcre').onclick=()=>start(cat,isDaily);$('#dcbk').onclick=menu})}
  function begin(cat,isDaily){const rng=isDaily?dcSeed('dc'+dcToday()):Math.random;
    run={cat,daily:isDaily,qs:dcPick(cat,N,rng),i:0,rows:[],score:0,miss:0};dcPrep(run.qs[0][1]);setTop(isDaily?'Daily Deep Cuts':cat.short||cat.n,()=>showModal(`<h2>Quit this round?</h2><p>${isDaily?'Today’s set will be saved with the score so far.':'Your score so far won’t be saved.'}</p><button class="btn" data-m="y">Quit</button><button class="btn alt" data-m="n">Keep playing</button>`,{y:()=>{closeModal();if(isDaily){while(run.rows.length<run.qs.length)run.rows.push({miss:1});finish()}else menu()},n:closeModal}),'Quit');round()}
  function round(){stop();const [cat,p]=run.qs[run.i];let left=ROUND,t0=performance.now(),over=false;const misses=[];
    app.innerHTML=`<div class="dc"><div class="dcp"><span>${run.i+1} / ${run.qs.length}</span><span class="dcs">${run.score} pts</span></div>
     <div class="dcq" style="--cc:${cat.col}"><small>${icon(cat,16)} ${cat.short||cat.n}</small><h2>${p.q}</h2><div class="dct"><i id="dcbar"></i></div><span class="dcn" id="dcn">${ROUND}</span></div>
     <form class="dcf" id="dcf" autocomplete="off"><input id="dci" type="text" inputmode="text" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Your rarest answer…" maxlength="60"><button class="btn" id="dcgo">Go</button></form>
     <div class="dcmp"><div class="dcm" id="dcm">One answer. The rarer it is, the more it’s worth.</div><button class="dcpass" id="dcpass" type="button">Pass</button></div><div id="dcr"></div></div>`;
    const inp=$('#dci'),bar=$('#dcbar'),num=$('#dcn'),msg=$('#dcm'),q=$('.dcq');anim(q,[{transform:'translateY(14px) scale(.97)',opacity:0,filter:'blur(6px)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:SPR.pop.d,easing:SPR.pop.e});
    setTimeout(()=>inp.focus(),60);
    // keep the keyboard up: pressing Go must not move focus off the text box
    $('#dcgo').addEventListener('mousedown',e=>e.preventDefault());
    const tick=()=>{if(over)return;left=Math.max(0,ROUND-(performance.now()-t0)/1000);bar.style.transform=`scaleX(${left/ROUND})`;const s=Math.ceil(left);if(num.textContent!=String(s)){num.textContent=s;if(s<=5&&s>0){buzz('tap');num.classList.add('hot')}}
      if(left<=0)return end(null);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
    $('#dcf').onsubmit=e=>{e.preventDefault();if(over)return;const v=inp.value.trim();if(!v)return;const m=dcMatch(p,v);
      if(!m){shakeEl($('#dcf'),8);buzz('bad');const fits=!p.w||p.w(v.toLowerCase().replace(/[^a-z]/g,''));msg.innerHTML=`<b>“${esc(v)}”</b> ${!fits?'doesn’t fit this one':p.w?'isn’t in our dictionary':'isn’t on our list'}. Try another!`;
        if(fits&&dcPlain(v).length>2&&!misses.some(x=>dcPlain(x)===dcPlain(v)))misses.push(v);inp.select();return}
      end(m,v)};
    // Pass: give up on this prompt now, for no points, and see the answers
    $('#dcpass').onclick=()=>{if(!over)end(null,'',true)};
    function end(m,typed,passed){over=true;stop();$('#dcpass').hidden=true;const fromRect=inp.getBoundingClientRect();if(!(m&&!RM))inp.blur();inp.disabled=true;$('#dcgo').disabled=true;
      const tier=m?DC_TIERS[m.tier]:null,bonus=m?Math.round(tier.p*.5*left/ROUND):0,pts=m?tier.p+bonus:0;run.score+=pts;run.rows.push(m?{q:p.q,a:m.show,tier:m.tier,pts}:{q:p.q,miss:1,pass:passed?1:0});
      // log what we turned down, except slips of the answer that then went in
      const ok=typed?dcPlain(typed):'',kept=misses.filter(x=>{const y=dcPlain(x);return !(ok&&(ok.startsWith(y)||dcLev(y,ok,2)<=(y.length>4?2:1)))});kept.forEach(x=>dcLog.add(cat.id,p.q,x));run.miss+=kept.length;
      const deep=[...dcShow(p,3,p.w?0:2,m&&m.show),...dcShow(p,2,2,m&&m.show)].slice(0,3),top=p.w?dcShow(p,0,2):p._e.filter(e=>e.tier===0).slice(0,2).map(e=>e.show);
      msg.innerHTML='';
      // the reveal: the whole screen falls with your answer (see dcDrop); the page underneath keeps a compact summary
      const ptsTxt=m?`+${tier.p}${bonus?` · +${bonus} speed`:''}`:'0 pts';
      $('#dcr').innerHTML=`<div class="dcv${m?'':' miss'}" style="--tc:${tier?tier.c:'#8d8a84'}"><span class="dcb">${m?tier.n:passed?'Passed':'Time’s up'}</span><b>${m?esc(cap(m.show)):'No answer'}</b><em>${ptsTxt}</em></div>
        <div class="dcx"><div><small>Most people say</small><span>${top.map(cap).join(', ')}</span></div>${deep.length?`<div><small>Deeper cuts</small><span>${deep.map(cap).join(', ')}</span></div>`:''}</div>
        ${kept.length?`<div class="dctry"><small>You also tried</small>${kept.slice(0,4).map((x,i)=>`<div><span>${esc(x)}</span><button data-i="${i}">Should count</button></div>`).join('')}</div>`:''}
        <button class="btn" id="dcnx">${run.i+1<run.qs.length?'Next prompt':'See results'}</button>`;
      const showCard=()=>{const nx=run&&run.qs[run.i+1];if(nx)setTimeout(()=>dcPrep(nx[1]),450);const rr2=$('#dcr');if(rr2)rr2.style.visibility='';const v=$('.dcv');if(!v)return;anim(v,[{transform:'scale(.6)',opacity:0,filter:'blur(6px)'},{transform:'scale(1.06)',opacity:1,filter:'blur(0)',offset:.6},{transform:'scale(1)'}],{duration:SPR.pop.d+80,easing:'ease-out'});
        anim($('.dcx'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:320,delay:160,fill:'backwards',easing:'ease-out'});try{v.scrollIntoView({block:'center'})}catch(e){}};
      if(m&&!RM){$('#dcr').style.visibility='hidden';dcDrop({tier:m.tier,text:cap(m.show),col:tier.c,name:tier.n,pts:ptsTxt,done:showCard,from:{rect:fromRect,typed:typed||m.show,el:inp}});setTimeout(()=>inp.blur(),620)}
      else{showCard();buzz(m?(m.tier===3?'win':'ok'):passed?'tap':'bad');if(m&&m.tier===3)confetti(70)}
      swap($('.dcs'),run.score+' pts');
      // your call: it counts from now on for this prompt, and rescues a round with no answer
      let won=!!m;app.querySelectorAll('.dctry button').forEach(b=>b.onclick=()=>{const a=kept[+b.dataset.i];dcLog.accept(cat,p,a);b.disabled=true;b.textContent='Added';buzz('ok');if(won)return;won=true;
        const T=DC_TIERS[2];run.score+=T.p;run.rows[run.rows.length-1]={q:p.q,a,tier:2,pts:T.p};swap($('.dcs'),run.score+' pts');const v=$('.dcv');v.classList.remove('miss');v.style.setProperty('--tc',T.c);v.innerHTML=`<span class="dcb">${T.n}</span><b>${esc(cap(a))}</b><em>+${T.p}</em>`;anim(v,[{transform:'scale(.94)'},{transform:'scale(1.04)',offset:.5},{transform:'scale(1)'}],{duration:SPR.pop.d,easing:'ease-out'})});
      $('#dcnx').onclick=()=>{run.i++;run.i<run.qs.length?round():finish()}}}
  function finish(){stop();const r={date:dcToday(),score:run.score,rows:run.rows,sq:run.rows.map(x=>x.miss?'⬜':DC_TIERS[x.tier].sq),cat:run.cat?run.cat.id:null,daily:run.daily,ms:run.miss};
    if(run.daily)LS.set('dc_daily',r);else{const k='dc_best_'+run.cat.id;if(r.score>LS.get(k,0)){LS.set(k,r.score);r.nb=1}}results(r,false)}
  function results(r,again){stop();setTop('Deep Cuts',null);const cat=r.cat&&DC_CATS.find(c=>c.id===r.cat);
    app.innerHTML=`<div class="dc"><div class="dcz"><small>${r.daily?'Daily · '+new Date(r.date+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric'}):(cat.short||cat.n)}</small><b id="dctot">0</b><span>points${r.nb?' · new best!':''}</span><div class="dcsq">${r.sq.join('')}</div></div>
     <div class="dcrows">${r.rows.map(x=>`<div class="dcrow"><span>${esc(x.q||'')}</span><b style="color:${x.miss?'var(--ink2)':DC_TIERS[x.tier].c}">${x.miss?(x.pass?'Passed':'—'):esc(cap(x.a))+' · '+x.pts}</b></div>`).join('')}</div>
     <button class="btn" id="dcsh">Share</button>${r.daily?'':`<button class="btn" id="dcag">Play again</button>`}<button class="btn alt" id="dcbk">All categories</button>${r.ms?missBtn():''}
     <p class="hint">${DC_TIERS.map(t=>t.sq+' '+t.n).join('  ')}  ⬜ Miss</p></div>`;
    const tot=$('#dctot'),T=r.score,t0=performance.now();(function up(){const k=Math.min(1,(performance.now()-t0)/700);tot.textContent=Math.round(T*(1-Math.pow(1-k,3)));if(k<1)raf=requestAnimationFrame(up)})();
    app.querySelectorAll('.dcrow').forEach((e,i)=>anim(e,[{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],{duration:300,delay:120+i*70,fill:'backwards',easing:'ease-out'}));
    if(!again&&r.score>=300)confetti(60);
    $('#dcsh').onclick=async()=>{const txt=`Deep Cuts ${r.daily?r.date:'· '+(cat.short||cat.n)} — ${r.score} pts\n${r.sq.join('')}`;try{if(navigator.share){await navigator.share({text:txt});return}await navigator.clipboard.writeText(txt);toast('Copied to clipboard')}catch(e){toast('Couldn’t share here')}};
    const ag=$('#dcag');if(ag)ag.onclick=()=>start(cat,false);$('#dcbk').onclick=menu;wireMiss()}
  const cap=s=>s.replace(/(^|[\s\-(\/])([a-z])/g,(m,p,c)=>p+c.toUpperCase()).replace(/\b(Mc|O[’'](?!clock|ah|hu))([a-z])(?=[a-z])/g,(m,p,c)=>p+c.toUpperCase()).replace(/\bAnd\b/g,'and').replace(/\bOf\b/g,'of').replace(/ The\b/g,' the');
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  menu()}
