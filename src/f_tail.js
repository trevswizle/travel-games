
/* ---------- ROUTER (view transitions + skeleton dissolve) ---------- */
const ROUTES={sudoku:Sudoku,words:WordSearch,wordle:Wordle,ttt:TTT,four:Four,dots:Dots,flight:Flight,pack:Pack,
  blocks:BlockDrop,raccoon:RaccoonRun,frog:FrogCrossing,pigeon:PigeonFlap,paddle:PaddleBall,drop:NeonDrop,deep:DeepCuts,snake:SubwaySnake,bricks:BrickBreaker,g2048:G2048,memory:Memory,market:NightMarket,solitaire:Solitaire,wild:WildCards,blackjack:Blackjack,heist:Heist,boom:Boomtown,hex:Hexton,chess:Chess,city:CityLife,clicker:CityClicker};
const SKEL=new Set(['sudoku','words','memory']);
function route(){const h=location.hash.slice(1),fn=ROUTES[h]||Home,prev=curRoute;
  const run=()=>{if(cleanup){cleanup();cleanup=null}TM.forEach(clearTimeout);TM=[];onKey=null;closeModal();closeMenu();lastStatus='';
    if(!ROUTES[h]&&prev&&GMAP[prev])fromGame=prev;fn();if(prev!==h)window.scrollTo(0,0);curRoute=h;if(GMAP[h])LS.set('last',h)};
  if(prev===null||prev===h||RM){run();return}
  if(SKEL.has(h)){const s=document.createElement('div');s.className='skel';s.innerHTML='<i class="sk w40"></i><i class="sk sq"></i><i class="sk w70"></i><i class="sk w55"></i>';document.body.appendChild(s);
    requestAnimationFrame(()=>setTimeout(()=>{run();const a=s.animate([{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(8px)'}],{duration:240,easing:'ease-out',fill:'forwards'});a.onfinish=()=>s.remove();anim(app,[{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:SPR.snap.d,easing:SPR.snap.e})},16));return}
  if(document.startViewTransition){if(!prev&&GMAP[h]){const t=document.querySelector(`.gc[data-g="${h}"] .gi`);if(t)t.style.viewTransitionName='gicon'}
    try{const vt=document.startViewTransition(run);const clr=()=>document.querySelectorAll('.gi').forEach(e=>e.style.viewTransitionName='');vt.finished.then(clr,clr);vt.ready.catch(()=>{});vt.updateCallbackDone.catch(()=>{})}catch(e){run()}}
  else{run();anim(app,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:SPR.snap.d,easing:SPR.snap.e})}}
addEventListener('hashchange',route);
route();
/* loading done: swap the blurred poster for the real page while nobody can tell, then pull focus. The lens overshoots and hunts once before it locks. Tap to skip */
(()=>{const b=$('#boot');if(!b)return;const bye=()=>b.remove(),lens=v=>{const s=v>.05?`blur(${v.toFixed(2)}px)`:'none';b.style.webkitBackdropFilter=s;b.style.backdropFilter=s};let going=false;
  const focus=skip=>{if(going||!b.isConnected)return;going=true;if(RM){const a=b.animate({opacity:[1,0]},{duration:200,fill:'forwards'});a.onfinish=bye;return}
    const pg=b.querySelector('.btw'),fr=b.querySelector('.btf'),dots=[...b.querySelectorAll('.btk circle')],bk=b.querySelector('.btk');lens(24);
    const K=skip?[[0,24],[260,0]]:[[0,24],[210,24],[430,8],[590,12.5],[830,1.6],[930,3.4],[1060,0]],END=K[K.length-1][0],LOCK=skip?0:830,t0=performance.now();bk.getAnimations().forEach(a=>a.finish());
    pg.animate({opacity:[1,0]},{duration:skip?120:200,easing:'linear',fill:'forwards'});fr.getAnimations().forEach(a=>a.pause());fr.querySelector('b').animate({opacity:[1,0]},{duration:160,fill:'forwards'});
    let locked=false;const tick=n=>{const t=n-t0;let i=1;while(i<K.length-1&&t>K[i][0])i++;const[a,p]=K[i-1],[z,q]=K[i],u=Math.max(0,Math.min(1,(t-a)/(z-a))),e=u*u*(3-2*u),v=t>=END?0:p+(q-p)*e;lens(v);
      dots.forEach(d=>d.style.transform=`scale(${(v/24).toFixed(3)})`);bk.style.opacity=Math.min(1,v/7);
      if(!locked&&t>=LOCK){locked=true;fr.getAnimations().forEach(a=>a.cancel());fr.style.opacity='1';fr.style.color='#ffe45c';const a=fr.animate([{transform:'scale(1.1)',opacity:1},{transform:'scale(.9)',opacity:1,offset:.3},{transform:'scale(.94)',opacity:.35,offset:.45},{transform:'scale(.94)',opacity:1,offset:.6},{transform:'scale(.94)',opacity:0}],{duration:skip?200:430,easing:'ease-out',fill:'forwards'});a.onfinish=bye}
      if(t<END)requestAnimationFrame(tick)};requestAnimationFrame(tick);b.style.pointerEvents='none'};
  b.onpointerdown=()=>focus(true);
  Promise.all([document.fonts?document.fonts.ready:0,new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))]).then(()=>setTimeout(focus,Math.max(0,1050-(performance.now()-BOOT0))))})();
try{if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
}
</script>
</body></html>
