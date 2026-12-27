"""Check a content fragment: tag balance, SVG well-formedness, keyword coverage, citations.
usage: python3 check.py content/NAME.html"""
import os, sys, re, json, html.parser, xml.etree.ElementTree as ET
p = sys.argv[1]
src = open(p, encoding='utf8').read()
VOID = {'br', 'img', 'input', 'meta', 'link', 'hr', 'wbr', 'source', 'col', 'area', 'base', 'embed', 'param', 'track'}


class P(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.err = []

    def handle_starttag(self, t, a):
        if t not in VOID:
            self.stack.append((t, self.getpos()))

    def handle_endtag(self, t):
        if t in VOID:
            return
        if not self.stack:
            self.err.append(f'stray </{t}> at {self.getpos()}')
            return
        if self.stack[-1][0] != t:
            self.err.append(f'</{t}> at {self.getpos()} but open <{self.stack[-1][0]}> from {self.stack[-1][1]}')
            for i in range(len(self.stack) - 1, -1, -1):
                if self.stack[i][0] == t:
                    self.stack = self.stack[:i]
                    return
        else:
            self.stack.pop()


pp = P()
pp.feed(src)
errs = pp.err + [f'unclosed <{t}> from {pos}' for t, pos in pp.stack]
for i, m in enumerate(re.finditer(r'<svg[\s\S]*?</svg>', src)):
    s = m.group(0)
    s = re.sub(r'&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)', '&amp;', s)
    if 'xmlns' not in s:
        s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"', 1)
    try:
        ET.fromstring(s)
    except Exception as e:
        errs.append(f'svg #{i+1} (line {src[:m.start()].count(chr(10))+1}): {e}')
syl = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'syllabus.json'), encoding='utf8'))
bodies = re.findall(r'<div data-body="(\w+)">([\s\S]*?)(?=<div data-body="|\Z)', src)


def norm(x):
    return re.sub(r'\s|\([^)]*\)|（[^）]*）', '', x).lower()


for sid, b in bodies:
    txt = norm(re.sub(r'<[^>]+>', '', b))
    miss = []
    for k in syl[sid]['keywords']:
        parts = k.split('・') if '・' in k and 'バイ' not in k and 'ライブラー' not in k else [k]
        if not all(norm(q) in txt for q in parts if q):
            miss.append(k)
    nob = len(re.findall(r'<section class="ob"', b))
    nfig = len(re.findall(r'<figure class="il"', b))
    nadv = len(re.findall(r'<aside class="adv"', b))
    print(f'{sid}: objectives={len(syl[sid]["objectives"])} ob={nob} figures={nfig} adv={nadv}' + (f'  MISSING keywords: {miss}' if miss else ''))
    for a in re.findall(r'<aside class="adv">([\s\S]*?)</aside>', b):
        for li in re.findall(r'<li>([\s\S]*?)</li>', a):
            if 'data-ref' not in li and '<ul' not in li:
                errs.append(f'{sid}: adv bullet without citation: {re.sub("<[^>]+>", "", li)[:40]}')
refs = {}
try:
    refs = json.load(open(p.replace('.html', '.refs.json'), encoding='utf8'))
except Exception as e:
    errs.append(f'refs.json: {e}')
for k in set(re.findall(r'data-ref="([^"]+)"', src)):
    if k not in refs and k != 'jdla-syllabus':
        errs.append(f'citation key not in refs.json: {k}')
if re.search(r'<p[ >]', re.sub(r'<p class="cap( top)?"', '', src)):
    errs.append('found <p> outside captions: body must be bullets')
print('ERRORS:' if errs else 'OK, no structural errors')
for e in errs:
    print(' -', e)
