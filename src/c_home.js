
/* ---------- HOME ---------- */
function sceneSVG(){let seed=11;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;const G=780;
  let far='',x=-10;while(x<410){const w=26+r()*34,h=250+r()*190;far+=`<rect x="${x.toFixed(1)}" y="${(G-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h}"/>`;x+=w+3}
  let near='',wins='',lit='',tw='';x=-6;let k=0;
  while(x<410){const w=44+r()*40,h=190+r()*250,y=G-h;near+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h}"/>`;
    if((k===2||k===5)){const cx=x+w*.5;tw+=`<g class="ik"><rect x="${cx-14}" y="${y-38}" width="28" height="26" rx="2"/><path d="M${cx-17} ${y-38}l17-13 17 13z"/><rect x="${cx-11}" y="${y-12}" width="3" height="12"/><rect x="${cx+8}" y="${y-12}" width="3" height="12"/></g><path class="kr" d="M${cx-14} ${y-28}h28v2h-28z"/>`}
    for(let wy=y+12;wy<G-14;wy+=15)for(let wx=x+7;wx<x+w-9;wx+=11){const q=r();if(q<.1)lit+=`<rect x="${wx.toFixed(1)}" y="${wy}" width="5.5" height="8"/>`;else if(q<.66)wins+=`<rect x="${wx.toFixed(1)}" y="${wy}" width="5.5" height="8"/>`}
    x+=w+4;k++}
  const pig=(px,py,f)=>`<g transform="translate(${px} ${py}) scale(${f?-1.3:1.3} 1.3)"><ellipse class="ik" cx="0" cy="0" rx="7" ry="4.6"/><circle class="ik" cx="6" cy="-4.5" r="3.2"/><path class="tx" d="M9 -4.5l3 1-3 1z"/><path class="ik" d="M-7 0l-4 2 5 .5z"/></g>`;
  return`<svg viewBox="0 0 400 860" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g filter="url(#ink)">
   <circle class="tx" cx="336" cy="112" r="34"/>
   <g class="i2" opacity=".32">${far}</g>
   <path class="st" style="stroke-width:1.8" d="M-10 372 Q190 432 410 358"/>${pig(70,394)}${pig(118,406,1)}${pig(250,400)}
   <g class="ik">${near}</g>${tw}<g class="kr">${wins}</g><g class="tx">${lit}</g>
   <rect class="ik" x="0" y="${G}" width="400" height="90"/><path d="M0 ${G+40}h400" style="stroke:var(--kraft);stroke-width:3;stroke-dasharray:22 16"/>
   <g transform="translate(26 0)"><rect class="ik" x="0" y="${G-130}" width="6" height="130"/><path class="ik" d="M-12 ${G-130}h30l-6-13h-18z"/><circle class="tx" cx="3" cy="${G-125}" r="4.5"/></g>
   <g transform="translate(230 ${G-26}) scale(1.4)"><path class="tx" d="M4 18v-9q0-4 4-5l10-2 8-8h30l9 9q12 1 14 6v9z" style="stroke:var(--ink);stroke-width:2.2"/><path class="kr" d="M30 -1h24l6 7h-34z"/><rect class="ik" x="36" y="-10" width="14" height="5" rx="1"/><circle class="ik" cx="20" cy="18" r="6"/><circle class="ik" cx="62" cy="18" r="6"/><circle class="kr" cx="20" cy="18" r="2.2"/><circle class="kr" cx="62" cy="18" r="2.2"/></g>
  </g></svg>`}
function passHTML(F){return`<a class="pass mag" href="#flight" id="pass"><div><small>FROM</small><b>${esc(F.from||'—')}</b></div><div class="pm"><svg viewBox="0 0 200 28" preserveAspectRatio="none"><path d="M4 22Q100 -6 196 22" fill="none" stroke="rgb(239 231 214/.45)" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/><g id="pplane"><path d="${PLANE}" fill="#e2b23e" transform="scale(.8)"/></g></svg></div><div class="pr"><small>TO</small><b>${esc(F.to||'—')}</b></div><div class="pf"><span id="plbl"></span><b id="pcd"></b></div></a>`}
function updPass(F){const f=fi(F,Date.now()),l=$('#plbl'),c=$('#pcd'),pl=$('#pplane');if(!l)return;
  swap(l,f.s==='pre'?'Takeoff in':f.s==='air'?`Landing in · ${Math.round(f.p*100)}%`:f.s==='done'?`Landed in ${F.to||'town'}`:'Check your times');
  c.textContent=f.s==='pre'?hms(f.until):f.s==='air'?hms(f.left):f.s==='done'?'Welcome!':'—';
  const t=Math.min(1,Math.max(0,f.p)),u=1-t,x=u*u*4+2*u*t*100+t*t*196,y=u*u*22+2*u*t*(-6)+t*t*22,ang=Math.atan2(2*u*(-28)+2*t*28,2*u*96+2*t*96)*180/Math.PI;pl.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})`)}
function addFlight(after){const n=Math.round(Date.now()/300000)*300000,F=LS.get('flight',null)||{from:'',to:'',depL:toInput(n+3600000),arrL:toInput(n+4*3600000)};
  showModal(`<h2>Your flight</h2><p>Times as printed on your ticket, local to each airport.</p><form class="form" id="nf" autocomplete="off"><div class="two"><label>From<input id="nfrom" maxlength="3" placeholder="SLC" value="${esc(F.from)}" autocapitalize="characters" spellcheck="false"><small id="nza"></small></label><label>To<input id="nto" maxlength="3" placeholder="JFK" value="${esc(F.to)}" autocapitalize="characters" spellcheck="false"><small id="nzb"></small></label></div><label>Takeoff<input type="datetime-local" id="ndep" value="${esc(F.depL)}"></label><label>Landing<input type="datetime-local" id="narr" value="${esc(F.arrL)}"></label></form><button class="btn" data-m="s">Save flight</button><button class="btn alt" data-m="c">Cancel</button>`,
  {s:()=>{const nf={from:$('#nfrom').value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3),to:$('#nto').value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3),depL:$('#ndep').value,arrL:$('#narr').value,set:true};
      if(!nf.depL||!nf.arrL){shakeEl(modal.firstElementChild);buzz('bad');return toast('Add takeoff and landing times')}
      if(fi(nf,Date.now()).s==='bad'){shakeEl(modal.firstElementChild);buzz('bad');return toast('Landing is before takeoff')}
      LS.set('flight',nf);closeModal();buzz('ok');after&&after()},c:closeModal});
  const zl=(i,o)=>{const v=$(i).value.toUpperCase(),z=tzOf(v);$(o).textContent=v.length<3?'':z?tzCity(z)+' time':'Unknown code, uses phone time'};
  $('#nf').addEventListener('input',()=>{zl('#nfrom','#nza');zl('#nto','#nzb')});$('#nf').addEventListener('submit',e=>e.preventDefault());zl('#nfrom','#nza');zl('#nto','#nzb')}
function shortcuts(card,g){buzz('ok');const b=bestOf(g.id);
  openMenu(card,`<small>${esc(g.n.toUpperCase())}</small><button data-a="play"><span>Play</span>›</button>${RESETS[g.id]?'<button data-a="reset"><span>Start fresh</span>↺</button>':''}<button data-a="best"><span>${b||'No score yet'}</span></button>`,
   {play:()=>{closeMenu();location.hash=g.id},reset:()=>{closeMenu();RESETS[g.id]();toast('Fresh start');location.hash=g.id},best:closeMenu},'left')}
const RESETS={solitaire:()=>LS.set('sol',null),sudoku:()=>LS.set('sudoku',null),words:()=>LS.set('ws',null),wordle:()=>LS.set('wordle',null),g2048:()=>LS.set('g2048',null),ttt:()=>LS.set('ttt',null),four:()=>LS.set('four',null),dots:()=>LS.set('dots',null),heist:()=>LS.set('g_heist',null),boom:()=>LS.set('g_boom',null),life:()=>LS.set('g_life',null),hex:()=>LS.set('g_hex',null)};
let fromGame=null;
function Home(){topb.hidden=true;document.body.classList.add('home');const scn=$('#scene');if(!scn.firstChild)scn.innerHTML=sceneSVG();const sv=scn.firstChild;const F=LS.get('flight',null),hasF=!!(F&&F.set&&F.depL),last=LS.get('last',null);let cat=LS.get('cat','all'),q='';
  app.innerHTML=`<header class="hdr" id="hdr"><span></span><h1>Travel Games</h1><div class="cap"><button id="mn" aria-label="Menu" data-quiet="1">${svgI('more')}</button><i></i><button id="rg" aria-label="Surprise me">${svgI('dice')}</button></div></header>
  <div class="bigt" id="bigt">Travel<br>Games<small>A POCKET ARCADE · NO WI-FI NEEDED</small></div>
  ${hasF?passHTML(F):''}
  ${last&&GMAP[last]?`<a class="cont mag" href="#${last}">${gicon(last)}<div><small>PICK UP WHERE YOU LEFT OFF</small><b>${GMAP[last].n}</b></div><i>›</i></a>`:''}
  <div class="shead"><h2 id="sh">All games</h2><span id="cnt"></span></div>
  <div class="gcards" id="gc">${GAMES.map(g=>`<a class="gc mag" href="#${g.id}" data-g="${g.id}" data-c="${g.c}" draggable="false">${gicon(g.id).replace('<svg ','<svg class="gi" ')}<div><b>${g.n}</b><small>${g.s}</small>${bestOf(g.id)?`<em>${bestOf(g.id)}</em>`:''}</div></a>`).join('')}<div class="empty" id="none" hidden>No games match.</div></div>
  ${hasF?'':`<button class="addf" id="addf">${svgI('plane')}Flying soon? Add your flight</button>`}
  <p class="foot">Hold a game for shortcuts · swipe sideways to switch categories</p>
  <nav class="pill" id="pill"><div class="seg" id="cats">${CATS.map(([k,n])=>`<button data-c="${k}" class="${k===cat?'on':''}">${n}</button>`).join('')}</div><input id="q" type="search" placeholder="Search games" aria-label="Search games" enterkeyhint="search"><button class="sbtn" id="sb" aria-label="Search">${svgI('search')}</button></nav>`;
  const gc=$('#gc'),cards=[...gc.querySelectorAll('.gc')],pill=$('#pill'),qi=$('#q');
  if(fromGame){const t=gc.querySelector(`[data-g="${fromGame}"] .gi`);if(t)t.style.viewTransitionName='gicon';fromGame=null}
  function filter(animate){const first=animate?new Map(cards.map(c=>[c,c.getBoundingClientRect()])):null;let n=0;
    cards.forEach(c=>{const m=q?GMAP[c.dataset.g].n.toLowerCase().includes(q):cat==='all'||c.dataset.c.split(' ').includes(cat);c.hidden=!m;if(m)n++});
    $('#none').hidden=n>0;swap($('#sh'),q?'Search':CATS.find(c=>c[0]===cat)[1]+(cat==='all'?' games':''));swap($('#cnt'),n+(n===1?' game':' games'));
    if(!first||RM)return;cards.forEach(c=>{if(c.hidden)return;const a=first.get(c),b=c.getBoundingClientRect();
      if(!a.width){anim(c,[{opacity:0,transform:'scale(.88)',filter:'blur(5px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:SPR.pop.d,easing:SPR.pop.e,delay:Math.min(120,(b.top-gc.getBoundingClientRect().top)/6)});return}
      const dx=a.left-b.left,dy=a.top-b.top;if(dx||dy)anim(c,[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:SPR.glide.d,easing:SPR.glide.e})})}
  filter(false);
  const setCat=k=>{if(k===cat)return;cat=k;LS.set('cat',k);const s=$('#cats');s.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.c===k));placeSeg(s,true);const on=s.querySelector('.on');if(on)on.scrollIntoView({behavior:RM?'auto':'smooth',inline:'nearest',block:'nearest'});filter(true)};
  $('#cats').onclick=e=>{const b=e.target.closest('button');if(b)setCat(b.dataset.c)};
  // search grows out of the pill
  $('#sb').onclick=()=>{const open=!pill.classList.contains('search'),w0=pill.offsetWidth;pill.classList.toggle('search',open);$('#sb').innerHTML=svgI(open?'close':'search');
    anim(pill,{width:[w0+'px',pill.offsetWidth+'px']},{duration:SPR.glide.d,easing:SPR.glide.e});blurIn($('#sb'));
    if(open){qi.value='';qi.focus()}else{q='';filter(true);requestAnimationFrame(()=>placeSeg($('#cats'),false))}};
  qi.oninput=()=>{q=qi.value.trim().toLowerCase();filter(true)};
  // swipe between categories
  {let sx=0,sy=0,tr=false;gc.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;tr=true});
   gc.addEventListener('pointerup',e=>{if(!tr)return;tr=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6&&!q){const i=CATS.findIndex(c=>c[0]===cat),j=Math.max(0,Math.min(CATS.length-1,i+(dx<0?1:-1)));if(j!==i){buzz('tap');setCat(CATS[j][0])}}})}
  // hold a card for shortcuts
  {let ht=null,held=false;gc.addEventListener('pointerdown',e=>{const c=e.target.closest('.gc');if(!c)return;held=false;c.classList.add('pressed');ht=setTimeout(()=>{held=true;c.classList.remove('pressed');shortcuts(c,GMAP[c.dataset.g])},480)});
   const clr=()=>{clearTimeout(ht);gc.querySelectorAll('.pressed').forEach(c=>c.classList.remove('pressed'))};['pointerup','pointercancel','pointerleave'].forEach(t=>gc.addEventListener(t,clr));
   gc.addEventListener('pointermove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>6)clr()});gc.addEventListener('click',e=>{if(held){e.preventDefault();held=false}});gc.addEventListener('contextmenu',e=>e.preventDefault())}
  // collapsing title
  const hdr=$('#hdr'),bigt=$('#bigt'),onScroll=()=>{const y=scrollY;hdr.classList.toggle('mini',y>70);hdr.style.setProperty('--hp',Math.min(1,Math.max(0,(y-24)/76)).toFixed(3));const p=Math.min(1,y/90);bigt.style.transform=`scale(${1-p*.18})`;bigt.style.opacity=1-p*.9;if(!RM)sv.style.transform=`translateY(${(-Math.min(70,y*.1)).toFixed(1)}px) scale(${(1+Math.min(.05,y/6000)).toFixed(4)})`};addEventListener('scroll',onScroll,{passive:true});onScroll();
  // menu grows out of the ••• button
  $('#mn').onclick=e=>{buzz('tap');openMenu(e.currentTarget,`<button data-a="hap"><span>Haptics</span><i class="sw ${HAP?'on':''}" id="hsw"><b></b></i></button><button data-a="fl"><span>${hasF?'Flight countdown':'Add your flight'}</span>✈</button><button data-a="pk"><span>Packing checklist</span>✓</button><hr><button data-a="rg"><span>Surprise me</span>⚄</button>`,
   {hap:()=>{HAP=!HAP;LS.set('hap',HAP);toggleSwitch($('#hsw'),HAP);buzz('ok')},fl:()=>{closeMenu();if(hasF)location.hash='flight';else addFlight(()=>route())},pk:()=>{closeMenu();location.hash='pack'},rg:()=>{closeMenu();randomGame()}})};
  $('#rg').onclick=randomGame;
  const af=$('#addf');if(af)af.onclick=()=>addFlight(()=>{route();requestAnimationFrame(()=>{const p=$('#pass');if(p){p.style.transformOrigin='50% 0';anim(p,[{transform:'scale(.6)',opacity:0,filter:'blur(8px)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:SPR.pop.d,easing:SPR.pop.e})}})});
  let pi=null;if(hasF){updPass(F);pi=setInterval(()=>updPass(F),1000)}
  cleanup=()=>{clearInterval(pi);removeEventListener('scroll',onScroll);closeMenu()};
}
function randomGame(){const g=GAMES[rand(GAMES.length)];toast(g.n,900);location.hash=g.id}
