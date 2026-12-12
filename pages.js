// usage: node pages.js file.html WxH [maxPage] -> list headings on each page (paged view)
const {chromium} = require('playwright');
(async () => {
  const [f, vp, maxp] = process.argv.slice(2);
  const [w, h] = vp.split('x').map(Number);
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: w, height: h}});
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto('file://' + f);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(800);
  const out = await p.evaluate((maxp) => {
    const book = document.querySelector('#book');
    const flow = document.querySelector('#flow');
    const one = document.documentElement.classList.contains('one');
    const cpp = one ? 1 : 2;
    const W = book.clientWidth, GAP = parseFloat(getComputedStyle(flow).columnGap);
    const COLW = (W - (cpp - 1) * GAP) / cpp;
    const pageOf = el => { const r = el.getClientRects()[0]; if (!r) return -1; const x = r.left - book.getBoundingClientRect().left + book.scrollLeft; return Math.floor((x + 2) / (COLW + GAP)) + 1; };
    const res = {};
    for (const el of document.querySelectorAll('#flow h1, #flow h2, #flow h3, #flow h4, #flow .mtitle, #flow .toc>p, #flow .syl .sh, #flow .ctl .sh, #flow .sec>h3, #flow .field, #flow .lh b, #flow .cap.top')) {
      const pg = pageOf(el); if (pg < 0 || pg > (maxp || 999)) continue;
      (res[pg] = res[pg] || []).push(el.textContent.trim().slice(0, 28));
    }
    return {pages: Math.round((book.scrollWidth + GAP) / (COLW + GAP)), cpp, res};
  }, +maxp || 0);
  console.log(`${vp} cpp=${out.cpp} total pages=${out.pages}`);
  for (const [pg, hs] of Object.entries(out.res)) console.log(String(pg).padStart(3), '|', hs.slice(0, 5).join(' / '), hs.length > 5 ? `(+${hs.length - 5})` : '');
  await b.close();
})();
