
/* ==================================================================================
   CITY CLICKER
   Tap the middle for taxes. Everybody is worth a dollar: a tap collects one from each person, and each of them also pays one on their own now and then.
   Every upgrade brings one more person. It only runs while it's open: nothing is earned while you're away.
   The only picture is the potato person, all in ckPotato(). More art goes in later.
   ================================================================================== */
/* [id, name, what it does, first price, how fast the price climbs, most you can have] */
const CLK_UP=[
['more','New neighbor','One more person to tax',15,1.27],
['tap','Quicker finger','Taps get $1 more a person',150,2.7],
['mail','Tax letters','People pay on their own more often',300,1.95],
['auto','Tax collector','Taps for you, once a second',2500,2.35],
['jobs','Better jobs','Everyone is worth $1 more',12000,3.2],
['luck','Lucky taps','More taps pay ten times over',50000,3.6,12],
['fair','Street fair','All money up 10%',250000,2.05],
['hall','Bigger city hall','All money doubled',4000000,22]];
const CLK={
 fresh:()=>({m:0,t:0,n:0,u:{}}),
 has:(S,id)=>S.u[id]||0,
 people:S=>1+CLK_UP.reduce((a,u)=>a+(S.u[u[0]]||0),0),
 price:(S,u)=>Math.ceil(u[3]*Math.pow(u[4],S.u[u[0]]||0)),
 all:S=>Math.pow(1.1,CLK.has(S,'fair'))*Math.pow(2,CLK.has(S,'hall')),
 each:S=>1+CLK.has(S,'jobs'),
 tap:S=>CLK.people(S)*(CLK.each(S)+CLK.has(S,'tap'))*CLK.all(S),
 luck:S=>CLK.has(S,'luck')*.015,
 /* how many times a second everybody pays by themselves: every 5 seconds to start with */
 pays:S=>.2+CLK.has(S,'mail')*.1,
 sec:S=>CLK.people(S)*CLK.each(S)*CLK.pays(S)*CLK.all(S)+CLK.has(S,'auto')*CLK.tap(S)*(1+CLK.luck(S)*9),
 add(S,v){S.m+=v;S.t+=v},
 hit(S){S.n++;const lucky=Math.random()<CLK.luck(S),v=Math.round(CLK.tap(S)*(lucky?10:1));CLK.add(S,v);return{v,lucky}},
 can:(S,u)=>S.m>=CLK.price(S,u)&&(!u[5]||CLK.has(S,u[0])<u[5]),
 buy(S,u){if(!CLK.can(S,u))return false;S.m-=CLK.price(S,u);S.u[u[0]]=CLK.has(S,u[0])+1;return true},
 /* upgrades turn up once you're nearly able to pay for them. One more is always in sight */
 seen(S){const L=CLK_UP.filter(u=>CLK.has(S,u[0])||S.t>=u[3]*.5||u[0]==='more'),n=CLK_UP.find(u=>!L.includes(u));return n?L.concat([n]):L},
 num(v){v=Math.floor(v);if(v<1e6)return v.toLocaleString('en-US');const U=['M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'],i=Math.min(U.length-1,Math.floor(Math.log10(v)/3+1e-9)-2),x=Math.floor(v/Math.pow(10,(i+2)*3)*100+1e-6)/100;return x>=1000?v.toExponential(2).replace('e+','e'):(x>=100?Math.floor(x):x>=10?(Math.floor(x*10)/10).toFixed(1):x.toFixed(2))+U[i]},
 cash:v=>'$'+CLK.num(v)};
/* ---- the screen ---- */
/* five slightly different potatoes. Around 100 tall, feet at 0,0, looking right */
const CLK_BOD=['M-3-88C13-91 23-78 23-60 23-47 27-39 24-27 21-15 9-12-2-13-16-13-25-20-24-35-24-46-20-52-20-63-20-78-15-86-3-88z','M2-85C18-86 26-74 24-58 23-46 27-36 21-24 15-13 1-13-9-15-23-18-28-30-24-44-21-55-25-62-19-72-14-81-7-84 2-85z','M-5-92C8-95 19-85 20-70 21-57 26-46 24-33 22-18 11-12-1-13-15-14-23-23-22-38-21-50-24-58-21-71-19-82-14-90-5-92z','M0-80C16-83 28-72 27-56 26-44 27-34 21-24 14-13-2-12-12-15-26-19-29-32-26-45-23-57-24-63-18-71-13-78-8-79 0-80z','M4-90C17-90 23-79 21-66 20-55 27-45 25-31 23-17 10-12-3-13-17-14-25-22-23-37-22-47-18-54-17-65-16-79-9-90 4-90z'];
/* One walking potato. ph is where it is in its step (a full step is 2 pi), kind picks the potato. This is the one place the people are drawn */
let ckP=null;
function ckPotato(c,ph,kind){if(!ckP)ckP=CLK_BOD.map(d=>{const p=new Path2D();p.addPath(new Path2D(d),new DOMMatrix([1.24,0,0,.93,0,-12]));return p});const S=Math.sin,C=Math.cos,ink='#141414';c.lineCap=c.lineJoin='round';c.strokeStyle=ink;
 const bob=-Math.abs(C(ph))*3,leg=(p,x)=>{const f=S(p)*13,l=Math.max(0,C(p))*9,hy=-27+bob,X=x+f;c.lineWidth=6.4;c.beginPath();c.moveTo(x,hy);c.quadraticCurveTo(x+f*.45+l*.7,hy*.5-l*.4,X,-3-l);c.lineTo(X+8,-3-l+(l>1?2:0));c.stroke()},arm=(p,k)=>{/* k: -1 the back arm, 1 the front one. Both stick out of the sides and swing */const a=S(p)*.5,x=k*26,y=-52+bob,e=k*.6+a,r=15;c.lineWidth=6.2;c.beginPath();c.moveTo(x-k*3,y-1);c.quadraticCurveTo(x+S(e)*r+k*3,y+C(e)*r-2,x+S(e*.8)*r*2+k*2,y+C(e*.8)*r*2);c.stroke()};
 leg(ph+Math.PI,5);arm(ph+Math.PI,1);c.save();c.translate(0,bob);c.rotate(.03+S(ph*2)*.022);c.fillStyle='#fff';c.lineWidth=6.6;c.fill(ckP[kind]);c.stroke(ckP[kind]);
 c.fillStyle=ink;c.beginPath();c.ellipse(6,-66,3.7,5.6,0,0,7);c.ellipse(20,-66,3.4,5.3,0,0,7);c.fill();c.lineWidth=3;c.beginPath();c.moveTo(-17,-42);c.lineTo(-12,-39);c.moveTo(-5,-33);c.lineTo(0,-34);c.stroke();c.restore();
 leg(ph,-5);arm(ph+Math.PI,-1)}
function CityClicker(){const R=document.documentElement,S={...CLK.fresh(),...LS.get('g_clicker',null)};S.u={...S.u};R.classList.add('clon','ckw');setTop('City Clicker',menu,'Menu');scrollTo(0,0);
 app.innerHTML=`<div class="ptx"><div class="ptx-f"><canvas aria-hidden="true"></canvas><div class="ptx-i"><b id="ckn"></b><b id="ckv"></b></div><button class="ptx-c" id="ckc" aria-label="Collect taxes"><b id="ckm">$0</b><small id="cks"></small></button></div><div class="ptx-u" id="cku"></div></div>`;
 const W=app.querySelector('.ptx'),F=W.querySelector('.ptx-f'),cv=F.querySelector('canvas'),x=cv.getContext('2d'),B=$('#ckc'),mE=$('#ckm'),sE=$('#cks'),U=$('#cku');
 let w=0,h=0,dpr=1,raf=0,last=0,over=false,shown=S.m,sz=0,P=[],saveT=0,key='',txt={},tw=0,at=null,az=0;const cleanFns=[];
 const put=(e,k,t)=>{if(txt[k]!==t){txt[k]=t;e.textContent=t}},save=()=>LS.set('g_clicker',S);
 const size=()=>{const w0=w,h0=h;W.style.height=innerHeight-topb.offsetHeight+'px';w=F.clientWidth;h=F.clientHeight;if(w===w0&&h===h0)return;if(h0)P.forEach(p=>{p.x*=w/w0;p.y*=h/h0});dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px'};
 /* how tall people are drawn: smaller as the city fills up */
 const tall=()=>Math.max(23,Math.min(106,196*Math.pow(CLK.people(S),-.38)*Math.sqrt(w*h/2e5))),hole=()=>Math.max(Math.min(104,w*.26),tw/2+8);
 /* somebody new. The first few are already here when you open the game, the rest walk in from the side */
 function come(inside){const s=sz||tall(),a=Math.random()*6.283,l=Math.random()<.5;let X=l?-s*.4:w+s*.4,Y=s+Math.random()*(h-s-6);if(inside)for(let i=0;i<30;i++){X=s*.4+Math.random()*(w-s*.8);Y=s+34+Math.random()*Math.max(0,h-s-42);if(Math.hypot(X-w/2,(Y-s*.45-h/2)*1.15)>hole()+s*.35)break}P.push({x:X,y:Y,a:inside?a:(l?0:Math.PI)+(Math.random()-.5)*.6,v:.36+Math.random()*.26,ph:Math.random()*6.283,k:P.length%CLK_BOD.length,s:.92+Math.random()*.16,f:0,w:Math.random()*99,tn:0});const p=P[P.length-1];p.f=Math.cos(p.a)<0?-1:1}
 const crowd=inside=>{const n=Math.min(700,CLK.people(S));while(P.length<n)come(inside)};
 function walk(dt,t){const H=hole();sz+=(tall()-sz)*Math.min(1,dt*2.2);for(const p of P){const s=sz*p.s,v=p.v*(26+sz*.42);/* wander, then lean away from the edges and from the middle, so the money stays easy to read */p.a+=(Math.sin(t*.5+p.w)*.55+Math.sin(t*.23+p.w*2.7)*.5)*dt;let ax=Math.cos(p.a),ay=Math.sin(p.a)*.8;const m=s*.5,q=34;if(p.x<m+q)ax+=(m+q-p.x)/q*2.1;if(p.x>w-m-q)ax-=(p.x-w+m+q)/q*2.1;const tp=s+34;if(p.y<tp+q*.6)ay+=(tp+q*.6-p.y)/q*2.4;if(p.y>h-6-q*.6)ay-=(p.y-h+6+q*.6)/q*2.4;const dx=p.x-w/2,dy=(p.y-s*.45-h/2)*1.15,d=Math.hypot(dx,dy)||1,z=H+s*.3;if(d<z+26){const f=Math.min(3.4,(z+26-d)/26*1.7);ax+=dx/d*f;ay+=dy/d*f}
   const g=Math.atan2(ay,ax);let da=g-p.a;da=Math.atan2(Math.sin(da),Math.cos(da));p.a+=da*Math.min(1,dt*3.4);const mx=Math.cos(p.a)*v*dt,my=Math.sin(p.a)*v*.72*dt;p.x+=mx;p.y+=my;p.ph+=Math.hypot(mx,my)*6.283/(52*s/100);const c=Math.cos(p.a);if(c>.22)p.tn=1;else if(c<-.22)p.tn=-1;p.f+=((p.tn||1)-p.f)*Math.min(1,dt*17)}
  P.sort((a,b)=>a.y-b.y);/* give each other a little room */for(let i=0;i<P.length;i++){const p=P[i];for(let j=i+1;j<P.length&&j<i+14;j++){const o=P[j],dy=o.y-p.y,R=sz*.62;if(dy>R*.6)break;const dx=o.x-p.x;if(Math.abs(dx)<R){const k=(1-Math.abs(dx)/R)*sz*.42*dt*(dx<0?-1:1);p.x-=k;o.x+=k}}}}
 /* a crowd is stamped from a sheet of ready-drawn steps, so hundreds of people still walk smoothly */
 const AN=20;function sheet(){const b=Math.ceil(sz*1.08/3)*3;if(at&&az===b)return;az=b;at=at||document.createElement('canvas');const u=b*dpr/100,cw=Math.ceil(120*u),ch=Math.ceil(116*u);at.width=cw*AN;at.height=ch*CLK_BOD.length;at.cw=cw;at.ch=ch;const c=at.getContext('2d');for(let k=0;k<CLK_BOD.length;k++)for(let i=0;i<AN;i++){c.setTransform(u,0,0,u,i*cw+60*u,k*ch+108*u);ckPotato(c,i/AN*6.28319,k)}}
 function draw(){x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#fff';x.fillRect(0,0,w,h);if(P.length>30){sheet();for(const p of P){const k=sz*p.s/az;let f=p.f;if(Math.abs(f)<.3)f=f<0?-.3:.3;x.setTransform(k*f,0,0,k,p.x*dpr,p.y*dpr);const i=Math.floor((p.ph/6.28319%1)*AN)%AN;x.drawImage(at,i*at.cw,p.k*at.ch,at.cw,at.ch,-60*az*dpr/100,-108*az*dpr/100,at.cw,at.ch)}return}
  for(const p of P){const k=sz*p.s/100;let f=p.f;if(Math.abs(f)<.3)f=f<0?-.3:.3;x.setTransform(k*f*dpr,0,0,k*dpr,p.x*dpr,p.y*dpr);ckPotato(x,p.ph,p.k)}}
 /* the shop */
 function shop(){const L=CLK.seen(S),k=L.map(u=>u[0]).join();if(k!==key){const old=new Set(key.split(','));key=k;U.innerHTML=L.map(u=>`<button data-u="${u[0]}"><b>${u[1]}</b><small></small><span><i></i><em></em></span></button>`).join('');size();if(old.size>1||old.has('more'))[...U.children].forEach(e=>{if(!old.has(e.dataset.u))anim(e,[{transform:'translateY(18px) scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:SPR.pop.d,easing:SPR.pop.e})})}
  for(const e of U.children){const u=CLK_UP.find(u=>u[0]===e.dataset.u),n=CLK.has(S,u[0]),c=CLK.price(S,u),top=u[5]&&n>=u[5],far=!n&&S.t<u[3]*.5&&u[0]!=='more',ok=CLK.can(S,u);const v=[ok,top,far,n,c,Math.floor(Math.min(1,S.m/c)*50)].join();if(e._v===v)continue;e._v=v;e.classList.toggle('ok',ok);e.classList.toggle('far',far);e.disabled=!!(top||far);e.style.setProperty('--p',top?0:Math.min(1,S.m/c));e.children[1].textContent=far?`Collect ${CLK.cash(u[3]*.5)} to unlock`:u[2];e.querySelector('i').textContent=top?'All of them':CLK.cash(c);e.querySelector('em').textContent=n||''}}
 function buy(id,e){const u=CLK_UP.find(u=>u[0]===id);if(!CLK.buy(S,u)){buzz('bad');e&&anim(e,{transform:['none','translateX(-5px)','translateX(5px)','translateX(-3px)','none']},{duration:240});return false}buzz('ok');e&&anim(e,{transform:['scale(.94)','scale(1.02)','scale(1)']},{duration:SPR.pop.d,easing:SPR.pop.e});crowd(false);shop();nums(0);anim($('#ckn'),{transform:['scale(1.3)','scale(1)']},{duration:300,easing:SPR.pop.e});return true}
 /* tap to buy, hold to keep buying. A swipe is just scrolling */
 {let ht=0,rp=0,sx=0,sy=0,held=false;const stop=()=>{clearTimeout(ht);clearInterval(rp)};U.addEventListener('pointerdown',e=>{const b=e.target.closest('button');stop();held=false;if(!b||b.disabled)return;sx=e.clientX;sy=e.clientY;const id=b.dataset.u;ht=setTimeout(()=>{held=true;rp=setInterval(()=>{const k=U.querySelector(`[data-u="${id}"]`);if(!CLK.can(S,CLK_UP.find(u=>u[0]===id))||!buy(id,k))stop()},120)},380)});U.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>9)stop()});['pointerup','pointercancel','pointerleave'].forEach(t=>U.addEventListener(t,stop));U.addEventListener('contextmenu',e=>e.preventDefault());U.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(held){held=false;return}buy(b.dataset.u,b)});cleanFns.push(stop)}
 /* the middle */
 function pop(v,X,Y,lucky){const f=document.createElement('span');f.className='ptx-p'+(lucky?' l':'');f.textContent='+'+CLK.cash(v);f.style.left=X+'px';f.style.top=Y+'px';F.appendChild(f);const d=(Math.random()-.5)*44,a=f.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:0},{transform:`translate(calc(-50% + ${d*.25}px),-95%) scale(${lucky?1.5:1.1})`,opacity:1,offset:.16},{transform:`translate(calc(-50% + ${d}px),${lucky?-330:-260}%) scale(${lucky?1.25:.95})`,opacity:0}],{duration:RM?500:lucky?1150:800,easing:'cubic-bezier(.2,.7,.4,1)'});a.onfinish=()=>f.remove()}
 let sq=null;function hit(e){const r=F.getBoundingClientRect(),k=CLK.hit(S),X=e?e.clientX-r.left:w/2,Y=e?e.clientY-r.top:h/2;buzz(k.lucky?'win':'tap');if(F.querySelectorAll('.ptx-p').length<24)pop(k.v,X,Y-14,k.lucky);if(sq)sq.cancel();sq=anim(B,[{transform:'scale(.9)'},{transform:'scale(1.045)',offset:.42},{transform:'none'}],{duration:260,easing:'ease-out'});shown=S.m;nums(0)}
 B.addEventListener('pointerdown',e=>{e.preventDefault();hit(e)});B.addEventListener('click',e=>{if(!e.detail)hit()});B.addEventListener('contextmenu',e=>e.preventDefault());
 function nums(dt){shown+=(S.m-shown)*(dt?Math.min(1,dt*14):1);if(Math.abs(S.m-shown)<.5)shown=S.m;const m=CLK.cash(shown),n=CLK.people(S);put(mE,'m',m);if(txt.ml!==m.length){txt.ml=m.length;mE.style.fontSize=m.length>9?'40px':m.length>7?'48px':'60px';tw=mE.offsetWidth}const s=CLK.sec(S);put(sE,'s',s<10?`$${s.toFixed(2)} a second`:`${CLK.cash(s)} a second`);put($('#ckn'),'n',n===1?'1 person':`${CLK.num(n)} people`);put($('#ckv'),'v',`${CLK.cash(CLK.tap(S))} a tap`)}
 function frame(t){if(over)return;raf=requestAnimationFrame(frame);if(document.hidden){last=0;return}/* a long gap means you were away, and away doesn't count */const dt=last?Math.min(.1,(t-last)/1000):0;last=t;CLK.add(S,CLK.sec(S)*dt);walk(dt,t/1000);draw();nums(dt);shop();if((saveT+=dt)>4){saveT=0;save()}}
 function menu(){buzz('tap');openMenu(act,`<button data-a="t"><span>Collected so far: ${CLK.cash(S.t)}</span></button><button data-a="r"><span>Start over</span>↺</button>`,{t:closeMenu,r:()=>{closeMenu();showModal(`<h2>Start over?</h2><p>Everybody leaves but one, and the money goes back to $0.</p><button class="btn" data-m="y">Start over</button><button class="btn alt" data-m="n">Keep my city</button>`,{y:()=>{closeModal();Object.assign(S,CLK.fresh());P=[];sz=tall();crowd(true);shown=0;key='';shop();nums(0);save();buzz('ok')},n:closeModal})}})}
 const vis=()=>{if(document.hidden){save();last=0}},rs=()=>size();document.addEventListener('visibilitychange',vis);addEventListener('pagehide',save);addEventListener('resize',rs);
 cleanup=()=>{over=true;cancelAnimationFrame(raf);save();cleanFns.forEach(f=>f());document.removeEventListener('visibilitychange',vis);removeEventListener('pagehide',save);removeEventListener('resize',rs);closeMenu();R.classList.remove('clon','ckw')};
 shop();size();sz=tall();crowd(true);nums(0);raf=requestAnimationFrame(frame)}
