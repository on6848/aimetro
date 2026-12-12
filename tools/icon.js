// ホーム画面・ファビコン用のアイコンを作る：node tools/icon.js（Playwright で描き、各サイズの PNG を img/ に書く）
const {chromium}=require('playwright'),path=require('path');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#ffd23f"/>
<text x="256" y="292" text-anchor="middle" font-family="Inter Tight,Noto Sans JP,sans-serif" font-weight="800" font-size="230" fill="#161616" letter-spacing="-6">AI</text>
<path d="M70 380 H442" stroke="#161616" stroke-width="30" stroke-linecap="round"/>
<circle cx="166" cy="380" r="30" fill="#fff" stroke="#161616" stroke-width="14"/><circle cx="346" cy="380" r="30" fill="#fff" stroke="#161616" stroke-width="14"/></svg>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const [n,s] of [['icon-512.png',512],['icon-192.png',192],['apple-touch-icon.png',180],['favicon-32.png',32]]){
 await p.setViewportSize({width:s,height:s});
 await p.setContent(`<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@800&display=block"><style>html,body{margin:0}svg{display:block;width:${s}px;height:${s}px}</style></head><body>${svg}</body></html>`,{waitUntil:'networkidle'});
 await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(__dirname,'..','img',n)})}
await b.close()})();
