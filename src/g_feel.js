
/* ---------- FEEL: dice you throw, cards you bend, decks you pull from ----------
   Everything here is shared by the board and card games. x runs right, y runs down, z comes toward you. */
const qMul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qNorm=q=>{const l=Math.hypot(...q)||1;return q.map(v=>v/l)},qAx=(x,y,z,t)=>{const l=Math.hypot(x,y,z)||1,s=Math.sin(t/2)/l;return[x*s,y*s,z*s,Math.cos(t/2)]};
const qRot=([x,y,z,w],v)=>{const tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);return[v[0]+w*tx+y*tz-z*ty,v[1]+w*ty+z*tx-x*tz,v[2]+w*tz+x*ty-y*tx]};
const qSlerp=(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(v=>-v);d=-d}if(d>.9995)return qNorm(a.map((v,i)=>v+(b[i]-v)*t));const o=Math.acos(d),s=Math.sin(o),p=Math.sin((1-t)*o)/s,q=Math.sin(t*o)/s;return a.map((v,i)=>v*p+b[i]*q)};
const v3x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mat3d=(u,v,n,t=[0,0,0])=>`matrix3d(${[...u,0,...v,0,...n,0,...t,1].map(x=>+x.toFixed(4)).join()})`;
const qMat=q=>mat3d(qRot(q,[1,0,0]),qRot(q,[0,1,0]),qRot(q,[0,0,1]));

/* the two solids: a cube and an eight-sided die. Opposite faces sit next to each other in the list (0 and 1, 2 and 3…) */
const SOLID={6:[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]].map(n=>{const u=Math.abs(n[0])>.5?[0,1,0]:[1,0,0];return{n,u,v:v3x(n,u)}}),
 8:[[1,1,1],[-1,-1,-1],[1,1,-1],[-1,-1,1],[1,-1,1],[-1,1,-1],[-1,1,1],[1,-1,-1]].map(s=>{const n=s.map(x=>x/Math.sqrt(3)),c=n.map(x=>x/Math.sqrt(3)),a=[-c[0],-c[1],s[2]-c[2]],l=Math.hypot(...a),v=a.map(x=>-x/l);return{n,v,u:v3x(v,n)}})};
const DTILT=qAx(1,0,0,.44),DLIT=(l=>l.map(x=>x/Math.hypot(...l)))([-.32,-.5,.8]);
const pipHTML=n=>`<b class="dp">${Array.from({length:9},(_,i)=>`<u${pipsOf(n).includes(i)?' class="on"':''}></u>`).join('')}</b>`;
const DFACE={6:[1,6,2,5,3,4].map(v=>({v,h:pipHTML(v)})),8:[1,8,2,7,3,6,4,5].map(v=>({v,h:`<b class="dn">${v}</b>`}))};

/* follow one finger from landing to lifting. The thing you touched can be redrawn or hidden while you hold it (your hand, when the turn changes), and then it stops hearing about your finger.
   So this listens on the whole window, keeps the plain touch events as a backup, and always ends exactly once. A new first finger, or leaving the app, ends anything still open */
const GRABS=new Set();
function follow(e,{move,end}){const id=e.pointerId,t=e.target,P=['pointerup','pointercancel'],Q=['touchend','touchcancel'];let done=false,x=e.clientX,y=e.clientY;
  const go=(a,b)=>{if(done)return;x=a;y=b;move(x,y)},pm=q=>{if(q.pointerId===id)go(q.clientX,q.clientY)},tm=q=>{const a=q.targetTouches[0]||q.changedTouches[0];if(a)go(a.clientX,a.clientY)};
  const fin=c=>{if(done)return;done=true;GRABS.delete(stop);removeEventListener('pointermove',pm,true);P.forEach(k=>removeEventListener(k,pu,true));t.removeEventListener('touchmove',tm);Q.forEach(k=>t.removeEventListener(k,tu));end(x,y,c)},stop=()=>fin(true);
  const pu=q=>{if(q.pointerId===id){if(q.type==='pointerup'){x=q.clientX;y=q.clientY}fin(q.type==='pointercancel')}},tu=q=>{const a=q.changedTouches[0];if(a&&q.type==='touchend'){x=a.clientX;y=a.clientY}fin(q.type==='touchcancel')};
  addEventListener('pointermove',pm,true);P.forEach(k=>addEventListener(k,pu,true));t.addEventListener('touchmove',tm,{passive:true});Q.forEach(k=>t.addEventListener(k,tu));GRABS.add(stop);return stop}
const letGo=()=>[...GRABS].forEach(f=>f());addEventListener('pointerdown',e=>{if(e.isPrimary)letGo()},true);addEventListener('blur',letGo);addEventListener('pagehide',letGo);document.addEventListener('visibilitychange',()=>{if(document.hidden)letGo()});

/* a tray of dice over an area. o:{n, sides, faces, size, area(), home(), colors}. Everything is measured from the layer's corner.
   arm(fn) lets a person pick the dice up; fn runs when they let go. throwTo(values) rolls them and resolves when they stop */
function diceTray(layer,o){const N=o.n||2,F=o.sides||6,sol=SOLID[F],faces=o.faces||DFACE[F],D=o.size||44,R=F===6?D/2:D*.55,A=F===6?D:D*1.36;
  const el=document.createElement('div');el.className='dly';layer.appendChild(el);let raf=0,armed=null,held=null,toss=null,dead=false,shown=false,col='#fff4e0',ink='#1f1d1a';
  const dice=Array.from({length:N},(_,k)=>{const sh=document.createElement('i'),w=document.createElement('div'),d=document.createElement('div');sh.className='dsh';w.className='dw';d.className='d3 s'+F;d.style.cssText=`width:${A}px;height:${A}px;margin:${-A/2}px`;
    d.innerHTML=sol.map(f=>`<div class="df" style="width:${A}px;height:${F===6?A:A*.866}px;${F===6?'':`top:${A/2-A*.5774}px;`}transform:${mat3d(f.u,f.v,f.n,f.n.map(x=>x*(F===6?D/2:A*.408)))}"><span></span><s></s></div>`).join('');
    w.appendChild(d);el.append(sh,w);const q={sh,w,el:d,f:[...d.children],x:0,y:0,z:0,vx:0,vy:0,vz:0,q:[0,0,0,1],w3:[0,0,0],lab:faces.map((_,i)=>i),k};d.querySelectorAll('.df').forEach((e,i)=>label(q,i,i,0));return q});
  const grab=document.createElement('button');grab.className='dgr';grab.setAttribute('aria-label','Throw the dice');grab.tabIndex=-1;el.appendChild(grab);
  function label(d,face,li,rot){const s=d.f[face].firstElementChild;s.innerHTML=faces[li].h;s.style.transform=rot?`rotate(${rot*360/(F===6?4:3)}deg)`:'';d.lab[face]=li}
  function draw(d){d.w.style.transform=`translate3d(${d.x.toFixed(1)}px,${(d.y-d.z*.55).toFixed(1)}px,0) scale(${(1+d.z/330).toFixed(3)})`;const q=qMul(DTILT,d.q);d.el.style.transform=qMat(q);
    sol.forEach((f,i)=>{const n=qRot(q,f.n);if(n[2]<-.12)return;const l=n[0]*DLIT[0]+n[1]*DLIT[1]+n[2]*DLIT[2];d.f[i].lastElementChild.style.opacity=Math.max(0,Math.min(.4,.5*(.97-l))).toFixed(3)});
    const g=1+d.z/170;d.sh.style.transform=`translate3d(${(d.x+d.z*.12).toFixed(1)}px,${(d.y+R*.5+d.z*.2).toFixed(1)}px,0) scale(${(D/40*g).toFixed(3)})`;d.sh.style.opacity=(.42/g).toFixed(2)}
  const hm=k=>{const[x,y,s=1]=o.home(),g=D*(F===6?1.42:1.5);return[x+(k-(N-1)/2)*g,y,s]};
  const place=()=>{if(!held&&!raf)dice.forEach((d,k)=>{[d.x,d.y]=hm(k);d.z=0;draw(d)});gz()};
  const gz=()=>{const[x,y]=o.home(),w=Math.max(96,D*N*1.6+30),h=Math.max(76,D*1.9);grab.style.cssText=`left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px;`+(armed?'':'display:none')};
  const spin=(d,dt)=>{const w=Math.hypot(...d.w3);if(w>.01)d.q=qNorm(qMul(qAx(...d.w3,w*dt),d.q))};
  /* carrying the dice in your hand: they trail the finger, tumble as it moves and rattle when you shake */
  function carry(){let last=performance.now(),px=held.x,sg=0,tick=0;const f=t=>{if(!held||dead){raf=0;return}const dt=Math.min(.032,(t-last)/1000||.016);last=t;const hv=held.x-px;px=held.x;if(Math.abs(hv)>5&&Math.sign(hv)!==sg){sg=Math.sign(hv);if(t-tick>70){tick=t;buzz('tap');dice.forEach(d=>d.w3=d.w3.map(()=>(Math.random()-.5)*26))}}
      dice.forEach((d,k)=>{const tx=held.x+(k-(N-1)/2)*D*1.02,ty=held.y-44+(k%2?7:-4),ax=(tx-d.x)*420-d.vx*30,ay=(ty-d.y)*420-d.vy*30;d.vx+=ax*dt;d.vy+=ay*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=(58-d.z)*Math.min(1,dt*14);const g=[-d.vy/R*.55,d.vx/R*.55,0];d.w3=d.w3.map((w,i)=>w+(g[i]+[.7,.4,.5][i]-w)*Math.min(1,dt*7));spin(d,dt);draw(d)});raf=requestAnimationFrame(f)};cancelAnimationFrame(raf);raf=requestAnimationFrame(f)}
  const loc=e=>{const r=layer.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  grab.onpointerdown=e=>{if(!armed||held||e.button>0)return;e.preventDefault();const[x,y]=loc(e);el.classList.remove('idle');held={x,y,tr:[[performance.now(),x,y]]};buzz('tap');if(!RM)carry();
    follow(e,{move:(a,b)=>{const[x,y]=loc({clientX:a,clientY:b});held.x=x;held.y=y;held.tr.push([performance.now(),x,y]);if(held.tr.length>7)held.tr.shift()},end:(a,b,off)=>{if(dead||!held)return;if(off||!armed){held=null;cancelAnimationFrame(raf);raf=0;home(260);if(armed)el.classList.add('idle')}else up()}})};
  const up=()=>{const h=held,now=performance.now(),a=h.tr.find(t=>now-t[0]<110)||h.tr[h.tr.length-1],dt=Math.max(16,now-a[0])/1000;held=null;let vx=(h.x-a[1])/dt,vy=(h.y-a[2])/dt;const s=Math.hypot(vx,vy);if(s<260){const g=Math.random()*6.28;vx=vx*.4+Math.cos(g)*320;vy=vy*.4-Math.abs(Math.sin(g))*380-160}else if(s>2100){vx*=2100/s;vy*=2100/s}toss=[vx,vy];const f=armed;arm(null);if(f)f()};
  function arm(f){armed=f;el.classList.toggle('idle',!!f);f?place():gz()}
  /* work the whole roll out first, then number the faces so the right one lands on top, then play it back */
  function sim(v0,vals,quick){const dt=1/120,B=o.area(),rest=o.rest?o.rest():[(B[0]+B[2])/2,(B[1]+B[3])/2],P=dice.map((d,k)=>({x:d.x,y:d.y,z:Math.max(d.z,6),vx:v0[0]*(1+(Math.random()-.5)*.22),vy:v0[1]*(1+(Math.random()-.5)*.22),vz:150+Math.random()*150,q:d.q,w3:[(Math.random()-.5)*22,(Math.random()-.5)*22,(Math.random()-.5)*12],s:0,fr:[]})),hits=[],MAX=quick?.8:1.25;
    for(let i=0;i<120*2.4;i++){const t=i*dt;let all=true;P.forEach((p,k)=>{if(p.s===2){p.fr.push(p.fr[p.fr.length-1]);return}all=false;
        if(p.s===0){const sp=Math.hypot(p.vx,p.vy);p.vz-=2300*dt;p.z+=p.vz*dt;if(p.z<=0){p.z=0;if(p.vz<-90){hits.push(t);p.vz=Math.min(420,Math.max(-p.vz*.4,sp*.17));p.vx*=.8;p.vy*=.8;const g=sp/R*.8;p.w3=[-p.vy/(sp||1)*g+(Math.random()-.5)*7,p.vx/(sp||1)*g+(Math.random()-.5)*7,(Math.random()-.5)*9]}else{p.vz=0;p.vx*=Math.exp(-6*dt);p.vy*=Math.exp(-6*dt)}}
          p.vx+=(rest[0]-p.x)*5.5*dt;p.vy+=(rest[1]-p.y)*5.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const m=R+5;
          if(p.x<B[0]+m){p.x=B[0]+m;p.vx=Math.abs(p.vx)*.66;p.w3[1]*=-.8;hits.push(t)}if(p.x>B[2]-m){p.x=B[2]-m;p.vx=-Math.abs(p.vx)*.66;p.w3[1]*=-.8;hits.push(t)}if(p.y<B[1]+m){p.y=B[1]+m;p.vy=Math.abs(p.vy)*.66;p.w3[0]*=-.8;hits.push(t)}if(p.y>B[3]-m){p.y=B[3]-m;p.vy=-Math.abs(p.vy)*.66;p.w3[0]*=-.8;hits.push(t)}
          const w=Math.hypot(...p.w3);p.q=qNorm(qMul(qAx(...p.w3,w*dt),p.q));
          if((p.z===0&&p.vz===0&&sp<95)||t>MAX+k*.05&&p.z<8){p.s=1;p.t0=t;p.q0=p.q;p.z0=p.z;let bi=0,bz=-2;sol.forEach((f,j)=>{const z=qRot(p.q,f.n)[2];if(z>bz){bz=z;bi=j}});const n=qRot(p.q,sol[bi].n),ax=v3x(n,[0,0,1]),al=Math.hypot(...ax);let q=al>1e-4?qNorm(qMul(qAx(...ax,Math.asin(Math.min(1,al))*(n[2]<0?-1:1)+(n[2]<0?Math.PI:0)),p.q)):p.q;
            // turn it a little so the number reads the right way up
            const upv=qRot(q,sol[bi].v.map(x=>-x)),st=F===6?90:120,ang=Math.atan2(upv[0],-upv[1])*180/Math.PI,rot=((Math.round(-ang/st)%(360/st))+360/st)%(360/st);let left=ang+rot*st;left=((left+180)%360+360)%360-180;p.q1=qNorm(qMul(qAx(0,0,1,-(left-(Math.random()-.5)*(F===6?34:16))*Math.PI/180),q));p.top=bi;p.rot=rot}}
        else{const u=Math.min(1,(t-p.t0)/.2),e=1-Math.pow(1-u,2.2);p.q=qSlerp(p.q0,p.q1,e);p.vx*=Math.exp(-11*dt);p.vy*=Math.exp(-11*dt);p.x=Math.max(B[0]+R,Math.min(B[2]-R,p.x+p.vx*dt));p.y=Math.max(B[1]+R,Math.min(B[3]-R,p.y+p.vy*dt));p.z=p.z0*(1-u)+Math.sin(u*Math.PI)*5;if(u>=1){p.s=2;p.z=0;hits.push(t)}}
        p.fr.push([p.x,p.y,p.z,...p.q])});
      for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){const p=P[a],q=P[b],dx=q.x-p.x,dy=q.y-p.y,dd=Math.hypot(dx,dy)||1,mn=R*2.5;if(dd<mn&&Math.abs(p.z-q.z)<D){const nx=dx/dd,ny=dy/dd,ov=mn-dd,pm=p.s===2?0:q.s===2?1:.5;p.x-=nx*ov*pm;p.y-=ny*ov*pm;q.x+=nx*ov*(1-pm);q.y+=ny*ov*(1-pm);const rv=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;if(rv<0){if(p.s!==2){p.vx+=rv*nx*.9;p.vy+=rv*ny*.9}if(q.s!==2){q.vx-=rv*nx*.9;q.vy-=rv*ny*.9}hits.push(t)}[p,q].forEach(z=>{if(z.fr.length&&z.s!==2){z.fr[z.fr.length-1][0]=z.x;z.fr[z.fr.length-1][1]=z.y}})}}
      if(all)break}
    P.forEach((p,k)=>{const d=dice[k],want=faces.findIndex(f=>f.v===vals[k]),opp=want^1,rs=shuffle([...Array(F/2).keys()].filter(i=>i!==want>>1)),tp=p.top;label(d,tp,want,p.rot);label(d,tp^1,opp,0);let j=0;for(let i=0;i<F;i+=2)if(i>>1!==tp>>1){const a=rs[j++]*2,f=rand(2);label(d,i,a+f,rand(3));label(d,i+1,a+1-f,rand(3))}});
    return{P,hits}}
  async function throwTo(vals,{quick,quiet,now}={}){cancelAnimationFrame(raf);raf=0;arm(null);show();if(RM||now){toss=null;dice.forEach((d,k)=>{const w=faces.findIndex(f=>f.v===vals[k]);[d.x,d.y]=hm(k);d.z=0;d.q=[0,0,0,1];label(d,0,w,0);label(d,1,w^1,0);if(F===8)d.q=flat(0);draw(d)});return}
    const v=toss||(()=>{const[hx,hy]=hm(0),B=o.area(),g=Math.atan2((B[1]+B[3])/2-hy,(B[0]+B[2])/2-hx)+(Math.random()-.5)*1.5,s=720+Math.random()*420;return[Math.cos(g)*s,Math.sin(g)*s]})();toss=null;const{P,hits}=sim(v,vals,quick);
    await new Promise(done=>{const t0=performance.now(),L=P[0].fr.length;let h=0,sent=0;const f=t=>{if(dead)return;const s=(t-t0)/1000*(quick?1.25:1),i=Math.min(L-1,Math.max(0,s*120|0));while(h<hits.length&&hits[h]<=s){if(!quiet&&sent<6&&(h===0||hits[h]-hits[h-1]>.03)){buzz('tap');sent++}h++}
        dice.forEach((d,k)=>{const r=P[k].fr[i];d.x=r[0];d.y=r[1];d.z=r[2];d.q=[r[3],r[4],r[5],r[6]];draw(d)});if(i<L-1)raf=requestAnimationFrame(f);else{raf=0;dice.forEach(d=>{d.vx=d.vy=0;d.w3=[0,0,0]});done()}};raf=requestAnimationFrame(f)})}
  const flat=i=>{const n=sol[i].n,ax=v3x(n,[0,0,1]),al=Math.hypot(...ax);let q=al<1e-4?[0,0,0,1]:qAx(...ax,Math.atan2(al,n[2]));const u=qRot(q,sol[i].v.map(x=>-x));return qNorm(qMul(qAx(0,0,1,-Math.atan2(u[0],-u[1])),q))};
  /* slide back to where the dice live between rolls */
  function home(ms=420){if(RM||dead){place();return Promise.resolve()}return new Promise(done=>{const t0=performance.now(),S=dice.map(d=>[d.x,d.y,d.z]);cancelAnimationFrame(raf);const f=t=>{if(dead)return;const u=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-u,3);dice.forEach((d,k)=>{const[hx,hy]=hm(k);d.x=S[k][0]+(hx-S[k][0])*e;d.y=S[k][1]+(hy-S[k][1])*e;d.z=S[k][2]*(1-e)+Math.sin(u*Math.PI)*26;draw(d)});if(u<1)raf=requestAnimationFrame(f);else{raf=0;gz();done()}};raf=requestAnimationFrame(f)})}
  function show(){if(shown)return;shown=true;el.classList.add('on');place();if(!RM)dice.forEach((d,k)=>anim(d.w.firstElementChild.parentNode,{opacity:[0,1]},{duration:140}))}
  function hide(){if(!shown)return;shown=false;el.classList.remove('on')}
  const paint=(c,i='#1f1d1a')=>{col=c;ink=i;el.style.setProperty('--dc',c);el.style.setProperty('--di',i)};paint(o.color||col);
  // tilt a fresh die so you can see it is a solid
  if(F===8)dice.forEach(d=>d.q=flat(0));else dice.forEach((d,k)=>d.q=qAx(0,0,1,(k?-1:1)*.14));place();if(!o.hidden)show();
  return{arm,throwTo,home,show,hide,paint,place,el,rect:()=>{const r=layer.getBoundingClientRect(),x=dice.reduce((a,d)=>a+d.x,0)/N,y=dice.reduce((a,d)=>a+d.y,0)/N;return{x:r.left+x,y:r.top+y}},get held(){return !!held},tops:()=>dice.map(d=>{let b=0,z=-2;sol.forEach((f,i)=>{const n=qRot(d.q,f.n)[2];if(n>z){z=n;b=i}});return[faces[d.lab[b]].v,+z.toFixed(3),Math.round(d.x),Math.round(d.y)]}),end(){dead=true;cancelAnimationFrame(raf);el.remove()}}}

/* ---------- a card made of strips, so it really bends ---------- */
const BN=12;
function bendy(w,h,face,back){const el=document.createElement('div');el.className='bcd';el.style.cssText=`width:${w}px;height:${h}px;margin:${-h/2}px 0 0 ${-w/2}px`;const sh=h/BN,mk=(c,html,top,i)=>`<div class="bst ${c}" style="height:${(sh+.8).toFixed(2)}px" data-i="${i}"><div class="bin" style="height:${h}px;top:${(-top).toFixed(2)}px">${html}</div><s></s></div>`;
  el.innerHTML=Array.from({length:BN},(_,i)=>mk('b',back,i*sh,i)+mk('f',face,h-(i+1)*sh,i)).join('');const B=[...el.querySelectorAll('.b')],F=[...el.querySelectorAll('.f')],SB=B.map(e=>e.lastElementChild),SF=F.map(e=>e.lastElementChild);
  // L: how far the bottom edge is peeled up (0 to h and a bit). k: how much the whole card bows
  const rad=h*.115,FULL=h+Math.PI*rad;
  function bend(L,k,fl=0){const f=h-L,th=[],Y=[],Z=[];let y=0,z=0,lo=0,hi=0;for(let i=0;i<BN;i++){const s=(i+.5)*sh-f,t=(s<=0?0:Math.min(Math.PI,s/rad))+k*((i+.5)/BN-.5);th.push(t);Y.push(y+Math.cos(t)*sh/2);Z.push(z+Math.sin(t)*sh/2);y+=Math.cos(t)*sh;z+=Math.sin(t)*sh;lo=Math.min(lo,y);hi=Math.max(hi,y)}
    const m=(Y[BN>>1]+Y[(BN>>1)-1])/2,mz=k&&!L?(Z[BN>>1]+Z[(BN>>1)-1])/2:0,sy=L?-(lo+hi)/2:-m,edge=y;
    for(let i=0;i<BN;i++){const t=th[i],te=t+fl,tr=`translate3d(0,${(h/2+Y[i]+sy-sh/2).toFixed(2)}px,${(Z[i]-mz).toFixed(2)}px) rotateX(${(t*57.2958).toFixed(2)}deg)`;B[i].style.transform=tr;F[i].style.transform=tr+' rotateX(180deg)';
      const under=L>2&&t<.3&&Y[i]>edge-16?.3*Math.max(0,1-(edge-Y[i])/16*(edge>Y[i]?1:0)):0;SB[i].style.opacity=Math.min(.55,Math.abs(Math.sin(te))*.42+under).toFixed(3);SF[i].style.opacity=Math.min(.5,(1+Math.cos(te))*.3+Math.abs(Math.sin(te))*.16).toFixed(3)}return L?(hi-lo)/h:1}
  bend(0,0);return{el,bend,FULL,w,h}}
/* a springy card in a full-screen layer. st is where it is, tg is where it wants to be: x, y centre; r turn; f flip (0 back, 180 face); s size; L peel; k bow */
const CK={x:[210,24],y:[210,24],r:[180,17],f:[120,15],s:[230,22],L:[240,21],k:[170,11]};
function liveCard(w,h,face,back,at){let lay=$('.cly');if(!lay){lay=document.createElement('div');lay.className='cly';document.body.appendChild(lay)}const c=bendy(w,h,face,back),wrap=document.createElement('div');wrap.className='cwr';const sh=document.createElement('i');sh.className='csh';sh.style.cssText=`width:${w}px;height:${h}px;margin:${-h/2}px 0 0 ${-w/2}px`;wrap.appendChild(c.el);lay.append(sh,wrap);
  const st={x:0,y:0,r:0,f:0,s:1,L:0,k:0,...at},tg={...st},v={x:0,y:0,r:0,f:0,s:0,L:0,k:0};let raf=0,last=0,dead=false,wait=[],K=CK;
  const draw=()=>{const ex=c.bend(Math.max(0,Math.min(c.FULL,st.L)),st.k,st.f*.01745);const lift=Math.max(0,st.s-.9);wrap.style.transform=`translate3d(${st.x.toFixed(1)}px,${st.y.toFixed(1)}px,0)`;c.el.style.transform=`rotateZ(${st.r.toFixed(2)}deg) rotateX(${(-st.f+(st.L>1?14:0)).toFixed(2)}deg) scale(${st.s.toFixed(3)})`;sh.style.transform=`translate3d(${st.x.toFixed(1)}px,${(st.y+8+lift*22).toFixed(1)}px,0) rotateZ(${st.r.toFixed(2)}deg) scale(${(st.s*.97).toFixed(3)},${(st.s*.97*ex*Math.max(.2,Math.abs(Math.cos(st.f*.01745)))).toFixed(3)})`};
  const f=t=>{if(dead){raf=0;return}const dt=Math.min(.03,(t-last)/1000||.016);last=t;let on=false;for(let q=0;q<2;q++)for(const n in tg){const[a,b]=K[n]||CK[n],d=dt/2;v[n]+=((tg[n]-st[n])*a-v[n]*b)*d;st[n]+=v[n]*d}
    for(const n in tg){const e=n==='s'||n==='k'?.004:.35;if(Math.abs(tg[n]-st[n])>e||Math.abs(v[n])>e*14)on=true}if(!on)Object.assign(st,tg);draw();if(on)raf=requestAnimationFrame(f);else{raf=0;const w=wait;wait=[];w.forEach(r=>r())}};
  const go=()=>{if(RM){Object.assign(st,tg);draw();return}if(!raf&&!dead){last=performance.now();raf=requestAnimationFrame(f)}};draw();
  const o={el:wrap,st,tg,v,c,w,h,go,stiff(k){K={...CK,...k}},to(p,now){Object.assign(tg,p);if(now){Object.assign(st,p);for(const n in p)v[n]=0}go()},rest:()=>RM||!raf?Promise.resolve():new Promise(r=>wait.push(r)),kill(){dead=true;cancelAnimationFrame(raf);wrap.remove();sh.remove();const l=$('.cly');if(l&&!l.children.length)l.remove()},fade(ms=150){dead=true;cancelAnimationFrame(raf);const a=anim(wrap,{opacity:[1,0]},{duration:ms,fill:'forwards'});anim(sh,{opacity:[1,0]},{duration:ms,fill:'forwards'});const x=()=>{wrap.remove();sh.remove()};a?a.onfinish=x:x()}};return o}
const clearCards=()=>document.querySelectorAll('.cly').forEach(e=>e.remove());
const mid=r=>[r.left+r.width/2,r.top+r.height/2],nap=ms=>new Promise(r=>setTimeout(r,ms));

/* bend a face-down card up to look at it. el is the card in your hand; the big copy shows above your thumb.
   Pull up slowly to peek, all the way to turn it over. Tap for a quick look. seen(all) runs once you have seen it */
function peekOn(el,{w=168,h=236,face,back,at,seen,keep,own,find}){el.style.touchAction='none';el.onpointerdown=e=>{if(el.dataset.pk||e.button>0)return;e.preventDefault();e.stopPropagation();const r=el.getBoundingClientRect(),[cx,cy]=mid(r),c=own||liveCard(w,h,face(),back,{x:cx,y:cy,s:r.width/w,r:+(el.dataset.r||0)}),y0=e.clientY,x0=e.clientX,t0=performance.now(),[tx,ty]=at?at():[innerWidth/2,Math.max(h/2+64,r.top-h/2-34)];let done=false,moved=false,tick=false;el.dataset.pk='1';if(!own)el.style.opacity='0';buzz('tap');c.stiff({L:[420,34]});c.to({x:tx,y:ty,s:1,r:0});
    // fly back into the hand. If the hand was redrawn meanwhile, go to the same card in the new one, or just fade
    const home=async()=>{const q=el.isConnected?el:find&&find();delete el.dataset.pk;if(q){const r=q.getBoundingClientRect(),[x,y]=mid(r);q.style.opacity='0';c.to({x,y,s:r.width/w,r:+(q.dataset.r||0)});await Promise.race([c.rest(),nap(420)]);q.style.opacity='';c.kill()}else c.fade(160)};
    const down=async()=>{c.stiff({L:[210,13]});c.to({L:0,r:0});await nap(RM?0:190);if(own)delete el.dataset.pk;else home()};
    const fin=async full=>{if(done)return;done=true;if(full){buzz('ok');c.to({L:c.c.FULL});seen&&seen(true);if(own)return;await nap(RM?0:240);home();return}
      if(!moved&&performance.now()-t0<350){c.to({L:RM?c.c.FULL:h*.92});seen&&seen(false);await nap(1250);if(!c.el.isConnected)return}down()};
    follow(e,{move:(x,y)=>{if(done)return;const d=Math.max(0,y0-y);if(Math.hypot(x-x0,y-y0)>7)moved=true;c.to({L:Math.min(c.c.FULL,d*1.7),r:Math.max(-7,Math.min(7,(x-x0)/16))});if(d*1.7>h*.4&&!tick){tick=true;buzz('ok');seen&&seen(false)}if(d*1.7>=c.c.FULL&&keep)fin(true)},end:()=>fin(false)})}}

/* a deck you pull a card from. spot: the deck's element. Resolves with the live card once it has landed face up (or face down if secret).
   auto plays it for a computer, or when you tap */
function pullCard(spot,{w=196,h=274,face,back,to,secret,auto,quick}){let go;const pr=new Promise(res=>{const S=()=>spot.getBoundingClientRect();let c=null,st=null,done=false;const mk=()=>{const r=S(),[x,y]=mid(r);c=liveCard(w,h,face,back,{x,y,s:r.width/w});spot.classList.add('out')};
    const land=async(vx=0,vy=0)=>{if(done)return;done=true;spot.onpointerdown=spot.onclick=null;const[x,y]=to();c.stiff({x:[130,18],y:[130,18],f:[95,14.5]});c.v.x=vx;c.v.y=vy;c.v.k+=quick?5:9;c.to({x,y,s:1,r:0,k:0,f:secret?0:180});if(!auto)buzz('tap');await nap(RM?0:quick?330:430);if(!auto)buzz('ok');spot.classList.remove('out');res(c)};
    if(auto){mk();c.to({y:c.st.y-26,k:.5});setTimeout(()=>land(),RM?0:quick?90:170);return}
    spot.onclick=e=>{if(e.detail===0)go()};
    const drop=(x,y,off)=>{const a=st;st=null;if(!a||done)return;const d=Math.hypot(x-a.x,y-a.y),tap=d<9&&performance.now()-a.t<450;if(!off&&(tap||d>46||Math.hypot(a.vx,a.vy)>420&&d>14))land(a.vx*.6,a.vy*.6);else{const r=S(),q=c;c=null;if(!spot.isConnected){q.fade();return}const[u,v]=mid(r);q.to({x:u,y:v,s:r.width/w,r:0,k:0});setTimeout(()=>{q.kill();if(!c)spot.classList.remove('out')},260)}};
    spot.onpointerdown=e=>{if(done||st||e.button>0)return;e.preventDefault();e.stopPropagation();if(!c)mk();st={x:e.clientX,y:e.clientY,t:performance.now(),lx:e.clientX,ly:e.clientY,lt:performance.now(),vx:0,vy:0,ox:c.st.x,oy:c.st.y};buzz('tap');c.stiff({x:[520,34],y:[520,34]});c.to({s:S().width/w*1.12,k:.35});
      follow(e,{move:(x,y)=>{if(!st)return;const t=performance.now(),dt=Math.max(8,t-st.lt)/1000;st.vx=st.vx*.6+(x-st.lx)/dt*.4;st.vy=st.vy*.6+(y-st.ly)/dt*.4;st.lx=x;st.ly=y;st.lt=t;const dx=x-st.x,dy=y-st.y,d=Math.hypot(dx,dy);c.to({x:st.ox+dx,y:st.oy+dy-Math.min(30,d*.4),r:Math.max(-16,Math.min(16,st.vx/70)),k:Math.max(-1.3,Math.min(1.3,.3-st.vy/900)),s:S().width/w*(1.12+Math.min(.5,d/300))});if(d>150){const a=st;st=null;land(a.vx*.5,a.vy*.5)}},end:drop})};
    go=()=>{if(done||st)return;if(!c)mk();c.to({y:c.st.y-30,k:.6});setTimeout(()=>land(),RM?0:150)}});pr.go=()=>go&&go();return pr}
const deckHTML=(back,n=4,cls='')=>`<button class="dk ${cls}" aria-label="Pull a card">${Array.from({length:n},(_,i)=>`<i style="transform:translate(${(n-1-i)*1.6}px,${(n-1-i)*-1.6}px)">${back}</i>`).join('')}</button>`;
// card faces and backs. cardF has a picture, cardT is mostly words
const cardB=(b,f,art)=>`<div class="cfx cb" style="--b:${b};--f:${f}"><i>${art}</i></div>`;
const cardF=(b,t,art,p='')=>`<div class="cfx cf" style="--b:${b}"><b>${t}</b><i>${art}</i>${p?`<p>${p}</p>`:''}</div>`;
const cardT=(b,l,t,art,f='')=>`<div class="cfx ct" style="--b:${b}"><small>${l}</small><i>${art}</i><b>${t}</b>${f?`<p>${f}</p>`:''}</div>`;
/* a card already face up: press it and it lifts and bows under your finger */
function flexOn(el,o={}){el.style.touchAction=o.pan||'none';el.addEventListener('pointerdown',e=>{if(RM||el.dataset.pk||e.button>0)return;const r=el.getBoundingClientRect(),[x,y]=mid(r),w=r.width,h=r.height,html=el.innerHTML,c=liveCard(w,h,html,html,{x,y,f:180});el.dataset.pk='1';el.style.opacity='0';buzz('tap');c.to({s:1.22,y:y-22});follow(e,{move:(a,b)=>{const dx=a-e.clientX,dy=b-e.clientY;c.to({k:Math.max(-2.1,Math.min(2.1,-dy/62)),r:Math.max(-14,Math.min(14,dx/7)),x:x+dx*.35,y:y-22+dy*.3})},end:async()=>{c.stiff({k:[260,9]});c.to({x,y,s:1,r:0,k:0});await nap(330);el.style.opacity='';delete el.dataset.pk;c.kill()}})})}
