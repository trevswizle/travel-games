
/* ---------- THE TABLE: shared by the four board games ----------
   Seats (you, friends on the same phone, computers), turn prompts, sheets, dice, passing the phone, saved games.
   Each game is a "core" (rules and computer players, no drawing) plus a screen that draws it. */
const SEATC=[FUN.coral,FUN.teal,FUN.mustard,FUN.lilac],SEATN=['Coral','Teal','Yellow','Purple'],BOTN=['Dot','Gus','Mona'];
// every seat has a shape as well as a colour, so nobody has to tell colours apart
const SHAPE=['<circle cx="12" cy="12" r="5.4"/>','<path d="M12 5.4l6.6 11.6H5.4z"/>','<rect x="6.8" y="6.8" width="10.4" height="10.4" rx="1.5"/>','<path d="M12 4.8l7.2 7.2-7.2 7.2L4.8 12z"/>'];
const pawn=(i,cls='')=>`<svg class="pawn ${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.6" fill="${SEATC[i]}" stroke="#1f1d1a" stroke-width="1.8"/><g fill="#1f1d1a">${SHAPE[i]}</g></svg>`;
// the same pawn for use inside a board drawing, centred on 0,0
const pawnG=(i,s=1)=>`<g transform="scale(${s}) translate(-12 -12)"><circle cx="12" cy="13.4" r="10.6" fill="#1f1d1a" opacity=".35"/><circle cx="12" cy="12" r="10.6" fill="${SEATC[i]}" stroke="#1f1d1a" stroke-width="2"/><g fill="#1f1d1a">${SHAPE[i]}</g></g>`;
const nm=(p,me)=>`<b class="nm" style="--pc:${SEATC[p.c]}">${esc(me?'You':p.n)}</b>`;
const pick1=a=>a[rand(a.length)];
const money=n=>(n<0?'−$':'$')+Math.abs(Math.round(n)).toLocaleString();
const pipsOf=n=>[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][n]||[];
const dieHTML=(n,k='')=>`<i class="die ${k}">${Array.from({length:9},(_,i)=>`<u${pipsOf(n).includes(i)?' class="on"':''}></u>`).join('')}</i>`;
const setDie=(d,n)=>d.querySelectorAll('u').forEach((u,i)=>u.classList.toggle('on',pipsOf(n).includes(i)));

/* who's playing? o:{id,n,blurb,min,opts,rules,start(players,opts),resume(saved)} */
function tableSetup(o){const sv=LS.get('g_'+o.id,null),mem=LS.get('tb_seats',['bot','bot','off']),names=LS.get('tb_names',['You','Player 2','Player 3','Player 4']),ops=LS.get('tb_o_'+o.id,{});
  const kinds=['me',...mem];while(kinds.filter(k=>k!=='off').length<o.min)kinds[kinds.indexOf('off')]='bot';
  setTop(o.n,()=>tableRules(o),'Rules');document.body.classList.add('tbset');
  app.innerHTML=`<div class="tbs0"><div class="tbh">${gicon(o.id)}<p>${o.blurb}</p></div>
   ${sv?`<button class="btn" id="tbc">Continue${sv.note?` · ${esc(sv.note)}`:''}</button>`:''}
   <h2 class="tbq">Who’s playing?</h2><div class="tbseats" id="tbk"></div>
   ${(o.opts||[]).map(x=>`<div class="tbo"><b>${x.n}</b><div class="seg" id="tbo_${x.k}">${x.v.map(([v,l])=>`<button data-v="${v}" class="${String(ops[x.k]??x.v[0][0])===String(v)?'on':''}">${l}</button>`).join('')}</div></div>`).join('')}
   <button class="btn${sv?' alt':''}" id="tbgo">${sv?'Start a new game':'Start'}</button></div>`;
  const box=$('#tbk');
  const draw=()=>{let b=0;box.innerHTML=kinds.map((k,i)=>`<div class="tbseat${k==='off'?' off':''}">${pawn(i)}${k==='bot'?`<span class="tbn">${BOTN[b++]}</span>`:k==='off'?'<span class="tbn">Empty</span>':`<input maxlength="10" data-i="${i}" value="${esc(names[i])}" aria-label="Name for seat ${i+1}" autocomplete="off" spellcheck="false">`}${i?`<div class="tbk3">${[['bot','Computer'],['pal','Friend'],['off','None']].map(([v,l])=>`<button data-i="${i}" data-v="${v}" class="${k===v?'on':''}">${l}</button>`).join('')}</div>`:''}</div>`).join('');
    box.querySelectorAll('.tbk3 button').forEach(x=>x.onclick=()=>{const i=+x.dataset.i,v=x.dataset.v;if(v==='off'&&kinds[i]!=='off'&&kinds.filter(k=>k!=='off').length<=o.min){shakeEl(x.closest('.tbseat'),5);return toast(`${o.n} needs at least ${o.min} players`)}kinds[i]=v;LS.set('tb_seats',kinds.slice(1));draw()});
    box.querySelectorAll('input').forEach(x=>x.oninput=()=>{names[+x.dataset.i]=x.value;LS.set('tb_names',names)})};draw();
  (o.opts||[]).forEach(x=>{const s=$('#tbo_'+x.k);s.onclick=e=>{const b=e.target.closest('button');if(!b)return;s.querySelectorAll('button').forEach(q=>q.classList.toggle('on',q===b));ops[x.k]=x.v.find(v=>String(v[0])===b.dataset.v)[0];LS.set('tb_o_'+o.id,ops)}});
  const leave=()=>document.body.classList.remove('tbset');cleanup=leave;
  if(sv)$('#tbc').onclick=()=>{leave();o.resume(sv)};
  $('#tbgo').onclick=()=>{let b=0;const P=kinds.map((k,i)=>({k,c:i,n:k==='bot'?BOTN[b++]:(names[i]||'').trim()||('Player '+(i+1))})).filter(p=>p.k!=='off'),O={};(o.opts||[]).forEach(x=>O[x.k]=ops[x.k]??x.v[0][0]);leave();LS.set('g_'+o.id,null);o.start(P,O)}}
const tableRules=o=>showModal(`<h2>How to play</h2><ol class="rules">${o.rules.map(r=>`<li>${r}</li>`).join('')}</ol><button class="btn" data-m="k">Got it</button>`,{k:closeModal});

/* the play screen. Returned helpers wait for answers as promises; once you leave, nothing ever answers, so an old game can't act on a new screen */
function tableScreen(o,S){document.body.classList.add('tbon');const hist=[];let res=null,viewer=-1,fast=false,dead=false;
  app.innerHTML=`<div class="tbw" data-noswipe><div class="tbp" id="tbp"></div><div class="tbb" id="tbb"></div><button class="tbl" id="tbl" aria-label="Show what happened"></button><div class="tba" id="tba"></div></div>`;
  $('.tbw').style.top=topb.offsetHeight+'px';const P=S.p,humans=P.filter(p=>p.k!=='bot').length,bar=$('#tba'),lg=$('#tbl');
  setTop(o.n,()=>openMenu(act,`<button data-a="r"><span>How to play</span></button><button data-a="l"><span>What happened so far</span></button><hr><button data-a="n"><span>New game</span></button>`,{r:()=>{closeMenu();tableRules(o)},l:()=>{closeMenu();history()},n:()=>{closeMenu();showModal(`<h2>New game?</h2><p>This one will be cleared.</p><button class="btn" data-m="y">New game</button><button class="btn alt" data-m="n">Keep playing</button>`,{y:()=>{LS.set('g_'+o.id,null);closeModal();route()},n:closeModal})}}),'Menu');
  const history=()=>showModal(`<h2>So far</h2><div class="tbhist">${hist.slice(-60).reverse().map(x=>`<p>${x}</p>`).join('')||'<p>Nothing yet.</p>'}</div><button class="btn" data-m="k">Close</button>`,{k:closeModal});lg.onclick=history;
  const T={P,humans,get viewer(){return viewer},set viewer(v){viewer=v},get fast(){return fast},
    get dead(){return dead},
    wait:ms=>new Promise(r=>setTimeout(()=>{if(!dead)r()},fast?ms*.18:ms)),
    log(h){hist.push(h);lg.innerHTML=`<span>${h}</span>`;blurIn(lg.firstElementChild)},
    seats(f,on){const el=$('#tbp');el.className='tbp n'+P.length;if(el.children.length!==P.length)el.innerHTML=P.map((p,i)=>`<div class="tbc" data-i="${i}" style="--pc:${SEATC[p.c]}">${pawn(p.c)}<div><small>${esc(p.n)}</small><b></b></div></div>`).join('');P.forEach((p,i)=>{const c=el.children[i],[v,out,bdg]=[].concat(f(p,i));swap(c.querySelector('b'),v);let e=c.querySelector('em');if(bdg!=null){if(!e){e=document.createElement('em');c.appendChild(e)}swap(e,bdg)}c.classList.toggle('on',i===on);c.classList.toggle('out',!!out)})},
    seatRect:i=>$('#tbp').children[i].getBoundingClientRect(),
    // "+$50" floating off someone's seat
    float(i,txt,bad){if(RM||fast)return;const r=T.seatRect(i),e=document.createElement('div');e.className='tbfl'+(bad?' bad':'');e.textContent=txt;document.body.appendChild(e);const w=e.offsetWidth;e.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';e.style.top=r.bottom+4+'px';const a=anim(e,[{opacity:0,transform:'translateY(14px) scale(.7)'},{opacity:1,transform:'none',offset:.18},{opacity:1,transform:'none',offset:.75},{opacity:0,transform:'translateY(-16px)'}],{duration:1150,easing:'ease-out'});a?a.onfinish=()=>e.remove():e.remove()},
    // a prompt with buttons: b is [value, label, {alt, off, sub}]
    ask(t,s,b=[]){return new Promise(r=>{res=v=>{res=null;r(v)};bar.innerHTML=`<div class="tbt"><b>${t}</b>${s?`<span>${s}</span>`:''}</div><div class="tbx n${b.length}">${b.map(([v,l,x={}],i)=>`<button class="btn${x.alt?' alt':''}" data-i="${i}"${x.off?' disabled':''}><span>${l}${x.sub?`<small>${x.sub}</small>`:''}</span></button>`).join('')}</div>`;bar.querySelectorAll('.btn').forEach(e=>e.onclick=()=>{if(res)res(b[+e.dataset.i][0])})})},
    // a prompt with its own layout; w(bar,answer) wires it up
    panel(h,w){return new Promise(r=>{res=v=>{res=null;r(v)};bar.innerHTML=h;w(bar,v=>{if(res)res(v)})})},
    answer(v){if(res)res(v)},get asking(){return !!res},
    // while others play
    busy(t,s,extra){res=null;bar.innerHTML=`<div class="tbt"><b>${t}</b>${s?`<span>${s}</span>`:''}</div><div class="tbx n${extra?2:1}">${extra?`<button class="btn alt" id="tbe"><span>${extra[0]}</span></button>`:''}<button class="btn alt" id="tbf"><span>${fast?'Speeding…':'Speed up'}</span></button></div>`;$('#tbf').onclick=()=>{fast=true;$('#tbf span').textContent='Speeding…'};if(extra)$('#tbe').onclick=extra[1]},
    // haptics only for people, never for a computer's move
    bz(i,k){if(P[i].k!=='bot')buzz(k)},
    calm(){fast=false},sprint(){fast=true},
    // a sheet over the board. Anything with data-v answers; w(el,done) can wire more; x lets you close it
    sheet({t,h='',b=[],x,w,cls=''}){return new Promise(r=>{const el=document.createElement('div');el.className='tbsh '+cls;el.innerHTML=`<div class="tbsb" role="dialog" aria-modal="true">${t?`<div class="tbst"><h2>${t}</h2>${x?`<button class="tbcl" aria-label="Close">${svgI('close')}</button>`:''}</div>`:''}<div class="tbsc">${h}</div>${b.length?`<div class="tbx n${b.length}">${b.map(([v,l,q={}],i)=>`<button class="btn${q.alt?' alt':''}" data-k="${i}"${q.off?' disabled':''}><span>${l}${q.sub?`<small>${q.sub}</small>`:''}</span></button>`).join('')}</div>`:''}</div>`;
      document.body.appendChild(el);const box=el.firstElementChild;anim(box,[{transform:'translateY(100%)'},{transform:'none'}],{duration:SPR.snap.d,easing:SPR.snap.e});anim(el,{backgroundColor:['rgb(20 18 15/0)','rgb(20 18 15/.5)']},{duration:180});
      let shut=false;const done=v=>{if(shut)return;shut=true;el.classList.add('bye');el.style.pointerEvents='none';const a=anim(box,[{transform:'none'},{transform:'translateY(100%)'}],{duration:150,easing:'ease-in',fill:'forwards'});anim(el,{backgroundColor:['rgb(20 18 15/.5)','rgb(20 18 15/0)']},{duration:150,fill:'forwards'});a?a.onfinish=()=>el.remove():el.remove();if(!dead)r(v)};
      el.querySelectorAll('.tbx [data-k]').forEach(e=>e.onclick=()=>done(b[+e.dataset.k][0]));el.querySelectorAll('[data-v]').forEach(e=>e.onclick=()=>done(e.dataset.v));if(x){el.querySelector('.tbcl').onclick=()=>done(null);el.onclick=e=>{if(e.target===el)done(null)}}if(w)w(el,done)})},
    // hide everything while the phone changes hands
    async pass(i,why){if(P[i].k==='bot'||viewer===i)return;const first=viewer<0;viewer=i;if(humans<2)return;await new Promise(r=>{const el=document.createElement('div');el.className='tbcur';el.style.setProperty('--pc',SEATC[P[i].c]);el.innerHTML=`${pawn(P[i].c,'big')}<h2>${first?'':'Pass the phone to '}${esc(P[i].n)}${first?', you’re up':''}</h2>${why?`<p>${why}</p>`:''}<button class="btn">I’m ${esc(P[i].n)}</button>`;document.body.appendChild(el);anim(el,[{opacity:0},{opacity:1}],{duration:120});el.querySelector('.btn').onclick=()=>{el.classList.add('bye');el.style.pointerEvents='none';const a=anim(el,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-30px)'}],{duration:180,easing:'ease-in',fill:'forwards'});a?a.onfinish=()=>el.remove():el.remove();if(!dead)r()}})},
    async roll(els,vals,quiet){if(!RM&&!fast)for(let k=0;k<7;k++){els.forEach(d=>setDie(d,1+rand(6)));els.forEach((d,i)=>anim(d,[{transform:`translateY(${-14+k*2}px) rotate(${(k%2?1:-1)*(26-k*3)}deg)`},{transform:'none'}],{duration:90}));await T.wait(66)}
      els.forEach((d,i)=>{setDie(d,vals[i]);anim(d,[{transform:'scale(1.28) rotate(-7deg)'},{transform:'none'}],{duration:SPR.pop.d,easing:SPR.pop.e})});if(!quiet)buzz('tap');await T.wait(260)},
    save(note){if(!dead)LS.set('g_'+o.id,{...S,note})},
    over(html,win){if(dead)return;LS.set('g_'+o.id,null);if(win){const w=LS.get('w_'+o.id,0)+1;LS.set('w_'+o.id,w);confetti(80)}buzz(win?'win':'bad');showModal(html+`<button class="btn" data-m="n">Play again</button><button class="btn alt" data-m="s">Look at the board</button><button class="btn alt" data-m="h">All games</button>`,{n:()=>{closeModal();route()},s:closeModal,h:()=>{closeModal();location.hash=''}});bar.innerHTML=`<div class="tbt"><b>Game over</b></div><div class="tbx n1"><button class="btn" id="tbag"><span>Play again</span></button></div>`;$('#tbag').onclick=()=>route()}};
  const end=()=>{dead=true;res=null;document.body.classList.remove('tbon');document.querySelectorAll('.tbsh,.tbcur,.tbfl').forEach(e=>e.remove())};cleanup=end;return T}
const winsOf=id=>{const w=LS.get('w_'+id,0);return w?`${w} win${w>1?'s':''}`:''};
