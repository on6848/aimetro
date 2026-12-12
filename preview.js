// usage: node preview.js content/NAME.html outdir   -> one PNG per figure
const {chromium} = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const [f, out] = process.argv.slice(2);
  fs.mkdirSync(out, {recursive: true});
  const frag = fs.readFileSync(f, 'utf8');
  const html = `<!DOCTYPE html><html><head><meta charset=utf-8><style>body{font:15px/1.85 serif;width:560px;margin:10px}svg text{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif}figure{margin:10px 0}figure svg{display:block;width:540px;height:auto}.cap{font:13px sans-serif}</style></head><body><svg width=0 height=0 style=position:absolute><defs><pattern id=dt width=6 height=6 patternUnits=userSpaceOnUse><circle cx=3 cy=3 r=1.15 fill=#161616 /></pattern></defs></svg>${frag}</body></html>`;
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 580, height: 900}, deviceScaleFactor: 1});
  await p.setContent(html);
  const figs = await p.$$('figure.il');
  let i = 0;
  for (const fg of figs) {
    i++;
    const sec = await fg.evaluate(e => (e.closest('[data-body]') || {dataset: {}}).dataset.body || 'x');
    await fg.screenshot({path: path.join(out, `${sec}-fig${i}.png`)});
  }
  console.log(`${figs.length} figures -> ${out}`);
  await b.close();
})();
