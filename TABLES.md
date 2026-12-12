# 表への書き換え仕様（content/*.html の追補）

目的：箇条書きで並べている内容のうち、表にしたほうが比べやすいものを表にする。段階・レベルのある内容は「Lv.」で示し、各段階にイラストを付ける。

## 手本
`content/ch1-2.html` の t1「人工知能の4つのレベル」（`table class="stack lvt"`）を必ず読んで手本にする。

## 表にする対象（例）
- 3項目以上を、同じ観点（定義・特徴・長所・短所・例・用途・年など）で比べている箇条書き。例：手法の比較、モデルの系譜（年・提案者・特徴）、評価指標の式と意味、法制度の比較、契約形態の比較、ガイドラインの比較。
- 段階・レベルのあるもの（例：自動運転レベル0〜5、MLOps レベル0〜2、成熟度）。これは「レベル表」にする（下記）。
- 表にしないもの：因果の説明や手順（番号付き箇条書きのまま）、1〜2項目のもの。
- 既存の比較カード（BRIEF.md の「既存の図表」）と同じ内容は表にしない。
- 1節あたり表は 0〜3 個を目安にする。無理に作らない。

## 表のマークアップ（そのまま使う）
```html
  </ul>
  <figure class="tb"><p class="cap top"><b></b>表の題（名詞句。1文で表の要点を書いてもよい）</p><div class="scroll"><table class="stack"><thead><tr><th>手法</th><th>仕組み</th><th>長所</th><th>短所</th></tr></thead><tbody>
  <tr><td data-l="手法"><b class="k">キーワード</b></td><td data-l="仕組み">…</td><td data-l="長所">…</td><td data-l="短所">…</td></tr>
  </tbody></table></div></figure>
  <ul class="bl">
```
- 表は `<ul class="bl">` の外に置く（リストを閉じてから表、その後リストを再開）。
- すべての `td` に `data-l="列見出し"` を付ける（スマートフォンで縦積み表示に使う）。
- 列は 2〜5 列。セルの文は短く（40字程度まで）、である調。セル内は文でも体言止めでもよいが、表の中でそろえる。
- 表に移したキーワードは `<b class="k">` のまま残す（check.py のキーワード網羅が通ること）。出典 `<cite data-ref="…">` もセル内に残してよい。
- 表に移した内容は箇条書きから削除し、重複させない。表の前後に「次の表に比較を示す」などの1行を置く。
- 表の内容と同じ図（SVG）がある場合は、図を消して表に統合するか、図を残して表を作らない。どちらか一方にする。
- 番号「表n.m」は自動で付く（`<b></b>` は空のまま）。

## レベル表（段階のある内容）
- `table class="stack lvt"`。最初の列は `<td data-l="レベル" class="lvc"><span class="lv">Lv.1</span><svg class="lvi" …>…</svg></td>`。
- 段階の名称は「Lv.0」「Lv.1」…と書く（元の制度が0始まりなら0から）。本文中で段階を指すときも「Lv.2」と書く。正式名称（例：「レベル3（条件付運転自動化）」）は名称の列に書く。
- 各段階にイラストを1つ付ける。仕様：
  - `<svg class="lvi" viewBox="0 0 96 72" aria-hidden="true" fill="none" stroke="#161616" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">`
  - 黒の線画。塗りは白・黄色 `#ffd23f`・水玉の影 `url(#dt)`（主要な形を (3,3) ずらして下に置く）だけ。
  - 下端に10px の短いラベル（`<text … font-size="10" fill="#161616" stroke="none" font-family="Noto Sans JP,sans-serif">`、8字以内）を置いてよい。
  - 段階の違いが見て分かる絵にする（例：自動運転なら、ハンドルを握る手の有無・運転席の人の有無）。
  - 最上位の段階は Lv バッジが自動で黄色になる。

## 守ること
- 書き換えるのは担当のファイル `content/<担当>.html` だけ。`src/`・`build.py`・他の担当のファイルは触らない。
- 作業ファイルはスクラッチパッドの担当専用フォルダ `/tmp/claude-0/s/159853065412/scratchpad/tb-<担当>/` に置く。
- 文章の規則は BRIEF.md と同じ（である調、話し言葉を使わない、事実を変えない）。表にする際に新しい事実を足さない。
- 終わったら `python3 /home/user/gkentei/check.py content/<担当>.html` が「OK, no structural errors」になること。
- 確認：自分専用の出力に組み立てる。
  `cd /home/user/gkentei && python3 build.py --out /tmp/claude-0/s/159853065412/scratchpad/tb-<担当>/i.html`
  `FILE=/tmp/claude-0/s/159853065412/scratchpad/tb-<担当>/i.html node /tmp/claude-0/s/159853065412/scratchpad/main/at.js 1440x900 '#s-t30 figure.tb' /tmp/claude-0/s/159853065412/scratchpad/tb-<担当>/x.png`
  （セレクタの節IDは `#s-<節>`。n番目の表は `:nth-of-type` などで指す）。390x844 でも1枚撮る。撮った画像を目で見て、崩れ・はみ出しがないか確かめる。/home/user/gkentei/index.html には書かない。
- 報告：節ごとに作った表（題・行数）とレベル表、消した図、確認結果を短く書く。
