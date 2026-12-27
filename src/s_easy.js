
/* ==================================================================================
   CITY LIFE: THE QUICK ROW
   One tap does it, and it tells you in a line. It learns what you like to do, notices what you need, and can repeat a whole year.
   ================================================================================== */
const LF_EZ=/^(fun:|study$|slack$|diet$|doc:(check|mind)$|so:[^|]+\|(time|talk|gift)|go:\d|off$|coast$|hard$|card:(a_treat|nap|outside)$|soc:post$|lesson:|fight$|jail:|biz:(self|ad)$|nurse$)/;
/* remember what you did, so it can be offered again */
LF.note=(S,act,t,ic)=>{if(!LF_EZ.test(act))return;S.now=S.now||[];S.fav=S.fav||{};if(!S.now.includes(act)&&S.now.length<16)S.now.push(act);const f=S.fav[act]=S.fav[act]||{t:String(t||'').slice(0,30),ic:ic||'star',n:0};f.n++;f.y=S.age;if(t)f.t=String(t).slice(0,30)};
{const y0=LF.year;LF.year=(S,past)=>{if(S.now&&S.now.length)S.prev=S.now;S.now=[];delete S.todo;return y0(S,past)}}
LF.canRep=S=>(S.prev||[]).filter(a=>!(S.now||[]).includes(a)&&LF_FAV_OK(S,a));
const LF_FAV_OK=(S,a)=>{if(!!S.jail!==a.startsWith('jail:'))return false;const[k,...z]=a.split(':'),x=z.join(':');if(k==='so'){const p=LF.by(S,x.split('|')[0]);return!!p&&!p.d&&LF.acts(S,p).some(r=>r.act===a)}if(k==='fun')return!!LF_FUN[x]&&LF_FT(S)(x)&&(S.age<14||S.cash>=(LF_FUN[x][6]||0));if(k==='study'||k==='slack'||k==='nurse')return!!S.sch;if(k==='go')return!!S.job&&!!LF_GO[S.job.id]&&!!LF_GO[S.job.id][+x];if(['hard','coast','off'].includes(k))return!!S.job&&!!LF_JOBS[S.job.id];if(k==='biz')return!!S.job&&S.job.id==='own';if(k==='soc')return!!S.soc;return true};
/* what to offer right now: [{t, ic or who, act | rep | ui, hot}] */
LF.quick=S=>{if(S.gone)return[];const L=[],has=new Set(S.now||[]),add=o=>{if(o.act&&(has.has(o.act)||L.some(x=>x.act===o.act)))return;L.push(o)};
 if(!S.jail)for(const i of S.ill.slice(0,2))add({t:'Treat '+LF_ILL[i.id][0].replace(/^(A|An|The) /,'').replace(/^./,c=>c.toLowerCase()),ic:'pill',act:'treat:'+i.id,hot:1});
 const R=LF.canRep(S);if(R.length>1&&!S.did.rep)add({t:'Same as last year',ic:'again',rep:1,n:R.length,hot:1});
 /* the lowest bar, and the best free thing for it */
 const need=Object.entries(S.st).filter(([,v])=>v<42).sort((a,b)=>a[1]-b[1]).slice(0,2);for(const[k]of need){const M=LF.menu(S,'stat:'+k),r=M&&M.rows.filter(r=>r&&r.act&&r.up&&!r.lock&&!r.dim&&LF_EZ.test(r.act)).sort((a,b)=>b.up-a.up)[0];if(r)add({t:r.t,ic:r.ic||'heart',who:r.who,act:r.act,up:r.up,k})}
 for(const[a,f]of Object.entries(S.fav||{}).filter(([a,f])=>LF_FAV_OK(S,a)&&S.age-f.y<9).sort((x,y)=>y[1].n-x[1].n).slice(0,6)){const p=a.startsWith('so:')&&LF.by(S,a.slice(3).split('|')[0]);add({t:f.t,ic:f.ic,who:p?p.id:undefined,act:a})}
 if(!S.jail&&S.age>4){if(S.sch)add({t:'Study',ic:'book',act:'study'});if(S.job&&LF_JOBS[S.job.id])add({t:'Work harder',ic:'arm',act:'hard'});const p=S.ppl.filter(p=>!p.d&&!LF_TEMP.includes(p.r)&&!['enemy','ex','pet'].includes(p.r)).sort((a,b)=>(b.r==='love')-(a.r==='love')||b.b-a.b)[0];if(p&&LF_FAV_OK(S,`so:${p.id}|time`))add({t:'See '+(LF_MUM[p.r]||p.n),who:p.id,act:`so:${p.id}|time`});for(const f of['walk','run','read','gym'])if(L.length<6&&LF_FUN[f]&&LF_FAV_OK(S,'fun:'+f))add({t:LF_FUN[f][1],ic:LF_FUN[f][3],act:'fun:'+f})}
 else if(S.jail){add({t:'Do push-ups',ic:'arm',act:'jail:gym'});add({t:'Read',ic:'book',act:'jail:read'})}else if(S.age>0){add({t:'Nap',ic:'sleep',act:'card:nap'});add({t:'Play outside',ic:'park',act:'card:outside'})}
 const out=L.slice(0,8);out.push({t:'Do anything',ic:'pen',ui:'type'});return out};
/* take every plain “this is what happened” off the pile, and add them up */
LF.drain=S=>{const out=[];while(S.q.length&&S.q[0].id==='_r'){const V=LF.view(S);LF.pick(S,0);if(V)out.push({t:V.ti,r:V.x,d:V.d||{},ic:V.ic,who:V.who,w:V.w})}return out};
