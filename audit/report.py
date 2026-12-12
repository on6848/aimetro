#!/usr/bin/env python3
"""audit/work/*.md と audit/fixes.tsv から AUDIT.md・SYLLABUS_COVERAGE.md・CONTENT_PLAN.md を作る。"""
import re,glob,collections,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
W=sorted(glob.glob('audit/work/*.md'))
NAME={'C12':'第1-2章','C3':'第3章','C45':'第4-5章','C6':'第6章','C78':'第7-8章','C910':'第9-10章','REF':'参考文献・年表・系譜図'}
fix={}
for i,l in enumerate(open('audit/fixes.tsv')):
    if i==0 or not l.strip(): continue
    c=l.rstrip('\n').split('\t'); fix[c[0]]=c[1:]
rows=[]
for f in W:
    for line in open(f):
        m=re.match(r'\|\s*((C\d+|REF)-\d{3})\s*\|',line)
        if not m: continue
        c=[x.strip() for x in line.strip().strip('|').split('|')]
        sev=next((x for x in c if re.fullmatch(r'P[0-3]',x)),'?')
        si=c.index(sev)
        rows.append(dict(id=c[0],sec=c[1],loc=c[2],typ=c[si-1],sev=sev,ver=c[-1],f=f,
                         st=fix.get(c[0],['未対応'])[0]))
def vcat(v):
    if '未検証' in v and '確認' not in v: return '未検証'
    if '一次資料' in v: return '一次資料で確認'
    if '二次資料' in v: return '二次資料で確認'
    if '未検証' in v: return '一部未検証'
    if v in ('—','') or '判断' in v: return '判断（補足の提案）'
    return '計算・照合で確認'
S=['P0','P1','P2','P3']
out=['# 監査結果（統合）','',
'この文書は `python3 audit/report.py` が audit/work/*.md（担当ごとの監査結果）と audit/fixes.tsv（対応の記録）から生成する。手で編集しない。','',
'- 監査の基準：JDLA「G検定 試験出題範囲（シラバス2024）」第1.4版（2026年5月11日）と、各指摘に記した一次資料。',
'- 重大度：P0＝重大な事実誤認・誤った数式・誤った正答、P1＝誤解を与える説明、P2＝成立条件や例外の不足・軽微な誤植、P3＝補足・改善提案。','',
'## 件数','','| 担当 | 範囲 | P0 | P1 | P2 | P3 | 計 | 対応済み |','|---|---|---|---|---|---|---|---|']
tot=collections.Counter()
for f in W:
    k=os.path.basename(f)[:-3]; rs=[r for r in rows if r['f']==f]
    c=collections.Counter(r['sev'] for r in rs); d=sum(r['st']!='未対応' for r in rs); tot.update(c); tot['done']+=d
    out.append(f"| [{k}](audit/work/{k}.md) | {NAME.get(k,k)} | "+' | '.join(str(c[s]) for s in S)+f" | {len(rs)} | {d} |")
out.append('| 計 | | '+' | '.join(str(tot[s]) for s in S)+f" | {len(rows)} | {tot['done']} |")
out+=['','### 検証状況の内訳','','| 検証状況 | 件数 |','|---|---|']
for k,v in collections.Counter(vcat(r['ver']) for r in rows).most_common(): out.append(f'| {k} | {v} |')
out+=['','「未検証」は、担当者が一次資料・二次資料を開いて確かめられなかった指摘である。修正の前に資料で確かめる必要がある。','',
'### 対応状況の内訳','','| 対応 | 件数 |','|---|---|']
for k,v in collections.Counter(r['st'] for r in rows).most_common(): out.append(f'| {k} | {v} |')
out+=['','## 指摘一覧','','詳しい根拠・一次資料・修正案は、ID の担当ファイルにある。','',
'| ID | 重大度 | 章・節 | ファイル:行 | 種類 | 検証状況 | 対応 |','|---|---|---|---|---|---|---|']
for r in sorted(rows,key=lambda r:(r['sev'],r['id'])):
    out.append(f"| {r['id']} | {r['sev']} | {r['sec']} | {r['loc']} | {r['typ']} | {vcat(r['ver'])} | {r['st']} |")
open('AUDIT.md','w').write('\n'.join(out)+'\n')
def section(f,n):
    t=open(f).read(); m=re.search(rf'^## {n}\. .*?$(.*?)(?=^## \d+\. |\Z)',t,re.M|re.S); return m.group(1).strip() if m else '（記載なし）'
cov=collections.Counter()
for f in W:
    for l in section(f,2).splitlines():
        for s in ['十分な説明あり','説明あり・補足が必要','用語のみ掲載','未掲載','記述に誤りあり','未検証']:
            if l.startswith('|') and f'| {s}' in l: cov[s]+=1; break
o=['# シラバス網羅性','','`python3 audit/report.py` が各担当の「2. シラバス網羅性」を集めて生成する。基準は JDLA シラバス2024 第1.4版である。','',
'## 状態の件数（表の行数）','','| 状態 | 行数 |','|---|---|']+[f'| {k} | {v} |' for k,v in cov.most_common()]
for f in W:
    k=os.path.basename(f)[:-3]; o+=['',f'## {k}（{NAME.get(k,k)}）','',section(f,2)]
open('SYLLABUS_COVERAGE.md','w').write('\n'.join(o)+'\n')
o=['# 内容の追加・強化の計画','','`python3 audit/report.py` が各担当の「4. 追加・強化の候補」を集めて生成する。追加は、シラバス必須 → 理解を深める補足 → 大学レベルの発展 の順に進める。大きな構造変更は、実施前に提案して了承を得る。']
for f in W:
    k=os.path.basename(f)[:-3]; o+=['',f'## {k}（{NAME.get(k,k)}）','',section(f,4)]
open('CONTENT_PLAN.md','w').write('\n'.join(o)+'\n')
print(len(rows),dict(tot),dict(cov))
