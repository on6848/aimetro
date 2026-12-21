# AIメトロ（G検定対策サイト）

G検定（JDLA ジェネラリスト検定）シラバス2024の全10章55節を、路線図と図解の参考書で学び、確認クイズで定着させる学習サイトである。

**サイト：https://on6848.github.io/aimetro/**

![AIメトロでできること：見開きの参考書、スマホ表示、路線図の目次、用語のポップアップ、確認クイズ](docs/intro.png)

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
