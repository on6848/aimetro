/* 探索アルゴリズムの比較（第2章 2.1）。同じ重み付きの格子迷路で、幅優先探索・深さ優先探索・ダイクストラ法・A*探索を1手ずつ動かす。
   組版への配慮：要素は初期化のときに1回だけ作り、その後は属性とテキストノードの値（data）だけを書き換える。
   本文の MutationObserver（flowMO）は childList だけを監視するため、書き換えで組み直しが起きない。高さは .vz の style で固定する。
   探索の規則（タイブレーク）は scratchpad の ref.py（Python）と同じにしてある。 */
(function(){
const GRID=["...#......",".#.#.####.","S..~~~~..G",".#.##.#.#.",".........#","....#....."];
const R=GRID.length,C=GRID[0].length,MUD=5;
const at=(r,c)=>GRID[r][c];
let S,G;for(let r=0;r<R;r++)for(let c=0;c<C;c++){if(at(r,c)==='S')S=r*C+c;if(at(r,c)==='G')G=r*C+c}
const cost=i=>at(i/C|0,i%C)==='~'?MUD:1;
const DIRS=[[-1,0],[0,1],[1,0],[0,-1]];/* 上・右・下・左 */
function nb(i){const r=i/C|0,c=i%C,o=[];for(const [dr,dc] of DIRS){const y=r+dr,x=c+dc;if(y>=0&&y<R&&x>=0&&x<C&&at(y,x)!=='#')o.push(y*C+x)}return o}
const hM=i=>Math.abs((i/C|0)-(G/C|0))+Math.abs(i%C-G%C);
/* 各アルゴリズムを最後まで実行し、1手（1回の展開）ごとの記録を返す。frames[k]={u:展開したノード, fr:展開後のフロンティア} */
function run(alg){const order=[],frames=[],par=new Map();
 if(alg==='bfs'){const q=[S];let h=0;par.set(S,-1);
  while(h<q.length){const u=q[h++];order.push(u);if(u!==G)for(const v of nb(u))if(!par.has(v)){par.set(v,u);q.push(v)}frames.push(q.slice(h));if(u===G)break}}
 else if(alg==='dfs'){const st=[[S,-1]],done=new Set();
  while(st.length){const [u,p]=st.pop();if(done.has(u))continue;done.add(u);par.set(u,p);order.push(u);
   if(u!==G){const n=nb(u).reverse();for(const v of n)if(!done.has(v))st.push([v,u])}
   frames.push(st.filter(e=>!done.has(e[0])).map(e=>e[0]));if(u===G)break}}
 else{const useH=alg==='astar',g=new Map([[S,0]]),done=new Set(),pq=[];let cnt=0;par.set(S,-1);
  const key=v=>[g.get(v)+(useH?hM(v):0),useH?hM(v):0,cnt++];
  const less=(a,b)=>a[0][0]-b[0][0]||a[0][1]-b[0][1]||a[0][2]-b[0][2];
  pq.push([key(S),S]);
  while(pq.length){let bi=0;for(let i=1;i<pq.length;i++)if(less(pq[i],pq[bi])<0)bi=i;const [,u]=pq.splice(bi,1)[0];
   if(done.has(u))continue;done.add(u);order.push(u);
   if(u!==G)for(const v of nb(u)){if(done.has(v))continue;const ng=g.get(u)+cost(v);if(!g.has(v)||ng<g.get(v)){g.set(v,ng);par.set(v,u);pq.push([key(v),v])}}
   frames.push([...new Set(pq.map(e=>e[1]).filter(v=>!done.has(v)))]);if(u===G)break}}
 const path=[];if(par.has(G)){for(let v=G;v!==-1;v=par.get(v))path.push(v);path.reverse()}
 return {order,frames,path,cost:path.slice(1).reduce((a,v)=>a+cost(v),0)}}
const ALGS=[['bfs','幅優先探索','キュー（先入れ先出し）で、見つけた順に調べる。隣のマスは上→右→下→左の順に見つけ、見つけた時点で印を付けて二度は入れない。マスのコストは使わない。'],
 ['dfs','深さ優先探索','スタック（後入れ先出し）で、最後に見つけたマスから調べる。隣のマスのうち上を最初に取り出し、次に右→下→左の順になる。取り出した時点で印を付ける。マスのコストは使わない。'],
 ['dijkstra','ダイクストラ法','スタートからのコストの合計 g が最小のマスを取り出す。g が同じなら、先にフロンティアに入れたマスを先に取り出す（一様コスト探索と同じ）。'],
 ['astar','A*探索','f＝g＋h が最小のマスを取り出す。h はゴールまでのマンハッタン距離（上下左右の歩数）。f が同じなら h が小さいマス、さらに同じなら先に入れたマスを先に取り出す。']];
const RES={};for(const [k] of ALGS)RES[k]=run(k);
window.__vzSearch=Object.fromEntries(ALGS.map(([k])=>[k,{expanded:RES[k].order.length,edges:RES[k].path.length-1,cost:RES[k].cost,order:RES[k].order.map(i=>[i/C|0,i%C])}]));
const CSS=`.vz-s{display:flex;flex-direction:column;gap:6px;height:100%;box-sizing:border-box;padding:8px 8px 6px;border:2px solid #161616;border-radius:10px;background:#fff;font:500 12.5px/1.45 var(--sans,'Noto Sans JP',sans-serif);color:#161616;overflow:hidden;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.vz-s .vz-row{display:flex;flex-wrap:nowrap;gap:4px;flex:none}
.vz-s button{flex:1 1 0;min-width:0;font:700 12px/1.2 var(--sans,'Noto Sans JP',sans-serif);color:#161616;background:#fff;border:1.6px solid #161616;border-radius:7px;padding:6px 2px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vz-s button[aria-pressed="true"]{background:#ffd23f}
.vz-s button:focus-visible{outline:3px solid #161616;outline-offset:1px}
.vz-s button:disabled{color:#8c8b86;border-color:#c9c8c3;cursor:default}
.vz-s .vz-cv{flex:1 1 auto;min-height:0;display:flex;justify-content:center}
.tx figure.il .vz-s svg,.vz-s svg{display:block;width:auto;height:100%;max-width:100%;max-height:none;margin:0 auto}
.vz-s .vz-st{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;flex:none}
.vz-s .vz-st div{border:1.4px solid #161616;border-radius:7px;padding:2px 4px;text-align:center;font-size:11px;line-height:1.3;white-space:nowrap;overflow:hidden}
.vz-s .vz-st b{display:block;font-size:16px;line-height:1.25}
.vz-s .vz-rule{flex:none;height:3.9em;overflow:hidden;font-size:11.5px;line-height:1.3;color:#161616}
.vz-s .vz-lg{flex:none;font-size:10.5px;line-height:1.3;color:#5d5d5d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vz-s .vz-lg i{display:inline-block;width:10px;height:10px;border:1.2px solid #161616;vertical-align:-1px;margin:0 3px 0 6px}
.vz-s .c-wall{fill:#161616}.vz-s .c-1{fill:#fff}.vz-s .c-5{fill:#c9c8c3}
.vz-s .c-1.ex{fill:#fff3b0}.vz-s .c-5.ex{fill:#e3d9a0}
.vz-s .c-1.fr,.vz-s .c-5.fr{stroke-dasharray:3 2}
.vz-s .c-1.pa,.vz-s .c-5.pa{fill:#ffd23f;stroke-width:2.6}
.vz-s .c-1.now,.vz-s .c-5.now{stroke-width:3}
.vz-s .vz-pl{align-items:center;gap:6px;background:#f6f5f1;border-radius:9px;padding:4px 8px}
.vz-s .vz-pl button{flex:none;width:32px;height:30px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:15px}
.vz-s .vz-pl button.pp{width:42px;background:#161616;color:#fff;border-color:#161616}
.vz-s .vz-pl button.pp[aria-pressed="true"]{background:#161616}
.vz-s .vz-pl button:disabled{background:transparent}
.tx figure.il .vz-s .vz-pl svg,.vz-s .vz-pl svg{width:14px;height:14px;max-width:none;margin:0;fill:currentColor}
.vz-s .vz-pl svg[hidden]{display:none}
.vz-s .vz-pg{flex:1 1 auto;height:6px;border-radius:3px;background:#dcdad4;position:relative;overflow:hidden;margin-left:4px}
.vz-s .vz-pg i{position:absolute;left:0;top:0;bottom:0;width:0;background:#161616}
.vz-s .vz-pn{flex:none;font-size:11px;color:#5d5d5d;min-width:4.5em;text-align:right}`;
function el(n,a,p){const e=document.createElementNS('http://www.w3.org/2000/svg',n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function h(tag,cls,p,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.appendChild(document.createTextNode(txt));if(p)p.appendChild(e);return e}
function init(root){if(root.dataset.vzOk)return;root.dataset.vzOk='1';
 if(!document.getElementById('vz-css')){const s=document.createElement('style');s.id='vz-css';s.textContent=CSS;document.head.appendChild(s)}
 const box=h('div','vz-s',null);
 const r1=h('div','vz-row',box),r2=h('div','vz-row',box);
 const ab=ALGS.map(([k,n])=>{const b=h('button',null,r1,n);b.type='button';b.dataset.a=k;b.setAttribute('aria-pressed','false');return b});
 r2.classList.add('vz-pl');
 const IC={reset:'M2 2h2.2v12H2zM15 2v12L5.5 8z',play:'M4 1.5l10.5 6.5L4 14.5z',pause:'M3 2h3.6v12H3zM9.4 2H13v12H9.4z',step:'M2 2l8.5 6L2 14zM11.6 2h2.4v12h-2.4z',end:'M1 2.5l6.2 5.5L1 13.5zM7.4 2.5l6.2 5.5-6.2 5.5zM13.8 2.5H16v11h-2.2z'};
 function ib(lab,d,cls){const b=h('button',cls,r2);b.type='button';b.setAttribute('aria-label',lab);b.title=lab;for(const x of d){const v=el('svg',{viewBox:'0 0 16 16','aria-hidden':'true'},b);el('path',{d:IC[x]},v)}return b}
 const bReset=ib('最初から',['reset']),bPlay=ib('自動再生',['play','pause'],'pp'),bStep=ib('1手進む',['step']),bEnd=ib('最後まで',['end']);
 const [icPlay,icPause]=bPlay.querySelectorAll('svg');icPause.setAttribute('hidden','');
 const pg=h('div','vz-pg',r2),pgi=h('i',null,pg);const pn=h('span','vz-pn',r2,'0 / 0');const pnTx=pn.firstChild;
 const cv=h('div','vz-cv',box);const CS=40,W=C*CS,HH=R*CS;
 const svg=el('svg',{viewBox:`-2 -2 ${W+4} ${HH+4}`,role:'img','aria-label':'10列6行の格子迷路。黒は壁、灰色はコスト5のマス、白はコスト1のマス。左の列の中央にスタートS、右の列の中央にゴールGがある。中央の行を直進すると灰色のマスを4つ通る'},cv);
 const cells=[],nums=[];
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){const i=r*C+c,ch=at(r,c);
  const rc=el('rect',{x:c*CS+1,y:r*CS+1,width:CS-2,height:CS-2,rx:4,class:ch==='#'?'c-wall':ch==='~'?'c-5':'c-1',stroke:'#161616','stroke-width':ch==='#'?0:1.2},svg);cells.push(rc);
  if(ch==='~')el('text',{x:c*CS+CS-4,y:r*CS+11,'text-anchor':'end','font-size':8.5,fill:'#5d5d5d'},svg).appendChild(document.createTextNode('5'));
  if(ch==='S'||ch==='G')el('text',{x:c*CS+5,y:r*CS+12,'font-size':10,'font-weight':700,fill:'#161616'},svg).appendChild(document.createTextNode(ch));
  const t=el('text',{x:c*CS+CS/2,y:r*CS+CS/2+5.5,'text-anchor':'middle','font-size':14,'font-weight':700,fill:'#161616'},svg);const tn=document.createTextNode('');t.appendChild(tn);nums.push(tn)}
 const st=h('div','vz-st',box);const sv=[];
 for(const lb of ['展開ノード数','経路の辺数','経路の総コスト','フロンティア']){const d=h('div',null,st);const b=h('b',null,d,'–');d.appendChild(document.createTextNode(lb));sv.push(b.firstChild)}
 const rule=h('div','vz-rule',box,'');const ruleTx=rule.firstChild;
 const lg=h('div','vz-lg',box);lg.innerHTML='<i style="background:#fff"></i>コスト1<i style="background:#c9c8c3"></i>コスト5<i style="background:#161616"></i>壁<i style="background:#fff3b0"></i>展開済み（数字＝順番）<i style="background:#fff;border-style:dashed"></i>フロンティア<i style="background:#ffd23f"></i>経路';
 root.appendChild(box);
 let alg='bfs',k=0,timer=null;
 function draw(){const R0=RES[alg],n=R0.order.length,done=k>=n;const ex=new Map();for(let j=0;j<k;j++)ex.set(R0.order[j],j+1);
  const fr=new Set(k>0?R0.frames[k-1]:[S]);const pa=new Set(done?R0.path:[]);const now=k>0?R0.order[k-1]:-1;
  for(let i=0;i<cells.length;i++){const ch=GRID[i/C|0][i%C];if(ch==='#')continue;const base=ch==='~'?'c-5':'c-1';
   cells[i].setAttribute('class',base+(pa.has(i)?' pa':ex.has(i)?' ex':'')+(fr.has(i)&&!ex.has(i)?' fr':'')+(i===now&&!done?' now':''));
   const v=ex.has(i)?String(ex.get(i)):'';if(nums[i].data!==v)nums[i].data=v}
  sv[0].data=String(k);sv[1].data=done?String(R0.path.length-1):'–';sv[2].data=done?String(R0.cost):'–';sv[3].data=String(fr.size);
  const nm=ALGS.find(a=>a[0]===alg);ruleTx.data=nm[2]+(done?'　ゴールを取り出したので終了。':'　ゴールを取り出した時点で終了する。');
  const fo=document.activeElement;bStep.disabled=bEnd.disabled=done;if(done&&(fo===bStep||fo===bEnd))bReset.focus({preventScroll:true});for(const b of ab)b.setAttribute('aria-pressed',String(b.dataset.a===alg));
  if(timer){icPlay.setAttribute('hidden','');icPause.removeAttribute('hidden')}else{icPause.setAttribute('hidden','');icPlay.removeAttribute('hidden')}
  const lb=timer?'停止':'自動再生';bPlay.setAttribute('aria-label',lb);bPlay.title=lb;bPlay.setAttribute('aria-pressed',String(!!timer));
  pgi.style.width=(100*Math.min(k,n)/n).toFixed(1)+'%';const pt=k+' / '+n;if(pnTx.data!==pt)pnTx.data=pt}
 function stop(){if(timer){clearInterval(timer);timer=null}}
 function step(){if(k<RES[alg].order.length)k++;if(k>=RES[alg].order.length)stop();draw()}
 r1.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stop();alg=b.dataset.a;k=0;draw()});
 bStep.addEventListener('click',()=>{stop();step()});
 bEnd.addEventListener('click',()=>{stop();k=RES[alg].order.length;draw()});
 bReset.addEventListener('click',()=>{stop();k=0;draw()});
 bPlay.addEventListener('click',()=>{if(timer){stop();draw();return}if(k>=RES[alg].order.length)k=0;timer=setInterval(step,260);draw()});
 /* 図の中の操作でページがめくれないようにする（本文側：矢印キー・スワイプ・ホイール） */
 for(const ev of ['keydown','touchstart','touchend','wheel'])box.addEventListener(ev,e=>{if(ev!=='keydown'||/^(Arrow|Page|Home|End)/.test(e.key))e.stopPropagation()},{passive:true});
 draw()}
function initAll(){for(const r of document.querySelectorAll('.vz[data-viz="search"]'))init(r);try{if(typeof flowMO!=='undefined'&&flowMO)flowMO.takeRecords()}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initAll);else initAll();
})();
