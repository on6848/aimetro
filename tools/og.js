// 共有用カバー画像（OGP、1200×630）を index.html の表紙の挿絵から作る。
// 使い方：python3 build.py の後に node tools/og.js（img/og.png を書き出す）
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{
const root=path.join(__dirname,'..');const src=fs.readFileSync(path.join(root,'index.html'),'utf8');
const defs=src.match(/<svg width="0" height="0"[\s\S]*?<\/svg>/)[0];
const art=src.match(/<svg class="art"[\s\S]*?<\/svg>/)[0].replace('class="art"','class="art" preserveAspectRatio="xMidYMax meet"').replace(/viewBox="0 46 420 192"/,'viewBox="-36 40 460 198"');
const q=JSON.parse(fs.readFileSync(path.join(root,'quiz.json'),'utf8'));const nq=(Array.isArray(q)?q:(q.q||q.items||[])).length;
const figs=(src.match(/<figure/g)||[]).length;
const html=`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700;900&family=Inter+Tight:wght@700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}html,body{margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#fff;color:#161616;font-family:"Noto Sans JP",sans-serif;position:relative}
.frame{position:absolute;inset:28px;border:3px solid #161616;z-index:5;pointer-events:none}
.txt{position:absolute;left:68px;top:64px;width:600px}
.kick{font-size:28px;font-weight:700;color:#5d5d5d;margin:0 0 14px;letter-spacing:.04em}
h1{font-size:76px;line-height:1.12;font-weight:900;margin:0;letter-spacing:-.01em}
mark{background:linear-gradient(transparent 58%,#ffd23f 58%);color:inherit;padding:0 4px}
.sub{margin:26px 0 0;font-size:26px;font-weight:700;line-height:1.5}
.stats{margin:12px 0 0;font-size:24px;font-weight:500;color:#161616}
.stats b{font-family:"Inter Tight",sans-serif;font-weight:800;font-size:30px;margin:0 2px}
.art{position:absolute;right:56px;bottom:104px;width:540px;height:auto}
.line{position:absolute;left:31px;right:31px;bottom:31px;height:64px;background:#fff}
</style></head><body>${defs}
<div class="frame"></div>
<div class="txt"><p class="kick">図解で読む G検定の参考書</p>
<h1>G検定対策サイト<br>「<mark>AIメトロ</mark>」</h1>
<p class="sub">シラバス2024 全10章55節を、路線図と図解で</p>
<p class="stats">確認クイズ<b>${nq.toLocaleString()}</b>問・用語ポップアップ・年表</p></div>
${art}
<svg class="line" viewBox="0 0 1144 64" fill="none" stroke="#161616" stroke-width="3">
<line x1="0" y1="32" x2="1144" y2="32" stroke="#ffd23f" stroke-width="14"/>
<line x1="0" y1="24" x2="1144" y2="24" stroke-width="2"/><line x1="0" y1="40" x2="1144" y2="40" stroke-width="2"/>
${Array.from({length:10},(_,i)=>{const x=78+i*110;return `<circle cx="${x}" cy="32" r="13" fill="#fff"/><text x="${x}" y="38.5" text-anchor="middle" font-family="Inter Tight" font-weight="800" font-size="17" fill="#161616" stroke="none">${i+1}</text>`}).join('')}
</svg>
</body></html>`;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
await p.setContent(html,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const out=path.join(root,'img','og.png');await p.screenshot({path:out,type:'png'});
console.log('wrote',out,'figs',figs,'quiz',nq);await b.close()})();
