/* ==================================================================================
   POCKET CITY, the people
   Loose brush drawings: open lines, blank faces, solid hair, real clothes. A figure is 100 units tall
   with its feet at 0. Each one is drawn once per step and kept on a sheet, so a full street stays quick.
   ================================================================================== */
/* f: 1 slimmer build. t: what they wear. h: hair or hat. p: what they carry */
const PC_LOOKS=[
 {t:'vee',h:'short'},{f:1,t:'dress',h:'bob'},{t:'crew',h:'crop'},{f:1,t:'tee',h:'pony'},{t:'jacket',h:'part',p:'case'},{f:1,t:'coat',h:'bun',p:'tote'},{t:'vee',h:'cap',p:'bag'},{f:1,t:'vee',h:'long'},
 {t:'crew',h:'hat'},{f:1,t:'skirt',h:'curl',p:'bag'},{t:'tee',h:'curl'},{f:1,t:'dress',h:'long',p:'bag'},{t:'coat',h:'hat',p:'case'},{f:1,t:'jacket',h:'bob',p:'tote'},{t:'vee',h:'part'},{f:1,t:'crew',h:'bun'},
 {t:'tee',h:'cap'},{f:1,t:'coat',h:'wrap',p:'bag'},{t:'jacket',h:'crop'},{f:1,t:'skirt',h:'pony'},{t:'crew',h:'short',p:'bag'},{f:1,t:'tee',h:'curl',p:'tote'},{t:'vee',h:'wrap'},{f:1,t:'dress',h:'bun'},
 {t:'coat',h:'short'},{f:1,t:'vee',h:'pony',p:'tote'},{t:'tee',h:'part'},{f:1,t:'skirt',h:'long'}];
/* what people wore before today: furs, then tunics and robes, then long coats */
const pcWear=(L,e)=>{if(e==null||e>=4)return L;const f=L.f?1:0;if(e===0)return{f:L.f,t:'dress',h:L.h==='cap'||L.h==='hat'||L.h==='bun'?(f?'long':'curl'):L.h,fur:1};if(e<=2)return{f:L.f,t:f?(L.t==='skirt'?'skirt':'dress'):(L.t==='coat'||L.t==='jacket'?'coat':'crew'),h:L.h==='cap'?'hat':L.h,p:e===2&&L.p==='bag'?'bag':undefined};return{...L,t:L.t==='tee'?'crew':L.t==='vee'?'jacket':L.t,h:L.h==='cap'?'hat':L.h,p:L.p==='tote'?'bag':L.p}};
const PCF=(()=>{
 const C=(k,f)=>PCA.C(k,f);let c=null,u=1,X=0,Y=0,lw=1,det=2,sd=0;
 const p=(x,y)=>[X+x*u,Y-y*u],nz=()=>{sd=sd*16807%2147483647||7;return sd/2147483647*2-1};
 /* a brush stroke through a few points: thin where it lands, fat in the middle */
 function br(P,w){w=(w||1)*lw;if(w<1.5||P.length<2){c.lineWidth=Math.max(1,w);c.beginPath();c.moveTo(P[0][0],P[0][1]);if(P.length===3)c.quadraticCurveTo(P[1][0]*2-(P[0][0]+P[2][0])/2,P[1][1]*2-(P[0][1]+P[2][1])/2,P[2][0],P[2][1]);else for(let i=1;i<P.length;i++)c.lineTo(P[i][0],P[i][1]);c.stroke();return}
  const S=[],n=P.length-1,g=i=>P[Math.max(0,Math.min(n,i))];for(let i=0;i<n;i++){const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2),m=5;for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t;S.push([.5*(2*b[0]+(d[0]-a[0])*t+(2*a[0]-5*b[0]+4*d[0]-e[0])*t2+(3*b[0]-a[0]-3*d[0]+e[0])*t3),.5*(2*b[1]+(d[1]-a[1])*t+(2*a[1]-5*b[1]+4*d[1]-e[1])*t2+(3*b[1]-a[1]-3*d[1]+e[1])*t3)])}}S.push(P[n]);
  const l=S.length,L=[],Q=[],lean=nz()*.16;for(let i=0;i<l;i++){const a=S[Math.max(0,i-1)],b=S[Math.min(l-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],h=Math.hypot(dx,dy)||1,t=i/(l-1),r=w*.5*(.62+.5*Math.sin(Math.PI*pcC(t+lean,0,1)));L.push([S[i][0]-dy/h*r,S[i][1]+dx/h*r]);Q.push([S[i][0]+dy/h*r,S[i][1]-dx/h*r])}
  c.beginPath();c.moveTo(L[0][0],L[0][1]);for(let i=1;i<l;i++)c.lineTo(L[i][0],L[i][1]);const e=S[l-1],s=S[0];c.quadraticCurveTo(e[0]*2-S[l-2][0]*1,e[1]*2-S[l-2][1]*1,Q[l-1][0],Q[l-1][1]);for(let i=l-2;i>=0;i--)c.lineTo(Q[i][0],Q[i][1]);c.closePath();c.fillStyle=C('ink','ink');c.fill();void s}
 const fill=(P,ink)=>{c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)c.lineTo(P[i][0],P[i][1]);c.closePath();c.fillStyle=ink?C('ink','ink'):C('paper');c.fill()};
 const oval=(x,y,rx,ry,ink,rot)=>{const o=p(x,y);c.beginPath();c.ellipse(o[0],o[1],rx*u,ry*u,rot||0,0,7);c.fillStyle=ink?C('ink','ink'):C('paper');c.fill()};
 /* a sleeve or a trouser leg: white inside, a line down each side */
 function tube(J,W,o){const n=J.length,A=[],B=[];for(let i=0;i<n;i++){const a=J[Math.max(0,i-1)],b=J[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;A.push([J[i][0]-dy/l*W[i],J[i][1]+dx/l*W[i]]);B.push([J[i][0]+dy/l*W[i],J[i][1]-dx/l*W[i]])}const a=A.map(q=>p(q[0],q[1])),b=B.map(q=>p(q[0],q[1]));fill([...a,...b.slice().reverse()],o&&o.ink);if(o&&o.ink)return;br(a,(o&&o.a)||1);if(!(o&&o.one))br(b,(o&&o.b)||.85)}

 function leg(hx,hy,a,bend,d,o){/* o: thin bare leg under a dress, flat: standing straight */const T=21.5,k=[hx+Math.sin(a)*T*d,hy-Math.cos(a)*T],e=[k[0]+Math.sin(a-bend)*T*d,k[1]-Math.cos(a-bend)*T];foot(e,o.out||d);if(det<1){br([p(hx,hy),p(k[0],k[1]),p(e[0],e[1])],1.1);return}tube([[hx,hy],k,e],o.thin?[2.6,2.5,1.9]:[5,4.3,3.4],{b:.8})}
 function foot(e,d){br([p(e[0]-1.6*d,e[1]-1.6),p(e[0]+2.6*d,e[1]-2),p(e[0]+7*d,e[1]-3)],1.55)}
 function arm(s,e,h,o){o=o||{};if(det<1){br([p(s[0],s[1]),p(e[0],e[1]),p(h[0],h[1])],1);return}if(det<2){br([p(s[0],s[1]),p(e[0],e[1]),p(h[0],h[1])],1.35)}else{tube([s,e,h],[3.7,3.1,2.2],{a:o.fat?1.45:1,b:.6})}const l=Math.hypot(h[0]-e[0],h[1]-e[1])||1,x=(h[0]-e[0])/l,y=(h[1]-e[1])/l;br([p(h[0],h[1]),p(h[0]+x*3.4,h[1]+y*3.4)],1.2)}

 function hair(x,y,h,d,back){const ink=1;
  if(h==='cap'||h==='hat'||h==='wrap'||h==='hard'){/* a bit of hair, then the hat */if(h!=='hard'||back)oval(x-(back?0:d*1.4),y-.4,7,7.6,ink);if(!back)oval(x+d*1.9,y-2.6,5.6,6.6);const top=[p(x-7.6,y+1.8),p(x-6.6,y+7.4),p(x,y+10.6),p(x+6.6,y+7.4),p(x+7.6,y+1.8)];fill(top,0);br(top,1);if(h==='cap'){br([p(x-7.4,y+2),p(x+d*3,y+2.6),p(x+d*14.5,y+.6)],1.5)}else if(h==='hat'){br([p(x-12.5,y+1.4),p(x,y+3.6),p(x+12.5,y+1.4)],1.5);if(det>0)br([p(x-6.8,y+4.7),p(x+6.8,y+4.7)],1.3)}else if(h==='hard'){br([p(x-9.5,y+2),p(x,y+2.8),p(x+9.5+d*2,y+2)],1.4);if(det>1)br([p(x-1,y+3),p(x-.5,y+10)],.8)}else{br([p(x-7.4,y+2.6),p(x,y+.8),p(x+7.4,y+3)],1.2);if(det>0)br([p(x-5.4,y+7),p(x,y+4.4),p(x+6.4,y+6)],.85)}
   if(!back&&det>0)br([p(x+d*7.2,y-1.4),p(x+d*6,y-6.6),p(x+d*1.9,y-9.6),p(x-d*2.4,y-7.6)],.75);return}
  if(h==='long')fill([p(x-7.6-d*.6,y+2),p(x-8.6-(back?0:d*3),y-15),p(x-2.6-(back?0:d*3.4),y-18.5),p(x+(back?7.6:-d*1),y-14.5),p(x+(back?7.4:0),y+2)],1);
  if(h==='pony'){const s=back?-1:-d;fill([p(x+s*6,y+4),p(x+s*12.4,y+4.6),p(x+s*13.6,y-6.5),p(x+s*10,y-9),p(x+s*8.6,y-1)],1)}
  if(h==='bun')oval(x-(back?0:d*3.6),y+10.4,4,3.7,1);
  if(h==='curl'){for(let i=0;i<9;i++){const a=i/9*6.283;oval(x-(back?0:d*1.2)+Math.cos(a)*6.9,y+1.4+Math.sin(a)*7.4,3.5,3.5,1)}}
  const crop=h==='crop';oval(x-(back?0:d*(crop?.6:1)),y+(crop?.6:.4),crop?7.3:8,h==='bob'?9.4:crop?8.6:9,1);if(h==='bob')fill([p(x-8.4,y),p(x-8.2,y-8.6),p(x+(back?8.2:-d*2),y-9.4),p(x+(back?8.4:0),y)],1);
  if(back)return;
  /* the face is left blank */const fx=x+d*(crop?1.2:2.2),fy=y-(crop?1.5:2.7);oval(fx,fy,crop?6.2:5.9,crop?7.6:7.2);if(h==='part'){fill([p(x-d*7,y+6),p(x+d*6.4,y+6.4),p(x+d*6.8,y+3),p(x+d*1,y+3.8),p(x-d*4,y+.6)],1)}
  if(det>0)br([p(fx+d*5.7,fy+2.4),p(fx+d*4.6,fy-4.4),p(fx,fy-7.4),p(fx-d*3.8,fy-5.4)],.78);else{c.lineWidth=Math.max(1,lw*.8);const o=p(fx,fy);c.beginPath();c.ellipse(o[0],o[1],5.9*u,7.2*u,0,0,7);c.stroke()}}

 function carry(k,h,d,t){if(!k||det<0)return;const w=Math.sin(t*1)*.5,x=h[0]+w,y=h[1]-3;
  if(k==='bag'){const q=[p(x-5.6,y-4.6),p(x+5.4,y-4.2),p(x+6.4,y-17),p(x-6.6,y-17.4)];fill(q);br([...q,q[0]],.95);br([p(x-2.6,y-4.6),p(x-1.6,y+.6),p(x+1.8,y+.6),p(x+2.6,y-4.4)],.75)}
  else if(k==='case'){const q=[p(x-8.6,y-4),p(x+8.6,y-4),p(x+8.6,y-15.4),p(x-8.6,y-15.4)];fill(q);br([...q,q[0]],1.15);br([p(x-2.8,y-4),p(x-2.4,y-.8),p(x+2.4,y-.8),p(x+2.8,y-4)],.95)}
  else if(k==='roll'){/* a suitcase on wheels, leaning back */const b=[x-d*13,9],q=[p(b[0]-5,b[1]+12.6),p(b[0]+5.4,b[1]+16),p(b[0]+4.4-d*1.5,b[1]-5),p(b[0]-6,b[1]-6)];br([p(x,y+1.6),p(b[0]+1,b[1]+14)],.9);fill(q);br([...q,q[0]],1.05);if(det>1)br([p(b[0]-1,b[1]+12),p(b[0]-1.4,b[1]-4)],.7)}}
 function hound(x,d,t,hand){const S=Math.sin(t*1.5)*2.4;br([p(hand[0],hand[1]-3),p((hand[0]+x)/2+d*1,(hand[1]+15)/2-3),p(x+d*4.6,15)],.55);for(const[a,s]of[[-6.4,1],[-3.8,-1],[4,1],[6.2,-1]])br([p(x+a,9),p(x+a+S*s*.9,.6)],.85);const B=[p(x-8,13.6),p(x+6.4,14.6),p(x+7,8.6),p(x-7.6,8.2)];fill(B);br([...B,B[0]],.95);br([p(x-d*7.6,13),p(x-d*12.4,17.6+S*.4)],.9);oval(x+d*9.4,17,4,3.5);br([p(x+d*6,18.6),p(x+d*6.2,22.4),p(x+d*8.6,19.8),p(x+d*11,22.6),p(x+d*11.4,18.6),p(x+d*14.8,16),p(x+d*9.4,13.4)],.9)}

 /* one person. o: {l look, pose, t step, d which way (1 right), back, kid, dog, tool, side: hold hands on this side, free: which arm to leave} */
 function one(cx,cy,un,o){const L=pcWear(PC_LOOKS[o.l%PC_LOOKS.length],o.era),K=o.kid?1:0,ps=o.pose||'',walk=ps==='walk',d=o.d,t=o.t||0,f=L.f?1:0,long=L.t==='coat'||L.t==='dress'?1:0,sk=L.t==='skirt';u=un*(K?.7:f?.965:1);X=cx;Y=cy;const S=Math.sin(t),hip=45,bob=walk?Math.abs(Math.cos(t))*1.5:0,sw=(f?9.6:12)-(walk?1:0),hem=(L.t==='crew'?43:44.5)+bob,wt=f?8.4:10.4;
  const sh=[-sw,73.5+bob],sH=[sw,73.5+bob],pr=o.tool||o.job?'':o.p!=null?o.p:L.p,n=walk?0:1;
  /* arms: [elbow, hand] for the left and right of the picture */let l=[[-sw-3.4,58+bob],[-sw-.8,44+bob]],r=[[sw+3.4,58+bob],[sw+.8,44+bob]],front=0,late=null;
  if(walk){const q=(s,k)=>{const a=-.46*Math.sin(t+(k?Math.PI:0)),b=a+.34;return[[s[0]+Math.sin(a)*15.5*d+(k?1.2:-1.2),s[1]-Math.cos(a)*15.5],[s[0]+(k?1.2:-1.2)+(Math.sin(a)*15.5+Math.sin(b)*15)*d,s[1]-Math.cos(a)*15.5-Math.cos(b)*15]]};l=q(sh,0);r=q(sH,1);if(pr==='roll'){const e=[[-d*(sw+3),58],[-d*(sw+7),45]];if(d>0)l=e;else r=e}else if(pr){const e=[[-d*(sw+2.6),58+bob],[-d*(sw+2.4)+S*1.2,44+bob]];if(d>0)l=e;else r=e}}
  const F=d>0?'r':'l',set=(k,v)=>{if(k==='r')r=v;else l=v},B=d>0?'l':'r';
  if(ps==='hips'){set(F,[[d*(sw+8.4),60],[d*(wt+1),49.5]]);if(!pr)set(B,[[-d*(sw+8.4),60],[-d*(wt+1),49.5]])}else if(ps==='hip'){if(!pr)set(B,[[-d*(sw+8.4),60],[-d*(wt+1),49.5]])}
  else if(ps==='cross'&&!pr){front=1;l=[[-sw-2.4,60],[5.4,62.4]];r=[[sw+2.4,59.4],[-5.6,59]]}
  else if(ps==='wave'){late=F;set(F,[[d*(sw+7),78],[d*(sw+8.4)+S*3.4,94]])}
  else if(ps==='phone'){late=F;set(F,[[d*(sw+8.6),65],[d*8.2,84]]);if(!pr)set(B,[[-d*(sw+2),58],[-d*4,55]])}
  else if(ps==='think'){late=F;set(F,[[d*(sw+6.4),60.6],[d*4.6,78]]);if(!pr)set(B,[[-d*(sw+1.4),57],[d*5.4,58]])}
  else if(ps==='talk'){set(F,[[d*(sw+3),59],[d*(sw+10.4),66+S*3]]);if(!pr)set(B,[[-d*(sw+3),59],[-d*(sw+1)+S*1.5,50]])}
  else if(ps==='hit'){late=F;const a=.35+Math.abs(Math.sin(t))*1.5;set(F,[[d*(sw+5),64+a*3],[d*(sw+8+Math.cos(a)*10),62+Math.sin(a)*19]]);o.ham=[d*(sw+8+Math.cos(a)*10),62+Math.sin(a)*19,a]}
  else if(ps==='carry'){late='both';l=[[-sw-3.4,66+bob],[-sw+2,82+bob]];r=[[sw+3.4,66+bob],[sw-2,82+bob]]}
  if(o.side)set(o.side>0?'r':'l',[[o.side*(sw+2.6),59+bob],[o.side*(sw+3.6),45.4+bob]]);
  if(o.hug)set(o.hug>0?'r':'l',[[o.hug*(sw+4),66],[o.hug*(sw+13),62]]);
  if(o.dog)set(F,[[d*(sw+4),59+bob],[d*(sw+8),49+bob]]);
  /* things behind the body */const A1=()=>{const h=l[1];if(late!=='l'&&late!=='both'&&!front)arm(sh,l[0],l[1],{fat:o.l%5===1})},A2=()=>{if(late!=='r'&&late!=='both'&&!front)arm(sH,r[0],r[1],{fat:o.l%5===3})};
  const thin=long||sk;if(pr==='roll')carry(pr,d>0?l[1]:r[1],d,t);
  if(walk){A2.call();leg(-d*.8+1.6*d,hip+bob,.43*Math.sin(t+Math.PI),.8*Math.max(0,Math.cos(t+Math.PI)),d,{thin});leg(-d*.8,hip+bob,.43*S,.8*Math.max(0,Math.cos(t)),d,{thin})}
  else{const lean=ps==='talk'||ps==='phone'?1.5:0;leg(-4.9,hip,-.05,0,1,{thin,out:-1});leg(4.9,hip,.05+lean*.03,0,1,{thin,out:1})}
  /* clothes */const y0=hem,T=[[-4.2,79.5+bob],[-sw,75.5+bob],[-wt-.4,60+bob],[-wt,y0],[wt,y0],[wt+.4,60+bob],[sw,75.5+bob],[4.2,79.5+bob]];
  if(long){const b=L.t==='coat'?(o.kid?26:21):27,fl=L.t==='coat'?wt+2.4:wt+3.4,sg=walk?S*1.6:0,Q=[[-4.2,79.5+bob],[-sw,75.5+bob],[-wt+(f?1.4:0),58+bob],[-fl+sg,b],[fl+sg,b+.6],[wt-(f?1.4:0),58+bob],[sw,75.5+bob],[4.2,79.5+bob]];fill(Q.map(q=>p(q[0],q[1])));br([p(Q[2][0],66+bob),p(Q[2][0]-.4,50+bob),p(Q[3][0],b+1)],1.1);br([p(Q[5][0],66+bob),p(Q[5][0]+.4,50+bob),p(Q[4][0],b+1.4)],.9);br([p(Q[3][0]-.4,b),p(sg,b-1.2),p(Q[4][0]+.4,b+.6)],1);if(L.t==='coat'&&det>1&&!o.back)br([p(.6,66+bob),p(.4+sg*.5,44),p(.8+sg,b+3)],.7);if(L.t==='dress'&&det>1)br([p(-wt+1.6,56+bob),p(wt-1.6,55.6+bob)],.65)}
  else{fill(T.map(q=>p(q[0],q[1])));if(sk){const sg=walk?S*1.4:0,q=[[-wt,y0+1],[-wt-4+sg,25],[wt+4+sg,25.6],[wt,y0+1]];fill(q.map(e=>p(e[0],e[1])));br([p(-wt,y0),p(-wt-2.8+sg*.5,36),p(-wt-4+sg,25.6)],1.05);br([p(wt,y0),p(wt+2.8+sg*.5,36),p(wt+4+sg,26)],.9);br([p(-wt-4+sg,25),p(sg,23.8),p(wt+4+sg,25.6)],1)}
   if(det>0||1){const dn=!walk&&(ps==='stand'||!ps),q0=dn||ps==='wave'?57:66;br([p(-wt-.2,q0+bob),p(-wt-.5,(q0+y0)/2),p(-wt+.2,y0+.8)],dn?.6:.9);br([p(wt+.2,q0+bob),p(wt+.5,(q0+y0)/2),p(wt-.2,y0+.8)],dn?.55:.75)}br([p(-wt+.4,y0),p(0,y0-1),p(wt-.6,y0+.3)],1.05)}
  /* shoulders and collar */if(det>0){br([p(-4.6,79.4+bob),p(-9,77.8+bob),p(-sw-1.2,73+bob)],1);br([p(4.6,79.4+bob),p(9,77.8+bob),p(sw+1.2,73+bob)],.95)}
  if(det>0&&!o.back){const V=L.t;if(V==='crew'||V==='dress'||V==='tee')br([p(-4.4,79+bob),p(0,75.6+bob),p(4.4,79+bob)],.75);else{const y=V==='jacket'?62:V==='coat'?66:70;br([p(-4.8,80+bob),p(.4*d,y+bob),p(4.8,80+bob)],.95);if(V==='jacket'&&det>1)br([p(.4,y+bob),p(.8,y0+1)],.7)}}
  if(L.t==='tee'&&det>1&&0)br([],1);
  if(walk)A1();else{A1();A2()}
  if(front){arm(sH,r[0],r[1]);arm(sh,l[0],l[1])}
  /* neck and head */const hx=(walk?d*1.8:d*.5),hy=89.6+bob,hs=K?1.18:1;fill([p(-2.7,83+bob),p(2.7,83+bob),p(3.2,78+bob),p(-3.2,78+bob)]);if(det>1&&!o.back){br([p(-2.8,82.6+bob),p(-3,79.6+bob)],.6);br([p(2.8,82.6+bob),p(3,79.6+bob)],.6)}
  {const k=u,x0=X,y9=Y;if(K){const o2=p(hx,hy-8);u=k*hs;X=o2[0]-hx*u;Y=o2[1]+(hy-8)*u}hair(hx,hy,o.tool?'hard':L.h,d,o.back);u=k;X=x0;Y=y9}
  if(late==='l'||late==='both')arm(sh,l[0],l[1]);if(late==='r'||late==='both')arm(sH,r[0],r[1]);
  if(ps==='phone'&&det>1)br([p(d*7.8,91),p(d*9,83.6)],1.9);
  if(o.ham){const[x,y,a]=o.ham,e=[x+d*Math.cos(a+.5)*9,y+Math.sin(a+.5)*9],q=[Math.cos(a-1.07)*4.6,Math.sin(a-1.07)*4.6];br([p(x-d*2,y-2),p(e[0],e[1])],1);br([p(e[0]-d*q[0],e[1]-q[1]),p(e[0]+d*q[0],e[1]+q[1])],2.7);o.ham=0}
  if(ps==='carry'){const y=101+bob,q=[p(-44,y+3.6),p(44,y+5.6),p(44,y+.4),p(-44,y-1.6)];fill(q);br([...q,q[0]],.9)}
  if(pr&&pr!=='roll'){if(pr==='tote'){const h=d>0?l:r,s=d>0?-1:1,q=[p(s*(sw+7.4),56+bob),p(s*(sw-1.6),57+bob),p(s*(sw-1),42+bob),p(s*(sw+8.4),41+bob)];fill(q);br([...q,q[0]],.95);br([p(s*(sw-3.4),76+bob),p(s*(sw+1.2),66+bob),p(s*(sw+3),56+bob)],.9)}else carry(pr,d>0?l[1]:r[1],d,t)}
  if(o.dog)hound(d*(sw+27),d,t,F==='r'?r[1]:l[1])}

 /* a whole drawing: one person or a couple. H: height in pixels */
 function draw(g,x,y,H,o){c=g;c.strokeStyle=C('ink','ink');c.lineCap=c.lineJoin='round';u=H/100;det=H<25?0:H<47?1:2;lw=Math.max(det?1.25:1.1,H*(H>110?.03:.0365));sd=(o.l+3)*7919+1;
  if(o.m!=null&&o.m>=0){const w=.128*H,hug=o.pose==='hug',a={...o,dog:0,m:null,t:o.t},b={...o,l:o.m,dog:0,m:null,t:(o.t||0)+.5};if(hug){a.pose=b.pose='stand';a.d=1;b.d=-1;a.hug=1;b.hug=-1;one(x+w*.62,y,H/100,b);sd=(o.l+3)*7919+1;one(x-w*.62,y,H/100,a)}else{a.side=1;b.side=-1;if(!o.pose||o.pose==='walk'){}else{a.pose=o.pose==='talk'?'stand':o.pose;b.pose='stand'}const s=[()=>one(x-w,y,H/100,a),()=>one(x+w,y+(.01*H),H/100,b)];if(PC_LOOKS[o.l%PC_LOOKS.length].p)a.l=o.l+0;s[0]();s[1]()}}
  else one(x,y,H/100,o)}
 return{draw}
})();
