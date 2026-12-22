
/* ---------- 2048 ---------- */
const T48={2:['#fff4e0','#1f1d1a'],4:['#ffe0a3','#1f1d1a'],8:['#ffb36b','#1f1d1a'],16:['#ff9f1c','#1f1d1a'],32:['#ff6f59','#fff'],64:['#ff4fa8','#fff'],128:['#b69be0','#1f1d1a'],256:['#7b4ba0','#fff'],512:['#2bb3a3','#fff'],1024:['#56a8e6','#fff'],2048:['#f4b63f','#1f1d1a']};
function G2048(){let S=LS.get('g2048',null),tiles=[],nid=1,prev=null,best=LS.get('best_g2048',0);
  setTop('2048',()=>{fresh();toast('New board')},'New');
  app.innerHTML=`<div class="hud"><div class="chip"><small>Score</small><b id="hs">0</b></div><div class="chip"><small>Best</small><b id="hb">${best}</b></div><button class="pause" id="un" aria-label="Undo"><svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
  <div class="b2" id="b2"><div class="cells">${'<i></i>'.repeat(16)}</div></div><p class="hint">Swipe anywhere to slide. Matching tiles merge. Reach 2048!</p>`;
  const b2=$('#b2'),hs=$('#hs'),hb=$('#hb');
  const save=()=>LS.set('g2048',{g:tiles.map(t=>[t.r,t.c,t.v]),score:S.score,won:S.won});
  // each tile = outer .tl (slides between cells with a CSS transition) + inner <b> (colour, number, pop/scale animations).
  // keeping them on separate elements means a pop can never freeze or override a slide.
  b2.style.setProperty('--sld',SPR.snap.d+'ms');b2.style.setProperty('--sle',SPR.snap.e);
  const pos=t=>{t.el.style.setProperty('--r',t.r);t.el.style.setProperty('--c',t.c)};
  function paint(t){const[bg,fg]=T48[t.v]||['#1d1b18','#e2b23e'];t.in.textContent=t.v;t.in.style.background=bg;t.in.style.color=fg;t.el.className='tl'+(t.v>=1000?' d4':t.v>=100?' d3':'')}
  const pop=(t,from,ms)=>anim(t.in,[{transform:`scale(${from})`,opacity:from<1?0:1,filter:`blur(${from<1?4:2}px)`},{transform:'scale(1)',opacity:1,filter:'blur(0)'}],{duration:ms||SPR.pop.d,easing:SPR.pop.e});
  function mk(r,c,v,fresh){const el=document.createElement('div'),inn=document.createElement('b');el.appendChild(inn);const t={id:nid++,r,c,v,el,in:inn};pos(t);paint(t);b2.appendChild(el);tiles.push(t);if(fresh)pop(t,.2);return t}
  const empty=()=>{const e=[];for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(!tiles.some(t=>t.r===r&&t.c===c))e.push([r,c]);return e};
  const addRand=()=>{const e=empty();if(!e.length)return;const[r,c]=e[rand(e.length)];mk(r,c,Math.random()<.9?2:4,true)};
  function load(st){flush(true);b2.querySelectorAll('.tl').forEach(e=>e.remove());tiles=[];st.g.forEach(([r,c,v])=>mk(r,c,v));S.score=st.score;hs.textContent=S.score}
  function fresh(){S={score:0,won:false};prev=null;load({g:[],score:0});addRand();addRand();save()}
  const canMove=()=>{if(empty().length)return true;for(const t of tiles)for(const o of tiles)if(t.v===o.v&&Math.abs(t.r-o.r)+Math.abs(t.c-o.c)===1)return true;return false};
  // what still has to happen once the slide lands: remove the tiles that slid into a partner, show the doubled value, drop in a new tile
  let pend=null;
  function flush(quiet){if(!pend)return;const p=pend;pend=null;clearTimeout(p.tm);
    p.dead.forEach(([t,x])=>{t.el.remove();paint(x);if(!quiet)pop(x,1.22)});
    if(quiet)return;addRand();swap(hs,S.score);if(S.score>best){best=S.score;LS.set('best_g2048',best);swap(hb,best)}save();
    if(!S.won&&tiles.some(t=>t.v>=2048)){S.won=true;save();buzz('win');showModal('<h2>2048!</h2><p>You made the big tile. Keep going for a higher score?</p><button class="btn" data-m="k">Keep going</button><button class="btn alt" data-m="n">New board</button>',{k:closeModal,n:()=>{closeModal();fresh()}})}
    else if(!canMove()){buzz('bad');later(()=>endModal('No moves left',`Score ${S.score}${S.score>=best?' · new best!':` · best ${best}`}`,fresh),400)}}
  function move(dir){flush();const[dr,dc]={left:[0,-1],right:[0,1],up:[-1,0],down:[1,0]}[dir],o=[0,1,2,3],rs=dr===1?[3,2,1,0]:o,cs=dc===1?[3,2,1,0]:o;
    const snap={g:tiles.map(t=>[t.r,t.c,t.v]),score:S.score},grid=Array.from({length:4},()=>Array(4).fill(null));tiles.forEach(t=>grid[t.r][t.c]=t);
    let moved=false;const merged=new Set(),dead=[];
    for(const r of rs)for(const c of cs){const t=grid[r][c];if(!t)continue;let nr=r,nc=c;
      while(true){const rr2=nr+dr,cc=nc+dc;if(rr2<0||rr2>3||cc<0||cc>3)break;const x=grid[rr2][cc];if(!x){nr=rr2;nc=cc;continue}
        if(x.v===t.v&&!merged.has(x)){grid[r][c]=null;t.r=rr2;t.c=cc;dead.push([t,x]);merged.add(x);x.v*=2;S.score+=x.v;moved=true;nr=-1}break}
      if(nr>=0&&(nr!==r||nc!==c)){grid[r][c]=null;grid[nr][nc]=t;t.r=nr;t.c=nc;moved=true}}
    if(!moved){shakeEl(b2,5);return}
    prev=snap;buzz(dead.length?'ok':'tap');
    dead.forEach(([t])=>t.el.classList.add('gone'));tiles.forEach(pos);
    tiles=tiles.filter(t=>!dead.some(d=>d[0]===t));
    pend={dead,tm:setTimeout(()=>flush(),RM?0:165)}}
  $('#un').onclick=()=>{flush();if(!prev)return toast('Nothing to undo');load(prev);prev=null;save()};
  // swipe anywhere on the screen (board or the empty space around it); fires mid-swipe, one move per swipe
  const SK='.top,button,a,input,select,.modal,.menu';let sw=null;
  const pd=e=>{if(e.button>0||!modal.hidden||e.target.closest(SK))return;if(!b2.contains(e.target)&&e.clientX<=26)return;e.preventDefault();sw={id:e.pointerId,x:e.clientX,y:e.clientY,done:false}};
  const pm=e=>{if(!sw||sw.id!==e.pointerId||sw.done)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;sw.done=true;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))};
  const pu=e=>{if(sw&&sw.id===e.pointerId)sw=null};
  document.addEventListener('pointerdown',pd,{passive:false});document.addEventListener('pointermove',pm);document.addEventListener('pointerup',pu);document.addEventListener('pointercancel',pu);lockScreen(true);
  cleanup=()=>{flush(true);save();document.removeEventListener('pointerdown',pd);document.removeEventListener('pointermove',pm);document.removeEventListener('pointerup',pu);document.removeEventListener('pointercancel',pu);lockScreen(false)};
  onKey=e=>{const d={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(d){e.preventDefault();move(d)}};
  if(S&&S.g&&S.g.length){const st=S;S={score:st.score,won:st.won};load(st)}else fresh();
}

/* ---------- CITY MATCH ---------- */
const MI={
taxi:'<path class="tx" d="M5 30v-7q0-3 3-4l5-1 5-6h12l5 6q8 1 8 5v7z" style="stroke:var(--ink);stroke-width:2"/><rect class="ik" x="19" y="7" width="10" height="4" rx="1"/><circle class="ik" cx="14" cy="31" r="4.5"/><circle class="ik" cx="34" cy="31" r="4.5"/>',
bus:'<rect class="sk" x="5" y="10" width="38" height="24" rx="5" style="stroke:var(--ink);stroke-width:2"/><rect class="pp" x="9" y="14" width="8" height="8" rx="1.5"/><rect class="pp" x="20" y="14" width="8" height="8" rx="1.5"/><rect class="pp" x="31" y="14" width="8" height="8" rx="1.5"/><circle class="ik" cx="13" cy="35" r="4"/><circle class="ik" cx="35" cy="35" r="4"/>',
hydrant:'<rect class="br" x="16" y="14" width="16" height="26" rx="3" style="stroke:var(--ink);stroke-width:2"/><path class="br" d="M14 14q10-12 20 0z" style="stroke:var(--ink);stroke-width:2"/><rect class="ik" x="10" y="22" width="28" height="6" rx="2"/><rect class="ik" x="12" y="40" width="24" height="4" rx="1"/>',
lamp:'<rect class="ik" x="22" y="14" width="4" height="30"/><path class="ik" d="M14 14h20l-4-8h-12z"/><circle class="tx" cx="24" cy="17" r="3"/><rect class="ik" x="17" y="42" width="14" height="3" rx="1"/>',
bridge:'<path class="ik" d="M4 30h40v4H4z"/><path class="st" d="M4 30Q24 6 44 30"/><rect class="ik" x="12" y="12" width="4" height="22"/><rect class="ik" x="32" y="12" width="4" height="22"/><path class="st" style="stroke:var(--sky);stroke-width:2" d="M4 40q5-3 10 0t10 0 10 0 10 0"/>',
coffee:'<path class="pp" d="M10 18h24v12q0 10-12 10t-12-10z" style="stroke:var(--ink);stroke-width:2.4"/><path class="st" d="M34 21q7 0 7 5t-7 5"/><path class="st" style="stroke:var(--brick)" d="M17 7q3 3 0 6M24 7q3 3 0 6"/>',
building:'<rect class="ik" x="12" y="6" width="24" height="38" rx="1"/>'+[0,1,2,3].map(r=>[0,1].map(c=>`<rect class="${(r+c)%3?'kr':'tx'}" x="${16+c*10}" y="${10+r*8}" width="6" height="5"/>`).join('')).join(''),
bike:'<circle class="st" cx="13" cy="31" r="8"/><circle class="st" cx="35" cy="31" r="8"/><path class="st" style="stroke:var(--brick)" d="M13 31l7-12h11l4 12M20 19l5 12h-12M29 13h5"/>',
light:'<rect class="ik" x="16" y="4" width="16" height="34" rx="4"/><circle cx="24" cy="12" r="4" fill="#e05a3a"/><circle cx="24" cy="21" r="4" class="tx"/><circle cx="24" cy="30" r="4" class="sg"/><rect class="ik" x="22" y="38" width="4" height="7"/>',
pigeon:IC.pigeon};
const MDIFF={easy:[3,6],normal:[4,8],hard:[4,10]};
function Memory(){let diff=LS.get('mdiff','normal'),cards=[],up=[],lock=false,moves=0,found=0,time=0,tm=null,started=false;
  setTop('City Match',()=>start(),'New');
  app.innerHTML=`<div class="row"><div class="seg" id="md">${Object.keys(MDIFF).map(d=>`<button data-d="${d}" class="${d===diff?'on':''}">${cap(d)}</button>`).join('')}</div><span class="meta" id="mm2"></span></div><div class="mm" id="mm"></div><p class="hint">Flip two cards. Match all the city pairs in as few moves as you can.</p>`;
  const mm=$('#mm'),meta=$('#mm2');
  const upd=()=>{meta.textContent=`${moves} moves · ${fmt(time)}`};
  function start(){const[cols,pairs]=MDIFF[diff];const keys=shuffle(Object.keys(MI)).slice(0,pairs);cards=shuffle([...keys,...keys]).map(k=>({k,got:false}));up=[];lock=false;moves=0;found=0;time=0;started=false;
    mm.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;mm.innerHTML=cards.map((c,i)=>`<button class="mc" data-i="${i}" aria-label="Card ${i+1}"><span class="in"><span class="bk"></span><span class="fa"><svg viewBox="0 0 48 48"><g filter="url(#ink)">${MI[c.k]}</g></svg></span></span></button>`).join('');upd();
    if(!RM)[...mm.children].forEach((el,i)=>anim(el,[{opacity:0,transform:'translateY(10px) scale(.92)'},{opacity:1,transform:'none'}],{duration:SPR.pop.d,easing:SPR.pop.e,delay:i*18}))}
  mm.onclick=e=>{const b=e.target.closest('.mc');if(!b||lock)return;const i=+b.dataset.i,c=cards[i];if(c.got||up.includes(i))return;started=true;b.classList.add('up');up.push(i);
    if(up.length<2)return;moves++;upd();const[a,z]=up,ea=mm.children[a],ez=mm.children[z];
    if(cards[a].k===cards[z].k){cards[a].got=cards[z].got=true;found++;up=[];buzz('ok');setTimeout(()=>{ea.classList.add('got');ez.classList.add('got');[ea,ez].forEach(el=>anim(el,[{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:SPR.pop.d,easing:SPR.pop.e}))},260);
      if(found===cards.length/2){const k='best_mem_'+diff,bm=LS.get(k,0),nb=!bm||moves<bm;if(nb)LS.set(k,moves);LS.set('best_memory',Math.min(moves,bm||moves));buzz('win');later(()=>endModal('All matched!',`${cap(diff)} in ${moves} moves, ${fmt(time)}.${nb?' New best!':` Best: ${bm} moves.`}`,start),700)}}
    else{lock=true;buzz('bad');setTimeout(()=>{shakeEl(ea,6);shakeEl(ez,6)},380);setTimeout(()=>{ea.classList.remove('up');ez.classList.remove('up');up=[];lock=false},820)}};
  $('#md').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.d===diff)return;diff=b.dataset.d;LS.set('mdiff',diff);$('#md').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));start()};
  tm=setInterval(()=>{if(started&&found<cards.length/2&&!document.hidden&&modal.hidden){time++;upd()}},1000);cleanup=()=>clearInterval(tm);
  start();
}
