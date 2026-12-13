/* ---------- 確認クイズ（独立ページ #quiz / #quiz-stats） ---------- */
{
const QK='gk-quiz-v1',CH=['A','B','C','D','E','F','G','H','J','K'];
const nz=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s・･\-‐－―「」『』“”"'、。,.]/g,'');
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const Q={all:[],by:{},st:{v:1,ses:[]},db:null,synced:false,wq:Promise.resolve(),run:null,opt:{ch:new Set(CH),t:'all',f:'all',m:'smart',n:20}};
const qp=$('#qp');
/* 保存：この端末（localStorage）と、サインイン中ならアカウント（db） */
try{const j=JSON.parse(localStorage.getItem(QK)||'null');if(j&&j.v===1&&Array.isArray(j.ses))Q.st=j}catch(e){}
const saveLocal=()=>{try{localStorage.setItem(QK,JSON.stringify(Q.st))}catch(e){}};
const merge=(a,b)=>{const m=new Map();for(const s of [...a,...b])if(s&&s.id)m.set(s.id,s);return [...m.values()].sort((x,y)=>x.ts-y.ts).slice(-400)};
const push=()=>{if(!Q.db||!Q.synced)return;Q.wq=Q.wq.then(()=>Q.db.set({v:1,ses:Q.st.ses})).catch(()=>{})};
(async()=>{try{if(!window.claude||!claude.use)return;const db=await claude.use('db'),u=await claude.use('user');if(!db||!u)return;const id=await u.id();if(!id)return;
Q.db=db.collection('data/users/'+id).doc('quiz');const snap=await Promise.race([Q.db.get(),new Promise((_,r)=>setTimeout(()=>r(0),10000))]);
if(snap.metadata&&snap.metadata.fromCache)return;if(snap.exists){const d=snap.data();Q.st.ses=merge(Q.st.ses,d.ses||[]);saveLocal()}
Q.synced=true;push();$('#qpsync').textContent='成績はアカウントに保存され、ほかの端末でも見られます。';if(!qp.hidden)render()}catch(e){}})();
/* 問題の読み込み */
// 問題ファイルの取得。通信の途切れや、公開の直後に古い（空の）ファイルがキャッシュに残る場合に備え、キャッシュを使わずに2回まで取り直す
const getQ=n=>fetch('quiz.json',n?{cache:'reload'}:{}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>{if(!Array.isArray(a)||!a.length)throw 0;return a});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const load=getQ(0).catch(()=>wait(800).then(()=>getQ(1))).catch(()=>wait(2500).then(()=>getQ(1))).then(a=>{Q.all=a;for(const q of a)Q.by[q.id]=q;$('#qpn').textContent=a.length}).catch(()=>{$('#qpmsg').textContent='問題ファイルを読み込めませんでした。ページを再読込してください。'});
/* 成績の集計：問題ごとの [正解数, 不正解数, 最後の結果] */
function stats(){const m={};for(const s of Q.st.ses)for(const p of (s.r||'').split(';')){if(!p)continue;const [id,v]=p.split(':');const x=m[id]||(m[id]=[0,0,0]);if(v==='1')x[0]++;else x[1]++;x[2]=+v}return m}
const chOf=q=>SM[q.s]?SM[q.s].l:'A';
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const okTF=q=>{const o=Q.opt;return (o.t==='all'||q.t===o.t)&&(o.f==='all'||(o.f==='A'?q.f==='A':q.f!=='C'))};
function pool(){const o=Q.opt;return Q.all.filter(q=>o.ch.has(chOf(q))&&(o.t==='all'||q.t===o.t)&&(o.f==='all'||(o.f==='A'?q.f==='A':q.f!=='C')))}
function deck(){const o=Q.opt,st=stats();let p=pool();
if(o.m==='wrong')p=p.filter(q=>st[q.id]&&st[q.id][2]===0);
if(o.m==='smart'){p=shuffle(p).sort((a,b)=>score(st[a.id])-score(st[b.id]))}else shuffle(p);
p=spread(p);return o.n?p.slice(0,o.n):p}
/* 同じ用語（u）の問題を1回の出題に重ねない：各用語の1問目を優先度の順に並べ、2問目以降はその後ろに回す。
   直前に同じ用語の問題を見ると、その記憶で正答率が上がり、成績が実力を表さなくなるため */
function spread(p){const c=new Map(),R=[];for(const q of p){const k=q.u||q.id,i=c.get(k)||0;c.set(k,i+1);(R[i]||(R[i]=[])).push(q)}return R.flat()}
/* 進み具合：問題ごとの最後の結果で 習得（正解）／要復習（不正解）／未回答 に分ける */
function prog(qs,st){let ok=0,ng=0;for(const q of qs){const x=st[q.id];if(!x)continue;if(x[2]===1)ok++;else ng++}return{ok,ng,un:qs.length-ok-ng,n:qs.length}}
const PS=[['ok','習得','最後に解いたとき正解'],['ng','要復習','最後に解いたとき不正解'],['un','未回答','まだ解いていない']];
const pct=(a,n)=>n?Math.round(a/n*100):0;
function seg(p,tall){const parts=PS.filter(([k])=>p[k]>0);return`<span class="qseg${tall?' tall':''}" role="img" aria-label="${PS.map(([k,t])=>`${t} ${p[k]}問`).join('、')}（全${p.n}問）">${parts.map(([k,t,d])=>{const w=p[k]/p.n*100;return`<i class="${k}" style="flex-grow:${p[k]}" title="${t}：${p[k]}問（${pct(p[k],p.n)}%）${d}">${tall&&w>=9?`${pct(p[k],p.n)}%`:''}</i>`}).join('')}</span>`}
function legend(p){return`<ul class="qleg">${PS.map(([k,t,d])=>`<li><i class="${k}"></i>${t}<b class="num">${p[k]}</b>問<small>${d}</small></li>`).join('')}</ul>`}
function progBlock(qs,st,lead){const p=prog(qs,st);return`<div class="qprog"><p class="qph"><span>${lead}</span><b class="num">${p.ok}</b><span> / ${p.n}問 習得（${pct(p.ok,p.n)}%）</span></p>${seg(p,true)}${legend(p)}</div>`}
const score=x=>!x?0:x[2]===0?1:2+x[0]/(x[0]+x[1]);
/* 画面 */
function tab(t){for(const b of $$('#qp .qtabs button'))b.setAttribute('aria-pressed',String(b.dataset.tab===t));$('#qpplay').hidden=t!=='play';$('#qpstats').hidden=t!=='stats';if(t==='stats')renderStats();else renderSetup()}
function show(t){qp.hidden=false;H.classList.add('qpon');$('#bquiz').setAttribute('aria-pressed','true');tab(t);load.then(()=>t==='stats'?renderStats():renderSetup());$('#qph').focus()}
function hide(){if(qp.hidden)return;qp.hidden=true;H.classList.remove('qpon');$('#bquiz').setAttribute('aria-pressed','false');keep(Q.run,true);if(Q.run&&Q.run.fin)Q.run=null}
window.qpHide=hide;
function route(){const h=location.hash.slice(1);if(h==='quiz')show('play');else if(h==='quiz-stats')show('stats');else hide()}
addEventListener('hashchange',route);
function renderSetup(){if(Q.run&&!Q.run.fin){$('#qpset').hidden=true;$('#qprun').hidden=false;return}$('#qprun').hidden=true;$('#qpend').hidden=true;$('#qpset').hidden=false;const o=Q.opt,st=stats();
$('#qpch').innerHTML=CH.map(L=>{const qs=Q.all.filter(q=>chOf(q)===L&&okTF(q)),p=prog(qs,st);return `<button type="button" class="chip qch" data-ch="${L}" aria-pressed="${o.ch.has(L)}" style="--c:${LINES[L].c}"><span class="qcn">${CN[L]}</span><span class="qct">${esc(LINES[L].n)}</span><small><b class="num">${p.ok}</b> / ${p.n}問 習得</small>${seg(p)}</button>`}).join('');
$('#qpnow').innerHTML=progBlock(pool(),st,o.ch.size===CH.length?'選んだ範囲（全章）':'選んだ範囲');
for(const b of $$('#qpset [data-o]'))b.setAttribute('aria-pressed',String(String(o[b.dataset.o])===b.dataset.v));
const d=deck(),w=pool().filter(q=>st[q.id]&&st[q.id][2]===0).length;
$('#qpwrong').textContent=w?`（${w}）`:'';
$('#qpstart').textContent=d.length?`始める（${d.length}問）`:'この条件の問題はない';$('#qpstart').disabled=!d.length}
qp.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.tab){history.replaceState(null,'',b.dataset.tab==='stats'?'#quiz-stats':'#quiz');keep(Q.run,true);Q.run=null;tab(b.dataset.tab);return}
if(b.dataset.ch){const o=Q.opt.ch;if(o.has(b.dataset.ch)&&o.size>1)o.delete(b.dataset.ch);else o.add(b.dataset.ch);renderSetup();return}
if(b.id==='qpall'){Q.opt.ch=new Set(Q.opt.ch.size===CH.length?['A']:CH);renderSetup();return}
if(b.dataset.o){const k=b.dataset.o;Q.opt[k]=k==='n'?+b.dataset.v:b.dataset.v;renderSetup();return}
if(b.id==='qpstart'){start(deck());return}
if(b.dataset.c!=null){answer(+b.dataset.c);return}
if(b.dataset.m!=null){if(!Q.run||Q.run.done)return;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));$('#qpnh').textContent='';return}
if(b.dataset.mv){xMove(+b.dataset.j,+b.dataset.mv);return}
if(b.id==='qpsub'){xDone(false);return}
if(b.id==='qpxdk'){xDone(true);return}
if(b.id==='qpnext'){next();return}
if(b.id==='qpshow'){fillDone(false,true);return}
if(b.id==='qpquit'){finish();return}
if(b.id==='qpagain'){Q.run=null;tab('play');return}
if(b.id==='qpretry'){const ids=Q.run?Q.run.res.filter(r=>!r[1]).map(r=>r[0]):[];start(shuffle(ids.map(i=>Q.by[i]).filter(Boolean)));return}
if(b.id==='qpback'){hide();history.replaceState(null,'',location.pathname+location.search);$('#bquiz').focus();return}
if(b.id==='qpreset'){$('#qpconf').hidden=false;return}
if(b.id==='qpno'){$('#qpconf').hidden=true;return}
if(b.id==='qpyes'){Q.st.ses=[];saveLocal();push();$('#qpconf').hidden=true;renderStats();return}
});
function start(d){if(!d.length)return;keep(Q.run,true);Q.run={d,i:0,res:[],t0:Date.now(),lbl:label(),sid:Date.now().toString(36)+Math.random().toString(36).slice(2,6)};$('#qpset').hidden=true;$('#qpend').hidden=true;$('#qprun').hidden=false;ask()}
function label(){const o=Q.opt;const c=o.ch.size===CH.length?'全章':[...o.ch].map(L=>CN[L]).join('・');return c+(o.t==='mc'?'・4択':o.t==='num'?'・計算':TL[o.t]?'・'+TL[o.t]:o.t==='fill'?'・記入':'')+(o.f==='A'?'・頻出度A':o.f==='AB'?'・頻出度A/B':'')+(o.m==='wrong'?'・間違えた問題':'')}
function ask(){const r=Q.run,q=r.d[r.i],s=SM[q.s];r.done=false;r.g=q.t==='num'&&typeof QGEN!=='undefined'?QGEN.make(q.gen):null;
$('#qpbar').style.width=(r.i/r.d.length*100)+'%';$('#qpprog').textContent=`${r.i+1} / ${r.d.length}`;
$('#qpsec').innerHTML=`<span class="dot" style="--c:${LINES[s.l].c}"></span>${SECN[s.id]} ${esc(s.t)}${q.f?`<span class="qf f${q.f}" title="頻出度">頻出度 ${q.f}</span>`:''}`;
$('#qpq').innerHTML=TL[q.t]?`<span class="qnt">${TL[q.t]}</span>${md(q.q)}`:r.g?`<span class="qnt">計算</span>${md(r.g.q)}${r.g.fig?`<div class="qtw">${r.g.fig}</div>`:''}`:md(q.q).replace('{}','<span class="blank" aria-label="空欄">（　　　）</span>');
$('#qpfb').innerHTML='';$('#qpnext').hidden=true;
if(q.t==='mc'){r.ord=shuffle([0,1,2,3].slice(0,q.c.length));$('#qpa').innerHTML=`<ol class="qopts">${r.ord.map((k,j)=>`<li><button type="button" class="qopt" data-c="${k}"><span class="k">${'ABCD'[j]}</span><span>${md(q.c[k])}</span></button></li>`).join('')}</ol><button type="button" class="btn qdk" data-c="-1">わからない</button>`}
else if(TL[q.t])askX(q,r);
else if(r.g){$('#qpa').innerHTML=`<form id="qpform" class="qfill qnum"><input id="qpin" type="text" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" writingsuggestions="false" aria-label="答え（数値）" placeholder="数値を入力">${r.g.u?`<span class="u">${esc(r.g.u)}</span>`:''}<button class="btn" type="submit">提出</button><button class="btn qdk" type="button" id="qpshow">わからない</button></form><p class="qnh" id="qpnh" aria-live="polite"></p>`;
$('#qpform').addEventListener('submit',e=>{e.preventDefault();if(r.done)return next();const x=numIn($('#qpin').value);if(x==null){$('#qpnh').textContent='数値で答えてください（例：0.25、−3、12）。';$('#qpin').focus();return}
 /* 示す正解（指定の桁に四捨五入した値）との差が最後の桁の1単位までなら正解とする（途中で丸めた答えを認めるため）。整数で答える問題は一致だけを正解とする */
 const g=r.g,tol=g.dp?10**-g.dp*(1+1e-9):1e-9;fillDone(Math.abs(x-Number(QGEN.fx(g.n,g.dp)))<=tol)});setTimeout(()=>$('#qpin').focus(),0)}
else{$('#qpa').innerHTML=`<form id="qpform" class="qfill"><input id="qpin" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" writingsuggestions="false" aria-label="答え" placeholder="答えを入力"><button class="btn" type="submit">提出</button><button class="btn qdk" type="button" id="qpshow">わからない</button></form>`;
$('#qpform').addEventListener('submit',e=>{e.preventDefault();if(r.done)return next();const v=nz($('#qpin').value);if(!v){$('#qpin').focus();return}fillDone(q.a.some(a=>nz(a)===v))});setTimeout(()=>$('#qpin').focus(),0)}
math($('#qprun'))}
function answer(k){const r=Q.run;if(!r||r.done)return;r.pick=k;const q=r.d[r.i];const ok=k===0;
for(const b of $$('#qpa .qopt')){const c=+b.dataset.c;b.disabled=true;const t=c===0?('正解'):c===k?'あなたの解答':'';if(c===0)b.classList.add('ok');else if(c===k)b.classList.add('ng');if(c===k)b.classList.add('pk');if(t)b.insertAdjacentHTML('beforeend',`<span class="tag">${t}</span>`)}
const D=$('#qpa .qdk');if(D)D.disabled=true;done(ok,`正解は「<b>${md(q.c[0])}</b>」です。`,k<0)}
function fillDone(ok,shown){const r=Q.run;if(!r||r.done)return;const q=r.d[r.i];const I=$('#qpin');I.disabled=true;I.classList.add(ok&&!shown?'ok':'ng');$('#qpform').classList.add('dn');const alt=!r.g&&q.a.length>1?`（別解：${q.a.slice(1).map(esc).join('、')}）`:'';
$('#qpshow').disabled=true;done(ok&&!shown,r.g?`正解は <b>${QGEN.fx(r.g.n,r.g.dp)}${esc(r.g.u)}</b> です。${r.g.dp?`最後の桁が1違う答えも正解としました。`:''}`:`正解は「<b>${esc(q.a[0])}</b>」${alt}です。`,!!shown)}
/* 複数選択（multi）・並べ替え（order）・組み合わせ（match） */
const TL={multi:'複数選択',order:'並べ替え',match:'組み合わせ'},AB='ABCDEFGH';
function askX(q,r){let h='';
if(q.t==='multi'){r.ord=shuffle(q.c.map((_,i)=>i));h=`<p class="qxh">当てはまるものを<b>すべて</b>選ぶ。</p><ol class="qopts qmul">${r.ord.map((k,j)=>`<li><button type="button" class="qopt" data-m="${k}" aria-pressed="false"><span class="k">${AB[j]}</span><span>${md(q.c[k])}</span></button></li>`).join('')}</ol>`}
else if(q.t==='order'){const n=q.o.length;do r.cur=shuffle([...Array(n).keys()]);while(r.cur.every((k,i)=>k===i));h=`<p class="qxh">↑・↓のボタンで、正しい順に並べ替えてください。</p><ol class="qord" id="qpord"></ol>`}
else{r.rt=shuffle([...q.m.map((p,i)=>[String(i),p[1]]),...(q.x||[]).map((t,j)=>['x'+j,t])]);h=`<p class="qxh">左の各項目に当てはまるものを、右から1つずつ選んでください。${q.x&&q.x.length?'右の選択肢には、どの項目にも当てはまらないものも含まれます。':''}</p><table class="qmat"><tbody>${q.m.map((p,i)=>`<tr><th>${md(p[0])}</th><td><select data-i="${i}" aria-label="${esc(p[0])}に当てはまるもの"><option value="">選ぶ</option>${r.rt.map(([k,t])=>`<option value="${k}">${esc(t)}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>`}
$('#qpa').innerHTML=h+`<p class="qnh" id="qpnh" aria-live="polite"></p><div class="qxa"><button type="button" class="btn" id="qpsub">提出</button><button type="button" class="btn qdk" id="qpxdk">わからない</button></div>`;
if(q.t==='order')ordDraw(q,r)}
function ordDraw(q,r,focus){const n=r.cur.length;$('#qpord').innerHTML=r.cur.map((k,j)=>`<li><span class="n">${j+1}</span><span class="t">${md(q.o[k])}</span><button type="button" class="qmv" data-mv="-1" data-j="${j}" aria-label="「${esc(q.o[k])}」を上へ"${j?'':' disabled'}>↑</button><button type="button" class="qmv" data-mv="1" data-j="${j}" aria-label="「${esc(q.o[k])}」を下へ"${j<n-1?'':' disabled'}>↓</button></li>`).join('');math($('#qpord'));
 if(focus!=null){const b=$(`#qpord [data-j="${focus[0]}"][data-mv="${focus[1]}"]`)||$(`#qpord [data-j="${focus[0]}"]:not(:disabled)`);if(b)b.focus()}}
function xMove(j,d){const r=Q.run;if(!r||r.done)return;const i=j+d;if(i<0||i>=r.cur.length)return;[r.cur[j],r.cur[i]]=[r.cur[i],r.cur[j]];ordDraw(r.d[r.i],r,[i,d])}
function xDone(dk){const r=Q.run;if(!r||r.done)return;const q=r.d[r.i];let ok=false,head='';
if(q.t==='multi'){const sel=new Set($$('#qpa .qopt[aria-pressed="true"]').map(b=>+b.dataset.m)),A=new Set(q.ans);
 if(!dk&&!sel.size){$('#qpnh').textContent='1つ以上選んでから提出してください。';return}
 ok=sel.size===A.size&&[...A].every(k=>sel.has(k));r.pick=sel;
 for(const b of $$('#qpa .qopt')){const k=+b.dataset.m;b.disabled=true;if(A.has(k))b.classList.add('ok');else if(sel.has(k))b.classList.add('ng');if(sel.has(k)){b.classList.add('pk');b.insertAdjacentHTML('beforeend','<span class="tag">選んだ</span>')}}
 head=`正解は ${r.ord.filter(k=>A.has(k)).map(k=>`<b>${AB[r.ord.indexOf(k)]}</b>`).join('・')} の${A.size}つです。`}
else if(q.t==='order'){ok=r.cur.every((k,i)=>k===i);$$('#qpord li').forEach((li,j)=>{li.classList.add(r.cur[j]===j?'ok':'ng');li.querySelectorAll('button').forEach(b=>b.disabled=true)});
 head=`正しい順は次のとおりです。</p><ol class="qans">${q.o.map(x=>`<li>${md(x)}</li>`).join('')}</ol><p class="sr">`}
else{const v=$$('#qpa .qmat select').map(s=>s.value);if(!dk&&v.some(x=>x==='')){$('#qpnh').textContent='すべての項目を選んでから提出してください。';return}
 ok=v.every((x,i)=>x===String(i));$$('#qpa .qmat tr').forEach((tr,i)=>{tr.classList.add(v[i]===String(i)?'ok':'ng');tr.querySelector('select').disabled=true});
 head=`正しい組み合わせは次のとおりです。</p><table class="qmat qans"><tbody>${q.m.map(p=>`<tr><th>${md(p[0])}</th><td>${md(p[1])}</td></tr>`).join('')}</tbody></table><p class="sr">`}
$('#qpsub').disabled=true;$('#qpxdk').disabled=true;$('#qpnh').textContent='';done(ok&&!dk,head,dk)}
function numIn(v){v=String(v).normalize('NFKC').replace(/[\s,]/g,'').replace(/[−–—ー]/g,'-').replace(/(%|ビット|個)$/,'');if(!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(v))return null;return Number(v)}
/* ほかの選択肢が誤りである理由（4択）／取り違えやすい用語（記入式） */
function why(q,r){if(!q.w||!q.w.length)return'';
if(q.t==='multi'){const A=new Set(q.ans);return`<div class="why"><p class="wh">各選択肢の正誤の理由</p><ul>${r.ord.map((k,j)=>`<li${r.pick&&r.pick.has(k)?' class="pk"':''}><span class="k">${AB[j]}</span><span><b>${A.has(k)?'正しい':'誤り'}</b>：${md(q.w[k]||'')}</span></li>`).join('')}</ul></div>`}
if(q.t==='order'||q.t==='match')return`<div class="why"><p class="wh">補足</p><ul>${q.w.map(x=>`<li><span>${md(x)}</span></li>`).join('')}</ul></div>`;
const li=q.t==='mc'?r.ord.map((k,j)=>k?`<li${k===r.pick?' class="pk"':''}><span class="k">${'ABCD'[j]}</span><span><b>${md(q.c[k])}</b>：${md(q.w[k-1]||'')}</span></li>`:'').join(''):q.w.map(x=>`<li><span>${md(x)}</span></li>`).join('');
return`<div class="why"><p class="wh">${q.t==='mc'?(/不適切|誤っている|誤りを|当てはまらない|含まれない/.test(q.q)?'ほかの選択肢が当てはまる理由（いずれも正しい記述）':'ほかの選択肢が誤りである理由'):'取り違えやすい用語との違い'}</p><ul>${li}</ul></div>`}
/* 解答欄に、本文でこの問題に使える図を複製して示す。ページ送りで付いた大きさの指定や改段の印は外す */
function fig(q){if(!q.g)return'';const f=document.querySelector(`#chapters figure[data-fid="${q.g}"],#flow figure[data-fid="${q.g}"],#snl figure[data-fid="${q.g}"]`);if(!f)return'';
const c=f.cloneNode(true);c.removeAttribute('style');c.classList.remove('fbrk','cmp');c.querySelectorAll('[style]').forEach(e=>{if(e.matches('svg,img,.scroll,figure'))e.removeAttribute('style')});c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));c.removeAttribute('data-fid');
return`<div class="qfig tx"><p class="wh">本文の図で確かめる</p>${c.outerHTML}</div>`}
function done(ok,head,dk){const r=Q.run,q=r.d[r.i];r.done=true;r.res.push([q.id,ok?1:0]);if(r.g)(r.ga||(r.ga={}))[q.id]=QGEN.fx(r.g.n,r.g.dp)+r.g.u;
$('#qpfb').innerHTML=`<div class="vd ${ok?'ok':dk?'dk':'ng'}" role="status"><span class="mk" aria-hidden="true">${ok?'○':dk?'？':'×'}</span><b>${ok?'正解':dk?'わからない':'不正解'}</b></div><p>${head}</p><p class="ex">${r.g?md(r.g.e).replace(/\n/g,'<br>'):md(q.e)}</p>${why(q,r)}${q.p?`<p class="aim"><b>出題のねらい</b>${md(q.p)}</p>`:''}${fig(q)}<a class="chip s" style="--c:${LINES[SM[q.s].l].c}" href="#s-${q.s}">${SECN[q.s]} ${esc(SM[q.s].t)} を読む</a>`;
$('#qpnext').hidden=false;$('#qpnext').textContent=r.i+1<r.d.length?'次の問題':'結果を見る';math($('#qpfb'));$('#qpnext').focus({preventScroll:true});const V=$('#qpfb .vd'),R=V.getBoundingClientRect();if(R.top<0||R.bottom>innerHeight)V.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
function next(){const r=Q.run;if(!r)return;if(r.i+1<r.d.length){r.i++;ask()}else finish()}
/* 解答の保存：1回の出題を1件の記録とし、同じ id で上書きする。途中で本文へ移ったときもそこまでの解答を残し、クイズに戻ると同じ出題の続きから解ける */
function keep(r,part){if(!r||r.fin&&part||!r.res.length)return;Q.st.ses=merge(Q.st.ses,[{id:r.sid,ts:Date.now(),l:r.lbl+(part&&r.res.length<r.d.length?'（途中まで）':''),r:r.res.map(x=>x.join(':')).join(';')}]);saveLocal();push()}
addEventListener('pagehide',()=>keep(Q.run,true));
function finish(){const r=Q.run;if(!r||r.fin)return;r.fin=true;keep(r)
const ok=r.res.filter(x=>x[1]).length,n=r.res.length;$('#qprun').hidden=true;$('#qpend').hidden=false;
const by={};for(const [id,v] of r.res){const q=Q.by[id];const L=chOf(q);(by[L]||(by[L]=[0,0]))[v?0:1]++}
const wrong=r.res.filter(x=>!x[1]).map(x=>Q.by[x[0]]);
$('#qpres').innerHTML=`<p class="big"><b>${ok}</b> / ${n}問 正解<span>（正答率 ${n?Math.round(ok/n*100):0}%）</span></p>`+bars(Object.keys(by).sort((a,b)=>CH.indexOf(a)-CH.indexOf(b)).map(L=>[`${CN[L]} ${LINES[L].n}`,by[L][0],by[L][0]+by[L][1],LINES[L].c]))+
(wrong.length?`<h3>間違えた問題</h3><ol class="qwl">${wrong.map(q=>`<li>${md(q.q).replace('{}','（　　）')}<br><small>正解：${q.t==='num'?esc((r.ga||{})[q.id]||'')+'（出題ごとに数値が変わる）':md(q.t==='mc'?q.c[0]:q.t==='multi'?q.ans.map(k=>q.c[k]).join('、'):q.t==='order'?q.o.join(' → '):q.t==='match'?q.m.map(p=>p[0]+'：'+p[1]).join('、'):q.a[0])}　<a href="#s-${q.s}">${SECN[q.s]} ${esc(SM[q.s].t)}</a></small></li>`).join('')}</ol>`:'<p>すべて正解です。</p>');
$('#qpretry').hidden=!wrong.length;math($('#qpend'))}
function bars(rows){return `<div class="qbars">${rows.map(([t,a,n,c])=>`<div class="qbr"><span class="t">${esc(t)}</span><span class="b"><i style="width:${n?a/n*100:0}%;--c:${c||'#161616'}"></i></span><span class="v num">${n?Math.round(a/n*100):0}%<small> ${a}/${n}</small></span></div>`).join('')}</div>`}
function renderStats(){const st=stats(),ids=Object.keys(st).filter(i=>Q.by[i]);let a=0,n=0;for(const i of ids){a+=st[i][0];n+=st[i][0]+st[i][1]}
const by={},sec={};for(const i of ids){const q=Q.by[i],L=chOf(q);const x=by[L]||(by[L]=[0,0]);x[0]+=st[i][0];x[1]+=st[i][0]+st[i][1];const y=sec[q.s]||(sec[q.s]=[0,0]);y[0]+=st[i][0];y[1]+=st[i][0]+st[i][1]}
const weak=Object.entries(sec).filter(([,v])=>v[1]>=3).sort((p,q)=>p[1][0]/p[1][1]-q[1][0]/q[1][1]).slice(0,6);
const ses=Q.st.ses.slice(-15).reverse();
$('#qpsum').innerHTML=progBlock(Q.all,st,'全章')+`<p class="qsub2">これまでに <b class="num">${n}</b> 回答し、正答率は <b class="num">${pct(a,n)}%</b> です。</p>`;
$('#qpbych').innerHTML=n?`<div class="qml">${CH.map(L=>{const qs=Q.all.filter(q=>chOf(q)===L),p=prog(qs,st),b=by[L];return`<div class="qmr"><span class="t">${CN[L]} ${esc(LINES[L].n)}</span>${seg(p)}<span class="v"><b class="num">${p.ok}</b> / ${p.n}問<small>${b?`正答率 ${pct(b[0],b[1])}%`:'未回答'}</small></span></div>`}).join('')}</div>`+legend0():'<p class="sub">まだ回答がありません。「出題」から始めてください。</p>';
$('#qpweak').innerHTML=weak.length?`<ol class="qweak">${weak.map(([s,v])=>`<li><a href="#s-${s}">${SECN[s]} ${esc(SM[s].t)}</a><span class="num">${Math.round(v[0]/v[1]*100)}%</span></li>`).join('')}</ol>`:'<p class="sub">3回以上答えた節は、まだありません。</p>';
$('#qphist').innerHTML=ses.length?`<table><thead><tr><th>日時</th><th>範囲</th><th>正解</th></tr></thead><tbody>${ses.map(s=>{const r=(s.r||'').split(';').filter(Boolean);const k=r.filter(x=>x.endsWith(':1')).length;const d=new Date(s.ts);return `<tr><td class="num">${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</td><td>${esc(s.l||'')}</td><td class="num">${k}/${r.length}（${r.length?Math.round(k/r.length*100):0}%）</td></tr>`}).join('')}</tbody></table>`:'<p class="sub">履歴はまだありません。</p>'}
function legend0(){return`<ul class="qleg s">${PS.map(([k,t])=>`<li><i class="${k}"></i>${t}</li>`).join('')}</ul>`}
function math(el){try{if(window.renderMathInElement)renderMathInElement(el,{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false})}catch(e){}}
addEventListener('keydown',e=>{if(qp.hidden||!Q.run||e.target.tagName==='INPUT')return;const k='1234abcd'.indexOf(e.key.toLowerCase());if(k>=0&&!Q.run.done){const b=$$('#qpa .qopt')[k%4];if(b)b.click()}else if(e.key==='Enter'&&Q.run.done){e.preventDefault();next()}});
route();
}
