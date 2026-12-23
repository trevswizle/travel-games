
/* ---------- CARD GAME HELPERS ---------- */
const SUITS=['♠','♥','♦','♣'],RANKS=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const isRed=s=>s===1||s===2;
const pcHTML=(c,attrs='')=>c.up?`<div class="pc${isRed(c.s)?' rd':''}" data-id="${c.id}" ${attrs}><b>${RANKS[c.r]}<i>${SUITS[c.s]}</i></b><em>${c.r>10?`<span class="fc">${RANKS[c.r]}</span>`:SUITS[c.s]}</em></div>`:`<div class="pc bk" data-id="${c.id}" ${attrs}></div>`;
// FLIP: remember where every card was, re-render, then glide each card from its old spot to its new one
function flipCards(root,fn,extra={}){const first=new Map(),wasBack=new Set();root.querySelectorAll('[data-id]').forEach(e=>{first.set(e.dataset.id,e.getBoundingClientRect());if(e.classList.contains('bk'))wasBack.add(e.dataset.id)});
  for(const k in extra){first.set(k,extra[k]);wasBack.add(k)}fn();if(RM)return;
  root.querySelectorAll('[data-id]').forEach((e,i)=>{const a=first.get(e.dataset.id),b=e.getBoundingClientRect(),turned=wasBack.has(e.dataset.id)&&!e.classList.contains('bk');
    if(!a){return}const dx=a.left-b.left,dy=a.top-b.top;if(Math.abs(dx)+Math.abs(dy)<1&&!turned)return;
    const D=SPR.glide.d+(turned?190:80);e.animate([{translate:`${dx}px ${dy}px`,zIndex:60},{translate:'0 0',zIndex:60}],{duration:D,easing:SPR.glide.e});
    if(turned){const o=document.createElement('i');o.className=(e.classList.contains('uc')?'uc back':'pc bk')+' cbk';e.appendChild(o);e.animate([{transform:'perspective(520px) rotateY(180deg) scale(1)',easing:'ease-in'},{transform:'perspective(520px) rotateY(90deg) scale(1.16)',offset:.42,easing:'ease-out'},{transform:'none'}],{duration:D});setTimeout(()=>o.remove(),D*.42)}})}
function ghostFly(from,to,cls='pc bk',w){if(RM||!from||!to)return;const g=document.createElement('div');g.className=cls;g.style.cssText=`position:fixed;left:${from.left}px;top:${from.top}px;width:${w||from.width}px;height:${(w||from.width)*1.4}px;z-index:80;pointer-events:none`;document.body.appendChild(g);
  const a=g.animate([{transform:'none'},{transform:`translate(${to.left-from.left}px,${to.top-from.top}px) scale(.6)`,opacity:.4}],{duration:320,easing:'cubic-bezier(.3,.7,.3,1)'});a.onfinish=()=>g.remove()}
function confetti(n=60){if(RM)return;for(let i=0;i<n;i++){const d=document.createElement('i');d.className='cf';d.style.cssText=`left:${Math.random()*100}vw;background:${FUNC[i%8]};width:${6+Math.random()*6}px;height:${8+Math.random()*8}px`;document.body.appendChild(d);
  const a=d.animate([{transform:`translateY(-20px) rotate(0)`},{transform:`translate(${(Math.random()-.5)*160}px,${innerHeight+40}px) rotate(${(Math.random()-.5)*1080}deg)`}],{duration:1600+Math.random()*1400,easing:'cubic-bezier(.25,.5,.4,1)',delay:Math.random()*300});a.onfinish=()=>d.remove()}}

/* ---------- SOLITAIRE (Klondike) ---------- */
function Solitaire(){let S=LS.get('sol',null),hist=[],draw3=LS.get('sol3',false),drag=null,auto=false;
  const save=()=>LS.set('sol',S),snap=()=>{hist.push(JSON.stringify(S));if(hist.length>150)hist.shift()};
  function deal(){const d=[];let id=0;for(let s=0;s<4;s++)for(let r=1;r<=13;r++)d.push({id:'c'+id++,s,r,up:false});shuffle(d);
    const t=[...Array(7)].map((_,i)=>{const col=d.splice(0,i+1);col[i].up=true;return col});S={stock:d,waste:[],f:[[],[],[],[]],t,moves:0,time:0,won:false};hist=[];save()}
  if(!S||!S.t||S.won)deal();
  setTop('Solitaire',()=>{deal();go(()=>{});toast('New deal')},'New');
  app.innerHTML=`<div class="row"><div class="seg" id="sd3"><button data-d="1" class="${draw3?'':'on'}">Draw 1</button><button data-d="3" class="${draw3?'on':''}">Draw 3</button></div><span class="meta" id="sm"></span></div>
  <div class="sol" id="sol" data-noswipe></div>
  <div class="tools" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:10px"><button class="tool" id="su"><svg viewBox="0 0 24 24">${TI.undo}</svg>Undo</button><button class="tool" id="sh"><svg viewBox="0 0 24 24">${TI.hint}</svg>Hint</button><button class="tool" id="sa"><svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>Finish</button></div>
  <p class="hint">Tap a card to send it where it fits, or drag it. Tap the deck to draw, or pull a card off it.</p>`;
  const B=$('#sol'),sm=$('#sm');
  const top=a=>a[a.length-1],pile=n=>n==='stock'?S.stock:n==='waste'?S.waste:n[0]==='f'?S.f[+n[1]]:S.t[+n.slice(1)];
  const canF=(c,f)=>f.length?top(f).s===c.s&&top(f).r===c.r-1:c.r===1;
  const canT=(c,col)=>col.length?top(col).up&&isRed(top(col).s)!==isRed(c.s)&&top(col).r===c.r+1:c.r===13;
  const meta=()=>{sm.textContent=`${S.moves} move${S.moves===1?'':'s'} · ${fmt(S.time)}`};
  function layout(){const cw=Math.floor((B.clientWidth-6*5)/7);B.style.setProperty('--cw',cw+'px');const H=cw*1.4,avail=Math.max(H*3,innerHeight-B.getBoundingClientRect().top-H-130);
    return S.t.map(col=>{const downs=col.filter(c=>!c.up).length,ups=col.length-downs,gd=cw*.18;let gu=cw*.42;if(ups>1&&downs*gd+(ups-1)*gu>avail)gu=Math.max(cw*.2,(avail-downs*gd)/(ups-1));const o=[];let y=0;col.forEach(c=>{o.push(y);y+=c.up?gu:gd});return{o,h:y+H}})}
  function render(){const L=layout(),wv=draw3?S.waste.slice(-3):S.waste.slice(-2);
    B.innerHTML=`<div class="srow"><div class="pile" data-p="stock">${S.stock.length?pcHTML(top(S.stock)):'<span class="slot">↻</span>'}</div>
     <div class="pile wst" data-p="waste">${wv.length?wv.map((c,i)=>pcHTML(c,`style="left:${draw3?i*28:0}%" data-p="waste" data-i="${S.waste.length-wv.length+i}"`)).join(''):'<span class="slot"></span>'}</div><div></div>
     ${S.f.map((f,i)=>`<div class="pile" data-p="f${i}">${f.length?pcHTML(top(f),`data-p="f${i}" data-i="${f.length-1}"`):`<span class="slot">A</span>`}</div>`).join('')}</div>
     <div class="trow">${S.t.map((col,i)=>`<div class="pile tab" data-p="t${i}" style="height:${L[i].h}px">${col.length?'':'<span class="slot">K</span>'}${col.map((c,j)=>pcHTML(c,`style="top:${L[i].o[j]}px" data-p="t${i}" data-i="${j}"`)).join('')}</div>`).join('')}</div>`;
    meta();const fin=!S.stock.length&&!S.waste.length&&S.t.every(c=>c.every(x=>x.up));$('#sa').classList.toggle('on',fin&&!S.won)}
  const go=(fn,extra)=>flipCards(B,()=>{fn();render()},extra);
  function afterMove(){S.moves++;S.t.forEach(col=>{if(col.length&&!top(col).up)top(col).up=true});save();
    if(S.f.every(f=>f.length===13)&&!S.won){S.won=true;save();buzz('win');confetti(90);const b=LS.get('best_solitaire_t',0),nb=!b||S.time<b;if(nb)LS.set('best_solitaire_t',S.time);LS.set('best_solitaire',Math.max(1,(LS.get('best_solitaire',0)||0)+1));
      later(()=>endModal('You won!',`${S.moves} moves in ${fmt(S.time)}.${nb?' New best time!':` Best: ${fmt(b)}.`}`,()=>{deal();render()}),900)}}
  function move(src,idx,dst){const a=pile(src),b=pile(dst),cards=a.slice(idx);if(!cards.length||src===dst)return false;const c=cards[0];
    if(dst[0]==='f'){if(cards.length>1||!canF(c,b))return false}else if(dst[0]==='t'){if(!canT(c,b))return false}else return false;
    snap();go(()=>{b.push(...a.splice(idx));afterMove()});buzz(dst[0]==='f'?'ok':'tap');return true}
  function autoMove(src,idx){const a=pile(src),c=a[idx];if(!c||!c.up)return false;
    if(idx===a.length-1)for(let i=0;i<4;i++)if(canF(c,S.f[i])&&move(src,idx,'f'+i))return true;
    const order=[...Array(7).keys()].sort((x,y)=>(S.t[y].length>0)-(S.t[x].length>0));
    for(const i of order){if('t'+i===src)continue;if(!S.t[i].length&&idx===0&&src[0]==='t')continue;if(canT(c,S.t[i])&&move(src,idx,'t'+i))return true}
    return false}
  function drawCard(from){snap();go(()=>{if(!S.stock.length){S.stock=S.waste.reverse().map(c=>({...c,up:false}));S.waste=[]}else{for(let k=0;k<(draw3?3:1)&&S.stock.length;k++){const c=S.stock.pop();c.up=true;S.waste.push(c)}}S.moves++;save()},from);buzz('tap')}
  // pointer: tap = smart move, drag = carry the stack
  B.addEventListener('pointerdown',e=>{if(auto||S.won)return;const pl=e.target.closest('.pile');if(!pl)return;e.preventDefault();
    if(pl.dataset.p==='stock'){if(!S.stock.length||RM){drawCard();return}const el=pl.querySelector('.pc');drag={stock:1,els:[el],x0:e.clientX,y0:e.clientY,moved:false,id:e.pointerId,el};try{B.setPointerCapture(e.pointerId)}catch(_){}return}const el=e.target.closest('.pc');if(!el||el.classList.contains('bk'))return;
    const src=el.dataset.p,idx=+el.dataset.i,a=pile(src);if(src==='waste'&&idx!==a.length-1)return;if(src[0]==='f'&&idx!==a.length-1)return;
    const els=src[0]==='t'?[...pl.querySelectorAll('.pc')].filter(x=>+x.dataset.i>=idx):[el];drag={src,idx,els,x0:e.clientX,y0:e.clientY,moved:false,id:e.pointerId};try{B.setPointerCapture(e.pointerId)}catch(_){}});
  B.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;if(!drag.moved&&Math.hypot(dx,dy)<8)return;
    if(!drag.moved){drag.moved=true;drag.els.forEach(x=>x.classList.add('lift'))}drag.els.forEach(x=>x.style.transform=`translate(${dx}px,${dy}px) rotate(${Math.max(-6,Math.min(6,dx/30))}deg)`)});
  const end=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;
    if(d.stock){const c=top(S.stock),r=d.el.getBoundingClientRect(),far=!d.moved||Math.hypot(e.clientX-d.x0,e.clientY-d.y0)>30;if(!far||!c){d.els[0].style.transform='';d.els[0].classList.remove('lift');return}drawCard(d.moved&&!draw3?{[c.id]:r}:undefined);return}
    if(!d.moved){if(!autoMove(d.src,d.idx)){d.els.forEach(x=>shakeEl(x,5));buzz('bad')}return}
    const t=document.elementFromPoint(e.clientX,e.clientY),pl=t&&t.closest&&t.closest('.pile');let ok=false;if(pl)ok=move(d.src,d.idx,pl.dataset.p);
    if(!ok){d.els.forEach(x=>{const tr=x.style.transform;x.style.transform='';x.classList.remove('lift');anim(x,[{transform:tr},{transform:'none'}],{duration:SPR.glide.d,easing:SPR.glide.e})});if(pl)buzz('bad')}};
  B.addEventListener('pointerup',end);B.addEventListener('pointercancel',end);
  $('#su').onclick=()=>{const h=hist.pop();if(!h)return toast('Nothing to undo');go(()=>{S=JSON.parse(h);save()})};
  $('#sh').onclick=()=>{let found=null;const tryHint=(src,idx)=>{const a=pile(src),c=a[idx];if(!c)return;for(let i=0;i<4;i++)if(idx===a.length-1&&canF(c,S.f[i]))return true;for(let i=0;i<7;i++){if('t'+i===src)continue;if(!S.t[i].length&&(idx===0||c.r!==13))continue;if(canT(c,S.t[i]))return true}};
    if(S.waste.length&&tryHint('waste',S.waste.length-1))found=['waste',S.waste.length-1];
    for(let i=0;i<7&&!found;i++){const col=S.t[i],f=col.findIndex(c=>c.up);if(f<0)continue;for(let j=f;j<col.length&&!found;j++)if(tryHint('t'+i,j)&&(j>0||col.length-j<col.length||true))found=['t'+i,j]}
    if(!found){toast(S.stock.length||S.waste.length?'Try drawing from the deck':'No moves left. Try New');const st=B.querySelector('[data-p="stock"]');shakeEl(st,5);return}
    B.querySelectorAll(`.pc[data-p="${found[0]}"]`).forEach(x=>{if(+x.dataset.i>=found[1])anim(x,[{transform:'translateY(0)'},{transform:'translateY(-10px)'},{transform:'translateY(0)'}],{duration:500,iterations:2,easing:'ease-in-out'})})};
  $('#sa').onclick=()=>{if(!$('#sa').classList.contains('on')||auto)return;auto=true;const step=()=>{let did=false;for(let i=0;i<7&&!did;i++){const col=S.t[i];if(!col.length)continue;const c=top(col);for(let k=0;k<4;k++)if(canF(c,S.f[k])){go(()=>{S.f[k].push(col.pop());afterMove()});did=true;break}}
    if(did&&!S.won)later(step,90);else auto=false};step()};
  $('#sd3').onclick=e=>{const b=e.target.closest('button');if(!b)return;draw3=b.dataset.d==='3';LS.set('sol3',draw3);$('#sd3').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));render()};
  const tm=setInterval(()=>{if(S.moves>0&&!S.won&&!document.hidden&&modal.hidden){S.time++;meta();if(S.time%5===0)save()}},1000);
  const rs=()=>render();addEventListener('resize',rs);cleanup=()=>{clearInterval(tm);removeEventListener('resize',rs);save()};
  render();
}

/* ---------- WILD CARDS (Uno-style rules, original design) ---------- */
const WCOL=['#ff6f59','#2bb3a3','#f4b63f','#56a8e6'],WNAME=['Coral','Teal','Yellow','Blue'];
const wLabel=c=>c.v==='S'?'⊘':c.v==='R'?'⇄':c.v==='D'?'+2':c.v==='F'?'+4':c.v==='W'?'':String(c.v);
const wcHTML=(c,attrs='',cls='')=>`<button class="uc${c.c===4?' wild':''}${cls?' '+cls:''}" data-id="${c.id}" style="--uc:${c.c===4?'#1f1d1a':WCOL[c.c]}" ${attrs}><span class="uo">${c.c===4?'<i class="q"></i>':''}<b>${wLabel(c)}</b></span><small>${wLabel(c)||'W'}</small></button>`;
function WildCards(){let n=LS.get('wild_n',1),G,busy=false,drew=null,fling=null,noM=false;const sc=LS.get('wild_sc',{you:0,phone:0});
  setTop('Wild Cards',()=>{newGame();toast('New game')},'New');
  app.innerHTML=`<div class="row"><div class="seg" id="wn"><button data-n="1" class="${n===1?'on':''}">1 computer</button><button data-n="3" class="${n===3?'on':''}">3 computers</button></div><span class="meta" id="wsc"></span></div>
  <div class="wgame" id="wg" data-noswipe></div>`;
  const R=$('#wg');
  function deck(){const d=[];let id=0;for(let c=0;c<4;c++){d.push({id:'w'+id++,c,v:0});for(let k=0;k<2;k++){for(let v=1;v<=9;v++)d.push({id:'w'+id++,c,v});for(const v of 'SRD')d.push({id:'w'+id++,c,v})}}for(let k=0;k<4;k++){d.push({id:'w'+id++,c:4,v:'W'});d.push({id:'w'+id++,c:4,v:'F'})}return shuffle(d)}
  function newGame(){const d=deck(),hands=[...Array(n+1)].map(()=>d.splice(0,7));let i=d.findIndex(c=>typeof c.v==='number');const top=d.splice(i,1)[0];
    G={d,hands,disc:[top],col:top.c,dir:1,turn:0,over:false,names:['You',...BOTN].slice(0,n+1)};drew=null;busy=false;render(true)}
  const top=()=>G.disc[G.disc.length-1];
  const can=c=>c.c===4||c.c===G.col||c.v===top().v;
  const nxt=(k=1)=>((G.turn+G.dir*k)%(n+1)+(n+1))%(n+1);
  function take(p,k){const out=[];for(let i=0;i<k;i++){if(!G.d.length){const t=G.disc.pop();G.d=shuffle(G.disc.map(c=>c.c===4||c.v==='W'||c.v==='F'?{...c,c:4}:c));G.disc=[t]}if(G.d.length)out.push(G.d.pop())}G.hands[p].push(...out);return out}
  const chip=p=>R.querySelector(`.wop[data-p="${p}"]`),deckEl=()=>R.querySelector('#wdk');
  function render(fresh){const mine=G.turn===0&&!G.over,you=mine&&!busy,hand=G.hands[0].slice().sort((a,b)=>a.c-b.c||String(a.v).localeCompare(String(b.v)));
    $('#wsc').textContent=`Wins: you ${sc.you} · computers ${sc.phone}`;
    R.innerHTML=`<div class="wopps">${G.hands.slice(1).map((h,i)=>`<div class="wop${G.turn===i+1&&!G.over?' on':''}" data-p="${i+1}" style="--pc:${SEATC[i+1]}"><span class="wav">${pawn(i+1,'',true)}</span><b>${G.names[i+1]}</b><em>${h.length} card${h.length===1?'':'s'}</em><small>Computer</small></div>`).join('')}</div>
     <div class="wtable"><button class="wdeck${you&&!drew&&!G.hands[0].some(can)?' nudge':''}" id="wdk" aria-label="Draw a card"><span class="uc back u2"></span><span class="uc back u1"></span><span class="uc back"></span><em>${G.d.length}</em></button>
      <div class="wdisc">${G.disc.slice(-3,-1).map((c,i)=>wcHTML({...c,id:c.id+'u'},'tabindex="-1"','un u'+i)).join('')}${wcHTML(top(),'tabindex="-1"','tp')}</div>
      <div class="wcol"><span class="ring" style="--uc:${WCOL[G.col]}"></span><b>${WNAME[G.col]}</b><em>${G.dir>0?'↻ clockwise':'↺ reversed'}</em></div></div>
     <div class="status">${G.over?'':mine&&busy?(noM?'No match, passing':'&nbsp;'):you?(drew?'Play it or pass':G.hands[0].some(can)?'Your turn: fling a card':'No match. Pull from the deck'):`${G.names[G.turn]}’s turn`}</div>
     <div class="whand${you?' mine':''}" style="--st:${Math.min(56,(Math.min(R.clientWidth,520)-84)/Math.max(1,hand.length-1)).toFixed(1)}px">${hand.map(c=>wcHTML(c,'',you&&can(c)&&(!drew||drew===c.id)?'ok':'')).join('')}</div>
     <div class="wact">${you&&drew?'<button class="btn alt" id="wpass">Pass</button>':''}</div>`;
    if(H&&H.c){const e=R.querySelector(`.whand [data-id="${H.id}"]`);if(e)e.style.visibility='hidden'}armDeck();const ps=$('#wpass');if(ps)ps.onclick=()=>{drew=null;advance()};}
  function settle(p,c){if(G.hands[p].length===1)toast(`${G.names[p]}: last card!`,1400);
    if(!G.hands[p].length){G.over=true;if(p===0){sc.you++;buzz('win');confetti(70)}else{sc.phone++;buzz('bad')}LS.set('wild_sc',sc);render();later(()=>endModal(p===0?'You win!':`${G.names[p]} wins`,p===0?'You played every card.':'Better luck next hand.',newGame),700);return true}
    return false}
  function effects(c){let skip=0;if(c.v==='S')skip=1;else if(c.v==='R'){if(n===1)skip=1;else G.dir*=-1}else if(c.v==='D'||c.v==='F'){const v=nxt(),k=c.v==='D'?2:4;const from=deckEl().getBoundingClientRect(),cards=take(v,k);if(v===0){busy=true;flipCards(R,()=>render(),Object.fromEntries(cards.map(x=>[x.id,from])));toast(`You draw ${k}`,1100);return 1}const to=chip(v)&&chip(v).getBoundingClientRect();for(let i=0;i<k;i++)setTimeout(()=>ghostFly(from,to,'uc back',from.width),i*80);toast(`${G.names[v]} draws ${k}`,1100);skip=1}return skip}
  // the card lands first, then whatever it does happens, then it's the next player's turn
  function play(p,c,col){const from=p===0?null:chip(p).getBoundingClientRect(),fl=fling;fling=null;busy=true;G.hands[p]=G.hands[p].filter(x=>x.id!==c.id);G.disc.push(c);G.col=c.c===4?col:c.c;drew=null;
    if(RM||p===0&&!fl)flipCards(R,()=>render());else{const m=fl||(()=>{const[x,y]=mid(from);return liveCard(78,113,front(c,78),bk(78),{x,y,s:.5})})();render();const d=R.querySelector('.wdisc .uc.tp'),q=d.getBoundingClientRect(),[x,y]=mid(q);d.style.visibility='hidden';m.stiff({x:[210,22],y:[210,22],f:[150,17]});if(!fl)m.v.k=5;m.to({x,y,s:q.width/m.w,r:0,k:0,f:180});setTimeout(()=>{d.style.visibility='';anim(d,[{transform:'scale(1.1)'},{transform:'none'}],{duration:SPR.pop.d,easing:SPR.pop.e});m.kill()},fl?290:420)}
    if(p===0)buzz('tap');later(()=>{if(p===0)buzz('ok');if(settle(p,c))return;const sk=effects(c);G.turn=nxt(1+sk);busy=false;flipCards(R,()=>render());later(botTurn,850)},RM?0:440)}
  function advance(){G.turn=nxt(1);render();later(botTurn,650)}
  function youPlay(id){if(busy||G.over||G.turn!==0)return;const c=G.hands[0].find(x=>x.id===id);if(!c)return;if(!can(c)||(drew&&drew!==id)){const el=R.querySelector(`[data-id="${id}"]`);shakeEl(el,5);buzz('bad');return}
    if(c.c===4){showModal(`<h2>Pick a color</h2><div class="cpick">${WCOL.map((h,i)=>`<button data-m="c${i}" style="background:${h}" aria-label="${WNAME[i]}"><span>${WNAME[i]}</span></button>`).join('')}</div>`,Object.fromEntries([0,1,2,3].map(i=>['c'+i,()=>{closeModal();play(0,c,i)}])));if(fling){fling.to({x:innerWidth/2,y:Math.max(90,innerHeight*.17),s:1.2,k:0,r:0});const w=setInterval(()=>{if(!fling)return clearInterval(w);if(modal.hidden){clearInterval(w);fling.kill();fling=null;const e=R.querySelector(`.whand [data-id="${c.id}"]`);if(e)e.style.visibility=''}},120)}return}
    play(0,c)}
  function armDeck(){const k=deckEl();if(G.turn!==0||G.over||drew||busy||!G.d.length)return;if(RM){k.onclick=()=>youDraw();return}const nx=G.d[G.d.length-1];pullCard(k,{w:92,h:133,face:front(nx,92),back:bk(92),to:()=>{const w=R.querySelector('.whand').getBoundingClientRect();return[innerWidth/2,w.top-24]}}).then(c=>{if(R.isConnected&&G.turn===0&&!busy&&!drew)youDraw(c);else c.kill()})}
  function youDraw(lc){if(busy||G.over||G.turn!==0||drew){if(lc)lc.kill();return}const from=deckEl().getBoundingClientRect(),got=take(0,1)[0];if(!got){if(lc)lc.kill();advance();return}
    const ok=can(got);if(ok)drew=got.id;else busy=noM=true;
    if(lc){render();const e=R.querySelector(`.whand [data-id="${got.id}"]`);e.style.visibility='hidden';setTimeout(()=>{const[x,y]=mid(e.getBoundingClientRect());lc.to({x,y,s:72/lc.w})},ok?120:260);setTimeout(()=>{e.style.visibility='';lc.kill()},ok?420:560)}else flipCards(R,()=>render(),{[got.id]:from});
    if(!ok)later(()=>{busy=noM=false;advance()},lc?1150:850)}
  function botTurn(){if(G.over||G.turn===0)return;const p=G.turn,h=G.hands[p],nextLow=G.hands[nxt()].length<=2;
    let opts=h.filter(can);const pick=()=>{const counts=[0,0,0,0];h.forEach(c=>{if(c.c<4)counts[c.c]++});const best=counts.indexOf(Math.max(...counts));
      let o=opts.filter(c=>c.c!==4);if(o.length){if(nextLow){const a=o.filter(c=>typeof c.v!=='number');if(a.length)return a[0]}o.sort((a,b)=>(b.c===best)-(a.c===best)||(typeof a.v==='number'?0:1)-(typeof b.v==='number'?0:1));return o[0]}
      const w=opts.filter(c=>c.v==='W');return w[0]||opts[0]};
    if(opts.length){const c=pick(),counts=[0,0,0,0];h.forEach(x=>{if(x.c<4&&x.id!==c.id)counts[x.c]++});play(p,c,counts.indexOf(Math.max(...counts)));return}
    const from=deckEl().getBoundingClientRect(),got=take(p,1)[0];ghostFly(from,chip(p)&&chip(p).getBoundingClientRect(),'uc back',from.width);render();
    if(got&&can(got)){later(()=>{const counts=[0,0,0,0];h.forEach(x=>{if(x.c<4)counts[x.c]++});play(p,got,counts.indexOf(Math.max(...counts)))},500)}else later(advance,450)}
  /* touch a card and it lifts and bows under your finger. Slide sideways to flick through the hand, up to pull one out, and let go to throw it on the pile */
  let H=null;const front=(c,w=72)=>`<div class="uc ghost${c.c===4?' wild':''}" style="--w:${w}px;--uc:${c.c===4?'#1f1d1a':WCOL[c.c]}"><span class="uo">${c.c===4?'<i class="q"></i>':''}<b>${wLabel(c)}</b></span><small>${wLabel(c)||'W'}</small></div>`,bk=(w=72)=>`<div class="uc back ghost" style="--w:${w}px"></div>`;
  const drop=(back)=>{if(!H)return;const h=H;H=null;removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',cx);if(h.c){const e=R.querySelector(`.whand [data-id="${h.id}"]`);if(back&&e){const[x,y]=mid(e.getBoundingClientRect());h.c.stiff({k:[250,10]});h.c.to({x,y,s:1,r:0,k:0});setTimeout(()=>{e.style.visibility='';h.c.kill()},RM?0:230)}else{h.c.kill();if(e)e.style.visibility=''}}};
  const pick=(id,e)=>{const el=R.querySelector(`.whand [data-id="${id}"]`),c=G.hands[0].find(x=>x.id===id);if(!el||!c)return;const r=el.getBoundingClientRect(),[x,y]=mid(r);H.id=id;H.ox=x;H.oy=y;H.c=liveCard(72,104.4,front(c),bk(),{x,y,f:180});el.style.visibility='hidden';H.c.stiff({x:[420,32],y:[420,32]});H.c.to({s:1.34,y:y-34});buzz('tap')};
  const mv=e=>{if(!H||e.pointerId!==H.pid)return;const t=performance.now(),dx=e.clientX-H.x,dy=e.clientY-H.y,dt=Math.max(8,t-H.t)/1000;H.vx=H.vx*.55+(e.clientX-H.lx)/dt*.45;H.vy=H.vy*.55+(e.clientY-H.ly)/dt*.45;H.lx=e.clientX;H.ly=e.clientY;H.t=t;if(Math.hypot(dx,dy)>8)H.moved=true;if(!H.c)return;
    if(!H.out&&dy>-30&&Math.abs(dx)>14){const q=document.elementsFromPoint(e.clientX,Math.min(e.clientY,H.y)).find(z=>z.closest&&z.closest('.whand .uc')),el=q&&q.closest('.whand .uc');if(el&&el.dataset.id!==H.id){const o=R.querySelector(`.whand [data-id="${H.id}"]`);if(o)o.style.visibility='';H.c.kill();H.c=null;pick(el.dataset.id,e);H.x=e.clientX;H.y=Math.max(H.y,e.clientY);return}}
    if(dy<-30)H.out=true;H.c.to({x:H.ox+dx,y:H.oy-34+Math.min(0,dy),r:Math.max(-20,Math.min(20,H.vx/60)),k:Math.max(-1.5,Math.min(1.5,-dy/95+H.vy/1600))})};
  const up=e=>{if(!H||e.pointerId!==H.pid)return;const h=H,dy=e.clientY-h.y,c=G.hands[0].find(x=>x.id===h.id);if(!c||!h.c)return drop(true);const go=!h.moved||dy<-46||h.vy<-520;if(!go)return drop(true);if(G.turn!==0||G.over||busy)return drop(true);if(!can(c)||drew&&drew!==c.id){buzz('bad');h.c.to({r:9});setTimeout(()=>drop(true),90);return}
    const el=R.querySelector(`.whand [data-id="${c.id}"]`);fling=h.c;H=null;removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',cx);if(el)el.style.visibility='hidden';youPlay(c.id)};
  const cx=e=>{if(H&&e.pointerId===H.pid)drop(true)};
  R.addEventListener('pointerdown',e=>{const b=e.target.closest('.whand .uc');if(!b||H||e.button>0)return;e.preventDefault();if(b.hasPointerCapture&&b.hasPointerCapture(e.pointerId))b.releasePointerCapture(e.pointerId);if(RM){youPlay(b.dataset.id);return}H={pid:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t:performance.now(),vx:0,vy:0};pick(b.dataset.id,e);addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',cx)});
  const c0=cleanup;cleanup=()=>{if(H)drop();clearCards();c0&&c0()};
  $('#wn').onclick=e=>{const b=e.target.closest('button');if(!b||+b.dataset.n===n)return;n=+b.dataset.n;LS.set('wild_n',n);$('#wn').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));setTimeout(newGame,200)};
  newGame();
}

/* ---------- BLACKJACK ---------- */
function Blackjack(){let bank=LS.get('bj_bank',1000),bet=LS.get('bj_bet',25),shoe=[],P=[],D=[],phase='bet',msg='',nid=0,doubled=false;
  setTop('Blackjack',null);
  app.innerHTML=`<div class="hud"><div class="chip"><small>Bank</small><b id="bk">${bank}</b></div><div class="chip"><small>Bet</small><b id="bt">${bet}</b></div></div>
  <div class="felt" id="felt" data-noswipe><button class="shoe" id="shoe" aria-label="Pull a card"><i class="pc bk"></i><i class="pc bk"></i><i class="pc bk"></i></button><div class="bjz"><small>${pawn(3,'',true)}DEALER <span id="dv"></span></small><div class="bjh" id="dh"></div></div>
   <div class="bjmsg" id="bm">Blackjack pays 3 to 2</div><div class="bjz"><div class="bjh" id="ph"></div><small>${pawn(0,'',false)}YOU <span id="pv"></span></small></div></div>
  <div class="bjc" id="bc"></div>`;
  const F=$('#felt');
  const newShoe=()=>{shoe=[];for(let k=0;k<6;k++)for(let s=0;s<4;s++)for(let r=1;r<=13;r++)shoe.push({s,r});shuffle(shoe)};newShoe();
  const val=h=>{let t=0,a=0;h.forEach(c=>{if(!c.up)return;t+=c.r===1?11:Math.min(10,c.r);if(c.r===1)a++});while(t>21&&a){t-=10;a--}return t};
  const soft=h=>{let t=0,a=0;h.forEach(c=>{t+=c.r===1?11:Math.min(10,c.r);if(c.r===1)a++});while(t>21&&a){t-=10;a--}return a>0&&t<=21};
  const draw=(up=true)=>{if(shoe.length<52)newShoe();const c=shoe.pop();return{...c,up,id:'b'+nid++}};
  const big=c=>pcHTML({...c,up:true},'style="--cw:150px"'),bigB='<div class="pc bk" style="--cw:150px"></div>';
  // your total stays a secret until you've looked at your cards
  const pts=()=>{$('#pv').textContent=!P.length?'':P.some(c=>c.hid&&!c.seen)?'?':val(P)+(soft(P)&&val(P)<21?' (soft)':'')};
  let pull=null;const show=()=>P.forEach(c=>c.hid=false);
  function armShoe(){if(shoe.length<52)newShoe();const c=shoe[shoe.length-1],k=$('#shoe');k.classList.add('live');pull=pullCard(k,{w:150,h:210,face:big(c),back:bigB,to:()=>{const r=F.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height*.5]}});pull.then(lc=>{k.classList.remove('live');if(!F.isConnected||phase!=='play'){lc.kill();return}hit(lc)})}
  function hit(lc){phase='wait';show();const c=draw();P.push(c);render();const e=F.querySelector(`[data-id="${c.id}"]`),t=RM?0:lc?330:0;if(lc){e.getAnimations().forEach(a=>a.cancel());e.style.visibility='hidden';later(()=>{const q=e.getBoundingClientRect(),[x,y]=mid(q);lc.to({x,y,s:q.width/lc.w})},RM?0:120);later(()=>{e.style.visibility='';lc.kill()},RM?0:430)}
    later(()=>{if(val(P)>21){D.forEach(c=>c.up=true);render();settle('Bust! Over 21.',0)}else if(val(P)===21){phase='dealer';render();later(dealerPlay,300)}else{phase='play';render()}},lc?t+180:RM?0:420)}
  function render(){const sh=$('#shoe').getBoundingClientRect();flipCards(F,()=>{
      $('#dh').innerHTML=D.map(c=>pcHTML(c)).join('');$('#ph').innerHTML=P.map(c=>pcHTML(c.hid?{...c,up:false}:c)).join('');
      $('#dv').textContent=D.length?val(D)+(D.some(c=>!c.up)?' + ?':''):'';pts();$('#bm').textContent=msg},
      Object.fromEntries([...P,...D].filter(c=>!F.querySelector(`[data-id="${c.id}"]`)).map(c=>[c.id,sh])));
    if(phase==='play'){const el=[...$('#ph').children];P.forEach((c,k)=>{if(c.hid)peekOn(el[k],{w:150,h:210,face:()=>big(c),back:bigB,keep:1,seen:f=>{c.seen=true;if(f){c.hid=false;el[k].classList.remove('bk');if(isRed(c.s))el[k].classList.add('rd');el[k].innerHTML=pcHTML(c).replace(/^<div[^>]*>|<\/div>$/g,'');el[k].onpointerdown=null}pts()}})});armShoe()}
    swap($('#bk'),bank);swap($('#bt'),bet);LS.set('bj_bank',bank);LS.set('bj_bet',bet);
    const C=$('#bc');
    if(phase==='bet')C.innerHTML=`<div class="chips">${[5,25,100,500].map(v=>`<button class="pchip" data-v="${v}" style="--pc:${{5:'#ff6f59',25:'#2bb3a3',100:'#22305e',500:'#7b4ba0'}[v]}">${v}</button>`).join('')}</div><div class="two"><button class="btn alt" data-a="clear">Clear</button><button class="btn" data-a="deal">Deal</button></div>`;
    else if(phase==='play')C.innerHTML=`<div class="two" style="grid-template-columns:repeat(${P.length===2&&bank>=bet?3:2},minmax(0,1fr))"><button class="btn" data-a="hit">Hit</button><button class="btn alt" data-a="stand">Stand</button>${P.length===2&&bank>=bet?'<button class="btn alt" data-a="dbl">Double</button>':''}</div>`;
    else if(phase==='dealer'||phase==='wait')C.innerHTML='';else C.innerHTML=`<button class="btn" data-a="next">Next hand</button>`}
  function settle(res,mult){phase='done';show();msg=res;bank+=Math.round(bet*mult);if(mult>1)buzz('win');else if(mult===1)buzz('tap');else buzz('bad');if(mult>2)confetti(50);render();
    if(bank<=0&&!(mult>0))later(()=>showModal('<h2>Out of chips</h2><p>The house spots you 500 more. Good luck!</p><button class="btn" data-m="k">Thanks</button>',{k:()=>{closeModal();bank=500;bet=25;phase='bet';msg='Place your bet';P=[];D=[];render()}}),900)}
  function dealerPlay(){msg='Dealer’s turn';D.forEach(c=>c.up=true);render();const step=()=>{if(val(D)<17){D.push(draw());render();later(step,720);return}
      const p=val(P),d=val(D),pay=doubled?2:1;if(d>21)settle('Dealer busts. You win!',1+pay);else if(p>d)settle('You win!',1+pay);else if(p===d)settle('Push. Bet returned.',1);else settle('Dealer wins.',0)};later(step,700)}
  F.parentElement.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-v]');if(!b||!app.contains(b))return;const a=b.dataset.a;
    if(b.dataset.v){if(phase!=='bet')return;const v=+b.dataset.v;if(bet+v>bank){shakeEl(b,5);buzz('bad');return toast('Not enough in the bank')}bet+=v;msg='';render();anim(b,[{transform:'translateY(0)'},{transform:'translateY(-8px)'},{transform:'none'}],{duration:260,easing:'ease-out'});return}
    if(a==='clear'){bet=0;render()}
    else if(a==='deal'){if(bet<=0||bet>bank){shakeEl(b,5);buzz('bad');return toast(bet<=0?'Place a bet first':'Bet is more than your bank')}bank-=bet;doubled=false;P=[];D=[];msg='';phase='wait';
      const seq=[()=>P.push({...draw(),hid:!RM}),()=>D.push(draw()),()=>P.push({...draw(),hid:!RM}),()=>D.push(draw(false))];seq.forEach((f,i)=>later(()=>{f();if(i===3){phase='play';msg='Bend a card to peek'}render();if(i===3){if(val(P)===21){show();D.forEach(c=>c.up=true);render();val(D)===21?settle('Both blackjack. Push.',1):settle('Blackjack! Paid 3 to 2',2.5)}}},i*300));render()}
    else if(a==='hit'){if(phase!=='play')return;if(RM)hit();else pull.go()}
    else if(a==='stand'){show();phase='dealer';render();later(dealerPlay,RM?0:480)}
    else if(a==='dbl'){show();bank-=bet;doubled=true;P.push(draw());phase='dealer';render();if(val(P)>21){D.forEach(c=>c.up=true);settle('Bust on the double.',0)}else later(dealerPlay,650)}
    else if(a==='next'){phase='bet';P=[];D=[];msg='Place your bet';if(bet>bank)bet=Math.min(25,bank);render()}});
  const c0=cleanup;cleanup=()=>{clearCards();c0&&c0()};msg='Place your bet';render();
}
