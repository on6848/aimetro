# AIメトロ（G検定対策サイト）

G検定シラバス2024の全範囲を、路線図の目次と図解の参考書、確認クイズで学ぶ学習サイトである。

**公開ページとリンク**

<!-- readme-links:start -->
- サイト：[G検定対策サイト「AIメトロ」](https://on6848.github.io/aimetro/)
<!-- readme-links:end -->

![AIメトロでできること：見開きの参考書、スマホ表示、路線図の目次、用語のポップアップ、確認クイズ](docs/intro.png)

サイト：https://on6848.github.io/aimetro/

## 概要

- **課題**：G検定（JDLA ジェネラリスト検定）の出題範囲は 10 章 55 節と広く、文章のみの説明では、節どうしの関係と出題範囲内の位置を把握しにくい。計算問題は、数値が固定されていると、解き直したときに答えを覚えてしまう。
- **作ったもの**：章を路線、節を駅として描いた路線図の目次から各節へ移り、図解の参考書を見開き（スマートフォンでは 1 ページずつ）で読む。下線の用語を押すと定義と関連する節を表示する。節ごとの確認クイズは範囲・形式・頻出度で絞り込める。
- **工夫した点**：計算問題は `src/qgen.js` の生成器が出題のたびに数値を変え、正解と途中式を計算する。`tests/qgen_test.js` が生成器ごとに 3,000 問を作り、別に書いた計算で正解を求め直して一致を確かめる。本文・問題・参考文献を別のファイルで管理し、`build.py` が 1 枚の `index.html` に組み立てる際に、未定義の参考文献と不正な問題を数える。push すると GitHub Actions が検証・ビルド・公開を自動で行う。本文とクイズの記述は、原論文や公式資料と照合する監査の手順（`audit/`）で点検している。
- **規模・成果**：シラバスの 10 章 55 節を扱う。図 432 点、表 88 点、参考文献 472 件、用語 655 語、確認クイズ 1,440 問（6 形式）、計算問題の生成器 16 種である。

## 使った技術

```mermaid
flowchart TB
  subgraph act["GitHub Actions（push ごと）"]
    test["計算問題の検証<br>Node.js"] --> build["build.py<br>Python 3・Pillow"]
  end
  subgraph gh["GitHub Pages"]
    site["index.html・quiz.json"]
  end
  subgraph br["ブラウザ（JavaScript）"]
    ui["参考書と路線図の目次<br>SVG"]
    quiz["確認クイズ"] <--> ls[("localStorage<br>成績")]
    katex["数式<br>KaTeX"]
  end
  subgraph pc["手元の PC"]
    pw["Playwright（Chromium）"] --> og["共有用カバー画像"]
  end
  build --> site --> ui & quiz & katex
  og --> site
```

| 技術 | 用途 |
| --- | --- |
| HTML・CSS・JavaScript | 見開きの参考書、路線図の目次、用語のポップアップ、確認クイズの画面 |
| SVG | 図解と路線図 |
| KaTeX | 数式と計算問題の途中式の表示 |
| Python 3・Pillow | 本文・問題・参考文献から `index.html` と `quiz.json` を組み立てる（`build.py`） |
| Node.js | 計算問題の生成器の検証（`tests/qgen_test.js`） |
| Playwright（Chromium） | 共有用カバー画像の描画、画面の表示の検証 |
| GitHub Actions・GitHub Pages | push ごとの検証・ビルド・公開 |
| localStorage | クイズの成績を閲覧者のブラウザに保存 |

## できること

- **見開きで読む図解の参考書**：章の1ページ目に学習目標・キーワード・年表を載せる。本文は学習目標ごとの箇条書きと、図432点・表88点で説明する。
- **スマートフォン表示**：縦横比 1:√2 のページを1枚ずつ表示する。
- **路線図の目次**：章を路線、節を駅として描く。駅を押すとその節へ移る。
- **用語のポップアップ**：下線の用語やキーワードを押すと、定義・計算例・関連する節を表示する。
- **確認クイズ（1,440問）**：4択・記入・計算・複数選択・並べ替え・組み合わせの6形式。全選択肢に解説を付ける。範囲・形式・頻出度で絞り込める。

## 構成

```mermaid
flowchart LR
  C["content/*.html<br>各章の本文と参考文献"] --> B["build.py"]
  Q["content/quiz/*.json<br>問題"] --> B
  S["src/<br>雛形・スタイル・スクリプト"] --> B
  I["img/<br>写真・顔写真と出典"] --> B
  B --> H["index.html"]
  B --> J["quiz.json"]
  H --> A["GitHub Actions<br>pages.yml"]
  J --> A
  A --> P["GitHub Pages<br>on6848.github.io/aimetro"]
  H -- "node tools/og.js" --> O["img/og.png<br>共有用カバー画像"]
```

- `content/`：各章の本文（HTML）と参考文献（`*.refs.json`）。`content/quiz/` に問題（JSON）を置く
- `src/`：ページの雛形・スタイル・スクリプト。計算問題は `src/qgen.js` が数値を変えて生成する
- `img/`：写真と人物の顔写真（`img/photos.json`・`img/people.json` に出典とライセンスを記載）
- `build.py`：上記をまとめて `index.html` と `quiz.json` を作る
- `tests/qgen_test.js`：計算問題の生成器の検証（正解・途中式・NaN の有無）
- `tools/`：共有用カバー画像（`og.js`）と、README の紹介画像の台紙（`intro.html`）

## ビルド

1. `pip install pillow`
2. `python3 build.py`（図・問題の数と、参考文献の過不足を表示する）
3. `python3 -m http.server` を実行し、http://localhost:8000/ を開く

## 公開

`main` ブランチに push すると、GitHub Actions（`.github/workflows/pages.yml`）が `tests/qgen_test.js` で計算問題を検証し、ビルドして GitHub Pages に公開する。

## 成績の保存

クイズの成績は閲覧者のブラウザ（localStorage）に保存する。サーバーには送らない。

## 画像のライセンス

人物写真と出来事の写真は Wikimedia Commons から取得した。作者とライセンスは各写真の脇と `img/*.json` に記載している。

## 共有用カバー画像

`img/og.png`（1200×630）は、URL を共有したときに表示する画像（OGP）である。表紙の挿絵から作る。

1. `python3 build.py`
2. `node tools/og.js`（Playwright が必要。`img/og.png` を書き出す。問題数は `quiz.json` から数える）

README の紹介画像 `docs/intro.png` は、`tools/intro.html` に画面の撮影（`spread.png` などの5枚）を並べて、1600 px 幅で描画したものである。
