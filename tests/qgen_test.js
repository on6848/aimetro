/* 計算問題の生成器（src/qgen.js）の検証。
   各生成器について種を変えて数千問を作り、次を確かめる。
   1. 正解 n を、生成器とは別に書いた計算（下の REF）で入力値 v から求め直し、答える桁で一致すること
   2. 問題文・解説に NaN・undefined・Infinity が含まれないこと
   3. 解説（途中式）の最後の値が、答える桁に丸めた正解と一致すること（途中式と正解の食い違いを防ぐ）
   実行：node tests/qgen_test.js */
const Q = require('../src/qgen.js');
const lg2 = x => Math.log2(x);
const sig = z => 1 / (1 + Math.exp(-z));
const ent = ps => ps.reduce((s, p) => s - (p > 0 ? p * lg2(p) : 0), 0);
const REF = {
  cnnOut: v => Math.floor((v.W + 2 * v.P - v.F) / v.S) + 1,
  cnnParams: v => v.F * v.F * v.Ci * v.Co + (v.b ? v.Co : 0),
  nnFwd: v => { const h = v.W.map((w, j) => Math.max(0, w[0] * v.x[0] + w[1] * v.x[1] + v.b[j])); return v.v[0] * h[0] + v.v[1] * h[1] + v.c },
  bpGrad: v => { const y = sig(v.w * v.x); return (y - v.t) * y * (1 - y) * v.x },
  gdStep: v => { let w = v.w0; for (let i = 0; i < v.k; i++) w -= v.eta * 2 * v.a * (w - v.c); return w },
  act: v => ({ sigmoid: sig(v.z), tanh: Math.tanh(v.z), relu: Math.max(0, v.z), leaky: v.z > 0 ? v.z : 0.01 * v.z })[v.f],
  softmax: v => { const m = Math.max(...v.z), e = v.z.map(z => Math.exp(z - m)); return e[v.k] / e.reduce((a, b) => a + b) },
  attn: v => { const s = v.K.map(k => (v.q[0] * k[0] + v.q[1] * k[1]) / Math.SQRT2), m = Math.max(...s), e = s.map(x => Math.exp(x - m)), S = e[0] + e[1]; return (e[0] * v.V[0] + e[1] * v.V[1]) / S },
  info: v => { const H = ent(v.p); if (v.kind === 'H') return H; const CE = v.p.reduce((s, p, i) => s - p * lg2(v.q[i]), 0); return v.kind === 'CE' ? CE : v.p.reduce((s, p, i) => s + (p > 0 ? p * lg2(p / v.q[i]) : 0), 0) },
  metrics: v => { const { TP, FN, FP, TN } = v, P = TP / (TP + FP), R = TP / (TP + FN); return { acc: (TP + TN) / (TP + FN + FP + TN), prec: P, rec: R, spec: TN / (TN + FP), f1: 2 * TP / (2 * TP + FP + FN) }[v.m] },
  regErr: v => { const d = v.y.map((y, i) => v.yh[i] - y), mse = d.reduce((s, x) => s + x * x, 0) / d.length; return { MSE: mse, RMSE: Math.sqrt(mse), MAE: d.reduce((s, x) => s + Math.abs(x), 0) / d.length }[v.m] },
  bayes: v => 100 * v.se * v.prev / (v.se * v.prev + (1 - v.sp) * (1 - v.prev)),
  dist: v => { const d = v.a.map((x, i) => x - v.b[i]); if (v.m === 'euc') return Math.sqrt(d.reduce((s, x) => s + x * x, 0)); if (v.m === 'man') return d.reduce((s, x) => s + Math.abs(x), 0); const dot = v.a.reduce((s, x, i) => s + x * v.b[i], 0); return dot / Math.sqrt(v.a.reduce((s, x) => s + x * x, 0) * v.b.reduce((s, x) => s + x * x, 0)) },
  gain: v => { const T = v.lp + v.ln + v.rp + v.rn, L = v.lp + v.ln, R = v.rp + v.rn, h = (a, b) => ent([a / (a + b), b / (a + b)]); return h(v.lp + v.rp, v.ln + v.rn) - L / T * h(v.lp, v.ln) - R / T * h(v.rp, v.rn) },
  qUpd: v => { const next = v.alg === 'Q' ? Math.max(v.q1, v.q2) : (v.pickHi ? Math.max(v.q1, v.q2) : Math.min(v.q1, v.q2)); return v.Q0 + v.a * (v.r + v.g * next - v.Q0) },
  iou: v => { const [A, B] = [v.A, v.B], I = Math.max(0, Math.min(A[2], B[2]) - Math.max(A[0], B[0])) * Math.max(0, Math.min(A[3], B[3]) - Math.max(A[1], B[1])), a = (A[2] - A[0]) * (A[3] - A[1]), b = (B[2] - B[0]) * (B[3] - B[1]); return I / (a + b - I) },
};
const N = +process.argv[2] || 3000;
let bad = 0;
const seen = {};
for (const name of Q.names) {
  if (!REF[name]) { console.log('REF がない生成器', name); bad++; continue }
  const vals = new Set();
  for (let s = 1; s <= N; s++) {
    const o = Q.make(name, s);
    const ref = REF[name](o.v);
    const err = [];
    if (!Number.isFinite(o.n)) err.push('n が数でない');
    if (Q.fx(o.n, o.dp) !== Q.fx(ref, o.dp)) err.push(`n=${o.n} ref=${ref}`);
    const txt = o.q + o.e + (o.fig || '');
    if (/NaN|undefined|Infinity/.test(txt)) err.push('文に NaN/undefined');
    /* 途中式の最後の数値：解説の中に、答える桁に丸めた正解が現れること */
    const ans = Q.fx(o.n, o.dp);
    const ansAlt = o.u === '%' ? Q.fx(o.n / 100, o.dp + 2) : null;
    const nums = (o.e.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    if (!nums.some(x => Q.fx(x, o.dp) === ans || (ansAlt && Q.fx(x, o.dp + 2) === ansAlt))) err.push(`解説に正解 ${ans} に丸まる数がない`);
    if (err.length) { bad++; if (bad < 20) console.log(name, s, err.join('; '), JSON.stringify(o.v)) }
    vals.add(ans);
  }
  seen[name] = vals.size;
}
console.log('生成器', Q.names.length, '種類 × 各', N, '問');
console.log('答えの種類の数', JSON.stringify(seen));
console.log(bad ? `NG ${bad} 件` : 'OK すべて一致');
process.exit(bad ? 1 : 0);
