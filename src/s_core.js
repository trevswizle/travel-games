
/* ==================================================================================
   CITY LIFE: THE RULES (no drawing in here, so whole lives can be played by a test)
   S is one life. S.ppl is everybody in it, S.q is the pop-ups waiting to be answered, S.log is the life story.

   lfE('id', { a:FROM, b:TO, at:'school', p:'friend', if:'job', ti:"Title", x:"What happens, with {X} in it.",
     ch:[ ["An answer", {r:"What comes of it", joy:5, bond:8}],
          ["A gamble",  {o:.5, by:'iq', w:{r:"It works"}, l:{r:"It doesn't"}}] ] })

   What an answer can change:  joy hp iq lk (looks) · cash · k (karma) · fame · rep · heat (trouble) · bond (the person in the pop-up) · fam (all family)
                               perf (work) · gr (grades) · pop (popularity) · set/un (remember a thing) · later:['id',2,5] · go:(S,c)=>{anything}
   In the text:                {X} the person · {he} {him} {his} {He} {His} · {rel} your mother/your boss... · {me} {last} {city} {co} {job} and anything in c.v
   ================================================================================== */
const LFE=new Map(),lfE=(id,d)=>{d.id=id;LFE.set(id,d)},lfR=(a,b)=>a+rand(b-a+1),lfO=p=>Math.random()<p,lfC=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),lfU=s=>s?s[0].toUpperCase()+s.slice(1):s,lfA=s=>/^[aeiou]/i.test(s)?'an '+s:'a '+s;
const lfM=n=>{const a=Math.abs(n),s=n<0?'−$':'$';return s+(a>=1e9?(a/1e9).toFixed(1).replace(/\.0$/,'')+'B':a>=1e6?(a/1e6).toFixed(a>=1e8?0:1).replace(/\.0$/,'')+'M':Math.round(a).toLocaleString('en-US'))};
const lfId=()=>Math.random().toString(36).slice(2,9);
const LF_TEMP=['mate','teacher','work','boss'],LF_KIN=['mother','father','brother','sister','grandma','grandpa','son','daughter','grandkid','step'];
const LF={
 /* ---------- people ---------- */
 /* everybody's a boy or a girl. Tidies up anyone saved before that was so */
 norm(S){const fix=p=>{if(p.g!=='m'&&p.g!=='f')p.g=p.look&&p.look.fig===1?'f':'m'};fix(S);S.ppl.forEach(p=>{if(p.g!=='m'&&p.g!=='f'&&['love','ex'].includes(p.r)&&!p.was)p.g=S.g==='f'?'m':'f';fix(p)});delete S.like;LF.kin(S);return S},
 /* your family looks like you: the same skin, whoever you made */
 kin(S){if(S.look)S.ppl.forEach(p=>{if(p.look&&(LF_KIN.includes(p.r)||LF_KIN.includes(p.was)))p.look.skin=S.look.skin});return S},
 name(k,g){const N=LF_NAMES[k]||LF_NAMES.en;return clP(N[g==='m'?0:g==='f'?1:rand(2)])},
 last:k=>clP((LF_NAMES[k]||LF_NAMES.en)[2]),
 look(g,k,mum,dad,a=30){const L=clRandLook(),T=LF_TONE[k]||LF_TONE.en,men=[0,0,1,4,5,8,10,11,13,16,18,18,20,22],wom=[2,3,6,7,7,11,12,14,15,17,19,21,23,24,1,4,2];
  L.skin=clP(T[0]);L.hc=clP(T[1]);if(mum||dad){const m=mum||dad,d=dad||mum;L.skin=lfO(.5)?m.skin:d.skin;L.hc=lfO(.5)?m.hc:d.hc;if(L.hc>5)L.hc=clP(T[1]);L.ec=lfO(.5)?m.ec:d.ec;L.no=lfO(.5)?m.no:d.no;L.fs=lfO(.4)?m.fs:lfO(.6)?d.fs:L.fs;L.fr=m.fr&&d.fr||lfO(.15)?1:0}
  L.hair=clP(g==='m'?men:wom);L.fig=g==='f'?1:0;L.fh=g==='m'&&lfO(.42)?1+rand(6):0;L.lp=g==='f'?clP([1,1,2,3,4,0]):0;L.er=g==='f'?rand(3):0;if(g==='m'){L.eye=clP([0,1,2,4,6]);if(['dress'].includes(L.top))L.top='shirt';if(['skirt','long'].includes(L.bot))L.bot='jeans'}
  if(L.hat&&lfO(.55))L.hat='';if((L.hat==='hijab'||L.hat==='bow'||L.hat==='flower')&&g==='m')L.hat='';if(g==='m'&&L.eye===3)L.eye=1;if(L.hc>5&&!lfO(.05))L.hc=clP(T[1]);if(k==='ar'&&g==='f'&&lfO(.2))L.hat='hijab';return L},
 person(S,r,o={}){const g=o.g||(['mother','sister','daughter','grandma'].includes(r)?'f':['father','brother','son','grandpa'].includes(r)?'m':r==='love'||r==='ex'?S.g==='f'?'m':'f':clP(['m','f'])),k=o.k||LF_PLACES[S.ct].k;const p={id:lfId(),r,g,n:o.n||LF.name(k,g),l:o.l??LF.last(k),a:o.a??30,b:o.b??50,iq:lfR(12,96),lk:lfR(12,96),cz:lfR(3,96),ge:lfR(5,96),m:lfR(5,80),...o,k};
  if(!p.look)p.look=LF.look(g,k,o.mum,o.dad,p.a);if(S.look&&LF_KIN.includes(r))p.look.skin=S.look.skin;delete p.mum;delete p.dad;for(let i=0;i<14&&!o.n&&S.ppl.some(q=>q.n===p.n);i++)p.n=LF.name(k,g);if(p.a>=22&&!p.j&&r!=='pet')p.j=LF.anyJob(p.a);return p},
 anyJob(a){const id=clP(Object.keys(LF_JOBS).filter(k=>{const q=LF_JOBS[k][4];return a>27||!(q.edu&&q.edu!=='hs'||q.lic==='plane'||q.iq)})),L=LF_JOBS[id][5];return L[Math.min(L.length-1,rand(a>45?L.length:a>30?3:2))][0].toLowerCase()},
 add:(S,p)=>(S.ppl.push(p),p),by:(S,id)=>S.ppl.find(p=>p.id===id),
 of:(S,...r)=>S.ppl.filter(p=>!p.d&&r.includes(p.r)),
 cast:{parent:S=>LF.of(S,'mother','father','grandma','grandpa','step').filter(p=>!p.old),sib:S=>LF.of(S,'brother','sister'),friend:S=>LF.of(S,'friend'),enemy:S=>LF.of(S,'enemy'),love:S=>LF.of(S,'love'),spouse:S=>LF.of(S,'love').filter(p=>p.w===2),dating:S=>LF.of(S,'love').filter(p=>p.w!==2),kid:S=>LF.of(S,'son','daughter'),kidy:S=>LF.of(S,'son','daughter').filter(p=>p.a>2&&p.a<18),teen:S=>LF.of(S,'son','daughter').filter(p=>p.a>12&&p.a<18),kidg:S=>LF.of(S,'son','daughter').filter(p=>p.a>17),grand:S=>LF.of(S,'grandkid'),mate:S=>LF.of(S,'mate'),teacher:S=>LF.of(S,'teacher'),work:S=>LF.of(S,'work'),boss:S=>LF.of(S,'boss'),pet:S=>LF.of(S,'pet'),ex:S=>LF.of(S,'ex'),kin:S=>LF.of(S,...LF_KIN)},
 rel(p){const t=(m,f)=>p.g==='f'?f:m;return p.was?'Estranged '+p.was:p.r==='love'?p.w===2?t('Husband','Wife'):p.w===1?t('Fiancé','Fiancée'):t('Boyfriend','Girlfriend'):p.r==='grandkid'?t('Grandson','Granddaughter'):p.r==='step'?t('Stepfather','Stepmother'):p.r==='mate'?'Classmate':p.r==='work'?'Coworker':p.r==='boss'?'Boss':p.r==='pet'?lfU(p.sp):p.r==='friend'?p.b>86?'Best friend':'Friend':lfU(p.r)},
 full:p=>p.r==='pet'?p.n:p.n+(p.l?' '+p.l:''),
 who:(S,c)=>c&&(c.np||c.p&&LF.by(S,c.p))||null,
 bond(S,p,v){if(!p||!v)return 0;const o=p.b;p.b=lfC(p.b+(v>0?v*(1-p.b/160):v));return Math.round(p.b-o)},

 /* ---------- being born ---------- */
 born(o={}){const ct=o.ct??lfR(0,LF_PLACES.length-1),C=LF_PLACES[ct],k=C.k,g=['m','f'].includes(o.g)?o.g:clP(['m','f']),last=o.last||LF.last(k),S={v:3,id:Date.now()+rand(999),ct,city:o.city||clP(C.c),g,last,age:0,gen:o.gen||1,
   st:{joy:lfR(62,96),hp:lfR(68,99),iq:lfR(8,96),lk:lfR(8,96),...(o.st||{})},k:lfR(35,75),luck:lfR(30,70),rep:20,fame:0,heat:0,cash:0,quirk:CL_QK[o.quirk]?o.quirk:clP(Object.keys(CL_QK)),home:'parents',ppl:[],job:null,part:null,sch:null,edu:[],own:[],inv:{safe:0,mix:0,wild:0},loan:0,ill:[],hab:{},rec:[],jail:null,lic:{},soc:null,f:{},used:{},at:{},did:{},later:[],q:[],log:[],cnt:{},best:{},snap:{},stamp:[],peak:0};
  const cls=o.cls??(x=>x<.28?0:x<.86?1:2)(Math.random());S.cls=cls;const am=lfR(18,41),ad=am+lfR(-3,9),x=Math.random(),mum=x<.93?LF.person(S,'mother',{l:last,a:am,b:lfR(60,98),m:[lfR(3,22),lfR(25,62),lfR(72,99)][cls]}):null;if(mum)S.ppl.push(mum);
  const dad=x<.8||x>=.93?LF.person(S,'father',{l:last,a:Math.max(18,ad),b:lfR(48,97),m:[lfR(3,22),lfR(25,62),lfR(72,99)][cls]}):null;if(dad)S.ppl.push(dad);
  const ns=am<23?0:clP([0,0,1,1,2,3]);for(let i=0;i<ns;i++){const a=lfR(1,Math.min(14,am-18));if(a>0)S.ppl.push(LF.person(S,clP(['brother','sister']),{l:last,a,b:lfR(30,85),mum:mum&&mum.look,dad:dad&&dad.look}))}
  S.look=o.look||LF.look(g,k,mum&&mum.look,dad&&dad.look);S.look.hat=o.look?S.look.hat:'';if(S.look.fh&&!o.look)S.look.fh=0;S.n=o.n||(n=>{while(S.ppl.some(p=>p.n===n()));return S._n})(()=>S._n=LF.name(k,g));delete S._n;
  if(o.look){const P=[mum,dad].filter(Boolean),q=clP(P),same=p=>{if(S.look.hc<6&&p.look.hc<6)p.look.hc=S.look.hc;p.look.ec=S.look.ec};if(q)same(q);S.ppl.forEach(p=>{if(!P.includes(p)&&lfO(.6))same(p);for(let i=0;i<20&&p.n===S.n;i++)p.n=LF.name(k,p.g)})}LF.kin(S);
  LF.block(S);LF.say(S,`You're born in ${S.city}, ${C.n}. ${clP(["It's a Tuesday.","The nurse says you look like an old man.","You arrive nine days late and very loud.","There's a parade outside. It isn't for you, but still.","It happens in the back of a taxi. The driver cries the most.","The power goes out for exactly one minute.","You have a full head of hair and a look of deep suspicion.","It's raining. You sneeze twice."])}`,'born');
  if(mum)LF.say(S,`Your mother is ${LF.full(mum)}, ${mum.a}, ${lfA(mum.j||LF.anyJob(mum.a))}.`,'',mum.id);if(dad)LF.say(S,`Your father is ${LF.full(dad)}, ${dad.a}, ${lfA(dad.j||LF.anyJob(dad.a))}.`,'',dad.id);
  const sb=LF.cast.sib(S);if(sb.length)LF.say(S,sb.length===1?`You have ${lfA(sb[0].g==='m'?'older brother':'older sister')}, ${sb[0].n}. ${sb[0].g==='m'?'He':'She'} asks if you can be returned.`:`You have ${sb.length} older siblings: ${sb.map(p=>p.n).join(', ').replace(/, ([^,]*)$/,' and $1')}.`,'',sb[0].id);
  if(o.pet||lfO(.22)){const p=LF.pet(S);LF.say(S,`There's already a ${p.sp} named ${p.n}. ${p.n} outranks you.`,'',p.id)}return S},
 pet(S,sp){const T={dog:[9,14],cat:[11,17],rabbit:[6,9],hamster:[2,3],parrot:[25,45],goldfish:[2,6],horse:[18,28],snake:[12,22],pig:[12,17],goose:[14,22],tortoise:[80,120],monkey:[20,35],ferret:[6,9]},s=sp||clP(['dog','dog','cat','cat','rabbit','goldfish']),t=T[s]||[9,14];S.cnt.pets=(S.cnt.pets||0)+1;return LF.add(S,{id:lfId(),r:'pet',sp:s,n:clP(CL_NAMES.pet||['Biscuit','Waffles','Captain','Moth','Gravy','Judge','Pickles','Duchess','Beans','Commander']),g:clP(['m','f']),a:lfR(0,3),b:lfR(50,85),end:lfR(...t),cz:lfR(5,99),look:null})},

 /* ---------- the story ---------- */
 block(S){S.log.push({a:S.age,e:[]})},
 say(S,t,k='',p='',h=''){if(!t)return;const B=S.log[S.log.length-1];if(!/[.!?”)…]$/.test(t))t+='.';B.e.push({t,...(k?{k}:{}),...(p?{p}:{}),...(h?{h}:{})})},
 fill(S,t,c={}){const p=LF.who(S,c),he=p?p.g==='m'?['he','him','his']:p.g==='f'?['she','her','her']:['they','them','their']:['they','them','their'],J=S.job;
  return String(t).replace(/\{(\w+)\}/g,(m,k)=>{const v=c.v&&c.v[k]!==undefined?c.v[k]:({X:p&&p.n,XX:p&&LF.full(p),rel:p&&(p.r==='pet'?'your '+p.sp:'your '+LF.rel(p).toLowerCase()),Rel:p&&'Your '+LF.rel(p).toLowerCase(),he:he[0],him:he[1],his:he[2],He:lfU(he[0]),His:lfU(he[2]),me:S.n,last:S.last,city:S.city,country:LF_PLACES[S.ct].n,co:J&&J.co,job:J&&LF.title(S).toLowerCase(),Y:S.age})[k];return v===undefined||v===null||v===false?m:v})},
 title(S,up=0){const J=S.job;if(!J)return'';const L=(LF_JOBS[J.id]||LF_SPEC[J.id]);if(J.id==='own')return J.ti||'Owner';const T=L[LF_JOBS[J.id]?5:4];return T[Math.min(T.length-1,J.lv+up)][0]},
 ladder:id=>LF_JOBS[id]?LF_JOBS[id][5]:LF_SPEC[id][4],
 stage(S){const a=S.age;return S.gone?'':S.jail?`In prison, ${S.jail.left} to go`:S.job?LF.title(S):S.sch?S.sch.lv>3?S.sch.lv===5?LF_GRAD[S.sch.id][0]:'University student':LF_GRADE(a):a<6?LF_GRADE(a):S.f.retired?'Retired':S.part?S.part.n:a<18?LF_GRADE(a):S.home==='street'?'No address':'Unemployed'},
 worth:S=>Math.round(S.cash+S.inv.safe+S.inv.mix+S.inv.wild+S.own.reduce((n,o)=>n+o.v-(o.loan||0),0)-S.loan),

 /* ---------- numbers land here ---------- */
 fx(S,e,c={}){const d={},s=S.st;for(const k of['joy','hp','iq','lk'])if(e[k]){const v=e[k]>0?e[k]*Math.min(1,(108-s[k])/(k==='iq'?70:58)):e[k],n=lfC(s[k]+v);d[k]=Math.round(n)-Math.round(s[k]);s[k]=n}
  if(e.cash){const v=Math.round(e.cash);S.cash+=v;d.cash=v}if(e.pct){const v=Math.round(Math.max(e.pct>0?300:0,S.cash)*e.pct);S.cash+=v;d.cash=(d.cash||0)+v}
  if(e.k)S.k=lfC(S.k+e.k);if(e.fame){const n=lfC(S.fame+e.fame);d.fame=Math.round(n)-Math.round(S.fame);S.fame=n}if(e.rep)S.rep=lfC(S.rep+e.rep*.7);if(e.heat)S.heat=lfC(S.heat+e.heat);
  const p=LF.who(S,c);if(e.bond&&p){d.bond=LF.bond(S,p,e.bond);d.bn=p.n}if(e.fam){LF.of(S,...LF_KIN).forEach(q=>LF.bond(S,q,e.fam*(q===p?1:.6)));d.fam=e.fam}
  if(e.perf&&S.job){const n=lfC(S.job.perf+e.perf);d.perf=Math.round(n-S.job.perf);S.job.perf=n}if(e.gr&&S.sch){const n=lfC(S.sch.gr+e.gr);d.gr=Math.round(n-S.sch.gr);S.sch.gr=n}if(e.pop&&S.sch){const n=lfC(S.sch.pop+e.pop);d.pop=Math.round(n-S.sch.pop);S.sch.pop=n}
  [].concat(e.set||[]).forEach(f=>S.f[f]=1);[].concat(e.un||[]).forEach(f=>delete S.f[f]);if(e.c)for(const k in e.c)S.cnt[k]=(S.cnt[k]||0)+e.c[k];
  if(e.later)S.later.push({id:e.later[0],at:S.age+lfR(e.later[1],e.later[2]),c:{p:c.p,n:c.n}});S.peak=Math.max(S.peak,LF.worth(S));return d},
 odds(S,o,c={}){let x=o.o;const s=S.st,p=LF.who(S,c),by=o.by;if(by)x+=((by==='bond'?p?p.b:50:by==='perf'?S.job?S.job.perf:50:by==='gr'?S.sch?S.sch.gr:50:by==='fame'?S.fame:by==='rep'?S.rep:by==='k'?S.k:s[by]??50)-50)/180;x+=(S.luck-50)/900;return lfC(x,.03,.97)},

 /* ---------- pop-ups ---------- */
 push(S,id,c={},front=true){const E=LFE.get(id);if(!E)return;if(E.mk)c=E.mk(S,c)||c;S.q[front?'unshift':'push']({id,c})},
 /* show a result straight away, with whatever it changes */
 res(S,o,c={}){const e=o.o!==undefined?lfO(LF.odds(S,o,c))?{...o.w,_w:1}:{...o.l,_w:0}:{...o};const f=typeof e.go==='function'?e.go:null,d=LF.fx(S,e,c);if(f)f(S,c);const r=LF.fill(S,Array.isArray(e.r)?clP(e.r):e.r||'',c);
  if(r){S.q.unshift({id:'_r',c:{ti:o.ti||e.ti||'',ic:o.ic||e.ic||'star',r,d,p:c.p,np:c.np,w:e._w}});LF.say(S,e.s===0?'':LF.fill(S,e.s||r,c),'',c.p,e.s?'':o.ti||e.ti||'')}if(e.next)LF.push(S,e.next[0],e.next[1]||{p:c.p},!1);return d},
 view(S,q=S.q[0]){if(!q)return null;S.cash=Math.round(S.cash)||0;const c=q.c||{};if(q.id==='_r')return{id:'_r',ti:c.ti,ic:c.ic,x:c.r,who:LF.who(S,c),d:c.d,w:c.w,ch:[["Okay"]],res:1};const E=LFE.get(q.id);if(!E||E.deck&&E.fn&&!E.fn(S))return null;const f=v=>typeof v==='function'?v(S,c):v,ch=(f(E.ch)||[["Okay",{}]]).filter(Boolean);
  return{id:q.id,at:f(E.at)||'home',ic:f(E.ic),ti:LF.fill(S,f(E.ti)||'',c),x:LF.fill(S,f(E.x),c),who:E.nop?null:LF.who(S,c),lab:E.lab,ch:ch.map(o=>[LF.fill(S,o[0],c),o[1],o[2]]),inp:f(E.inp),bars:f(E.bars),game:f(E.game),art:f(E.art),big:E.big,any:E.any}},
 /* answer the pop-up on top. Gives back what to show, or null if there's nothing to say */
 pick(S,i,txt){const q=S.q[0],V=LF.view(S,q);S.q.shift();if(!V||V.res)return null;let o=V.ch[i]&&V.ch[i][1];const c=q.c||{},who=LF.who(S,c),cf={...c,np:c.np||who};if(typeof o==='function')o=o(S,c,txt);if(!o)return null;let w;if(o.o!==undefined){w=lfO(LF.odds(S,o,c))?1:0;const pre=o;o=w?o.w:o.l;if(typeof o==='function')o=o(S,c,txt);if(pre.s&&!o.s)o={...o,s:pre.s}}if(!o)return null;
  const d=LF.fx(S,o,c);if(o.go)o.go(S,c,txt);const r=o.r?LF.fill(S,Array.isArray(o.r)?clP(o.r):o.r,cf):'';if(o.s!==0)LF.say(S,LF.fill(S,o.s||r,cf),'',c.p,o.s?'':V.ti);if(o.next)LF.push(S,o.next[0],{p:c.p,...(o.next[1]||{})});LF.tidy(S);
  return r?{r,d,w,ti:V.ch[i][0],who,at:V.at,ic:V.ic}:null},

 /* somebody who's left can't be in the next pop-up */
 tidy(S){S.q=S.q.filter(q=>q.id==='_r'||q.id==='_g'||!q.c||!q.c.p||q.c.np||LF.by(S,q.c.p)&&(q.id==='pdie'||q.id==='petdie'||!LF.by(S,q.c.p).d))},
 maybe:(S,act,x,p)=>{if(!lfO(x))return false;S._f=p;const r=LF.card(S,act);delete S._f;return r},

 /* ---------- what's true right now, for if:'...' ---------- */
 has(S,k){const no=k[0]==='!',[w,x]=(no?k.slice(1):k).split(':'),H=LF.is[w],v=H?H(S,x):LF.cast[w]?LF.cast[w](S).length>0:!!S.f[w];return no?!v:!!v},
 is:{job:(S,x)=>!!S.job&&(!x||S.job.id===x||x==='biz'&&S.job.id==='bank'),lv1:S=>S.job&&S.job.lv>0,lv2:S=>S.job&&S.job.lv>1,top:S=>S.job&&S.job.lv>=LF.ladder(S.job.id).length-1,sch:(S,x)=>S.sch&&(x?S.sch.lv===+x:S.age>17),kid5:S=>S.sch&&S.sch.lv<4,uni:S=>S.sch&&S.sch.lv>3,single:S=>!LF.of(S,'love').length,married:S=>LF.of(S,'love').some(p=>p.w===2),kids:S=>LF.of(S,'son','daughter').length,par:S=>LF.cast.parent(S).length,lostp:S=>!LF.cast.parent(S).length,
  met:S=>LF.of(S,'friend').length,riv:S=>LF.of(S,'enemy').length,biz:S=>S.job&&S.job.id==='own',rich:S=>LF.worth(S)>=1e6,owes:S=>S.cash<-500,debt:S=>S.cash+S.inv.safe<-9000&&!S.sch,jail:S=>S.jail,retired:S=>S.f.retired,grand:S=>LF.of(S,'grandkid').length,parents:S=>S.home==='parents',street:S=>S.home==='street',couch:S=>S.home==='couch',rents:S=>S.home!=='parents'&&S.home!=='street'&&S.home!=='couch',invested:S=>S.inv.mix+S.inv.wild+S.inv.safe>3000,expast:S=>S.cnt.ex>0,icon:S=>S.fame>80,mayored:S=>S.best.pol>=2,record:S=>S.rec.length,famous:S=>S.fame>=35,car:S=>S.own.some(o=>o.ty==='car'),house:S=>S.own.some(o=>o.ty==='home'),pet:S=>LF.of(S,'pet').length,dog:S=>LF.of(S,'pet').some(p=>p.sp==='dog'),cat:S=>LF.of(S,'pet').some(p=>p.sp==='cat'),online:S=>S.soc,sick:S=>S.ill.length,free:S=>!S.jail&&S.home!=='street',adult:S=>S.age>17},
 ok(S,e){if(S.age<(e.a||0)||S.age>(e.b||120)||e.only||!!e.jail!==!!S.jail||e.q&&e.q!==S.quirk)return false;if(S.used[e.id]&&!(e.again&&S.age-(S.at[e.id]||0)>=e.again))return false;if(e.if&&![].concat(e.if).every(k=>LF.has(S,k)))return false;if(e.fn&&!e.fn(S))return false;if(e.p&&!LF.cast[e.p](S).length)return false;if(e.names&&!LF.names(S,e))return false;
  for(const k in e.need||{})if((k==='rep'?S.rep:S.st[k])<e.need[k])return false;for(const k in e.max||{})if((k==='rep'?S.rep:S.st[k])>e.max[k])return false;return!(e.cost&&S.cash<e.cost)},
 fire(S,e,c={},front=false){S.used[e.id]=(S.used[e.id]||0)+1;S.at[e.id]=S.age;if(e.p&&!c.p)c.p=clP(LF.cast[e.p](S)).id;if(e.names)c={...c,...LF.names(S,e)};LF.push(S,e.id,c,front)},
 deck(S,n,past=[]){const P=[...LFE.values()].filter(e=>e.deck&&LF.ok(S,e));while(n-->0&&P.length){const W=P.map(e=>(e.w||1)*(e.if?1.5:1)*(e.p?1.3:1)*(e.new?2.1:1)*(past.includes(e.id)?.3:1)*(e.at&&e.at===S.lastAt?.5:1)*(e.b<=S.age?1.4:1));let x=Math.random()*W.reduce((a,b)=>a+b,0),i=0;while((x-=W[i])>0&&i<P.length-1)i++;const e=P.splice(i,1)[0];S.lastAt=e.at;LF.fire(S,e)}},

 /* ---------- another year ---------- */
 risk(S){const a=S.age,h=S.st.hp,b=a<1?.0008:a<40?.0009:a<60?.0018+(a-40)*.0004:a<70?.01+(a-60)*.0018:a<80?.028+(a-70)*.0052:a<90?.08+(a-80)*.0105:.185+(a-90)*.024;return Math.min(.75,b*(1.9-h/62)*(S.home==='street'?1.5:1))},
 canAge:S=>!S.q.length&&!S.gone,
 year(S,past){const s=S.st,R=Math.random;S.age++;S.did={};LF.block(S);const a=S.age;if([6,18,34,54,75].includes(a))S.snap[a]={...S.look};
  if(a===1)LF.say(S,'You learn to walk. You mostly use it to leave.');
  LF.folks(S);if(S.gone)return;LF.school(S);LF.work(S);LF.money(S);LF.body(S);if(S.jail)LF.cell(S);
  if(S.fame>0&&!(S.job&&LF_SPEC[S.job.id]&&S.job.lv>1))S.fame=lfC(S.fame-1.2);S.heat=Math.max(0,S.heat-4);if(S.sch&&S.sch.lv<4&&a>5&&!S.jail){const al=[2,8,30][S.cls];S.cash+=al}
  s.joy+=(54-s.joy)*.17+lfR(-3,3);if(a>38)s.lk-=R()*.8;if(a>62)s.iq-=R()*.7;s.hp+=a<35?R()*1.5-.4:-(a-34)*.021-R()*.7;for(const k in s)s[k]=lfC(s[k]);
  // things you set in motion come first
  const due=S.later.filter(l=>l.at<=a);S.later=S.later.filter(l=>l.at>a);for(const l of due){const e=LFE.get(l.id);if(!e||S.jail&&!e.jail&&!e.anyw)continue;if(l.c&&l.c.p&&!(LF.by(S,l.c.p)&&!LF.by(S,l.c.p).d))continue;if(e.names&&!LF.names(S,e))continue;if(e.p&&!(l.c&&l.c.p)&&!LF.cast[e.p](S).length)continue;LF.fire(S,e,{...(l.c||{})})}
  if(S.heat>52&&!S.jail&&a>13&&R()<(S.heat-44)/130){S.heat*=.55;LF.push(S,'caught',{v:{what:clP(S.cnt.crime?["everything you've been up to","that thing last spring","several of the things you did"]:["a pile of unpaid tickets","a very bad misunderstanding"])},yrs:lfR(1,4)},false)}
  const n=a<3?1:S.q.length>2?0:S.q.length?+(R()<.45):R()<.16?0:R()<.66?1:R()<.85?2:3;LF.deck(S,n,past);
  if(s.hp<=0||R()<LF.risk(S))LF.push(S,'die',{},false)},
 folks(S){const a=S.age,kin=[];for(const p of S.ppl.slice()){if(p.d)continue;p.a++;if(LF_TEMP.includes(p.r)){p.b=lfC(p.b+lfR(-6,4));continue}
   const dr=p.r==='love'?-2.4+(p.b>70?.8:0):p.r==='friend'?-3.4:p.r==='enemy'?2.5:p.r==='ex'?1:p.r==='pet'?-.6:LF_KIN.includes(p.r)?a<18?-.6:-1.6:0;p.b=lfC(p.b+dr*(S.jail?1.9:1)+lfR(-1,1));
   if(p.r==='pet'){if(p.a>=p.end){p.d=p.a;LF.push(S,'petdie',{p:p.id},false)}continue}
   const x=p.a,rk=x<45?.0009:x<60?.004:x<70?.013:x<80?.036:x<90?.095:.23;if(Math.random()<rk&&!(p.r==='enemy'||p.r==='ex')){p.d=x;kin.push(p);continue}if((p.r==='enemy'||p.r==='ex')&&Math.random()<rk*1.2){p.d=x;continue}
   if(p.r==='friend'&&p.b<9){p.r='gone';p.d=-1;LF.say(S,`You and ${p.n} lose touch. Nobody did anything. That's how it goes.`,'',p.id);continue}
   if(p.r==='son'||p.r==='daughter')LF.kid(S,p);else if((p.r==='brother'||p.r==='sister')&&x===18)LF.say(S,`${p.n} moves out. The bathroom is free by 8 a.m. now.`,'',p.id);if(p.a===22&&!p.j&&p.r!=='pet')p.j=LF.anyJob(22)}
  S.ppl=S.ppl.filter(p=>p.r!=='gone'&&!(p.d&&(p.r==='enemy'||p.r==='ex')));for(const p of kin.slice(0,2))LF.push(S,'pdie',{p:p.id},false);for(const p of kin.slice(2))LF.say(S,`${LF.full(p)} dies at ${p.a}.`,'dark',p.id);
  const L=LF.of(S,'love')[0];if(L&&L.b<16&&Math.random()<.45)LF.push(S,L.w===2?'l_divorce':'l_leaves',{p:L.id},false);else if(L&&!L.w&&S.age-(L.met||S.age)>=2&&L.b>66&&Math.random()<.3&&!S.jail)LF.push(S,'l_asks',{p:L.id},false);else if(L&&L.w===1&&Math.random()<.6&&!S.jail)LF.push(S,'l_wedding',{p:L.id},false);
  if(S.age>1&&S.age<14&&LF.of(S,'mother').some(m=>m.a<44)&&LF.cast.sib(S).length<4&&Math.random()<.07)LF.push(S,'sibborn',{},false)},
 kid(S,p){const a=p.a;if(a===1)LF.say(S,`${p.n} says a first word. It's “${clP(['no','duck','more','mine','taxi'])}.”`,'',p.id);else if(a===5)LF.say(S,`${p.n} starts school and doesn't look back once.`,'',p.id);else if(a===18){LF.say(S,`${p.n} turns 18. You blink, and there's a moving truck.`,'',p.id)}else if(a===23){p.j=LF.anyJob(23);LF.say(S,`${p.n} gets a job as ${lfA(p.j)}.`,'',p.id)}
  if(a>24&&a<43&&Math.random()<.075&&LF.of(S,'grandkid').filter(q=>q.of===p.id).length<3){const g=LF.person(S,'grandkid',{l:p.l,a:0,b:lfR(55,90),of:p.id,mum:p.look,k:p.k});S.ppl.push(g);S.cnt.grand=(S.cnt.grand||0)+1;LF.push(S,'grandborn',{p:g.id,v:{kid:p.n}},false)}},

 /* ---------- school ---------- */
 enroll(S,lv,o={}){S.ppl=S.ppl.filter(p=>!['mate','teacher'].includes(p.r));const nm=lv<4?LF_STAGE(S.age):lv===4?'University of '+S.city:LF_GRAD[o.id][0];S.sch={lv,nm,gr:lfC(28+S.st.iq*.55+lfR(-8,8)),pop:S.sch?S.sch.pop*.6+15:lfC(20+S.st.lk*.4+lfR(-10,10)),clubs:[],...o};
  const n=lv<4?6:5,k=LF_PLACES[S.ct].k;for(let i=0;i<n;i++)S.ppl.push(LF.person(S,'mate',{a:Math.max(5,S.age+(lv>3?lfR(0,2):0)),b:lfR(20,60),k}));S.ppl.push(LF.person(S,'teacher',{a:lfR(27,63),b:lfR(30,60),j:lv>3?'professor':'teacher',k}));if(lv<4)S.ppl.push(LF.person(S,'teacher',{a:lfR(40,64),b:lfR(25,50),j:'principal',k}))},
 school(S){const a=S.age,C=S.sch;if(S.jail)return;if(a===5){LF.enroll(S,1);LF.say(S,`You start at ${S.city} Elementary. You cry at the door. So does somebody taller.`,'school')}else if(C&&C.lv<4){C.gr=lfC(C.gr+(26+S.st.iq*.62-C.gr)*.25+lfR(-4,4));C.pop=lfC(C.pop+(22+S.st.lk*.45-C.pop)*.1+lfR(-4,4));S.st.iq=lfC(S.st.iq+C.gr/90);if(a===11){LF.enroll(S,2);LF.say(S,`Middle school. Everybody got tall except the people who didn't.`,'school')}else if(a===14){LF.enroll(S,3);LF.say(S,`You start high school. You can't find a single room.`,'school')}else if(a===18)LF.push(S,'gradhs',{},false)}
  else if(C){C.gr=lfC(C.gr+(24+S.st.iq*.6-C.gr)*.25+lfR(-5,5));S.st.iq=lfC(S.st.iq+1.2);C.left--;if(C.pay==='loan')S.loan+=C.cost*1000;else if(C.pay==='cash')S.cash-=C.cost*1000;if(C.gr<17&&C.left>0)LF.push(S,'flunk',{},false);else if(C.left<=0)LF.push(S,'graduni',{},false)}},
 done(S,id){const C=S.sch;S.edu.push({id,maj:C&&C.maj||'',a:S.age});S.sch=null;S.ppl=S.ppl.filter(p=>!['mate','teacher'].includes(p.r))},
 edu(S,k){return k==='hs'?S.edu.some(e=>['hs','ged'].includes(e.id)):k==='uni'?S.edu.some(e=>e.id==='uni'):S.edu.some(e=>e.id===k)},

 /* ---------- work ---------- */
 can(S,id,lv=0){const J=LF_JOBS[id];if(!J)return'';const q=J[4],m=[];if(q.edu&&!LF.edu(S,q.edu))return{hs:'You need to finish high school',uni:'You need a university degree',grad:'You need graduate school',med:'You need medical school',law:'You need law school',dent:'You need dental school',vet:'You need vet school',pharm:'You need pharmacy school'}[q.edu];
  if(q.maj&&!S.edu.some(e=>q.maj.split(' ').includes(e.maj)))return'You studied the wrong thing: they want '+q.maj.split(' ').map(x=>LF_MAJOR.find(M=>M[0]===x)[1].toLowerCase()).join(', ').replace(/, ([^,]*)$/,' or $1');if(q.lic&&!S.lic[q.lic])return q.lic==='car'?"You need a driver's license":"You need a pilot's license";if(q.clean&&S.rec.length)return"They don't hire people with a record";if(q.hp&&S.st.hp<q.hp)return'You need to be in better shape';if(q.iq&&S.st.iq<q.iq)return"It'd take more brains";if(q.by&&S.age>q.by)return"You're past the age limit";return''},
 jobs(S){if(!S.did.jobs){const ids=shuffle(Object.keys(LF_JOBS)),yes=ids.filter(i=>!LF.can(S,i)),no=ids.filter(i=>LF.can(S,i)),L=yes.slice(0,10).concat(no.slice(0,Math.max(4,13-Math.min(10,yes.length))));S.did.jobs=L.map(id=>{const T=LF_JOBS[id][5],y=(S.exp||{})[id]||0,lv=Math.min(T.length-2,Math.floor(y/6),2),f=.86+Math.random()*.34;return{id,lv:Math.max(0,lv),co:LF_COS[id]?clP(LF_COS[id]):S.city+' '+LF_JOBS[id][0],pay:Math.round(T[Math.max(0,lv)][1]*f)*1000}})}return S.did.jobs},
 hire(S,j,o={}){LF.leave(S);S.job={id:j.id,lv:j.lv||0,co:j.co||'',pay:j.pay,yrs:0,at:0,perf:lfR(46,62),hrs:40,...o};S.f.retired=0;S.part=S.part&&S.part.h<12?S.part:null;const lone=['write','web'].includes(j.id),k=LF_PLACES[S.ct].k;if(!lone){if(j.id!=='own')S.ppl.push(LF.person(S,'boss',{a:lfR(34,64),b:lfR(35,60),j:'boss',k}));for(let i=0;i<4;i++)S.ppl.push(LF.person(S,'work',{a:lfR(20,60),b:lfR(25,60),k,j:j.id==='own'?'employee':LF.ladder(j.id)[Math.min(LF.ladder(j.id).length-1,rand(3))][0].toLowerCase()}))}S.best[j.id]=Math.max(S.best[j.id]??-1,S.job.lv);delete S.f.nouni;return S.job},
 leave(S){S.job=null;S.ppl=S.ppl.filter(p=>!['boss','work'].includes(p.r));},
 uni(S){const J=S.job&&(LF_JOBS[S.job.id]||LF_SPEC[S.job.id]);return J&&J[2]||''},
 promote(S,f=1){const J=S.job,T=LF.ladder(J.id);if(J.lv>=T.length-1)return false;J.lv++;J.at=0;J.pay=Math.max(Math.round(J.pay*1.15),Math.round(T[J.lv][1]*(.88+Math.random()*.3)*f)*1000);J.perf=lfC(J.perf-14);S.best[J.id]=Math.max(S.best[J.id]??-1,J.lv);return true},
 work(S){const J=S.job;if(S.part){S.part.y++;S.cash+=Math.round(S.part.p*S.part.h*50*.88);if(S.age>22&&S.part.n==='Paper route')S.part=null}if(!J||S.jail)return;J.yrs++;J.at++;S.exp=S.exp||{};S.exp[J.id]=(S.exp[J.id]||0)+1;S.cnt.work=(S.cnt.work||0)+1;const D=LF_JOBS[J.id],st=D?D[3]:LF_SPEC[J.id][3],hrs=J.hrs||40,sp=!D;
  J.perf=lfC(J.perf+(44+(S.st[st]-50)*.36+(hrs-40)*.7-J.perf)*.22+lfR(-6,6));const str=(D?D[6]:6)+(hrs-40)/6;J.str=lfC(str*10);S.st.joy-=Math.max(0,str-5)*.75;S.st.hp-=Math.max(0,str-6)*.3;
  if(J.id==='own'){LF.shop(S);return}if(sp&&J.id!=='crew'&&J.id!=='pol')S.fame=lfC(S.fame+[.3,2,7,11,13][J.lv]*(S.fame>60?.5:1)),J.lv>1&&S.fame<28&&(S.fame=28);if(J.id==='pol')S.fame=lfC(S.fame+[.5,1.5,5,7,14][J.lv]);if(J.id==='crew')S.heat=lfC(S.heat+[3,6,8,9][J.lv]);if(J.id==='sport'&&S.age>34&&lfO(.3))LF.push(S,'sportend',{},false);
  if(J.perf<17&&J.yrs>1&&lfO(.6)&&!sp)LF.push(S,'fired',{},false);else if(!sp&&J.at>=2&&J.perf>66&&!LF.is.top(S)&&lfO(.2+J.at*.05)){const o=LF.title(S);LF.promote(S);LF.say(S,`You're promoted from ${o.toLowerCase()} to ${LF.title(S).toLowerCase()}. ${lfM(J.pay)} a year now.`,'good');S.st.joy=lfC(S.st.joy+7)}else if(lfO(.55))J.pay=Math.round(J.pay*(1.01+J.perf/2600))},
 shop(S){const J=S.job,B=J.b,q=B.q,m=S.st.iq/100;B.v=Math.max(2000,B.v*(.88+Math.random()*.3+m*.09+q*.0006));J.pay=Math.round(B.v*(Math.random()*.34-.08+q*.0012+m*.05));B.y=(B.y||0)+1;S.fame=lfC(S.fame+(B.v>2e6?2:0));if(J.pay<0&&lfO(.25))LF.push(S,'bizbad',{},false);else if(J.pay>4e4&&lfO(.25))LF.push(S,'bizgood',{},false)},
 tax:n=>n<=0?0:n*(n<3e4?.12:n<9e4?.2:n<3e5?.28:.36),
 cost(S){const a=S.age,L=[];if(a<18||S.jail)return L;if(S.home==='rent')L.push(['Rent',S.rent||11000]);const inc=S.job?S.job.pay:0;S.own.forEach(o=>{if(o.loan>0)L.push([(o.ty==='home'?'Mortgage: ':'Car loan: ')+o.n.toLowerCase(),Math.min(o.loan,Math.round(o.pm))]);const u=o.ty==='home'?o.v*.011:o.ty==='car'?700+o.v*.02:o.ty==='boat'||o.ty==='plane'?o.v*.06:0;if(u>40)L.push([(o.ty==='home'?'Upkeep: ':'Running: ')+o.n.toLowerCase(),Math.round(u)])});
  if(S.home!=='parents'&&S.home!=='street')L.push(['Food and everything else',Math.round(5200+Math.max(0,inc-22000)*.26)]);else if(S.home==='parents'&&a>18)L.push(['Living at home',1800]);const k=LF.of(S,'son','daughter').filter(p=>p.a<18).length;if(k)L.push(['Kids',Math.round(k*(4200+Math.min(2e5,inc)*.03))]);const pt=LF.of(S,'pet').length;if(pt)L.push(['Pets',pt*420]);if(S.f.alimony>0)L.push(['Alimony',S.f.alimony]);if(S.loan>0&&!S.sch)L.push(['Student loan',Math.min(S.loan,Math.max(1800,Math.round(S.loan*.08)))]);return L},
 income(S){const L=[],J=S.job;if(S.jail)return L;if(J)L.push([J.id==='own'?'Your business':lfU(LF.title(S)),J.pay]);if(S.part)L.push([S.part.n,Math.round(S.part.p*S.part.h*50*.88),1]);if(S.f.pension)L.push(['Pension',S.f.pension]);else if(S.age>=67&&!J)L.push(['State pension',17000]);const L2=LF.of(S,'love').find(p=>p.w===2);if(L2)L.push([`${L2.n}'s share`,Math.round(L2.m*L2.m*9+4000)]);S.own.forEach(o=>o.let&&L.push(['Rent from '+o.n.toLowerCase(),Math.round(o.v*.055)]));if(S.soc&&S.soc.f>20000)L.push(['Ads',Math.round(Math.pow(S.soc.f,.82)*.55)]);if(S.f.royal)L.push(['Royalties',S.f.royal]);return L},
 money(S){if(S.age<18||S.jail){if(S.jail)S.inv.mix*=1.03;return}let t=0,x=0;for(const[,v,paid]of LF.income(S))if(!paid){t+=v-LF.tax(v)}for(const[n,v]of LF.cost(S))x+=v;S.cash=Math.round(S.cash+t-x);S.f.net=Math.round(t-x);
  S.own.forEach(o=>{if(o.loan>0){o.loan=Math.max(0,Math.round(o.loan*1.045-o.pm));if(!o.loan)LF.say(S,`You make the last payment on ${o.ty==='home'?'the ':'your '}${o.n.toLowerCase()}. It's yours. All of it.`,'good')}o.v=Math.round(o.v*(o.ty==='home'?1.005+Math.random()*.05:o.ty==='car'?.86+Math.random()*.04:o.ty==='boat'||o.ty==='plane'?.93:1.01+Math.random()*.03));o.c=lfC(o.c-(o.ty==='home'?2.2:o.ty==='car'?6:1.5)-Math.random()*2);o.y=(o.y||0)+1});
  if(S.loan>0&&!S.sch){S.loan=Math.round(S.loan*1.04-Math.max(1800,S.loan*.08));if(S.loan<=0){S.loan=0;LF.say(S,'You pay off the last of your student loan. You eat a cake by yourself.','good')}}if(S.f.royal)S.f.royal=Math.round(S.f.royal*.86);
  const I=S.inv,g={safe:.028+Math.random()*.02,mix:-.13+Math.random()*.4,wild:-.72+Math.random()*1.56};let di=0;for(const k in g){const v=I[k]*g[k];I[k]=Math.round(I[k]+v);di+=v}if(Math.abs(di)>500&&Math.abs(di)>LF.worth(S)*.08)LF.say(S,di>0?`Your investments go up ${lfM(di)}.`:`Your investments lose ${lfM(-di)}. You stop looking at the app.`,di>0?'good':'bad');
  if(S.cash<0)S.cash=Math.round(S.cash*1.08);S.peak=Math.max(S.peak,LF.worth(S));if(S.home==='rent'&&S.cash<-9000&&S.age>20)LF.push(S,'evict',{},false);else if(S.cash<-60000&&lfO(.4)&&!S.f.broke)LF.push(S,'bankrupt',{},false);else if(S.home==='parents'&&S.age>25&&lfO(S.job||S.cash>4000?.3:.1)&&LF.cast.parent(S).length)LF.push(S,'moveout',{p:LF.cast.parent(S)[0].id},false);else if(S.home==='parents'&&S.age>17&&!LF.cast.parent(S).length)S.home=S.own.some(o=>o.ty==='home')?'own':'rent'},

 /* ---------- your body ---------- */
 body(S){const a=S.age;for(const i of S.ill){const I=LF_ILL[i.id];i.y=(i.y||0)+1;S.st.hp=lfC(S.st.hp-I[1]*(I[5]?.8:.55));S.st.joy=lfC(S.st.joy-I[1]*.4);if(!I[5]&&lfO(I[1]>5?.75:.5)&&!['asthma','allergy','dia','blues','anx'].includes(i.id))i.gone=1}const g=S.ill.filter(i=>i.gone);if(g.length){S.ill=S.ill.filter(i=>!i.gone);LF.say(S,`${LF_ILL[g[0].id][0].replace(/^(A|An|The) /,m=>'Your '+(m?'':''))} clears up on its own.`)}
  for(const h in S.hab){S.st.hp=lfC(S.st.hp-(h==='drink'?5:1));S.st.joy=lfC(S.st.joy-2);if(h==='gamble')S.cash-=Math.round(Math.max(0,S.cash)*.12);if(h==='shop')S.cash-=Math.round(Math.max(0,S.cash)*.09);if(lfO(.14)){delete S.hab[h];LF.say(S,`You notice one day that you've stopped ${LF.hab[h]}. You don't tell anyone, in case it hears.`,'good')}}
  if(lfO((a<6?.1:a<40?.085:a<60?.14:.23)*(1.7-S.st.hp/90))){const P=Object.entries(LF_ILL).filter(([id,I])=>a>=I[3]&&a<=(I[6]||130)&&!S.ill.some(i=>i.id===id)),W=P.map(([,I])=>I[4]*(I[5]?Math.max(.15,(a-34)/42):1));let x=Math.random()*W.reduce((m,n)=>m+n,0),i=0;while((x-=W[i])>0&&i<P.length-1)i++;if(P[i]){S.ill.push({id:P[i][0],y:0});LF.push(S,'ill',{ill:P[i][0]},false)}}},
 hab:{drink:'drinking so much',gamble:'gambling',shop:'buying things you never open',phone:'staring at your phone'},

 /* ---------- prison ---------- */
 lock(S,yrs,why){if(S.jail){S.jail.left+=yrs;return}S.jail={left:yrs,served:0,why,beh:50,sec:yrs>14?3:yrs>4?2:1};S.rec.push({a:S.age,why,yrs});if(S.job)LF.leave(S);S.part=null;S.sch=null;S.heat=8;S.ppl=S.ppl.filter(p=>!LF_TEMP.includes(p.r));S.f.arrested=1},
 cell(S){const J=S.jail;J.left--;J.served++;S.cnt.jail=(S.cnt.jail||0)+1;S.st.joy=lfC(S.st.joy-4);if(J.left<=0)LF.free(S,"You're out. The gate is smaller than you remember.")},
 free(S,t){S.jail=null;if(S.home==='rent'||S.home==='street'||S.home==='couch')S.home=LF.cast.parent(S).length?'parents':'rent';LF.say(S,t,'good')},

 /* ---------- the end ---------- */
 end(S,why,dumb){S.gone={why,dumb:dumb?1:0};S.q=[];LF.say(S,`You die of ${why} at ${S.age}.`,'end')},
 sign:S=>LF_SIGNS.find(x=>{try{return x[4](S)}catch(e){return false}})||LF_SIGNS[LF_SIGNS.length-1],
 record(S){const g=LF.sign(S),ks=LF.of(S,'son','daughter'),bj=Object.entries(S.best).map(([id,l])=>[LF.ladder(id)[Math.min(l,LF.ladder(id).length-1)],id]).sort((a,b)=>b[0][1]-a[0][1])[0],sp=S.ppl.find(p=>p.r==='love'&&p.w===2);return{v:3,id:S.id,n:S.n,last:S.last,age:S.age,look:S.look,snap:S.snap,g:S.g,city:S.city,ct:S.ct,why:S.gone&&S.gone.why||'',sign:g[0],worth:LF.worth(S),job:bj?bj[1]==='own'?'Business owner':bj[0][0]:'',kids:S.cnt.kids||0,sp:sp?sp.n:'',fame:Math.round(S.fame),kind:Math.round(S.k),st:{...S.st},gen:S.gen,log:S.log.map(b=>({a:b.a,e:b.e.filter(x=>x.t).slice(0,4).map(x=>({t:x.t,k:x.k,h:x.h}))}))}},};
