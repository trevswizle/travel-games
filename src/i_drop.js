
/* ---------- NEON DROP (original aim-and-bounce peg game) ---------- */
const NeonDrop=()=>Arcade({id:'drop',n:'Neon Drop',how:'Slide anywhere like a trackpad to turn the cannon, then hit FIRE. Light up every pink peg with 10 balls. Land in the taxi for a free ball. Green pegs are power-ups: tap one to see what it does.',W:320,H:480,extra:'Balls',pad:'fire',
 create(api){const W=320,H=480,BR=5.5,PR=6.8,LX=160,LY=30,GR=520,TOP=86,BOT=404;
  let level=1,score=0,balls=10,phase='aim',aim=Math.PI/2,pegs=[],shot=[],flying=[],floaters=[],slow=0,slowT=0,fever=false,clearT=0,popQ=[],popT=0,shotPts=0,cartT=0,intro=0,last={x:160},msg=null,ended=false,trail=[],hits=0,coin=null,zaps=[],bolts=[],waves=[],limo=0,limoW=58,ts=1,zm=1,zx=160,zy=240,near=null,nearT=0,tick=0,age=0,teased=false,sight=0,tip=null;
  const pinkTotal=()=>pegs.filter(p=>p.t==='o').length+shot.filter(p=>p.t==='o').length;
  let pinkStart=0,pinkHit=0;
  const mult=()=>{const f=pinkStart?pinkHit/pinkStart:0;return f>=.88?10:f>=.75?5:f>=.6?3:f>=.4?2:1};
  // ---- board layouts: a different shape each level. pack() keeps every peg clear of the walls and of each other, with room for a ball to pass ----
  const GAP=PR*2+BR*2+1,EDGE=PR+BR*2+1,pack=L=>{const o=[];for(const q of L){const [x,y,m]=q,sw=m&&m.sway||0;if(x-sw<EDGE||x+sw>W-EDGE||y<TOP+8||y>BOT+1)continue;if(o.every(p=>Math.hypot(p[0]-x,p[1]-y)>=GAP))o.push(q)}return o};
  // pegs along a line of points, evenly spaced
  const line=(pts,d=27)=>{const o=[pts[0]];let k=0;for(let i=1;i<pts.length;i++){let [ax,ay]=pts[i-1];const [bx,by]=pts[i],len=Math.hypot(bx-ax,by-ay);let t=d-k;while(t<=len+.01){o.push([ax+(bx-ax)*t/len,ay+(by-ay)*t/len]);t+=d}k=len-(t-d)}return o},curve=(f,n=160)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const LAYOUTS=[
   // rows
   ()=>{const o=[];for(let r=0;r<8;r++){const n=r%2?9:10;for(let i=0;i<n;i++)o.push([30+(r%2?14:0)+i*29,TOP+18+r*38])}return o},
   // three turning rings
   ()=>{const o=[];for(const [R,n,v] of [[118,28,-.2],[78,18,.35],[39,9,.5]])for(let i=0;i<n;i++){const a=i/n*Math.PI*2;o.push([160+Math.cos(a)*R,250+Math.sin(a)*R*.97,{ring:R,a,spin:v}])}return o},
   // ripples
   ()=>{const o=[];for(let k=0;k<6;k++)for(let i=0;i<11;i++){const t=i/10;o.push([28+t*264,TOP+26+k*54+Math.sin(t*Math.PI)*(k%2?-13:13)])}return o},
   // a skyline
   ()=>{const o=[];for(const [x,n,h] of [[24,3,7],[105,2,10],[161,4,8],[270,2,11]])for(let c=0;c<n;c++)for(let r=0;r<h;r++)if(!c||c===n-1||r===h-1||(r+c)%2)o.push([x+c*26,BOT-r*27]);return o},
   // a spiral
   ()=>{const o=[];let a=0,R=15;while(R<137){o.push([160+Math.cos(a)*R,247+Math.sin(a)*R]);const d=27/Math.max(R,17);a+=d;R+=d*4.9}return o},
   // zigzags
   ()=>{const o=[];for(let k=0;k<6;k++)for(let i=0;i<11;i++){const zig=(i%2?1:-1)*14;o.push([26+i*26.8,TOP+22+k*54+zig])}return o},
   // diamonds in diamonds
   ()=>{const o=[];for(const [n,y] of [[7,247],[4,247],[1,247]])for(let i=0;i<n;i++){const q=i*19,w=(n-i)*19;o.push([160+w,y+q],[160-q,y+w],[160-w,y-q],[160+q,y-w])}for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]])for(let a=0;a<3;a++)for(let b=0;b<3-a;b++)o.push([160+sx*(136-a*27),247+sy*(145-b*27)]);return o},
   // scattered, different every time around
   ()=>{const o=[],rnd=seeded(level*977+13);let n=0;while(o.length<72&&n<6000){n++;const x=22+rnd()*276,y=TOP+12+rnd()*(BOT-TOP-12);if(o.every(p=>Math.hypot(p[0]-x,p[1]-y)>26))o.push([x,y])}return o},
   // traffic: lanes that slide side to side
   ()=>{const o=[];for(let r=0;r<7;r++)for(let i=0;i<9;i++)o.push([160+(i-4)*28.500,TOP+24+r*46,{sway:22,sp:.5+r%3*.16,ph:r*1.9,dir:r%2?1:-1}]);return o},
   // a bridge
   ()=>{const o=[...line([[25,330],[300,330]],27.500),...line([[80,303],[80,130]]),...line([[240,303],[240,130]]),...line(curve(t=>[80+t*160,130+Math.sin(t*Math.PI)*130])),...line(curve(t=>[80-t*58,130+t*t*150])),...line(curve(t=>[240+t*58,130+t*t*150])),...line([[80,357],[80,404]]),...line([[240,357],[240,404]]),...line(curve(t=>[110+t*100,392+Math.sin(t*9.400)*6]))];for(const x of [30,290])o.push([x,392],[x,360]);for(const x of [133,160,187])o.push([x,300],[x,130],[x,157]);return o},
   // a star
   ()=>{const o=[],at=(i,R)=>{const a=-Math.PI/2+i*Math.PI/5;return[160+Math.cos(a)*R,258+Math.sin(a)*R]},V=i=>at(i,i%2?62:142);for(let i=0;i<10;i++){const [ax,ay]=V(i),[bx,by]=V(i+1);for(let k=0;k<3;k++)o.push([ax+(bx-ax)*k/3,ay+(by-ay)*k/3])}o.push([160,258]);for(let i=1;i<10;i+=2)o.push(at(i,31));for(const s of [-1,1])for(const [x,y] of [[136,106],[109,106],[82,106],[136,133],[109,133],[82,133],[136,160],[109,160],[136,300],[136,327],[136,354],[136,381],[109,381],[0,381],[27,394]])o.push([160+s*x,y]);return o},
   // arrows
   ()=>{const o=[];for(let k=0;k<6;k++)for(let i=-5;i<=5;i++)o.push([160+i*26,TOP+16+k*47+(5-Math.abs(i))*10]);return o}].map(f=>()=>pack(f()));
  /* ---- power-ups: what a green peg does. Three different ones on every map ---- */
  const POW={twin:['TWIN BALL','A second ball joins in'],boom:['BOOM','Lights up everything around it'],fire:['FIREBALL','Charges up your next shot'],big:['BIG BALL','Your ball doubles and smashes pegs'],zap:['ZAP','Lightning jumps to 5 more pegs'],limo:['LIMO','A longer taxi for 3 shots'],sight:['LONG SIGHT','See your bounces for 3 shots'],sub:['SUBWAY','Fall off the bottom, ride back to the top']};
  const build=()=>{const L=LAYOUTS[(level-1)%LAYOUTS.length]();pegs=L.map(([x,y,o],i)=>({x,y,bx:x,by:y,r:PR,t:'b',lit:false,go:o||null,born:i*.012+Math.random()*.08}));
   const idx=pegs.map((_,i)=>i).sort(()=>Math.random()-.5),np=Math.min(25,Math.round(pegs.length*.33));const mix=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),kinds=mix(Object.keys(POW)).slice(0,3),far=[];
   // power-ups are a bit bigger, and spread out
   for(const i of mix(idx)){if(far.length>2)break;const p=pegs[i];if(p.y>TOP+34&&far.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>70)){p.t='g';p.r=9.4;p.pow=kinds[far.length];far.push(p)}}
   idx.filter(i=>pegs[i].t==='b').slice(0,np).forEach(i=>pegs[i].t='o');
   pinkStart=np;pinkHit=0;fever=false;phase='aim';balls=10;api.extra(balls);intro=0;zaps=[];bolts=[];waves=[];limo=sight=0;tip=null;coin=null;near=null;nearT=0;ts=1;movePurple()};
  const movePurple=()=>{pegs.forEach(p=>{if(p.t==='p')p.t='b'});const bl=pegs.filter(p=>p.t==='b'&&!p.lit);if(bl.length)bl[rand(bl.length)].t='p'};
  const pegCol=p=>p.t==='o'?FUN.neonP:p.t==='g'?'#5cff8a':p.t==='p'?'#b46bff':'#ffd58a';
  // the little picture on a power-up peg, drawn about 12 wide
  const glyph=(c,k,col='#0d2b18')=>{c.save();c.fillStyle=c.strokeStyle=col;c.lineWidth=1.7;c.lineCap=c.lineJoin='round';const P=(d,f=1)=>{c.beginPath();d.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));f?(c.closePath(),c.fill()):c.stroke()},O=(x,y,r,f=1)=>{c.beginPath();c.arc(x,y,r,0,7);f?c.fill():c.stroke()};
   if(k==='twin'){O(-3,1.200,2.700);O(3,-1.200,2.700)}
   else if(k==='boom'){P(Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2,r=i%2?2.900:6.600;return[Math.cos(a)*r,Math.sin(a)*r]}))}
   else if(k==='fire'){c.beginPath();c.moveTo(.4,-6.800);c.bezierCurveTo(1.200,-3.600,5,-2.200,4.600,2);c.bezierCurveTo(4.400,4.800,2.200,6,0,6);c.bezierCurveTo(-2.800,6,-4.800,4.300,-4.600,1.600);c.bezierCurveTo(-4.500,-.4,-3.300,-1.400,-2.700,-3);c.bezierCurveTo(-1.900,-2.200,-1.600,-1.500,-1.500,-.6);c.bezierCurveTo(-.1,-2.200,.3,-4.200,.4,-6.800);c.fill()}
   else if(k==='big'){O(0,0,5.600,0);O(0,0,2.200)}
   else if(k==='zap')P([[1.600,-6.600],[-4,1],[-.4,1],[-1.600,6.600],[4.200,-1.600],[.6,-1.600]])
   else if(k==='limo'){rr(c,-6.500,-1.200,13,4.200,1.300);c.fill();P([[-4.300,-1.200],[-2.800,-4],[3,-4],[4.500,-1.200]]);O(-3.700,3.600,1.700);O(3.700,3.600,1.700)}
   else if(k==='sight'){O(0,0,4.200,0);P([[0,-6.800],[0,-2.400]],0);P([[0,6.800],[0,2.400]],0);P([[-6.800,0],[-2.400,0]],0);P([[6.800,0],[2.400,0]],0)}
   else if(k==='sub'){rr(c,-4.300,-5.800,8.600,9,2.400);c.fill();P([[-3,4],[-4.600,6.600]],0);P([[3,4],[4.600,6.600]],0);c.fillStyle='#5cff8a';rr(c,-2.900,-4,5.800,3.200,.8);c.fill();O(-2,1.300,.9);O(2,1.300,.9)}c.restore()};
  // a name tag over a peg, kept on the board
  const tag=(c,x,y,t,s)=>{c.save();c.textAlign='center';c.font=`700 ${s?15:12}px ${DISP}`;let w=c.measureText(t).width;if(s){c.font='600 10.500px system-ui';w=Math.max(w,c.measureText(s).width)}w+=16;const h=s?36:19,X=Math.max(w/2+5,Math.min(W-w/2-5,x));c.fillStyle='#0c1a16';c.strokeStyle='#5cff8a';c.lineWidth=1.5;c.beginPath();c.moveTo(x-5,y-5);c.lineTo(x,y);c.lineTo(x+5,y-5);c.fill();c.stroke();rr(c,X-w/2,y-h-4,w,h,7);c.fill();c.stroke();c.fillStyle='#5cff8a';c.font=`700 ${s?15:12}px ${DISP}`;c.fillText(t,X,y-h+(s?11:9.500));if(s){c.fillStyle='#fff';c.font='600 10.500px system-ui';c.fillText(s,X,y-h+25)}c.restore()};
  // the token toss: it flies up from where the ball fell, spins, and lands ball side up or not
  const token=(c)=>{const q=coin,f=Math.min(1,q.t/.95),e=1-(1-f)**1.6,x=q.x0+(W/2-q.x0)*e,y=q.hit?236-Math.abs(Math.sin(Math.min(1,(q.t-.95)/.3)*Math.PI))*13:H+30+(236-H-30)*f-Math.sin(f*Math.PI)*150,th=(q.hit?q.n:q.n*e)*Math.PI,cs=Math.cos(th),up=cs>=0,sy=Math.max(.07,Math.abs(cs)),z=.72+.5*Math.sin(f*Math.PI)+.38*f,out=Math.max(0,(q.t-1.6)/.4),dk=Math.min(.6,q.t*2)*(1-out);
   c.fillStyle=`rgba(8,8,24,${dk.toFixed(3)})`;c.fillRect(0,0,W,H);c.save();let X=x,Y=y,Z=z,al=1;if(out>0){const o=out*out;if(q.win){X=x+(LX-x)*o;Y=y+(LY-y)*o;Z=z*(1-o*.85)}else{Y=y+o*290;al=1-o}}c.globalAlpha=al;c.translate(X,Y);if(!q.win&&out)c.rotate(out*1.4);c.scale(Z,Z);const R=38,th2=7*(1-sy)+3;
   c.fillStyle='#8a5a12';c.strokeStyle=FUN.ink;c.lineWidth=2.4;c.beginPath();c.ellipse(0,th2,R,R*sy,0,0,7);c.fill();c.stroke();c.fillStyle=up?FUN.mustard:'#a9a5c4';c.beginPath();c.ellipse(0,0,R,R*sy,0,0,7);c.fill();c.stroke();c.scale(1,sy);c.strokeStyle=up?'#a8700f':'#6d6990';c.lineWidth=2;c.beginPath();c.arc(0,0,R-6,0,7);c.stroke();
   if(up){c.fillStyle=FUN.orange;c.strokeStyle=FUN.ink;c.lineWidth=2.4;c.beginPath();c.arc(0,0,15,0,7);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(-5,-5,4,0,7);c.fill()}else{c.strokeStyle=FUN.ink;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-11,-11);c.lineTo(11,11);c.moveTo(11,-11);c.lineTo(-11,11);c.stroke()}c.restore();
   if(q.hit){const k=Math.min(1,(q.t-.95)*7)*(1-out);c.globalAlpha=k;neon(c,q.win?'BALL BACK!':'NO LUCK',W/2,318,q.win?FUN.neonY:'#b9b4dd',30);c.globalAlpha=1}else{c.globalAlpha=Math.min(1,q.t*4);neon(c,'HIT NOTHING',W/2,330,FUN.neonB,20);c.fillStyle='#fff';c.font='600 13px system-ui';c.textAlign='center';c.fillText('50/50 to get your ball back',W/2,350);c.globalAlpha=1}};
  const pts=p=>p.t==='o'?100:p.t==='p'?500:10;
  const cart=()=>({x:160+Math.sin(cartT*.9)*(147-limoW/2),y:H-22,w:limoW});
  /* the fireball: the peg's flames fly up into the cannon, the cannon heats up, and the whole next shot burns. It keeps until you use it, even on to the next map */
  let charge=0,heat=0,embers=[];
  const flames=(c,x,y,vx,vy,r,k,time)=>{const v=Math.hypot(vx,vy)||1;for(let i=6;i>0;i--){c.globalAlpha=(.75-i*.1)*k;c.fillStyle=['#fff3b0','#ffe45c','#ffb02e','#ff7a2e','#ff4a2e','#c92a4a'][i-1];c.beginPath();c.arc(x-vx/v*i*4.6+Math.sin(time*40+i*2)*1.6,y-vy/v*i*4.6+Math.cos(time*36+i)*1.6,r*(1.5-i*.17),0,7);c.fill()}c.globalAlpha=1};
  const chargeUp=p=>{charge++;const n=RM?6:20;for(let i=0;i<n;i++){const a=Math.random()*6.283,q=26+Math.random()*34;embers.push({x:p.x,y:p.y,mx:p.x+Math.cos(a)*q*1.7,my:p.y+Math.sin(a)*q,t:-i*.022,d:.5+Math.random()*.16,s:2.4+Math.random()*2.6,k:1/n})}hotBtn()};
  const fire=()=>{if(phase!=='aim'||ended||balls<=0||intro<.5)return;balls--;const hot=charge>0;if(hot){charge--;embers=[];heat=0;api.shake(6);api.burst(LX+Math.cos(aim)*30,LY+Math.sin(aim)*30,26,'#ffb02e',{ang:aim,spread:1.5,sp:300,life:.5,size:4,g:60})}api.extra(balls);phase='fly';shotPts=0;hits=0;tip=null;teased=false;
   flying=[{x:LX+Math.cos(aim)*22,y:LY+Math.sin(aim)*22,vx:Math.cos(aim)*430,vy:Math.sin(aim)*430,r:hot?BR*1.45:BR,fire:hot?99:0,sub:0,true:sight?4:0}];if(sight)sight--;trail=[];flash=1;api.buzz(hot?'win':'ok');firePop(hot);hotBtn();setReady(false)};
  // invisible trackpad: where your finger is doesn't matter, only how far it slides. slow slides = fine aim, fast slides = big turns
  const pad=new Map();
  const padDown=(id,e)=>{if(e)pad.set(id,e.clientX)};
  const padMove=(id,e)=>{if(!e||!pad.has(id)||ended)return;const dx=e.clientX-pad.get(id);pad.set(id,e.clientX);if(!dx)return;
   const k=.0018+.0042*Math.min(1,Math.abs(dx)/14);aim=Math.max(.12,Math.min(Math.PI-.12,aim-dx*k))};
  const float=(x,y,t,col,big)=>floaters.push({x,y,t,col,l:big?1.4:.8,m:big?1.4:.8,big});
  const hitPeg=(p,b)=>{if(p.lit){return}p.lit=true;p.lt=0;hits++;const v=pts(p)*mult();shotPts+=v;score+=v;api.score(score);float(p.x,p.y-12,'+'+v,pegCol(p));api.buzz('tap');
   if(p.t==='o'){pinkHit++;if(pinkHit===pinkStart){fever=true;slow=1;slowT=1.6;api.buzz('win');msg={t:'CITY LIGHTS!',l:1.8};api.shake(5)}else if(pinkStart-pinkHit===1&&!fever){msg={t:'ONE LEFT!',l:1}}}
   if(p.t==='g')power(p,b);
   if(p.t==='p')float(p.x,p.y-26,'BONUS!','#b46bff',true)};
  const power=(p,B)=>{const k=p.pow,b=B&&!B.gone?B:flying.find(z=>!z.gone),G='#5cff8a';api.burst(p.x,p.y,16,G,{sp:170,life:.6,size:3.5});api.buzz('ok');
   // lightning can set one off after the last ball is gone
   if(k==='fire'&&balls>0){chargeUp(p);waves.push({x:p.x,y:p.y,l:.45,m:.45,R:44,col:'#ffb02e'});float(Math.max(112,Math.min(W-112,p.x)),p.y-26,'NEXT SHOT CHARGED!','#ffb02e',true);return}
   if(!b&&['twin','fire','big','sub'].includes(k)){score+=500;api.score(score);float(p.x,p.y-26,'+500',G,true);return}
   float(Math.max(62,Math.min(W-62,p.x)),p.y-26,POW[k][0]+'!',G,true);waves.push({x:p.x,y:p.y,l:.45,m:.45,R:34,col:G});
   if(k==='twin'&&flying.length<5)flying.push({...b,vx:-b.vx*.9||60,vy:b.vy*.9-60,my:null,st:0});
   else if(k==='boom'){waves.push({x:p.x,y:p.y,l:.5,m:.5,R:66,col:FUN.orange,fill:true});api.shake(7);api.burst(p.x,p.y,26,FUN.neonY,{sp:260,life:.7,size:4,sq:1});for(const q of pegs)if(!q.lit&&Math.hypot(q.x-p.x,q.y-p.y)<64)hitPeg(q,b);if(b){const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)||1;b.vx+=dx/d*150;b.vy=Math.min(b.vy,-190)}}
   else if(k==='fire')flying.forEach(z=>z.fire=2.4);
   else if(k==='big')flying.forEach(z=>{z.grow=11;z.my=null;z.st=0});
   else if(k==='zap'){let at=p;const used=new Set([p]);for(let i=0;i<5;i++){const near=pegs.filter(q=>!q.lit&&!used.has(q)).map(q=>[Math.hypot(q.x-at.x,q.y-at.y)-(q.t==='o'?45:0),q]).sort((a,b)=>a[0]-b[0])[0];if(!near)break;used.add(near[1]);zaps.push({a:at,b:near[1],t:.07+i*.085});at=near[1]}}
   else if(k==='limo')limo=4;
   else if(k==='sight')sight=3;
   else if(k==='sub')flying.forEach(z=>z.sub=1)};
  // where a peg is, now or a moment from now: rings turn, lanes slide
  const posAt=(p,t)=>{const g=p.go;if(!g)return[p.x,p.y];if(g.ring){const a=g.a+t*g.spin;return[160+Math.cos(a)*g.ring,250+Math.sin(a)*g.ring*.97]}return[p.bx+Math.sin(t*g.sp+g.ph)*g.sway*g.dir,p.by]};
  const pegPos=p=>{if(p.go){const q=posAt(p,cartT);p.x=q[0];p.y=q[1]}};
  /* one pink left and a ball closing in: look a moment ahead along its real path. Counts a near miss too, because that is half the fun */
  const closing=()=>{if(fever||pinkStart-pinkHit!==1)return null;const g=pegs.find(p=>p.t==='o'&&!p.lit);if(!g)return null;const h=1/240;
   for(const b of flying){if(b.gone||b.y>g.y+90)continue;let {x,y,vx,vy}=b;const R=g.r+(b.grow||b.r),held=near&&near.b===b;for(let i=0;i<(held?64:50);i++){const t=cartT+i*h,q=posAt(g,t),d=Math.hypot(x-q[0],y-q[1]);if(d<R+(held?15:7))return{b,g};vy+=GR*h;x+=vx*h;y+=vy*h;if(x<b.r||x>W-b.r){vx=-vx*.9;x=Math.max(b.r,Math.min(W-b.r,x))}
     if(!(b.fire>0)&&pegs.some(p=>{if(p===g||p.ash||!p.go&&(p.x-x>30||x-p.x>30))return false;const z=posAt(p,t);return(z[0]-x)**2+(z[1]-y)**2<(p.r+b.r)**2}))break}}return null};
  const endShot=()=>{phase='clear';popQ=pegs.filter(p=>p.lit).sort((a,b)=>a.y-b.y);popT=0};
  // nothing hit and no taxi: flip a coin for the ball
  const flip=x=>{phase='coin';const win=Math.random()<.5;coin={t:0,win,x0:Math.max(40,Math.min(W-40,x)),n:win?6:7,hit:false,out:false}};
  const afterClear=()=>{
   if(shotPts>0&&!fever){const fs=shotPts;if(fs>=2500)float(160,240,'Big shot! '+fs.toLocaleString(),FUN.neonY,true)}
   if(fever){const bonus=balls*1000;score+=bonus;api.score(score);msg={t:'LEVEL '+level+' CLEAR',s:balls?`+${bonus.toLocaleString()} for ${balls} spare ball${balls>1?'s':''}`:'',l:2.2};api.buzz('win');level++;phase='next';clearT=2.2;return}
   if(pegs.filter(p=>p.t==='o').length&&balls<=0){ended=true;phase='over';msg={t:'OUT OF BALLS',l:2};later(()=>api.over({score,text:`Level ${level} · score ${score.toLocaleString()}`}),900);return}
   phase='aim';movePurple()};
  // feaver bins: shown once every pink peg is lit
  const BINS=[[0,64,2500],[64,128,10000],[128,192,50000],[192,256,10000],[256,320,2500]];
  const path=()=>{const o=[];let x=LX+Math.cos(aim)*22,y=LY+Math.sin(aim)*22,vx=Math.cos(aim)*430,vy=Math.sin(aim)*430,left=sight?3:0;const h=1/240,far=sight||charge?560:360;
   for(let i=0;i<far;i++){vy+=GR*h;x+=vx*h;y+=vy*h;if(x<BR||x>W-BR){vx=-vx*.9;x=Math.max(BR,Math.min(W-BR,x))}if(sight&&y<BR){y=BR;vy=Math.abs(vy)*.6}if(i%12===11)o.push([x,y]);if(y>H-20)break;
    const t=cartT+i*h;let hit=null;if(!charge)for(const p of pegs){if(!p.go&&(p.x-x>30||x-p.x>30))continue;const q=p.go?posAt(p,t):[p.x,p.y],dx=x-q[0],dy=y-q[1],R=p.r+BR;if(dx*dx+dy*dy<R*R){hit=[q,dx,dy,R];break}}
    if(hit){if(!left--)break;const [q,dx,dy,R]=hit,d=Math.hypot(dx,dy)||1,nx=dx/d,ny=dy/d;x=q[0]+nx*R;y=q[1]+ny*R;const vn=vx*nx+vy*ny;if(vn<0){vx-=1.66*vn*nx;vy-=1.66*vn*ny;const sp=Math.hypot(vx,vy);if(sp<90){vx*=90/sp;vy*=90/sp}}o.push([x,y,1])}}return o};
  // ---- the FIRE button: the only way to shoot (dragging just aims) ----
  const fb=$('#fireb'),fl=$('#firel');let ready=false,flash=0;
  const setReady=on=>{if(on===ready)return;ready=on;fb.classList.toggle('off',!on);swap(fl,on?charge?'Fireball':'Fire':ended?'Out':'In play');
   if(on)anim(fb.firstElementChild,[{transform:'scale(.82)',filter:'blur(2px)'},{transform:'scale(1)',filter:'blur(0)'}],{duration:SPR.pop.d,easing:SPR.pop.e})};
  const hotBtn=()=>fb.classList.toggle('hot',charge>0);
  const firePop=hot=>{const r=document.createElement('i');r.className='fring'+(hot?' hot':'');fb.parentNode.appendChild(r);
   const a=anim(r,[{transform:'scale(1)',opacity:.9},{transform:hot?'scale(1.24,2)':'scale(1.14,1.5)',opacity:0}],{duration:hot?680:520,easing:'cubic-bezier(.2,.7,.3,1)'});if(a)a.onfinish=()=>r.remove();else r.remove();
   anim(fb.firstElementChild,[{transform:'scale(.9)'},{transform:'scale(1.18)',offset:.3},{transform:'scale(1)'}],{duration:SPR.pop.d,easing:'ease-out'})};
  const press=()=>{fb.classList.add('dn');buzz('tap')},release=()=>fb.classList.remove('dn');
  fb.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(api.state==='ready'||api.state==='paused'){api.start();return}press();if(ready)fire()};
  hotBtn();fb.onpointerup=fb.onpointercancel=fb.onpointerleave=release;
  build();
  return{extra0:10,label1:()=>score,
   // tap a green peg to see what it does
   tap(x,y){const p=pegs.filter(p=>p.t==='g'&&!p.lit).map(p=>[Math.hypot(p.x-x,p.y-y),p]).sort((a,b)=>a[0]-b[0])[0];if(p&&p[0]<30){tip={p:p[1],l:3.2};api.buzz('tap')}else tip=null},
   down(x,y,id,e){padDown(id,e)},move(x,y,id,e){padMove(id,e)},up(id){pad.delete(id)},
   dir(d){if(d==='left')aim=Math.min(Math.PI-.12,aim+.03);if(d==='right')aim=Math.max(.12,aim-.03)},key(k){if(k==='space'&&ready){press();fire();later(release,110)}},
   update(rdt){setReady(phase==='aim'&&!ended&&balls>0&&intro>=.5);flash=Math.max(0,flash-rdt*4);if(slowT>0){slowT-=rdt;if(slowT<=0)slow=0}
    // the last pink: time drops to a crawl, the camera pushes in, and your heart beats
    const nr=phase==='fly'?closing():null;if(nr){if(!near){tick=age=0;api.buzz('tap')}near=nr;nearT=.12;tick+=rdt;age+=rdt;if(tick>.3){tick=0;api.buzz('tap')}}else if(near&&fever&&slowT>.8);else if(near&&(nearT-=rdt)<=0){if(!fever&&!teased&&phase==='fly'){teased=true;float(Math.max(70,Math.min(W-70,near.g.x)),near.g.y-22,'SO CLOSE!',FUN.neonB,true)}near=null}
    ts+=((near&&!fever?(age>1.7?.45:.15):slow?.28:1)-ts)*Math.min(1,rdt*(near?16:9));if(ts>.985)ts=1;
    const cam=!RM&&near&&(!fever||slowT>.8),K=Math.min(1,rdt*(cam?6.5:4.5));zm+=((cam?2.1:1)-zm)*K;if(cam){const b=near.b,g=near.g,fx=g.x*.6+b.x*.4,fy=g.y*.6+b.y*.4;if(zm<1.06){zx=fx;zy=fy}zx+=(fx-zx)*K;zy+=(fy-zy)*K}if(zm<1.002)zm=1;
    const dt=rdt*ts;cartT+=dt;intro=Math.min(4,intro+rdt);limoW+=((limo?108:58)-limoW)*Math.min(1,rdt*9);if(tip&&(tip.l-=rdt)<=0)tip=null;waves.forEach(w=>w.l-=rdt);waves=waves.filter(w=>w.l>0);
    for(const m of embers){m.t+=rdt;if(m.t>=m.d&&!m.in){m.in=1;heat=Math.min(1,heat+m.k);api.burst(LX+Math.cos(aim)*18,LY+Math.sin(aim)*18,2,'#ffe45c',{sp:90,life:.3,size:2.4,g:0});if(heat>.98){waves.push({x:LX,y:LY,l:.5,m:.5,R:46,col:'#ffb02e'});api.buzz('ok')}}}embers=embers.filter(m=>!m.in);if(charge&&!embers.length)heat=Math.min(1,heat+rdt*3);bolts.forEach(z=>z.l-=rdt);bolts=bolts.filter(z=>z.l>0);
    for(const z of zaps){z.t-=dt;if(z.t<=0){bolts.push({a:[z.a.x,z.a.y],b:[z.b.x,z.b.y],l:.28,s:Math.random()*99});if(!z.b.lit){hitPeg(z.b,flying[0]);api.burst(z.b.x,z.b.y,6,'#bff4ff',{sp:120,life:.35,size:2.5})}}}zaps=zaps.filter(z=>z.t>0);
    pegs.forEach(p=>{pegPos(p);if(p.lit)p.lt+=rdt});
    floaters.forEach(f=>{f.l-=rdt;f.y-=rdt*(f.big?18:30)});floaters=floaters.filter(f=>f.l>0);if(msg){msg.l-=rdt;if(msg.l<=0)msg=null}
    if(phase==='next'){clearT-=rdt;if(clearT<=0)build();return}
    if(phase==='clear'){popT-=rdt;while(popT<=0&&popQ.length){const p=popQ.shift();pegs.splice(pegs.indexOf(p),1);api.burst(p.x,p.y,7,pegCol(p),{sp:110,life:.45,size:3,g:300});popT+=.035}if(!popQ.length&&popT<=0)afterClear();return}
    if(phase==='coin'){const q=coin,was=q.t;q.t+=rdt;if(!q.hit&&q.t>=.95){q.hit=true;api.shake(3);api.buzz(q.win?'win':'bad');waves.push({x:W/2,y:236,l:.45,m:.45,R:80,col:q.win?FUN.neonY:'#8b86ad'});if(q.win){api.burst(W/2,236,22,FUN.neonY,{sp:210,life:.7,size:4,sq:1})}}if(q.win&&was<1.85&&q.t>=1.85){balls++;api.extra(balls);api.burst(LX,LY,12,FUN.orange,{sp:120,life:.45,size:3})}if(q.t>=2){coin=null;afterClear()}return}
    if(phase!=='fly')return;
    const c=cart();
    for(const b of flying){
     if(b.fire>0)b.fire-=dt;if(b.grow&&b.r<b.grow)b.r=Math.min(b.grow,b.r+rdt*28);
     for(let s=0;s<2;s++){const h=dt/2,br=b.r;b.vy+=GR*h;b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.x<br){b.x=br;b.vx=Math.abs(b.vx)*.9}if(b.x>W-br){b.x=W-br;b.vx=-Math.abs(b.vx)*.9}if(b.y<br){b.y=br;b.vy=Math.abs(b.vy)*.6}
      for(const p of pegs){const dx=b.x-p.x,dy=b.y-p.y,d2=dx*dx+dy*dy,R=p.r+br;if(d2<R*R&&d2>0){if(b.fire>0){hitPeg(p,b);p.ash=true;continue}if(p.ash&&p.lt>.05)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d;b.x=p.x+nx*R;b.y=p.y+ny*R;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.66*vn*nx;b.vy-=1.66*vn*ny;if(b.true>0)b.true--;else b.vx+=(Math.random()-.5)*10;const sp=Math.hypot(b.vx,b.vy);if(sp<90){b.vx*=90/sp;b.vy*=90/sp}}hitPeg(p,b);if(b.grow)p.ash=true}}
      if(!fever){for(const ex of [c.x-c.w/2,c.x+c.w/2]){const dx=b.x-ex,dy=b.y-(c.y-6),R=4+b.r;if(dx*dx+dy*dy<R*R){const d=Math.hypot(dx,dy)||1,nx=dx/d,ny=dy/d;b.x=ex+nx*R;b.y=c.y-6+ny*R;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.6*vn*nx;b.vy-=1.6*vn*ny}}}
       if(!b.done&&b.vy>0&&b.y>c.y-6&&b.y<c.y+8&&Math.abs(b.x-c.x)<c.w/2-4){b.done=true;b.gone=true;balls++;api.extra(balls);api.buzz('win');float(c.x,c.y-24,'FREE BALL!',FUN.neonY,true);api.burst(c.x,c.y-6,16,FUN.neonY,{sp:150,life:.6,size:3.5,sq:1})}}
      else if(!b.done&&b.y>H-34){b.done=true;b.gone=true;const bin=BINS.find(([a,z])=>b.x>=a&&b.x<z)||BINS[2];score+=bin[2];api.score(score);float(b.x,H-60,'+'+bin[2].toLocaleString(),FUN.neonY,true);api.burst(b.x,H-34,30,FUNC[rand(8)],{sp:220,life:.9,size:4,sq:1,g:300});api.shake(4)}
      if(b.y>H+12){if(b.sub&&!b.done&&!fever){b.sub--;b.y=b.r+2;b.vy=70;b.vx*=.6;b.my=null;b.st=0;for(const y of [H-6,10])waves.push({x:b.x,y,l:.5,m:.5,R:40,col:'#5cff8a'});float(Math.max(88,Math.min(W-88,b.x)),64,'NEXT STOP: TOP','#5cff8a',true);api.buzz('ok')}else b.gone=true}}
     {const q=trail[trail.length-1];if(ts===1||!q||Math.hypot(q[0]-b.x,q[1]-b.y)>2.6)trail.push([b.x,b.y])}if(trail.length>14)trail.shift()}
    // a ball that stops making its way down (wedged or rattling): pop the lit pegs around it
    for(const b of flying){if(b.my==null||b.y>b.my+10){b.my=b.y;b.st=0}else b.st+=dt;
     if(b.st>1.6){const near=pegs.filter(p=>p.lit&&Math.hypot(p.x-b.x,p.y-b.y)<p.r+b.r+12);near.forEach(p=>{pegs.splice(pegs.indexOf(p),1);api.burst(p.x,p.y,7,pegCol(p),{sp:100,life:.4,size:3})});if(!near.length)b.vx+=(Math.random()-.5)*160;b.st=0;b.my=b.y}}
    // smashed and burned pegs go right away
    for(const p of pegs.filter(p=>p.ash&&p.lt>.09)){pegs.splice(pegs.indexOf(p),1);api.burst(p.x,p.y,8,pegCol(p),{sp:150,life:.45,size:3.2,g:300})}
    const fell=flying.find(b=>b.gone);if(fell)last=fell;flying=flying.filter(b=>!b.gone);if(!flying.length&&!zaps.length){slow=0;slowT=0;trail=[];if(limo)limo--;if(!hits&&!last.done)flip(last.x);else endShot()}},
   draw(c,time){const cam=()=>{c.save();if(zm===1)return;const w=W/zm/2,h=H/zm/2,X=Math.max(w,Math.min(W-w,zx)),Y=Math.max(h,Math.min(H-h,zy));c.translate(W/2,H/2);c.scale(zm,zm);c.translate(-X,-Y)};cam();
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0f1230');g.addColorStop(1,'#2a1f4d');c.fillStyle=g;c.fillRect(0,0,W,H);
    const st=this._st||(this._st=(()=>{const r=seeded(31),o=[];for(let i=0;i<40;i++)o.push([r()*W,r()*H*.8,r()*1.4+.4,r()*6]);const b=[];let x=-6;while(x<W){const w=24+r()*30,h=40+r()*120;b.push([x,w,h,r()]);x+=w+2}return{s:o,b}})());
    st.s.forEach(([x,y,s,p])=>{c.globalAlpha=.25+.25*Math.sin(time*2+p);c.fillStyle='#fff';c.fillRect(x,y,s,s)});c.globalAlpha=1;
    st.b.forEach(([x,w,h,r])=>{c.fillStyle='#1b1838';c.fillRect(x,H-h,w,h);c.fillStyle='rgba(255,213,138,.16)';for(let yy=H-h+8;yy<H-8;yy+=12)for(let xx=x+5;xx<x+w-6;xx+=9)if(((xx*7+yy*13)|0)%5<2)c.fillRect(xx,yy,4,5)});
    // fever bins
    if(fever){BINS.forEach(([a,z,v],i)=>{c.fillStyle=['#3b2a6b','#2b5b8a','#a8336b','#2b5b8a','#3b2a6b'][i];c.globalAlpha=.85;c.fillRect(a+1,H-34,z-a-2,34);c.globalAlpha=1;neon(c,v>=1000?v/1000+'K':v,(a+z)/2,H-12,i===2?FUN.neonY:FUN.neonB,15)})}
    // aim guide
    if(phase==='aim'&&!ended){c.fillStyle=charge?'#ffb02e':'rgba(255,255,255,.55)';path().forEach(([x,y,b],i)=>{c.globalAlpha=Math.max(charge?.3:.16,.7-i*(sight?.012:.02));c.beginPath();if(b){c.strokeStyle='#5cff8a';c.lineWidth=1.6;c.arc(x,y,BR,0,7);c.stroke()}else{c.arc(x,y,2,0,7);c.fill()}});c.globalAlpha=1}
    // pegs
    for(const p of pegs){const col=pegCol(p),age=intro-p.born,sc=age<=0?0:age<.3?1-Math.pow(1-age/.3,3)*1:1;if(sc<=0)continue;
     c.save();c.translate(p.x,p.y);c.scale(sc,sc);
     if(p.lit){const pu=1+.15*Math.max(0,1-p.lt*4);c.scale(pu,pu);c.shadowColor=col;c.shadowBlur=16;c.fillStyle=col;c.beginPath();c.arc(0,0,p.r,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#fff';c.beginPath();c.arc(0,0,p.r*.5,0,7);c.fill()}
     else if(p.t==='g'){c.globalAlpha=.22+.16*Math.sin(time*4+p.x);c.fillStyle=col;c.beginPath();c.arc(0,0,p.r+5,0,7);c.fill();c.globalAlpha=1;c.beginPath();c.arc(0,0,p.r,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=1.6;c.stroke();glyph(c,p.pow)}
     else{c.fillStyle=p.t==='b'?'#5a4a35':col;c.globalAlpha=p.t==='b'?1:.95;c.beginPath();c.arc(0,0,p.r,0,7);c.fill();c.globalAlpha=1;c.strokeStyle=p.t==='b'?'#ffd58a':'rgba(255,255,255,.6)';c.lineWidth=1.6;c.stroke();
      if(p.t!=='b'){c.globalAlpha=.25+.15*Math.sin(time*4+p.x);c.fillStyle=col;c.beginPath();c.arc(0,0,p.r+4,0,7);c.fill();c.globalAlpha=1}
      c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(-2.4,-2.4,2,0,7);c.fill()}
     c.restore()}
    // taxi catch cart
    if(!fever){const k=cart();c.save();c.translate(k.x,k.y);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(0,16,k.w/2,4,0,0,7);c.fill();c.fillStyle=FUN.mustard;c.strokeStyle=FUN.ink;c.lineWidth=1.8;rr(c,-k.w/2,-6,k.w,18,5);c.fill();c.stroke();c.fillStyle=FUN.ink;for(let i=0;i<Math.round((k.w-4)/9);i++)c.fillRect(-k.w/2+4+i*9,4,4,4);if(k.w>70){c.fillStyle='#cfe8ff';for(let i=0;i<Math.floor((k.w-20)/16);i++)c.fillRect(-k.w/2+12+i*16,-3,10,5);c.fillStyle=FUN.ink}c.beginPath();c.arc(-k.w/2+10,13,4,0,7);c.arc(k.w/2-10,13,4,0,7);c.fill();c.fillStyle=FUN.cream;c.beginPath();c.arc(-k.w/2,-6,4,0,7);c.arc(k.w/2,-6,4,0,7);c.fill();c.stroke();c.restore()}
    // launcher (a street lamp cannon)
    if(flash>0){c.save();c.globalAlpha=flash;c.strokeStyle=FUN.neonP;c.lineWidth=3;c.beginPath();c.arc(LX+Math.cos(aim)*26,LY+Math.sin(aim)*26,8+(1-flash)*22,0,7);c.stroke();c.restore()}c.save();c.translate(LX,LY);c.fillStyle='#2b2f55';c.strokeStyle=FUN.neonB;c.lineWidth=2;c.beginPath();c.arc(0,0,15,0,7);c.fill();c.stroke();if(heat>0){const g=c.createRadialGradient(0,0,8,0,0,40);g.addColorStop(0,`rgba(255,150,46,${(heat*(.5+.12*Math.sin(time*13))).toFixed(3)})`);g.addColorStop(1,'rgba(255,90,46,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,40,0,7);c.fill()}
    c.rotate(aim);c.fillStyle='#3c4378';rr(c,0,-6,26,12,4);c.fill();if(heat>0){const g=c.createLinearGradient(0,0,26,0);g.addColorStop(0,'#c92a4a');g.addColorStop(1,'#ffb02e');c.save();c.globalAlpha=heat;c.fillStyle=g;c.fill();c.restore();c.strokeStyle=heat>.6?'#ffe45c':FUN.neonB}c.stroke();if(phase==='aim'&&!ended){if(heat>0)flames(c,21,0,-1,0,BR*(1+.15*Math.sin(time*17)),heat*.9,time);c.fillStyle=heat>.6?'#ffd76a':FUN.orange;c.beginPath();c.arc(20,0,BR,0,7);c.fill()}c.restore();
    for(const m of embers){if(m.t<0)continue;const f=m.t/m.d,e=f*f*(3-2*f),q=1-e,x=q*q*m.x+2*q*e*m.mx+e*e*(LX+Math.cos(aim)*18),y=q*q*m.y+2*q*e*m.my+e*e*(LY+Math.sin(aim)*18);c.globalAlpha=Math.min(1,f*6);c.fillStyle=f<.4?'#ff7a2e':f<.75?'#ffb02e':'#ffe45c';c.beginPath();c.arc(x,y,m.s*(1.15-.5*e),0,7);c.fill()}c.globalAlpha=1;
    // balls
    trail.forEach(([x,y],i)=>{c.globalAlpha=i/trail.length*.35;c.fillStyle=FUN.orange;c.beginPath();c.arc(x,y,BR*(.3+.7*i/trail.length),0,7);c.fill()});c.globalAlpha=1;
    for(const b of flying){c.save();if(b.fire>0)flames(c,b.x,b.y,b.vx,b.vy,b.r,Math.min(1,b.fire*2),time);
     if(b.sub){c.strokeStyle='#5cff8a';c.lineWidth=1.6;c.beginPath();c.arc(b.x,b.y,b.r+3+Math.sin(time*9),0,7);c.stroke()}
     c.shadowColor=b.fire>0?'#ff5a2e':FUN.orange;c.shadowBlur=slow||b.fire>0?18:8;c.fillStyle=b.fire>0?'#ffd76a':FUN.orange;c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill();c.shadowBlur=0;c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(b.x-b.r*.36,b.y-b.r*.36,b.r*.36,0,7);c.fill();c.restore()}
    // rings and lightning
    for(const w of waves){const k=1-w.l/w.m,e=1-(1-k)**3;c.globalAlpha=(1-k)*.9;c.strokeStyle=w.col;c.lineWidth=4*(1-k)+1;c.beginPath();c.arc(w.x,w.y,Math.max(1,w.R*e),0,7);c.stroke();if(w.fill){c.globalAlpha=(1-k)*.4;c.fillStyle=w.col;c.fill()}}c.globalAlpha=1;
    for(const z of bolts){const r=seeded(1+Math.floor(z.s*97+time*24)),[ax,ay]=z.a,[bx,by]=z.b,n=6,L=Math.hypot(bx-ax,by-ay)||1;c.save();c.globalAlpha=Math.min(1,z.l*6);c.shadowColor='#6fe8ff';c.shadowBlur=12;c.lineJoin='round';const P=[[ax,ay]];for(let i=1;i<n;i++){const o=(r()-.5)*L*.26;P.push([ax+(bx-ax)*i/n-(by-ay)/L*o,ay+(by-ay)*i/n+(bx-ax)/L*o])}P.push([bx,by]);for(const [w,q] of [[4.5,'#4fe0ff'],[1.8,'#fff']]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}c.restore()}
    // the last pink glows while everything holds its breath
    const cl=near&&!fever?1-ts:0;if(cl>.05){const g=near.g,b=Math.abs(Math.sin(time*7));c.save();c.globalAlpha=cl;c.strokeStyle=FUN.neonP;c.lineWidth=2;c.shadowColor=FUN.neonP;c.shadowBlur=14;c.beginPath();c.arc(g.x,g.y,g.r+6+b*5,0,7);c.stroke();c.restore()}
    c.restore();
    if(cl>.05){const v=c.createRadialGradient(W/2,H/2,110,W/2,H/2,330);v.addColorStop(0,'rgba(8,6,26,0)');v.addColorStop(1,`rgba(8,6,26,${(cl*.85).toFixed(3)})`);c.fillStyle=v;c.fillRect(0,0,W,H)}
    // HUD: level, pink left, multiplier
    const left=pegs.filter(p=>p.t==='o'&&!p.lit).length;c.save();c.font='700 11px ui-monospace,monospace';c.textAlign='left';c.fillStyle='rgba(255,255,255,.75)';c.fillText('LEVEL '+level,10,18);c.textAlign='right';c.fillStyle=FUN.neonP;c.fillText(left+' PINK LEFT',W-10,18);c.fillStyle=FUN.neonY;c.fillText('x'+mult(),W-10,32);c.restore();
    // balls left as dots under the launcher
    for(let i=0;i<Math.min(balls,15);i++){c.fillStyle=FUN.orange;c.globalAlpha=.85;c.beginPath();c.arc(10+i*9,32,3,0,7);c.fill()}c.globalAlpha=1;
    let hx0=10;for(const [k,n] of [['fire',charge],['limo',Math.min(3,limo)],['sight',sight]])if(n){c.save();c.fillStyle='rgba(92,255,138,.16)';c.strokeStyle='#5cff8a';c.lineWidth=1.2;rr(c,hx0,40,34,18,9);c.fill();c.stroke();c.translate(hx0+11,49);c.scale(.8,.8);glyph(c,k,'#5cff8a');c.restore();c.fillStyle='#fff';c.font='700 12px ui-monospace,monospace';c.textAlign='left';c.fillText(n,hx0+21,53.5);hx0+=39}
    // each map introduces its power-ups by name
    if(intro<3&&phase==='aim'&&!tip){c.globalAlpha=Math.min(1,intro*2.5,(3-intro)*2);for(const p of pegs)if(p.t==='g'&&!p.lit)tag(c,p.x,p.y-p.r-5,POW[p.pow][0]);c.globalAlpha=1}
    if(tip&&pegs.includes(tip.p)){c.globalAlpha=Math.min(1,tip.l*3,(3.2-tip.l)*8);tag(c,tip.p.x,tip.p.y-tip.p.r-5,POW[tip.p.pow][0],POW[tip.p.pow][1]);c.globalAlpha=1}
    if(coin)token(c,time);
    cam();floaters.forEach(f=>{c.globalAlpha=Math.min(1,f.l/f.m*2);neon(c,f.t,f.x,f.y,f.col,(f.big?18:12)/Math.sqrt(zm));c.globalAlpha=1});c.restore();
    if(slow){c.fillStyle=`rgba(255,79,168,${(.06+.05*Math.sin(time*10)).toFixed(3)})`;c.fillRect(0,0,W,H)}
    if(msg){const a=Math.min(1,msg.l*2);c.globalAlpha=a;neon(c,msg.t,W/2,H/2-10,FUN.neonY,30);if(msg.s)neon(c,msg.s,W/2,H/2+16,FUN.neonB,15);c.globalAlpha=1}}}}});
