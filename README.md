# AIメトロ（G検定対策サイト）

G検定の出題範囲を路線図の形で学ぶ学習サイトである。

## 構成

- `content/`：各章の本文（HTML）と参考文献、`content/quiz/` に問題（JSON）
- `src/`：ページの雛形・スタイル・スクリプト
- `img/`：写真と人物の顔写真（`img/photos.json`・`img/people.json` に出典とライセンスを記載）
- `build.py`：上記をまとめて `index.html` と `quiz.json` を作る

## ビルド

1. `pip install pillow`
2. `python3 build.py`
3. `python3 -m http.server` を実行し、http://localhost:8000/ を開く

## 公開

`main` ブランチに push すると、GitHub Actions（`.github/workflows/pages.yml`）がビルドし、GitHub Pages に公開する。

## 成績の保存

クイズの成績は閲覧者のブラウザ（localStorage）に保存する。サーバーには送らない。

## 画像のライセンス

人物写真と出来事の写真は Wikimedia Commons から取得した。作者とライセンスは各写真の脇と `img/*.json` に記載している。
