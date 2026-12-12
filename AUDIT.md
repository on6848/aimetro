# 監査結果（統合）

この文書は `python3 audit/report.py` が audit/work/*.md（担当ごとの監査結果）と audit/fixes.tsv（対応の記録）から生成する。手で編集しない。

- 監査の基準：JDLA「G検定 試験出題範囲（シラバス2024）」第1.4版（2026年5月11日）と、各指摘に記した一次資料。
- 重大度：P0＝重大な事実誤認・誤った数式・誤った正答、P1＝誤解を与える説明、P2＝成立条件や例外の不足・軽微な誤植、P3＝補足・改善提案。

## 件数

| 担当 | 範囲 | P0 | P1 | P2 | P3 | 計 | 対応済み |
|---|---|---|---|---|---|---|---|
| [C12](audit/work/C12.md) | 第1-2章 | 0 | 1 | 6 | 17 | 24 | 1 |
| [C3](audit/work/C3.md) | 第3章 | 0 | 0 | 9 | 11 | 20 | 0 |
| [C45](audit/work/C45.md) | 第4-5章 | 0 | 1 | 7 | 12 | 20 | 1 |
| [C6](audit/work/C6.md) | 第6章 | 0 | 1 | 9 | 10 | 20 | 1 |
| [C78](audit/work/C78.md) | 第7-8章 | 0 | 0 | 5 | 13 | 18 | 0 |
| [C910](audit/work/C910.md) | 第9-10章 | 0 | 1 | 11 | 8 | 20 | 1 |
| [REF](audit/work/REF.md) | 参考文献・年表・系譜図 | 0 | 1 | 10 | 23 | 34 | 1 |
| 計 | | 0 | 5 | 57 | 94 | 156 | 5 |

### 検証状況の内訳

| 検証状況 | 件数 |
|---|---|
| 二次資料で確認 | 54 |
| 一次資料で確認 | 48 |
| 未検証 | 37 |
| 計算・照合で確認 | 14 |
| 判断（補足の提案） | 3 |

「未検証」は、担当者が一次資料・二次資料を開いて確かめられなかった指摘である。修正の前に資料で確かめる必要がある。

### 対応状況の内訳

| 対応 | 件数 |
|---|---|
| 未対応 | 151 |
| 修正済み | 5 |

## 指摘一覧

詳しい根拠・一次資料・修正案は、ID の担当ファイルにある。

| ID | 重大度 | 章・節 | ファイル:行 | 種類 | 検証状況 | 対応 |
|---|---|---|---|---|---|---|
| C12-001 | P1 | t3 メモ（ディープ・ブルー） | content/ch1-2.html:591 | 歴史・人物 | 二次資料で確認 | 修正済み |
| C45-001 | P1 | 5章 t21 スキップ結合の役割 | content/ch5.html:401–404 | 事実誤認 | 一次資料で確認 | 修正済み |
| C6-001 | P1 | t26 ResNet | content/ch6a.html:79、content/quiz/k-ch6a.json:360（"e"） | 事実誤認 | 一次資料で確認 | 修正済み |
| C910-001 | P1 | 10章 l8-2 | content/ch10.html:74、content/quiz/ch7-10.json:90（fill の問題文）、content/quiz/k-ch10.json:88（解説）・107（誤答解説） | 定義／法令 | 一次資料で確認 | 修正済み |
| REF-015 | P1 | 10章（雇用への影響） | content/ch10.html:1011 | 事実誤認 | 一次資料で確認 | 修正済み |
| C12-002 | P2 | t6 ImageNet／クイズ | content/ch1-2.html:1045、content/quiz/ch1-3.json[37]（39行）の w、content/quiz/k-ch1-2.json[76]（1438行）の q | 歴史・人物（当時と現在の所属） | 二次資料で確認 | 未対応 |
| C12-003 | P2 | t4 MYCIN（表・クイズ） | content/ch1-2.html:771、content/quiz/ch1-3.json[23]（25行）・[24]（26行）、content/quiz/k-ch1-2.json[57]・[62]・[63]（1198行） | 定義・条件不足 | 一次資料で確認 | 未対応 |
| C12-004 | P2 | t3 幅優先探索（本文・表・クイズ） | content/ch1-2.html:466, 564、content/quiz/ch1-3.json[14]（16行）、content/quiz/k-ch1-2.json[33]（623行） | 断定・条件不足 | 未検証 | 未対応 |
| C12-005 | P2 | t3 深さ優先探索 | content/ch1-2.html:475, 565、content/quiz/k-ch1-2.json[34]（641行） | 断定・条件不足 | 未検証 | 未対応 |
| C12-006 | P2 | t2 統計的機械翻訳 | content/ch1-2.html:242–243（265行と比較） | 数式（向き）／用語 | 未検証 | 未対応 |
| C12-007 | P2 | t1 クイズ | content/quiz/ch1-3.json[2]（4行） | クイズ | 一次資料で確認 | 未対応 |
| C3-001 | P2 | t7-3 発展 XGBoost の図 | content/ch3.html:752（f0208ad の aria-label） | 計算 | 計算・照合で確認 | 未対応 |
| C3-002 | P2 | t10-5 しきい値 | content/ch3.html:1745、図 f18a245（1748–1750 の aria-label）、content/quiz/k-ch3.json:1726（#90 の w[2]）、content/quiz/ch1-3.json:64（#62 の w[1]） | 断定・条件不足 | 計算・照合で確認 | 未対応 |
| C3-003 | P2 | t10-6 モデルの複雑さ | content/ch3.html:1761、1776、図 fc2f0e8；content/quiz/ch1-3.json:72（#70 の e・w[2]） | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C3-004 | P2 | t7-3 SVM | content/ch3.html:260 と 521（図 f0d268d） | 定義・用語の不統一 | 二次資料で確認 | 未対応 |
| C3-005 | P2 | t7-3 SVM | content/ch3.html:262；content/quiz/ch1-3.json:47（#45 の e） | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C3-006 | P2 | t9-4 Actor-Critic | content/ch3.html:1521 | 定義 | 二次資料で確認 | 未対応 |
| C3-007 | P2 | t7-3 勾配ブースティング | content/ch3.html:509；content/quiz/k-ch3.json:602（#31 w[0]）、622（#32）；ch1-3.json:50（#48 の w） | 定義 | 二次資料で確認 | 未対応 |
| C3-008 | P2 | t7-4 モデル選択表 | content/ch3.html:916 | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C3-009 | P2 | t10 計算クイズ | content/quiz/num.json:10（gen "metrics"、src/qgen.js:68）、content/quiz/fmt.json:3（w[3]） | クイズ | 計算・照合で確認 | 未対応 |
| C45-002 | P2 | 4章 t11 発展 | content/ch4.html:57 | 数式・断定・条件不足 | 二次資料で確認 | 未対応 |
| C45-003 | P2 | 4章 t11 ニューラルネットワークとディープラーニングの関係 | content/ch4.html:81 | 歴史・人物 | 二次資料で確認 | 未対応 |
| C45-004 | P2 | 4章 t12、クイズ | content/ch4.html:203；content/quiz/k-ch4.json:337（k-ch4[17]） | 断定・条件不足 | 一次資料で確認 | 未対応 |
| C45-005 | P2 | 4章 t14、クイズ | content/ch4.html:445；クイズ ch4-5[25] c2、k-ch4[29] | 定義・条件不足 | 二次資料で確認 | 未対応 |
| C45-006 | P2 | 5章 t19 代表的な正規化手法 | content/ch5.html:242 | 定義・条件不足 | 二次資料で確認 | 未対応 |
| C45-007 | P2 | 5章 t18、クイズ | content/ch5.html:165；content/quiz/ch4-5.json:63（ch4-5[61] の解説） | 事実誤認 | 二次資料で確認 | 未対応 |
| C45-008 | P2 | クイズ t23 | content/quiz/ch4-5.json:98（ch4-5[96] の解説 e） | クイズ・用語の不統一 | 一次資料で確認 | 未対応 |
| C6-002 | P2 | t26 mAP | content/ch6a.html:46 | 断定・条件不足 | 一次資料で確認 | 未対応 |
| C6-003 | P2 | t26 ViT | content/ch6a.html:167 | 断定・条件不足 | 一次資料で確認 | 未対応 |
| C6-004 | P2 | t26 DenseNet | content/ch6a.html:83、content/quiz/k-ch6a.json:412（"q"）ほか同じ表現の選択肢・解説 | 定義 | 一次資料で確認 | 未対応 |
| C6-005 | P2 | t27 RNN | content/ch6a.html:322 | 断定・条件不足 | 未検証 | 未対応 |
| C6-006 | P2 | t27 ハルシネーション | content/ch6a.html:388 | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C6-007 | P2 | t33 Grad-CAM | content/ch6b.html:447 | 断定・条件不足 | 一次資料で確認 | 未対応 |
| C6-008 | P2 | t31 転移学習 | content/ch6b.html:155、157；content/quiz/ch6.json:43（fill）・44 | 定義 | 一次資料で確認 | 未対応 |
| C6-009 | P2 | t34 宝くじ仮説 | content/ch6b.html:528 | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C6-010 | P2 | t34 宝くじ仮説 | content/ch6b.html:523 | その他（誤植） | 計算・照合で確認 | 未対応 |
| C78-001 | P2 | 第8章 t37-3 | ch7-8.html:1258, 1581／図 f08230f／quiz ch7-10.json t37 #27（年収の分布の代表値）、k-ch7-8.json #57 | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C78-002 | P2 | 第8章 t37-3 | ch7-8.html:1313 | 断定・条件不足 | 計算・照合で確認 | 未対応 |
| C78-003 | P2 | 第8章 t37-3 | ch7-8.html:1590／k-ch7-8.json #73（最小二乗法の mc）の w[0] | 断定・条件不足 | 未検証 | 未対応 |
| C78-004 | P2 | 第8章 t37（計算） | num.json #15（gen: dist）／src/qgen.js:84–88 | クイズ | 計算・照合で確認 | 未対応 |
| C78-005 | P2 | 第8章 t37-2 | ch7-8.html:1175 | 断定・条件不足 | 計算・照合で確認 | 未対応 |
| C910-002 | P2 | 10章 l8-2 | content/ch10.html:86、115、content/quiz/ch7-10.json:96（解説） | 法令／断定・条件不足 | 一次資料で確認 | 未対応 |
| C910-003 | P2 | 10章 l8-2 | content/ch10.html:102、108、content/quiz/ch7-10.json:91 | 法令／断定・条件不足 | 二次資料で確認 | 未対応 |
| C910-004 | P2 | 10章 l8-2、l12-2 | content/ch10.html:112–113、687 | 法令／条件不足 | 一次資料で確認 | 未対応 |
| C910-005 | P2 | 10章 l10-4 | content/ch10.html:405、413、content/quiz/ch7-10.json:108 | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C910-006 | P2 | 10章 l10-4 発展 | content/ch10.html:417 | 定義／参考文献 | 二次資料で確認 | 未対応 |
| C910-007 | P2 | 10章 l9-3 発展 | content/ch10.html:239 | 定義／断定 | 二次資料で確認 | 未対応 |
| C910-009 | P2 | 10章 l11-2 | content/ch10.html:534 | 定義 | 未検証 | 未対応 |
| C910-011 | P2 | 9章 l1-2 | content/ch9.html:76、content/quiz/k-ch6b9.json:54 | 法令／条件不足 | 一次資料で確認 | 未対応 |
| C910-012 | P2 | 10章 l9-4 | content/ch10.html:270、283 | 法令／条件不足 | 一次資料で確認 | 未対応 |
| C910-013 | P2 | 9章 l2-4 | content/ch9.html:550 | 法令／断定 | 一次資料で確認 | 未対応 |
| C910-014 | P2 | 9章 l2-3 | content/ch9.html:493、content/quiz/ch7-10.json:47（選択肢） | 定義 | 一次資料で確認 | 未対応 |
| REF-001 | P2 | 9章（GDPR）・10章 | content/ch6b.refs.json の law-gdpr（先に読まれる定義）。引用は ch9.html:311,364,366、ch10.html:205,238,721 | 参考文献 | 一次資料で確認 | 未対応 |
| REF-002 | P2 | 9章（著作権） | content/ch7-8.refs.json の law-copyright（先に読まれる定義）。引用は ch9.html:423,424,643,650 ほか | 参考文献 | 一次資料で確認 | 未対応 |
| REF-003 | P2 | 7-8章・9章（契約ガイドライン） | src/refs.json の gl-meti-contract2018、ch7-8.refs.json、ch9.refs.json | 参考文献 | 一次資料で確認 | 未対応 |
| REF-004 | P2 | 4章・7-8章・1-2章・3章 | ch4.refs.json の bishop2006pattern（sec. 4.3）、ch1-2.refs.json の hastie2009elements（Sec. 2.5） | 参考文献 | 未検証 | 未対応 |
| REF-006 | P2 | 6b章・10章・年表 | src/refs.json・ch6b・ch10 の gl-cao*（URL https://www8.cao.go.jp/cstp/aigensoku.pdf） | 参考文献 | 一次資料で確認 | 未対応 |
| REF-007 | P2 | 7-8章 | ch7-8.refs.json の dss2014skill | 参考文献 | 一次資料で確認 | 未対応 |
| REF-008 | P2 | 一覧（compact_ref） | build.py:234–235。一覧の [285]・[291]・[292] | 参考文献 | 一次資料で確認 | 未対応 |
| REF-016 | P2 | 1-2章（第2次ブーム・ワトソン） | content/ch1-2.html:738 | 参考文献 | 一次資料で確認 | 未対応 |
| REF-022 | P2 | 付録A | src/data2.js:59（attn）・58（seq2seq） | 歴史・人物 | 一次資料で確認 | 未対応 |
| REF-027 | P2 | 年表 | src/timeline.js:26 | 事実誤認 | 二次資料で確認 | 未対応 |
| C12-008 | P3 | t4 part-of の推移律 | content/ch1-2.html:642 | その他（説明の不足） | 未検証 | 未対応 |
| C12-009 | P3 | t4 軽量オントロジー | content/ch1-2.html:687、content/quiz/k-ch1-2.json[48]・[51] | 定義 | 未検証 | 未対応 |
| C12-010 | P3 | t3 ボードゲーム | content/ch1-2.html:395 | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C12-011 | P3 | t2 メモ（サール） | content/ch1-2.html:280 | 歴史・人物 | 二次資料で確認 | 未対応 |
| C12-012 | P3 | t4 Cyc | content/ch1-2.html:674、content/quiz/k-ch1-2.json[46]（873行） | 断定・条件不足 | 未検証 | 未対応 |
| C12-013 | P3 | t6 形式ニューロン | content/ch1-2.html:1000、content/quiz/k-ch1-2.json[73] の w | 定義 | 未検証 | 未対応 |
| C12-014 | P3 | t6 LeNet | content/ch1-2.html:1005, 1059、content/quiz/k-ch1-2.json[75]（1420行） | 用語 | 未検証 | 未対応 |
| C12-015 | P3 | 参考文献 | content/ch1-2.refs.json（krizhevsky2012imagenet, goodfellow2014generative, vaswani2017attention） | 参考文献 | 未検証 | 未対応 |
| C12-016 | P3 | t5 次元の呪い | content/ch1-2.html:939、content/ch1-2.refs.json（bellman1961adaptive） | 参考文献 | 未検証 | 未対応 |
| C12-017 | P3 | t3 クイズ（深さ優先探索の記憶量） | content/quiz/k-ch1-2.json[34]（641行）・[35] の e、content/quiz/ch1-3.json[14]（16行）の誤答 | 用語の不統一 | 一次資料で確認 | 未対応 |
| C12-018 | P3 | fmt の並べ替え問題 | content/quiz/fmt.json[5]（7行） | クイズ | 一次資料で確認 | 未対応 |
| C12-019 | P3 | t2 弱いAI | content/ch1-2.html:275 | 定義 | 未検証 | 未対応 |
| C12-020 | P3 | t3 Mini-Max法・モンテカルロ法 | content/ch1-2.html:532, 567 | 断定・条件不足 | 未検証 | 未対応 |
| C12-021 | P3 | t3 αβ法 | content/ch1-2.html:509, 568、content/quiz/ch1-3.json[17]（19行） | 断定・条件不足 | 未検証 | 未対応 |
| C12-022 | P3 | t2 フレーム問題 | content/ch1-2.html:181、content/quiz/k-ch1-2.json[12] の e・[14] の w | 断定・条件不足 | 未検証 | 未対応 |
| C12-023 | P3 | t6 アルファ碁 | content/ch1-2.html:1112 | その他（補足） | 未検証 | 未対応 |
| C12-024 | P3 | t4 ワトソン | content/ch1-2.html:740、content/quiz/k-ch1-2.json[59]・[60] の e | その他（出典不足） | 未検証 | 未対応 |
| C3-010 | P3 | t7-3 多重共線性 | content/ch3.html:143；content/quiz/k-ch3.json（#14 の正答と e） | 断定・条件不足 | 未検証 | 未対応 |
| C3-011 | P3 | t10-5 指標の選択 | content/ch3.html:1733、1739；content/quiz/k-ch3.json:1806（#94 の e） | 断定・条件不足 | 未検証 | 未対応 |
| C3-012 | P3 | t10-1 発展 | content/ch3.html:1644 | 歴史・人物 | 未検証 | 未対応 |
| C3-013 | P3 | 参考文献 | content/ch3.refs.json（kohavi1995study） | 参考文献 | 一次資料で確認 | 未対応 |
| C3-014 | P3 | t10-4 表 | content/ch3.html:1720 | その他 | 判断（補足の提案） | 未対応 |
| C3-015 | P3 | t8-3 発展 | content/ch3.html:1282 | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C3-016 | P3 | t10 計算クイズ | src/qgen.js:77（regErr の問題文） | 用語の不統一 | 計算・照合で確認 | 未対応 |
| C3-017 | P3 | t7-1 | content/ch3.html:14 | 断定・条件不足 | 判断（補足の提案） | 未対応 |
| C3-018 | P3 | t9-4 発展 | content/ch3.html:1533 | 数式 | 二次資料で確認 | 未対応 |
| C3-019 | P3 | t7 クイズ | content/quiz/ch1-3.json:50（#48） | クイズ | 二次資料で確認 | 未対応 |
| C3-020 | P3 | 参考文献 | content/ch3.refs.json（ke2017lightgbm） | 参考文献 | 一次資料で確認 | 未対応 |
| C45-009 | P3 | 5章 t21 スキップ結合の概要、クイズ | content/ch5.html:375（379 と対比）；クイズ ch4-5[79]・[82] の解説、k-ch5a[77] の解説 | 断定・条件不足 | 一次資料で確認 | 未対応 |
| C45-010 | P3 | 4章 t13 発展 | content/ch4.html:309 | 条件不足 | 二次資料で確認 | 未対応 |
| C45-011 | P3 | 4章 t13 | content/ch4.html:338、図 f2eaaf1 | その他 | 一次資料で確認 | 未対応 |
| C45-012 | P3 | 4章 t16 | content/ch4.html:689 | 数式 | 二次資料で確認 | 未対応 |
| C45-013 | P3 | 4章 t12 | content/ch4.html:183, 194 | 補足 | 二次資料で確認 | 未対応 |
| C45-014 | P3 | 5章 t18 | content/ch5.html:72；k-ch5a[14] | 補足 | 二次資料で確認 | 未対応 |
| C45-015 | P3 | 5章 t18 | content/ch5.html:118 | 条件不足 | 二次資料で確認 | 未対応 |
| C45-016 | P3 | 5章 t19、t24 | content/ch5.html:224；ch5.html:785 | 断定 | 二次資料で確認 | 未対応 |
| C45-017 | P3 | 5章 t22 | content/ch5.html:582–601 | 補足 | 二次資料で確認 | 未対応 |
| C45-018 | P3 | 参考文献 | content/ch4.refs.json「pascanu2013on」、content/ch5.refs.json「pascanu2013difficulty」 | 参考文献 | 一次資料で確認 | 未対応 |
| C45-019 | P3 | 参考文献 | content/ch5.refs.json「cubuk2020randaugment」 | 参考文献 | 二次資料で確認 | 未対応 |
| C45-020 | P3 | 参考文献 | ch4/ch5.refs.json の krizhevsky2012imagenet、dauphin2014identifying、snoek2012practical、sutskever2014sequence、bengio2015scheduled、vaswani2017attention、oord2017neural、santurkar2018how ほか | 参考文献 | 二次資料で確認 | 未対応 |
| C6-011 | P3 | t26 Faster R-CNN | content/ch6a.html:128、content/quiz/k-ch6a.json:666（"e"） | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C6-012 | P3 | t29 デュエリング | content/ch6a.html:674、content/quiz/k-ch6a.json:2324付近の "e" | 定義 | 二次資料で確認 | 未対応 |
| C6-013 | P3 | t30 NeRF | content/ch6b.html:96 | 定義 | 二次資料で確認 | 未対応 |
| C6-014 | P3 | t29 オフライン RL | content/ch6a.html:720 | 用語の不統一 | 二次資料で確認 | 未対応 |
| C6-015 | P3 | t27 LLM | content/ch6a.html:354、content/quiz/k-ch6a.json:1754（正答の選択肢） | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C6-016 | P3 | t31 Few-shot | content/ch6b.html:197 と 219 | 用語の不統一 | 一次資料で確認 | 未対応 |
| C6-017 | P3 | 参考文献 | content/ch6a.refs.json（vandenoord2016wavenet）、content/ch6b.refs.json（oord2016wavenet） | 参考文献 | 計算・照合で確認 | 未対応 |
| C6-018 | P3 | 参考文献 | content/ch6a.html:56–163、324–337 | 参考文献 | 未検証 | 未対応 |
| C6-019 | P3 | t32 Unified-IO | content/ch6b.html:269、content/quiz/k-ch6b9.json の Unified-IO の解説 | 歴史・人物 | 二次資料で確認 | 未対応 |
| C6-020 | P3 | t33 SHAP の分類 | content/ch6b.html:384、388；content/quiz/ch6.json:61 の解説 | 断定・条件不足 | 二次資料で確認 | 未対応 |
| C78-006 | P3 | 第8章 t37（計算） | num.json #13（gen: info） | クイズ／用語の不統一 | 計算・照合で確認 | 未対応 |
| C78-007 | P3 | 第8章 t37-1 | ch7-8.html:894 | 定義 | 計算・照合で確認 | 未対応 |
| C78-008 | P3 | 第8章 t37-1 | ch7-8.html:926 | 用語の不統一 | 未検証 | 未対応 |
| C78-009 | P3 | 第7章 t36-1 | ch7-8.html:636 | 法令／断定・条件不足 | 未検証 | 未対応 |
| C78-010 | P3 | 第7章 t35-1 | ch7-8.html:81 | 用語の不統一 | 一次資料で確認 | 未対応 |
| C78-011 | P3 | 第7章 t35-5 | ch7-8.html:512 | その他（版の更新） | 二次資料で確認 | 未対応 |
| C78-012 | P3 | 第8章 t37-3 | ch7-8.html:1506 | 定義 | 計算・照合で確認 | 未対応 |
| C78-013 | P3 | 第8章 t37-2 | ch7-8.html:1109 | 断定・条件不足 | 計算・照合で確認 | 未対応 |
| C78-014 | P3 | 第7章 t35-4 | ch7-8.html:429–433, 471 | その他（補足） | 未検証 | 未対応 |
| C78-015 | P3 | 第7章 t35-1 | ch7-8.html:13 | 断定・条件不足 | 未検証 | 未対応 |
| C78-016 | P3 | 第7章 t36-1, t36-2 | ch7-8.html:520, 661 | 断定・条件不足 | 判断（補足の提案） | 未対応 |
| C78-017 | P3 | 第8章 t37-2 メモ | ch7-8.html:1236 | 歴史・人物 | 未検証 | 未対応 |
| C78-018 | P3 | 第8章 クイズ | k-ch7-8.json #57（中央値の mc）の w[2] | クイズ | 計算・照合で確認 | 未対応 |
| C910-008 | P3 | 10章 l9-3 発展 | content/ch10.html:240 | その他（補足） | 二次資料で確認 | 未対応 |
| C910-010 | P3 | 10章 l11-2 | content/ch10.html:515–517 | 用語の不統一 | 二次資料で確認 | 未対応 |
| C910-015 | P3 | 9章 l2-3 | content/ch9.html:484 | 断定・条件不足 | 一次資料で確認 | 未対応 |
| C910-016 | P3 | 10章 l10-2 発展 | content/ch10.html:332 | 計算（丸め） | 未検証 | 未対応 |
| C910-017 | P3 | 10章 l8-1 | content/ch10.html:62 | 用語の不統一 | 未検証 | 未対応 |
| C910-018 | P3 | 9章 l7-2 | content/ch9.html:1658 | 条件不足 | 未検証 | 未対応 |
| C910-019 | P3 | 9・10章 参考文献 | content/ch10.refs.json（law-jp-aipromotion）、content/ch9.refs.json（law-dabus-tokyo2024、gl-meti-contract2018） | 参考文献 | 一次資料で確認 | 未対応 |
| C910-020 | P3 | 10章 l18-2 | content/ch10.html:1149 | 断定 | 未検証 | 未対応 |
| REF-005 | P3 | 全章 | 重複キー | 参考文献 | 一次資料で確認 | 未対応 |
| REF-009 | P3 | 一覧（compact_ref） | 一覧の [283] gl-google-mlops、[321] gl-meti-ucpa2023 | 参考文献 | 一次資料で確認 | 未対応 |
| REF-010 | P3 | 一覧（compact_ref） | 一覧の [46]・[70]・[114] ほか書籍24件 | 参考文献 | 一次資料で確認 | 未対応 |
| REF-011 | P3 | 5章 | ch5.refs.json の cubuk2020randaugment | 参考文献 | 二次資料で確認 | 未対応 |
| REF-012 | P3 | 6b章 | ch6b.refs.json の hinton2015distilling | 参考文献 | 二次資料で確認 | 未対応 |
| REF-013 | P3 | 10章 | ch10.refs.json の eloundou2023gpts | 参考文献 | 未検証 | 未対応 |
| REF-014 | P3 | 6b章 | gunning2019darpa | 参考文献 | 一次資料で確認 | 未対応 |
| REF-017 | P3 | 1-2章（ILSVRC） | content/ch1-2.html:1053 | 参考文献 | 二次資料で確認 | 未対応 |
| REF-018 | P3 | 1-2章（ILSVRC） | content/ch1-2.html:1049 | 参考文献 | 未検証 | 未対応 |
| REF-019 | P3 | 1-2章（MYCIN） | content/ch1-2.html:803 | 歴史・人物 | 未検証 | 未対応 |
| REF-020 | P3 | 1-2章（東ロボくん） | content/ch1-2.html:759 | 歴史・人物 | 一次資料で確認 | 未対応 |
| REF-021 | P3 | 10章（COMPAS） | content/ch10.html:332 | 計算 | 二次資料で確認 | 未対応 |
| REF-023 | P3 | 付録A | src/data2.js:76（dalle） | 定義 | 二次資料で確認 | 未対応 |
| REF-024 | P3 | 付録A | src/data2.js:35（mobilenet） | その他 | 二次資料で確認 | 未対応 |
| REF-025 | P3 | 付録A | src/data2.js（N） | その他 | 二次資料で確認 | 未対応 |
| REF-026 | P3 | 付録A | src/data2.js:28（lenet） | 歴史・人物 | 一次資料で確認 | 未対応 |
| REF-028 | P3 | 年表 | src/timeline.js:24 | 歴史・人物 | 二次資料で確認 | 未対応 |
| REF-029 | P3 | 年表 | src/timeline.js:47–48 | その他 | 一次資料で確認 | 未対応 |
| REF-030 | P3 | 年表 | src/timeline.js 全体 | 参考文献 | 一次資料で確認 | 未対応 |
| REF-031 | P3 | 人物 | src/timeline.js:20、img/photos.json（LSTM）／content/ch5.html:617、img/people.json | 用語の不統一 | 一次資料で確認 | 未対応 |
| REF-032 | P3 | 画像 | img/photos.json（ダートマス会議）、img/dartmouth.jpg | その他 | 一次資料で確認 | 未対応 |
| REF-033 | P3 | 画像 | img/people.json（ジョシュア・レーダーバーグ、ウィンストン・ロイス） | その他 | 未検証 | 未対応 |
| REF-034 | P3 | 年表 | src/timeline.js:35 | 歴史・人物 | 二次資料で確認 | 未対応 |
