<script>
{
const $=s=>document.querySelector(s);
const rand=n=>Math.random()*n|0;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('tg_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('tg_'+k,JSON.stringify(v))}catch(e){}}};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const app=$('#app'),topb=$('.top'),ttl=$('#ttl'),tiEl=$('#ti'),act=$('#act'),modal=$('#modal'),toastEl=$('#toast');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const fmt=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
let onKey=null,cleanup=null,actFn=null,tt,TM=[],lastStatus='',curRoute=null;
const later=(fn,ms)=>{TM.push(setTimeout(fn,ms))};

/* ---------- SPRINGS (real spring physics sampled into CSS linear()) ---------- */
const LIN=CSS.supports&&CSS.supports('transition-timing-function','linear(0, 1)');
function spring(k,c){let x=0,v=0,t=0;const dt=1/240,pts=[0];while(t<1.2){const a=-k*(x-1)-c*v;v+=a*dt;x+=v*dt;t+=dt;pts.push(x);if(t>.08&&Math.abs(x-1)<.002&&Math.abs(v)<.02)break}
  const n=Math.min(48,pts.length-1),s=[];for(let i=0;i<=n;i++)s.push(+pts[Math.round(i*(pts.length-1)/n)].toFixed(4));s[s.length-1]=1;
  return{e:LIN?`linear(${s.join(',')})`:'cubic-bezier(.2,.9,.25,1.1)',d:Math.round(t*1000)}}
const SPR={snap:spring(620,40),pop:spring(520,28),glide:spring(400,22),soft:spring(300,30)};
document.documentElement.style.setProperty('--spr',SPR.glide.e);document.documentElement.style.setProperty('--sprd',SPR.glide.d+'ms');
const anim=(el,kf,o)=>el&&!RM&&el.animate?el.animate(kf,o):null;
const blurIn=el=>anim(el,[{opacity:0,filter:'blur(4px)',transform:'scale(.93)'},{opacity:1,filter:'blur(0)',transform:'none'}],{duration:SPR.snap.d,easing:SPR.snap.e});
function swap(el,txt){if(!el)return;txt=String(txt);if(el._sw)el._sv=txt;if(el.textContent===txt)return;if(RM||el._sw){el.textContent=txt;return}
  const a=el.animate([{opacity:1,filter:'blur(0)',transform:'scale(1)'},{opacity:0,filter:'blur(4px)',transform:'scale(.86)'}],{duration:80,easing:'ease-in'});el._sw=1;el._sv=txt;
  a.onfinish=a.oncancel=()=>{el.textContent=el._sv;el._sw=0;anim(el,[{opacity:0,filter:'blur(4px)',transform:'scale(1.12)'},{opacity:1,filter:'blur(0)',transform:'scale(1)'}],{duration:SPR.pop.d,easing:SPR.pop.e})}}
const shakeEl=(el,a=8)=>anim(el,{transform:[0,a,-a*.78,a*.55,-a*.34,a*.16,0].map(v=>`translateX(${v}px)`)},{duration:420,easing:'linear'});

/* ---------- HAPTICS ---------- */
let HAP=LS.get('hap',true),swEl=null;
const HP={tap:8,ok:[14,50,14],bad:[50,40,50],win:[20,60,20,60,90]};
// iPhone haptics work by tapping a hidden switch, which steals focus and closes the keyboard; skip it while someone is typing
const typing=()=>{const a=document.activeElement;return !!a&&(a.tagName==='TEXTAREA'||a.isContentEditable||a.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|range|color|file)$/i.test(a.type))};
function tick(){if(typing())return;if(!swEl){swEl=document.createElement('label');swEl.setAttribute('aria-hidden','true');swEl.style.cssText='position:fixed;left:-200px;top:0;width:1px;height:1px;overflow:hidden;opacity:0';swEl.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.appendChild(swEl)}swEl.click()}
function buzz(k='tap'){if(!HAP)return;const p=HP[k]||8;try{if(navigator.vibrate&&navigator.vibrate(p))return}catch(e){}
  try{tick();if(Array.isArray(p))for(let i=1;i<Math.ceil(p.length/2);i++)setTimeout(tick,i*110)}catch(e){}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button,a,.h');if(t&&!t.dataset.quiet&&!t.classList.contains('hold'))buzz('tap')},true);

/* ---------- POINTER ORIGIN, MAGNETIC, HOLD ---------- */
let lastPt=null;addEventListener('pointerdown',e=>{lastPt={x:e.clientX,y:e.clientY,t:performance.now()}},true);
const originIn=r=>(lastPt&&performance.now()-lastPt.t<1500)?[lastPt.x-r.left,lastPt.y-r.top]:[r.width/2,r.height/2];
if(FINE&&!RM){let mg=null;const rel=m=>{const t=m.style.transform;m.style.transform='';if(t)anim(m,{transform:[t,'none']},{duration:SPR.glide.d,easing:SPR.glide.e})};
  document.addEventListener('pointermove',e=>{const m=e.target.closest&&e.target.closest('.mag');if(m!==mg){if(mg)rel(mg);mg=m}if(!m)return;const r=m.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;m.style.transform=`translate(${(dx*8).toFixed(1)}px,${(dy*6).toFixed(1)}px) rotate(${(dx*1.4).toFixed(2)}deg)`})}
function startHold(b){const f=b.querySelector('.fill');if(!f)return;let a=b._a;
  if(!a||a.playState==='idle'||a.playState==='finished'){a=f.animate({transform:['scaleX(0)','scaleX(1)']},{duration:+(b.dataset.ms||900),easing:'cubic-bezier(.45,0,.55,1)',fill:'both'});b._a=a}
  a.playbackRate=1;a.play();b.classList.add('holding');buzz('tap');
  a.onfinish=()=>{if(a.playbackRate>0){b.classList.remove('holding');buzz('win');b.dispatchEvent(new Event('held'))}else{a.cancel();b._a=null}};
  const stop=()=>{['pointerup','pointercancel','keyup'].forEach(t=>removeEventListener(t,stop));b.removeEventListener('pointerleave',stop);
    if(a.playState==='running'&&a.playbackRate>0){a.playbackRate=-2.6;b.classList.remove('holding')}};
  ['pointerup','pointercancel','keyup'].forEach(t=>addEventListener(t,stop));b.addEventListener('pointerleave',stop)}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.hold');if(b){e.preventDefault();startHold(b)}});
document.addEventListener('keydown',e=>{const b=document.activeElement;if((e.key==='Enter'||e.key===' ')&&b&&b.classList&&b.classList.contains('hold')&&!e.repeat){e.preventDefault();startHold(b)}});
const holdBtn=(name,label,alt)=>`<button class="btn hold${alt?' alt':''}" data-h="${name}"><span class="fill"></span><b>${label}</b></button>`;

/* ---------- SEGMENTED CONTROLS: asymmetric elastic glide ---------- */
const segMem=new Map();
function placeSeg(seg,animate){const on=seg.querySelector(':scope>button.on'),ind=seg.querySelector(':scope>.ind');if(!ind)return;if(!on){ind.style.opacity=0;return}
  const L=on.offsetLeft,R=seg.clientWidth-(on.offsetLeft+on.offsetWidth),prev=seg._p||(seg.id&&segMem.get(seg.id));
  ind.style.left=L+'px';ind.style.right=R+'px';ind.style.opacity=1;
  if(prev&&animate!==false&&prev.L!==L&&!RM){const right=L>prev.L,lead=SPR.snap,trail=SPR.glide;
    ind.animate({left:[prev.L+'px',L+'px']},{duration:right?trail.d+70:lead.d,delay:right?45:0,easing:right?trail.e:lead.e,fill:'backwards'});
    ind.animate({right:[prev.R+'px',R+'px']},{duration:right?lead.d:trail.d+70,delay:right?0:45,easing:right?lead.e:trail.e,fill:'backwards'})}
  seg._p={L,R};if(seg.id)segMem.set(seg.id,{L,R})}
function enhanceSeg(seg){if(seg._g)return;seg._g=1;const i=document.createElement('i');i.className='ind';seg.prepend(i);placeSeg(seg);seg.addEventListener('click',()=>requestAnimationFrame(()=>placeSeg(seg,true)))}
addEventListener('resize',()=>document.querySelectorAll('.seg').forEach(s=>placeSeg(s,false)));
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;
  if(n.matches('.seg'))enhanceSeg(n);n.querySelectorAll&&n.querySelectorAll('.seg').forEach(enhanceSeg);
  const st=n.matches('.status')?n:n.querySelector&&n.querySelector('.status');if(st&&st.textContent!==lastStatus){if(lastStatus)blurIn(st);lastStatus=st.textContent}}}).observe(document.body,{childList:true,subtree:true});

/* ---------- MODAL (grows from the tapped button), TOAST, MENU ---------- */
act.onclick=()=>actFn&&actFn();
$('#back').onclick=()=>goBack();
function goBack(){if(location.hash.length>1)location.hash='';else route()}
function setTop(t,fn,label='New'){document.body.classList.remove('home');ttl.textContent=t;actFn=fn;act.textContent=label;if(fn)act.removeAttribute('data-hide');else act.dataset.hide=1;topb.hidden=false;
  const g=GMAP[location.hash.slice(1)];tiEl.innerHTML=g?gicon(g.id):'';tiEl.style.viewTransitionName=g?'gicon':''}
function toast(m,ms=1700){toastEl.textContent=m;toastEl.hidden=false;toastEl.getAnimations().forEach(a=>a.cancel());
  anim(toastEl,[{opacity:0,transform:'translate(-50%,-12px) scale(.94)',filter:'blur(5px)'},{opacity:1,transform:'translate(-50%,0) scale(1)',filter:'blur(0)'}],{duration:SPR.pop.d,easing:SPR.pop.e});
  clearTimeout(tt);tt=setTimeout(()=>{const a=anim(toastEl,[{opacity:1,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,-6px) scale(.97)'}],{duration:130,easing:'ease-in',fill:'forwards'});const done=()=>{toastEl.hidden=true;toastEl.getAnimations().forEach(x=>x.cancel())};a?a.onfinish=done:done()},ms)}
function showModal(html,binds={}){closeMenu();modal.innerHTML=`<div class="box" role="dialog" aria-modal="true">${html}</div>`;modal.hidden=false;
  modal.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>binds[b.dataset.m]&&binds[b.dataset.m]());
  modal.querySelectorAll('[data-h]').forEach(b=>b.addEventListener('held',()=>binds[b.dataset.h]&&binds[b.dataset.h]()));
  const box=modal.firstElementChild,r=box.getBoundingClientRect(),[ox,oy]=originIn(r);box.style.transformOrigin=`${ox}px ${oy}px`;
  anim(box,[{transform:'scale(.12)',opacity:0,filter:'blur(10px)'},{transform:'scale(1)',opacity:1,filter:'blur(0)'}],{duration:SPR.pop.d,easing:SPR.pop.e});
  anim(modal,{opacity:[0,1]},{duration:180,easing:'ease-out'});
  const f=modal.querySelector('button,input');f&&f.focus({preventScroll:true})}
function closeModal(){if(modal.hidden)return;if(!RM){const g=modal.cloneNode(true);g.removeAttribute('id');g.style.pointerEvents='none';document.body.appendChild(g);
    g.animate({opacity:[1,0]},{duration:150,easing:'ease-in',fill:'forwards'});const b=g.firstElementChild;b&&b.animate({transform:['scale(1)','scale(.93)'],filter:['blur(0)','blur(3px)']},{duration:140,easing:'ease-in',fill:'forwards'});setTimeout(()=>g.remove(),170)}
  modal.hidden=true;modal.innerHTML=''}
const endModal=(h,p,again)=>showModal(`<h2>${h}</h2><p>${p}</p><button class="btn" data-m="n">Play again</button><button class="btn alt" data-m="h">All games</button>`,{n:()=>{closeModal();again()},h:()=>{closeModal();location.hash=''}});
modal.onclick=e=>{if(e.target===modal)closeModal()};
let menuEl=null;
function openMenu(btn,html,binds,align='right'){closeMenu();const r=btn.getBoundingClientRect(),m=document.createElement('div');m.className='menu';m.innerHTML=html;document.body.appendChild(m);menuEl=m;
  const mw=m.offsetWidth,mh=m.offsetHeight;let left=align==='right'?r.right-mw:r.left,top=r.bottom+8;left=Math.max(8,Math.min(innerWidth-mw-8,left));if(top+mh>innerHeight-8)top=Math.max(8,r.top-mh-8);
  m.style.left=left+'px';m.style.top=top+'px';m.style.transformOrigin=`${r.left+r.width/2-left}px ${r.top+r.height/2-top}px`;
  anim(m,[{transform:'scale(.15)',opacity:0,filter:'blur(8px)',borderRadius:'40px'},{transform:'scale(1)',opacity:1,filter:'blur(0)',borderRadius:'18px'}],{duration:SPR.pop.d,easing:SPR.pop.e});
  m.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>binds[b.dataset.a]&&binds[b.dataset.a](b));
  setTimeout(()=>addEventListener('pointerdown',outside,true),0)}
function outside(e){if(menuEl&&!menuEl.contains(e.target))closeMenu()}
function closeMenu(){removeEventListener('pointerdown',outside,true);const m=menuEl;menuEl=null;if(!m)return;if(RM){m.remove();return}
  const a=m.animate({opacity:[1,0],transform:['scale(1)','scale(.9)'],filter:['blur(0)','blur(3px)']},{duration:120,easing:'ease-in',fill:'forwards'});a.onfinish=()=>m.remove()}
function toggleSwitch(el,on){el.classList.toggle('on',on);const k=el.querySelector('b');if(RM||!k)return;
  k.animate([{left:on?'3px':'23px',width:'22px'},{left:on?'3px':'15px',width:'30px',offset:.4},{left:on?'23px':'3px',width:'22px'}],{duration:SPR.glide.d+60,easing:SPR.soft.e})}
addEventListener('keydown',e=>{if(e.key==='Escape'){if(menuEl)return closeMenu();if(!modal.hidden)return closeModal();if(location.hash.length>1)return goBack()}
  if(onKey&&modal.hidden&&!menuEl&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/INPUT|SELECT/.test(document.activeElement.tagName))onKey(e)});

/* ---------- SWIPE BACK ANYWHERE (edge-only over game boards) ---------- */
{const sbk=$('#sbk');let sx=0,sy=0,on=false,track=false,edge=false,pid=null;
  const ok=t=>!t.closest('canvas,.stage,.wb,.b2,.sb,.db,.c4,input,select,textarea,.modal,.menu,.pill,.kb,.pad,.dpad,.bpad,[data-noswipe]');
  addEventListener('pointerdown',e=>{if(!location.hash.slice(1)||!modal.hidden||menuEl||e.button>0||document.documentElement.classList.contains('snkon'))return;edge=e.clientX<=26;if(document.documentElement.classList.contains('clon')||!edge&&(!ok(e.target)||document.documentElement.classList.contains('lock')))return;sx=e.clientX;sy=e.clientY;track=true;on=false;pid=e.pointerId},true);
  addEventListener('pointermove',e=>{if(!track||e.pointerId!==pid)return;const dx=e.clientX-sx,dy=e.clientY-sy;
    if(!on){if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){track=false;return}if(dx>16&&dx>Math.abs(dy)*1.4){on=true}else return}
    const p=Math.min(1,Math.max(0,dx/innerWidth));app.style.transform=`translateX(${dx*.9}px)`;app.style.opacity=1-p*.5;topb.style.transform=`translateX(${dx*.45}px)`;sbk.style.opacity=Math.min(1,p*3);sbk.style.transform=`translateX(${Math.min(40,dx*.2)}px) scale(${.7+Math.min(.3,p)})`},true);
  const end=e=>{if(!track||e.pointerId!==pid)return;track=false;if(!on)return;on=false;const dx=e.clientX-sx,go=dx>innerWidth*.28;
    const reset=()=>{app.style.transform=app.style.opacity=topb.style.transform='';sbk.style.opacity=0};
    if(go){buzz('tap');const a=anim(app,[{transform:app.style.transform,opacity:app.style.opacity},{transform:`translateX(${innerWidth}px)`,opacity:0}],{duration:160,easing:'ease-in',fill:'forwards'});
      const fin=()=>{reset();if(a)a.cancel();goBack()};a?a.onfinish=fin:fin()}
    else{const a=anim(app,[{transform:app.style.transform},{transform:'none'}],{duration:SPR.snap.d,easing:SPR.snap.e});anim(topb,[{transform:topb.style.transform},{transform:'none'}],{duration:SPR.snap.d,easing:SPR.snap.e});reset()}};
  addEventListener('pointerup',end,true);addEventListener('pointercancel',e=>{if(on){track=true;end(e)}else track=false},true)}

/* ---------- ICONS (ink-print pictograms) ---------- */
const win=(x,y,w,h)=>`<rect class="kr" x="${x+w/2-2}" y="${y+h/2-2}" width="4" height="4"/>`;
const IC={
blocks:[[6,30],[18,30],[18,18],[30,30],[30,18],[30,6]].map(([x,y],i)=>`<rect class="${i===2?'br':i===5?'tx':'ik'}" x="${x}" y="${y}" width="12" height="12" rx="1.5"/>${win(x,y,12,12)}`).join(''),
raccoon:'<path class="ik" d="M10 10l9 7-6 6zM38 10l-9 7 6 6z"/><circle class="ik" cx="24" cy="27" r="15"/><rect class="kr" x="10" y="21" width="28" height="9" rx="4.5"/><circle class="ik" cx="18" cy="25.5" r="2.6"/><circle class="ik" cx="30" cy="25.5" r="2.6"/><ellipse class="kr" cx="24" cy="35" rx="6" ry="4.5"/><circle class="ik" cx="24" cy="33.5" r="2"/>',
frog:'<circle class="ik" cx="15" cy="16" r="7"/><circle class="ik" cx="33" cy="16" r="7"/><ellipse class="ik" cx="24" cy="29" rx="17" ry="12"/><circle class="kr" cx="15" cy="15" r="3.4"/><circle class="kr" cx="33" cy="15" r="3.4"/><circle class="ik" cx="15.8" cy="15.6" r="1.6"/><circle class="ik" cx="33.8" cy="15.6" r="1.6"/><path class="st" style="stroke:var(--kraft)" d="M16 31q8 6 16 0"/>',
pigeon:'<ellipse class="ik" cx="22" cy="28" rx="15" ry="10"/><circle class="ik" cx="35" cy="16" r="7"/><path class="tx" d="M41 15l6 2-6 2z"/><circle class="kr" cx="36.5" cy="14.5" r="1.8"/><path class="kr" d="M10 26q10-8 20 0q-10 5-20 0z"/><path class="ik" d="M8 30l-6 4 8-1z"/><path class="st" d="M20 38v5M26 38v5"/>',
deep:'<rect class="br" x="6" y="8" width="36" height="26" rx="5" style="stroke:var(--ink);stroke-width:2.4"/><path class="st" d="M14 34l-4 8 10-8"/><circle class="tx" cx="34" cy="10" r="6" style="stroke:var(--ink);stroke-width:2"/><path class="st" style="stroke:#fff" d="M14 18h20M14 25h12"/>',
drop:'<circle class="ik" cx="24" cy="7" r="5"/><path class="st" d="M24 7l9 6"/><circle class="br" cx="12" cy="20" r="3.4"/><circle class="ik" cx="24" cy="22" r="3.4"/><circle class="br" cx="36" cy="20" r="3.4"/><circle class="ik" cx="18" cy="31" r="3.4"/><circle class="br" cx="30" cy="31" r="3.4"/><circle class="tx" cx="33" cy="24" r="3.6" style="stroke:var(--ink);stroke-width:1.8"/><rect class="tx" x="14" y="39" width="20" height="6" rx="2" style="stroke:var(--ink);stroke-width:1.8"/>',
paddle:'<rect class="ik" x="10" y="5" width="22" height="5" rx="2.5"/><rect class="br" x="16" y="38" width="22" height="5" rx="2.5"/><path class="st" stroke-dasharray="2 5" d="M4 24h40"/><circle class="tx" cx="27" cy="19" r="4.5" style="stroke:var(--ink);stroke-width:2"/>',
snake:'<rect class="ik" x="6" y="10" width="36" height="26" rx="8"/><rect class="kr" x="11" y="15" width="11" height="9" rx="2"/><rect class="kr" x="26" y="15" width="11" height="9" rx="2"/><circle class="tx" cx="14" cy="30" r="2.6"/><circle class="tx" cx="34" cy="30" r="2.6"/><path class="st" d="M12 36l-4 7M36 36l4 7M6 43h36"/>',
bricks:[0,1,2].map(r=>[0,1,2].map(c=>`<rect class="${(r+c)%3===1?'br':'ik'}" x="${4+c*14-(r%2?7:0)}" y="${6+r*9}" width="12" height="7" rx="1"/>`).join('')).join('')+'<rect class="ik" x="14" y="40" width="20" height="4" rx="2"/><circle class="tx" cx="30" cy="34" r="3.6" style="stroke:var(--ink);stroke-width:1.8"/>',
g2048:'<rect class="ik" x="5" y="5" width="38" height="38" rx="8"/><text x="24" y="30.5" text-anchor="middle" class="kr" style="font:700 15px var(--disp)">2048</text>',
memory:'<rect class="ik" x="5" y="9" width="21" height="29" rx="4" transform="rotate(-8 15 23)"/><rect class="kr" x="22" y="9" width="21" height="29" rx="4" transform="rotate(8 32 23)" style="stroke:var(--ink);stroke-width:2.4"/><path class="st" d="M29 20q3-4 6 0t-3 6v2M32 32v.5"/>',
sudoku:'<rect class="st" x="6" y="6" width="36" height="36" rx="4"/><path class="st" style="stroke-width:1.6" d="M18 6v36M30 6v36M6 18h36M6 30h36"/><rect class="tx" x="18.8" y="18.8" width="10.4" height="10.4"/><text class="ik" x="12" y="15.5" text-anchor="middle" style="font:700 10px var(--disp)">5</text><text class="ik" x="36" y="27.5" text-anchor="middle" style="font:700 10px var(--disp)">3</text><text class="ik" x="24" y="39.5" text-anchor="middle" style="font:700 10px var(--disp)">9</text>',
wordle:['ik','tx','sg'].map((c,i)=>`<rect class="${c}" x="${3+i*15}" y="14" width="13" height="18" rx="3"/><text class="kr" x="${9.5+i*15}" y="28" text-anchor="middle" style="font:700 13px var(--disp)">${'GO!'[i]}</text>`).join(''),
words:[0,1,2].map(r=>[0,1,2].map(c=>`<text class="ik" x="${9+c*11}" y="${15+r*11}" text-anchor="middle" style="font:700 10px var(--disp)">${'CITYAXBUS'[r*3+c]}</text>`).join('')).join('')+'<circle class="st" cx="28" cy="27" r="9" style="stroke-width:3"/><path class="st" style="stroke-width:4" d="M35 34l8 8"/>',
ttt:'<path class="st" d="M18 6v36M30 6v36M6 18h36M6 30h36"/><path class="st" style="stroke:var(--brick);stroke-width:3.2" d="M8.5 8.5l7 7M15.5 8.5l-7 7M32.5 32.5l7 7M39.5 32.5l-7 7"/><circle class="st" style="stroke:var(--sky);stroke-width:3.2" cx="24" cy="24" r="3.6"/>',
four:'<rect class="ik" x="4" y="6" width="40" height="36" rx="6"/>'+[0,1,2].map(r=>[0,1,2].map(c=>`<circle class="${['kr','kr','tx','kr','br','tx','br','br','tx'][r*3+c]}" cx="${14+c*10}" cy="${15+r*10}" r="3.8"/>`).join('')).join(''),
dots:'<rect class="tx" x="10" y="10" width="14" height="14"/><path class="st" d="M10 10h28M10 10v28M24 10v14M10 24h14M38 10v14"/>'+[10,24,38].map(y=>[10,24,38].map(x=>`<circle class="ik" cx="${x}" cy="${y}" r="3.4"/>`).join('')).join(''),
plane:'<g transform="translate(24 24) rotate(-30) scale(1.25)"><path class="ik" d="M14 0c0-1.6-1.6-2.6-3.4-2.6H3.6L-4.6-13h-3.6l4.4 10.4h-7.6l-3-3.6h-2.6l1.8 6.2-1.8 6.2h2.6l3-3.6h7.6L-8.2 13h3.6l8.2-10.4h7c1.8 0 3.4-1 3.4-2.6z"/></g>',
pack:'<rect class="st" x="9" y="13" width="30" height="28" rx="5"/><path class="st" d="M18 13V8h12v5M16 24h16M16 32h10"/>',
search:'<circle class="st" style="stroke:currentColor" cx="21" cy="21" r="11"/><path class="st" style="stroke:currentColor;stroke-width:3.2" d="M29 29l10 10"/>',
dice:'<rect class="st" style="stroke:currentColor" x="8" y="8" width="32" height="32" rx="8"/><circle cx="17" cy="17" r="3" fill="currentColor"/><circle cx="31" cy="31" r="3" fill="currentColor"/><circle cx="24" cy="24" r="3" fill="currentColor"/>',
more:'<circle cx="12" cy="24" r="3.5" fill="currentColor"/><circle cx="24" cy="24" r="3.5" fill="currentColor"/><circle cx="36" cy="24" r="3.5" fill="currentColor"/>',
close:'<path class="st" style="stroke:currentColor" d="M14 14l20 20M34 14L14 34"/>',
solitaire:'<rect x="5" y="12" width="20" height="28" rx="3" class="tx" style="stroke:var(--ink);stroke-width:2" transform="rotate(-12 15 26)"/><rect x="14" y="9" width="20" height="28" rx="3" class="br" style="stroke:var(--ink);stroke-width:2" transform="rotate(-2 24 23)"/><rect x="23" y="8" width="20" height="28" rx="3" class="pp" style="stroke:var(--ink);stroke-width:2.2" transform="rotate(10 33 22)"/><text x="33" y="27" text-anchor="middle" class="ik" transform="rotate(10 33 22)" style="font:700 13px var(--disp)">A♠</text>',
wild:'<rect x="4" y="12" width="20" height="28" rx="4" style="fill:#2bb3a3;stroke:var(--ink);stroke-width:2" transform="rotate(-16 14 26)"/><rect x="14" y="9" width="20" height="28" rx="4" style="fill:#f4b63f;stroke:var(--ink);stroke-width:2" transform="rotate(-2 24 23)"/><rect x="24" y="9" width="20" height="28" rx="4" style="fill:#ff6f59;stroke:var(--ink);stroke-width:2" transform="rotate(14 34 23)"/><text x="34" y="28" text-anchor="middle" transform="rotate(14 34 23)" style="font:700 12px var(--disp);fill:#fff;stroke:var(--ink);stroke-width:.6">+2</text>',
blackjack:'<rect x="6" y="8" width="20" height="28" rx="3" class="pp" style="stroke:var(--ink);stroke-width:2" transform="rotate(-10 16 22)"/><text x="15" y="25" text-anchor="middle" class="ik" transform="rotate(-10 16 22)" style="font:700 12px var(--disp)">A</text><rect x="18" y="8" width="20" height="28" rx="3" class="pp" style="stroke:var(--ink);stroke-width:2" transform="rotate(8 28 22)"/><text x="28" y="25" text-anchor="middle" class="br" transform="rotate(8 28 22)" style="font:700 12px var(--disp)">K♥</text><circle cx="34" cy="37" r="8" class="br" style="stroke:var(--ink);stroke-width:2"/><circle cx="34" cy="37" r="4" style="fill:none;stroke:#fff4e0;stroke-width:1.6;stroke-dasharray:2 2"/>'};
Object.assign(IC,{
chess:'<rect class="ik" x="4" y="4" width="40" height="40" rx="8"/>'+[[0,0],[2,0],[1,1],[0,2],[2,2]].map(([x,y])=>`<rect class="${(x+y)%4?'tx':'br'}" x="${7+x*11.400}" y="${7+y*11.400}" width="11.200" height="11.200" rx="1"/>`).join('')+'<path class="kr" style="stroke:var(--ink);stroke-width:2.400;stroke-linejoin:round" d="M14 40c.300-5 6.600-7.500 7.200-12.700-1.700 1.200-3.500 1.700-5.300 1.600l-1.800 2c-1 1.100-2.400 1.200-3.600.500l-1.700-1c-1.400-.9-1.800-2.500-1.200-4 2-4.700 4.500-9 7.700-11.400l1.700-5.600 4 3.900c7.800.4 12.400 5.700 12.400 14.800 0 4.300-.7 8-2.200 11.900z"/><circle class="ik" cx="18" cy="20.500" r="1.900"/>',
heist:'<path class="ik" d="M5 21L24 6l19 15z"/><path class="br" d="M15 19h18l4 7-13 16L11 26z" style="stroke:var(--ink);stroke-width:2.4;stroke-linejoin:round"/><path class="st" style="stroke-width:1.9" d="M11 26h26M19 19l5 23 5-23"/><path class="kr" d="M15.5 21.5h5l-1.6 3h-5.4z"/>',
boom:'<rect class="ik" x="5" y="22" width="12" height="21" rx="1.5"/><rect class="br" x="18" y="8" width="13" height="35" rx="1.5" style="stroke:var(--ink);stroke-width:2"/><rect class="tx" x="32" y="17" width="12" height="26" rx="1.5" style="stroke:var(--ink);stroke-width:2"/>'+[[9,27],[9,34],[22.5,13],[22.5,20],[22.5,27],[22.5,34],[36,22],[36,29],[36,36]].map(([x,y])=>`<rect class="kr" x="${x}" y="${y}" width="4" height="4"/>`).join(''),
city:'<rect class="tx" x="6" y="9" width="25" height="33" rx="4" style="stroke:var(--ink);stroke-width:2.200" transform="rotate(-9 18 26)"/><rect class="pp" x="17" y="6" width="26" height="35" rx="4" style="stroke:var(--ink);stroke-width:2.400" transform="rotate(7 30 24)"/><g transform="rotate(7 30 24)"><circle class="ik" cx="30" cy="17" r="5.200"/><path class="br" d="M20.500 34q0-10 9.500-10t9.500 10z" style="stroke:var(--ink);stroke-width:2"/></g>',
hex:[[24,13,'br'],[14.5,29.5,'tx'],[33.5,29.5,'sg']].map(([x,y,c])=>`<path class="${c}" style="stroke:var(--ink);stroke-width:2.4;stroke-linejoin:round" d="M${x} ${y-10.5}l9.2 5.25v10.5L${x} ${y+10.5}l-9.2-5.25v-10.5z"/>`).join('')+'<path class="ik" d="M19.5 17v-6l4.5-3.6 4.5 3.6v6z"/>',
market:'<rect class="ik" x="5" y="8" width="38" height="32" rx="6"/><circle class="tx" cx="16" cy="20" r="6"/><circle class="br" cx="32" cy="20" r="6"/><circle class="sg" cx="24" cy="32" r="6"/><circle class="kr" cx="16" cy="20" r="2.2"/><path class="st" style="stroke:var(--kraft);stroke-width:2" d="M10 8V5h28v3"/>'});
IC.pocket='<rect class="ik" x="2" y="2" width="44" height="44" rx="9"/><rect x="4.500" y="4.500" width="39" height="39" rx="7" fill="#fff"/><g fill="#fff" stroke="#141414" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M27 15.500l5.500-2.800 5.500 2.800v17l-5.500 2.800-5.500-2.800z"/><path d="M27 15.500l5.500 2.800 5.500-2.800M32.500 18.300v17"/><path fill="#141414" stroke-width="1" d="M34.300 20.300l2-1v2.200l-2 1zM34.300 24.800l2-1V26l-2 1zM34.300 29.300l2-1v2.200l-2 1z"/><path stroke-width="1.500" d="M28.700 19.800l2 1M28.700 24.300l2 1"/><path d="M10 27.500v8l8.500 4.300 8-4v-8l-4.500-7-8.300-4.200z"/><path d="M10 27.500l3.700-10.900M10 27.500l8.500 4.300V39.800M18.500 31.800l3.600-11 4.400 7"/><path stroke-width="1.400" d="M20.500 34.300l1.600-1.700M20.500 37.300l4.200-4.400M23 38l1.700-1.800M12.700 32v3.200M15.500 33.400v3.200"/><path fill="#141414" stroke="none" d="M16.500 12.500h3v5h-3z"/></g>';
const svgI=(k,cls='')=>`<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><g filter="url(#ink)">${IC[k]||''}</g></svg>`;

/* ---------- GAME REGISTRY ---------- */
const GAMES=[
 {id:'pocket',n:'Pocket City',s:'SWIPE · BUILD · GROW',c:'arcade'},
 {id:'heist',n:'Midnight Heist',s:'WHO TOOK IT?',c:'board duo'},
 {id:'boom',n:'Boomtown',s:'BUY · BUILD · RENT',c:'board duo'},
 {id:'chess',n:'Chess',s:'CLASSIC OR MULTIPLIERS',c:'board duo'},
 {id:'city',n:'City Life',s:'ONE LIFE AT A TIME',c:'cards'},
 {id:'hex',n:'Hexton',s:'TRADE & BUILD',c:'board duo'},
 {id:'blocks',n:'Block Drop',s:'STACK & CLEAR',c:'arcade'},
 {id:'raccoon',n:'Raccoon Run',s:'ALLEY MAZE',c:'arcade'},
 {id:'frog',n:'Frog Crossing',s:'HOP THE TRAFFIC',c:'arcade'},
 {id:'pigeon',n:'Pigeon Flap',s:'TAP TO FLY',c:'arcade'},
 {id:'snake',n:'Subway Snake',s:'SEVEN MODES',c:'arcade'},
 {id:'bricks',n:'Brick Breaker',s:'SMASH WINDOWS',c:'arcade'},
 {id:'paddle',n:'Paddle Ball',s:'1 OR 2 PLAYERS',c:'arcade duo'},
 {id:'drop',n:'Neon Drop',s:'AIM · BOUNCE · LIGHT UP',c:'arcade'},
 {id:'solitaire',n:'Solitaire',s:'CLASSIC KLONDIKE',c:'cards'},
 {id:'wild',n:'Wild Cards',s:'MATCH & ATTACK',c:'cards'},
 {id:'blackjack',n:'Blackjack',s:'BEAT THE DEALER',c:'cards'},
 {id:'g2048',n:'2048',s:'SLIDE & MERGE',c:'puzzle'},
 {id:'memory',n:'City Match',s:'FIND THE PAIRS',c:'puzzle'},
 {id:'market',n:'Night Market',s:'MATCH THREE',c:'puzzle'},
 {id:'sudoku',n:'Sudoku',s:'1 TO 9',c:'puzzle'},
 {id:'deep',n:'Deep Cuts',s:'RAREST ANSWER WINS',c:'words'},
 {id:'wordle',n:'Wordle',s:'SIX GUESSES',c:'words'},
 {id:'words',n:'Word Search',s:'16 THEMES',c:'words'},
 {id:'ttt',n:'Tic-Tac-Toe',s:'X & O',c:'duo'},
 {id:'four',n:'Connect Four',s:'FOUR IN A ROW',c:'duo'},
 {id:'dots',n:'Dots & Boxes',s:'CLOSE THE BOX',c:'duo'}];
const GMAP=Object.fromEntries(GAMES.map(g=>[g.id,g]));
const gicon=id=>svgI({g2048:'g2048'}[id]||id);
const CATS=[['all','All'],['arcade','Arcade'],['board','Board'],['cards','Cards'],['puzzle','Puzzle'],['words','Words'],['duo','2 Player']];
const bestOf=id=>{if(id==='pocket'){const c=LS.get(LS.get('pc_mode','play')==='free'?'g_pocket':'g_pocket_play',null)||LS.get('g_pocket',null),n=c&&c.pop||0;return n?`${n} people`:c&&c.blds&&c.blds.length?'City saved':''}if(id==='city'){const c=LS.get('g_city',null),n=LS.get('lf_shelf',LS.get('cl_shelf',[])).length;return c?`${c.n||c.name}, age ${c.age}`:n?`${n} ${n>1?'lives':'life'} lived`:''}if(id==='chess'){if(LS.get('g_chess',null)||LS.get('g_chessx',null))return'Game saved';const w=LS.get('w_chess',0)+LS.get('w_chessx',0);return w?`${w} win${w>1?'s':''}`:''}if(GMAP[id]&&/board/.test(GMAP[id].c)){const w=LS.get('w_'+id,0);return LS.get('g_'+id,null)?'Game saved':w?`${w} win${w>1?'s':''}`:''}if(id==='blackjack')return`Bank ${LS.get('bj_bank',1000)}`;if(id==='solitaire'){const t=LS.get('best_solitaire_t',0);return t?`Best ${fmt(t)}`:''}if(id==='wild'){const w=LS.get('wild_sc',null);return w?`Wins ${w.you}–${w.phone}`:''}
  const b=LS.get('best_'+id,0);if(b)return`Best ${b}`;
  if(id==='sudoku'){const s=LS.get('sstats',{w:0});return s.w?`${s.w} solved`:''}if(id==='words'){const s=LS.get('wsstats',{w:0});return s.w?`${s.w} cleared`:''}
  if(id==='wordle'){const s=LS.get('wdstats',{p:0,s:0});return s.p?`Streak ${s.s}`:''}
  if(['ttt','four','dots'].includes(id)){const x=LS.get(id,null);return x&&x.sc&&(x.sc[0]||x.sc[1])?`${x.sc[0]}–${x.sc[1]}`:''}return''};
