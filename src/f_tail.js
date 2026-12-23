
/* ---------- ROUTER (view transitions + skeleton dissolve) ---------- */
const ROUTES={sudoku:Sudoku,words:WordSearch,wordle:Wordle,ttt:TTT,four:Four,dots:Dots,flight:Flight,pack:Pack,
  blocks:BlockDrop,raccoon:RaccoonRun,frog:FrogCrossing,pigeon:PigeonFlap,paddle:PaddleBall,drop:NeonDrop,deep:DeepCuts,snake:SubwaySnake,bricks:BrickBreaker,g2048:G2048,memory:Memory,solitaire:Solitaire,wild:WildCards,blackjack:Blackjack,heist:Heist,boom:Boomtown,life:Lifelines,hex:Hexton};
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
try{if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
}
</script>
</body></html>
