const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H=document.documentElement;
/* スマホ：パソコンの1ページと同じ寸法で組み、.frame に CSS の zoom をかけて画面に合わせて縮小する。
   Chromium では、zoom の内側の要素の矩形（getBoundingClientRect・getClientRects）は縮小後の値になり、scrollLeft は縮小前の値のままになる。
   ページ割りの計算で両者の単位をそろえるため、.frame の内側の要素の矩形を縮小前の値に戻す。ZF は実測した縮小率である */
let ZF=1;const RB=Element.prototype.getBoundingClientRect,RC=Element.prototype.getClientRects;
/* ZS：このブラウザで、zoom の内側の矩形が縮小後の値になるか。起動時に小さな要素で1回だけ調べる（本の組版を待たずに済む） */
const ZS=(()=>{try{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:100px;height:1px;zoom:.5;visibility:hidden';document.documentElement.append(d);const w=RB.call(d).width;d.remove();return Math.abs(w-50)<1}catch(e){return false}})();
const inZ=e=>ZF!==1&&e.closest&&!!e.closest('.frame');const unz=r=>new DOMRect(r.x/ZF,r.y/ZF,r.width/ZF,r.height/ZF);
Element.prototype.getBoundingClientRect=function(){const r=RB.call(this);return inZ(this)?unz(r):r};
Element.prototype.getClientRects=function(){const l=RC.call(this);return inZ(this)?[...l].map(unz):l};
const CHL=Object.keys(LINES);
const CN=Object.fromEntries(CHL.map((L,i)=>[L,i+1]));
const SECN={};for(const L of CHL)S.filter(s=>s.l===L).forEach((s,i)=>SECN[s.id]=CN[s.l]+'.'+(i+1));
const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
function sChip(id){const s=SM[id];return `<button class="chip s" style="--c:${LINES[s.l].c}" data-go="${id}" title="${SECN[id]} ${esc(s.t)}">${SECN[id]}<span class="st"> ${esc(s.t)}</span></button>`}

/* ---------- 系譜図 ---------- */
let curN='transformer',lastW=0;
const tw=s=>[...s].reduce((a,c)=>a+(c.charCodeAt(0)>255?12.5:7),0);
function drawLin(){
const box=$('#lfig');if(!box.isConnected||!box.getClientRects().length)return;
const W=Math.max(box.clientWidth||0,1040);if(W===lastW&&box.firstChild){selectN(curN,false);return}lastW=W;const X0=50,X1=150,XA=210,XB=W-170;
const X=y=>y<2012?X0+(y-1980)/(2011-1980)*(X1-X0):XA+(y-2012)/(2023-2012)*(XB-XA);
let top=34,bands=[];
for(const ln of LANES){
 const ns=N.filter(n=>n.lane===ln.id).sort((a,b)=>a.y-b.y);const rows=[];
 for(const n of ns){n.x=X(n.y);let r=rows.findIndex(e=>e<n.x-12);if(r<0){r=rows.length;rows.push(0)}rows[r]=n.x+14+tw(n.n);n.r=r}
 const h=34+rows.length*30+8;for(const n of ns)n.py=top+40+n.r*30;bands.push({ln,top,h});top+=h+6}
const Ht=top+4;let g='';
bands.forEach((b,i)=>{g+=`<rect x="0" y="${b.top}" width="${W}" height="${b.h}" fill="${b.ln.c}" opacity="${i%2?.05:.09}"/><text class="lnm" x="10" y="${b.top+20}">${esc(b.ln.n)}</text>`});
for(let y=2012;y<=2023;y++){const x=X(y);g+=`<line x1="${x}" y1="22" x2="${x}" y2="${Ht}" stroke="currentColor" opacity=".09"/><text class="yr" x="${x}" y="16" text-anchor="middle">${y}</text>`}
g+=`<text class="yr" x="${(X0+X1)/2}" y="16" text-anchor="middle">〜2011</text><line x1="${(X1+XA)/2}" y1="22" x2="${(X1+XA)/2}" y2="${Ht}" stroke="currentColor" opacity=".25" stroke-dasharray="4 4"/>`;
for(const n of N)for(const [pid] of n.from){const a=NM[pid],dx=Math.max(40,(n.x-a.x)/2);g+=`<path class="ed" data-e="${pid}>${n.id}" stroke="${LC[a.lane].c}" d="M${a.x},${a.py} C${a.x+dx},${a.py} ${n.x-dx},${n.py} ${n.x},${n.py}"/>`}
for(const n of N){const c=LC[n.lane].c;g+=`<g class="nd${n.out?' out':''}" data-node="${n.id}" tabindex="0" role="button" aria-label="${esc(n.n)} ${yrTxt(n.y)}" transform="translate(${n.x},${n.py})"><circle r="14" fill="transparent"/><circle class="h" r="12"/><circle class="c" r="8" fill="${n.out?'var(--bg)':c}" stroke="${n.out?'#8a948f':'var(--bg)'}" stroke-width="3" ${n.out?'stroke-dasharray="3 2"':''}/><text x="13" y="4.5">${esc(n.n)}</text></g>`}
box.innerHTML=`<svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}" style="color:var(--ink)">${g}</svg>`;
selectN(curN,false);
}
function selectN(id,scroll){
curN=id;const n=NM[id];if(!n)return;
const anc=new Set(),desc=new Set();
const up=x=>{for(const [p] of NM[x].from)if(!anc.has(p)){anc.add(p);up(p)}};up(id);
const dn=x=>{for(const k of KIDS[x]||[])if(!desc.has(k)){desc.add(k);dn(k)}};dn(id);
const keep=new Set([id,...anc,...desc]);
for(const el of $$('#lfig .nd')){const k=el.dataset.node;el.classList.toggle('dim',!keep.has(k));el.classList.toggle('on',k===id)}
for(const el of $$('#lfig .ed')){const [a,b]=el.dataset.e.split('>');const hot=((anc.has(a)||a===id)&&(anc.has(b)||b===id))||((desc.has(a)||a===id)&&(desc.has(b)||b===id));el.classList.toggle('hot',hot);el.classList.toggle('dim',!hot)}
const ln=LC[n.lane],p=$('#lpanel');p.style.setProperty('--c',ln.c);
const isArx=/^\d{4}\.\d{4,5}$/.test(n.cite);
const par=n.from.map(([pid,rel])=>`<li><button class="chip" data-node="${pid}">${esc(NM[pid].n)}（${yrTxt(NM[pid].y)}）</button><small>${esc(rel)}</small></li>`).join('');
const kid=(KIDS[id]||[]).map(k=>{const r=NM[k].from.find(f=>f[0]===id)[1];return `<li><button class="chip" data-node="${k}">${esc(NM[k].n)}（${yrTxt(NM[k].y)}）</button><small>${esc(r)}</small></li>`}).join('');
const keepX=$('.x',p);
p.innerHTML=`<div class="phd"><div class="pht"><p class="pl">${esc(ln.n)}　${yrTxt(n.y)}</p><h3>${esc(n.n)}</h3></div></div><div class="pbd"><p style="margin-top:0">${esc(n.d)}</p>
${n.sec?`<h4>シラバスの節</h4><div class="chips">${sChip(n.sec)}</div>`:`<p class="pl">シラバスに名前はないが、系譜をたどるために載せた参考モデルである。</p>`}
${par?`<h4>受け継いだもの</h4><ul class="tr">${par}</ul>`:''}
${kid?`<h4>受け継がれた先</h4><ul class="tr">${kid}</ul>`:''}
<h4>原論文</h4><p style="font-size:14px;overflow-wrap:anywhere">${isArx?`<a href="https://arxiv.org/abs/${n.cite}">arXiv:${n.cite}</a>`:esc(n.cite)}</p>
<p class="pl">祖先${anc.size}・子孫${desc.size}を表示中</p></div>`;
if(keepX)$('.phd',p).append(keepX);
if(scroll&&!paged&&matchMedia('(max-width:1000px)').matches)p.scrollIntoView({behavior:'smooth',block:'start'});
}
const lro=new ResizeObserver(()=>drawLin());lro.observe($('#lfig'));
$('#legend').innerHTML=LANES.map(l=>`<span style="--c:${l.c}"><i></i>${esc(l.n)}</span>`).join('')+'<span><i class="o"></i>シラバス外の参考</span><span><i class="y"></i>選んだモデル</span>';

/* ---------- 混同行列・正規化・最適化 ---------- */
const MET=[['正解率','(TP+TN)/全体','全体のうち予測が当たった割合',(a,b,c,d)=>(a+d)/(a+b+c+d)],['適合率','TP/(TP+FP)','陽性と予測したうち本当に陽性の割合。誤検出を減らしたいとき重視する',(a,b,c)=>a/(a+c)],['再現率','TP/(TP+FN)','本当の陽性のうち見つけられた割合。見逃しを減らしたいとき重視する',(a,b)=>a/(a+b)],['F値','2×適合率×再現率/(適合率+再現率)','適合率と再現率の調和平均',(a,b,c)=>{const P=a/(a+c),R=a/(a+b);return 2*P*R/(P+R)}]];
function calc(){const v=id=>Math.max(0,Math.floor(+$('#'+id).value||0));const a=v('tp'),b=v('fn'),c=v('fp'),d=v('tn');
$('#metrics').innerHTML=MET.map(([n,f,t,fn],i)=>{const x=fn(a,b,c,d);const ok=isFinite(x);return `<div class="mrow" style="--c:${['#00463c','#1e6fd0','#c2185b','#7b1fa2'][i]}"><b>${n}</b><div class="bar"><i style="width:${ok?x*100:0}%"></i></div><span class="num">${ok?(x*100).toFixed(1)+'%':'計算不可'}</span><small>${f}　${t}</small></div>`}).join('')}
$('#cm').addEventListener('input',calc);
$('#presets').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const [a,f,p,t]=b.dataset.p.split(',');$('#tp').value=a;$('#fn').value=f;$('#fp').value=p;$('#tn').value=t;calc()});
const NT={b:'バッチ正規化：同じチャンネルについて、バッチ内のすべてのデータをまとめて正規化する。バッチサイズが小さいと統計量が不安定になる。',l:'レイヤー正規化：1つのデータについて、すべてのチャンネルをまとめて正規化する。バッチサイズに依存しないため、RNNやTransformerでよく使われる。',i:'インスタンス正規化：1つのデータの1つのチャンネルごとに正規化する。画像のスタイル変換で使われる。',g:'グループ正規化：1つのデータについて、チャンネルをいくつかのグループに分けてグループごとに正規化する。レイヤー正規化とインスタンス正規化の中間である。'};
let nmode='b',nsel=[0,0];
function drawN(){let h='<span></span>'+Array.from({length:8},(_,c)=>`<span>C${c+1}</span>`).join('');
for(let r=0;r<4;r++){h+=`<span>N${r+1}</span>`;for(let c=0;c<8;c++){const [R,C]=nsel;const on=nmode==='b'?c===C:nmode==='l'?r===R:nmode==='i'?r===R&&c===C:r===R&&Math.floor(c/4)===Math.floor(C/4);h+=`<i class="${on?'on':''}" data-rc="${r},${c}" title="N${r+1} C${c+1}"></i>`}}
$('#ngrid').innerHTML=h;$('#ntext').textContent=NT[nmode]}
$('#nbtn').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;nmode=b.dataset.n;for(const x of $$('#nbtn .btn'))x.setAttribute('aria-pressed',x===b);drawN()});
$('#ngrid').addEventListener('click',e=>{const i=e.target.closest('[data-rc]');if(!i)return;nsel=i.dataset.rc.split(',').map(Number);drawN()});
$('#chain').innerHTML=[
[['SGD',0],['モーメンタム',0]],'勾配の移動平均を使い、振動を抑えて谷の方向へ進みやすくした',
[['AdaGrad',0],['RMSprop',0]],'AdaGradはパラメータごとに学習率を調整するが、過去の勾配の二乗和がたまり学習率が0に近づく。RMSpropは二乗和を指数移動平均に変えて緩和した',
[['AdaGrad',0],['AdaDelta',0]],'RMSpropと同様の改良に加え、学習率の初期値を決める必要をなくした',
[['モーメンタム＋RMSprop',0],['Adam',0]],'勾配の移動平均（モーメンタム）と勾配の二乗の移動平均（RMSprop）を組み合わせた',
[['Adam',0],['AdaBound',0]],'学習率に上限と下限を設け、学習の終わりに向けてSGDに近づける',
[['AMSGrad',1],['AMSBound',0]],'AMSGrad（Adamの改良）に同じ上限と下限を設けた。AdaBoundと同じ論文で提案された'
].reduce((a,x,i,arr)=>i%2?a:a+`<div>${x.map(([t,o])=>`<span class="op${o?' out':''}">${t}</span>`).join('<span aria-hidden="true">→</span>')}<small>${arr[i+1]}</small></div>`,'');
$('#ip tbody').innerHTML=IP.map(r=>`<tr>${r.map((c,i)=>`<td>${i?esc(c):'<b>'+esc(c)+'</b>'}</td>`).join('')}</tr>`).join('');

/* ---------- 索引と小テスト ---------- */
const TL=[...TERM.values()].sort((a,b)=>a.label.localeCompare(b.label,'ja'));
function renderTerms(){const q=$('#q').value.trim().toLowerCase();const hit=TL.filter(e=>!q||e.label.toLowerCase().includes(q));
$('#qn').textContent=q?`「${$('#q').value.trim()}」を含む用語は${hit.length}語`:`全${TL.length}語`;
/* ページ表示では .tlc を3段組にし、各段をページの上から下まで埋めてから次の段へ進める（索引を3ページに収める） */
$('#tl').innerHTML=hit.length?`<div class="tlc">${hit.map(e=>`<div><b>${esc(e.label)}</b>${e.secs.map(sChip).join('')}</div>`).join('')}</div>`:'<p>該当する用語はありません。言い換えて探してください。</p>'}
$('#q').addEventListener('input',renderTerms);
const QP=TL.filter(e=>e.secs.length===1&&e.label.length>1);
let score=[0,0];
function quiz(){const e=QP[Math.floor(Math.random()*QP.length)],ans=e.secs[0],f=SM[ans].l>'H'?'l':'t';
const pool=S.filter(s=>s.id!==ans&&s.id[0]===f).sort(()=>Math.random()-.5).slice(0,3).map(s=>s.id);const ch=[ans,...pool].sort(()=>Math.random()-.5);
$('#kwq').innerHTML=`<p class="pl">小テスト：この用語はどの節（駅）に出てくるか　<span class="num">${score[0]} / ${score[1]}</span></p><p class="q">${esc(e.label)}</p><div class="opts">${ch.map(id=>`<button class="opt" data-a="${id}">${SECN[id]} ${esc(SM[id].t)}</button>`).join('')}</div><p id="qr" style="margin-top:12px;min-height:1.6em"></p>`;
$('#kwq').dataset.ans=ans;$('#kwq').dataset.done=''}
$('#kwq').addEventListener('click',e=>{const b=e.target.closest('.opt');const box=$('#kwq');
if(e.target.closest('#qnext')){quiz();return}
if(!b||box.dataset.done)return;box.dataset.done='1';const ans=box.dataset.ans,ok=b.dataset.a===ans;score[1]++;if(ok)score[0]++;
for(const o of $$('.opt',box)){if(o.dataset.a===ans)o.classList.add('r');else if(o===b)o.classList.add('w')}
$('#qr').innerHTML=`${ok?'正解です。':'不正解です。正解は '+esc(SECN[ans]+' '+SM[ans].t)+' です。'} <button class="btn" id="qnext" style="margin-left:8px">次の問題</button>`;
$('.pl .num',box).textContent=`${score[0]} / ${score[1]}`});

/* ---------- 書籍の組み立て ---------- */
const LEAD={A:'AIとは何かを定義し、AIの研究で議論されてきた問題を扱う。第2章では、これらの問題に研究者がどう取り組んできたかを、歴史の順にたどる。',
B:'第1章で定義したAIが、探索・推論（第1次AIブーム）、知識表現（第2次）、機械学習とディープラーニング（第3次）と発展してきた流れをたどる。後半で触れる機械学習とディープラーニングは、第3章から第6章で詳しく扱う。',
C:'第2章で歴史として触れた機械学習の中身を扱う。教師あり学習・教師なし学習・強化学習の3つの枠組みと、モデルの選び方・評価の仕方である。第4章のディープラーニングは、機械学習の手法の1つである。',
D:'第3章の機械学習のうち、ニューラルネットワークの層を深くした手法がディープラーニングである。この章では、その基本の部品（活性化関数・誤差関数・正則化）と、学習の仕組み（誤差逆伝播法・最適化手法）を扱う。',
E:'第4章の部品を組み合わせてネットワークを作るための層の種類と、Attention、オートエンコーダ、データ拡張を扱う。第6章の応用は、この章の技術の組み合わせで実現される。',
F:'第5章までの技術が、画像・言語・音声・強化学習・生成・マルチモーダルの各分野でどう使われるかを扱う。あわせて、転移学習、解釈性、軽量化を扱う。',
G:'第6章までの技術を、実際の事業で使うための進め方を扱う。AIプロジェクトの計画から、データの集め方・扱い方までである。第9章の法律と第10章の倫理は、この進め方の中で守るルールにあたる。',
H:'第3章から第5章の手法を支える確率・統計と数学の基礎を扱う。誤差関数や最適化手法の式が分からないときは、この章に戻る。',
J:'第7章の社会実装で守る法律を扱う。個人情報、知的財産、競争法と、AIの開発や提供で結ぶ契約である。',
K:'第9章の法律で決まっていない領域も含めて、AIを開発・利用するときの倫理の論点を扱う。あわせて、国内外のガイドラインと、AIを管理する仕組み（AIガバナンス）を扱う。'};
const tlLab=e=>{const x=TLX[e[1]];return x&&x.ys?x.ys:String(Math.floor(e[0]))};
const tlYear=y=>{const Y=Math.floor(y),m=Math.round((y-Y)*12)+1;return {Y,m:y%1?m:0}};
const tlOf=L=>{const ids=new Set(S.filter(s=>s.l===L).map(s=>s.id));return TLINE.filter(e=>e[3].some(x=>ids.has(x)))};
function stBtn(s){return `<button class="st" data-go="${s.id}" style="--c:${LINES[s.l].c}"><span class="code">${code(s)}</span><span class="nm">${esc(s.t)}</span></button>`}
function buildBook(){
let h='';
for(const L of CHL){const d=LINES[L],ss=S.filter(s=>s.l===L),n=CN[L];
const ev=tlOf(L);
h+=`<section class="chapter" id="ch-${L}" data-cn="${n}" data-run="第${n}章 ${esc(d.n)}" style="--c:${d.c}">
<header class="chap"><div class="no" aria-hidden="true"><span>${n}</span></div><p class="lbl">第${n}章<span class="fld">${esc(d.f)}分野・${L}線</span></p><h2>${esc(d.n)}</h2></header>
<p class="lead2">${esc(LEAD[L])}</p>
<div class="syl"><p class="sh">${ic('book')}この章のシラバス<small>出典：シラバス2024 第1.4版 <cite data-ref="jdla-syllabus"></cite></small></p>
${ss.map(s=>`<div class="sy"><h5><span class="num">${SECN[s.id]}</span><a href="#s-${s.id}" data-go="${s.id}" style="text-decoration:none">${esc(s.t)}</a><span class="code" style="--c:${d.c}">${code(s)}</span></h5>
<p class="sl">${ic('target')}学習目標</p><ul>${(OBJ[s.id]||[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
<p class="sl">${ic('key')}キーワード ${s.k.length}語</p><div class="chips">${s.k.map(k=>`<button class="chip" data-term="${esc(norm(k))}">${esc(k)}</button>`).join('')}</div><p class="fsum">学習目標${(OBJ[s.id]||[]).length}項目・キーワード${s.k.length}語</p></div>`).join('')}
<p class="sylmore"><button class="btn" type="button" data-sylall>学習目標とキーワードをすべて見る</button></p></div>
${ev.length?`<figure class="ctl" data-tl="${L}" tabindex="0" role="button" aria-label="第${n}章の年表。押すと年表の全体を開く"><p class="sh">${ic('clock')}この章の年表<small>押すと全体（${TLINE.length}件）を表示</small></p><ol>${ev.map(e=>{return `<li class="${e[5]?'ad':''}"><span class="y">${esc(tlLab(e))}</span><i></i><span>${esc(e[1])}${e[5]?' <span class="at">発展</span>':''}</span></li>`}).join('')}</ol><p class="cap"><b></b>第${n}章に関係する出来事（${ev.length}件）</p></figure>`:''}`;
for(const s of ss){
 const xs=(XOF[s.id]||[]).map(nn=>{const e=TERM.get(nn);return `<li><b>${esc(e.label)}</b>${e.secs.filter(x=>x!==s.id).map(sChip).join('')}${NOTE[nn]?`<small>${esc(NOTE[nn])}</small>`:''}</li>`});
 const cs=CONCEPT.filter(c=>c[1].includes(s.id)).map(([t,q,dd])=>`<li><b>${esc(t)}</b>${q.filter(x=>x!==s.id).map(sChip).join('')}<small>${esc(dd)}</small></li>`);
 const ns=N.filter(m=>m.sec===s.id);
 h+=`<article class="node" id="s-${s.id}" data-s="${s.id}" tabindex="-1">
<h3><span class="num">${SECN[s.id]}</span>${esc(s.t)}<span class="code" style="--c:${d.c}">${code(s)}</span></h3>
<p class="gist">${esc(s.g)}</p>
<div class="tx"></div>
<div class="slot"></div>
${xs.length||cs.length||ns.length?`<div class="xf"><p class="ol">${ic('link')}乗換（ほかの節とのつながり）</p><ul>${xs.join('')}${cs.join('')}${ns.length?`<li><b>系譜図で見る</b>${ns.map(m=>`<button class="chip" data-node="${m.id}">${esc(m.n)}</button>`).join('')}</li>`:''}</ul></div>`:''}
</article>`}
{const nx=CHL[CHL.indexOf(L)+1];h+=`<p class="chend" aria-hidden="true"><span>第${n}章 おわり</span>${nx?`<small>次は第${CN[nx]}章「${esc(LINES[nx].n)}」</small>`:''}</p>`}
h+='</section>'}
$('#chapters').innerHTML=h;
for(const el of $$('#parts [data-body]')){const t=$('#s-'+el.dataset.body+' .tx');if(t)t.append(...el.childNodes);el.remove()}
for(const el of $$('#parts [data-slot]')){const t=$(`#s-${el.dataset.slot} .slot`);if(t)t.append(el)}
for(const [t,cs,tr] of DUO){const m=t.match(/（技術(\d+)）/);const card=document.createElement('div');card.className='card';card.innerHTML=`<h3>${esc(t.replace(/（技術\d+）/,''))}</h3><div class="cols">${cs.map(([a,b])=>`<div><b>${esc(a)}</b>${esc(b)}</div>`).join('')}</div><p class="trap"><b>見分け方</b>：${esc(tr)}</p>`;$(`#s-t${m[1]} .slot`).append(card)}
for(const r of ETH){const m=r[0].match(/（倫(\d+)）/);const dl=document.createElement('dl');dl.className='eth';dl.innerHTML=`<dt>起こること</dt><dd>${esc(r[1])}</dd><dt>キーワード</dt><dd>${esc(r[2])}</dd><dt>技術・対策とのつながり</dt><dd>${esc(r[3])}</dd>`;$(`#s-l${m[1]} .slot`).append(dl)}
$('#toclist').innerHTML=CHL.map(L=>`<li><span class="cn" style="color:${LINES[L].c}">${CN[L]}</span><div><a href="#ch-${L}"><b>${esc(LINES[L].n)}</b></a><small>${S.filter(s=>s.l===L).map(s=>`<span class="tsec" data-go="${s.id}" tabindex="0" role="link">${SECN[s.id]} ${esc(s.t)}</span>`).join('　')}</small></div></li>`).join('')+
`<li><span class="cn">A</span><div><a href="#lineage"><b>付録A　モデルの系譜</b></a></div></li><li><span class="cn">B</span><div><a href="#terms"><b>付録B　用語索引と小テスト</b></a></div></li><li><span class="cn">文</span><div><a href="#refs"><b>参考文献</b></a></div></li>`;
for(const ch of $$('[data-cn]')){let f=0,t=0;const c=ch.dataset.cn;for(const b of $$('.cap>b',ch)){if(b.parentElement.classList.contains('top'))b.textContent=`表${c}.${++t}`;else b.textContent=`図${c}.${++f}`}}
/* 「次の表」「下の図」を、後ろにある最初の表・図の番号に置き換える。図を本文の前へ移しても、参照が正しく読めるようにするため */
{const caps=$$('#chapters .cap>b').filter(b=>b.textContent);const tw=document.createTreeWalker($('#chapters'),NodeFilter.SHOW_TEXT);const hit=[];for(let n;(n=tw.nextNode());)if(/(次|以下|下)の(表|図)/.test(n.nodeValue)&&!n.parentElement.closest('figure'))hit.push(n);
 for(const n of hit)n.nodeValue=n.nodeValue.replace(/(次|以下|下)の(表|図)/g,(m,_,k)=>{const b=caps.find(b=>(n.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING)&&b.textContent[0]===k);return b?b.textContent:m})}
}
/* 出典の番号 */
function linkRefs(){for(const c of $$('cite[data-ref]')){const n=REFN[c.dataset.ref];const a=document.createElement('a');a.className='ref';a.href='#ref-'+(n||0);a.dataset.n=n||0;a.textContent=n?`[${n}]`:'[?]';c.replaceWith(a)}}

/* ---------- 目次の路線図 ---------- */
const MU=30,MW=19,MH=24,MO=20;
const ML={
A:[[1,3,'t1'],[2.5,3,'t2'],[3.25,3]],
B:[[3.25,3],[4,3,'t3'],[5.5,3,'t4'],[7,3,'t5'],[10,3,'t6']],
C:[[7,3],[7,4.6,'t7','l'],[7,5.8,'t8','l'],[7,7,'t9','l'],[7,8.2,'t10','l'],[7,8.9]],
H:[[7,8.9],[7,9.6,'t37','l'],[7,10.2]],
D:[[10,3],[10,4.6,'t11','r'],[10,5.8,'t12','r'],[10,7,'t13','r'],[10,8.2,'t14','r'],[10,9.4,'t15','r'],[10,10.6,'t16','r'],[10,11.2]],
E:[[10,3],[13.5,3],[14,3.5],[14,4.6,'t17','r'],[14,5.8,'t18','r'],[14,7,'t19','r'],[14,8.2,'t20','r'],[14,9.4,'t21','r'],[14,10.6,'t22','r'],[14,11.8,'t23','r'],[14,13,'t24','r'],[14,14.2,'t25','r'],[14,15],[13.5,15.5]],
F:[[13.5,15.5],[12.2,15.5,'t26'],[10.85,15.5,'t27'],[9.5,15.5,'t28'],[8.15,15.5,'t29'],[6.8,15.5,'t30'],[5.45,15.5,'t31'],[4.1,15.5,'t32'],[2.75,15.5,'t33'],[1.4,15.5,'t34'],[1,15.5],[0.5,16],[0.5,17.4]],
G:[[0.5,17.4,'t35','h'],[0.5,21,'t36','h']],
J:[[0.5,17.4],[2.5,17.4,'l1','b'],[4,17.4,'l2','b'],[5.5,17.4,'l3','b'],[7,17.4,'l4','b'],[8.5,17.4,'l5','b'],[10,17.4,'l6','b'],[11.5,17.4,'l7','b'],[12.2,17.4]],
K:[[0.5,21],[2.2,21,'l8','b'],[3.65,21,'l9','b'],[5.1,21,'l10','b'],[6.55,21,'l11','b'],[8,21,'l12','b'],[9.45,21,'l13','b'],[10.9,21,'l14','b'],[12.35,21,'l15','b'],[13.8,21,'l16','b'],[15.25,21,'l17','b'],[16.7,21,'l18','b'],[17.2,21]]};
const MHUB={t5:['B','C'],t6:['B','D','E'],t35:['F','G','J'],t36:['G','K']};
const MBADGE={A:[1.75,3.75],B:[4.75,3.75],C:[7.6,4],D:[9.4,4],E:[12,2.3],F:[12.9,16.2],G:[1.15,19.2],H:[7,11],J:[12.9,17.4],K:[17.9,21]};
const MSHORT={t2:'議論される問題',t4:'知識表現',t11:'NNとDL',t31:'転移学習',t35:'プロジェクトの進め方',t36:'データの扱い',t37:'数理・統計',l6:'開発委託契約',l7:'サービス提供契約',l8:'国内外のガイドライン',l11:'安全性とセキュリティ',l17:'その他の重要な価値'};
const MLINKS=(()=>{const out=[],seen=new Set();const add=(a,b)=>{if(SM[a].l===SM[b].l)return;const k=[a,b].sort().join();if(seen.has(k))return;seen.add(k);out.push([a,b])};
for(const [,e] of SHARED)for(let i=0;i<e.secs.length;i++)for(let j=i+1;j<e.secs.length;j++)add(e.secs[i],e.secs[j]);
for(const c of CONCEPT)for(let i=0;i<c[1].length;i++)for(let j=i+1;j<c[1].length;j++)add(c[1][i],c[1][j]);return out})();
function drawMetro(){
const px=v=>v*MU+MO;const P={};for(const [L,pts] of Object.entries(ML))for(const p of pts)if(p[2]&&!P[p[2]])P[p[2]]={x:px(p[0]),y:px(p[1]),side:p[3]||'t',L:SM[p[2]].l};
const deg={};for(const [a,b] of MLINKS){deg[a]=(deg[a]||0)+1;deg[b]=(deg[b]||0)+1}
let g='';
for(const [L,pts] of Object.entries(ML))g+=`<path class="ln" stroke="${LINES[L].c}" d="${pts.map((p,i)=>(i?'L':'M')+px(p[0])+' '+px(p[1])).join(' ')}"/>`;
for(const [a,b] of MLINKS){const A=P[a],B=P[b];g+=`<path class="lk" data-a="${a}" data-b="${b}" d="M${A.x} ${A.y} L${B.x} ${B.y}"/>`}
for(const [L,[x,y]] of Object.entries(MBADGE))g+=`<g class="badge" aria-hidden="true"><rect x="${px(x)-10}" y="${px(y)-10}" width="20" height="20" rx="4" fill="${LINES[L].c}"/><text x="${px(x)}" y="${px(y)+4}" text-anchor="middle">${CN[L]}</text></g>`;
for(const [id,p] of Object.entries(P)){const s=SM[id],nm=MSHORT[id]||s.t,icn=deg[id],hub=MHUB[id];
 let tx=p.x,ty=p.y,an='start',tf='';
 if(p.side==='l'){tx-=12;ty+=4;an='end'}else if(p.side==='r'){tx+=12;ty+=4}else if(p.side==='b'){tx+=4;ty+=12;tf=` transform="rotate(45 ${tx} ${ty})"`}else if(p.side==='h'){tx+=19;ty-=13}else{tx+=hub?9:5;ty-=hub?13:9;tf=` transform="rotate(-45 ${tx} ${ty})"`}
 const lab=hub?`ハブ駅。${hub.map(L=>'第'+CN[L]+'章').join('・')}が集まる。`:'';
 g+=`<g class="ms${hub?' hub':''}" data-go="${id}" tabindex="0" role="link" aria-label="${SECN[id]} ${esc(s.t)}（${code(s)}）${lab}"><title>${SECN[id]} ${esc(s.t)}${hub?'（ハブ駅）':''}</title><circle class="hit" cx="${p.x}" cy="${p.y}" r="${hub?17:13}"/>`+
 (hub?`<rect class="dot" x="${p.x-13}" y="${p.y-13}" width="26" height="26" rx="8" stroke="#161616" stroke-width="3.2" style="fill:var(--y)"/><circle cx="${p.x}" cy="${p.y}" r="4.2" fill="#161616"/>`
 :icn?`<circle class="dot" cx="${p.x}" cy="${p.y}" r="7" fill="#fff" stroke="#161616" stroke-width="2.6"/>`:`<circle class="dot" cx="${p.x}" cy="${p.y}" r="4.6" fill="#fff" stroke="${LINES[p.L].c}" stroke-width="2.6"/>`)+
 `<text x="${tx}" y="${ty}" text-anchor="${an}"${tf}${hub?' font-weight="700"':''}>${esc(nm)}</text></g>`}
const W=MW*MU+MO*2,Hh=MH*MU+MO*2;
$('#metro').innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" role="group" aria-label="章を路線、節を駅とした目次の路線図。ハブ駅で路線が分かれる">${g}</svg>`;
/* 描いた範囲に合わせて余白を詰め、図をページの中で大きく見せる */
/* 範囲は座標と字の幅（canvas の measureText）から計算する。getBBox を使うと、組版の前に本文全体のレイアウトが1回余分に計算される（スマホで約8秒） */
try{const b=metroBox(P,deg);if(b)$('#metro svg').setAttribute('viewBox',`${Math.floor(b.x-6)} ${Math.floor(b.y-6)} ${Math.ceil(b.w+12)} ${Math.ceil(b.h+12)}`)}catch(e){}
}
function metroBox(P,deg){const cx=document.createElement('canvas').getContext('2d');if(!cx)return null;
 const sans='"Noto Sans JP","Noto Sans CJK JP","Hiragino Sans","Yu Gothic",sans-serif';/* style.css の --sans と同じ。getComputedStyle は使わない（スタイルの再計算が走るため） */
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const add=(x,y)=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y};
 const px=v=>v*MU+MO;
 for(const pts of Object.values(ML))for(const p of pts)add(px(p[0]),px(p[1]));
 for(const [x,y] of Object.values(MBADGE)){add(px(x)-10,px(y)-10);add(px(x)+10,px(y)+10)}
 for(const [id,p] of Object.entries(P)){const hub=MHUB[id],r=hub?17:13;add(p.x-r,p.y-r);add(p.x+r,p.y+r);
  const fs=hub?14:12.5;cx.font=(hub?'700 ':'400 ')+fs+'px '+sans;const w=cx.measureText(MSHORT[id]||SM[id].t).width;
  let tx=p.x,ty=p.y,an='start',rot=0;
  if(p.side==='l'){tx-=12;ty+=4;an='end'}else if(p.side==='r'){tx+=12;ty+=4}else if(p.side==='b'){tx+=4;ty+=12;rot=45}else if(p.side==='h'){tx+=19;ty-=13}else{tx+=hub?9:5;ty-=hub?13:9;rot=-45}
  const a=an==='end'?tx-w:tx,c=Math.cos(rot*Math.PI/180),s=Math.sin(rot*Math.PI/180);
  /* 字の箱（上は字の高さの0.88、下は0.12）の4隅を、(tx,ty) を中心に回して足す */
  for(const [qx,qy] of [[a,ty-fs*.88],[a+w,ty-fs*.88],[a,ty+fs*.12],[a+w,ty+fs*.12]]){const dx=qx-tx,dy=qy-ty;add(tx+dx*c-dy*s,ty+dx*s+dy*c)}}
 return x1>x0?{x:x0,y:y0,w:x1-x0,h:y1-y0}:null}
function hotLinks(id){for(const l of $$('#metro .lk,#mapb .lk'))l.classList.toggle('hot',!!id&&(l.dataset.a===id||l.dataset.b===id))}

/* ---------- 年表（全体） ---------- */
/* 表示は2種類：「年表」（時代順の一覧）と「研究分野別」（分野ごとの列とつながりの線）。HTMLの雛形は変えず、切り替えのボタンと分野別の表示はここで作る */
const tlBox=()=>$('#tlm .mbody');
let tlView='list';
function tlScrollHit(){const box=tlBox(),f=box.querySelector(tlView==='lane'?'#tlxl .tlx-ev.hit':'#tll .hit');box.scrollTop=f?Math.max(0,f.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-90):0}
function tlUI(){if($('#tlvw'))return;const mb=tlBox();
 const tg=document.createElement('div');tg.className='tlx-tg';tg.id='tlvw';tg.setAttribute('role','group');tg.setAttribute('aria-label','年表の表示方法');
 tg.innerHTML=`<button type="button" data-v="list" aria-pressed="true">年表</button><button type="button" data-v="lane" aria-pressed="false">研究分野別</button>`;
 const nt=document.createElement('p');nt.className='tlx-note';nt.innerHTML=ERANOTE;
 const lv=document.createElement('div');lv.id='tlxl';lv.className='tlx-lv';lv.hidden=true;
 $('#tlh').after(tg);mb.prepend(nt);$('#tll').after(lv);
 tg.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(b&&b.dataset.v!==tlView){tlView=b.dataset.v;renderTL();tlScrollHit()}});
 lv.addEventListener('click',e=>{const b=e.target.closest('.tlx-rb');if(!b)return;const li=b.closest('.tlx-ev'),d=li.querySelector('.tlx-d'),o=d.hidden;d.hidden=!o;b.setAttribute('aria-expanded',String(o));li.classList.toggle('open',o);tlxDraw()});
 new ResizeObserver(()=>{if(tlView==='lane'&&!$('#tlm').hidden)tlxDraw()}).observe(lv)}
function openTL(L){tlUI();const sel=$('#tlsel');sel.innerHTML=`<option value="">なし</option>`+CHL.map(x=>`<option value="${x}">第${CN[x]}章 ${esc(LINES[x].n)}</option>`).join('');sel.value=L||'';renderTL();$('#tlm').hidden=false;$('#btl').setAttribute('aria-pressed','true');
requestAnimationFrame(()=>{if(tlView==='lane')tlxDraw();tlScrollHit();$('#tlx').focus()})}
function closeTL(){$('#tlm').hidden=true;$('#btl').setAttribute('aria-pressed','false')}
/* 出来事の詳細（年の種類・提案者・課題・新規性・影響・出典） */
const tlCites=r=>r.map(k=>`<cite data-ref="${k}"></cite>`).join('');
function tlDL(e,x){return `<dl class="tlx-dl"><dt>年</dt><dd>${esc(tlLab(e))}<span class="tlx-yk">${esc(x.yk)}</span></dd><dt>提案者・開発者</dt><dd>${esc(x.who)}</dd><dt>当時の課題</dt><dd>${esc(x.prob)}</dd><dt>技術的な新規性</dt><dd>${esc(x.nov)}</dd><dt>後続研究への影響</dt><dd>${esc(x.imp)}</dd><dt>参考文献</dt><dd>${tlCites(x.r)}</dd></dl>`}
const tlLinkLi=(l,dir)=>{const t=TLTYPE[l[2]];return `<li><i class="tlx-sw tlx-${l[2]}" aria-hidden="true"></i>${dir==='in'?'前':'後'}：<b>${esc(dir==='in'?l[0]:l[1])}</b>（${t[0]}）${l[4]?`。${esc(l[4])}`:''} ${tlCites(l[3])}</li>`};
function renderTL(){const L=$('#tlsel').value;const ids=new Set(L?S.filter(s=>s.l===L).map(s=>s.id):[]);
for(const b of $$('#tlvw button'))b.setAttribute('aria-pressed',String(b.dataset.v===tlView));
const lane=tlView==='lane';$('#tlm').classList.toggle('tlx-wide',lane);$('#tll').hidden=lane;$('#tlm .tlk').hidden=lane;$('#tlxl').hidden=!lane;
if(lane){renderTLX(ids);linkRefs();return}
let h='',era=-1;
for(const e of TLINE){const ei=ERAS.findIndex(r=>e[0]>=r[0]&&e[0]<r[1]);if(ei!==era&&ei>=0){h+=`<li class="era-row"><span class="era">${esc(ERAS[ei][2])}<small>${esc(ERAS[ei][3])}</small></span></li>`}era=ei;
 const hit=e[3].some(x=>ids.has(x));const x=TLX[e[1]];
 h+=`<li class="ev${hit?' hit':''}${e[5]?' ad':''}"><span class="y">${esc(tlLab(e))}</span><i></i><div><b>${esc(e[1])}</b>${e[5]?' <span class="at">発展</span>':''}<p>${esc(e[2])}${e[4]?` <cite data-ref="${e[4]}"></cite>`:''}</p>${(PHOTOS[e[1]]||[]).map(p=>`<figure class="tlph"><img src="${p.f}" alt="${esc(p.c)}" loading="lazy"><figcaption>${esc(p.c)}<small>${p.cr}</small></figcaption></figure>`).join('')}${x?`<details class="tlx-ld"><summary>課題・新規性・影響</summary>${tlDL(e,x)}</details>`:''}<div class="chips">${e[3].map(sChip).join('')}</div></div></li>`}
$('#tll').innerHTML=h;linkRefs()}
/* 研究分野別：行は出来事（時代順）、列は分野。線は描画後に行の位置を測って SVG で引く */
function renderTLX(ids){const LI=Object.fromEntries(TLANES.map((l,i)=>[l[0],i]));
 const ev=TLINE.filter(e=>TLX[e[1]]);
 let h=`<div class="tlx-key"><p class="tlx-kh">分野（列）</p><ul class="tlx-kl">${TLANES.map(l=>`<li><b>${esc(l[2])}</b>${esc(l[1])}</li>`).join('')}</ul><p class="tlx-kh">つながり（線）</p><ul class="tlx-kt">${Object.entries(TLTYPE).map(([k,t])=>`<li><svg viewBox="0 0 44 12" aria-hidden="true">${tlxStroke(k,'M2 6H40')}</svg><span><b>${t[0]}</b>${esc(t[1])}</span></li>`).join('')}</ul><p class="tlx-kn">線は、出典で確かめられたつながりに限って描く。出典のないつながりは描かない。列の線は分野の研究が続いていることを示し、ブームが終わっても途切れない。行を押すと、課題・新規性・影響と出典を表示します。</p></div>`;
 h+=`<div class="tlx-wrap"><div class="tlx-hd" aria-hidden="true"><span class="tlx-y"></span><span class="tlx-g">${TLANES.map(l=>`<b title="${esc(l[1])}">${esc(l[2])}</b>`).join('')}</span><span></span></div><svg class="tlx-svg" aria-hidden="true"></svg><ol class="tlx-ol">`;
 let era=-1;
 ev.forEach((e,k)=>{const x=TLX[e[1]];const ei=ERAS.findIndex(r=>e[0]>=r[0]&&e[0]<r[1]);
  if(ei!==era&&ei>=0)h+=`<li class="tlx-era"><span>${esc(ERAS[ei][2])}<small>${ERAS[ei][1]>2026?ERAS[ei][0]+'年〜':ERAS[ei][0]+'〜'+ERAS[ei][1]+'年ごろ'}（目安）</small></span></li>`;
  else if(ei!==era&&era>=0)h+=`<li class="tlx-era tlx-gap"><span>${esc(ERAS[era][2])}の後</span></li>`;
  era=ei;const hit=e[3].some(s=>ids.has(s));
  const ins=TLINKS.filter(l=>l[1]===e[1]),outs=TLINKS.filter(l=>l[0]===e[1]);
  h+=`<li class="tlx-ev${hit?' hit':''}${e[5]?' ad':''}${ei>=0?' tlx-b':''}" data-t="${esc(e[1])}" data-l="${LI[x.l]}"><button type="button" class="tlx-rb" aria-expanded="false" aria-controls="tlxd${k}"><span class="tlx-y">${esc(tlLab(e))}</span><span class="tlx-g"></span><span class="tlx-t"><b>${esc(e[1])}</b>${e[5]?'<span class="at">発展</span>':''}<small><span class="tlx-ln">${esc(TLANES[LI[x.l]][1])}${ins.length+outs.length?'・':''}</span>${ins.length+outs.length?`つながり${ins.length+outs.length}`:''}</small><span class="tlx-s">${esc(e[2])}</span></span></button><div class="tlx-d" id="tlxd${k}" hidden><p>${esc(e[2])}</p>${tlDL(e,x)}${ins.length+outs.length?`<p class="tlx-dh">つながり</p><ul class="tlx-dlk">${ins.map(l=>tlLinkLi(l,'in')).join('')}${outs.map(l=>tlLinkLi(l,'out')).join('')}</ul>`:''}<div class="chips">${e[3].map(sChip).join('')}</div></div></li>`});
 h+=`<li class="tlx-end"><span>各分野の研究は現在も続いている</span></li></ol></div>`;
 h+=`<details class="tlx-all"><summary>つながりの一覧（${TLINKS.length}件）</summary><ul>${TLINKS.map(l=>`<li><i class="tlx-sw tlx-${l[2]}" aria-hidden="true"></i>${esc(l[0])} → ${esc(l[1])}（${TLTYPE[l[2]][0]}）${l[4]?`。${esc(l[4])}`:''} ${tlCites(l[3])}</li>`).join('')}</ul></details>`;
 $('#tlxl').innerHTML=h}
/* 線の書式。組合せは黒の縁取りに黄色の芯の二重線 */
function tlxStroke(k,d,mk){const m=mk&&k!=='same'?` marker-end="url(#tlxa)"`:'';
 if(k==='comb')return `<path d="${d}" fill="none" stroke="#161616" stroke-width="5" stroke-linecap="round"${m}/><path d="${d}" fill="none" stroke="#ffd23f" stroke-width="2.4" stroke-linecap="round"/>`;
 if(k==='inf')return `<path d="${d}" fill="none" stroke="#161616" stroke-width="1.8" stroke-dasharray="6 4"${m}/>`;
 if(k==='same')return `<path d="${d}" fill="none" stroke="#8c8b86" stroke-width="2.2" stroke-dasharray="1 4.5" stroke-linecap="round"/>`;
 return `<path d="${d}" fill="none" stroke="#161616" stroke-width="2.4"${m}/>`}
function tlxDraw(){const wrap=$('#tlxl .tlx-wrap');if(!wrap||!wrap.offsetParent)return;const svg=wrap.querySelector('.tlx-svg');
 const W=wrap.getBoundingClientRect();const g0=wrap.querySelector('.tlx-ev .tlx-g');if(!g0)return;const G=g0.getBoundingClientRect();
 const LW=G.width/TLANES.length,gx=G.left-W.left,H=wrap.scrollHeight,R=LW<28?5:6;
 const lx=i=>gx+LW*(i+.5);
 const rows=[...wrap.querySelectorAll('.tlx-ev')];const pos={};
 for(const li of rows){const b=li.querySelector('.tlx-rb').getBoundingClientRect();pos[li.dataset.t]={x:lx(+li.dataset.l),y:b.top-W.top+Math.min(b.height/2,20),l:+li.dataset.l,li}}
 const end=wrap.querySelector('.tlx-end').getBoundingClientRect().top-W.top+10;
 let s=`<defs><marker id="tlxa" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="${R<6?8:9}" markerHeight="${R<6?8:9}" orient="auto"><path d="M0 0L10 5L0 10z" fill="#161616"/></marker></defs>`;
 /* 列の線：分野の最初の出来事から下端まで */
 TLANES.forEach((l,i)=>{const ys=Object.values(pos).filter(p=>p.l===i).map(p=>p.y);if(!ys.length)return;const y0=Math.min(...ys);s+=`<path d="M${lx(i)} ${y0}V${end}" stroke="#c9c8c3" stroke-width="3.5" stroke-linecap="round"/><path d="M${lx(i)-4} ${end-5}L${lx(i)} ${end+1}L${lx(i)+4} ${end-5}" fill="none" stroke="#c9c8c3" stroke-width="2.2"/>`});
 /* つながり：列が違えば、出発の列の脇を下りて、到着の行で横から入る。同じ列なら右へふくらむ弧 */
 const used={};let lines='';
 for(const l of [...TLINKS].sort((a,b)=>pos[a[0]].y-pos[b[0]].y)){const a=pos[l[0]],b=pos[l[1]];if(!a||!b)continue;let d;
  const trk=key=>{const occ=used[key]||(used[key]=[]);let t=0;while(occ.some(o=>o.t===t&&!(o.y1<=a.y||o.y0>=b.y)))t++;occ.push({t,y0:a.y,y1:b.y});return t};
  if(a.l===b.l){const t=trk(a.l+':1'),o=LW*(.3+.14*(t%3)),c=Math.min(16,(b.y-a.y)/2);d=`M${a.x+R*.7} ${a.y+R*.7}Q${a.x+o} ${a.y+R} ${a.x+o} ${a.y+c}V${b.y-c}Q${b.x+o} ${b.y-R} ${b.x+R*.7} ${b.y-R*.7}`}
  else{const sg=b.l>a.l?1:-1,t=trk(a.l+':'+sg);
   const o=sg*LW*(.3+.14*(t%3)),tx=a.x+o,ex=b.x-sg*(R+1.5),dy=b.y-a.y,c=Math.min(26,dy/2);
   d=dy>2*c+4?`M${a.x+sg*R*.7} ${a.y+R*.7}Q${tx} ${a.y+R} ${tx} ${a.y+c}V${b.y-c}C${tx} ${b.y-c*.25} ${ex-sg*12} ${b.y} ${ex} ${b.y}`:`M${a.x+sg*R*.7} ${a.y+R*.7}C${tx} ${a.y+dy*.5} ${ex-sg*12} ${b.y} ${ex} ${b.y}`}
  lines+=tlxStroke(l[2],d,1)}
 s+=lines;
 for(const p of Object.values(pos)){const li=p.li,ad=li.classList.contains('ad'),hit=li.classList.contains('hit'),op=li.classList.contains('open');
  s+=`<circle cx="${p.x}" cy="${p.y}" r="${op?R+2:R}" fill="${hit||op?'#ffd23f':'#fff'}" stroke="#161616" stroke-width="2.2"${ad?' stroke-dasharray="2.6 2"':''}/>`}
 svg.setAttribute('width',W.width);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W.width} ${H}`);svg.innerHTML=s}
$('#tlsel').addEventListener('change',()=>{renderTL();requestAnimationFrame(()=>{if(tlView==='lane')tlxDraw();tlScrollHit()})});
$('#tlx').addEventListener('click',closeTL);
$('#tlm').addEventListener('click',e=>{if(e.target.id==='tlm')closeTL()});
$('#btl').addEventListener('click',()=>{if(!$('#tlm').hidden){closeTL();return}const r=($('#run').dataset.ch||'').match(/第(\d+)章/);openTL(r?CHL[+r[1]-1]:'')});

/* ---------- 段階表示 ---------- */
const ORDER=S.map(s=>s.id);
const store={get(k,d){try{const v=localStorage.getItem('gkt-'+k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('gkt-'+k,v)}catch(e){}}};
let study=store.get('study','0')==='1',readN=Math.min(ORDER.length,+store.get('read','0')||0);
const isLocked=id=>study&&ORDER.indexOf(id)>readN;
function applyStudy(){
H.classList.toggle('study',study);
$('#bstudy').setAttribute('aria-pressed',study);
for(const a of $$('.node')){a.classList.toggle('locked',ORDER.indexOf(a.dataset.s)>readN);const db=$('.donebar',a);if(db)db.remove()}
for(const c of $$('#chapters .chapter')){const first=$('.node',c);c.classList.toggle('locked',!!first&&first.classList.contains('locked'))}
for(const g of $$('#metro .ms')){g.classList.toggle('lock',isLocked(g.dataset.go));g.classList.toggle('cur',study&&g.dataset.go===ORDER[readN])}
for(const t of $$('#toclist .tsec'))t.classList.toggle('lock',isLocked(t.dataset.go));
const cur=ORDER[readN];
if(study&&cur){const a=$('#s-'+cur);const left=ORDER.length-readN-1;const d=document.createElement('div');d.className='donebar';
 d.innerHTML=`この節を読み終えたら押してください。${left?`次の節（${SECN[ORDER[readN+1]]} ${esc(SM[ORDER[readN+1]].t)}）が開きます。`:'これで全55節を読み終えます。'}<br><button class="btn" data-done="${cur}">読んだ。次へ進む</button><small>段階表示：${readN}／${ORDER.length}節を読了</small>`;a.append(d)}
relayout();
}
function markRead(id){if(ORDER[readN]!==id)return;readN=Math.min(ORDER.length,readN+1);store.set('read',readN);applyStudy();const nx=ORDER[readN];if(nx)requestAnimationFrame(()=>reveal($('#s-'+nx)));else toast('全55節を読み終えました。段階表示を切ると、すべての節を通して読めます。')}
let tt=0;function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3200)}

/* ---------- 見開き表示 ---------- */
const book=$('#book'),flow=$('#flow');
let paged=false,cpp=2,K=0,NS=1,STEP=1,COLW=1,GAP=64,runs=[];
let foldKey='';
function segs(){return [...flow.children].flatMap(c=>c.id==='chapters'?[...c.children]:[c])}
/* 段階的な組版。起動時は開く位置の章だけを組み、ほかの章（LZ）は表示しない（class lz＝display:none）。
   表示した後、手が空いた時間に1章ずつ表示して組む。章の箱は contain:size layout なので、1章を足しても、ほかの章のレイアウトは計算し直されない。
   RS：measure が組む章の集合（null＝表示しているすべての章）。章の中の要素だけを調べ、ほかの章には書き込まない */
let LZ=new Set(),RS=null,KNOWN=Infinity;
const segOf=e=>(e.closest&&e.closest('#chapters>*'))||(e.closest&&e.closest('#flow>*'));
const chR=()=>{const c=$('#chapters');return c?[...c.children].filter(g=>!RS||RS.has(g)):[]};
const $$R=sel=>chR().flatMap(g=>g.matches(sel)?[g,...g.querySelectorAll(sel)]:[...g.querySelectorAll(sel)]);
/* 組版：判型と版面を決める。
   版面（本文の領域）は「字詰め N 字 × 行数 L 行」の箱組とし、幅は文字サイズ Q の整数倍、高さは行送り LH の整数倍にする。
   余白は天・地・ノド・小口の最小値を決め、整数に丸めた端数を、横は小口、縦は天と地に等分して足す。
   柱は天、ノンブルは地に置き、どちらもページの小口側にそろえる。
   注釈（メモ）を書く欄：見開き表示では小口側に縦長の欄を取る。本文が MINC 字に満たなくなる幅では、版面の下に線を引いて ML 行分の欄を取る。
   欄の罫線は本文の行送りにそろえる。 */
/* 本文は9pt（12px）、行間は文字サイズの約70%。行送り＝12×1.7＝20.4pxを、行の格子にそろえるため20pxにする */
/* Q1：1ページ表示の本文の文字の大きさ。小口側に注釈の欄を置くため、11pxに下げる */
/* PW・SH：スマホで組む1ページの幅と高さ（パソコンの1ページとほぼ同じ。1440×900 の画面で幅677px・高さ776px） */
const TYPO={PW:680,SH:780,Q:12,Q1:11,LH:20,MINC:26,MINC1:18,two:{ten:34,chi:38,nodo:44,ko:44,edge:22,mgap:18,ml:3},one:{ten:24,chi:6,nodo:18,ko:18,edge:6,mgap:8,ml:2}};
let GEO=null;window.__geo=()=>({COLW,GAP,GEO,cpp,K});
function geom(){
H.classList.toggle('one',innerWidth<900);
cpp=H.classList.contains('one')?1:2;const one=cpp===1;
const fr=$('.frame');
/* 縮小表示（zm）：1ページを PW×SH で組み、画面の幅と高さに収まる率 z で縮小する。zoom の使えないブラウザでは従来の1ページ表示にする */
const zm=one&&CSS.supports('zoom','0.5');H.classList.toggle('zm',zm);
/* 縮小率は画面の幅と高さ（.frame は上48px・下58px を空ける）から計算する。組版の結果を読まないので、本全体のレイアウトを待たない */
/* 縮小表示（スマホ）のページは、幅と高さの比を 1:√2（A判・B判の紙と同じ）に固定する。画面の幅と高さの両方に収まる率で縮小する */
let z=1,FW0=0,FH0=0,SHZ=TYPO.SH;if(zm){const rw=document.documentElement.clientWidth,rh=innerHeight-106;SHZ=Math.round(TYPO.PW*Math.SQRT2);z=Math.min(1,rw/(TYPO.PW+16),rh/(SHZ+16));FW0=rw/z;FH0=rh/z}
if(fr.style.getPropertyValue('--z')!==String(z))fr.style.setProperty('--z',z);ZF=zm&&ZS&&z<.999?z:1;
const pc=!one||zm,FW=zm?FW0:fr.clientWidth,FH=zm?FH0:fr.clientHeight,LH=TYPO.LH,Q=pc?TYPO.Q:TYPO.Q1,M=pc?TYPO.two:TYPO.one;
let so=zm?Math.floor((FW-TYPO.PW)/2):one?10:Math.round(Math.min(48,Math.max(16,innerWidth*.03-8))),sy=zm?Math.floor((FH-SHZ)/2):one?8:10,sb=zm?FH-SHZ-sy:8;const sg=one?0:16;
let pw=zm?TYPO.PW:Math.floor((FW-2*so-sg)/cpp),sh=FH-sy-sb;
/* どの表示でも、1ページの幅と高さの比を 1:√2（約0.707）にする。画面に収まる最大の大きさにして、余りは左右または上下に均等に空ける */
if(!zm){const w=Math.min(pw,Math.floor(sh/Math.SQRT2)),h=Math.round(w*Math.SQRT2);so=Math.floor((FW-cpp*w-sg)/2);sy=sy+Math.floor((sh-h)/2);pw=w;sh=h}
/* 小口側の欄の幅。本文が MINC 字以上残るときだけ使う */
/* 注釈の欄は使わない（メモ欄は置かない）。空いた幅は本文と図に回す */
let MW=0,side=false;
/* 注釈と本文の間を mgap より XG だけ広げる。広げた分は注釈の欄の幅から引き、本文の字数は変えない */
const XG=pc?10:4;
/* 傍注の欄：見開き表示で、本文がMINC字以上残るときだけ小口側に置く。幅は100〜160px */
if(pc){const av=pw-M.nodo-M.edge-M.mgap,n=Math.min(40,Math.floor((av-100)/Q));if(n>=TYPO.MINC){side=true;MW=Math.min(160,Math.floor(av-n*Q))-XG}}
/* 1ページ表示（スマホ）でも、見開きの左ページと同じく外側（左）に注釈の欄を置く。幅は84〜110px */
else{const av=pw-M.nodo-M.edge-M.mgap,n=Math.min(40,Math.floor((av-84)/Q));if(n>=TYPO.MINC1){side=true;MW=Math.min(110,Math.floor(av-n*Q))-XG}}
/* 1ページ表示では、ノンブルを柱の行に並べ、地には注釈の欄だけを置く。高さの低い画面では欄を1行にする */
const ML=0,MH=ML?ML*LH+(pc?14:8):0,koMin=side?M.edge+MW+M.mgap+XG:M.ko;
/* 1行の字数は36字までにする。長すぎる行は読みにくいため。36字のとき本文の幅は540pxで、図は原寸（viewBox の幅540）で載る */
/* 1行の字数は最大40字（JLReq：横組の行長は最大40字くらい） */const N=Math.min(40,Math.max(12,Math.floor((pw-M.nodo-koMin)/Q)));COLW=N*Q;
const rx=pw-M.nodo-koMin-COLW;let ko,nodo;if(one){ko=koMin+Math.floor(rx/2);nodo=pw-COLW-ko}else{nodo=M.nodo+Math.floor(rx/2);ko=pw-COLW-nodo}
const L=Math.max(8,Math.floor((sh-M.ten-M.chi-MH)/LH)),ph=L*LH,ten=M.ten+Math.floor((sh-M.ten-M.chi-MH-ph)/2),chi=sh-ph-ten;
GAP=one?2*ko:2*nodo+sg;
const bx=so+ko,by=sy+ten,bw=cpp*COLW+(cpp-1)*GAP;STEP=bw+GAP;
/* 小口側の端：欄があれば用紙の端から edge の位置、なければ版面の端 */
const oL=side?so+M.edge:bx,oR=side?FW-(so+cpp*pw+(cpp-1)*sg)+M.edge:FW-(bx+bw);
GEO={N,L,ten,chi,nodo,ko,pw,sh,so,sy,sg,bx,by,bw,FW,oL,oR,side,MW,ML};
const v={'--sx':so,'--sy':sy,'--pw':pw,'--sh':sh,'--sg':sg,'--bx':bx,'--by':by,'--bw':bw,'--bh':ph};for(const k in v)fr.style.setProperty(k,v[k]+'px');
/* 柱は版面の上端から1行分上、ノンブルは地の中央（下に欄があるときは欄の下）に置く */
const ht=sy+Math.max(pc?8:5,ten-(pc?30:24)),mt0=by+ph+(pc?14:8),nt=ML?Math.round(mt0+ML*LH+(sy+sh-(mt0+ML*LH)-16)/2):by+ph+Math.round((chi-16)/2);
for(const e of $$('.paper .hsr,.paper .pno'))e.style.top=(e.classList.contains('hsr')?ht:nt)+'px';
for(const e of $$('.paper .hsr.l,.paper .pno.l')){e.style.left=oL+'px';e.style.right='auto';e.style.textAlign='left'}
for(const e of $$('.paper .hsr.r,.paper .pno.r')){e.style.right=oR+'px';e.style.left='auto';e.style.textAlign='right'}
for(const e of $$('.paper .hsr'))e.style.maxWidth=(COLW+MW+(side?M.mgap+XG:0))+'px';
/* 注釈の欄 */
const mm=$$('.paper .memo');fr.classList.toggle('mside',side);fr.classList.toggle('mbot',!!ML);
mm.forEach((e,i)=>{const st=e.style;if(side){st.top=by+'px';st.height=ph+'px';st.width=MW+'px';if(i===0){st.left=oL+'px';st.right='auto'}else{st.right=oR+'px';st.left='auto'}}
 else{st.top=mt0+'px';st.height=(ML*LH)+'px';st.width=COLW+'px';if(i===0){st.left=bx+'px';st.right='auto'}else{st.left=(bx+COLW+GAP)+'px';st.right='auto'}}});
const fn=$('#fnext');fn.style.top=(nt-6)+'px';
flow.style.setProperty('--ph',ph+'px');flow.style.setProperty('--colw',COLW+'px');flow.style.setProperty('--cg',GAP+'px');return ph}
/* 各章の1ページ目（見出し・導入・シラバス・年表）を1ページに収める。
   収まらなければ、(1) シラバスを折りたたむ、(2) 年表を2段にする、の順に詰める。 */
function fitOpen(ph){
const chs=$$('#chapters > .chapter');if(!chs.length)return;
for(const c of chs){const ld=c.querySelector(':scope>.lead2.after'),hd=c.querySelector(':scope>.chap');if(ld&&hd){ld.classList.toggle('after',false);hd.after(ld)}}
const cs=getComputedStyle(chs[0]);const lim=ph-parseFloat(cs.paddingTop||0)-parseFloat(cs.paddingBottom||0)-4;
const m=document.createElement('div');m.className='symeas';m.style.width=COLW+'px';book.append(m);
const clean=t=>{if(!t)return;for(const li of t.querySelectorAll('li.cut'))li.classList.toggle('cut',false);const mo=t.querySelector('.ctlmore');if(mo)mo.replaceWith()};
const ws=chs.map(c=>{const w=document.createElement('div');w.className='chapter symw';for(const e of c.children){if(e.classList.contains('node'))break;const k=e.cloneNode(true);k.classList.toggle('fold',false);k.classList.toggle('cmp',false);k.classList.toggle('tight',false);k.classList.toggle('mini',false);if(k.classList.contains('ctl'))clean(k);w.append(k)}m.append(w);return w});
const lv=chs.map(()=>0),cut=chs.map(()=>0);
/* (1) シラバスを折りたたむ (2) 年表を2段にする */
const STEPS=[['.syl','fold'],['.ctl','cmp'],['.syl','tight'],['.syl','mini'],['.lead2','after']];
for(let step=0;step<STEPS.length;step++){const hs=ws.map(w=>w.getBoundingClientRect().height);let ch=false;
 ws.forEach((w,i)=>{if(lv[i]===step&&hs[i]>lim){lv[i]=step+1;ch=true;if(STEPS[step][1]==='cmp'&&COLW<520)return;const t=w.querySelector(STEPS[step][0]);if(t){t.classList.add(STEPS[step][1]);if(STEPS[step][1]==='after'){const ct=w.querySelector('.ctl');if(ct)ct.after(t)}}}});if(!ch)break}
/* (3) それでも収まらなければ、年表の古い順に収まる件数だけ載せ、残りは「ほか n 件」とする */
ws.forEach((w,i)=>{const t=w.querySelector('.ctl');if(!t||w.getBoundingClientRect().height<=lim)return;
 const lis=[...t.querySelectorAll('ol>li')];const mo=document.createElement('p');mo.className='ctlmore';t.querySelector('ol').after(mo);
 let n=0;const two=t.classList.contains('cmp');while(n<lis.length-1&&w.getBoundingClientRect().height>lim){n+=two?2:1;for(let j=lis.length-n;j<lis.length;j++)if(lis[j])lis[j].classList.add('cut');mo.textContent=`ほか${n}件（押すと年表の全体を表示）`}
 cut[i]=Math.min(n,lis.length)});
/* 表：1ページに収まらなければ、文字と余白を3段階で小さくする。それでも収まらない表だけ、ページをまたいで組む */
const tbs=$$('#chapters figure.tb');
/* 実際と同じ入れ子（章→節→本文→…）の空の箱を作り、その中で測る。字下げなどで幅が変わるため */
const shell=f=>{let inner=null,root=null;const an=[];for(let e=f.parentElement;e&&e.parentElement&&e.parentElement.id!=='chapters';e=e.parentElement)an.push(e);const ch=f.closest('#chapters > *');if(ch)an.push(ch);
 for(const e of an.reverse()){const s=e.cloneNode(false);s.removeAttribute('id');s.style.cssText='';s.classList.toggle('locked',false);if(!root)root=s;else inner.append(s);inner=s}
 if(root){root.classList.add('symw');m.append(root)}return inner||m};
const TC=['tc1','tc2','tc3','tc4'];const tk=tbs.map(f=>{const k=f.cloneNode(true);for(const c of [...TC,'tcx'])k.classList.toggle(c,false);shell(f).append(k);return k});const tl=tbs.map(()=>0);
for(let st=0;st<=TC.length;st++){const hs=tk.map(k=>k.getBoundingClientRect().height);let ch=false;tk.forEach((k,i)=>{if(tl[i]===st&&hs[i]>lim){tl[i]=st+1;ch=true;if(st<TC.length)k.classList.add(TC[st])}});if(!ch)break}
tbs.forEach((f,i)=>{TC.forEach((c,j)=>f.classList.toggle(c,tl[i]===j+1));f.classList.toggle('tcx',tl[i]>TC.length);if(tl[i]>=4)f.classList.add('tc3');if(tl[i]>TC.length)f.classList.add('tc4')});
m.replaceWith();
chs.forEach((c,i)=>{const y=c.querySelector(':scope>.syl'),t=c.querySelector(':scope>.ctl');if(y){y.classList.toggle('fold',lv[i]>=1);y.classList.toggle('tight',lv[i]>=3);y.classList.toggle('mini',lv[i]>=4)}
 const ld=c.querySelector(':scope>.lead2');if(ld&&lv[i]>=5&&t){ld.classList.add('after');t.after(ld)}
 if(t){t.classList.toggle('cmp',lv[i]>=2&&COLW>=520);clean(t);if(cut[i]){const lis=[...t.querySelectorAll('ol>li')];for(let j=lis.length-cut[i];j<lis.length;j++)lis[j].classList.add('cut');const mo=document.createElement('p');mo.className='ctlmore';mo.textContent=`ほか${cut[i]}件（押すと年表の全体を表示）`;t.querySelector('ol').after(mo)}}});
}
/* 複製で測った高さと実際の組版の高さがずれる表（数式を含む表など）があるため、実際の高さで確かめて段階を上げる */
function fixTb(ph){const c0=$('#chapters > .chapter');if(!c0)return;const cs=getComputedStyle(c0);const lim=ph-parseFloat(cs.paddingTop||0)-parseFloat(cs.paddingBottom||0)-4;const TC=['tc1','tc2','tc3','tc4'];
for(let it=0;it<4;it++){let ch=false;for(const f of $$R('figure.tb:not(.tcx)')){if(!f.getClientRects().length)continue;const h=Math.max(f.getBoundingClientRect().height,f.scrollHeight);if(h<=lim&&f.getClientRects().length<2)continue;const lv=TC.reduce((a,c,j)=>f.classList.contains(c)?j+1:a,0);
 for(const c of TC)f.classList.toggle(c,false);if(lv>=TC.length){f.classList.add('tc3','tc4','tcx')}else{f.classList.add(TC[lv]);if(TC[lv]==='tc4')f.classList.add('tc3')}ch=true}if(!ch)break}}
/* 図を、直前の本文と同じページに置く。
   図が次のページへ送られた場合は、組み直す前の座標から置き場所を計算する。
   (1) 縮小率80%以上で収まるなら、図を縮める。
   (2) 直前の本文（箇条書きなら項目の切れ目）のうち、図が収まる最も後ろの位置へ図を移す。箇条書きはそこで2つに分ける。
   (3) 縮小率60%まで縮めて収まるなら、図を縮める。
   (4) 大きな図は、ページ末尾にある直前の本文の短い部分（段の高さの50%以下で、図と一緒に次のページに収まる高さ）を図の後ろへ回す。次のページの先頭が「図→本文の続き」になる。
       回す部分が見出しの直後から始まる場合は、見出しごと次のページへ送る（見出しだけがページ末尾に残るのを防ぐ）。
   移す前の位置は、表示しない目印（i.fhome）で覚えておく。画面の大きさが変わったときだけ、すべて元に戻してから計算し直す */
const FIGQ='#chapters figure.il,#chapters figure.tb,#chapters figure.ph';let figKey='',flowMO=null;
/* 分けた箇条書きを元に戻す。さらに分けた後ろ側（_kids）を先に戻してから、元の箇条書きへ項目を返す */
function unsplitU(u){for(const k of u._kids||[])unsplitU(k);u._kids=[];if(u.isConnected&&u._from){const o=u._from;while(u.firstChild)o.append(u.firstChild);u.replaceWith()}}
function unsplit(f){const u=f._split;if(u){unsplitU(u);f._split=null}if(f._brk){f._brk.classList.remove('fbrk');f._brk=null}}
function homeFigs(){figKey='';for(const f of $$(FIGQ)){if(f.parentElement.closest('figure'))continue;
 if(!f._home){const h=document.createElement('i');h.className='fhome';h.hidden=true;f.before(h);f._home=h}else if(f._home.nextElementSibling!==f)f._home.after(f);
 unsplit(f);delete f.dataset.fp;const s=f.classList.contains('il')?f.querySelector(':scope>svg'):null;if(s)s.style.maxHeight=''}}
/* full：組版が変わった（画面の大きさ、文字、数式）ので、すべて元に戻してから計算する。
   それ以外は、まだ調べていない図（段階表示で新しく開いた節など）だけを調べる */
/* 箱組の行そろえ：本文の行を、版面の上端から行送り LH の整数倍の位置に置く。
   1. 章の中の要素の上下のマージンを LH の整数倍に丸める（CSS 変数 --gmt/--gmb）。
   2. 見出し・図・囲み・箇条の項目など（SNAPQ）の高さを、下の余白 --gsn を足して LH の整数倍にする。
      内側の要素から順に足した量を、外側の要素の高さの計算に加える。
   本文の行の高さは LH なので、1と2がそろうと、どのページでも行が同じ位置に並ぶ。表示を切り替えると CSS が外れ、元の組みに戻る。 */
const SNAPQ='ul.gl,ol.gl,li,figure,aside,h2,h3,h4,h5,p,dl,hr,.katex-display,.chend,.lead2,.syl,.ctl,.xf',ATOMQ='figure,aside,table,svg,.katex,.syl,.ctl,.xf,.chend,.panel,.lead2',CONTQ='ul,ol,section,article,div';
let SNAP=null;
function snapGrid(figOnly){const LH=TYPO.LH,root=$('#chapters');if(!root)return;
 /* SNAP：章ごとの、行にそろえる要素の一覧（Map 章→要素）。表示していない章（LZ）は、表示したときに作る */
 if(!SNAP)SNAP=new Map();const gs=chR().filter(g=>g.getClientRects().length);
 /* 図の配置（placeFigs）のあとは、縮めた図だけを計算し直す。全体を計算し直すと改ページの位置が変わり、図と本文が離れるため */
 if(figOnly&&gs.every(g=>SNAP.has(g))){const fs=gs.flatMap(g=>SNAP.get(g)).filter(e=>e.tagName==='FIGURE'&&e.querySelector('svg[style*="max-height"],img[style*="max-height"]'));for(const e of fs)e.style.setProperty('--gsn','0px');
  const hs=fs.map(e=>{let h=0;for(const r of e.getClientRects())h+=r.height;return h});fs.forEach((e,i)=>{const h=hs[i];let d=(LH-h%LH)%LH;if(d<.5||d>LH-.5||(GEO&&h+d>GEO.L*LH-1))d=0;e.style.setProperty('--gsn',d.toFixed(2)+'px')});figGap(LH);return}
 const NG=gs.filter(g=>!SNAP.has(g));
 /* 一番左の箇条（.gl）：項目どうしの間を 6px 空ける（行の格子から外れる）。箇条全体の高さを LH の整数倍にして、箇条の後の行を格子に戻す */
 for(const g of NG)for(const u of g.querySelectorAll('.tx .bl'))u.classList.toggle('gl',!u.parentElement.closest('li'));
 if(NG.length){const Q=SNAPQ+','+CONTQ;let L=[];for(const g of NG)for(const e of (g.matches(Q)?[g,...g.querySelectorAll(Q)]:g.querySelectorAll(Q))){const a=e.parentElement.closest(ATOMQ);if(a&&a!==e)continue;if(e.closest('.chapter>.chap,.chapter>.lead2,.chapter>.syl,.chapter>.ctl'))continue;
   e._sg=g;L.push(e)}
  /* 先に全要素の値を読み、あとでまとめて書く（読み書きを交互にすると、そのたびにスタイルの再計算が起きる） */
  /* 上のマージンは四捨五入（囲みは切り上げ）、下のマージンは切り捨てる。下の端数は --gsn の余白で行にそろえるため、切り上げると空きが重なって増える */
  const f=(m,g)=>g(parseFloat(m)/LH)*LH;const V=L.map(e=>{const cs=getComputedStyle(e);return cs.position==='absolute'||cs.position==='fixed'?null:[e.tagName==='LI'&&e.parentElement.classList.contains('gl')&&e.previousElementSibling?parseFloat(cs.marginTop):f(cs.marginTop,e.tagName==='ASIDE'?Math.ceil:Math.round),f(cs.marginBottom,Math.floor),cs.paddingBottom]});
  L=L.filter((e,i)=>{const v=V[i];if(!v)return false;e.style.setProperty('--gmt',v[0]+'px');e.style.setProperty('--gmb',v[1]+'px');e.style.setProperty('--gpb',v[2]);e.classList.add('gs');return true}).filter(e=>e.matches(SNAPQ));
  /* 内側から順に処理するため、入れ子の深い順に並べる */
  const dep=e=>{let d=0,x=e.parentElement;while(x&&x!==root){if(x.classList.contains('gs')&&x.matches(SNAPQ))d++;x=x.parentElement}return d};
  for(const e of L){e._gd=dep(e);let x=e.parentElement;while(x&&x!==root&&!(x.classList.contains('gs')&&x.matches(SNAPQ)))x=x.parentElement;e._gp=x&&x!==root?x:null}
  for(const g of NG)SNAP.set(g,L.filter(e=>e._sg===g).sort((a,b)=>b._gd-a._gd))}
 const E=gs.flatMap(g=>SNAP.get(g)||[]);
 for(const e of E)e.style.setProperty('--gsn','0px');
 const H=new Map();for(const e of E){let h=0;for(const r of e.getClientRects())h+=r.height;H.set(e,h)}
 const FG=figGapPre();
 const add=new Map();for(const e of E){const h=H.get(e)+(add.get(e)||0);if(!h){continue}let d=(LH-h%LH)%LH;if(d<.5||d>LH-.5)d=0;/* 1ページ近い高さの図表は、余白を足すと版面からはみ出して分かれるため、足さない（次の要素は次のページの先頭から始まる） */if(GEO&&h+d>GEO.L*LH-1)d=0;
  if(d)e.style.setProperty('--gsn',d.toFixed(2)+'px');if(e._gp)add.set(e._gp,(add.get(e._gp)||0)+(add.get(e)||0)+d)}
 figGap(LH,FG)}
/* 図の下の空き。図の高さを行にそろえる余白（--gsn）と次の要素の上マージン（1行）が重なると、空きが2行近くになる。
   そろえる余白が十分なら次の要素の上マージンを0にし、少なければ1行にする。どちらも行の整数倍なので、行の位置はそろったままである */
/* figGap が使う値（見える隣の要素、図の内側の上の余白）を、snapGrid が高さを読むのと同じ時点で読んでおく。
   余白を書き込んだ後に読むと、本全体のレイアウトがもう1回起きるため */
function figGapPre(){const vis=new Set(),off=new Map();for(const f of $$R('figure.gs')){if(!f.matches('.il,.tb'))continue;
 for(let n=f.nextElementSibling;n;n=n.nextElementSibling)if(n.getClientRects().length){vis.add(n);break}
 for(let n=f.previousElementSibling;n;n=n.previousElementSibling)if(n.getClientRects().length){vis.add(n);break}
 const c=f.matches('.il')?f.firstElementChild:null;if(c&&c.tagName==='svg'){try{const bb=c.getBBox(),vb=c.viewBox.baseVal,h=c.getBoundingClientRect().height;if(vb&&vb.height&&h)off.set(f,(bb.y-vb.y)/vb.height*h)}catch(e){}}}
 return {vis,off}}
function figGap(LH,FG){FG=FG||figGapPre();for(const e of $$R('.fga')){e.classList.remove('fga');e.style.removeProperty('--fgm')}
 const P=[];for(const f of $$R('figure.gs')){if(!f.matches('.il,.tb'))continue;let n=f.nextElementSibling;while(n&&!FG.vis.has(n))n=n.nextElementSibling;if(!n||n.matches('h1,h2,h3,h4,h5,section,article,.chend,.segend,.fbrk,.hbrk'))continue;
  const mt=parseFloat(getComputedStyle(n).marginTop);if(mt>LH+.5)continue;const g=parseFloat(f.style.getPropertyValue('--gsn'))||0;const m=g>=(n.matches('aside,figure,table,.katex-display')?12:6)?0:LH;if(Math.abs(m-mt)>.5)P.push([n,m])}
 /* 本文から図へ入るときの空き。図の上マージン（1行）に、図の内側の上の余白が加わる。内側の余白が十分なら上マージンを0にする */
 const Q=new Set(P.map(x=>x[0]));for(const f of $$R('figure.il.gs')){if(Q.has(f))continue;let n=f.previousElementSibling;while(n&&!FG.vis.has(n))n=n.previousElementSibling;if(!n||!n.matches('p,ul,ol,aside,dl'))continue;
  const mt=parseFloat(getComputedStyle(f).marginTop);if(mt<.5||mt>LH+.5)continue;const c=f.firstElementChild;if(!c||c.tagName!=='svg')continue;const off=FG.off.get(f)||0;
  if(off>=(n.matches('aside')?12:6))P.push([f,0])}
 for(const [n,m] of P){n.classList.add('fga');n.style.setProperty('--fgm',m+'px')}}
/* 見出しだけがページの最後に残ったら、見出しを次のページの先頭へ送る（泣き別れを防ぐ）。
   見出しが節の最初の要素なら、節ごと送る。2回まで繰り返す（送った結果、別の見出しが残ることがある） */
/* 発展の囲みの点の影（::after）は、枠の右下へ6pxはみ出す。枠が段の下端で終わると、はみ出した点が次のページの先頭へ送られ、
   次のページの見出しに重なる。段の下端から8px以内で終わる囲みには adve を付け、影の下側のはみ出しをなくす */
function advEnd(){const A=$$R('aside.adv'),C=new Map();const R=A.map(a=>{const c=a.closest('section.chapter');const r=a.getClientRects();if(!c||!r.length)return false;
  if(!C.has(c)){const cr=c.getBoundingClientRect();C.set(c,cr.bottom-(parseFloat(getComputedStyle(c).paddingBottom)||0))}return C.get(c)-r[r.length-1].bottom<8});
 A.forEach((a,i)=>a.classList.toggle('adve',R[i]))}
function orphanHeads(){const U=COLW+GAP,bl=book.getBoundingClientRect().left+0,pgx=r=>Math.floor((r.left-bl+book.scrollLeft+2)/U);
 for(let it=0;it<3;it++){let n=0;for(const h of $$R('h3,h4,h5,p.sh')){const r=h.getClientRects();if(!r.length)continue;
  let x=h.nextElementSibling;while(x&&!x.getClientRects().length)x=x.nextElementSibling;if(!x)continue;const q=x.getClientRects()[0];
  if(pgx(q)!==pgx(r[r.length-1])){
   /* 見出しの直後に、前へ動かした図がある場合は、図を元の位置（本文の後ろ）へ戻す。見出しと本文が同じページに残る */
   {const sec=h.closest('section.ob,article.node')||h.parentElement;const mv=[...sec.querySelectorAll('figure')].filter(f=>f._home&&f.dataset.fp!=='d'&&f._home.nextElementSibling!==f&&h.compareDocumentPosition(f._home)&Node.DOCUMENT_POSITION_FOLLOWING);
    if(mv.length){for(const f of mv){f._home.after(f);unsplit(f);delete f.dataset.fp}n++;continue}}
   const t=h.previousElementSibling?h:(h.parentElement.matches('section.ob,article.node')?h.parentElement:h);if(!t.classList.contains('hbrk')){t.classList.add('hbrk');n++}}}
  if(!n)break}}
const FIGFILL=false;
function placeFigs(ph,full){const key=ph+'x'+COLW+'x'+cpp;if(full||key!==figKey){homeFigs();figKey=key}
const c0=$('#chapters > .chapter');if(!c0)return;const cs=getComputedStyle(c0);const pt=parseFloat(cs.paddingTop||0),colH=ph-pt-parseFloat(cs.paddingBottom||0);
/* ページ番号は「章の中の段の番号＋章の開始ページ」で数える。章の開始位置がページ幅の倍数にそろう前でも正しく数えるため */
/* 判定の単位は見開きでなく1ページ（1段）。見開き表示でも、図は説明する本文と同じページに置く */
const U=COLW+GAP;let gl=0,col0=0;const pg=r=>col0+Math.floor((r.left-gl+2)/U);
const vis=e=>e&&e.getClientRects().length>0;const prevOf=e=>{let p=e.previousElementSibling;while(p&&!vis(p))p=p.previousElementSibling;return p};
const isH=e=>!!e&&/^H[1-6]$/.test(e.tagName);
const bad=p=>!p||isH(p)||/^(SECTION|FIGURE)$/.test(p.tagName)||/\b(lead2|syl|ctl)\b/.test(p.className);
const last=e=>{const r=e.getClientRects();return r[r.length-1]};
const one=f=>{const r=f.getClientRects();return r.length===1?pg(r[0]):-1};
const with_=(f,P)=>{const s=one(f);return s>=0&&[...P.getClientRects()].some(r=>pg(r)===s)};
/* 図 f を要素 x の直前へ移す。x が箇条書きの項目なら、箇条書きをそこで2つに分ける */
const put=(f,x)=>{if(x.tagName==='LI'){const ul=x.parentElement,u=ul.cloneNode(false);u.removeAttribute('id');u.classList.add('fsplit');u._from=ul;u._kids=[];if(ul._kids)ul._kids.push(u);
  if(ul.tagName==='OL'){const b0=+((ul.style.counterReset||'').match(/o (\d+)/)||[0,0])[1];u.style.counterReset='o '+(b0+[...ul.children].filter(c=>c.tagName==='LI').indexOf(x))}
  let k=x;while(k){const nx=k.nextSibling;u.append(k);k=nx}ul.after(u);u.before(f);f._split=u}else x.before(f)};
const back=f=>{f._home.after(f);unsplit(f)};
/* 図の後ろに回る本文が「次の表」「下の図」などと前方を指すなら、その位置へは移さない */
const FWD=/(次|以下|下)の(表|図|写真)/;const fwdOK=x=>{for(let e=x;e;e=e.nextElementSibling)if(FWD.test(e.textContent))return false;return true};
/* 前回の配置が今も条件を満たすか。満たさなければ、その図だけ元に戻して計算し直す */
const okNow=f=>{const k=f.dataset.fp;if(k==='-')return true;const g=one(f);if(g<0)return false;
 if(k==='s'||k==='b'){const P=prevOf(f);return !!P&&with_(f,P)}
 if(k==='d'){const P=prevOf(f);return !!P&&[...P.getClientRects()].some(r=>pg(r)===g-1||pg(r)===g)}
 let nx=f.nextElementSibling;while(nx&&!vis(nx))nx=nx.nextElementSibling;return (!!nx&&pg(nx.getClientRects()[0])===g)||(!!f._split&&g===pg(last(f._split._from)))};
for(const g of segs()){if(!vis(g)||RS&&!RS.has(g))continue;gl=g.getBoundingClientRect().left;const c0g=col0,isCh=g.classList.contains('chapter');
for(const f of $$(FIGQ,g)){if(f.parentElement.closest('figure')||f.classList.contains('tcx')||!vis(f))continue;
 if(f.dataset.fp){if(okNow(f))continue;if(f._home.nextElementSibling!==f)back(f);else unsplit(f);const v=f.querySelector(':scope>svg');if(v)v.style.maxHeight=''}
 f.dataset.fp='-';const P=prevOf(f);const pf=!!P&&P.tagName==='FIGURE';if((bad(P)&&!pf)||with_(f,P))continue;
 const seg=f.closest('#chapters > *');if(!seg)continue;const B=seg.getBoundingClientRect().top+pt+colH-3;
 const fh=f.getBoundingClientRect().height,mt=parseFloat(getComputedStyle(f).marginTop)||0,s=f.classList.contains('il')?f.querySelector(':scope>svg'):null,sh=s?s.getBoundingClientRect().height:0;
 const pe=last(P),n=pg(pe),room0=B-pe.bottom-Math.max(mt,parseFloat(getComputedStyle(P).marginBottom)||0);
 /* 縮める：room0 に収まるSVGの高さを計算し、縮小率が minR 以上なら縮めて確かめる */
 const shrink=minR=>{if(!s||sh<=0)return false;const t=sh-(fh-room0)-2;if(t/sh<minR||t>=sh)return false;s.style.maxHeight=Math.floor(t)+'px';if(with_(f,P)){f.dataset.fp='s';return true}s.style.maxHeight='';return false};
 /* 移す：x の直前へ移し、図が x と同じページ（箇条書きを分けた場合は前半と同じページでもよい）に並べば採用する */
 const move=(x,kind,hd)=>{put(f,x);if(hd){hd.classList.add('fbrk');f._brk=hd;hd.after(f)}else if(kind==='t'){f.classList.add('fbrk');f._brk=f}const g=one(f);if(g>=0&&(g===pg(x.getClientRects()[0])||(f._split&&g===pg(last(f._split._from))))){f.dataset.fp=kind;return true}back(f);return false};
 /* 図は縮めない。どの図も同じ縮尺（本文の幅に対する同じ倍率）で載せる。収まらないときは下の処理で説明の末尾と一緒に次のページへ送る */
 /* 直前が図なら、図の順序を保つため、縮めるだけにする */
 /* 図が収まらないとき（本の図の送り）：図の後ろの本文を図の前に回してページの下まで埋め、図を次のページに置く。
    改ページは 1.1 の節（article.node）の始まりだけにするため、本文を次のページへ送って空きを作ることはしない。図は節の外へは移さない */
 /* 送りの処理は使わない（FIGFILL=false）。図は説明する文のすぐ後に置き、収まらなければページの下を空けて次の段の先頭に置く（CSS の段組みの通常の動き）。
    本文を図の前に回すと、図が説明の文から離れるため、読み手の要望によりやめた */
 if(!FIGFILL)continue;
 const node=f.closest('article.node')||seg;
 /* 送り先は本文の要素だけから選ぶ。図と送り先の間にある図表は、順序を保つため、まとめて送る */
 const FL=e=>e.matches('figure.il,figure.tb,figure.ph')&&!e.parentElement.closest('figure');
 const after=e=>(f.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)&&!f.contains(e);
 const HF=[...node.querySelectorAll('figure')].filter(e=>FL(e)&&after(e)&&vis(e));
 const SL='p,ul,ol,li,h3,h4,h5,aside,dl,pre,.katex-display';
 /* 送り先の計算は、いまの組みの位置から行う（図を隠して組み直すと、図ごとに本全体のレイアウトが1回増えるため）。
    本文の位置を「ページ番号×段の高さ＋段の中の位置」の通しの値にし、運ぶ図の高さを引いた本文の量が、ページの残り（room0）を超える最初の要素を送り先にする */
 const top0=B+3-colH,cont=r=>pg(r)*colH+(r.top-top0);
 const S=[...node.querySelectorAll(SL)].filter(x=>after(x)&&!x.parentElement.closest('figure,aside,table,li,.syl,.ctl,.lead2,.chend')&&!(x.tagName==='LI'&&!prevOf(x))&&vis(x));
 const FH=HF.map(e=>{const r=e.getClientRects()[0];return [cont(r),e.getBoundingClientRect().height+TYPO.LH]});
 let xi=-1,c0=null;for(let i=0;i<S.length;i++){const r=S[i].getClientRects()[0];if(!r)continue;const c=cont(r);if(c0===null)c0=c;const fig=FH.reduce((t,[fc,h])=>fc<c&&fc>=c0-1?t+h:t,0);if(c-c0-fig>room0-2){xi=i;break}}
 if(xi<0)continue;
 /* 見出しの直後で区切らない（見出しがページの下に残るため）。見出しごと図の後ろに置く */
 while(xi>0&&isH(S[xi-1]))xi--;
 const ok=()=>{const g2=one(f);return g2>=0&&g2<=n+1};
 let placed=false;
 for(const i of [xi,xi-1]){if(i<0)break;const x=S[i];
  const R=[f,...HF.filter(e=>x.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_PRECEDING)];
  put(f,x);for(let k=1;k<R.length;k++)R[k-1].after(R[k]);
  if(ok()){R.forEach(e=>e.dataset.fp='d');placed=true;break}
  for(let k=R.length-1;k>0;k--){R[k]._home.after(R[k]);unsplit(R[k])}back(f)}
 if(!placed){f.dataset.fp='-'}}
const e=g.lastElementChild;col0+=e&&e.classList.contains('segend')?Math.floor((e.getBoundingClientRect().left-gl+2)/U)+1:1}
if(flowMO)flowMO.takeRecords()}
/* 写真で見る出来事を1ページに収める：見えない箱に複製を置き、写真の高さ --ih を下げながら測る */
function fitPh(ph){const fs=$$('#chapters figure.ph:not(.inl)');if(!fs.length)return;const c0=$('#chapters > .chapter');const cs=getComputedStyle(c0);const colH=ph-parseFloat(cs.paddingTop||0)-parseFloat(cs.paddingBottom||0)-8;
 const m=document.createElement('div');m.className='tx symeas';m.style.width=COLW+'px';document.body.append(m);
 for(const f of fs){const c=f.cloneNode(true);c.querySelectorAll('img').forEach(i=>{i.src='data:image/gif;base64,R0lGODlhAQABAAAAACw=';i.alt='';i.removeAttribute('loading')})/* 計測用の複製は画像を読み込まない。代わりの1画素の画像を入れ、代替文字が行として組まれて高さが変わるのを防ぐ。大きさは CSS の aspect-ratio（元の比）で決まる */;m.replaceChildren(c);let h=Math.min(200,Math.round(colH*.36));f.classList.remove('cmp');c.classList.remove('cmp');c.style.setProperty('--ih',h+'px');while(c.offsetHeight>colH&&h>70){h-=6;c.style.setProperty('--ih',h+'px')}
  if(c.offsetHeight>colH){c.classList.add('cmp');f.classList.add('cmp');while(c.offsetHeight>colH&&h>40){h-=4;c.style.setProperty('--ih',h+'px')}}f.style.setProperty('--ih',h+'px')}
 m.replaceWith()}
function measure(R){
if(!paged){sideNotes(false);return}
try{measure0(R)}finally{RS=null}}
function measure0(R){
const ph=geom();{const w=GEO&&GEO.side?'side':'foot';/* 章を足すだけのとき（R）は、傍注を測り直さない。傍注はすべての章について最初の組版で決まっている */if(!R||w!==SNON)sideNotes(w)}if(flowMO)flowMO.takeRecords();
const key=ph+'x'+COLW;let full=false;if(key!==foldKey){foldKey=key;fitPh(ph);fitOpen(ph);full=true}RS=R&&!full?R:null;fixTb(ph);
const ss=segs();for(const g of ss)if(!g.lastElementChild||!g.lastElementChild.classList.contains('segend')){const e=document.createElement('i');e.className='segend';e.setAttribute('aria-hidden','true');g.append(e)}
for(const e of $$R('.hbrk,.nbrk'))e.classList.remove('hbrk','nbrk');snapGrid();placeFigs(ph,full);snapGrid(true);orphanHeads();footNotes(ph);advEnd();
const U=COLW+GAP;const pg=ss.map(g=>{if(!g.getClientRects().length)return 0;const a=g.getBoundingClientRect().left,b=g.lastElementChild.getBoundingClientRect().left;return Math.max(1,Math.floor((b-a+2)/U)+1)});
/* 見開き表示では、章を必ず左ページから始める。前の章が左ページで終わったら、右ページを空ける */
let tot=0,lastV=null;BLANK=new Set();KNOWN=Infinity;ss.forEach((g,i)=>{if(KNOWN===Infinity&&LZ.has(g))KNOWN=tot;if(cpp===2&&pg[i]&&lastV&&tot%2===1&&g.classList.contains('chapter')){lastV.style.marginRight=(parseFloat(lastV.style.marginRight)+U)+'px';BLANK.add(tot);tot++}
 g.style.marginRight=pg[i]?((pg[i]-1)*U+GAP)+'px':'0px';tot+=pg[i];if(pg[i])lastV=g});
/* 最後の見開きまで横にスクロールできるよう、1見開き分の幅を足す（足りないとスクロール位置が端で止まり、最後の見開きが左へずれて見える） */
flow.style.width=((tot+cpp)*U)+'px';
NS=Math.max(1,Math.ceil(tot/cpp));
fnotes=figNotes();placeNotes(ph);
runs=$$('[data-run]').filter(e=>e.getClientRects().length).map(e=>({sp:spreadOf(e),t:e.dataset.run})).sort((a,b)=>a.sp-b.sp);
/* 柱の材料：章（と前付け・後付け）の始まるページ、節の始まるページ */
const pgOf=e=>{const r=e.getClientRects()[0];if(!r)return -1;return Math.floor((r.left-book.getBoundingClientRect().left+book.scrollLeft+2)/U)};
PGN=new Map();for(const e of $$('[data-run][id],#chapters article.node'))PGN.set(e.id,pgOf(e));
HS={ch:$$('[data-run]').map(e=>({p:pgOf(e),t:e.dataset.run,c:e.classList.contains('chapter'),cover:e.id==='top'})).filter(x=>x.p>=0).sort((a,b)=>a.p-b.p),
 sec:$$('#chapters article.node').map(e=>({p:pgOf(e),t:(SECN[e.dataset.s]||'')+'\u2002'+(SM[e.dataset.s]?SM[e.dataset.s].t:'')})).filter(x=>x.p>=0).sort((a,b)=>a.p-b.p)};
/* 組版中に自分で動かした図・注の変更は、組み直しの合図にしない（拾うと、本全体をもう一度組むことになる） */
if(flowMO)flowMO.takeRecords();
/* 組んだときの画面（.frame）の大きさ。ResizeObserver は監視を始めた直後にも1回通知するため、大きさが変わっていなければ組み直さない */
{const f=$('.frame');MSZ=f.clientWidth+'x'+f.clientHeight+'x'+(innerWidth<900)}
}
let MSZ='';
let BLANK=new Set(),HS={ch:[],sec:[]},PGN=new Map();
/* 傍注。見開き表示で小口側の欄があるとき、メモの囲み（aside[data-k=memo]）を本文の流れから外し、
   本文には「注n」の印を付け、小口側の欄の、印のある行の高さに置く。欄がないとき（1ページ表示など）は本文中の囲みに戻す */
let SNON=null,SNL=[];
function sideNotes(on){
 if(!$('#snl')){const d=document.createElement('div');d.id='snl';$('.frame').append(d);
  const cnt=new Map();for(const a of $$('#chapters aside[data-k="memo"]')){const ch=a.closest('.chapter')||document.body;const n=(cnt.get(ch)||0)+1;cnt.set(ch,n);
   const ph=document.createElement('i');ph.className='snp';ph.hidden=true;a.before(ph);a._ph=ph;a.dataset.n='注'+n;
   let t=ph.previousElementSibling;while(t&&t.matches('.snp,aside[data-k="memo"]'))t=t.previousElementSibling;
   /* data-at があれば、その語句を含む直前の項目（li・p）に印を付ける */
   if(a.dataset.at){let u=ph.previousElementSibling,k=0;while(u&&k<6){if(!u.matches('.snp,aside[data-k="memo"]')){const c=[u,...u.querySelectorAll('li,p')].filter(x=>x.textContent.includes(a.dataset.at));if(c.length){t=c[c.length-1];break}k++}u=u.previousElementSibling}}
   if(t&&t.tagName==='FIGURE')t=t.lastElementChild||t;
   const m=document.createElement('sup');m.className='snm';m.textContent='注'+n;
   /* 印の直前に改行を禁止する文字（U+2060、幅0）を置く。段落の最後の行が段の下端で終わったとき、印だけが次のページへ送られるのを防ぐ */
   const wj=()=>document.createTextNode('\u2060');if(t){const sub=t.matches('li')?[...t.children].find(c=>/^(UL|OL)$/.test(c.tagName)):null;if(sub){sub.before(wj());sub.before(m)}else{t.append(wj());t.append(m)}}
   a._m=m;SNL.push(a)}}
 /* on：'side'＝小口側の欄（傍注）、'foot'＝ページの下端（脚注）、false＝本文中の囲み */
 const L=$('#snl');H.classList.toggle('snon',!!on);H.classList.toggle('snfoot',on==='foot');let ch=on!==SNON;SNON=on;
 /* 欄に移して高さを測る。版面の高さの9割を超える注だけを本文中の囲みのままにする（傍注・脚注とも同じ） */
 const W=on==='foot'?COLW:(GEO?GEO.MW:0),lim=GEO?GEO.L*TYPO.LH*.9:0;
 /* 先に全部の注を欄に移し、あとで高さをまとめて読む（1つ移すたびに読むと、そのたびに本全体のレイアウトが計算し直される） */
 if(on){const fr=document.createDocumentFragment();for(const a of SNL){a.classList.add('sn');a.hidden=false;a.style.width=W+'px';if(a.parentElement!==L)fr.append(a)}L.append(fr)}
 const HT=on?SNL.map(a=>a.offsetHeight):null;
 for(const [i,a] of SNL.entries()){const side=on?HT[i]<=lim:false;
  if(!side){a.classList.remove('sn');a.hidden=false;a.style.cssText='';if(a.previousElementSibling!==a._ph)a._ph.after(a)}
  a._m.hidden=!side;if(a._side!==side){a._side=side;ch=true}}
 if(ch){SNAP=null;foldKey=''}}
function placeNotes(ph){if(!SNON||!GEO||SNON==='foot')return;const U=COLW+GAP,br=book.getBoundingClientRect(),by=pgTop=>pgTop;
 const P=new Map();for(const a of SNL){if(!a._side){a._pg=-1;continue}a.style.width=GEO.MW+'px';a.hidden=false;const r=[...a._m.getClientRects()].find(q=>q.width>0);if(!r){a._pg=-1;continue}
  const pg=Math.floor((r.left-br.left+book.scrollLeft+2)/U);a._pg=pg;a._y=r.top-br.top;if(!P.has(pg))P.set(pg,[]);P.get(pg).push(a)}
 /* 1ページに収まらない注は、同じ見開きの反対側のページの欄へ回す */
 const sum=L=>L.reduce((t,a)=>t+a.offsetHeight+10,0);
 if(cpp===2)for(const [pg,L] of [...P.entries()]){L.sort((x,y)=>x._y-y._y);const o=pg^1;if(!P.has(o))P.set(o,[]);const O=P.get(o);
  while(L.length>1&&sum(L)>ph&&sum(O)+L[L.length-1].offsetHeight<=ph){const a=L.pop();a._pg=o;O.push(a)}}
 /* それでも欄に収まらない注は、次のページの欄の先頭へ回す（注の順は保つ）。1ページ表示では、反対側のページがないため、はじめからこの処理になる */
 for(let pg=Math.min(...P.keys()),pm=Math.max(...P.keys());pg<=pm;pg++){const L=P.get(pg);if(!L)continue;L.sort((x,y)=>x._y-y._y);const mv=[];
  while(L.length>1&&sum(L)>ph)mv.unshift(L.pop());if(!mv.length)continue;
  if(!P.has(pg+1))P.set(pg+1,[]);pm=Math.max(pm,pg+1);mv.forEach((a,k)=>{a._pg=pg+1;a._y=-1000+k});P.get(pg+1).unshift(...mv)}
 for(const L of P.values()){L.sort((x,y)=>x._y-y._y);let b=0;for(const a of L){const h=a.offsetHeight;a._y=Math.max(a._y,b);b=a._y+h+10}
  let lim=ph;for(let i=L.length-1;i>=0;i--){const a=L[i],h=a.offsetHeight;if(a._y+h>lim)a._y=Math.max(0,lim-h);lim=a._y-10}}
 showNotes()}
/* 脚注。印のあるページの下端に、注の高さ分の空きを作って注を置く。
   空きは、下端に掛かる最初の項目の前で改ページして作る（項目は分けない）。印が空きに入るなら、その注は次のページへ回る */
function footNotes(ph){if(SNON!=='foot'||!GEO)return;const U=COLW+GAP,G=6,LH=TYPO.LH;
 const N=SNL.filter(a=>a._side&&(!RS||RS.has(segOf(a._m))));for(const a of N){a._pg=-1;a.hidden=false}if(!N.length)return;
 const bl=()=>book.getBoundingClientRect(),pgOf=r=>Math.floor((r.left-bl().left+book.scrollLeft+2)/U);
 const mk=a=>[...a._m.getClientRects()].find(q=>q.width>0);
 const UQ='#chapters :is(li,p,figure,h3,h4,h5,table,aside,dl,.katex-display,pre)',UQ2=UQ.replace('#chapters ','');
 /* 図・表・囲みの中では改ページしない（囲みが2ページに分かれるため）。囲みは1つの単位として扱う */
 const units=()=>$$R(UQ2).filter(e=>!e.parentElement.closest('figure,table,pre,aside')&&!e.matches('.segend'));
 const hs=new Map(N.map(a=>[a,a.offsetHeight])),used=new Map(),sum=L=>L.reduce((t,a)=>t+hs.get(a)+G,0);
 /* ページ tp の下端に、注 L（すでに置いた注に加えて）の空きを作る。作れなければ false。
    改ページで1/3ページ以上の空白ができるときも false（注は次のページへ回す） */
 const room=(L,tp,gapChk,after)=>{const bTop=bl().top,lim=bTop+ph-sum((used.get(tp)||[]).concat(L))-LH/2;let X=null;
  for(const e of units()){const rs=[...e.getClientRects()].filter(q=>q.width>0&&pgOf(q)===tp);if(!rs.length)continue;const t=rs[0].top,b=rs[rs.length-1].bottom;
   if(t>=lim){X=e;break}const c=e.matches('aside,figure,table')?null:e.querySelector(UQ2);if(!c){if(b>lim){X=e;break}continue}
   /* 子の項目をもつ項目：自分の本文（最初の子の項目より上）が空きに掛かるなら、この項目の前で改ページする */
   const cr=[...c.getClientRects()].find(q=>q.width>0);if(cr&&pgOf(cr)===tp&&cr.top>lim){X=e;break}}
  /* 印のある項目、または印より前の項目で改ページすると、印も次のページへ移る。その場合は置けない */
  if(X&&after&&(X.contains(after)||!(after.compareDocumentPosition(X)&Node.DOCUMENT_POSITION_FOLLOWING)))return false;
  if(!X)return true;const xt=[...X.getClientRects()].find(q=>q.width>0&&pgOf(q)===tp).top;
  if(xt<=bTop+2)return false;if(gapChk&&lim-xt>ph/3)return false;X.classList.add('nbrk');return true};
 const put=(L,tp)=>{const all=(used.get(tp)||[]).concat(L);used.set(tp,all);let y=ph-sum(all)+G;for(const a of all){a._pg=tp;a._y=y;y+=hs.get(a)+G}};
 /* 注は印の順に置く。後の注は、前の注と同じページかそれより後ろのページに置く（floor）。1ページの注は版面の9割まで */
 const fits=(L,tp)=>sum((used.get(tp)||[]).concat(L))<=ph*.9;
 let i=0,guard=0,cap=1e9,floor=0;
 while(i<N.length&&guard++<N.length*8){const r0=mk(N[i]);if(!r0){i++;continue}const p=pgOf(r0);
  if(p>=floor){
   /* 同じページに印がある注をまとめる。印が空きに入る注は外す */
   const grp=[];for(let j=i;j<N.length&&grp.length<cap;j++){const r=mk(N[j]);if(!r||pgOf(r)!==p)break;grp.push(N[j])}
   const bTop=bl().top;let g=grp.slice();while(g.length>1&&mk(g[g.length-1]).bottom>bTop+ph-sum((used.get(p)||[]).concat(g))-LH/2)g.pop();
   if(fits(g,p)&&room(g,p,true,g[g.length-1]._m)){const r1=mk(g[0]);if(!r1||pgOf(r1)!==p)continue;/* 印が次のページへ移った：そのページで処理し直す */put(g,p);floor=p;i+=g.length;cap=1e9;continue}
   if(g.length>1){cap=g.length-1;continue}}
  /* 印のページに置けない注は、後ろのページのうち、置ける最初のページの下端に置く */
  const a=N[i];let tp=Math.max(p+1,floor);while(tp<p+8&&!(fits([a],tp)&&room([a],tp,false,null)))tp++;put([a],tp);floor=tp;i++;cap=1e9}
 for(const a of N)if(a._pg<0){a._pg=pgOf(mk(a)||{left:0});a._y=ph-hs.get(a)}
 /* 注の移動は本文の変更として監視に掛かる。自分で行った移動なので、記録を捨てて計り直しの繰り返しを防ぐ */
 if(flowMO)flowMO.takeRecords()}
function showNotes(){if(!SNON||!GEO)return;for(const a of SNL){if(!a._side)continue;const k=a._pg-K*cpp;const v=a._pg>=0&&k>=0&&k<cpp;a.hidden=!v;if(!v)continue;
 a.style.top=(GEO.by+a._y)+'px';if(SNON==='foot'){a.style.left=(GEO.bx+k*(COLW+GAP))+'px';a.style.right='auto';continue}if(k===0){a.style.left=GEO.oL+'px';a.style.right='auto'}else{a.style.right=GEO.oR+'px';a.style.left='auto'}}}
/* 目次のポップアップ。章と節の一覧に、ページ送りのときはページ番号を添える。押すとそのページに移る */
const pgLab=id=>{if(!paged||LZ.size)return'';const p=PGN.get(id);return p>=0?String(p+1):''};
function openTOC(){const cur=(()=>{const e=anchorEl();return e?(e.dataset.s?'s-'+e.dataset.s:e.id):''})();
$('#tocp').innerHTML=CHL.map(L=>{const ch=$('#ch-'+L);const cid=ch?ch.id:'';return`<li class="tc"><a href="#${cid}" class="tch"><span class="cn" style="--c:${LINES[L].c}">${CN[L]}</span><b>${esc(LINES[L].n)}</b><span class="pg num">${pgLab(cid)}</span></a><ol>${S.filter(s=>s.l===L).map(s=>`<li><button type="button" class="tsx${cur==='s-'+s.id?' cur':''}" data-go="${s.id}"><span class="sn num">${SECN[s.id]}</span><span class="st">${esc(s.t)}</span><span class="pg num">${pgLab('s-'+s.id)}</span></button></li>`).join('')}</ol></li>`}).join('')+
[['lineage','付録A　モデルの系譜'],['terms','付録B　用語索引と小テスト'],['refs','参考文献']].map(([id,t])=>`<li class="tc"><a href="#${id}" class="tch"><span class="cn">・</span><b>${t}</b><span class="pg num">${pgLab(id)}</span></a></li>`).join('');
$('#tocm').hidden=false;$('#btoc').setAttribute('aria-pressed','true');requestAnimationFrame(()=>{const c=$('#tocp .cur');const b=$('#tocm .mbody');if(c)b.scrollTop=c.offsetTop-b.offsetTop-120;$('#tocx').focus()})}
function openMap(){const sv=$('#metro svg');if(!sv)return;const c=sv.cloneNode(true);c.removeAttribute('style');$('#mapb').replaceChildren(c);
for(const m of $$('#mapb .ms'))m.classList.toggle('cur',!!$('#metro .ms.cur')&&m.dataset.go===($('#metro .ms.cur')||{}).dataset?.go);
$('#mapm').hidden=false;$('#bmap')?.setAttribute('aria-pressed','true');requestAnimationFrame(()=>$('#mapx').focus())}
function closeMap(){$('#mapm').hidden=true;$('#bmap')?.setAttribute('aria-pressed','false')}
function closeTOC(){$('#tocm').hidden=true;$('#btoc').setAttribute('aria-pressed','false')}
/* p ページ目（0から数える）の柱とノンブル。左ページ（奇数ページ）は章名、右ページ（偶数ページ）は節名。
   表紙と白ページには柱もノンブルも付けない。章の扉（章の1ページ目）には柱を付けない */
function pageHead(p){let c=null;for(const x of HS.ch)if(x.p<=p)c=x;
 if(!c||c.cover&&c.p===p||BLANK.has(p))return {h:'',n:''};/* 前に組んでいない章があるページは、番号が決まっていないので付けない */const n=p>=KNOWN?'':String(p+1);
 if(c.c&&c.p===p)return {h:'',n};
 let t=c.t;if(c.c&&p%2===1){let s=null;for(const x of HS.sec)if(x.p<=p&&x.p>=c.p)s=x;if(s)t=s.t}
 return {h:t,n}}
/* 直前の本文と同じページに置けなかった図の一覧。本文が終わる見開きに「図n.mは次のページ」と示す */
let fnotes=new Map();
function figNotes(){const m=new Map();const vis=e=>e&&e.getClientRects().length>0;
 for(const f of $$(FIGQ)){if(f.parentElement.closest('figure')||!vis(f))continue;let P=f.previousElementSibling;while(P&&!vis(P))P=P.previousElementSibling;
  if(!P||/^(H[1-6]|SECTION)$/.test(P.tagName)||/\b(lead2|syl|ctl)\b/.test(P.className))continue;
  const fs=spreadOf(f),r=P.getClientRects(),ps=spreadOfR(r[r.length-1]);if(fs<=ps)continue;
  if(f.dataset.fp==='m'||f.dataset.fp==='t')continue;
  const b=f.querySelector('.cap>b');const nm=b&&b.textContent?b.textContent:(f.classList.contains('ph')?'写真':'図');if(!m.has(ps))m.set(ps,{to:fs,n:[]});const e=m.get(ps);if(!e.n.includes(nm))e.n.push(nm)}
 return m}
function spreadOfR(r){const x=r.left-book.getBoundingClientRect().left+book.scrollLeft;return Math.floor(Math.floor((x+2)/(COLW+GAP))/cpp)}
function spreadOf(el){const r=el.getClientRects()[0];if(!r)return -1;const x=r.left-book.getBoundingClientRect().left+book.scrollLeft;return Math.floor(Math.floor((x+2)/(COLW+GAP))/cpp)}
function go(n,keep){if(!keep)lastKeep=null;if(n>=NS&&LZ.size&&paged)lzStep(null,true);K=Math.max(0,Math.min(NS-1,n));book.scrollLeft=K*STEP;book.scrollTop=0;closePop();upd()}
let savedA=null,saT=0;function saveAnchor(){clearTimeout(saT);saT=setTimeout(()=>{if(paged)savedA=anchorEl();if(H.classList.contains('rdy'))store.set('pos',posIdx())},250)}
/* 読んでいる位置：本文の要素（見出し・段落・項目・図など）を文書の順に並べた番号で表す。画面の大きさが変わってページ割りが変わっても、同じ箇所を指す。
   一覧は、図を動かす前（組版の前）の文書の順で一度だけ作る */
const PQ='#flow :is(header,nav,section,article,h1,h2,h3,h4,h5,p,li,figure,aside,dl,pre,table)';let PL=null;
function plist(){return PL||(PL=$$(PQ).filter(e=>!e.parentElement.closest('figure,svg,.modal,.panel')))}
function posIdx(){const L=plist();if(!L.length)return 0;
 /* 組んでいない章（LZ）の要素は、いま読んでいる章より前なら前、後ろなら後ろとして扱う */
 let ss=null,ci=-1;if(paged&&LZ.size){ss=segs();const a=anchorEl();ci=a?ss.findIndex(g=>g===a||g.contains(a)):-1}
 const key=i=>{for(let j=i;j<L.length&&j<i+40;j++){const e=L[j];if(!e.getClientRects().length){if(ss){const g=segOf(e);if(g&&LZ.has(g))return ss.indexOf(g)<ci?-1:1e9}continue}if(paged){const s=spreadOf(e);if(s>=0)return s}else return e.getBoundingClientRect().bottom>70?1:0}return paged?1e9:1};
 const goal=paged?K:1;let lo=0,hi=L.length;while(lo<hi){const m=(lo+hi)>>1;if(key(m)<goal)lo=m+1;else hi=m}
 while(lo<L.length&&!L[lo].getClientRects().length)lo++;return Math.min(lo,L.length-1)}
function goEl(e){if(!e)return false;if(paged){lzEnsure(e);if(!e.getClientRects().length)return false;const s=spreadOf(e);if(s<0)return false;go(s);lastKeep=e;return true}e.scrollIntoView({block:'start'});return true}
/* しおり：位置の番号と挟んだ日時を保存する。ページ番号は表示のたびに計算し直す（画面の大きさでページ割りが変わるため） */
let BM=[];try{BM=JSON.parse(store.get('bm','[]'))||[]}catch(e){BM=[]}
const bmSave=()=>store.set('bm',JSON.stringify(BM));
const pageOfEl=e=>{const r=e.getClientRects()[0];if(!r)return -1;return Math.floor((r.left-book.getBoundingClientRect().left+book.scrollLeft+2)/(COLW+GAP))};
function bmHere(){if(!paged)return BM.findIndex(b=>{const e=plist()[b.i];if(!e)return false;const r=e.getBoundingClientRect();return r.bottom>70&&r.top<innerHeight});return BM.findIndex(b=>{const e=plist()[b.i];return e&&e.getClientRects().length&&spreadOf(e)===K})}
function bmRibbons(){const rl=$('.paper .rib.l'),rr=$('.paper .rib.r');if(!rl)return;rl.hidden=rr.hidden=true;if(!paged)return;
 for(const b of BM){const e=plist()[b.i];if(!e||!e.getClientRects().length)continue;const p=pageOfEl(e);if(p===K*cpp)rl.hidden=false;else if(cpp===2&&p===K*cpp+1)rr.hidden=false}}
function bmRender(){const here=bmHere();$('#bmadd').innerHTML=`<svg class="ic" aria-hidden="true"><use href="#i-bm"/></svg>${here>=0?'このページのしおりを外す':'このページにしおりを挟む'}`;
 const L=plist();const items=BM.map((b,k)=>({b,k,e:L[b.i]})).filter(x=>x.e).sort((x,y)=>x.b.i-y.b.i);
 $('#bml').innerHTML=items.map(({b,k,e})=>{let h='',pn='';if(paged&&e.getClientRects().length){const p=pageOfEl(e);const ph=pageHead(p);h=ph.h||'';pn=p>=KNOWN?'':'p.'+(p+1)}if(!h){const r=e.closest('[data-run]');h=r?r.dataset.run:''}
  const t=(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,28);
  return `<li><button class="go" type="button" data-bm="${k}"><svg aria-hidden="true"><use href="#i-bm"/></svg><span><b>${esc(h)}</b><br><small>${esc(t)}</small></span><span class="pn">${pn}</span></button><button class="del" type="button" data-bmdel="${k}" aria-label="このしおりを外す">外す</button></li>`}).join('')}
function openBM(){bmRender();$('#bmm').hidden=false;$('#bbm').setAttribute('aria-pressed','true');requestAnimationFrame(()=>$('#bmx').focus())}
function closeBM(){$('#bmm').hidden=true;$('#bbm').setAttribute('aria-pressed','false')}
document.addEventListener('click',e=>{
 if(e.target.closest('#bbm')){if($('#bmm').hidden)openBM();else closeBM();return}
 if(e.target.id==='bmx'||e.target.id==='bmm'){closeBM();return}
 if(e.target.closest('#bmadd')){const h=bmHere();if(h>=0){BM.splice(h,1);toast('しおりを外した')}else{BM.push({i:posIdx(),d:Date.now()});toast('しおりを挟んだ')}bmSave();bmRender();bmRibbons();return}
 const d=e.target.closest('[data-bmdel]');if(d){BM.splice(+d.dataset.bmdel,1);bmSave();bmRender();bmRibbons();return}
 const g=e.target.closest('#bml [data-bm]');if(g){const b=BM[+g.dataset.bm];closeBM();if(b)goEl(plist()[b.i]);return}});
document.addEventListener('keydown',e=>{if(!$('#bmm').hidden&&e.key==='Escape'){closeBM();e.stopPropagation()}},true);
addEventListener('pagehide',()=>{if(H.classList.contains('rdy'))store.set('pos',posIdx())});
function upd(){saveAnchor();showNotes();bmRibbons();
let run='';for(const r of runs)if(r.sp<=K)run=r.t;
/* 上のバーには、見開きの左ページが属する節（「3.1 …」）を出す。節がない前付け・付録では章の名前を出す */
let sl='';if(paged){const p=K*cpp;let c=null;for(const x of HS.ch)if(x.p<=p)c=x;if(c&&c.c)for(const x of HS.sec)if(x.p<=p&&x.p>=c.p)sl=x.t}
$('#run').textContent=sl||run;$('#run').dataset.ch=run;
if(paged){const p1=K*cpp+1;$('#pinfo').textContent=(K*cpp>=KNOWN?'…':cpp===2?`${p1}–${p1+1}`:p1)+' / '+(LZ.size?'…':NS*cpp);{const a=pageHead(K*cpp),b=pageHead(K*cpp+1);$('.pno.l').textContent=a.n;{const m=$$('.paper .memo');m[0].hidden=!a.n;m[1].hidden=cpp!==2||!b.n}$('.hsr.l').textContent=a.h;$('.pno.r').textContent=cpp===2?b.n:'';$('.hsr.r').textContent=cpp===2?b.h:'';
 /* 1ページ表示では、そのページが左右どちらのページかで、柱とノンブルを小口側にそろえる */
 if(cpp===1){const e=$('.hsr.l');e.textContent=K%2===1?(a.h?a.h+'\u3000':'')+a.n:a.n+(a.h?'\u3000'+a.h:'');$('.pno.l').textContent=''}
 if(cpp===1&&GEO){const right=K%2===1;for(const e of $$('.paper .hsr.l,.paper .pno.l')){if(right){e.style.left='auto';e.style.right=GEO.oR+'px';e.style.textAlign='right'}else{e.style.right='auto';e.style.left=GEO.oL+'px';e.style.textAlign='left'}}}}$('#prev').disabled=K<=0;$('#next').disabled=K>=NS-1;
 const fn=$('#fnext'),e=fnotes.get(K);fn.hidden=!e;if(e){fn.textContent=`${e.n.slice(0,2).join('・')}は次の${cpp===2?'見開き':'ページ'} ›`;fn.dataset.to=e.to}}
else $('#pinfo').textContent='';
}
let rq=0;function relayout(){if(!paged)return;cancelAnimationFrame(rq);rq=requestAnimationFrame(()=>{const a=lastKeep||anchorEl();measure();go(a&&spreadOf(a)>=0?spreadOf(a):Math.min(K,NS-1),true)})}
let lastKeep=null;
function anchorEl(){if(paged){const nl=study?':not(.locked)':'';return $$('.node'+nl+',.chapter'+nl+',#toc,#tocmap,#intro,#plan,#lineage,#terms,#refs').find(e=>spreadOf(e)===K)||null}return $$('.node:not(.locked),.chapter,#toc').find(e=>e.getBoundingClientRect().bottom>70)||null}
function setPaged(p,init){
/* 起動時は、開く位置をあとで決める（前回の位置か表紙）。ここで今の位置を求めると、本全体のレイアウトが1回増える */
const a=init?null:anchorEl();paged=p;store.set('view',p?'paged':'scroll');
H.classList.toggle('paged',p);if(!p){H.classList.remove('one','zm');ZF=1;$('.frame').style.setProperty('--z',1);flow.style.width='';for(const g of segs())g.style.marginRight='';homeFigs();for(const c of $$('#chapters > .chapter')){const ld=c.querySelector(':scope>.lead2.after'),hd=c.querySelector(':scope>.chap');if(ld&&hd){ld.classList.remove('after');hd.after(ld)}}}
$('#bview').setAttribute('aria-pressed',p);$('#bview span').textContent=p?'見開き':'スクロール';
closePop();placePanels();
if(p){measure();go(a?Math.max(0,spreadOf(a)):0,true);lastKeep=a;lzNext()}else{book.scrollLeft=0;upd();if(a)a.scrollIntoView({block:'start'})}
drawLin();
}
/* 組んでいない章を1つ表示して組む。g0 がなければ、読んでいる章より後ろの最初の章（なければ前の最後の章）。fwd なら後ろの章だけ。
   組んだ後、読んでいた箇所が同じ画面に残るよう、位置だけを合わせる（go は使わない。開いているポップアップを閉じるため） */
function lzStep(g0,fwd){if(!LZ.size)return false;const ss=segs(),a=lastKeep||savedA||anchorEl(),ci=a?ss.findIndex(g=>g===a||g.contains(a)):0;let g=g0;
 if(!g){const L=ss.filter(x=>LZ.has(x));g=L.find(x=>ss.indexOf(x)>ci)||(fwd?null:L[L.length-1])}if(!g)return false;
 g.classList.remove('lz');LZ.delete(g);/* 付録Aの系譜図は、表示されている枠の幅で描く。組む前に描いておく */if(g.querySelector('#lfig'))drawLin();if(flowMO)flowMO.takeRecords();measure(new Set([g]));
 const s=a?spreadOf(a):-1;K=Math.max(0,Math.min(NS-1,s>=0?s:K));book.scrollLeft=K*STEP;upd();if(!LZ.size)lzFin();else lzProg();return true}
function lzEnsure(el){if(!LZ.size||!paged||!el)return;const g=segs().find(x=>LZ.has(x)&&(x===el||x.contains(el)));if(g)lzStep(g)}
/* 読み込み中の表示は、全章の組版が終わるまで出す。進み具合を「n / N 章」で示す */
let lzN0=0;function lzProg(){if(LZ.size>lzN0)lzN0=LZ.size;const q=document.querySelector('#ldg p');if(q&&lzN0)q.textContent=`読み込み中…（${lzN0-LZ.size+1} / ${lzN0+1}）`}
function lzFin(){window.__lzDone=true;H.classList.add('lzok')}
/* 万一組版が止まっても、読み込み中の表示で本を塞ぎ続けないよう、60秒で消す */
setTimeout(()=>H.classList.add('lzok'),60000);
let lzT=0;function lzNext(){if(lzT||!LZ.size)return;lzT=1;const ric=window.requestIdleCallback||(f=>setTimeout(f,30));
 setTimeout(()=>ric(()=>{lzT=0;if(!paged){lzFin();return}if(!LZ.size)return;lzAll()},{timeout:400}),16)}
/* 残りの章をまとめて1回で組む。組版のたびに本全体のレイアウトが計算し直されるため、1章ずつ組むより、まとめて組む方が速い（全17章で約10秒→約7秒） */
function lzAll(){if(!LZ.size)return;const a=lastKeep||savedA||anchorEl(),R=new Set(LZ);/* 付録Aの系譜図は、ほかの章を表示する前に描く（全章を表示した後に描くと、本全体のレイアウトを待つため遅い） */for(const g of R)if(g.querySelector('#lfig')){g.classList.remove('lz');drawLin()}for(const g of R)g.classList.remove('lz');LZ.clear();if(flowMO)flowMO.takeRecords();measure(R);
 const s=a?spreadOf(a):-1;K=Math.max(0,Math.min(NS-1,s>=0?s:K));book.scrollLeft=K*STEP;upd();lzFin()}
function reveal(el,focus){if(!el)return;
if(study&&(el.classList&&el.classList.contains('locked')||el.closest&&el.closest('.locked'))){const cur=$('#s-'+ORDER[readN]);toast(`段階表示のため、まだ開いていません。先に ${SECN[ORDER[readN]]} ${SM[ORDER[readN]].t} を読み終えると、順に開きます。`);el=cur;if(!el)return}
if(paged){lzEnsure(el);measure();const sp=spreadOf(el);if(sp>=0){go(sp);lastKeep=el}}else el.scrollIntoView({block:'start',behavior:'smooth'});
if(focus!==false&&el.focus)el.focus({preventScroll:true});
}
book.addEventListener('scroll',()=>{if(!paged)return;if(book.scrollTop)book.scrollTop=0;const k=Math.round(book.scrollLeft/STEP);if(Math.abs(book.scrollLeft-k*STEP)>1||k!==K){K=Math.max(0,Math.min(NS-1,k));book.scrollLeft=K*STEP;upd()}});
/* 画面の大きさが変わったら組み直す。#book の幅は組版で決めた値に固定されるため、画面いっぱいに固定した .frame を監視する
   （#book を監視すると、画面を広げても通知が来ず、狭い幅で組んだページのまま残る）。幅を変える操作の途中では組み直さず、止まって 250ms 後に1回だけ組む */
{let rzT=0;const frSz=()=>{const f=$('.frame');return f.clientWidth+'x'+f.clientHeight+'x'+(innerWidth<900)};
new ResizeObserver(()=>{if(!paged)return;clearTimeout(rzT);rzT=setTimeout(()=>{if(!paged||frSz()===MSZ)return;clearTimeout(saT);const a=lastKeep||savedA||anchorEl();measure();go(a&&spreadOf(a)>=0?spreadOf(a):Math.min(K,NS-1),true)},250)}).observe($('.frame'))}
flowMO=new MutationObserver(ms=>{/* 年表パネル（#lpanel）の描き直しは本文の組版に関係しないので、組み直しの合図にしない */ms=ms.filter(m=>!(m.target.closest&&m.target.closest('#lpanel,#lfig')));if(!ms.length)return;if(ms.every(m=>[...m.addedNodes].every(n=>n.classList&&n.classList.contains('segend'))&&!m.removedNodes.length))return;if(paged){cancelAnimationFrame(rq);rq=requestAnimationFrame(()=>{measure();if(K>NS-1)go(NS-1);else upd()})}});flowMO.observe(flow,{childList:true,subtree:true});
function scrollableUp(t){for(let e=t;e&&e!==book;e=e.parentElement){if(e.nodeType!==1)continue;const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowY+cs.overflowX)&&(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1))return true}return false}
let wacc=0,wlock=0;
book.addEventListener('wheel',e=>{if(!paged||scrollableUp(e.target))return;e.preventDefault();const now=Date.now();if(now<wlock)return;wacc+=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(Math.abs(wacc)>=50){go(K+(wacc>0?1:-1));wacc=0;wlock=now+420}},{passive:false});
let tx0=null,ty0=0;
book.addEventListener('touchstart',e=>{if(!paged||e.touches.length!==1||scrollableUp(e.target)){tx0=null;return}tx0=e.touches[0].clientX;ty0=e.touches[0].clientY},{passive:true});
book.addEventListener('touchend',e=>{if(tx0===null)return;const dx=e.changedTouches[0].clientX-tx0,dy=e.changedTouches[0].clientY-ty0;tx0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.2)go(K+(dx<0?1:-1))});
document.addEventListener('keydown',e=>{
if(!$('#qp').hidden){if(e.key==='Escape')$('#qpback').click();return}
if(!$('#tlm').hidden){if(e.key==='Escape')closeTL();return}
if(!$('#tocm').hidden){if(e.key==='Escape')closeTOC();return}
if(!$('#mapm').hidden){if(e.key==='Escape')closeMap();return}
if(e.key==='Escape'){closePop();closeSyl();$('#refpop').hidden=true;return}
const t=e.target;if(t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;
if((t.matches&&t.matches('.ms,.tsec,.ctl'))&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.click();return}
if(!paged||e.altKey||e.ctrlKey||e.metaKey)return;
if(['ArrowRight','PageDown'].includes(e.key)){e.preventDefault();go(K+1)}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(K-1)}else if(e.key==='Home'){e.preventDefault();go(0)}else if(e.key==='End'){e.preventDefault();go(NS-1)}});
$('#prev').addEventListener('click',()=>go(K-1));$('#next').addEventListener('click',()=>go(K+1));$('#fnext').addEventListener('click',e=>go(+e.currentTarget.dataset.to));
$('#bview').addEventListener('click',()=>setPaged(!paged));
$('#bstudy').addEventListener('click',()=>{study=!study;store.set('study',study?'1':'0');applyStudy();toast(study?`段階表示にしました。節を読み終えて「読んだ」を押すと、次の節が開きます（${readN}／${ORDER.length}節を読了）。`:'すべての節を表示しました。');if(study)requestAnimationFrame(()=>reveal($('#s-'+(ORDER[readN]||ORDER[ORDER.length-1]))))});

/* ---------- 系譜図の囲み（見開きでは反対側のページに重ねる） ---------- */
const HOME={};
function placePanels(){for(const id of ['lpanel']){const p=$('#'+id);if(!HOME[id])HOME[id]=p.parentElement;if(paged){if(p.parentElement!==document.body)document.body.append(p)}else{p.classList.remove('open');for(const k of ['left','top','width','height'])p.style.removeProperty(k);if(p.parentElement===document.body)HOME[id].append(p)}}}
function openPop(p,anchor){if(!paged)return;
/* 囲みは .frame の外（body の直下）に置くため、縮小後の実際の座標で位置を決める */
const R=RB.call(book),ar=anchor?RB.call(anchor):null;let left,width;
if(cpp===1){left=R.left;width=R.width}else{const half=(R.width-GAP)/2;const onLeft=ar?((ar.left+ar.right)/2<R.left+R.width/2):true;left=onLeft?R.left+half+GAP:R.left;width=half}
Object.assign(p.style,{left:left+'px',top:R.top+'px',width:width+'px',height:R.height+'px'});
if(!$('.x',p))($('.phd',p)||p).insertAdjacentHTML('beforeend','<button class="x" type="button" aria-label="閉じる" title="閉じる">✕</button>');
p.classList.add('open');}
function closePop(){for(const p of $$('.panel.open'))p.classList.remove('open')}

$('#mbar').addEventListener('click',e=>{if(!H.classList.contains('qpon'))return;const b=e.target.closest('.mi');if(!b)return;$('#qpback').click();if(b.id==='bquiz')e.stopImmediatePropagation()},true);
$('#bquiz').addEventListener('click',()=>{location.hash='quiz'});


/* ---------- 出典のポップアップ ---------- */
function showRef(n){const r=REFS[n-1];if(!r)return;const url=(r.match(/https?:\/\/\S+$/)||[''])[0];const pop=$('#refpop');
pop.classList.remove('term');pop.innerHTML=`<div class="rph"><p class="tt">文献 [${n}]</p><button class="x" type="button" aria-label="閉じる" title="閉じる">✕</button></div><div class="rpb"><p>${esc(url?r.slice(0,-url.length):r)}${url?`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a>`:''}</p><button class="chip" data-refall="${n}">参考文献の一覧で見る</button></div>`;pop.hidden=false}


/* ---------- 用語の説明ポップアップ ---------- */
const GL=new Map(Object.entries(GLOSS).map(([k,v])=>[norm(k),{label:k,d:v[0],s:v[1],it:v[2]}]));
function showTerm(label,from){const n=norm(label);const g=GL.get(n),t=TERM.get(n);const pop=$('#refpop');
const secs=[...new Set([...(g?[g.s]:[]),...(t?t.secs:[])])].filter(id=>SM[id]);
const note=NOTE[label]||NOTE[t&&t.label];
pop.innerHTML=`<div class="rph"><p class="tt">${esc(g?g.label:t?t.label:label)}</p><button class="x" type="button" aria-label="閉じる" title="閉じる">✕</button></div><div class="rpb">${g?`<p>${esc(g.d)}</p>`:'<p class="sub">この語の説明は、本文の節を参照してください。</p>'}${g&&g.it?`<dl class="gi">${g.it.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`:''}${(()=>{const ph=PHOTOS[g?g.label:label];return ph?`<div class="gph">${ph.map(p=>`<figure><img src="${p.f}" alt="${esc(p.c)}"><figcaption>${esc(p.c)}<small>${p.cr}</small></figcaption></figure>`).join('')}</div>`:''})()}${note?`<p class="nt">${esc(note)}</p>`:''}<div class="chips">${secs.slice(0,4).map(id=>`<button class="chip s" style="--c:${LINES[SM[id].l].c}" data-go="${id}">${SECN[id]} ${esc(SM[id].t)}</button>`).join('')}</div></div>`;
pop.hidden=false;pop.classList.add('term');if(window.renderMathInElement)try{renderMathInElement(pop,{delimiters:[{left:'\\(',right:'\\)',display:false}],throwOnError:false})}catch(e){}}


function openSyl(btn){const y=btn.closest('.syl');let m=$('#sylm');if(!m){document.body.insertAdjacentHTML('beforeend','<div id="sylm" class="modal" hidden><div class="mbox" role="dialog" aria-modal="true" aria-label="この章のシラバス"><div class="mhead"><h2>この章の<mark>シラバス</mark></h2><button class="x" type="button" id="sylx" aria-label="閉じる" title="閉じる">✕</button></div><div class="mbody"><div class="syl"></div></div></div></div>');m=$('#sylm')}
const c=$('.syl',m);c.innerHTML=y.innerHTML;const mo=c.querySelector('.sylmore');if(mo)mo.hidden=true;m.hidden=false;$('#sylx').focus()}
function closeSyl(){const m=$('#sylm');if(m)m.hidden=true}
/* ---------- 全体のクリック ---------- */
document.addEventListener('click',e=>{
if(e.target.closest('#refpop .x')){$('#refpop').hidden=true;return}
const ra=e.target.closest('[data-refall]');if(ra){$('#refpop').hidden=true;closeTL();reveal($('#ref-'+ra.dataset.refall)||$('#refs'),false);return}
const rf=e.target.closest('a.ref');if(rf){e.preventDefault();showRef(+rf.dataset.n);return}
if(e.target.closest('.panel .x')){closePop();return}
const dn=e.target.closest('[data-done]');if(dn){markRead(dn.dataset.done);return}
const ctl=e.target.closest('.ctl');if(ctl){openTL(ctl.dataset.tl);return}
if(e.target.closest('#bmap,#mapbig')){if($('#mapm').hidden)openMap();else closeMap();return}
if(e.target.id==='mapx'||e.target.id==='mapm'){closeMap();return}
if(!$('#mapm').hidden&&e.target.closest('#mapm [data-go]'))closeMap();
if(e.target.closest('#btoc')){if($('#tocm').hidden)openTOC();else closeTOC();return}
if(e.target.id==='tocx'||e.target.id==='tocm'){closeTOC();return}
if(!$('#tocm').hidden&&e.target.closest('#tocm a,#tocm [data-go]'))closeTOC();
const go2=e.target.closest('[data-go]');if(go2){e.preventDefault();const id=go2.dataset.go;closeSyl();$('#refpop').hidden=true;window.qpHide&&qpHide();if(!$('#tlm').hidden)closeTL();closePop();reveal($('#s-'+id));return}
const nd=e.target.closest('[data-node]');if(nd){const id=nd.dataset.node;if(nd.closest('#lfig')){selectN(id,false);if(paged)openPop($('#lpanel'),nd)}else{curN=id;closePop();reveal($('#lineage'),false);selectN(id,false);if(paged)requestAnimationFrame(()=>openPop($('#lpanel'),$('#lfig')))}return}
if(e.target.closest('[data-sylall]')){openSyl(e.target.closest('[data-sylall]'));return}
if(e.target.id==='sylx'||e.target.id==='sylm'){closeSyl();return}
const kb=e.target.closest('#chapters b.k');if(kb){e.preventDefault();showTerm(kb.textContent.trim());return}
const tm=e.target.closest('[data-term]');if(tm){const t=TERM.get(tm.dataset.term);if(tm.closest('#chapters')||tm.closest('#sylm')){showTerm(t?t.label:tm.textContent);return}$('#q').value=t?t.label.replace(/\s*\(.*\)$/,''):'';renderTerms();closePop();reveal($('#q'));return}
const a=e.target.closest('a[href^="#"]');if(a){const h=a.getAttribute('href').slice(1);const el=h?document.getElementById(ALIASH[h]||h):$('#top');if(h==='quiz'||h==='quiz-stats')return;if(el){e.preventDefault();window.qpHide&&qpHide();history.replaceState(null,'','#'+h);reveal(el)}}
});
document.addEventListener('mouseover',e=>{const m=e.target.closest('#metro .ms,#mapb .ms');hotLinks(m?m.dataset.go:null)});
document.addEventListener('focusin',e=>{const m=e.target.closest&&e.target.closest('#metro .ms,#mapb .ms');hotLinks(m?m.dataset.go:null)});
$('#lfig').addEventListener('keydown',e=>{const nd=e.target.closest('.nd');if(nd&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectN(nd.dataset.node,false);if(paged)openPop($('#lpanel'),nd)}});
const ALIASH={map:'tocmap',pairs:'ch-C',law:'ch-J'};
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h==='quiz'||h==='quiz-stats')return;const el=document.getElementById(ALIASH[h]||h);if(el)reveal(el,false)});

/* ---------- はじめに ---------- */
/* 検証用：旧版の序章（--josho のときだけ要素がある） */
if($('#lines')){let h='',last='';for(const [L,def] of Object.entries(LINES)){if(def.f!==last){h+=`<div class="field">${esc(def.f)}分野</div>`;last=def.f}const st=S.filter(s=>s.l===L);h+=`<div class="line" style="--c:${def.c}"><div class="lh"><span class="lb">${L}</span><b>${esc(def.n)}</b><small>${st.length}駅</small></div><div class="track">`+st.map(s=>`<button class="st" data-s="${s.id}"><span class="code">${code(s)}</span><span class="nm">${esc(s.t)}</span>${XOF[s.id]?`<span class="tx">乗換${XOF[s.id].length}</span>`:''}</button>`).join('')+`</div></div>`}$('#lines').innerHTML=h;
$('#xfer tbody').innerHTML=SHARED.map(([n,e])=>`<tr><td><b>${esc(e.label)}</b></td><td><div class="chips">${e.secs.map(sChip).join('')}</div></td><td>${esc(NOTE[n]||'同じ用語が複数の節にあります。節ごとの文脈で確かめてください。')}</td></tr>`).join('');
$('#concept tbody').innerHTML=CONCEPT.map(([t,ss,d])=>`<tr><td><b>${esc(t)}</b></td><td><div class="chips">${ss.map(sChip).join('')}</div></td><td>${esc(d)}</td></tr>`).join('')}
buildBook();linkRefs();document.querySelectorAll('a.xs').forEach(a=>{const id=a.dataset.go;if(SECN[id]){a.textContent=SECN[id]+'節';a.title=SM[id].t}});drawMetro();
$('#stat').innerHTML=`<b>10</b>章・<b>${S.length}</b>節・図<b>${$$('#chapters figure').length}</b>点・発展<b>${$$('#chapters .adv,#chapters .advl,#chapters h5.advh').length}</b>項・年表<b>${TLINE.length}</b>件`;
calc();drawN();renderTerms();quiz();
const vpref=store.get('view','');
applyStudy();
/* 起動：数式を組み、本文の字形をすべて読み込み、章の1ページ目を詰めてから、1回だけ組む
   （字形の分割ファイルが届くたびに本全体を組み直すのを防ぐ） */
const wantPaged=vpref?vpref==='paged':innerHeight>=460;
H.classList.add('fwait');if(wantPaged)H.classList.add('paged');
let mathDone,mathOK=false;const mathP=new Promise(r=>mathDone=()=>{mathOK=true;r()});
const refit=()=>{if(paged){const a=lastKeep||savedA||anchorEl();measure();go(a&&spreadOf(a)>=0?spreadOf(a):K,true)}};
window.__math=()=>{try{renderMathInElement($('#chapters'),{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false})}catch(err){}mathDone();if(!H.classList.contains('fwait')){foldKey='';refit()}};
if(window.renderMathInElement)window.__math();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let FONTPRE=[],FONTOK=false;
const fontsReady=(async()=>{try{await Promise.race([mathP,sleep(3000)]);if(!document.fonts||!document.fonts.load)return;const tx=[...new Set(flow.textContent.replace(/\s+/g,''))].join('');
const fs=FONTPRE=['500 15px "Noto Serif JP"','700 15px "Noto Serif JP"','400 15px "Noto Sans JP"','500 15px "Noto Sans JP"','700 15px "Noto Sans JP"','600 15px "Inter Tight"','700 15px "Inter Tight"','800 15px "Inter Tight"'];
const kt=[...new Set([...document.querySelectorAll('#chapters .katex')].map(e=>e.textContent).join('').replace(/\s+/g,''))].join('');
const kf=kt?['400 15px KaTeX_Main','italic 400 15px KaTeX_Math','700 15px KaTeX_Main','400 15px KaTeX_Size1','400 15px KaTeX_Size2','400 15px KaTeX_Size3','400 15px KaTeX_Size4','400 15px KaTeX_AMS','italic 700 15px KaTeX_Math','400 15px KaTeX_Caligraphic']:[];
await Promise.race([Promise.all([...fs.map(f=>document.fonts.load(f,tx).catch(()=>0)),...kf.map(f=>document.fonts.load(f,kt).catch(()=>0))]).then(()=>{FONTOK=true}),sleep(6000)])}catch(e){}})();
plist();
fontsReady.then(()=>{for(const g of segs())if(!g.lastElementChild||!g.lastElementChild.classList.contains('segend')){const e=document.createElement('i');e.className='segend';e.setAttribute('aria-hidden','true');g.append(e)}
if(wantPaged){paged=true;const NOLZ=/[?&]nolz\b/.test(location.search);
 /* 開く位置の章と、その次の章だけを先に組む。ほかの章は表示した後に1章ずつ組む */
 let t=null;if(location.hash&&!/^#quiz/.test(location.hash)){const h=location.hash.slice(1);t=document.getElementById(ALIASH[h]||h)}else{const i=+store.get('pos','-1');if(i>=0)t=plist()[i]}
 const ss=segs(),ti=Math.max(0,t?ss.findIndex(g=>g===t||g.contains(t)):0),keep=new Set([ss[ti],ss[ti+1]]);
 if(!NOLZ)for(const g of ss)if(!keep.has(g)){g.classList.add('lz');LZ.add(g)}
 const ph=geom();foldKey=ph+'x'+COLW;fitPh(ph);fitOpen(ph)}
else lzFin()
H.classList.remove('fwait');
setPaged(wantPaged,true);
/* 開く位置：リンクの指定（#…）があればそこ。2度目以降の訪問なら、前回閉じた時点の位置。初めての訪問なら表紙 */
if(location.hash&&!/^#quiz/.test(location.hash)){const h=location.hash.slice(1);const el=document.getElementById(ALIASH[h]||h);if(el)requestAnimationFrame(()=>reveal(el,false))}
else{const i=+store.get('pos','-1');if(!(i>=0&&goEl(plist()[i]))){if(paged)go(0);else scrollTo(0,0)}}
H.classList.add('rdy');if(!LZ.size)lzFin();else lzProg();lzNext();if(document.fonts)window.__preF=new Set([...document.fonts].filter(f=>f.status==='loaded'));
/* 画像の先読み。loading="lazy" の画像は、そのページを開いた時点で読み込みとデコードが始まり、表示が遅れる。
   表示の準備ができた後、手が空いた時間に、すべての画像を3枚ずつ読み込んでデコードしておく（合計約1.6MB）。
   画像は width・height を持つため、読み込んでもレイアウトは変わらない */
(window.requestIdleCallback||setTimeout)(()=>{const im=[...document.querySelectorAll('img[loading="lazy"]')];let i=0;
 const nx=()=>{if(i>=im.length)return;const g=im[i++];g.loading='eager';(g.decode?g.decode():Promise.resolve()).catch(()=>{}).then(nx)};nx();nx();nx()},{timeout:2000});
/* 組版の後にフォントが届いたときだけ組み直す。組版の前に読み込みが済んでいれば、組み直さない（本全体の組版は数秒かかるため） */
if(document.fonts&&document.fonts.addEventListener){let ft=0;document.fonts.addEventListener('loadingdone',e=>{if(!H.classList.contains('rdy'))return;const pre=window.__preF||new Set();/* 起動時に本文の全字形を読み込んだ書体と太さなら、後から届いた分は本文以外（ボタン・ポップアップ）の字形なので組み直さない */const fw=new Set(FONTPRE.map(x=>{const m=x.match(/^(\d+) \S+ "?([^"]+)"?$/);return m?m[2]+' '+m[1]:''}));if(e.fontfaces.every(f=>pre.has(f)||FONTOK&&fw.has(f.family.replace(/"/g,'')+' '+f.weight)))return;clearTimeout(ft);ft=setTimeout(()=>{foldKey='';refit()},400)})}});

{const mq=matchMedia('(prefers-reduced-motion: reduce)');const f=()=>{for(const v of $$('#chapters figure.il svg'))if(v.querySelector('animate,animateTransform,animateMotion,set')){if(mq.matches){v.pauseAnimations();v.setCurrentTime(+(v.dataset.still||0))}}};f();if(mq.addEventListener)mq.addEventListener('change',f)}

/* ---------- 画面外の動く図を止める ---------- */
{const rm=matchMedia('(prefers-reduced-motion: reduce)');const vs=$$('#chapters figure.il svg').filter(v=>v.querySelector('animate,animateTransform,animateMotion,set'));
for(const v of vs)v.pauseAnimations();
if(!rm.matches&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting&&!rm.matches)e.target.unpauseAnimations();else e.target.pauseAnimations()}},{threshold:0.01});for(const v of vs)io.observe(v)}}
