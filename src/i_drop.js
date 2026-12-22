
/* ---------- NEON DROP (original aim-and-bounce peg game) ---------- */
const NeonDrop=()=>Arcade({id:'drop',n:'Neon Drop',how:'Slide anywhere like a trackpad to turn the cannon, then hit FIRE. Light up every pink neon peg with 10 balls. Land in the taxi for a free ball.',W:320,H:480,extra:'Balls',pad:'fire',
 create(api){const W=320,H=480,BR=5.5,PR=6.8,LX=160,LY=30,GR=520,TOP=86,BOT=404;
  let level=1,score=0,balls=10,phase='aim',aim=Math.PI/2,pegs=[],shot=[],flying=[],floaters=[],slow=0,slowT=0,fever=false,clearT=0,popQ=[],popT=0,shotPts=0,cartT=0,stuckT=0,lastP={x:0,y:0},intro=0,msg=null,ended=false,trail=[],twinUsed=false;
  const pinkTotal=()=>pegs.filter(p=>p.t==='o').length+shot.filter(p=>p.t==='o').length;
  let pinkStart=0,pinkHit=0;
  const mult=()=>{const f=pinkStart?pinkHit/pinkStart:0;return f>=.88?10:f>=.75?5:f>=.6?3:f>=.4?2:1};
  // ---- board layouts: a different shape each level ----
  const LAYOUTS=[
   ()=>{const o=[];for(let r=0;r<8;r++){const n=r%2?9:10;for(let i=0;i<n;i++)o.push([30+(r%2?14:0)+i*29,TOP+18+r*38])}return o},
   ()=>{const o=[];for(const [R,n] of [[118,30],[78,20],[40,10]])for(let i=0;i<n;i++){const a=i/n*Math.PI*2;o.push([160+Math.cos(a)*R,250+Math.sin(a)*R*.95,{ring:R,a,spin:R===78?.35:R===118?-.2:.5}])}return o},
   ()=>{const o=[];for(let k=0;k<5;k++)for(let i=0;i<13;i++){const t=i/12;o.push([28+t*264,TOP+30+k*62+Math.sin(t*Math.PI)*(k%2?-26:26)])}return o},
   ()=>{const o=[],bs=[[18,70,150],[96,50,210],[154,60,120],[222,80,180]];for(const [x,w,h] of bs){const top=BOT-h;for(let y=top;y<=BOT;y+=24){o.push([x+6,y]);o.push([x+w-6,y])}for(let xx=x+30;xx<x+w-20;xx+=24)o.push([xx,top-8]);for(let y=top+30;y<BOT;y+=48)for(let xx=x+28;xx<x+w-20;xx+=26)o.push([xx,y])}return o.filter(p=>p[1]>TOP)},
   ()=>{const o=[];for(let i=0;i<70;i++){const a=i*.42,R=14+i*1.85;o.push([160+Math.cos(a)*R*1.05,250+Math.sin(a)*R*.92])}return o.filter(p=>p[0]>16&&p[0]<304&&p[1]>TOP&&p[1]<BOT)},
   ()=>{const o=[];for(let k=0;k<6;k++)for(let i=0;i<11;i++){const zig=(i%2?1:-1)*14;o.push([26+i*26.8,TOP+22+k*54+zig])}return o},
   ()=>{const o=[];for(const cx of [84,236])for(let r=0;r<5;r++)for(let i=-r;i<=r;i+=1)o.push([cx+i*22,TOP+20+r*26]);for(let i=0;i<12;i++)o.push([30+i*23.6,TOP+170]);for(let r=0;r<5;r++)for(let i=-(4-r);i<=4-r;i++)o.push([160+i*22,TOP+214+r*26]);return o},
   ()=>{const o=[],rnd=seeded(level*977+13);let tries=0;while(o.length<74&&tries<4000){tries++;const x=22+rnd()*276,y=TOP+12+rnd()*(BOT-TOP-12);if(o.every(p=>(p[0]-x)**2+(p[1]-y)**2>26*26))o.push([x,y])}return o}];
  const build=()=>{const L=LAYOUTS[(level-1)%LAYOUTS.length]();pegs=L.map(([x,y,o],i)=>({x,y,bx:x,by:y,t:'b',lit:false,ring:o&&level>=2?o:null,born:i*.012+Math.random()*.08}));
   const idx=pegs.map((_,i)=>i).sort(()=>Math.random()-.5),np=Math.min(25,Math.round(pegs.length*.33));idx.slice(0,np).forEach(i=>pegs[i].t='o');idx.slice(np,np+2).forEach(i=>pegs[i].t='g');
   pinkStart=np;pinkHit=0;fever=false;phase='aim';balls=10;api.extra(balls);intro=0;twinUsed=false;movePurple()};
  const movePurple=()=>{pegs.forEach(p=>{if(p.t==='p')p.t='b'});const bl=pegs.filter(p=>p.t==='b'&&!p.lit);if(bl.length)bl[rand(bl.length)].t='p'};
  const pegCol=p=>p.t==='o'?FUN.neonP:p.t==='g'?'#5cff8a':p.t==='p'?'#b46bff':'#ffd58a';
  const pts=p=>p.t==='o'?100:p.t==='p'?500:10;
  const cart=()=>{const x=160+Math.sin(cartT*.9)*118;return{x,y:H-22,w:58}};
  const fire=()=>{if(phase!=='aim'||ended||balls<=0||intro<.5)return;balls--;api.extra(balls);phase='fly';shotPts=0;stuckT=0;
   flying=[{x:LX+Math.cos(aim)*22,y:LY+Math.sin(aim)*22,vx:Math.cos(aim)*430,vy:Math.sin(aim)*430}];trail=[];flash=1;api.buzz('ok');firePop();setReady(false)};
  // invisible trackpad: where your finger is doesn't matter, only how far it slides. slow slides = fine aim, fast slides = big turns
  const pad=new Map();
  const padDown=(id,e)=>{if(e)pad.set(id,e.clientX)};
  const padMove=(id,e)=>{if(!e||!pad.has(id)||ended)return;const dx=e.clientX-pad.get(id);pad.set(id,e.clientX);if(!dx)return;
   const k=.0018+.0042*Math.min(1,Math.abs(dx)/14);aim=Math.max(.12,Math.min(Math.PI-.12,aim-dx*k))};
  const float=(x,y,t,col,big)=>floaters.push({x,y,t,col,l:big?1.4:.8,m:big?1.4:.8,big});
  const hitPeg=(p,b)=>{if(p.lit){return}p.lit=true;p.lt=0;const v=pts(p)*mult();shotPts+=v;score+=v;api.score(score);float(p.x,p.y-12,'+'+v,pegCol(p));api.buzz('tap');
   if(p.t==='o'){pinkHit++;if(pinkHit===pinkStart){fever=true;slow=1;slowT=1.6;api.buzz('win');msg={t:'CITY LIGHTS!',l:1.8};api.shake(5)}else if(pinkStart-pinkHit===1&&!fever){msg={t:'ONE LEFT!',l:1}}}
   if(p.t==='g'&&!twinUsed&&flying.length<2){twinUsed=true;flying.push({x:b.x,y:b.y,vx:-b.vx*.9,vy:b.vy*.9-60});float(p.x,p.y-26,'TWIN BALL!','#5cff8a',true)}
   if(p.t==='p')float(p.x,p.y-26,'BONUS!','#b46bff',true)};
  const pegPos=p=>{if(p.ring){const a=p.ring.a+cartT*p.ring.spin;p.x=160+Math.cos(a)*p.ring.ring;p.y=250+Math.sin(a)*p.ring.ring*.95}};
  const endShot=()=>{phase='clear';popQ=pegs.filter(p=>p.lit).sort((a,b)=>a.y-b.y);popT=0};
  const afterClear=()=>{
   if(shotPts>0&&!fever){const fs=shotPts;if(fs>=2500)float(160,240,'Big shot! '+fs.toLocaleString(),FUN.neonY,true)}
   if(fever){const bonus=balls*1000;score+=bonus;api.score(score);msg={t:'LEVEL '+level+' CLEAR',s:balls?`+${bonus.toLocaleString()} for ${balls} spare ball${balls>1?'s':''}`:'',l:2.2};api.buzz('win');level++;phase='next';clearT=2.2;return}
   if(pegs.filter(p=>p.t==='o').length&&balls<=0){ended=true;msg={t:'OUT OF BALLS',l:2};later(()=>api.over({score,text:`Level ${level} · score ${score.toLocaleString()}`}),900);return}
   phase='aim';movePurple()};
  // feaver bins: shown once every pink peg is lit
  const BINS=[[0,64,2500],[64,128,10000],[128,192,50000],[192,256,10000],[256,320,2500]];
  const path=()=>{const o=[];let x=LX+Math.cos(aim)*22,y=LY+Math.sin(aim)*22,vx=Math.cos(aim)*430,vy=Math.sin(aim)*430;
   for(let i=0;i<90;i++){const dt=1/60;vy+=GR*dt;x+=vx*dt;y+=vy*dt;if(x<BR||x>W-BR){vx=-vx;x=Math.max(BR,Math.min(W-BR,x))}if(i%3===0)o.push([x,y]);if(pegs.some(p=>(p.x-x)**2+(p.y-y)**2<(PR+BR)**2)||y>H)break}return o};
  // ---- the FIRE button: the only way to shoot (dragging just aims) ----
  const fb=$('#fireb'),fl=$('#firel');let ready=false,flash=0;
  const setReady=on=>{if(on===ready)return;ready=on;fb.classList.toggle('off',!on);swap(fl,on?'Fire':ended?'Out':'In play');
   if(on)anim(fb.firstElementChild,[{transform:'scale(.82)',filter:'blur(2px)'},{transform:'scale(1)',filter:'blur(0)'}],{duration:SPR.pop.d,easing:SPR.pop.e})};
  const firePop=()=>{const r=document.createElement('i');r.className='fring';fb.parentNode.appendChild(r);
   const a=anim(r,[{transform:'scale(1)',opacity:.9},{transform:'scale(1.14,1.5)',opacity:0}],{duration:520,easing:'cubic-bezier(.2,.7,.3,1)'});if(a)a.onfinish=()=>r.remove();else r.remove();
   anim(fb.firstElementChild,[{transform:'scale(.9)'},{transform:'scale(1.18)',offset:.3},{transform:'scale(1)'}],{duration:SPR.pop.d,easing:'ease-out'})};
  const press=()=>{fb.classList.add('dn');buzz('tap')},release=()=>fb.classList.remove('dn');
  fb.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(api.state==='ready'||api.state==='paused'){api.start();return}press();if(ready)fire()};
  fb.onpointerup=fb.onpointercancel=fb.onpointerleave=release;
  build();
  return{extra0:10,label1:()=>score,
   down(x,y,id,e){padDown(id,e)},move(x,y,id,e){padMove(id,e)},up(id){pad.delete(id)},
   dir(d){if(d==='left')aim=Math.min(Math.PI-.12,aim+.03);if(d==='right')aim=Math.max(.12,aim-.03)},key(k){if(k==='space'&&ready){press();fire();later(release,110)}},
   update(rdt){setReady(phase==='aim'&&!ended&&balls>0&&intro>=.5);flash=Math.max(0,flash-rdt*4);if(slowT>0){slowT-=rdt;if(slowT<=0)slow=0}const dt=slow?rdt*.28:rdt;cartT+=dt;intro=Math.min(2,intro+rdt);
    pegs.forEach(p=>{pegPos(p);if(p.lit)p.lt+=rdt});
    floaters.forEach(f=>{f.l-=rdt;f.y-=rdt*(f.big?18:30)});floaters=floaters.filter(f=>f.l>0);if(msg){msg.l-=rdt;if(msg.l<=0)msg=null}
    if(phase==='next'){clearT-=rdt;if(clearT<=0)build();return}
    if(phase==='clear'){popT-=rdt;while(popT<=0&&popQ.length){const p=popQ.shift();pegs.splice(pegs.indexOf(p),1);api.burst(p.x,p.y,7,pegCol(p),{sp:110,life:.45,size:3,g:300});popT+=.035}if(!popQ.length&&popT<=0)afterClear();return}
    if(phase!=='fly')return;
    const c=cart();
    for(const b of flying){
     for(let s=0;s<2;s++){const h=dt/2;b.vy+=GR*h;b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.x<BR){b.x=BR;b.vx=Math.abs(b.vx)*.9}if(b.x>W-BR){b.x=W-BR;b.vx=-Math.abs(b.vx)*.9}if(b.y<BR){b.y=BR;b.vy=Math.abs(b.vy)*.6}
      for(const p of pegs){const dx=b.x-p.x,dy=b.y-p.y,d2=dx*dx+dy*dy,R=PR+BR;if(d2<R*R&&d2>0){const d=Math.sqrt(d2),nx=dx/d,ny=dy/d;b.x=p.x+nx*R;b.y=p.y+ny*R;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.66*vn*nx;b.vy-=1.66*vn*ny;b.vx+=(Math.random()-.5)*10;const sp=Math.hypot(b.vx,b.vy);if(sp<90){b.vx*=90/sp;b.vy*=90/sp}}hitPeg(p,b)}}
      if(!fever){for(const ex of [c.x-c.w/2,c.x+c.w/2]){const dx=b.x-ex,dy=b.y-(c.y-6),R=4+BR;if(dx*dx+dy*dy<R*R){const d=Math.hypot(dx,dy)||1,nx=dx/d,ny=dy/d;b.x=ex+nx*R;b.y=c.y-6+ny*R;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.6*vn*nx;b.vy-=1.6*vn*ny}}}
       if(!b.done&&b.vy>0&&b.y>c.y-6&&b.y<c.y+8&&Math.abs(b.x-c.x)<c.w/2-4){b.done=true;b.gone=true;balls++;api.extra(balls);api.buzz('win');float(c.x,c.y-24,'FREE BALL!',FUN.neonY,true);api.burst(c.x,c.y-6,16,FUN.neonY,{sp:150,life:.6,size:3.5,sq:1})}}
      else if(!b.done&&b.y>H-34){b.done=true;b.gone=true;const bin=BINS.find(([a,z])=>b.x>=a&&b.x<z)||BINS[2];score+=bin[2];api.score(score);float(b.x,H-60,'+'+bin[2].toLocaleString(),FUN.neonY,true);api.burst(b.x,H-34,30,FUNC[rand(8)],{sp:220,life:.9,size:4,sq:1,g:300});api.shake(4)}
      if(b.y>H+12)b.gone=true}
     trail.push([b.x,b.y]);if(trail.length>14)trail.shift()}
    // a ball that stops making its way down (wedged or rattling): pop the lit pegs around it
    for(const b of flying){if(b.my==null||b.y>b.my+10){b.my=b.y;b.st=0}else b.st+=dt;
     if(b.st>1.6){const near=pegs.filter(p=>p.lit&&Math.hypot(p.x-b.x,p.y-b.y)<PR+BR+12);near.forEach(p=>{pegs.splice(pegs.indexOf(p),1);api.burst(p.x,p.y,7,pegCol(p),{sp:100,life:.4,size:3})});if(!near.length)b.vx+=(Math.random()-.5)*160;b.st=0;b.my=b.y}}
    flying=flying.filter(b=>!b.gone);if(!flying.length){slow=0;slowT=0;endShot()}},
   draw(c,time){
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0f1230');g.addColorStop(1,'#2a1f4d');c.fillStyle=g;c.fillRect(0,0,W,H);
    const st=this._st||(this._st=(()=>{const r=seeded(31),o=[];for(let i=0;i<40;i++)o.push([r()*W,r()*H*.8,r()*1.4+.4,r()*6]);const b=[];let x=-6;while(x<W){const w=24+r()*30,h=40+r()*120;b.push([x,w,h,r()]);x+=w+2}return{s:o,b}})());
    st.s.forEach(([x,y,s,p])=>{c.globalAlpha=.25+.25*Math.sin(time*2+p);c.fillStyle='#fff';c.fillRect(x,y,s,s)});c.globalAlpha=1;
    st.b.forEach(([x,w,h,r])=>{c.fillStyle='#1b1838';c.fillRect(x,H-h,w,h);c.fillStyle='rgba(255,213,138,.16)';for(let yy=H-h+8;yy<H-8;yy+=12)for(let xx=x+5;xx<x+w-6;xx+=9)if(((xx*7+yy*13)|0)%5<2)c.fillRect(xx,yy,4,5)});
    // fever bins
    if(fever){BINS.forEach(([a,z,v],i)=>{c.fillStyle=['#3b2a6b','#2b5b8a','#a8336b','#2b5b8a','#3b2a6b'][i];c.globalAlpha=.85;c.fillRect(a+1,H-34,z-a-2,34);c.globalAlpha=1;neon(c,v>=1000?v/1000+'K':v,(a+z)/2,H-12,i===2?FUN.neonY:FUN.neonB,15)})}
    // aim guide
    if(phase==='aim'&&!ended){c.fillStyle='rgba(255,255,255,.55)';path().forEach(([x,y],i)=>{c.globalAlpha=.7-i*.02;c.beginPath();c.arc(x,y,2,0,7);c.fill()});c.globalAlpha=1}
    // pegs
    for(const p of pegs){const col=pegCol(p),age=intro-p.born,sc=age<=0?0:age<.3?1-Math.pow(1-age/.3,3)*1:1;if(sc<=0)continue;
     c.save();c.translate(p.x,p.y);c.scale(sc,sc);
     if(p.lit){const pu=1+.15*Math.max(0,1-p.lt*4);c.scale(pu,pu);c.shadowColor=col;c.shadowBlur=16;c.fillStyle=col;c.beginPath();c.arc(0,0,PR,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#fff';c.beginPath();c.arc(0,0,PR*.5,0,7);c.fill()}
     else{c.fillStyle=p.t==='b'?'#5a4a35':col;c.globalAlpha=p.t==='b'?1:.95;c.beginPath();c.arc(0,0,PR,0,7);c.fill();c.globalAlpha=1;c.strokeStyle=p.t==='b'?'#ffd58a':'rgba(255,255,255,.6)';c.lineWidth=1.6;c.stroke();
      if(p.t!=='b'){c.globalAlpha=.25+.15*Math.sin(time*4+p.x);c.fillStyle=col;c.beginPath();c.arc(0,0,PR+4,0,7);c.fill();c.globalAlpha=1}
      c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(-2.4,-2.4,2,0,7);c.fill()}
     c.restore()}
    // taxi catch cart
    if(!fever){const k=cart();c.save();c.translate(k.x,k.y);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(0,16,k.w/2,4,0,0,7);c.fill();c.fillStyle=FUN.mustard;c.strokeStyle=FUN.ink;c.lineWidth=1.8;rr(c,-k.w/2,-6,k.w,18,5);c.fill();c.stroke();c.fillStyle=FUN.ink;for(let i=0;i<6;i++)c.fillRect(-k.w/2+4+i*9,4,4,4);c.beginPath();c.arc(-k.w/2+10,13,4,0,7);c.arc(k.w/2-10,13,4,0,7);c.fill();c.fillStyle=FUN.cream;c.beginPath();c.arc(-k.w/2,-6,4,0,7);c.arc(k.w/2,-6,4,0,7);c.fill();c.stroke();c.restore()}
    // launcher (a street lamp cannon)
    if(flash>0){c.save();c.globalAlpha=flash;c.strokeStyle=FUN.neonP;c.lineWidth=3;c.beginPath();c.arc(LX+Math.cos(aim)*26,LY+Math.sin(aim)*26,8+(1-flash)*22,0,7);c.stroke();c.restore()}c.save();c.translate(LX,LY);c.fillStyle='#2b2f55';c.strokeStyle=FUN.neonB;c.lineWidth=2;c.beginPath();c.arc(0,0,15,0,7);c.fill();c.stroke();c.rotate(aim);c.fillStyle='#3c4378';rr(c,0,-6,26,12,4);c.fill();c.stroke();if(phase==='aim'&&!ended){c.fillStyle=FUN.orange;c.beginPath();c.arc(20,0,BR,0,7);c.fill()}c.restore();
    // balls
    trail.forEach(([x,y],i)=>{c.globalAlpha=i/trail.length*.35;c.fillStyle=FUN.orange;c.beginPath();c.arc(x,y,BR*(.3+.7*i/trail.length),0,7);c.fill()});c.globalAlpha=1;
    for(const b of flying){c.save();c.shadowColor=FUN.orange;c.shadowBlur=slow?18:8;c.fillStyle=FUN.orange;c.beginPath();c.arc(b.x,b.y,BR,0,7);c.fill();c.shadowBlur=0;c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(b.x-2,b.y-2,2,0,7);c.fill();c.restore()}
    // HUD: level, pink left, multiplier
    const left=pegs.filter(p=>p.t==='o'&&!p.lit).length;c.save();c.font='700 11px ui-monospace,monospace';c.textAlign='left';c.fillStyle='rgba(255,255,255,.75)';c.fillText('LEVEL '+level,10,18);c.textAlign='right';c.fillStyle=FUN.neonP;c.fillText(left+' PINK LEFT',W-10,18);c.fillStyle=FUN.neonY;c.fillText('x'+mult(),W-10,32);c.restore();
    // balls left as dots under the launcher
    for(let i=0;i<Math.min(balls,15);i++){c.fillStyle=FUN.orange;c.globalAlpha=.85;c.beginPath();c.arc(10+i*9,32,3,0,7);c.fill()}c.globalAlpha=1;
    floaters.forEach(f=>{c.globalAlpha=Math.min(1,f.l/f.m*2);neon(c,f.t,f.x,f.y,f.col,f.big?18:12);c.globalAlpha=1});
    if(slow){c.fillStyle=`rgba(255,79,168,${(.06+.05*Math.sin(time*10)).toFixed(3)})`;c.fillRect(0,0,W,H)}
    if(msg){const a=Math.min(1,msg.l*2);c.globalAlpha=a;neon(c,msg.t,W/2,H/2-10,FUN.neonY,30);if(msg.s)neon(c,msg.s,W/2,H/2+16,FUN.neonB,15);c.globalAlpha=1}}}}});
