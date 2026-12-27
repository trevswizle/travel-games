/* ---------- NIGHT MARKET (match three city treats) ---------- */
const NMN=8,NMK=6,NMMOVES=30;
const NMCOL=['#f4b63f','#ff6f59','#2bb3a3','#ff9f1c','#ff8fb1','#b69be0'];
const NMNAME=['Bagel','Pizza','Coffee','Pretzel','Ice pop','Dumpling'];
const NMI=[
'<circle cx="24" cy="24" r="15" fill="#f4b63f" stroke="#1f1d1a" stroke-width="2.2"/><circle cx="24" cy="24" r="6.2" fill="#fff4e0" stroke="#1f1d1a" stroke-width="2"/><circle cx="16" cy="18" r="1.3" fill="#1f1d1a"/><circle cx="31" cy="17" r="1.3" fill="#1f1d1a"/><circle cx="18" cy="30" r="1.3" fill="#1f1d1a"/><circle cx="30" cy="29" r="1.3" fill="#1f1d1a"/>',
'<path d="M24 6l16 32H8z" fill="#ff6f59" stroke="#1f1d1a" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 34h24" stroke="#f4b63f" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="22" r="2.4" fill="#e8483b"/><circle cx="28" cy="28" r="2.2" fill="#e8483b"/><circle cx="20" cy="30" r="1.8" fill="#2bb3a3"/>',
'<path d="M12 16h20v12q0 10-10 10t-10-10z" fill="#fff4e0" stroke="#1f1d1a" stroke-width="2.2"/><path d="M32 19q7 0 7 5t-7 5" fill="none" stroke="#1f1d1a" stroke-width="2.2"/><path d="M18 8q3 3 0 6M25 8q3 3 0 6" fill="none" stroke="#ad4e37" stroke-width="2" stroke-linecap="round"/>',
'<path d="M14 30c0-10 6-18 10-18s10 8 10 18c0 6-4 10-10 10s-10-4-10-10z" fill="none" stroke="#c47a22" stroke-width="5.5" stroke-linecap="round"/><path d="M16 22c4 8 12 8 16 0" fill="none" stroke="#1f1d1a" stroke-width="2"/><circle cx="18" cy="28" r="1.2" fill="#fff4e0"/><circle cx="30" cy="28" r="1.2" fill="#fff4e0"/>',
'<rect x="16" y="8" width="16" height="24" rx="8" fill="#ff8fb1" stroke="#1f1d1a" stroke-width="2.2"/><rect x="21" y="30" width="6" height="10" rx="2" fill="#d4c7af" stroke="#1f1d1a" stroke-width="1.8"/><path d="M20 14h8" stroke="#fff4e0" stroke-width="2.4" stroke-linecap="round"/>',
'<path d="M10 28q14-18 28 0q-4 10-14 10t-14-10z" fill="#efe4ff" stroke="#1f1d1a" stroke-width="2.2"/><path d="M16 26q8-8 16 0" fill="none" stroke="#7b4ba0" stroke-width="2"/><path d="M18 22q6-5 12 0" fill="none" stroke="#7b4ba0" stroke-width="1.6"/>'];
function NightMarket(){
  const N=NMN;let G,score=0,moves=NMMOVES,best=LS.get('best_market',0),busy=false,sel=null,cur=[3,3],combo=0,hintT=null,nid=1,alive=true;
  setTop('Night Market',()=>{fresh();toast('New stall')},'New');
  app.innerHTML=`<div class="hud"><div class="chip"><small>Score</small><b id="hs">0</b></div><div class="chip"><small>Best</small><b id="hb">${best}</b></div><div class="chip"><small>Moves</small><b id="hx">${NMMOVES}</b></div><button class="pause" id="nh" aria-label="Hint"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
  <div class="nm" id="nm"><div class="nmg">${'<i></i>'.repeat(N*N)}</div></div><p class="hint">Drag or tap two neighbors to swap. Match three treats. Four makes a stripe, five a lantern, an L or T a crate.</p>`;
  const nm=$('#nm'),hs=$('#hs'),hb=$('#hb'),hx=$('#hx');
  const wait=ms=>new Promise(r=>later(r,RM?0:ms));
  const inb=(r,c)=>r>=0&&c>=0&&r<N&&c<N;
  const tile=(r,c)=>inb(r,c)?G[r][c]:null;
  const key=(r,c)=>r*N+c;
  const save=()=>LS.set('g_market',moves>0&&G?{g:G.map(row=>row.map(t=>t?{k:t.k,sp:t.sp||''}:null)),score,moves}:null);
  const bumpBest=()=>{if(score>best){best=score;LS.set('best_market',best);swap(hb,best)}};
  function paint(t){if(!t||!t.el)return;t.el.dataset.k=t.k;t.el.dataset.sp=t.sp||'';t.el.style.setProperty('--r',t.r);t.el.style.setProperty('--c',t.c);
    t.el.className='nmt'+(t.sp?' '+t.sp:'')+(sel&&sel[0]===t.r&&sel[1]===t.c?' on':'')+(FINE&&cur[0]===t.r&&cur[1]===t.c?' cur':'');
    t.el.setAttribute('aria-label',`${NMNAME[t.k]}${t.sp==='h'?' stripe':t.sp==='v'?' stripe':t.sp==='b'?' crate':t.sp==='r'?' lantern':''}, row ${t.r+1} column ${t.c+1}`);
    t.el.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true">${t.sp==='r'?'<circle cx="24" cy="24" r="16" fill="#ffe45c" stroke="#1f1d1a" stroke-width="2.2"/><circle cx="24" cy="24" r="8" fill="#ff4fa8"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6" stroke="#1f1d1a" stroke-width="2.2" stroke-linecap="round"/>':NMI[t.k]}</svg>${t.sp==='h'?'<i class="st h"></i>':t.sp==='v'?'<i class="st v"></i>':t.sp==='b'?'<i class="bx"></i>':''}`}
  function mk(r,c,k,sp){const el=document.createElement('button');el.type='button';el.dataset.r=r;el.dataset.c=c;const t={id:nid++,r,c,k,sp:sp||'',el};G[r][c]=t;nm.appendChild(el);paint(t);return t}
  function pos(t){if(t&&t.el){t.el.dataset.r=t.r;t.el.dataset.c=t.c;t.el.style.setProperty('--r',t.r);t.el.style.setProperty('--c',t.c)}}
  function spark(t,col){if(RM||!t||!t.el)return;const b=t.el.getBoundingClientRect();for(let i=0;i<7;i++){const sp=document.createElement('i');sp.className='cf';sp.style.cssText=`left:${b.left+b.width/2}px;top:${b.top+b.height/2}px;background:${col||NMCOL[t.k]};width:7px;height:7px;border-radius:50%`;document.body.appendChild(sp);
    const a=Math.random()*Math.PI*2,d=18+Math.random()*28;sp.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(.2)`,opacity:0}],{duration:420+Math.random()*180,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>sp.remove()}}
  const same=(a,b)=>a&&b&&a.sp!=='r'&&b.sp!=='r'&&a.k===b.k;
  function runs(){const H=[],V=[];
    for(let r=0;r<N;r++){let c=0;while(c<N){const t=tile(r,c);if(!t||t.sp==='r'){c++;continue}let e=c+1;while(e<N&&same(t,tile(r,e)))e++;if(e-c>=3)H.push({r,c,len:e-c,k:t.k,dir:'h'});c=e}}
    for(let c=0;c<N;c++){let r=0;while(r<N){const t=tile(r,c);if(!t||t.sp==='r'){r++;continue}let e=r+1;while(e<N&&same(t,tile(e,c)))e++;if(e-r>=3)V.push({r,c,len:e-r,k:t.k,dir:'v'});r=e}}
    return{H,V}}
  function matchMap(){const {H,V}=runs(),M=new Map();
    H.forEach(run=>{for(let i=0;i<run.len;i++){const k=key(run.r,run.c+i);const o=M.get(k)||{h:0,v:0,k:run.k};o.h=Math.max(o.h,run.len);M.set(k,o)}});
    V.forEach(run=>{for(let i=0;i<run.len;i++){const k=key(run.r+i,run.c);const o=M.get(k)||{h:0,v:0,k:run.k};o.v=Math.max(o.v,run.len);M.set(k,o)}});
    return M}
  function wouldMatch(r,c){const t=tile(r,c);if(!t||t.sp==='r')return false;let h=1,v=1;for(let i=c-1;i>=0&&same(t,tile(r,i));i--)h++;for(let i=c+1;i<N&&same(t,tile(r,i));i++)h++;for(let i=r-1;i>=0&&same(t,tile(i,c));i--)v++;for(let i=r+1;i<N&&same(t,tile(i,c));i++)v++;return h>=3||v>=3}
  function swapCells(a,b){const A=G[a[0]][a[1]],B=G[b[0]][b[1]];G[a[0]][a[1]]=B;G[b[0]][b[1]]=A;if(A){A.r=b[0];A.c=b[1]}if(B){B.r=a[0];B.c=a[1]}}
  function legal(a,b){const A=tile(a[0],a[1]),B=tile(b[0],b[1]);if(!A||!B)return false;if(A.sp==='r'||B.sp==='r')return true;
    swapCells(a,b);const ok=wouldMatch(a[0],a[1])||wouldMatch(b[0],b[1]);swapCells(a,b);return ok}
  function findMove(){for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(c+1<N&&legal([r,c],[r,c+1]))return[[r,c],[r,c+1]];if(r+1<N&&legal([r,c],[r+1,c]))return[[r,c],[r+1,c]]}return null}
  function randKind(r,c){for(let n=0;n<24;n++){const k=rand(NMK);G[r][c]={k,sp:''};if(!wouldMatch(r,c)){G[r][c]=null;return k}}G[r][c]=null;return rand(NMK)}
  function fillFresh(){nm.querySelectorAll('.nmt').forEach(e=>e.remove());G=Array.from({length:N},()=>Array(N).fill(null));
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)mk(r,c,randKind(r,c));
    if(!findMove()){const a=G[0][0],b=G[0][1];a.k=(a.k+1)%NMK;b.k=a.k;paint(a);paint(b);if(wouldMatch(0,0)||wouldMatch(0,1)||!findMove()){G[0][2].k=a.k;paint(G[0][2])}}}
  function specialsFrom(M,prefer){const used=new Set(),spawn=[];
    const cells=[...M.keys()].map(k=>[k/N|0,k%N]);
    const take=(r,c,sp,k)=>{const id=key(r,c);if(used.has(id))return;used.add(id);spawn.push({r,c,sp,k})};
    const pick=(list,sp,k)=>{if(prefer){const hit=list.find(([r,c])=>r===prefer[0]&&c===prefer[1]&&!used.has(key(r,c)));if(hit)return take(hit[0],hit[1],sp,k)}
      const mid=list[list.length/2|0];take(mid[0],mid[1],sp,k)};
    const {H,V}=runs();
    H.filter(x=>x.len>=5).forEach(run=>pick(Array.from({length:run.len},(_,i)=>[run.r,run.c+i]),'r',run.k));
    V.filter(x=>x.len>=5).forEach(run=>pick(Array.from({length:run.len},(_,i)=>[run.r+i,run.c]),'r',run.k));
    cells.forEach(([r,c])=>{const o=M.get(key(r,c));if(o&&o.h>=3&&o.v>=3)take(r,c,'b',o.k)});
    H.filter(x=>x.len===4).forEach(run=>pick(Array.from({length:4},(_,i)=>[run.r,run.c+i]),'h',run.k));
    V.filter(x=>x.len===4).forEach(run=>pick(Array.from({length:4},(_,i)=>[run.r+i,run.c]),'v',run.k));
    return spawn}
  function collectClear(M,spawn,extra){const S=new Set([...M.keys(),...(extra||[])]),Q=[...S],seenSp=new Set();
    const add=(r,c)=>{if(!inb(r,c))return;const id=key(r,c);if(!S.has(id)){S.add(id);Q.push(id)}};
    while(Q.length){const id=Q.pop(),r=id/N|0,c=id%N,t=tile(r,c);if(!t||seenSp.has(t.id))continue;
      if(t.sp==='h'){seenSp.add(t.id);for(let x=0;x<N;x++)add(r,x)}
      else if(t.sp==='v'){seenSp.add(t.id);for(let y=0;y<N;y++)add(y,c)}
      else if(t.sp==='b'){seenSp.add(t.id);for(let y=r-1;y<=r+1;y++)for(let x=c-1;x<=c+1;x++)add(y,x)}
      else if(t.sp==='r'){seenSp.add(t.id);const k=t.k;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(tile(y,x)&&tile(y,x).k===k)add(y,x)}}
    spawn.forEach(s=>S.delete(key(s.r,s.c)));
    return S}
  function activateSwap(a,b){const A=tile(a[0],a[1]),B=tile(b[0],b[1]),extra=[];
    if(A.sp==='r'&&B.sp==='r'){for(let r=0;r<N;r++)for(let c=0;c<N;c++)extra.push(key(r,c));return extra}
    if(A.sp==='r'||B.sp==='r'){const R=A.sp==='r'?A:B,O=A.sp==='r'?B:A;R.k=O.k;
      if(O.sp==='h'||O.sp==='v'||O.sp==='b'){for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(tile(r,c)&&tile(r,c).k===O.k&&tile(r,c).sp!=='r')tile(r,c).sp=O.sp==='b'?'b':(Math.random()<.5?'h':'v')}
      extra.push(key(R.r,R.c));for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(tile(r,c)&&tile(r,c).k===O.k)extra.push(key(r,c));
      extra.push(key(O.r,O.c));return extra}
    return extra}
  async function settle(prefer,extra){combo=0;
    while(alive){const M=matchMap();if(!M.size&&!(extra&&extra.length))break;combo++;
      const spawn=M.size?specialsFrom(M,prefer):[];prefer=null;
      const S=collectClear(M,spawn,extra);extra=null;
      const gained=S.size*(40+combo*20)+(spawn.length?80:0);score+=gained;swap(hs,score);bumpBest();
      if(combo>1)toast('Combo x'+combo,700);
      buzz(combo>2||spawn.length?'ok':'tap');
      S.forEach(id=>{const t=tile(id/N|0,id%N);if(t){t.el.classList.add('pop');spark(t)}});
      await wait(170);if(!alive)return;
      S.forEach(id=>{const r=id/N|0,c=id%N,t=G[r][c];if(t){t.el.remove();G[r][c]=null}});
      spawn.forEach(s=>{if(!G[s.r][s.c])mk(s.r,s.c,s.k,s.sp);else{G[s.r][s.c].sp=s.sp;G[s.r][s.c].k=s.k;paint(G[s.r][s.c])}
        anim(G[s.r][s.c].el.querySelector('svg'),[{transform:'scale(.4)'},{transform:'scale(1)'}],{duration:SPR.pop.d,easing:SPR.pop.e})});
      for(let c=0;c<N;c++){let w=N-1;for(let r=N-1;r>=0;r--)if(G[r][c]){if(w!==r){G[w][c]=G[r][c];G[r][c]=null;G[w][c].r=w;pos(G[w][c])}w--}
        for(let r=w;r>=0;r--){const t=mk(r,c,rand(NMK));t.el.style.setProperty('--r',r-w-1);requestAnimationFrame(()=>pos(t))}}
      await wait(240);if(!alive)return;
      save()}
    if(!findMove()&&moves>0){toast('The stall reshuffles');await reshuffle()}
    save();
    if(moves<=0){busy=false;buzz('win');const nb=score>=best;later(()=>endModal('Stall closed',`Score ${score}${nb?' · new best!':best?` · best ${best}`:''}`,fresh),280);return}
    busy=false;armHint()}
  async function reshuffle(){const bag=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(G[r][c])bag.push({k:G[r][c].k,sp:G[r][c].sp});
    for(let n=0;n<40;n++){shuffle(bag);let i=0;nm.querySelectorAll('.nmt').forEach(e=>e.remove());G=Array.from({length:N},()=>Array(N).fill(null));
      for(let r=0;r<N;r++)for(let c=0;c<N;c++){const p=bag[i++];mk(r,c,p.k,p.sp)}
      if(!matchMap().size&&findMove())return}
    fillFresh()}
  function clearHint(){nm.querySelectorAll('.nmt.hint').forEach(e=>e.classList.remove('hint'));clearTimeout(hintT)}
  function showHint(){clearHint();const m=findMove();if(!m||busy)return;m.forEach(([r,c])=>G[r][c]&&G[r][c].el.classList.add('hint'));buzz('tap')}
  function armHint(){clearHint();hintT=setTimeout(showHint,6500)}
  function mark(){G.forEach(row=>row.forEach(paint))}
  async function trySwap(a,b){if(busy||moves<=0)return;if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])!==1){sel=a;mark();return}
    busy=true;clearHint();sel=null;const A=tile(a[0],a[1]),B=tile(b[0],b[1]);if(!A||!B){busy=false;return}
    swapCells(a,b);pos(A);pos(B);await wait(150);if(!alive)return;
    const extra=activateSwap(a,b),ok=extra.length||wouldMatch(a[0],a[1])||wouldMatch(b[0],b[1]);
    if(!ok){swapCells(a,b);pos(A);pos(B);buzz('bad');shakeEl(nm,5);await wait(150);busy=false;armHint();return}
    moves--;swap(hx,moves);await settle(b,extra)}
  function tapCell(r,c){if(busy)return;cur=[r,c];if(!sel){sel=[r,c];mark();buzz('tap');return}
    if(sel[0]===r&&sel[1]===c){sel=null;mark();return}
    const a=sel;sel=null;trySwap(a,[r,c])}
  function fresh(){busy=false;sel=null;score=0;moves=NMMOVES;combo=0;swap(hs,0);swap(hx,moves);fillFresh();save();armHint();
    if(!RM)[...nm.querySelectorAll('.nmt svg')].forEach((el,i)=>anim(el,[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'none'}],{duration:SPR.pop.d,easing:SPR.pop.e,delay:i*8}))}
  function load(st){nm.querySelectorAll('.nmt').forEach(e=>e.remove());G=Array.from({length:N},()=>Array(N).fill(null));
    st.g.forEach((row,r)=>row.forEach((p,c)=>{if(p)mk(r,c,p.k,p.sp)}));score=st.score;moves=st.moves;hs.textContent=score;hx.textContent=moves;armHint()}
  $('#nh').onclick=()=>{if(!busy)showHint()};
  let drag=null;
  const pd=e=>{if(e.button>0||!modal.hidden||busy)return;const t=e.target.closest('.nmt');if(!t)return;e.preventDefault();const r=+t.dataset.r,c=+t.dataset.c;drag={id:e.pointerId,r,c,x:e.clientX,y:e.clientY,used:false};try{t.setPointerCapture(e.pointerId)}catch(err){}};
  const pm=e=>{if(!drag||drag.id!==e.pointerId||drag.used)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)<18)return;drag.used=true;const dir=Math.abs(dx)>Math.abs(dy)?[0,dx>0?1:-1]:[dy>0?1:-1,0];const nr=drag.r+dir[0],nc=drag.c+dir[1];if(inb(nr,nc))trySwap([drag.r,drag.c],[nr,nc])};
  const pu=e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(!d.used)tapCell(d.r,d.c)};
  nm.addEventListener('pointerdown',pd,{passive:false});nm.addEventListener('pointermove',pm);nm.addEventListener('pointerup',pu);nm.addEventListener('pointercancel',pu);lockScreen(true);
  onKey=e=>{if(busy)return;const D={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1],w:[-1,0],s:[1,0],a:[0,-1],d:[0,1]}[e.key];
    if(D){e.preventDefault();cur=[Math.max(0,Math.min(N-1,cur[0]+D[0])),Math.max(0,Math.min(N-1,cur[1]+D[1]))];mark();return}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();tapCell(cur[0],cur[1])}
    if(e.key==='h'||e.key==='H')showHint()};
  cleanup=()=>{alive=false;clearHint();save();nm.removeEventListener('pointerdown',pd);nm.removeEventListener('pointermove',pm);nm.removeEventListener('pointerup',pu);nm.removeEventListener('pointercancel',pu);lockScreen(false)};
  const st=LS.get('g_market',null);if(st&&st.g&&st.g.length===N&&st.moves>0){load(st);if(matchMap().size){busy=true;settle()}}else fresh();
}
