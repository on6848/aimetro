/* ---------- 確認クイズ：計算問題の自動生成 ----------
   出題のたびに数値を変え、正解と途中式をここで計算する。
   各生成器は (R) => {q, n, dp, u, e, v, fig?, c?, w?} を返す。
     q：問題文、n：正解の数値、dp：答える小数の桁数、u：単位、e：解説（途中式）、v：検証用の入力値
     c と w を返すときは4択（c[0] が正解、w[i] は c[i+1] が誤りである理由）として出題する
   検証は tests/qgen_test.js が、別に書いた計算で数千通りの数値について行う。 */
const QGEN=(()=>{
/* 四捨五入：絶対値で丸める（Math.round は負の数の端数0.5を0の向きに丸めるため使わない）。1e-9 は浮動小数点の誤差を吸収する */
const fx=(x,dp)=>{const s=(Math.sign(x)*Math.round(Math.abs(x)*10**dp+1e-9)/10**dp).toFixed(dp);return s==='-0'||/^-0\.0*$/.test(s)?s.slice(1):s};
const sg=x=>x<0?`(${x})`:String(x);
const sig=z=>1/(1+Math.exp(-z));
const lg2=x=>Math.log(x)/Math.log(2);
const H2=ps=>-ps.filter(p=>p>0).reduce((s,p)=>s+p*lg2(p),0);
const tbl=(head,rows)=>`<table class="qt"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
const dpTxt=dp=>dp===0?'整数で答えよ。':`小数第${dp+1}位を四捨五入し、小数第${dp}位まで答えよ。`;
const G={
/* 1. 畳み込み層の出力サイズ */
cnnOut(R){let W,F,P,S;do{W=R.pick([28,32,56,64,96,112,128,224,227]);F=R.pick([1,3,5,7,11]);S=R.pick([1,1,2,2,4]);P=R.pick([0,0,1,2,3])}while(F>W||(W+2*P-F)%S!==0||(F===11&&S<4)||(S===4&&F<7));
 const o=(W+2*P-F)/S+1;
 return{q:`縦横 ${W}×${W} の入力に、フィルタの大きさ ${F}×${F}、ストライド ${S}、パディング ${P} の畳み込みを適用する。出力の縦（＝横）の大きさを${dpTxt(0)}`,n:o,dp:0,u:'',v:{W,F,S,P},
 e:`出力の大きさは \\( \\lfloor (W+2P-F)/S \\rfloor + 1 \\) で求める。\\( (${W}+2\\times${P}-${F})/${S}+1 = ${W+2*P-F}/${S}+1 = ${o} \\) である。パディングは入力の両側に付くため \\( 2P \\) を足し、最後の \\( +1 \\) はフィルタを置く最初の位置の分である。`}},
/* 2. 畳み込み層のパラメータ数 */
cnnParams(R){const F=R.pick([1,3,5]),Ci=R.pick([3,16,32,64]),Co=R.pick([8,16,32,64,128]),b=R.pick([true,false]);const n=F*F*Ci*Co+(b?Co:0);
 return{q:`入力チャネル数 ${Ci}、出力チャネル数 ${Co}、フィルタの大きさ ${F}×${F} の畳み込み層がある。バイアスを${b?'使う':'使わない'}とき、この層の学習するパラメータの数を${dpTxt(0)}`,n,dp:0,u:'個',v:{F,Ci,Co,b},
 e:`重みの数は（フィルタの縦×横×入力チャネル数）×出力チャネル数 \\( = ${F}\\times${F}\\times${Ci}\\times${Co} = ${F*F*Ci*Co} \\) である。${b?`バイアスは出力チャネルごとに1つあり、${Co} 個を足して ${n} 個になる。`:'バイアスを使わないため、重みの数がそのままパラメータの数になる。'}入力画像の縦横の大きさは、パラメータの数に関係しない。`}},
/* 3. 順伝播（2-2-1、ReLU） */
nnFwd(R){const x=[R.int(-2,3),R.int(-2,3)],W=[[R.int(-2,2),R.int(-2,2)],[R.int(-2,2),R.int(-2,2)]],b=[R.int(-1,1),R.int(-1,1)],v=[R.int(-2,2),R.int(-2,2)],c=R.int(-1,1);
 const u=[0,1].map(j=>W[j][0]*x[0]+W[j][1]*x[1]+b[j]),h=u.map(z=>Math.max(0,z)),y=v[0]*h[0]+v[1]*h[1]+c;
 return{q:`入力 \\( x=(${x[0]}, ${x[1]}) \\) を、隠れ層2ユニット（活性化関数 ReLU）と出力1ユニット（活性化関数なし）のネットワークに入れる。隠れ層 \\( j \\) の入力は \\( u_j = w_{j1}x_1 + w_{j2}x_2 + b_j \\)、出力は \\( y = v_1 h_1 + v_2 h_2 + c \\) である。重みは \\( w_{11}=${W[0][0]}, w_{12}=${W[0][1]}, b_1=${b[0]} \\)、\\( w_{21}=${W[1][0]}, w_{22}=${W[1][1]}, b_2=${b[1]} \\)、\\( v_1=${v[0]}, v_2=${v[1]}, c=${c} \\) である。出力 \\( y \\) を${dpTxt(0)}`,n:y,dp:0,u:'',v:{x,W,b,v,c},
 e:`1. 隠れ層の入力：\\( u_1 = ${sg(W[0][0])}\\times${sg(x[0])}+${sg(W[0][1])}\\times${sg(x[1])}+${sg(b[0])} = ${u[0]} \\)、\\( u_2 = ${sg(W[1][0])}\\times${sg(x[0])}+${sg(W[1][1])}\\times${sg(x[1])}+${sg(b[1])} = ${u[1]} \\)。\n2. ReLU：\\( h_1 = \\max(0, ${u[0]}) = ${h[0]} \\)、\\( h_2 = \\max(0, ${u[1]}) = ${h[1]} \\)。負の入力は0になる。\n3. 出力：\\( y = ${sg(v[0])}\\times${h[0]}+${sg(v[1])}\\times${h[1]}+${sg(c)} = ${y} \\)。`}},
/* 4. 逆伝播（1ニューロン、シグモイド、二乗誤差） */
bpGrad(R){const x=R.pick([0.5,1,1.5,2]),w=R.pick([-1,-0.5,0.5,1]),t=R.pick([0,1]);const u=w*x,y=sig(u),d=(y-t)*y*(1-y),g=d*x;
 return{q:`1つのニューロン \\( u = wx \\)、\\( y = \\sigma(u) \\)（シグモイド関数）と、誤差 \\( L = \\frac{1}{2}(y-t)^2 \\) がある。\\( x=${x} \\)、\\( w=${w} \\)、正解 \\( t=${t} \\) のとき、\\( \\partial L/\\partial w \\) を${dpTxt(3)}`,n:g,dp:3,u:'',v:{x,w,t},
 e:`連鎖律で \\( \\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial y}\\cdot\\frac{\\partial y}{\\partial u}\\cdot\\frac{\\partial u}{\\partial w} = (y-t)\\cdot\\sigma(u)(1-\\sigma(u))\\cdot x \\) と分ける。\n1. \\( u = ${w}\\times${x} = ${fx(u,2)} \\)、\\( y = \\sigma(${fx(u,2)}) \\approx ${fx(y,4)} \\)。\n2. \\( \\partial L/\\partial y = y-t \\approx ${fx(y-t,4)} \\)、\\( \\partial y/\\partial u = y(1-y) \\approx ${fx(y*(1-y),4)} \\)、\\( \\partial u/\\partial w = x = ${x} \\)。\n3. 積は \\( ${fx(y-t,4)}\\times${fx(y*(1-y),4)}\\times${x} \\approx ${fx(g,3)} \\) である。${g<0?'勾配が負のため、勾配降下法では w を増やす向きに更新する。':'勾配が正のため、勾配降下法では w を減らす向きに更新する。'}`}},
/* 5. 勾配降下法による重みの更新 */
gdStep(R){const a=R.pick([1,2,3]),c=R.int(-2,2),w0=R.pick([-2,-1,0,1,2,3,4]).valueOf(),eta=R.pick([0.05,0.1,0.2,0.25]);if(w0===c)return G.gdStep(R);const k=R.pick([1,2]);
 let w=w0;const st=[];for(let i=0;i<k;i++){const g=2*a*(w-c);const nw=w-eta*g;st.push(`\\( w_{${i+1}} = ${fx(w,4)} - ${eta}\\times${fx(g,4)} = ${fx(nw,4)} \\)`);w=nw}
 return{q:`誤差関数 \\( E(w) = ${a===1?'':a}(w ${c<0?'+':'-'} ${Math.abs(c)})^2 \\) を、勾配降下法で最小化する。初期値 \\( w_0 = ${w0} \\)、学習率 \\( \\eta = ${eta} \\) で ${k} 回更新した後の \\( w \\) を${dpTxt(2)}`,n:w,dp:2,u:'',v:{a,c,w0,eta,k},
 e:`勾配は \\( E'(w) = ${2*a}(w ${c<0?'+':'-'} ${Math.abs(c)}) \\) であり、更新式は \\( w \\leftarrow w - \\eta E'(w) \\) である。\n${st.join('\n')}\nw は最小点 \\( w=${c} \\) に近づいていく。学習率が大きすぎると、最小点を飛び越えて発散することがある。`}},
/* 6. 活性化関数の出力 */
act(R){const f=R.pick(['sigmoid','tanh','relu','leaky']);const z=R.pick([-3,-2,-1.5,-1,-0.5,0.5,1,1.5,2,3]);
 const F={sigmoid:[sig(z),'シグモイド関数 \\( \\sigma(z)=\\frac{1}{1+e^{-z}} \\)',`\\( \\frac{1}{1+e^{${-z}}} = \\frac{1}{1+${fx(Math.exp(-z),5)}} \\approx ${fx(sig(z),5)} \\)`],
  tanh:[Math.tanh(z),'tanh 関数 \\( \\tanh z=\\frac{e^{z}-e^{-z}}{e^{z}+e^{-z}} \\)',`\\( \\frac{e^{${z}}-e^{${-z}}}{e^{${z}}+e^{${-z}}} = \\frac{${fx(Math.exp(z),4)}-${fx(Math.exp(-z),4)}}{${fx(Math.exp(z),4)}+${fx(Math.exp(-z),4)}} \\approx ${fx(Math.tanh(z),5)} \\)`],
  relu:[Math.max(0,z),'ReLU \\( \\max(0,z) \\)',`\\( \\max(0, ${z}) = ${Math.max(0,z)} \\)`],
  leaky:[z>0?z:0.01*z,'Leaky ReLU（負の側の傾き 0.01）',z>0?`\\( z>0 \\) のため \\( ${z} \\)`:`\\( z<0 \\) のため \\( 0.01\\times(${z}) = ${fx(0.01*z,3)} \\)`]}[f];
 const dp=f==='leaky'?3:f==='relu'?1:3;
 return{q:`${F[1]}に \\( z=${z} \\) を入力したときの出力を${dpTxt(dp)}`,n:F[0],dp,u:'',v:{f,z},
 e:`${F[2]}。${f==='sigmoid'?'出力は0〜1の範囲に入り、z=0 で 0.5 になる。':f==='tanh'?'出力は−1〜1の範囲に入り、z=0 で 0 になる。':f==='relu'?'負の入力は0、正の入力はそのまま出力する。':'負の入力でも小さな傾きを残し、勾配が0にならないようにする。'}`}},
/* 7. ソフトマックス */
softmax(R){const z=[R.int(-1,3),R.int(-1,3),R.int(-1,3)];const k=R.int(0,2);const ex=z.map(Math.exp),S=ex.reduce((a,b)=>a+b,0),p=ex[k]/S;
 return{q:`3クラスの出力層の入力（ロジット）が \\( (${z.join(', ')}) \\) である。ソフトマックス関数を適用したとき、クラス${k+1} の確率を${dpTxt(3)}`,n:p,dp:3,u:'',v:{z,k},
 e:`ソフトマックス関数は \\( p_k = e^{z_k}/\\sum_j e^{z_j} \\) である。\\( e^{${z[0]}}\\approx${fx(ex[0],3)},\\ e^{${z[1]}}\\approx${fx(ex[1],3)},\\ e^{${z[2]}}\\approx${fx(ex[2],3)} \\) で、和は約 ${fx(S,3)} である。\\( p_${k+1} = ${fx(ex[k],3)}/${fx(S,3)} \\approx ${fx(p,3)} \\)。確率の合計は1になり、ロジットの差が同じなら確率の比も同じになる。`}},
/* 8. Attention（内積・スケーリング・softmax・重み付き和） */
attn(R){const d=2;const q=[R.int(-1,2),R.int(-1,2)],K=[[R.int(-1,2),R.int(-1,2)],[R.int(-1,2),R.int(-1,2)]],V=[R.int(0,4),R.int(0,4)];if(V[0]===V[1])return G.attn(R);
 const s=K.map(k=>(q[0]*k[0]+q[1]*k[1])/Math.sqrt(d)),ex=s.map(Math.exp),S=ex[0]+ex[1],a=ex.map(e=>e/S),o=a[0]*V[0]+a[1]*V[1];
 return{q:`Scaled Dot-Product Attention \\( \\mathrm{softmax}(qK^\\top/\\sqrt{d})V \\) を計算する。次元 \\( d=2 \\)、クエリ \\( q=(${q}) \\)、キー \\( k_1=(${K[0]}),\\ k_2=(${K[1]}) \\)、バリュー（スカラー）\\( v_1=${V[0]},\\ v_2=${V[1]} \\) のとき、出力を${dpTxt(2)}`,n:o,dp:2,u:'',v:{q,K,V},
 e:`1. 類似度（内積を \\( \\sqrt{2} \\) で割る）：\\( s_1 = (${q[0]}\\times${sg(K[0][0])}+${q[1]}\\times${sg(K[0][1])})/\\sqrt2 \\approx ${fx(s[0],3)} \\)、\\( s_2 = (${q[0]}\\times${sg(K[1][0])}+${q[1]}\\times${sg(K[1][1])})/\\sqrt2 \\approx ${fx(s[1],3)} \\)。\n2. softmax で重みにする：\\( a_1 \\approx ${fx(a[0],3)},\\ a_2 \\approx ${fx(a[1],3)} \\)（合計1）。\n3. バリューの重み付き和：\\( ${fx(a[0],3)}\\times${V[0]}+${fx(a[1],3)}\\times${V[1]} \\approx ${fx(o,2)} \\)。クエリとの類似度が高いキーのバリューほど、出力に強く反映される。`}},
/* 9. エントロピー・交差エントロピー・KL ダイバージェンス（底2） */
info(R){const D=[[0.5,0.5],[0.25,0.75],[0.5,0.25,0.25],[0.25,0.25,0.25,0.25],[0.125,0.125,0.25,0.5],[0.75,0.25]];let p=R.pick(D),q=R.pick(D.filter(x=>x.length===p.length&&x.join()!==p.join()));const kind=q?R.pick(['H','CE','KL']):'H';
 const H=H2(p),CE=q?-p.reduce((s,pi,i)=>s+pi*lg2(q[i]),0):0,KL=CE-H;const n={H,CE,KL}[kind];
 const P=`\\( P=(${p.join(', ')}) \\)`,Qs=q?`\\( Q=(${q.join(', ')}) \\)`:'';
 const qt={H:`分布 ${P} のエントロピー \\( H(P) \\)`,CE:`分布 ${P} と ${Qs} の交差エントロピー \\( H(P,Q) \\)`,KL:`分布 ${P} から見た ${Qs} の KL ダイバージェンス \\( D_{KL}(P\\|Q) \\)`}[kind];
 const eH=`\\( H(P) = -\\sum p_i\\log_2 p_i = ${p.map(x=>`${x}\\times${fx(-lg2(x),3)}`).join('+')} = ${fx(H,3)} \\)`;
 const eC=q?`\\( H(P,Q) = -\\sum p_i\\log_2 q_i = ${p.map((x,i)=>`${x}\\times${fx(-lg2(q[i]),3)}`).join('+')} = ${fx(CE,3)} \\)`:'';
 return{q:`${qt}を、対数の底を2（単位：ビット）として${dpTxt(3)}`,n,dp:3,u:'ビット',v:{p,q,kind},
 e:kind==='H'?`${eH}。すべての結果が等しい確率のときエントロピーは最大になり、1つの結果に偏るほど小さくなる。`:kind==='CE'?`${eC}。交差エントロピーは \\( H(P) \\) 以上になり、Q が P に一致するとき最小の \\( H(P) \\) になる。`:`\\( D_{KL}(P\\|Q) = H(P,Q) - H(P) \\) で求める。${eC}、${eH}。差は \\( ${fx(CE,3)} - ${fx(H,3)} = ${fx(KL,3)} \\) である。KL ダイバージェンスは0以上で、P と Q が一致するときだけ0になる。P と Q を入れ替えると値が変わる（対称でない）。`}},
/* 10. 混同行列と評価指標 */
metrics(R){const TP=R.int(5,60),FN=R.int(2,30),FP=R.int(2,40),TN=R.int(20,200);const m=R.pick(['acc','prec','rec','spec','f1']);
 const P=TP/(TP+FP),Rc=TP/(TP+FN),Sp=TN/(TN+FP),A=(TP+TN)/(TP+FP+FN+TN),F=2*P*Rc/(P+Rc);const n={acc:A,prec:P,rec:Rc,spec:Sp,f1:F}[m];
 const nm={acc:'正解率（Accuracy）',prec:'適合率（Precision）',rec:'再現率（Recall）',spec:'特異度（Specificity）',f1:'F値（F1）'}[m];
 const ex={acc:`\\( (TP+TN)/(TP+FP+FN+TN) = (${TP}+${TN})/${TP+FP+FN+TN} \\approx ${fx(A,3)} \\)`,prec:`\\( TP/(TP+FP) = ${TP}/(${TP}+${FP}) \\approx ${fx(P,3)} \\)。陽性と予測したもののうち、本当に陽性だった割合である`,rec:`\\( TP/(TP+FN) = ${TP}/(${TP}+${FN}) \\approx ${fx(Rc,3)} \\)。本当の陽性のうち、陽性と予測できた割合である`,spec:`\\( TN/(TN+FP) = ${TN}/(${TN}+${FP}) \\approx ${fx(Sp,3)} \\)。本当の陰性のうち、陰性と予測できた割合である`,f1:`適合率 \\( ${TP}/${TP+FP} \\approx ${fx(P,4)} \\) と再現率 \\( ${TP}/${TP+FN} \\approx ${fx(Rc,4)} \\) の調和平均 \\( 2PR/(P+R) \\approx ${fx(F,3)} \\)`}[m];
 return{q:`ある分類モデルの結果は次の混同行列のとおりである。${nm}を${dpTxt(3)}`,fig:tbl(['','予測：陽性','予測：陰性'],[['正解：陽性',`TP = ${TP}`,`FN = ${FN}`],['正解：陰性',`FP = ${FP}`,`TN = ${TN}`]]),n,dp:3,u:'',v:{TP,FN,FP,TN,m},
 e:`${ex}。`}},
/* 11. 回帰の誤差（MSE・RMSE・MAE） */
regErr(R){const N=R.pick([4,5]);const y=Array.from({length:N},()=>R.int(1,9));const yh=y.map(v=>v+R.pick([-3,-2,-1,0,1,2,3]));const m=R.pick(['MSE','RMSE','MAE']);
 const d=y.map((v,i)=>yh[i]-v),mse=d.reduce((s,x)=>s+x*x,0)/N,mae=d.reduce((s,x)=>s+Math.abs(x),0)/N,n={MSE:mse,RMSE:Math.sqrt(mse),MAE:mae}[m];
 return{q:`回帰モデルの予測値と正解値は次の表のとおりである。${m}（${{MSE:'平均二乗誤差',RMSE:'二乗平均平方根誤差',MAE:'平均絶対誤差'}[m]}）を${dpTxt(2)}`,fig:tbl(['データ',...y.map((_,i)=>i+1)],[['正解値',...y],['予測値',...yh]]),n,dp:2,u:'',v:{y,yh,m},
 e:`誤差（予測値−正解値）は ${d.map(sg).join('、')} である。${m==='MAE'?`絶対値の平均：\\( (${d.map(Math.abs).join('+')})/${N} = ${fx(mae,2)} \\)。`:`2乗の平均（MSE）：\\( (${d.map(x=>x*x).join('+')})/${N} = ${fx(mse,2)} \\)。`}${m==='RMSE'?`RMSE はその平方根で \\( \\sqrt{${fx(mse,2)}} \\approx ${fx(Math.sqrt(mse),2)} \\) である。`:''}MSE と RMSE は誤差を2乗するため、大きな誤差（外れ値）の影響を MAE より強く受ける。`}},
/* 12. ベイズの定理（検査の陽性的中率） */
bayes(R){const prev=R.pick([0.001,0.005,0.01,0.02,0.05,0.1]),se=R.pick([0.9,0.95,0.99]),sp=R.pick([0.9,0.95,0.98,0.99]);const pp=se*prev+(1-sp)*(1-prev),post=se*prev/pp;
 return{q:`ある病気の有病率は ${fx(prev*100,1).replace(/\.0$/,'')}% である。検査の感度（病気の人が陽性になる確率）は ${se*100}%、特異度（病気でない人が陰性になる確率）は ${sp*100}% である。検査が陽性だった人が本当に病気である確率を、百分率で${dpTxt(1)}`,n:post*100,dp:1,u:'%',v:{prev,se,sp},
 e:`ベイズの定理 \\( P(病気\\mid陽性) = \\frac{P(陽性\\mid病気)P(病気)}{P(陽性)} \\) を使う。\n1. 陽性になる確率：\\( P(陽性) = ${se}\\times${prev} + (1-${sp})\\times(1-${prev}) = ${fx(se*prev,5)} + ${fx((1-sp)*(1-prev),5)} = ${fx(pp,5)} \\)。\n2. \\( P(病気\\mid陽性) = ${fx(se*prev,5)}/${fx(pp,5)} \\approx ${fx(post,4)} \\)、すなわち約 ${fx(post*100,1)}% である。\n有病率が低いと、感度・特異度が高くても、陽性の人の多くは偽陽性になる。`}},
/* 13. 距離・類似度 */
dist(R){const a=[R.int(-3,4),R.int(-3,4),R.int(-3,4)],b=[R.int(-3,4),R.int(-3,4),R.int(-3,4)];const m=R.pick(['euc','man','cos']);
 const d=a.map((x,i)=>x-b[i]);const na=Math.hypot(...a),nb=Math.hypot(...b);if(m==='cos'&&(na===0||nb===0))return G.dist(R);
 const dot=a.reduce((s,x,i)=>s+x*b[i],0);const n={euc:Math.hypot(...d),man:d.reduce((s,x)=>s+Math.abs(x),0),cos:dot/(na*nb)}[m];
 const nm={euc:'ユークリッド距離',man:'マンハッタン距離',cos:'コサイン類似度'}[m];
 return{q:`2つのベクトル \\( a=(${a.join(', ')}) \\)、\\( b=(${b.join(', ')}) \\) の${nm}を${dpTxt(m==='man'?0:3)}`,n,dp:m==='man'?0:3,u:'',v:{a,b,m},
 e:{euc:`各成分の差は ${d.map(sg).join('、')} である。\\( \\sqrt{${d.map(x=>x*x).join('+')}} = \\sqrt{${d.reduce((s,x)=>s+x*x,0)}} \\approx ${fx(n,3)} \\)。2点を結ぶ線分の長さである。`,man:`各成分の差の絶対値の和：\\( ${d.map(x=>Math.abs(x)).join('+')} = ${n} \\)。座標軸に沿って移動したときの道のりである。`,cos:`内積 \\( a\\cdot b = ${a.map((x,i)=>`${sg(x)}\\times${sg(b[i])}`).join('+')} = ${dot} \\)、\\( \\|a\\| = \\sqrt{${a.reduce((s,x)=>s+x*x,0)}} \\)、\\( \\|b\\| = \\sqrt{${b.reduce((s,x)=>s+x*x,0)}} \\) より、\\( ${dot}/(${fx(na,3)}\\times${fx(nb,3)}) \\approx ${fx(n,3)} \\)。ベクトルの向きの近さを表し、大きさには影響されない。`}[m]}},
/* 14. 決定木の情報利得（エントロピー、底2） */
gain(R){const lp=R.int(1,8),ln=R.int(0,8),rp=R.int(0,8),rn=R.int(1,8);const P=lp+rp,N=ln+rn,T=P+N,L=lp+ln,Rr=rp+rn;if(L===0||Rr===0)return G.gain(R);
 const Hp=H2([P/T,N/T]),Hl=H2([lp/L,ln/L]),Hr=H2([rp/Rr,rn/Rr]),g=Hp-(L/T*Hl+Rr/T*Hr);if(g<0.05)return G.gain(R);/* 効果のほぼない分割は出さない */
 return{q:`陽性 ${P} 件・陰性 ${N} 件のデータを、ある特徴量で2つに分割した。左の子ノードは陽性 ${lp} 件・陰性 ${ln} 件、右の子ノードは陽性 ${rp} 件・陰性 ${rn} 件である。エントロピー（底2）を使った情報利得を${dpTxt(3)}`,n:g,dp:3,u:'',v:{lp,ln,rp,rn},
 e:`1. 親のエントロピー：\\( H = -\\tfrac{${P}}{${T}}\\log_2\\tfrac{${P}}{${T}} - \\tfrac{${N}}{${T}}\\log_2\\tfrac{${N}}{${T}} \\approx ${fx(Hp,4)} \\)。\n2. 左：\\( H_L \\approx ${fx(Hl,4)} \\)（${L} 件）、右：\\( H_R \\approx ${fx(Hr,4)} \\)（${Rr} 件）。\n3. 分割後の加重平均：\\( \\tfrac{${L}}{${T}}\\times${fx(Hl,4)} + \\tfrac{${Rr}}{${T}}\\times${fx(Hr,4)} \\approx ${fx(L/T*Hl+Rr/T*Hr,4)} \\)。\n4. 情報利得 \\( = ${fx(Hp,4)} - ${fx(L/T*Hl+Rr/T*Hr,4)} \\approx ${fx(g,3)} \\)。決定木は、情報利得が最大になる分割を選ぶ。`}},
/* 15. Q学習・SARSA の更新 */
qUpd(R){const Q0=R.pick([0,0.2,0.5,1,1.5]),r=R.pick([-1,0,1,2]),g=R.pick([0.8,0.9,0.95]),a=R.pick([0.1,0.2,0.5]);const q1=R.pick([0.4,0.8,1.2,2]),q2=R.pick([0.1,0.3,0.6,1]);const alg=R.pick(['Q','SARSA']);const pickHi=R.pick([true,false]);
 const mx=Math.max(q1,q2),chosen=pickHi?mx:Math.min(q1,q2);const tgt=r+g*(alg==='Q'?mx:chosen),n=Q0+a*(tgt-Q0);
 return{q:`現在の \\( Q(s,a)=${Q0} \\) である。行動 a の後に報酬 \\( r=${r} \\) を得て状態 s' に移った。s' の行動価値は \\( Q(s',a_1)=${q1} \\)、\\( Q(s',a_2)=${q2} \\) で、エージェントは次の行動として ${pickHi===(q1>=q2)?'a₁':'a₂'} を選んだ。割引率 \\( \\gamma=${g} \\)、学習率 \\( \\alpha=${a} \\) で、${alg==='Q'?'Q学習':'SARSA'}により更新した後の \\( Q(s,a) \\) を${dpTxt(3)}`,n,dp:3,u:'',v:{Q0,r,g,a,q1,q2,alg,pickHi},
 e:`${alg==='Q'?`Q学習は、次の状態で価値が最大の行動の値 \\( \\max_{a'}Q(s',a') = ${mx} \\) を使う（実際に選んだ行動によらない）。`:`SARSA は、実際に選んだ次の行動の値 \\( Q(s',a') = ${chosen} \\) を使う。`}\n1. 目標値：\\( r + \\gamma\\times${alg==='Q'?mx:chosen} = ${r} + ${g}\\times${alg==='Q'?mx:chosen} = ${fx(tgt,4)} \\)。\n2. 更新：\\( Q \\leftarrow Q + \\alpha(\\text{目標値} - Q) = ${Q0} + ${a}\\times(${fx(tgt,4)} - ${Q0}) = ${fx(n,4)} \\)。`}},
/* 16. IoU（物体検出） */
iou(R){const box=()=>{const x=R.int(0,6),y=R.int(0,6),w=R.int(2,6),h=R.int(2,6);return[x,y,x+w,y+h]};const A=box(),B=box();
 const ix=Math.max(0,Math.min(A[2],B[2])-Math.max(A[0],B[0])),iy=Math.max(0,Math.min(A[3],B[3])-Math.max(A[1],B[1])),I=ix*iy;if(!I)return G.iou(R);
 const aA=(A[2]-A[0])*(A[3]-A[1]),aB=(B[2]-B[0])*(B[3]-B[1]),U=aA+aB-I,n=I/U;
 return{q:`正解の矩形 A は左上 (${A[0]}, ${A[1]})・右下 (${A[2]}, ${A[3]})、予測の矩形 B は左上 (${B[0]}, ${B[1]})・右下 (${B[2]}, ${B[3]}) である（単位は画素）。IoU を${dpTxt(3)}`,n,dp:3,u:'',v:{A,B},
 e:`1. 重なり：横 \\( \\min(${A[2]},${B[2]})-\\max(${A[0]},${B[0]}) = ${ix} \\)、縦 \\( \\min(${A[3]},${B[3]})-\\max(${A[1]},${B[1]}) = ${iy} \\) で、面積 ${I}。\n2. 和集合：\\( ${aA} + ${aB} - ${I} = ${U} \\)。\n3. \\( \\mathrm{IoU} = ${I}/${U} \\approx ${fx(n,3)} \\)。PASCAL VOC では、IoU が0.5を超える予測を正しい検出とみなす。`}},
};
/* 乱数：検証のため種を与えられるようにする */
function rng(seed){let s=seed>>>0||1;const f=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 return{f,int:(a,b)=>a+Math.floor(f()*(b-a+1)),pick:a=>a[Math.floor(f()*a.length)]}}
function make(name,seed){const g=G[name];if(!g)return null;const R=rng(seed==null?Math.floor(Math.random()*2**31):seed);const o=g(R);o.n=+o.n;return o}
return{G,make,fx,names:Object.keys(G)}})();
if(typeof module!=='undefined')module.exports=QGEN;
if(typeof window!=='undefined')window.QGEN=QGEN;
