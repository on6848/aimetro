// usage: node shot.js file.html WxH hashId out.png [scale]
const {chromium}=require('playwright');
(async()=>{const [f,vp,sel,out,sc]=process.argv.slice(2);const [w,h]=vp.split('x').map(Number);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+sc||1});
await p.route(/^https?:\/\//,r=>r.abort());
await p.goto('file://'+f+(sel&&sel!=='-'?sel:''));await p.waitForTimeout(900);
await p.evaluate(()=>document.activeElement&&document.activeElement.blur());
await p.screenshot({path:out});
const info=await p.evaluate(()=>document.querySelector('#pinfo').textContent);console.log(info);await b.close()})();
