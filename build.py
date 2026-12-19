"""Assemble index.html from src/ and content/.
usage: python3 build.py [--josho] [--out PATH]"""
import glob, os, json, re, sys, os, html

ROOT = os.path.dirname(os.path.abspath(__file__))
R = lambda p: open(os.path.join(ROOT, p), encoding='utf8').read()
ORDER = ['ch1-2', 'ch3', 'ch4', 'ch5', 'ch6a', 'ch6b', 'ch7-8', 'ch9', 'ch10']
BASE_REFS = ['jdla-about', 'jdla-news2024', 'jdla-syllabus', 'gl-meti-contract2018', 'law-kojinjoho', 'wu2018group', 'jdla-examples']

refs = json.loads(R('src/refs.json'))
parts = []
missing = []
for name in ORDER:
    p = os.path.join(ROOT, 'content', name + '.html')
    if not os.path.exists(p):
        missing.append(name)
        continue
    frag = open(p, encoding='utf8').read()
    rp = p.replace('.html', '.refs.json')
    if os.path.exists(rp):
        for k, v in json.load(open(rp, encoding='utf8')).items():
            refs.setdefault(k, v)
    parts.append(frag)
body = '\n'.join(parts)

# 項目が1つだけの箇条書き（ul.bl、囲み・注の中の ul）は、並列の項目がないので平文として組む。class one を付け、文頭の□の印を付けない（style.css）
def _one(body):
    """箇条書きの印を決める。
    ul.bl（□の箇条書き）：「見出し語：説明」で始まる項目を並列の項目とみなして□を付ける。
    見出し語のない文（導入・まとめ）は class="np" を付けて□を外し、地の文として表示する。
    そのほかの ul（○の下位項目など）：項目が1つだけなら印を外す（class="one"）。"""
    rep=[]
    for m in re.finditer(r'<ul(?: class="([^"]*)")?(?=[\s>])', body):
        cls=(m.group(1) or '').split()
        i=m.end();d=1;lis=[]
        for t in re.finditer(r'<(/?)(ul|ol|li)\b[^>]*>', body[i:]):
            if t.group(2) in ('ul','ol'):
                d += -1 if t.group(1) else 1
                if d==0: break
            elif t.group(2)=='li' and not t.group(1) and d==1:
                lis.append(i+t.start())
        if 'bl' in cls:
            for a in lis:
                e=body.index('>',a)+1
                nxt=[x for x in (body.find('<ul',e),body.find('</li>',e)) if x>=0]
                own=re.sub(r'<[^>]+>','',body[e:min(nxt)]).strip()
                if not re.match(r'[^。：]{1,80}：',own) and body[a:e]=='<li>':
                    rep.append((a,e,'<li class="np">'))
        # 重要語（b.k）で始まる項目は独立した用語の説明なので、1つだけでも印を残す
        elif len(lis)==1 and not body[:m.start()].rstrip().endswith('<li class="np">') and not body.startswith('<li><b class="k">',lis[0]):
            c=' '.join(cls+['one'])
            rep.append((m.start(),m.end(),f'<ul class="{c}"'))
    for a,e,t in sorted(rep,reverse=True): body=body[:a]+t+body[e:]
    return body
body = _one(body)

# 動く図（SVG に SMIL のアニメーションを含む図）：キャプションの後に「動く図」の印を付け、静止画と見分けられるようにする
def _animfig(m):
    f=m.group(0)
    if '<animate' not in f or 'class="anb"' in f: return f
    return re.sub(r'(<p class="cap">.*?)(</p>\s*</figure>)$', r'\1<span class="anb"><svg class="ic" aria-hidden="true"><use href="#i-anim"/></svg>動く図</span>\2', f, flags=re.S)
body = re.sub(r'<figure class="il"[^>]*>.*?</figure>', _animfig, body, flags=re.S)

# 見出しのアイコン
body = re.sub(r'<section class="ob" data-ic="([\w-]+)">(\s*)<h4><span class="on">(\d+)</span>',
              lambda m: f'<section class="ob">{m.group(2)}<h4><span class="on">{m.group(3)}</span><svg class="ic" aria-hidden="true"><use href="#i-{m.group(1)}"/></svg>', body)
# 囲みの見出し

# 節IDの相互参照（例：（t33））を節番号リンクに置き換える。タグとSVGの内側は対象外。
def _xs(seg):
    return re.sub(r'(?<![A-Za-z0-9_#-])([tl][0-9]{1,2})(?![A-Za-z0-9_-])', lambda m: f'<a class="xs" href="#s-{m.group(1)}" data-go="{m.group(1)}">{m.group(1)}</a>', seg)
def _xref(h):
    out=[];insvg=0
    for tok in re.split(r'(<[^>]+>)', h):
        if tok.startswith('<'):
            if tok.startswith('<svg'): insvg+=1
            elif tok.startswith('</svg'): insvg-=1
            out.append(tok)
        else:
            out.append(tok if insvg else _xs(tok))
    return ''.join(out)
body = _xref(body)

# 箇条書きの見出し語（例：「課題：」「結果：」）を太字にする
body = re.sub(r'<li>([^<>：。、\n]{1,14})：', r'<li><b class="lb">\1</b>：', body)
body = body.replace('<aside class="pt2">', '<aside class="pt2"><p class="bh"><svg class="ic" aria-hidden="true"><use href="#i-bulb"/></svg>試験のポイント</p>')
body = body.replace('<aside class="adv">', '<aside class="adv"><p class="bh"><svg class="ic" aria-hidden="true"><use href="#i-adv"/></svg>発展</p>')
body = re.sub(r'<li class="advl">', '<li class="advl"><span class="at">発展</span>', body)
# 丸数字（①など）で始まる項目は、行頭の記号（○・□）を付けず、丸数字を行頭の記号として扱う。
body = re.sub(r'<li>(\s*[\u2460-\u2473])', r'<li class="lcn">\1', body)

# 短い列見出し（6文字以下）は折り返さない（スマホで1文字ずつ縦に並ぶのを防ぐ）
body = re.sub(r'<th>([^<]{1,5})</th>', r'<th class="nw">\1</th>', body)
# ---- 写真：img/photos.json の写真を、節の末尾の「写真で見る出来事」と年表に入れる ----
PHOTOS = json.load(open(os.path.join(ROOT,'img/photos.json'),encoding='utf8')) if os.path.exists(os.path.join(ROOT,'img/photos.json')) else []
PHOTOS = [p for p in PHOTOS if os.path.exists(os.path.join(ROOT,p['file']))]
E = lambda x: html.escape(str(x), quote=True)
def _credit(p):
    lic = f'<a href="{E(p["license_url"])}" target="_blank" rel="noopener">{E(p["license"])}</a>' if p.get('license_url') else E(p['license'])
    return f'写真：{E(p["author"])}／{lic}／<a href="{E(p["source"])}" target="_blank" rel="noopener">Wikimedia Commons</a>' + ('（切り抜き）' if p.get('crop') else '')   # CC BY / BY-SA: indicate that the photo was changed
_bysec = {}
for p in PHOTOS:
    if not p.get('inline'): _bysec.setdefault(p['sec'][0], []).append(p)
from PIL import Image as _PI
def _ar(p):
    """写真の元の縦横比（幅/高さ）。CSS で比を保って縮めるために使う。"""
    if '_ar' not in p:
        w,h=_PI.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),p['file'])).size;p['_ar']=(w,h)
    return p['_ar']
def _img(p):
    w,h=_ar(p)
    return f'<img src="{E(p["file"])}" alt="{E(p["caption"])}" width="{w}" height="{h}" style="--ar:{w/h:.4f}" loading="lazy" decoding="async">'
def _phfig(sid):
    ps = sorted(_bysec.get(sid, []), key=lambda p: p['year'])
    if not ps: return ''
    items = ''.join(f'<li style="grid-row:{k+1}/span 2"><p class="pt"><span class="y">{p["year"]}</span>{E(p["event"])}</p>{_img(p)}<p class="pc">{E(p["caption"])}<small>{_credit(p)}</small></p></li>' for k,p in enumerate(ps))
    return f'<figure class="ph"><p class="sh"><svg class="ic" aria-hidden="true"><use href="#i-clock"/></svg>写真で見る出来事</p><ol class="pht{" n1" if len(ps)==1 else ""}">{items}</ol></figure>\n'
def _insph(m):
    sid, b = m.group(1), m.group(2)
    f = _phfig(sid)
    if not f: return m.group(0)
    k = b.rfind('</section>')
    if k < 0: return m.group(0)
    k += len('</section>')
    return f'<div data-body="{sid}">' + b[:k] + '\n' + f + b[k:]
body = re.sub(r'<div data-body="([tl]\d+)">(.*?)(?=<div data-body=|\Z)', _insph, body, flags=re.S)
# ---- 図表の識別子：見出し（.cap）の本文から作る。クイズの解答欄で本文の図を示すときに使う ----
FIDS=set()
def _fid(m):
    cap=re.search(r'<p class="cap[^"]*">(.*?)</p>', m.group(2), re.S)
    pin=re.search(r'data-fid="(f[0-9a-f]+)"', m.group(1))
    if pin: FIDS.add(pin.group(1)); return m.group(0)  # ソースに固定した識別子（題を変えても図へのリンクが切れないようにする）
    if not cap: return m.group(0)
    c=html.unescape(re.sub(r'<[^>]+>','',cap.group(1))).strip()
    f='f'+hashlib.md5(c.encode()).hexdigest()[:6]; FIDS.add(f)
    return f'<figure{m.group(1)} data-fid="{f}">{m.group(2)}</figure>'
import hashlib
body = re.sub(r'<figure([^>]*)>((?:(?!<figure).)*?)</figure>', _fid, body, flags=re.S)
def _phitem(p): return f'<figure>{_img(p)}<figcaption>{E(p["caption"])}<small>{_credit(p)}</small></figcaption></figure>'
def _inl(m):
    ev = m.group(1); ps = [p for p in PHOTOS if p['event'] == ev and p.get('inline')]
    if not ps: return ''
    notes = ''.join(f'<p class="phn">{E(p["note"])}' + (f'<cite data-ref="{p["note_ref"]}"></cite>' if p.get('note_ref') else '') + '</p>' for p in ps if p.get('note'))
    return f'</ul>\n<figure class="ph inl"><p class="sh"><svg class="ic" aria-hidden="true"><use href="#i-clock"/></svg>写真：{E(ev)}（{ps[0]["year"]}年）</p><div class="phg">{"".join(_phitem(p) for p in ps)}</div>{notes}</figure>\n<ul class="bl">'
# ---- 人物の注釈の顔写真：メモの項目が人名（img/people.json の ja）で始まるとき、小さな顔写真と出典を付ける ----
PEOPLE = {p['ja']: p for p in json.load(open(os.path.join(ROOT,'img/people.json'),encoding='utf8')) if os.path.exists(os.path.join(ROOT,p['img']))} if os.path.exists(os.path.join(ROOT,'img/people.json')) else {}
# 人物の肖像だけのインライン写真は、顔写真に置き換える（出来事の写真は残す）
_PORTRAIT = {'ジョン・マッカーシー':'ジョン・マッカーシー','マービン・ミンスキー':'マービン・ミンスキー','松尾豊':'松尾豊','スチュアート・ラッセル':'スチュアート・ラッセル',
             'ピーター・ノーヴィグ':'ピーター・ノーヴィグ','クロード・シャノン':'クロード・シャノン','ダニエル・デネット':'ダニエル・デネット','ファン・フイ':'樊麾','イ・セドル':'李世乭'}
body = re.sub(r'<!--@PHOTO:(.+?)@-->\n?', lambda m: '' if _PORTRAIT.get(m.group(1)) in PEOPLE else m.group(0), body)
PF_USED = set()
def _pfli(m):
    li = m.group(1)
    head = re.split(r'[：（(]', html.unescape(re.sub(r'<[^>]+>', '', li)).strip(), maxsplit=1)[0].strip()
    p = PEOPLE.get(head)
    if not p: return m.group(0)
    PF_USED.add(head)
    lic = f'<a href="{E(p["license_url"])}" target="_blank" rel="noopener">{E(p["license"])}</a>' if p.get('license_url') else E(p['license'])
    return (f'<li class="pf"><img class="pf" src="{E(p["img"])}" alt="{E(head)}の顔写真" width="{_PI.open(os.path.join(ROOT,p["img"])).size[0]}" height="{_PI.open(os.path.join(ROOT,p["img"])).size[1]}" loading="lazy" decoding="async">{li}'
            f'<small class="pfc">写真：{E(p["author"])}／{lic}／<a href="{E(p["source"])}" target="_blank" rel="noopener">Wikimedia Commons</a>{"（切り抜き）" if p.get("crop") else ""}</small></li>')
body = re.sub(r'<aside class="pt2" data-k="memo"[^>]*>.*?</aside>', lambda a: re.sub(r'<li>(.*?)</li>', _pfli, a.group(0), flags=re.S), body, flags=re.S)
print(f'people photos: {len(PF_USED)} of {len(PEOPLE)} used', [k for k in PEOPLE if k not in PF_USED])
body = re.sub(r'<!--@PHOTO:(.+?)@-->', _inl, body)
# 表の中の小さな写真：<!--@TBIMG:出来事名@--> を、写真とクレジットに置き換える
def _tbimg(m):
    ps=[p for p in PHOTOS if p['event']==m.group(1)]
    ps.sort(key=lambda p: not p.get('tb'))  # 表用（tb）の写真を優先する
    if not ps: return ''
    p=ps[0]
    return (f'<img class="tbimg" src="{E(p["file"])}" alt="{E(p["caption"])}" loading="lazy" style="aspect-ratio:{_ar(p)[0]}/{_ar(p)[1]}">'
            f'<small class="tbcr">{_credit(p)}</small>')
body = re.sub(r'<!--@TBIMG:(.+?)@-->', _tbimg, body)
# ---- 改行の位置：表・図表の題・見出しの日本語を文節で区切り、<wbr> を入れる（CSSで keep-all と組み合わせる）
try:
    import budoux as _bx
    _bxp = _bx.load_default_japanese_parser()
except Exception:
    _bxp = None
def _phr(inner):
    if _bxp is None or '\\(' in inner or '\\[' in inner: return inner
    out=[];svg=0
    for seg in re.split(r'(<[^>]+>)', inner):
        if seg.startswith('<'):
            t=seg[1:].split()[0].rstrip('>').lower() if len(seg)>2 else ''
            if t=='svg': svg+=1
            elif t=='/svg': svg-=1
            out.append(seg);continue
        if svg or not re.search(r'[぀-ヿ一-鿿]', seg): out.append(seg);continue
        ch=_bxp.parse(html.unescape(seg))
        out.append('<wbr>'.join(html.escape(c, quote=False) for c in ch))
    return ''.join(out)
body = re.sub(r'(<(h[1-5])\b[^>]*>)(.*?)(</\2>)', lambda m: m.group(1)+_phr(m.group(3))+m.group(4), body, flags=re.S)
body = re.sub(r'(<p class="cap[^"]*">)(.*?)(</p>)', lambda m: m.group(1)+_phr(m.group(2))+m.group(3), body, flags=re.S)


tpl = R('src/template.html')
timeline = R('src/timeline.js')
josho = ''
if '--josho' in sys.argv:
    josho = R('src/josho.html') if os.path.exists(os.path.join(ROOT, 'src/josho.html')) else ''
page = tpl.replace('<!--@JOSHO@-->', josho).replace('<!--@PARTS@-->', body)

# 出典の番号：基本の文献を先に、その後は本文の出現順。URL が同じものは同じ番号にする
def keyurl(v):
    m = re.search(r'https?://\S+', v)
    if not m:
        return None
    u = m.group(0).rstrip('.').lower()
    u = re.sub(r'^https?://(www\.)?', '', u)
    u = re.sub(r'arxiv\.org/(abs|pdf)/([\d.]+)(v\d+)?(\.pdf)?', r'arxiv:\2', u)
    return u.rstrip('/')

order_keys = list(BASE_REFS)
search_space = page + timeline
for k in re.findall(r'data-ref="([^"]+)"', page) + re.findall(r"'((?:[a-z]+\d{4}[a-z]*|gl-[\w-]+|law-[\w-]+|iso\d+))'", timeline):
    if k not in order_keys and k in refs:
        order_keys.append(k)
REFN, REFS, seen_url = {}, [], {}
for k in order_keys:
    u = keyurl(refs[k])
    if u and u in seen_url:
        REFN[k] = seen_url[u]
        continue
    REFS.append(refs[k])
    REFN[k] = len(REFS)
    if u:
        seen_url[u] = len(REFS)
unknown = sorted(set(k for k in re.findall(r'data-ref="([^"]+)"', page) if k not in REFN))

def compact_ref(v):
    """参考文献の一覧に載せる短い形。全文は本文の [n] を押したときの説明（REFS）に残る。
    著者が3人以上なら筆頭著者＋et al.（日本語は「ら」）、URL・巻号・ページ・月日を省き、題名に URL のリンクを付ける"""
    um = re.search(r'https?://\S+$', v)
    url = um.group(0) if um else ''
    v = re.sub(r'\s*\[Online\]\.\s*Available:\s*\S+$', '', v).strip()
    v = re.sub(r'\s*https?://\S+$', '', v).strip()
    v = re.sub(r',?\s*\d+(?:st|nd|rd|th) ed\.', '.', v)
    v = re.sub(r',\s*vol\.\s*\d+\.', '.', v)
    v = re.sub(r'\.\.', '.', v)
    v = re.sub(r',\s*[^,“”]+?,\s*Eds\.', '.', v)
    v = re.sub(r'\.\s+[A-Z][A-Za-z ]+,\s*(?:[A-Z]{2},\s*)?(?:USA|U\.K\.|UK|Japan|Germany|Switzerland|Singapore|The Netherlands|Netherlands|Canada|France|Australia)\s*:\s*', ', ', v)
    v = re.sub(r'\.\s+東京\s*:\s*', ', ', v)
    au, title, rest = '', '', v
    m = re.match(r'^(.*?),\s*“(.*?),?”\s*(.*)$', v)
    if m:
        au, title, rest = m.group(1), m.group(2).rstrip(','), m.group(3)
        parts = [x for x in re.split(r',\s*(?:and\s+)?|\s+and\s+', au) if x.strip()]
        # Jr.・Sr.・II・III は著者名の一部。カンマで分けると別の著者になり、頭文字として消えるため、直前の著者に付け直す
        pp = []
        for x in parts:
            if re.fullmatch(r'\s*(?:Jr\.?|Sr\.?|II|III|IV)\s*', x) and pp:
                pp[-1] += ', ' + x.strip()
            else:
                pp.append(x)
        parts = pp
        sur = lambda x: (lambda m: re.sub(r'^(?:[A-Z][a-z]?\.[\s-]*)+', '', m.group(1).strip()) + (' ' + m.group(2) if m.group(2) else ''))(re.match(r'^(.*?)(?:,\s*(Jr\.|Sr\.|II|III|IV))?$', x.replace(' et al.', '').strip()))
        if len(parts) > 2 or ' et al' in au:
            a0 = parts[0].replace(' et al.', '')
            au = sur(a0) + (' et al.' if re.search('[A-Za-z]', a0) else 'ら')
        else:
            au = ' and '.join(sur(x) for x in parts)
    rest = re.sub(r'\bin Proc\. ', '', rest)
    rest = re.sub(r',?\s*doi:\s*\S+', '', rest)
    rest = re.sub(r'\b\d+(st|nd|rd|th) ed\.,?\s*', '', rest)
    rest = re.sub(r'^in\s+', '', rest)
    rest = re.sub(r',?\s*Art\.(?:\s*no\.)?\s*\S*', '', rest)
    rest = re.sub(r',?\s*(vol|no|pp)\.\s*[^,]+', '', rest)
    rest = re.sub(r',?\s*Tech\. Rep\.', '', rest)
    rest = re.sub(r'(\d{4})年\d{1,2}月(\d{1,2}日)?', r'\1年', rest)
    rest = rest.strip().rstrip('.').strip()
    e = lambda x: html.escape(x, quote=False)
    if title:
        t = f'“{e(title)}{"," if rest else "."}”'
        if url:
            t = f'<a href="{html.escape(url)}">{t}</a>'
        out = (e(au) + ', ' if au else '') + t + (' ' + e(rest) + '.' if rest else '')
        return out
    else:
        out = e(rest)
        if url:
            out = f'<a href="{html.escape(url)}">{out}</a>'
    return out + '.'

def li(i, v):
    return f'<li id="ref-{i}">{compact_ref(v)}</li>'

page = page.replace('<!--@REFLIST@-->', '\n'.join(li(i + 1, v) for i, v in enumerate(REFS)))

# ---- クイズ：content/quiz/*.json を quiz.json にまとめる ----
import hashlib, subprocess, glob as _g
QUIZ = []  # 問題は content/quiz/*.json に一本化した（旧QBは見直し済みで移行）
_QG={}  # 既存の問題に後から付ける図：{問題id: 図の識別子}
for f in sorted(_g.glob(os.path.join(ROOT,'content/quiz/*.json'))):
    try:
        d = json.load(open(f))
        if isinstance(d, dict): QUIZ += d.get('q', []); _QG.update(d.get('g', {}))
        else: QUIZ += d
    except Exception as ex: print('quiz parse error', f, ex)
_QGEN=set(re.findall(r'^(\w+)\(R\)\{', open(os.path.join(ROOT,'src/qgen.js'),encoding='utf8').read(), re.M))  # 計算問題の生成器の名前
import unicodedata as _ud0
_seen=set(); _qz=[]; _bad=[]
for q in QUIZ:
    if q.get('t')=='mc' and (not isinstance(q.get('c'),list) or len(q['c'])!=4 or len(set(q['c']))!=4): _bad.append(q.get('q','')[:30]); continue
    if q.get('t')=='fill' and ('{}' not in q.get('q','') or not q.get('a')): _bad.append(q.get('q','')[:30]); continue
    if q.get('t')=='multi' and not (isinstance(q.get('c'),list) and 3<=len(q['c'])<=8 and len(set(q['c']))==len(q['c']) and q.get('ans') and all(isinstance(k,int) and 0<=k<len(q['c']) for k in q['ans']) and len(q.get('w',[]))==len(q['c'])): _bad.append(q.get('q','')[:30]); continue
    if q.get('t')=='order' and not (isinstance(q.get('o'),list) and 3<=len(q['o'])<=7 and len(set(q['o']))==len(q['o'])): _bad.append(q.get('q','')[:30]); continue
    if q.get('t')=='match' and not (isinstance(q.get('m'),list) and 3<=len(q['m'])<=6 and len({p[1] for p in q['m']})==len(q['m'])): _bad.append(q.get('q','')[:30]); continue
    if q.get('t')=='num' and q.get('gen') not in _QGEN: _bad.append('gen?'+str(q.get('gen'))); continue
    # 計算問題は出題のたびに数値が変わるため、id は節と生成器の名前から作る
    q['id'] = q['s'] + '-' + (('n-' + q['gen']) if q.get('t')=='num' else hashlib.md5(q['q'].encode()).hexdigest()[:6])
    if q['id'] in _seen: continue
    _seen.add(q['id']); _qz.append(q)
_badg=[]
for q in _qz:
    g = q.get('g') or _QG.get(q['id'])
    if g and g not in FIDS: _badg.append((q['id'], g)); g = None
    if g: q['g'] = g
    else: q.pop('g', None)
if _badg: print('quiz: unknown figure ids', len(_badg), _badg[:8])
# 穴埋めの問題文に正解（表記ゆれを含む）が書かれていると、答えが分かってしまう
_leak=[(q['id'],a) for q in _qz if q.get('t')=='fill' for a in q.get('a',[]) if len(a)>=2 and a.lower() in q['q'].replace('{}','').lower() and a!='ルネット']
if _leak: print('quiz: fill answer appears in question', len(_leak), _leak[:8])
# 正解の大部分（人名・修飾語・略語の展開など）が問題文に書かれている穴埋めも、答えが分かってしまう。
# 正解と問題文に共通する3文字以上の部分が正解の半分以上なら警告する。確かめて問題ないとしたものは content/quiz/leak-ok.txt に id を書く
def _lcs(a,b):
    best=''
    for i in range(len(a)):
        for j in range(i+len(best)+1,len(a)+1):
            if a[i:j] in b: best=a[i:j]
            else: break
    return best
_okp=os.path.join(os.path.dirname(os.path.abspath(__file__)),'content','quiz','leak-ok.txt')
_ok=set(open(_okp).read().split()) if os.path.exists(_okp) else set()
_part=[]
for q in _qz:
    if q.get('t')!='fill' or q['id'] in _ok: continue
    stem=_ud0.normalize('NFKC',re.sub(r'\*\*','',q['q']).replace('{}','')).lower()
    for a in q.get('a',[]):
        A=_ud0.normalize('NFKC',a).lower();c=_lcs(A,stem).strip(' ・-（）()')
        if len(c)>=3 and len(c)>=0.5*len(A): _part.append((q['id'],a,c));break
if _part: print('quiz: fill answer partly appears in question', len(_part), _part[:8])
# 組み合わせ問題は、どの項目にも当てはまらない選択肢（x）がないと、最後の1組が消去法で決まってしまう
_nox=[q['id'] for q in _qz if q.get('t')=='match' and len(q.get('x') or [])<2]
if _nox: print('quiz: match without 2+ decoys (x)', len(_nox), _nox[:8])
_qorder = {sid:i for i,sid in enumerate(re.findall(r"\['([tl]\d+)','", R('src/data.js')))}
_qz.sort(key=lambda q:_qorder.get(q['s'],999))
# 用語キー（u）：1回の出題で同じ用語の問題が重なると、直前に見た問題の記憶で正答率が上がってしまう。
# 出題側は u が同じ問題を1回の出題に入れない。k（用語）があればそれを、なければ穴埋めの正解か、問題文に含まれる最も長い既知の用語を使う
import unicodedata as _ud
_nzk=lambda t:re.sub(r'[\s・･\-‐－―「」『』“”"\'、。,.（）()]','',_ud.normalize('NFKC',str(t)).lower())
_terms=sorted({_nzk(q['k']) for q in _qz if q.get('k')}|{_nzk(q['a'][0]) for q in _qz if q.get('t')=='fill' and q.get('a')},key=len,reverse=True)
_terms=[t for t in _terms if len(t)>=2]
for q in _qz:
    if q.get('k'): q['u']=_nzk(q['k']); continue
    if q.get('t')=='fill' and q.get('a'): q['u']=_nzk(q['a'][0]); continue
    qq=_nzk(q.get('q',''))
    q['u']=next((t for t in _terms if t in qq),q['id'])

# ---- 用語集：本文の <b class="k">語</b>（読み）：定義。 から定義文を取り出す ----
def _plain(h): return html.unescape(re.sub(r'<[^>]+>','',h)).strip()
GLOSS={}
for m in re.finditer(r'<div data-body="([tl]\d+)">(.*?)(?=<div data-body=|\Z)', body, re.S):
    sid, b = m.group(1), m.group(2)
    b2 = re.sub(r'<svg.*?</svg>', '', b, flags=re.S)
    for k in re.finditer(r'<b class="k">(.*?)</b>', b2):
        term = _plain(k.group(1))
        if not term: continue
        # 表のセルの語：同じ行のほかの列を「列名：値」で並べる
        trs = b2.rfind('<tr', 0, k.start()); tre = b2.find('</tr>', k.start())
        if trs > b2.rfind('</tr>', 0, k.start()) and tre > 0:
            row = b2[trs:tre]
            cells = re.findall(r'<td([^>]*)>(.*?)</td>', row, re.S)
            parts2 = []
            for attr, c in cells:
                if k.group(0) in c or 'class="lvc"' in attr: continue
                lab = re.search(r'data-l="([^"]*)"', attr)
                v = _plain(re.sub(r'<cite[^>]*></cite>|<svg.*?</svg>', '', c, flags=re.S))
                if v and v != '—': parts2.append((lab.group(1) + '：' if lab else '') + v.rstrip('。'))
            txt = '。'.join(parts2) + '。'
            if term not in GLOSS and 6 <= len(txt) <= 260: GLOSS[term] = [txt, sid, 1]
            continue
        rest = re.sub(r'<cite[^>]*></cite>', '', b2[k.end():k.end()+900])
        d = re.match(r'\s*(?:（[^）]{0,60}）)?\s*：(.*?。)', rest, re.S)
        if d and '<li' not in d.group(1) and '<ul' not in d.group(1):
            txt = _plain(d.group(1))
            if 6 <= len(txt) <= 220 and (term not in GLOSS or not GLOSS[term][2]):
                GLOSS[term] = [txt, sid, 1]
                aft = rest[d.end():d.end()+3000] if False else b2[k.end():k.end()+4000]
                sub = re.match(r'(?:(?!<li|</li>).)*?<ul>(.*?)</ul>', aft, re.S)
                items = []
                if sub:
                    for lab, tx in re.findall(r'<li><b class="lb">([^<]+)</b>：(.*?)</li>', sub.group(1), re.S):
                        v = _plain(re.sub(r'<cite[^>]*></cite>', '', tx))
                        if len(v) <= 160: items.append([lab, v])
                if items: GLOSS[term].append(items[:6])
                continue
        if term not in GLOSS:
            # 定義の形でないときは、その語を含む文（箇条書きの1項目の中）を使う
            seg = re.sub(r'</?(li|ul|ol|td|tr|p|figure|h4|aside)[^>]*>', '\n', b2[max(0,k.start()-500):k.end()+500])
            seg = re.sub(r'<cite[^>]*></cite>', '', seg)
            mark = '\u0001'
            seg = seg.replace(k.group(0), mark + k.group(0), 1)
            ctx = _plain(seg)
            pos = ctx.find(mark)
            if pos < 0: continue
            st = max(ctx.rfind('。',0,pos), ctx.rfind('\n',0,pos))+1
            en = min([x for x in (ctx.find('。',pos), ctx.find('\n',pos)) if x >= 0] or [len(ctx)])
            sent = ctx[st:en+1].replace(mark,'').strip()
            if not sent.endswith('。'): sent = sent.rstrip('：:') + ('' if sent.endswith('。') else '')
            if 8 <= len(sent) <= 220: GLOSS[term] = [sent, sid, 0]
GLOSS = {k:([v[0],v[1],v[3]] if len(v)>3 else v[:2]) for k,v in GLOSS.items()}
print('glossary:', len(GLOSS))
_phjs = {}
for p in PHOTOS: _phjs.setdefault(p['event'], []).append({'f':p['file'],'c':p['caption'],'cr':_credit(p)})
js = '\n'.join([R('src/data.js'), R('src/data2.js'), timeline,
                'const REFS=' + json.dumps(REFS, ensure_ascii=False) + ';',
                'const REFN=' + json.dumps(REFN, ensure_ascii=False) + ';',
                'const GLOSS=' + json.dumps(GLOSS, ensure_ascii=False) + ';',
                'const PHOTOS=' + json.dumps(_phjs, ensure_ascii=False) + ';',
                R('src/main.js'), R('src/qgen.js'), R('src/quiz.js')] + [R(f) for f in sorted(glob.glob(os.path.join(ROOT,'src/viz-*.js')))])
page = page.replace('/*@CSS@*/', R('src/style.css')).replace('/*@JS@*/', js)
out = os.path.join(ROOT, 'index.html')
if '--out' in sys.argv:
    out = sys.argv[sys.argv.index('--out') + 1]
open(out, 'w', encoding='utf8').write(page)
_qpath=os.path.join(os.path.dirname(os.path.abspath(out)),'quiz.json')
open(_qpath,'w').write('[\n'+',\n'.join(json.dumps(q,ensure_ascii=False) for q in _qz)+'\n]\n')
print(f'quiz: {len(_qz)} questions, rejected {len(_bad)}', _bad[:5])
print('photos:', len(PHOTOS), 'in', len(_bysec), 'sections')
print(f'wrote {out}: {len(page)//1024} KiB, refs={len(REFS)}, figures={page.count("<figure class=\"il\"")}, missing chapters={missing}, unknown refs={unknown}')
