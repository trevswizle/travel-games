/* ---------- CHESS: the rules and the computer player ----------
   Everything in chessEng is self-contained (no page, no other code), so the same text also runs in a background worker while the computer thinks.
   Squares run 0 to 63 from the top left as White sees it. Pieces: 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king; +8 for Black. 7 is a traffic cone (Multipliers).
   g: b board, t whose move, ca castling left (1 2 White, 4 8 Black), ep en passant square, hm moves since a capture or pawn move, k the kings, fz frozen turns, sh shielded turns.
   A move is from | to<<6 | promotion<<12 | kind<<15 (1 en passant, 2 double step, 3 castling) */
const chessEng=()=>{
  const D=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]],on=(r,c)=>r>=0&&r<8&&c>=0&&c<8,RAY=[],KN=[],KG=[];
  for(let s=0;s<64;s++){const r=s>>3,c=s&7;RAY.push(D.map(([a,b])=>{const q=[];for(let i=1;on(r+a*i,c+b*i);i++)q.push((r+a*i)*8+c+b*i);return q}));KN.push([[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].filter(([a,b])=>on(r+a,c+b)).map(([a,b])=>(r+a)*8+c+b));KG.push(D.filter(([a,b])=>on(r+a,c+b)).map(([a,b])=>(r+a)*8+c+b))}
  const CM=new Array(64).fill(15);CM[60]=12;CM[63]=14;CM[56]=13;CM[4]=3;CM[7]=11;CM[0]=7;
  const fresh=()=>({b:[12,10,11,13,14,11,10,12,...Array(8).fill(9),...Array(32).fill(0),...Array(8).fill(1),4,2,3,5,6,3,2,4],t:0,ca:15,ep:-1,hm:0,k:[60,4],fz:Array(64).fill(0),sh:Array(64).fill(0)});
  const copy=g=>({b:g.b.slice(),t:g.t,ca:g.ca,ep:g.ep,hm:g.hm,k:g.k.slice(),fz:g.fz.slice(),sh:g.sh.slice()});
  // is square s attacked by colour c? Frozen pieces don't count
  function hit(g,s,c){const b=g.b,f=g.fz,o=c<<3,r=s>>3,x=s&7,pr=c?r-1:r+1;if(pr>=0&&pr<8){let q=pr*8+x-1;if(x>0&&b[q]===o+1&&!f[q])return true;q+=2;if(x<7&&b[q]===o+1&&!f[q])return true}
    for(const q of KN[s])if(b[q]===o+2&&!f[q])return true;for(const q of KG[s])if(b[q]===o+6)return true;const R=RAY[s];
    for(let d=0;d<8;d++){const y=R[d];for(let i=0;i<y.length;i++){const p=b[y[i]];if(p){if((p===o+5||p===o+(d<4?4:3))&&!f[y[i]])return true;break}}}return false}
  const chk=(g,c=g.t)=>hit(g,g.k[c],c^1);
  /* every move that follows how the pieces move, without asking whether your king is safe. caps: only captures and promotions */
  function gen(g,caps,L=[]){const b=g.b,c=g.t,o=c<<3,f=g.fz,sh=g.sh,foe=t=>t&&t!==7&&(t>>3)!==c&&(t&7)!==6;
    for(let s=0;s<64;s++){const p=b[s];if(!p||p===7||(p>>3)!==c||f[s])continue;const ty=p&7;
      if(ty===1){const dn=c?8:-8,r=s>>3,x=s&7,last=c?6:1,home=c?1:6;let t=s+dn;const add=t=>{if(r===last)for(let q=5;q>1;q--)L.push(s|t<<6|q<<12);else L.push(s|t<<6)};if(!b[t]){if(!caps||r===last)add(t);if(!caps&&r===home&&!b[t+dn])L.push(s|(t+dn)<<6|2<<15)}
        for(const w of[-1,1]){if(x+w<0||x+w>7)continue;const q=t+w,z=b[q];if(z){if(foe(z)&&!sh[q])add(q)}else if(q===g.ep&&b[q-dn]===(o^8)+1&&!sh[q-dn])L.push(s|q<<6|1<<15)}}
      else if(ty===2||ty===6){const A=ty===2?KN[s]:KG[s];for(const q of A){const z=b[q];if(z?foe(z)&&!sh[q]:!caps)L.push(s|q<<6)}
        if(ty===6&&!caps){const h=c?4:60;if(s===h&&g.ca&(c?12:3)&&!hit(g,s,c^1)){if(g.ca&(c?4:1)&&!b[h+1]&&!b[h+2]&&b[h+3]===o+4&&!f[h+3]&&!hit(g,h+1,c^1))L.push(s|(h+2)<<6|3<<15);if(g.ca&(c?8:2)&&!b[h-1]&&!b[h-2]&&!b[h-3]&&b[h-4]===o+4&&!f[h-4]&&!hit(g,h-1,c^1))L.push(s|(h-2)<<6|3<<15)}}}
      else{const R=RAY[s];for(let d=ty===3?4:0;d<(ty===4?4:8);d++){const y=R[d];for(let i=0;i<y.length;i++){const q=y[i],z=b[q];if(!z){if(!caps)L.push(s|q<<6)}else{if(foe(z)&&!sh[q])L.push(s|q<<6);break}}}}}return L}
  // play a move, and take it back
  function make(g,m){const b=g.b,a=m&63,z=m>>6&63,pr=m>>12&7,k=m>>15,p=b[a],c=g.t,u=[m,b[z],g.ca,g.ep,g.hm,g.fz[z],g.sh[z],0,0];b[z]=pr?c<<3|pr:p;b[a]=0;g.fz[z]=g.fz[a];g.sh[z]=g.sh[a];g.fz[a]=g.sh[a]=0;g.ep=-1;
    if(k===1){const q=z+(c?-8:8);u[1]=b[q];u[7]=g.fz[q];b[q]=0;g.fz[q]=0}else if(k===2)g.ep=(a+z)>>1;else if(k===3){const[r,w]=z>a?[a+3,a+1]:[a-4,a-1];b[w]=b[r];b[r]=0;g.sh[w]=g.sh[r];g.sh[r]=0}
    if((p&7)===6)g.k[c]=z;g.ca&=CM[a]&CM[z];g.hm=u[1]||(p&7)===1?0:g.hm+1;g.t=c^1;return u}
  function undo(g,u){const m=u[0],b=g.b,a=m&63,z=m>>6&63,pr=m>>12&7,k=m>>15,c=g.t^1;g.t=c;b[a]=pr?c<<3|1:b[z];g.fz[a]=g.fz[z];g.sh[a]=g.sh[z];g.fz[z]=u[5];g.sh[z]=u[6];if(k===1){const q=z+(c?-8:8);b[z]=0;b[q]=u[1];g.fz[q]=u[7]}else b[z]=u[1];
    if(k===3){const[r,w]=z>a?[a+3,a+1]:[a-4,a-1];b[r]=b[w];b[w]=0;g.sh[r]=g.sh[w];g.sh[w]=0}if((b[a]&7)===6)g.k[c]=a;g.ca=u[2];g.ep=u[3];g.hm=u[4]}
  const safe=(g,L)=>{const c=g.t;return L.filter(m=>{const u=make(g,m),x=!hit(g,g.k[c],c^1);undo(g,u);return x})},legal=g=>safe(g,gen(g));
  const key=g=>g.b.join()+g.t+g.ca+(g.ep>=0&&legal(g).some(m=>m>>15===1)?g.ep:'');

  /* how good a position looks, in hundredths of a pawn, for the side to move */
  const V=[0,100,320,332,500,940,0,0],PS=[];
  for(let p=0;p<7;p++){const mg=[],eg=[];for(let s=0;s<64;s++){const r=s>>3,c=s&7,up=7-r,cx=Math.abs(c-3.5),d=Math.max(Math.abs(r-3.5),cx),m=Math.abs(r-3.5)+cx;let a=0,e=0;
      if(p===1){a=[0,0,2,12,22,44,80,0][up]+(cx<1?[0,-22,6,18,20,14,10,0][up]:cx>3?-6:0);e=[0,0,6,16,34,70,125,0][up]}else if(p===2){a=26-m*9-(up?0:12);e=16-m*7}else if(p===3){a=16-d*7-(up?0:10)+(up===1&&(c===1||c===6)?10:0);e=8-d*4}
      else if(p===4){a=(up===6?18:0)+(up===0&&cx<2?9:0)-(cx>3&&up?4:0);e=up===6?10:0}else if(p===5){a=6-d*3-(up>1&&up<5?0:2);e=14-m*4}else if(p===6){a=up===0?[24,34,10,-4,0,6,38,26][c]:up===1?-14-(4-cx)*5:-46-up*8;e=26-m*11}mg.push(a);eg.push(e)}PS.push([mg,eg])}
  const PH=[0,0,1,1,2,4,0,0],pf=[new Int8Array(10),new Int8Array(10)],adv=[new Int8Array(10),new Int8Array(10)],rk=[[],[]];
  function score(g){const b=g.b,f=g.fz;let mg=0,eg=0,ph=0,bp=[0,0];pf[0].fill(0);pf[1].fill(0);adv[0].fill(9);adv[1].fill(9);rk[0].length=rk[1].length=0;
    for(let s=0;s<64;s++){const p=b[s];if(!p||p===7)continue;const ty=p&7,c=p>>3,q=c?s^56:s,n=c?-1:1,v=V[ty]-(f[s]&&ty<6?V[ty]*.09+8:0);mg+=n*(v+PS[ty][0][q]);eg+=n*(v+PS[ty][1][q]);ph+=PH[ty];
      if(ty===1){const x=(s&7)+1,h=q>>3;pf[c][x]++;if(h<adv[c][x])adv[c][x]=h}else if(ty===3)bp[c]++;else if(ty===4)rk[c].push((s&7)+1)}
    let e=0;for(let c=0;c<2;c++){const n=c?-1:1,o=c^1;if(bp[c]>1)e+=n*28;for(let x=1;x<9;x++)if(pf[c][x]){if(pf[c][x]>1)e-=n*13;if(!pf[c][x-1]&&!pf[c][x+1])e-=n*11;const h=adv[c][x],bk=y=>pf[o][y]&&7-adv[o][y]<h;let free=true;for(let y=x-1;y<x+2;y++)if(y>0&&y<9&&pf[o][y]&&(7-adv[o][y])<h)free=false;if(free)e+=n*[0,90,58,34,18,8,4,0][h]}for(const x of rk[c])if(!pf[c][x])e+=n*(pf[o][x]?9:19)}
    ph=Math.min(24,ph);const r=(mg*ph+eg*(24-ph))/24+e;return(g.t?-r:r)+8}

  /* search: alpha-beta with a table of positions already seen */
  const TB=1<<17,tk=new Int32Array(TB),tm=new Int32Array(TB),ts=new Int16Array(TB),td=new Int8Array(TB),tf=new Int8Array(TB),Z=new Int32Array(64*16),Zx=new Int32Array(90);{let x=88675123;const r=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x|0};for(let i=0;i<Z.length;i++)Z[i]=r();for(let i=0;i<90;i++)Zx[i]=r()}
  const hash=g=>{let h=g.t?Zx[0]:0;const b=g.b;for(let s=0;s<64;s++)if(b[s])h^=Z[s*16+b[s]];return h^Zx[1+g.ca]^(g.ep>=0?Zx[20+g.ep]:0)};
  let nodes=0,stop=false,end=0,H=new Int32Array(64*64),K1=[],K2=[];const MATE=30000,now=()=>performance.now();
  const rank=(g,L,best,ply)=>{const b=g.b,o=L.map(m=>{if(m===best)return 1e9;const z=b[m>>6&63],pr=m>>12&7;return z||m>>15===1?1e7+(V[z&7]||100)*16-V[b[m&63]&7]+(pr===5?1e6:0):pr===5?9e6:m===K1[ply]?8e6:m===K2[ply]?7e6:H[m&4095]});return L.map((m,i)=>i).sort((x,y)=>o[y]-o[x]).map(i=>L[i])};
  function qs(g,a,b,d){if((++nodes&1023)===0&&now()>end)stop=true;if(stop)return 0;const e=score(g);if(e>=b||d<=0)return e;if(e>a)a=e;let best=e;const c=g.t;for(const m of rank(g,gen(g,true),0,63)){const z=g.b[m>>6&63];if(e+(V[z&7]||100)+(m>>12&7?800:0)+140<a)continue;const u=make(g,m);if(hit(g,g.k[c],c^1)){undo(g,u);continue}const v=-qs(g,-b,-a,d-1);undo(g,u);if(stop)return 0;if(v>best){best=v;if(v>a)a=v;if(a>=b)break}}return best}
  function ab(g,d,a,b,ply,nul){if((++nodes&1023)===0&&now()>end)stop=true;if(stop)return 0;const c=g.t,ck=chk(g);if(ck&&ply<18)d++;if(d<=0)return qs(g,a,b,7);if(g.hm>=100)return 0;const h=hash(g),i=h&TB-1;let bm=0;if(tk[i]===h&&tm[i]){bm=tm[i];if(td[i]>=d&&ply){let v=ts[i];if(v>28000)v-=ply;else if(v<-28000)v+=ply;if(tf[i]===0||tf[i]===1&&v>=b||tf[i]===2&&v<=a)return v}}
    if(nul&&!ck&&d>2&&g.b.some((p,s)=>p&&p!==7&&p>>3===c&&(p&7)>1&&(p&7)<6)){const e=g.ep;g.ep=-1;g.t^=1;const v=-ab(g,d-3,-b,-b+1,ply+1,false);g.t^=1;g.ep=e;if(stop)return 0;if(v>=b&&v<28000)return v}
    const a0=a;let best=-MATE*2,n=0;for(const m of rank(g,gen(g),bm,ply)){const cap=g.b[m>>6&63],u=make(g,m);if(hit(g,g.k[c],c^1)){undo(g,u);continue}n++;let v;if(n===1)v=-ab(g,d-1,-b,-a,ply+1,true);else{const r=n>4&&d>2&&!cap&&!ck&&!(m>>12&7)?1+(n>12):0;v=-ab(g,d-1-r,-a-1,-a,ply+1,true);if(v>a&&(r||v<b))v=-ab(g,d-1,-b,-a,ply+1,true)}undo(g,u);if(stop)return 0;
      if(v>best){best=v;bm=m;if(v>a)a=v;if(a>=b){if(!cap){if(K1[ply]!==m){K2[ply]=K1[ply];K1[ply]=m}H[m&4095]+=d*d}break}}}
    if(!n)return ck?-MATE+ply:g.pass?score(g):0;tk[i]=h;tm[i]=bm;td[i]=d;ts[i]=best>28000?best+ply:best<-28000?best-ply:best;tf[i]=best>=b?1:best<=a0?2:0;return best}
  /* choose a move. q: g, mv the moves to choose from, lv 1 to 3, seen positions already reached, pass if having no move just skips a turn */
  function think(q){const g=q.g;g.pass=q.pass;const L=q.mv,c=g.t;if(L.length<2)return L[0]||0;/* Easy plays a careless move now and then */if(q.lv===1&&Math.random()<.16)return L[Math.random()*L.length|0];nodes=0;stop=false;H.fill(0);K1=[];K2=[];tm.fill(0);const seen=new Set(q.seen||[]),lv=q.lv,N=lv===1?130:lv===2?34:g.b.filter(p=>p&&p!==7).length>29?14:0,ns=new Map(L.map(m=>[m,(Math.random()-.5)*N*2])),cap=lv===1?1:lv===2?3:30;end=now()+(q.ms||(lv===3?1100:700));
    const again=m=>{if(!seen.size)return 0;const u=make(g,m),r=seen.has(key(g))?1:0;undo(g,u);return r};let order=rank(g,L,0,0),pick=order[0];const rep=new Set(order.filter(again));
    for(let d=1;d<=cap;d++){let best=-1e9,bm=0;const sc=[];for(const m of order){const u=make(g,m);let v;if(rep.has(m))v=0;else if(lv<3||N)v=-ab(g,d-1,-MATE*2,MATE*2,1,true);else{v=best>-1e8?-ab(g,d-1,-best-1,-best,1,true):-ab(g,d-1,-MATE*2,MATE*2,1,true);if(best>-1e8&&v>best&&!stop)v=-ab(g,d-1,-MATE*2,-best,1,true)}undo(g,u);if(stop)break;const w=Math.abs(v)>28000?v:v+ns.get(m);sc.push([m,w]);if(w>best){best=w;bm=m}}
      if(bm&&(!stop||best>-1e8&&sc.length>1&&sc[0][0]===pick))pick=bm;if(stop)break;sc.sort((a,b)=>b[1]-a[1]);order=sc.map(x=>x[0]);if(best>28000)break}
    return pick}
  // a quick look, used to weigh up cards: positive is good for the side to move
  const peek=g=>{stop=false;nodes=0;end=now()+60;const v=chk(g)?ab(g,1,-MATE*2,MATE*2,0,false):qs(g,-MATE*2,MATE*2,6);return stop?score(g):v};
  // one move in the usual shorthand, like Nf3 or exd5
  const nameOf=(g,m)=>{const p=g.b[m&63]&7,z=m>>6&63,sq=s=>'abcdefgh'[s&7]+(8-(s>>3)),x=g.b[z]||m>>15===1;let t;if(m>>15===3)t=z>(m&63)?'O-O':'O-O-O';else if(p===1)t=(x?'abcdefgh'[m&7]+'x':'')+sq(z)+(m>>12&7?'='+' NBRQ'[(m>>12&7)-1]:'');else{const L=legal(g).filter(q=>q!==m&&(q>>6&63)===z&&(g.b[q&63]&7)===p),a=m&63;t=' NBRQK'[p-1]+(L.length?L.every(q=>(q&7)!==(a&7))?'abcdefgh'[a&7]:L.every(q=>(q&63)>>3!==a>>3)?8-(a>>3):sq(a):'')+(x?'x':'')+sq(z)}const u=make(g,m),c=chk(g),n=legal(g).length;undo(g,u);return t+(c?n?'+':'#':'')};
  return{fresh,copy,gen,make,undo,legal,safe,hit,chk,key,score,think,peek,nameOf,RAY,KN,KG,V,get nodes(){return nodes}}};
/* ---------- CHESS MULTIPLIERS: the cards ----------
   Before every turn you roll one die. Even pulls a super card, odd pulls a curse. 1-2 is x1, 3-4 is x2, 5-6 is x3, and every card gets stronger with the multiplier.
   Change names and wording here. t is the text at x1, x2 and x3. */
const CXC={
  hire:{k:'s',n:'Now Hiring',t:['Add a new pawn to your side.','Add 2 new pawns to your side.','Add 3 new pawns to your side.']},
  over:{k:'s',n:'Overtime',t:['Move again after your move. The extra move can’t take or check.','Get 2 extra moves this turn. They can’t take or check.','Get 3 extra moves this turn. They can’t take or check.']},
  door:{k:'s',n:'Doorman',t:['Guard one of your pieces. It can’t be taken for 3 turns.','Guard 2 of your pieces. They can’t be taken for 3 turns.','Guard 3 of your pieces. They can’t be taken for 3 turns.']},
  prom:{k:'s',n:'Promotion',t:['Move a piece up one step: pawn, knight, rook, queen.','Move a piece up 2 steps: pawn, knight, rook, queen.','Turn any pawn or piece into a queen.']},
  back:{k:'s',n:'Comeback',t:['Bring back a lost pawn, knight or bishop.','Bring back a lost piece, up to a rook.','Bring back the best piece you’ve lost.']},
  expr:{k:'s',n:'Express Train',t:['This turn your rooks, bishops and queen can pass over a piece.','This turn your rooks, bishops and queen can pass over 2 pieces.','This turn your rooks, bishops and queen can pass over 3 pieces.']},
  horse:{k:'s',n:'Horsepower',t:['This turn your rooks, bishops and queen can also jump like knights.','For 2 turns your rooks, bishops and queen can also jump like knights.','For 3 turns your rooks, bishops and queen can also jump like knights.']},
  red:{k:'s',n:'Red Light',t:['Stop an enemy piece. It can’t move for 2 turns.','Stop 2 enemy pieces. They can’t move for 2 turns.','Stop 3 enemy pieces. They can’t move for 2 turns.']},
  swap:{k:'s',n:'Switcheroo',t:['Swap two of your pieces.','Swap two of your pieces, twice.','Swap two of your pieces, 3 times.']},
  ball:{k:'s',n:'Wrecking Ball',t:['Knock out an enemy pawn.','Knock out an enemy pawn, knight or bishop.','Knock out any enemy piece but the queen or king.']},
  taxi:{k:'s',n:'Taxi!',t:['Send a piece to any open square on your half.','Send 2 pieces to open squares on your half.','Send 3 pieces to open squares on your half.']},
  green:{k:'s',n:'Green Light',t:['Step one of your pawns forward for free.','Take 2 free pawn steps.','Take 3 free pawn steps.']},
  load:{k:'s',n:'Lucky Dice',t:['Your next roll is a sure super.','Your next 2 rolls are sure supers.','Your next 3 rolls are sure supers.']},
  umb:{k:'s',n:'Umbrella',t:['The next curse slides right off you.','The next 2 curses slide right off you.','The next 3 curses slide right off you.']},
  head:{k:'s',n:'Headhunter',t:['An enemy pawn joins your side.','2 enemy pawns join your side.','An enemy knight or bishop joins your side.']},
  dog:{k:'s',n:'Guard Dog',t:['The next piece to check your king gets taken out.','The next 2 pieces to check your king get taken out.','The next 3 pieces to check your king get taken out.']},
  mail:{k:'s',n:'Return to Sender',t:['Your next curse hits the other side instead.','Your next 2 curses hit the other side instead.','Your next 3 curses hit the other side instead.']},
  copy:{k:'s',n:'Copy Machine',t:['Copy one of your pawns, knights or bishops.','Copy one of your pieces, up to a rook.','Copy any of your pieces, even the queen.']},
  crane:{k:'s',n:'Crane',t:['Lift an enemy piece and drop it back on their side.','Lift 2 enemy pieces and drop them back on their side.','Lift 3 enemy pieces and drop them back on their side.']},
  hyd:{k:'s',n:'Fire Hydrant',t:['Blast an enemy piece straight back as far as it can go.','Blast 2 enemy pieces straight back as far as they can go.','Blast 3 enemy pieces straight back as far as they can go.']},
  mix:{k:'s',n:'Mix-Up',t:['Swap one of your pieces with an enemy piece.','Swap your pieces with enemy pieces, twice.','Swap your pieces with enemy pieces, 3 times.']},
  car:{k:'s',n:'Getaway Car',t:['This turn your king can move like a queen.','For 2 turns your king can move like a queen.','For 3 turns your king can move like a queen.']},
  smart:{k:'s',n:'Street Smarts',t:['This turn your pawns can step and take in any direction.','For 2 turns your pawns can step and take in any direction.','For 3 turns your pawns can step and take in any direction.']},
  hot:{k:'s',n:'Hot Streak',t:['Your next super card is ×3.','Your next 2 super cards are ×3.','Your next 3 super cards are ×3.']},
  party:{k:'s',n:'Party Pooper',t:['The other side’s next super card fizzles.','The other side’s next 2 super cards fizzle.','The other side’s next 3 super cards fizzle.']},
  steal:{k:'s',n:'Pickpocket',t:['Steal a power the other side is saving.','Steal 2 powers the other side is saving.','Steal every power the other side is saving.']},
  sweep:{k:'s',n:'Street Sweeper',t:['Clear a curse off your side.','Clear 2 curses off your side.','Clear every curse off your side.']},
  grid:{k:'c',n:'Gridlock',t:['One of your pieces is stuck for 2 turns.','2 of your pieces are stuck for 2 turns.','3 of your pieces are stuck for 2 turns.']},
  lay:{k:'c',n:'Layoffs',t:['You lose a pawn.','You lose 2 pawns.','You lose 3 pawns.']},
  demo:{k:'c',n:'Demotion',t:['Your best piece drops a step: queen, rook, knight, pawn.','Your best piece drops 2 steps: queen, rook, knight, pawn.','Your best piece drops 3 steps: queen, rook, knight, pawn.']},
  rush:{k:'c',n:'Rush Hour',t:['For 2 turns your pieces go 3 squares at most. Knights are fine.','For 2 turns your pieces go 2 squares at most. Knights are fine.','For 2 turns your pieces go one square at most. Knights are fine.']},
  strike:{k:'c',n:'On Strike',t:['One kind of your pieces won’t work for 2 turns.','2 kinds of your pieces won’t work for 2 turns.','3 kinds of your pieces won’t work for 2 turns.']},
  trade:{k:'c',n:'Traded',t:['One of your pawns switches sides.','2 of your pawns switch sides.','One of your knights or bishops switches sides.']},
  road:{k:'c',n:'Roadwork',t:['A traffic cone blocks a square for 3 rounds.','2 traffic cones block squares for 3 rounds.','3 traffic cones block squares for 3 rounds.']},
  pig:{k:'c',n:'Pigeons!',t:['Pigeons scare 2 of your pieces into trading places.','Pigeons scare 2 pairs of your pieces into trading places.','Pigeons scare 3 pairs of your pieces into trading places.']},
  tow:{k:'c',n:'Tow Truck',t:['One of your pieces gets towed back home.','2 of your pieces get towed back home.','3 of your pieces get towed back home.']},
  bad:{k:'c',n:'Cursed Dice',t:['Your next roll is a sure curse.','Your next 2 rolls are sure curses.','Your next 3 rolls are sure curses.']},
  butter:{k:'c',n:'Butterfingers',t:['Only 3 of your pieces can move this turn.','Only 2 of your pieces can move this turn.','Only one of your pieces can move this turn.']},
  neigh:{k:'c',n:'New Neighbors',t:['The other side gets a new pawn.','The other side gets 2 new pawns.','The other side gets 3 new pawns.']},
  nice:{k:'c',n:'Hands Off',t:['You can’t take anything this turn.','You can’t take anything for 2 turns.','You can’t take anything for 3 turns.']},
  start:{k:'c',n:'Head Start',t:['The other side gets an extra move next turn. It can’t take or check.','The other side gets 2 extra moves next turn. They can’t take or check.','The other side gets 3 extra moves next turn. They can’t take or check.']},
  snow:{k:'c',n:'Snow Day',t:['Your pawns are snowed in this turn.','Your pawns are snowed in for 2 turns.','Your pawns are snowed in for 3 turns.']},
  cat:{k:'c',n:'Black Cat',t:['Your next super card fizzles.','Your next 2 super cards fizzle.','Your next 3 super cards fizzle.']},
  cold:{k:'c',n:'Cold Streak',t:['Your next curse is ×3.','Your next 2 curses are ×3.','Your next 3 curses are ×3.']},
  dark:{k:'c',n:'Blackout',t:['This turn you can’t tell enemy pieces apart.','For 2 turns you can’t tell enemy pieces apart.','For 3 turns you can’t tell enemy pieces apart.']},
  wind:{k:'c',n:'Windy City',t:['Wind blows one of your pieces a square sideways.','Wind blows 2 of your pieces a square sideways.','Wind blows 3 of your pieces a square sideways.']},
  evict:{k:'c',n:'Evicted',t:['Your king gets kicked out and walks a square.','Your king gets kicked out and walks 2 squares.','Your king gets kicked out and walks 3 squares.']},
  found:{k:'c',n:'Lost and Found',t:['The other side gets a lost pawn back.','The other side gets a lost piece back, up to a bishop.','The other side gets a lost piece back, up to a rook.']},
  oneway:{k:'c',n:'One-Way Street',t:['Nothing of yours can move backward this turn.','Nothing of yours can move backward for 2 turns.','Nothing of yours can move backward for 3 turns.']},
  run:{k:'c',n:'Runaways',t:['One of your pawns runs ahead without you.','2 of your pawns run ahead without you.','3 of your pawns run ahead without you.']},
  rob:{k:'c',n:'Robbed',t:['The other side steals a power you were saving.','The other side steals 2 powers you were saving.','The other side steals every power you were saving.']},
  stage:{k:'c',n:'Stage Fright',t:['Your queen freezes up this turn.','Your queen freezes up for 2 turns.','Your queen freezes up for 3 turns.']},
  mis:{k:'c',n:'Mistaken Identity',t:['One of your pieces trades places with an enemy piece.','2 of your pieces trade places with enemy pieces.','3 of your pieces trade places with enemy pieces.']},
  flood:{k:'c',n:'Flooded Basement',t:['Your back row is stuck this turn. Kings can swim.','Your back row is stuck for 2 turns. Kings can swim.','Your back row is stuck for 3 turns. Kings can swim.']},
  /* rescues: only pulled when you roll even in checkmate */
  just:{k:'s',n:'Not Today',t:['Take out whoever has your king in check.','Take out whoever has your king in check, plus any enemy next to your king.','Take out whoever has your king in check, plus any enemy within 2 squares of your king.'],only:1},
  coat:{k:'s',n:'Turncoat',t:['Whoever has your king in check joins your side.','Whoever has your king in check joins your side, and so does an enemy pawn.','Whoever has your king in check joins your side, and so do 2 enemy pawns.'],only:1},
  dbl:{k:'s',n:'Body Double',t:['Your king trades places with one of your pieces.','Your king trades places with one of your pieces.','Your king trades places with one of your pieces.'],only:1},
  snap:{k:'s',n:'Freeze Frame',t:['Every enemy piece stops for a turn, checks and all.','Every enemy piece stops for a turn, checks and all.','Every enemy piece stops for 2 turns, checks and all.'],only:1},
  quake:{k:'s',n:'Manhole',t:['Whoever has your king in check falls down a manhole, all the way home.','Whoever has your king in check falls down a manhole, all the way home.','Whoever has your king in check falls down a manhole, all the way home.'],only:1},
  cab:{k:'s',n:'King’s Cab',t:['Your king grabs a cab to any safe square.','Your king grabs a cab to any safe square.','Your king grabs a cab to any safe square.'],only:1}};
const PNAME=['','pawn','knight','bishop','rook','queen','king'],LADDER=[1,2,4,5];
/* X is the game: g the board, m what each side is under, co cones [square, half-turns left], lost what each side has lost, dk the two decks.
   Every card returns what happened as a list, so the screen can act it out: mv moved, sw swapped, new appeared, die gone, turn changed into, fz stopped, sh guarded, cone */
const chessCards=(E,R=n=>Math.random()*n|0)=>{
  const mods=()=>({horse:0,load:0,bad:0,umb:0,nice:0,rush:0,rl:0,strike:0,st:[],snow:0,extra:0,jump:0,only:null,next:0,dog:0,mail:0,car:0,smart:0,hot:0,dry:0,cold:0,dark:0,oneway:0,flood:0}),ty=(g,s)=>g.b[s]&7;
  const row=(s,c)=>c?s>>3:7-(s>>3),own=(g,c,f)=>{const L=[];for(let s=0;s<64;s++){const p=g.b[s];if(p&&p!==7&&p>>3===c&&(p&7)!==6&&(!f||f(p&7,s)))L.push(s)}return L},open=(g,f)=>{const L=[];for(let s=0;s<64;s++)if(!g.b[s]&&f(s))L.push(s);return L};
  const mix=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  const deal=()=>({g:E.fresh(),m:[mods(),mods()],co:[],lost:[[],[]],dk:{s:[],c:[],r:[]},n:0});
  // a game saved before the newer cards existed gets the parts it's missing
  const mend=X=>{X.m=X.m.map(m=>({...mods(),...m}));X.dk.r=X.dk.r||[];return X};
  // what can be stolen, and what counts as a curse
  const POWERS=['horse','load','umb','dog','mail','car','smart','hot'],HEXES=['rush','strike','snow','nice','bad','dry','cold','dark','oneway','flood'];
  // every piece of colour c that has square s covered right now
  const eyes=(g,s,c)=>{const L=[],b=g.b,o=c<<3,f=g.fz,r=s>>3,x=s&7,pr=c?r-1:r+1;if(pr>=0&&pr<8)for(const d of[-1,1])if(x+d>=0&&x+d<8&&b[pr*8+x+d]===o+1&&!f[pr*8+x+d])L.push(pr*8+x+d);for(const q of E.KN[s])if(b[q]===o+2&&!f[q])L.push(q);E.RAY[s].forEach((y,d)=>{for(const q of y)if(b[q]){if((b[q]===o+5||b[q]===o+(d<4?4:3))&&!f[q])L.push(q);break}});return L};
  const clone=X=>({g:E.copy(X.g),m:X.m.map(x=>({...x,st:x.st.slice(),only:x.only&&x.only.slice()})),co:X.co.map(x=>x.slice()),lost:X.lost.map(x=>x.slice())}),take=(X,Y)=>{X.g=Y.g;X.m=Y.m;X.co=Y.co;X.lost=Y.lost};
  const put=(g,s,p)=>{g.b[s]=p;g.fz[s]=g.sh[s]=0},shift=(g,a,z)=>{const p=g.b[a],f=g.fz[a],h=g.sh[a];put(g,a,0);g.b[z]=p;g.fz[z]=f;g.sh[z]=h;if((p&7)===6)g.k[p>>3]=z},trade=(g,a,z)=>{for(const k of['b','fz','sh']){const t=g[k][a];g[k][a]=g[k][z];g[k][z]=t}};
  // moving a rook or king by card can cost you castling
  const tidy=X=>{const b=X.g.b;let k=X.g.ca;if(b[60]!==6)k&=12;if(b[63]!==4)k&=14;if(b[56]!==4)k&=13;if(b[4]!==14)k&=3;if(b[7]!==12)k&=11;if(b[0]!==12)k&=7;X.g.ca=k};
  /* the moves you really have this turn, with every power and curse counted. If curses leave you nothing, they let go. quiet: an extra move, so no taking and no check */
  function moves(X,quiet){const g=X.g,c=g.t,m=X.m[c],b=g.b,L=E.gen(g),has=new Set(L.map(x=>x&4095)),add=(s,q)=>{const z=b[q],k=s|q<<6;if(z&&(z===7||z>>3===c||(z&7)===6||g.sh[q])||has.has(k))return;has.add(k);L.push(k)};
    if(m.smart)for(const s of own(g,c,t=>t===1))if(!g.fz[s])for(const q of E.KG[s])if(q>7&&q<56)add(s,q);
    if(m.car)for(const y of E.RAY[g.k[c]])for(const q of y){add(g.k[c],q);if(b[q])break}
    if(m.jump||m.horse)for(const s of own(g,c,t=>t>2)){if(g.fz[s])continue;const t=ty(g,s);if(m.horse)for(const q of E.KN[s])add(s,q);if(m.jump)for(let d=t===3?4:0;d<(t===4?4:8);d++){let n=0;for(const q of E.RAY[s][d]){if(n)add(s,q);if(b[q]&&++n>m.jump)break}}}
    const cap=x=>b[x>>6&63]||x>>15===1,A=E.safe(g,L),ok=x=>{const a=x&63,z=x>>6&63,t=b[a]&7;return!(m.oneway&&row(z,c)<row(a,c)||m.flood&&t!==6&&row(a,c)===0||m.only&&!m.only.includes(a)||m.strike&&m.st.includes(t)||m.snow&&t===1||m.nice&&cap(x)||m.rush&&t!==2&&t!==6&&Math.max(Math.abs((a>>3)-(z>>3)),Math.abs((a&7)-(z&7)))>m.rl)},B=A.filter(ok);return quiet?B.filter(x=>{if(cap(x))return false;const u=E.make(g,x),k=E.chk(g);E.undo(g,u);return!k}):B.length?B:A}
  const stuck=X=>!moves(X).length,mated=X=>E.chk(X.g)&&stuck(X),fine=X=>!mated(X);
  const climb=(t,n)=>{let i=LADDER.indexOf(t===3?2:t);return LADDER[Math.max(0,Math.min(3,i+n))]};
  // super cards: n how many times you choose, a the squares to choose from, b the second choice if there is one, go does it
  const SU={
    hire:{n:P=>P,say:['Pick a square for your new pawn'],a:(X,c)=>open(X.g,s=>row(s,c)===1||row(s,c)===2),go:(X,c,P,a)=>{put(X.g,a,c<<3|1);return[{k:'new',s:a,p:c<<3|1}]}},
    over:{go:(X,c,P)=>{X.m[c].extra+=P;return[]}},
    door:{n:P=>P,say:['Pick a piece to guard'],a:(X,c)=>own(X.g,c,(t,s)=>!X.g.sh[s]),go:(X,c,P,a)=>{X.g.sh[a]=3;return[{k:'sh',s:a}]}},
    prom:{n:()=>1,say:['Pick a piece to promote'],a:(X,c)=>own(X.g,c,t=>t<5),go:(X,c,P,a)=>{const p=c<<3|climb(ty(X.g,a),P);X.g.b[a]=p;return[{k:'turn',s:a,p}]}},
    back:{n:()=>1,best:(X,c,P)=>Math.max(0,...X.lost[c].filter(t=>t<=[3,4,5][P-1])),say:['Pick a square for your '],a:(X,c,P)=>{const t=SU.back.best(X,c,P);return t?open(X.g,s=>t===1?row(s,c)===1||row(s,c)===2:row(s,c)<2):[]},go:(X,c,P,a)=>{const t=SU.back.best(X,c,P);X.lost[c].splice(X.lost[c].indexOf(t),1);put(X.g,a,c<<3|t);return[{k:'new',s:a,p:c<<3|t,back:1}]}},
    expr:{go:(X,c,P)=>{X.m[c].jump=P;return[]}},horse:{go:(X,c,P)=>{X.m[c].horse=Math.max(X.m[c].horse,P);return[]}},
    red:{n:P=>P,say:['Pick an enemy piece to stop'],a:(X,c)=>own(X.g,c^1,(t,s)=>!X.g.fz[s]),go:(X,c,P,a)=>{X.g.fz[a]=2;return[{k:'fz',s:a}]}},
    swap:{n:P=>P,say:['Pick a piece to swap','Now pick who it swaps with'],a:(X,c)=>own(X.g,c),b:(X,c,P,a)=>own(X.g,c,(t,s)=>s!==a&&t!==ty(X.g,a)&&!(ty(X.g,a)===1&&(s<8||s>55))&&!(t===1&&(a<8||a>55))),go:(X,c,P,a,z)=>{trade(X.g,a,z);return[{k:'sw',a,z}]}},
    ball:{n:()=>1,say:['Pick what to knock out'],a:(X,c,P)=>own(X.g,c^1,(t,s)=>t<=[1,3,4][P-1]&&!X.g.sh[s]),go:(X,c,P,a)=>{X.lost[c^1].push(ty(X.g,a));put(X.g,a,0);return[{k:'die',s:a,how:'ball'}]}},
    taxi:{n:P=>P,say:['Pick who takes the taxi','Where to?'],a:(X,c)=>own(X.g,c),b:(X,c,P,a)=>open(X.g,s=>row(s,c)<4&&!(ty(X.g,a)===1&&row(s,c)<1)),go:(X,c,P,a,z)=>{shift(X.g,a,z);return[{k:'mv',a,z,how:'taxi'}]}},
    green:{n:P=>P,say:['Pick a pawn to step forward'],a:(X,c)=>own(X.g,c,(t,s)=>t===1&&row(s,c)<6&&!X.g.b[s+(c?8:-8)]),go:(X,c,P,a)=>{const z=a+(c?8:-8);shift(X.g,a,z);return[{k:'mv',a,z,how:'step'}]}},
    load:{go:(X,c,P)=>{X.m[c].load+=P;return[]}},umb:{go:(X,c,P)=>{X.m[c].umb+=P;return[]}},
    head:{n:P=>P===2?2:1,say:['Pick who joins your side'],a:(X,c,P)=>own(X.g,c^1,t=>P<3?t===1:t===2||t===3),go:(X,c,P,a)=>{const p=c<<3|ty(X.g,a);put(X.g,a,p);return[{k:'turn',s:a,p}]}},
    dog:{go:(X,c,P)=>{X.m[c].dog+=P;return[]}},mail:{go:(X,c,P)=>{X.m[c].mail+=P;return[]}},hot:{go:(X,c,P)=>{X.m[c].hot+=P;return[]}},party:{go:(X,c,P)=>{X.m[c^1].dry+=P;return[]}},
    car:{go:(X,c,P)=>{X.m[c].car=Math.max(X.m[c].car,P);return[]}},smart:{ok:(X,c)=>own(X.g,c,t=>t===1).length,go:(X,c,P)=>{X.m[c].smart=Math.max(X.m[c].smart,P);return[]}},
    copy:{n:()=>1,say:['Pick a piece to copy','Where does the copy go?'],a:(X,c,P)=>own(X.g,c,t=>t<=[3,4,5][P-1]),b:(X,c,P,a)=>E.KG[a].filter(s=>!X.g.b[s]&&!(ty(X.g,a)===1&&(s<8||s>55))),go:(X,c,P,a,z)=>{put(X.g,z,X.g.b[a]);return[{k:'new',s:z,p:X.g.b[a],from:a}]}},
    crane:{n:P=>P,say:['Pick an enemy piece to lift','Where do you drop it?'],a:(X,c)=>own(X.g,c^1),b:(X,c,P,a)=>open(X.g,s=>row(s,c^1)<3&&!(ty(X.g,a)===1&&row(s,c^1)<1)),go:(X,c,P,a,z)=>{shift(X.g,a,z);return[{k:'mv',a,z,how:'crane'}]}},
    hyd:{n:P=>P,say:['Pick an enemy piece to blast'],to:(X,c,a)=>{const d=c?8:-8,lo=ty(X.g,a)===1?1:0;let z=a;while(row(z+d,c^1)>=lo&&row(z,c^1)>lo&&!X.g.b[z+d])z+=d;return z},a:(X,c)=>own(X.g,c^1,(t,s)=>SU.hyd.to(X,c,s)!==s),go:(X,c,P,a)=>{const z=SU.hyd.to(X,c,a);shift(X.g,a,z);return[{k:'mv',a,z,how:'splash'}]}},
    mix:{n:P=>P,say:['Pick one of your pieces','Pick the enemy piece it swaps with'],a:(X,c)=>own(X.g,c),b:(X,c,P,a)=>own(X.g,c^1,(t,s)=>!(ty(X.g,a)===1&&(s<8||s>55))&&!(t===1&&(a<8||a>55))),go:(X,c,P,a,z)=>{trade(X.g,a,z);return[{k:'sw',a,z}]}},
    steal:{ok:(X,c)=>POWERS.some(k=>X.m[c^1][k]),go:(X,c,P)=>grab(X,c,P)},
    sweep:{ok:(X,c)=>HEXES.some(k=>X.m[c][k])||own(X.g,c,(t,s)=>X.g.fz[s]).length,go:(X,c,P)=>{const m=X.m[c],fr=own(X.g,c,(t,s)=>X.g.fz[s]),L=mix([...HEXES.filter(k=>m[k]),...(fr.length?['fz']:[])]).slice(0,P>2?99:P);for(const k of L)if(k==='fz')fr.forEach(s=>X.g.fz[s]=0);else m[k]=0;return[{k:'pow',L,from:c,to:-1}]}},
    // rescues. Each one keeps going until nobody has the king in check
    just:{go:(X,c,P)=>{const g=X.g,k=g.k[c],o=c^1,ev=[],out=s=>{X.lost[o].push(ty(g,s));put(g,s,0);ev.push({k:'die',s,how:'bolt'})};for(let L;(L=eyes(g,k,o)).length;)out(L[0]);if(P>1)for(const s of own(g,o))if(Math.max(Math.abs((s>>3)-(k>>3)),Math.abs((s&7)-(k&7)))<P)out(s);for(let L;(L=eyes(g,k,o)).length;)out(L[0]);return ev}},
    coat:{go:(X,c,P)=>{const g=X.g,k=g.k[c],o=c^1,ev=[],turn=s=>{const p=c<<3|ty(g,s);put(g,s,p);ev.push({k:'turn',s,p})};for(let L;(L=eyes(g,k,o)).length;)turn(L[0]);some(own(g,o,t=>t===1),P-1).forEach(turn);return ev}},
    dbl:{n:()=>1,say:['Pick who your king trades places with'],a:(X,c)=>own(X.g,c,(t,s)=>!(t===1&&(X.g.k[c]<8||X.g.k[c]>55))),go:(X,c,P,a)=>{const k=X.g.k[c];trade(X.g,a,k);X.g.k[c]=a;return[{k:'sw',a:k,z:a}]}},
    snap:{go:(X,c,P)=>{const L=own(X.g,c^1);L.forEach(s=>X.g.fz[s]=Math.max(X.g.fz[s],P>2?2:1));return[{k:'snap',L}]}},
    quake:{go:(X,c)=>{const g=X.g,k=g.k[c],o=c^1,ev=[];for(let L,n=0;(L=eyes(g,k,o)).length&&n<20;n++){const a=L[0],p=g.b[a],t=p&7;put(g,a,0);const z=some(open(g,s=>(t===1?row(s,o)===1:row(s,o)<2)&&s!==a),30).find(s=>{g.b[s]=p;const x=E.hit(g,k,o)&&eyes(g,k,o).includes(s);g.b[s]=0;return!x});if(z==null){X.lost[o].push(t);ev.push({k:'die',s:a,how:'hole'})}else{put(g,z,p);ev.push({k:'mv',a,z,how:'hole'})}}return ev}},
    cab:{n:()=>1,say:['Pick a safe square for your king'],a:(X,c)=>{const g=X.g,k=g.k[c],p=g.b[k];g.b[k]=0;const L=open(g,s=>s!==k&&!E.hit(g,s,c^1));g.b[k]=p;return L},go:(X,c,P,a)=>{const f=X.g.k[c];shift(X.g,f,a);return[{k:'mv',a:f,z:a,how:'taxi'}]}}};
  // curses pick their own victims. Nothing back means this card has nothing to do right now
  const some=(L,n)=>mix(L).slice(0,n);
  // powers change hands: c takes them
  const grab=(X,c,P)=>{const a=X.m[c],b=X.m[c^1],L=mix(POWERS.filter(k=>b[k])).slice(0,P>2?99:P);for(const k of L){a[k]+=b[k];b[k]=0}return[{k:'pow',L,from:c^1,to:c}]};
  const CU={
    grid:(X,c,P)=>{const mv=new Set(moves(X).map(x=>x&63)),L=own(X.g,c,(t,s)=>!X.g.fz[s]);const q=some(L.filter(s=>mv.has(s)),P);if(!q.length)return;q.forEach(s=>X.g.fz[s]=2);return q.map(s=>({k:'fz',s}))},
    lay:(X,c,P)=>{const q=some(own(X.g,c,t=>t===1),P);if(!q.length)return;q.forEach(s=>{put(X.g,s,0);X.lost[c].push(1)});return q.map(s=>({k:'die',s,how:'box'}))},
    demo:(X,c,P)=>{const L=own(X.g,c,t=>t>1),v=Math.max(0,...L.map(s=>E.V[ty(X.g,s)]));const q=some(L.filter(s=>E.V[ty(X.g,s)]>=v-20),1)[0];if(q==null)return;let t=climb(ty(X.g,q),-P);if(t===1&&(q<8||q>55))t=2;if(t===ty(X.g,q)||t===2&&ty(X.g,q)===3)return;X.g.b[q]=c<<3|t;return[{k:'turn',s:q,p:c<<3|t,down:1}]},
    rush:(X,c,P)=>{if(!own(X.g,c,t=>t>2).length)return;X.m[c].rush=2;X.m[c].rl=4-P;return[]},
    strike:(X,c,P)=>{const k=[2,3,4,5].filter(t=>own(X.g,c,x=>x===t).length);if(!k.length)return;X.m[c].strike=2;X.m[c].st=some(k,P);return[]},
    trade:(X,c,P)=>{const q=some(own(X.g,c,t=>P<3?t===1:t===2||t===3),P===2?2:1);if(!q.length)return;return q.map(s=>{const p=(c^1)<<3|ty(X.g,s);put(X.g,s,p);return{k:'turn',s,p,down:1}})},
    road:(X,c,P)=>{const L=new Set(moves(X).map(x=>x>>6&63)),q=some(open(X.g,s=>L.has(s)&&row(s,0)>1&&row(s,0)<6),P);if(!q.length)return;return q.map(s=>{X.g.b[s]=7;X.co.push([s,6]);return{k:'cone',s}})},
    pig:(X,c,P)=>{const ev=[],used=new Set;for(let i=0;i<P;i++){const L=mix(own(X.g,c,(t,s)=>!used.has(s)));let hit=null;for(const a of L){const z=L.find(z=>z!==a&&ty(X.g,z)!==ty(X.g,a)&&!(ty(X.g,a)===1&&(z<8||z>55))&&!(ty(X.g,z)===1&&(a<8||a>55)));if(z!=null){hit=[a,z];break}}if(!hit)break;trade(X.g,...hit);hit.forEach(s=>used.add(s));ev.push({k:'sw',a:hit[0],z:hit[1],how:'pig'})}return ev.length?ev:undefined},
    tow:(X,c,P)=>{const ev=[];for(let i=0;i<P;i++){const L=mix(own(X.g,c,(t,s)=>row(s,c)>1&&!ev.some(e=>e.z===s)));L.sort((a,b)=>(ty(X.g,b)>1)-(ty(X.g,a)>1));const a=L[0];if(a==null)break;const z=some(open(X.g,s=>ty(X.g,a)===1?row(s,c)===1:row(s,c)<2),1)[0];if(z==null)break;shift(X.g,a,z);ev.push({k:'mv',a,z,how:'tow'})}return ev.length?ev:undefined},
    bad:(X,c,P)=>{X.m[c].bad+=P;return[]},
    butter:(X,c,P)=>{const L=[...new Set(moves(X).map(x=>x&63))];if(L.length<=4-P)return;X.m[c].only=some(L,4-P);return[]},
    neigh:(X,c,P)=>{const q=some(open(X.g,s=>row(s,c^1)===1||row(s,c^1)===2),P);if(!q.length)return;const p=(c^1)<<3|1;return q.map(s=>{put(X.g,s,p);return{k:'new',s,p}})},
    nice:(X,c,P)=>{X.m[c].nice=Math.max(X.m[c].nice,P);return[]},start:(X,c,P)=>{X.m[c^1].next+=P;return[]},
    snow:(X,c,P)=>{if(!own(X.g,c,t=>t===1).length)return;X.m[c].snow=Math.max(X.m[c].snow,P);return[]},
    cat:(X,c,P)=>{X.m[c].dry+=P;return[]},cold:(X,c,P)=>{X.m[c].cold+=P;return[]},dark:(X,c,P)=>{X.m[c].dark=Math.max(X.m[c].dark,P);return[]},oneway:(X,c,P)=>{X.m[c].oneway=Math.max(X.m[c].oneway,P);return[]},
    wind:(X,c,P)=>{for(const d of mix([-1,1])){const ev=[];for(let i=0;i<P;i++){const a=some(own(X.g,c,(t,s)=>(s&7)+d>=0&&(s&7)+d<8&&!X.g.b[s+d]&&!ev.some(e=>e.z===s)),1)[0];if(a==null)break;shift(X.g,a,a+d);ev.push({k:'mv',a,z:a+d,how:'wind'})}if(ev.length)return ev}},
    evict:(X,c,P)=>{const g=X.g,ev=[],been=[g.k[c]];for(let i=0;i<P;i++){const k=g.k[c],p=g.b[k];g.b[k]=0;const z=mix(E.KG[k].filter(s=>!g.b[s]&&!been.includes(s)&&!E.hit(g,s,c^1))).sort((a,b)=>row(b,c)-row(a,c))[0];g.b[k]=p;if(z==null)break;shift(g,k,z);been.push(z);ev.push({k:'mv',a:k,z,how:'step'})}return ev.length?ev:undefined},
    found:(X,c,P)=>{const o=c^1,t=Math.max(0,...X.lost[o].filter(t=>t<=[1,3,4][P-1]));if(!t)return;const z=some(open(X.g,s=>t===1?row(s,o)===1||row(s,o)===2:row(s,o)<2),1)[0];if(z==null)return;X.lost[o].splice(X.lost[o].indexOf(t),1);put(X.g,z,o<<3|t);return[{k:'new',s:z,p:o<<3|t}]},
    run:(X,c,P)=>{const d=c?8:-8,q=some(own(X.g,c,(t,s)=>t===1&&row(s,c)<6&&!X.g.b[s+d]),P);if(!q.length)return;return q.map(a=>{shift(X.g,a,a+d);return{k:'mv',a,z:a+d,how:'step'}})},
    rob:(X,c,P)=>POWERS.some(k=>X.m[c][k])?grab(X,c^1,P):undefined,
    stage:(X,c,P)=>{const q=own(X.g,c,(t,s)=>t===5&&!X.g.fz[s]);if(!q.length)return;const s=some(q,1)[0];X.g.fz[s]=P;return[{k:'fz',s}]},
    mis:(X,c,P)=>{const ev=[],used=new Set;for(let i=0;i<P;i++){const z=mix(own(X.g,c^1,(t,s)=>!used.has(s)));let hit=null;for(const a of mix(own(X.g,c,(t,s)=>!used.has(s)))){const q=z.find(s=>!(ty(X.g,a)===1&&(s<8||s>55))&&!(ty(X.g,s)===1&&(a<8||a>55)));if(q!=null){hit=[a,q];break}}if(!hit)break;trade(X.g,...hit);hit.forEach(s=>used.add(s));ev.push({k:'sw',a:hit[0],z:hit[1]})}return ev.length?ev:undefined},
    flood:(X,c,P)=>{if(!own(X.g,c,(t,s)=>row(s,c)===0).length)return;X.m[c].flood=Math.max(X.m[c].flood,P);return[]}};
  // what this square choice would do. A power can never leave you in checkmate
  const tryIt=(X,id,c,P,pk)=>{const Y=clone(X),ev=SU[id].go(Y,c,P,...pk);tidy(Y);return{Y,ev}};
  const choices=(X,id,c,P,a)=>{const s=SU[id];if(a==null)return s.a(X,c,P).filter(q=>s.b?s.b(X,c,P,q).length:id==='dbl'?!E.chk(tryIt(X,id,c,P,[q]).Y.g):fine(tryIt(X,id,c,P,[q]).Y));return s.b(X,c,P,a).filter(q=>fine(tryIt(X,id,c,P,[a,q]).Y))};
  /* the roll. Lucky and cursed dice cancel out */
  const roll=X=>{const m=X.m[X.g.t];let want=0;if(m.load&&m.bad){m.load--;m.bad--}else if(m.load){m.load--;want=2}else if(m.bad){m.bad--;want=1}return want?want+R(3)*2:1+R(6)};
  /* pull the next card that can do something. A curse comes back already worked out (Y after, ev what happened) and never leaves you with no move */
  function draw(X,k,P,mail){const c=X.g.t,v=mail?c^1:c,all=Object.keys(CXC).filter(i=>CXC[i].k===k&&!CXC[i].only);
    // mail: the curse lands on the other side, worked out as if it were their turn
    const hex=id=>{const Y=clone(X),ep=Y.g.ep;if(mail){Y.g.t=v;Y.g.ep=-1}const ev=CU[id](Y,v,P);if(!ev)return null;tidy(Y);const bad=stuck(Y);if(mail){Y.g.t=c;Y.g.ep=ep}return{id,Y,ev,bad:bad||mail&&stuck(Y)}};
    for(let go=0;go<2;go++){const D=X.dk[k];for(let i=0;i<D.length;i++){const id=D[i];if(!CXC[id])continue;if(k==='s'){const S=SU[id];if(S.n?!choices(X,id,c,P).length:S.ok&&!S.ok(X,c))continue;D.splice(i,1);return{id}}for(let q=0;q<5;q++){const r=hex(id);if(!r)break;if(r.bad)continue;D.splice(i,1);return r}}X.dk[k]=mix(all.slice())}
    if(k==='s')return{id:'load'};const Y=clone(X);CU.bad(Y,v,P);return{id:'bad',Y,ev:[]}}
  // an even roll in checkmate: a rescue that truly gets the king out
  const RES=['just','coat','dbl','snap','quake','cab'],saves=(X,id,P)=>{const c=X.g.t,S=SU[id];if(S.n)return choices(X,id,c,P).some(a=>!E.chk(tryIt(X,id,c,P,[a]).Y.g));const Y=clone(X);S.go(Y,c,P);return!E.chk(Y.g)};
  function rescue(X,P){for(let go=0;go<2;go++){const D=X.dk.r;for(let i=0;i<D.length;i++)if(saves(X,D[i],P))return{id:D.splice(i,1)[0]};X.dk.r=mix(RES.slice())}return{id:'just'}}
  // guard dogs go for whoever has the king in check. Nothing back if there's no dog or no check
  function bite(X,c){const g=X.g,m=X.m[c],o=c^1,ev=[];for(let L;m.dog&&(L=eyes(g,g.k[c],o)).length;){const s=L[0];X.lost[o].push(ty(g,s));put(g,s,0);m.dog--;ev.push({k:'die',s,how:'dog'})}return ev}
  // the computer weighs up its choices
  const rate=(Y,c)=>{const g=Y.g,ep=g.ep;g.t=c;const a=E.peek(g);g.ep=-1;g.t=c^1;const b=-E.peek(g);g.t=c;g.ep=ep;return a*.5+b*.5};
  function botPick(X,id,P,lv=3){const c=X.g.t,s=SU[id],must=id==='cab'||id==='dbl',cur=!must?rate(clone(X),c):-1e9;let L=[];for(const a of s.a(X,c,P)){if(s.b)for(const z of s.b(X,c,P,a))L.push([a,z]);else L.push([a])}
    L=mix(L).map(pk=>{const{Y}=tryIt(X,id,c,P,pk);return{pk,Y,v:E.score(Y.g)}}).filter(x=>id==='dbl'?!E.chk(x.Y.g):fine(x.Y)).sort((a,b)=>b.v-a.v);if(!L.length)return null;const T=L.slice(0,14).concat(id==='door'||id==='red'?L.slice(14,30):[]);T.forEach(x=>x.v=rate(x.Y,c)+(lv<2?R(160):lv<3?R(40):0));T.sort((a,b)=>b.v-a.v);return T[0].v<cur-30&&lv>1&&!must?null:T[0].pk}
  // after a move: whoever was taken goes on the list
  const play=(X,m)=>{const c=X.g.t,u=E.make(X.g,m);if(u[1])X.lost[c^1].push(u[1]&7);return u};
  const again=(X,c)=>{X.g.t=c;X.g.ep=-1};
  /* the turn is over: everything that lasts a number of turns counts down. Returns cones that just left */
  function endTurn(X,c){const g=X.g,m=X.m[c],gone=[];for(const k of['horse','nice','rush','strike','snow','car','smart','dark','oneway','flood'])if(m[k])m[k]--;m.jump=m.extra=0;m.only=null;for(let s=0;s<64;s++){const p=g.b[s];if(!p||p===7)continue;if(p>>3===c){if(g.fz[s])g.fz[s]--}else if(g.sh[s])g.sh[s]--}X.co=X.co.filter(k=>{if(--k[1]>0)return true;g.b[k[0]]=0;/* it stays a moment longer if leaving would expose the player who just moved */if(E.chk(g,c)){g.b[k[0]]=7;return true}gone.push(k[0]);return false});if(g.t===c){g.t=c^1;g.ep=-1}X.n++;return gone}
  return{SU,CU,deal,mend,clone,take,moves,stuck,mated,choices,tryIt,roll,draw,rescue,bite,botPick,play,again,endTurn,row,own,tidy}};
