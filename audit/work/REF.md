# 監査結果：参考文献・歴史データ（REF）

## 1. 構成の把握（Phase 1）

### 1.1 参考文献の在庫
| ファイル | 件数 |
|---|---|
| src/refs.json | 16 |
| content/ch1-2.refs.json | 57 |
| content/ch3.refs.json | 40 |
| content/ch4.refs.json | 49 |
| content/ch5.refs.json | 47 |
| content/ch6a.refs.json | 59 |
| content/ch6b.refs.json | 42 |
| content/ch7-8.refs.json | 39 |
| content/ch9.refs.json | 26 |
| content/ch10.refs.json | 50 |
| 合計 | 425 件（固有キー 377） |

- 同じキーが複数ファイルに定義されている例は 48 件ある。build.py は `refs.setdefault(k, v)` を使うので、**最初に読まれた定義（src/refs.json、続いて ORDER 順の章）が全章の引用に使われる**。後の章で書いた定義は使われない。このうち 26 キーは文面が異なる（3.1 節の REF-001〜004 を参照）。
- index.html の参考文献の一覧（`<li id="ref-N">`）は 372 件である。同じ URL のキーは同じ番号にまとめられる（人間中心のAI社会原則 3キー→1、OECD AI原則 2→1、Pascanu 2013 2→1、WaveNet 2→1）。
- 本文での引用は content/*.html で 595 か所ある。src/main.js の `${e[4]}` は年表のテンプレートであり、未定義キーではない。
- 一度も引用されていないキーはない。`jdla-news2024` は BASE_REFS で一覧に載るが、本文からは引用されていない。`gl-cao2019principles`・`gl-oecd2019` は年表（timeline.js）からだけ引用されている。
- **定義のない引用キーはない**（unknown refs = 0）。

### 1.2 自動照合の方法と結果
| 方法 | 対象 | 結果 |
|---|---|---|
| arXiv API（export.arxiv.org、id_list） | arXiv ID のある 139 件（固有 ID 137） | 137 件すべて存在した。題名・筆頭著者・著者数の機械照合で 7 件が不一致として検出された。7 件とも会議版の題名・著者の並び（Goodfellow 2014 の NeurIPS 版の題名、Hu 2018 の CVPR 版は著者3人、Antol 2015 の ICCV 版は Antol が筆頭、Zhao 2019 の AAAI 版の題名、Kapoor 2023 の Patterns 版の題名、Berner 2019 の筆頭著者表記 "OpenAI"、Ribeiro 2016 の引用符）によるもので、誤りではない |
| Crossref API（api.crossref.org/works/DOI） | DOI のある 21 件 | 21 件すべてで、題名・著者・誌名・巻・号・ページ・年が一致した。Silver 2016・Auer 2002 は号の記載がない（Nature 529(7587)、Machine Learning 47(2–3)）。Raina 2009 はページ（873–880）の記載がない。いずれも P3 |
| URL の到達確認（curl、-L） | arXiv 以外の URL 71 件 | 200：45件。403/401/接続不可：22件（官公庁・報道・ISO などがプロキシ経由の自動取得を拒否したもので、リンク切れかは判定できない）。**404：4件**（内閣府の aigensoku.pdf を指す3キーと dss2014skill、REF-006・REF-007） |
| 手作業による照合 | 377 キーすべて | 著者・題名・誌名・巻・号・ページ・年を、著者の知識にある書誌情報と照らした。下記の指摘以外に食い違いは見つからなかった。ただし API や原典のページで確かめていないものは、「未検証（明らかな誤りは見つからない）」として扱う |
| Semantic Scholar API | arXiv/DOI のない英語文献 | 照合を始めたが、提出の時点で結果がそろわなかった。5 章を参照 |

- 一覧の書式の点検：今日直した「Ward and ,」のような著者名の欠落はない。残っている書式の不具合は、REF-008〜010 に挙げた（年が消える、句点が重なる、書籍だけ略さない）。

### 1.3 系譜図（付録A）のデータ
- src/data2.js の `LANES`（5つの帯）と `N`（63 ノード）。辺は各ノードの第8要素 `from` に書かれた 61 本である。表示は src/main.js 19 行以降。
- template.html 313 行に「モデルは発表年（arXivなどへの初出）の順に並ぶ」とある。arXiv ID のある 50 ノードについて、arXiv API の初版の投稿日と `y` を比べた。どのノードも初版の月の値から +0.00〜+0.08 年の範囲に収まり、方針どおりである（3.3 節）。

### 1.4 年表・人物
- 年表：src/timeline.js の `TLINE`、62 件。出典キーがあるのは 9 件だけである。
- 人物の注釈：content/*.html の `<aside class="pt2" data-k="memo">` にある人名の項目 75 件。どれも img/people.json（75件）の `ja` と一致し、使われていない顔写真はない。
- 写真：img/photos.json は 37 件。people.json・photos.json とも、出典（source）・作者（author）・ライセンス（license）の欄がそろっている。license_url がないのは photos.json の「ダートマス会議」1件（Public domain）だけである。img/dartmouth.jpg はどのファイルからも参照されておらず、photos.json にも載っていない。

## 2. シラバス網羅性
この担当（参考文献・歴史データ）には、シラバスの学習目標が直接割り当てられていない。歴史に関わるシラバスの項目（人工知能の歴史、AIブーム、探索・推論、エキスパートシステム、ディープラーニングの歴史、主要モデル）について、年表と系譜図が本文のどの節に対応するかだけを確かめた。年表は t1〜t36 と l1〜l18 の節 ID に、系譜図のノードは t6・t21〜t32 に対応しており、対応先の節 ID は実在する。説明の中身による網羅性の判定は、各章の担当に任せる。

## 3. 指摘一覧（Phase 2）

### 3.1 参考文献の定義・書式
| ID | 章・節 | ファイル:行 | 現在の記述（抜粋） | 問題の種類 | 重大度 | 根拠 | 一次資料と URL | 修正案 | 検証状況 |
|---|---|---|---|---|---|---|---|---|---|
| REF-001 | 9章（GDPR）・10章 | content/ch6b.refs.json の law-gdpr（先に読まれる定義）。引用は ch9.html:311,364,366、ch10.html:205,238,721 | 一覧に載るのは「Regulation (EU) 2016/679 … (General Data Protection Regulation), Art. 22, 2016.」だけである | 参考文献 | P2 | setdefault により ch6b の定義が全章に使われる。ch9・ch10 は第25条、第13〜15条、第83条（制裁金）、前文26項、2018年5月25日の適用開始を引用しているのに、文献は「Art. 22」を指している。ch9・ch10 にあるもっと詳しい定義は一度も使われない | EUR-Lex https://eur-lex.europa.eu/eli/reg/2016/679/oj | law-gdpr を1つの定義（ch9.refs.json の全体を指す形）にまとめ、ch6b.refs.json の定義を消す。条文番号は本文にだけ書く。 | 一次資料で確認済み（build.py の動作） |
| REF-002 | 9章（著作権） | content/ch7-8.refs.json の law-copyright（先に読まれる定義）。引用は ch9.html:423,424,643,650 ほか | 「著作権法（昭和45年法律第48号）第30条の4.」 | 参考文献 | P2 | ch9 は2条1項1号・15条1項・保護期間（51条）も同じキーで引用しているのに、一覧では「第30条の4」に限られて見える | e-Gov https://laws.e-gov.go.jp/law/345AC0000000048 | ch7-8.refs.json の定義を「著作権法（昭和45年法律第48号）. [Online]. Available: https://laws.e-gov.go.jp/law/345AC0000000048」に直し、条番号は本文に書く。 | 一次資料で確認済み |
| REF-003 | 7-8章・9章（契約ガイドライン） | src/refs.json の gl-meti-contract2018、ch7-8.refs.json、ch9.refs.json | 3つの定義があり、題名は「（無印）」「（データ編）」「—AI編—」、URL は報道発表と AI編の PDF である。表示されるのは src の定義（無印・報道発表）だけである | 参考文献 | P2 | ch7-8:880 はデータ編の内容（3類型）を、ch9 の8か所は AI編の内容（準委任型、蒸留モデル、モデル契約書）を引用している。1つのキーで別の文書を指しているため、ch9 の読者は AI編の PDF にたどり着けない | 経済産業省 https://www.meti.go.jp/press/2018/06/20180615001/20180615001.html | キーを gl-meti-contract2018-data と gl-meti-contract2018-ai に分ける。前者を ch7-8 の引用に、後者（AI編の PDF の URL）を ch9 の引用に使う。版は第1.1版（2019年12月）を記すのが望ましい。 | 一次資料で確認済み（定義と引用の対応） |
| REF-004 | 4章・7-8章・1-2章・3章 | ch4.refs.json の bishop2006pattern（sec. 4.3）、ch1-2.refs.json の hastie2009elements（Sec. 2.5） | 節番号が付いた定義が先に読まれ、別の主張の引用にも同じ節番号が付く | 参考文献 | P2 | ch7-8:「誤差が正規分布のとき最小二乗推定は最尤推定と一致する」は Bishop の 3.1.1 節の内容であり、4.3 節ではない。ch3:「バイアス・バリアンスのトレードオフ」は Hastie の 2.9 節・7.3 節であり、2.5 節ではない | Bishop 2006、Hastie et al. 2009（目次） | 節番号を refs.json から外し、本文の引用の直後に「（3.1.1節）」のように書く。または節ごとに別のキーを作る。 | 未検証（節番号は著者の知識による） |
| REF-005 | 全章 | 重複キー | pascanu2013on と pascanu2013difficulty、vandenoord2016wavenet と oord2016wavenet、gl-cao2019principles・gl-cao-ningen2019・gl-cao-aiprinciples2019、gl-oecd2019 と gl-oecd-ai2019、law-kojinjoho と law-appi | 参考文献 | P3 | 同じ著作に別のキーが付いている。URL が同じものは番号がまとめられるが、law-kojinjoho（[5]）と law-appi（[306]）は URL の有無が違うため、一覧に同じ法律が2回載る | — | 各組を1つのキーにまとめ、本文の data-ref を置き換える。 | 一次資料で確認済み（データの比較） |
| REF-006 | 6b章・10章・年表 | src/refs.json・ch6b・ch10 の gl-cao*（URL https://www8.cao.go.jp/cstp/aigensoku.pdf） | 人間中心のAI社会原則 | 参考文献 | P2 | 現在の URL は 404 を返す。https://www8.cao.go.jp/cstp/ai/aigensoku.pdf は 200 を返す（2026-12-12 に確認） | https://www8.cao.go.jp/cstp/ai/aigensoku.pdf | URL を「https://www8.cao.go.jp/cstp/ai/aigensoku.pdf」に差し替える。 | 一次資料で確認済み |
| REF-007 | 7-8章 | ch7-8.refs.json の dss2014skill | 「一般社団法人データサイエンティスト協会, “プレスリリース,” 2014年12月10日.」（URL …/news/2014/pdf/1210.pdf） | 参考文献 | P2 | URL は 404 を返す。題名が「プレスリリース」だけでは文献を特定できない | — | 題名をプレスリリースの正式な題名（「データサイエンティストのミッション、スキルセット、定義、スキルレベルを発表」など、協会のサイトで確かめたもの）に直し、現在の URL に差し替える。 | 一次資料で確認済み（404）。正式な題名は未検証 |
| REF-008 | 一覧（compact_ref） | build.py:234–235。一覧の [285]・[291]・[292] | 「Gama et al., “A survey on concept drift adaptation,” ACM Comput. Surv.」（年がない） | 参考文献 | P2 | `Art\.(?:\s*no\.)?\s*\S*` の `\S*` が「44,」のようにカンマまで取り込む。続く `(vol|no|pp)\.\s*[^,]+` が「no. 4 2014」を年ごと消す。「Art. no.」を含む3件（gama2014survey、kaufman2012leakage、kapoor2023leakage）で年が消えている | build.py | 234 行の正規表現を `r',?\s*Art\.(?:\s*no\.)?\s*[^,\s]+'` に変える。 | 一次資料で確認済み（出力の確認） |
| REF-009 | 一覧（compact_ref） | 一覧の [283] gl-google-mlops、[321] gl-meti-ucpa2023 | 「…in machine learning..”」 | 参考文献 | P3 | refs.json で題名が「.”」で終わり、残りの部分がないため、句点が2つ重なる | — | 2件の定義を「…in machine learning,” Google Cloud Architecture Center.」のように直すか、compact_ref で題名の末尾の句点を取り除く。 | 一次資料で確認済み |
| REF-010 | 一覧（compact_ref） | 一覧の [46]・[70]・[114] ほか書籍24件 | 「T. Hastie, R. Tibshirani, and J. Friedman, The Elements…」 | 参考文献 | P3 | 書籍は題名に引用符がないため、著者の省略（筆頭著者＋et al.、姓だけ）が働かない。論文と書式がそろわない | build.py:212 | 引用符のない書籍の形「著者, 題名. 出版地: 出版社, 年」にも著者を分ける正規表現を加える。 | 一次資料で確認済み |
| REF-011 | 5章 | ch5.refs.json の cubuk2020randaugment | 「“RandAugment…,” arXiv:1909.13719, 2019.」 | 参考文献 | P3 | キーは2020年だが、文献は arXiv 版になっている。正式な発表は NeurIPS 2020（CVPR Workshops 2020 にもある） | https://arxiv.org/abs/1909.13719 | 「E. D. Cubuk, B. Zoph, J. Shlens, and Q. V. Le, “RandAugment: Practical automated data augmentation with a reduced search space,” in Proc. NeurIPS, 2020.」とする。 | 二次資料で確認（arXiv の存在は API で確認済み） |
| REF-012 | 6b章 | ch6b.refs.json の hinton2015distilling | 「in NIPS Deep Learning and Representation Learning Workshop, 2015.」 | 参考文献 | P3 | このワークショップは NIPS 2014（2014年12月）で開かれた。arXiv の公開は2015年3月である | https://arxiv.org/abs/1503.02531 | 「…in NIPS Deep Learning and Representation Learning Workshop, 2014. arXiv:1503.02531.」とする。 | 二次資料で確認 |
| REF-013 | 10章 | ch10.refs.json の eloundou2023gpts | arXiv 版だけを載せている | 参考文献 | P3 | 査読を経た版が Science 誌に載っている（2024年）。本文が「後の版」に触れているので、その版を示す必要がある | https://arxiv.org/abs/2303.10130 | arXiv の初版（v1）を示したうえで、Science 版「T. Eloundou et al., “GPTs are GPTs: Labor market impact potential of LLMs,” Science, vol. 384, no. 6702, pp. 1306–1308, 2024.」を加える。 | 未検証（Science 版の巻号は著者の知識による） |
| REF-014 | 6b章 | gunning2019darpa | 「DARPA’s explainable artificial intelligence (XAI) program」 | 参考文献 | P3 | Crossref の題名は「DARPA's Explainable Artificial Intelligence Program」で、「(XAI)」がない | https://doi.org/10.1609/aimag.v40i2.2850 | 掲載誌の PDF の題名と照らしてからそろえる。 | 一次資料で確認済み（Crossref）。PDF は未確認 |

### 3.2 引用と主張の対応（抜き取り 62 か所）
| ID | 章・節 | ファイル:行 | 現在の記述（抜粋） | 問題の種類 | 重大度 | 根拠 | 一次資料と URL | 修正案 | 検証状況 |
|---|---|---|---|---|---|---|---|---|---|
| REF-015 | 10章（雇用への影響） | content/ch10.html:1011 | 「後の版では、指標をタスクの所要時間の短縮に置き換えている。」 | 事実誤認 | P1 | arXiv の初版（v1, 2023-03-17）は、すでに露出（exposure）を「LLM を使うとタスクの所要時間が少なくとも50%減るか」で定義している（v1 本文 352–353 行目付近「would reduce the time required … by at least 50 percent」）。所要時間の基準は後の版で導入されたものではない | https://arxiv.org/pdf/2303.10130v1 | 「この推計での『影響を受ける』は、大規模言語モデルを使うとタスクの所要時間が少なくとも50%短くなることを指す。」 | 一次資料で確認済み |
| REF-016 | 1-2章（第2次ブーム・ワトソン） | content/ch1-2.html:738 | 「2011年2月、クイズ番組「ジェパディ！」で歴代の優勝者2人に勝った」 [ferrucci2010building] | 参考文献 | P2 | 引用された Ferrucci et al. の論文は2010年の AI Magazine であり、2011年2月の対戦の結果は書かれていない | AI Magazine 31(3), 2010 | 2011年の対戦を報じた一次資料（IBM の発表、または D. A. Ferrucci, “Introduction to ‘This is Watson’,” IBM J. Res. Dev., vol. 56, no. 3.4, 2012）を加え、対戦の記述にはそれを引用する。 | 一次資料で確認済み（文献の発行年） |
| REF-017 | 1-2章（ILSVRC） | content/ch1-2.html:1053 | 「ResNet が…3.57%で優勝した。人間の誤り率の推定値5.1%を下回った。」 [he2016deep] | 参考文献 | P3 | 5.1% は Russakovsky et al. 2015 の推定値であり、ResNet の論文にはない | IJCV 115(3), 2015 | 文末に russakovsky2015imagenet の引用を加える。 | 二次資料で確認 |
| REF-018 | 1-2章（ILSVRC） | content/ch1-2.html:1049 | 「2010〜2017年に開かれた。」 [russakovsky2015imagenet] | 参考文献 | P3 | 2015年の論文は、2017年に終わったことを述べられない | — | 「2010〜2017年に開かれた（2017年が最後の開催である）。」とし、ImageNet の公式ページ（https://www.image-net.org/challenges/LSVRC/）を引用に加える。 | 未検証 |
| REF-019 | 1-2章（MYCIN） | content/ch1-2.html:803 | 「スタンフォード大学の教員5人の平均が55.5%（範囲42.5〜62.5%）」 | 歴史・人物 | P3 | MYCIN 65% と、人間の処方者の範囲 42.5〜62.5% は Yu et al. 1979 と一致する（著者の知識）。「教員5人の平均55.5%」は確かめられなかった。引用先の PDF（Columbia 大学）にはこの環境から接続できなかった | https://people.dbmi.columbia.edu/shortliffe/Buchanan-Shortliffe-1984/Chapter-31.pdf | 原典の表と照らし、確かめられなければ平均値を削る。 | 未検証 |
| REF-020 | 1-2章（東ロボくん） | content/ch1-2.html:759 | 「問題文を数式処理の形式へ変換するまでを人手なしで行い、6問中4問に完答した。」 | 歴史・人物 | P3 | NII の発表は「問題文を…変換し、数式処理プログラムを用いて問題を解くまでのプロセスに一切人手を介さず」としている。変換だけでなく、解くところまで人手なしである。偏差値76.2と6問中4問完答は一致した | https://www.nii.ac.jp/userimg/press_20161114.pdf | 「問題文の変換から求解までを人手なしで行い、6問中4問に完答した。」 | 一次資料で確認済み |
| REF-021 | 10章（COMPAS） | content/ch10.html:332 | 「…黒人で45%、白人で23%であった。」 | 計算 | P3 | ProPublica の値は 44.9% と 23.5% である。23.5% を四捨五入すると 24% になる | https://www.propublica.org/article/how-we-analyzed-the-compas-recidivism-algorithm | 「黒人で44.9%、白人で23.5%であった。」 | 二次資料で確認（数値は著者の知識による。ページは 200 を返した） |

**問題のなかった抜き取り（55か所、内容が引用文献と一致した）**：
- 1-2章：McCarthy 1955（約10人・約2か月）、Turing 1950（5分・70%）、GNMT（誤りを約60%減）、Silver 2016（チェス b≈35・d≈80、囲碁 b≈250・d≈150）、Knuth–Moore 1975（αβ法の最良の場合）、Campbell 2002（3.5対2.5）、Metropolis–Ulam 1949、Lenat（1984年）、Lederberg（1965年）、AlexNet（15.3% と 26.2%、16.4%、6,000万パラメータ、5層の畳み込み層と3層の全結合層）、Russakovsky（GoogLeNet 6.8%、1,500枚）、Hastie（0.10・0.32・0.46・0.79 を計算し直して一致）、AlphaGo Zero の100戦全勝、東ロボくんの偏差値76.2（NII の PDF で確認）。
- 3章：Sims 1980、Cortes–Vapnik 1995、Boser 1992、OOB の約3分の1、LightGBM の20倍以上、Li 2010 の12.5%、Watkins 1989/1992、Rummery–Niranjan 1994（Modified Connectionist Q-Learning）、Mnih 2015 の49ゲーム、Fan Hui に5戦全勝、AIC 1974・BIC 1978、Kohavi 1995。
- 4章：Cybenko・Hornik 1989、Raina 2009 の最大約70倍、Jouppi 2017 の15〜30倍と30〜80倍、Glorot・He の初期化、Srivastava の p=0.5 と p=0.8、Goyal の8,192枚・256基・1時間、Adam の推奨値、Focal loss の γ=2。
- 5章：VGG 構成 D の1億3,800万個と全結合層の約1億2,364万個（計算し直して一致）、LeNet C1 の28×28、ResNet conv1 の112、GN の10.6ポイント、1,202層と110層、1,001層、Sutskever の入力の逆順。
- 6a章・6b章：EfficientNet の α=1.2・β=1.1・γ=1.15、84.3%・8.4倍・6.1倍、SENet の2.251%、BERT の1.1億と3.4億、GLUE 80.5、11タスク、GPT-2 の15億、PaLM の5,400億、InstructGPT 1.3B と GPT-3 175B、AlphaStar の99.8%、DDPM の FID 3.17、DALL-E の2億5,000万組、Deep Compression の9分の1・13分の1・3〜4倍・3〜7倍、Lottery ticket の10〜20%、XAI の開始（2017年5月）。
- 7-8章・9章：MNIST の60,000/10,000、ImageNet の検証用50,000とテスト用100,000、COCO の32.8万枚と250万個、BCCWJ の約1億語、Netflix Prize（10%、100万ドル）、GPLv3（2007年6月29日）、DABUS の知財高裁判決（2025年1月30日）、リクナビへの勧告（2019年8月26日・12月4日）、個人情報保護法施行規則7条の1,000人。
- 10章：EU AI法の適用日（2025年2月2日・2025年8月2日）、第99条の3,500万ユーロ・7%、**Digital Omnibus（Regulation (EU) 2026/1744）の延期日 2027年12月2日・2028年8月2日（EUR-Lex の本文で確認）**、AI事業者ガイドライン第1.2版（令和8年3月31日、総務省の PDF で確認）、Buolamwini の34.7%・0.8%、Goodfellow 2015 の ε=0.007・99.3%、Arup の2億香港ドル・15回、C2PA の設立6社、Vosoughi の約12万6千件、Strubell の626,155ポンドと126,000ポンド、Patterson の1,287 MWh と552 tCO2e、IEA の415 TWh と945 TWh、Frey–Osborne の702職業と47%、Arntz の9%、CCW の11の指針。

### 3.3 系譜図（付録A）
辺の分類（61本）。分類は ①直接的な拡張 ②構造の継承 ③構成要素の採用 ④技術的な影響 ⑤同一分野の並行研究 とする。

| 辺（親→子） | 分類 | 判定 |
|---|---|---|
| neocog→lenet | ④ | 妥当 |
| lenet→alexnet | ② | 妥当 |
| alexnet→vgg | ② | 妥当 |
| alexnet→googlenet | ④ | 妥当（GoogLeNet の直接の基は Network in Network） |
| vgg→resnet | ② | 妥当（ResNet の plain 型の基準は VGG の設計に従う） |
| resnet→wrn | ① | 妥当 |
| resnet→densenet | ④ | 妥当 |
| googlenet→mobilenet | ④ | 弱い（REF-024） |
| resnet→senet | ③ | 妥当（SE-ResNet） |
| nas→mnasnet | ① | 妥当 |
| mobilenet→mnasnet | ③ | 妥当（探索空間が MobileNetV2 に基づく） |
| mnasnet→efficientnet | ① | 妥当 |
| transformer→vit | ② | 妥当 |
| alexnet→rcnn | ③ | 妥当 |
| vgg→fcn | ③ | 妥当 |
| fcn→deeplab | ① | 妥当 |
| rcnn→fastrcnn | ① | 妥当 |
| fcn→unet | ② | 妥当 |
| fastrcnn→fasterrcnn | ① | 妥当 |
| fcn→segnet | ④ | 妥当 |
| yolo→ssd | ⑤ | 妥当（④とも言える） |
| vgg→ssd | ③ | 妥当 |
| vgg→openpose | ③ | 妥当（VGG-19 の前半の10層） |
| resnet→pspnet | ③ | 妥当 |
| deeplab→pspnet | ③ | 妥当 |
| fasterrcnn→fpn | ③ | 妥当 |
| fasterrcnn→maskrcnn | ① | 妥当 |
| fpn→maskrcnn | ③ | 妥当 |
| lstm→gru | ④ | 妥当 |
| lstm→seq2seq | ③ | 妥当 |
| seq2seq→attn | ⑤ | 不正確（REF-022） |
| word2vec→fasttext | ① | 妥当 |
| attn→transformer | ④ | 妥当 |
| lstm→elmo | ③ | 妥当 |
| word2vec→elmo | ④ | 妥当 |
| transformer→bert | ② | 妥当 |
| elmo→bert | ④ | 妥当（GPT が図にない点は REF-025） |
| transformer→palm | ② | 妥当（GPT-3 が図にない点は REF-025） |
| gan→dcgan | ① | 妥当 |
| gan→pix2pix | ① | 妥当 |
| unet→pix2pix | ③ | 妥当 |
| pix2pix→cyclegan | ① | 妥当 |
| vae→vqvae | ① | 妥当 |
| unet→ddpm | ③ | 妥当 |
| vqvae→dalle | ④ | 注記が必要（REF-023） |
| transformer→dalle | ③ | 妥当 |
| transformer→clip | ③ | 妥当 |
| vit→clip | ③ | 妥当 |
| clip→flamingo | ④ | 妥当（CLIP のモデルではなく、対照学習の方法を採用した） |
| transformer→unifiedio | ② | 妥当 |
| dqn→double | ① | 妥当 |
| dqn→dueling | ① | 妥当 |
| dqn→a3c | ④ | 妥当 |
| dqn→noisy | ① | 妥当 |
| a3c→ppo | ④ | 妥当（直接の前身が TRPO であることを注記している） |
| double/dueling/noisy→rainbow | ①（3本） | 妥当 |
| dqn→apex | ① | 妥当 |
| ppo→openai5 | ③ | 妥当 |
| apex→agent57 | ① | 妥当（R2D2・NGU を経由すると注記している） |

| ID | 章・節 | ファイル:行 | 現在の記述（抜粋） | 問題の種類 | 重大度 | 根拠 | 一次資料と URL | 修正案 | 検証状況 |
|---|---|---|---|---|---|---|---|---|---|
| REF-022 | 付録A | src/data2.js:59（attn）・58（seq2seq） | attn の年は 2014.72 で、seq2seq（2014.7）の後に置かれ、辺 seq2seq→attn に「固定長ベクトルの制約を緩めた」とある | 歴史・人物 | P2 | arXiv の初版の投稿日は、Bahdanau 1409.0473 が2014-09-01、Sutskever 1409.3215 が2014-09-10 である。Attention の論文は Seq2Seq の論文より先に出ており、Cho et al. 2014（RNN Encoder–Decoder、図の gru ノード）を基にしている。図の「arXiv 初出の順」という方針と合わない | arXiv API（両 ID） | attn の年を 2014.67 にする。辺を gru→attn「RNN Encoder–Decoderの固定長ベクトルの制約を緩めた」に替え、seq2seq とは並行研究として扱う。 | 一次資料で確認済み |
| REF-023 | 付録A | src/data2.js:76（dalle） | vqvae→dalle「画像を離散的なトークンにした（離散VAE）」 | 定義 | P3 | DALL-E は VQ-VAE ではなく、Gumbel-Softmax で学習する dVAE を使った。関係は技術的な影響にとどまる | https://arxiv.org/abs/2102.12092 | ラベルを「VQ-VAEと同じく画像を離散トークンにした（DALL-EはdVAEを使用）」とする。 | 二次資料で確認 |
| REF-024 | 付録A | src/data2.js:35（mobilenet） | googlenet→mobilenet「畳み込みを分解して軽くした」 | その他 | P3 | MobileNet の論文は、Depthwise Separable Convolution の起源を Sifre 2014 とし、Inception は最初の数層で使ったと述べている。Xception（chollet2017xception、5章で引用）のほうが近い | https://arxiv.org/abs/1704.04861 | ラベルを「Inceptionでも使われた畳み込みの分解を全体に使った」とする。 | 二次資料で確認 |
| REF-025 | 付録A | src/data2.js（N） | GPT 系のノードがない | その他 | P3 | BERT は GPT（2018）と比較して提案され、PaLM はデコーダ型 LLM（GPT-3）の系譜にある。現在は transformer→palm と直接つながっている。年表には GPT-3 がある | Brown et al. 2020（brown2020language） | GPT-3 のノード（2020.4、nlp、t27、2005.14165、[['transformer','デコーダを大規模化した']]）を加え、palm の親を gpt3 にする。 | 二次資料で確認 |
| REF-026 | 付録A | src/data2.js:28（lenet） | LeNet の年は1998 | 歴史・人物 | P3 | 図の方針は「初出」である。LeNet の初出は1989年（lecun1989backpropagation、1-2章で引用）であり、1998年は LeNet-5 の論文である | Neural Computation 1(4), 1989 | 名前を「LeNet-5」に替えるか、年を1989に替えて cite を LeCun 1989 にする。 | 一次資料で確認済み（文献の年） |

ほかに arXiv ID のある 49 ノードは、年が初版の月と一致した（差は +0.00〜+0.08 年）。ノードの説明文（ILSVRC の優勝、152層、5,400億、99.8% など）にも誤りはなかった。

### 3.4 年表・人物・画像
| ID | 章・節 | ファイル:行 | 現在の記述（抜粋） | 問題の種類 | 重大度 | 根拠 | 一次資料と URL | 修正案 | 検証状況 |
|---|---|---|---|---|---|---|---|---|---|
| REF-027 | 年表 | src/timeline.js:26 | [2009,'ImageNet','約1,400万枚の画像にラベルを付けたデータセットが公開された。'] | 事実誤認 | P2 | 2009年の CVPR 論文での ImageNet は、5,247 カテゴリ・約320万枚であった。約1,400万枚は後に拡張された後の規模である | Deng et al. 2009（deng2009imagenet、7-8章で引用） | 「画像にWordNetの概念のラベルを付けた大規模データセットが発表された（2009年の論文では約320万枚。のちに約1,400万枚に拡張された）。」出典キー deng2009imagenet を加える。 | 二次資料で確認（数値は論文の記載として著者の知識による） |
| REF-028 | 年表 | src/timeline.js:24 | 'ヒントンらが、オートエンコーダなどで層ごとに事前学習して深いネットワークを学習した。' | 歴史・人物 | P3 | Hinton et al. 2006（Neural Computation）は、制限付きボルツマンマシン（RBM）を積み重ねる深層信念ネットワークである。オートエンコーダの Science 論文も、事前学習に RBM を使った | hinton2006fast、hinton2006reducing | 「ヒントンらが、制限付きボルツマンマシンを1層ずつ事前学習して積み重ね、深いネットワークを学習した。」 | 二次資料で確認 |
| REF-029 | 年表 | src/timeline.js:47–48 | 2018.8（BERT）が 2018.78（採用AI）より前にある | その他 | P3 | renderTL は配列の順に描画するので、表示が年の順にならない | — | 2行の順を入れ替える。 | 一次資料で確認済み |
| REF-030 | 年表 | src/timeline.js 全体 | 62件のうち出典キーがあるのは9件 | 参考文献 | P3 | 年月日を明記した法令・政策の項目（施行日など）にも出典がない | — | 少なくとも日付を書いた項目（2017.4、2018.4、2019、2019.5、2022.25、2024.2）に、本文で使っている law-*・gl-* のキーを付ける。 | 一次資料で確認済み |
| REF-031 | 人物 | src/timeline.js:20、img/photos.json（LSTM）／content/ch5.html:617、img/people.json | 「ホッフライター」と「ホッホライター」が混在している | 用語の不統一 | P3 | 同じ人物（Sepp Hochreiter）の表記が2つある。ほかにも「ラメルハート」（ch1-2、ch3、年表）と「ルメルハート」（ch4、quiz/ch4-5.json）、「トマス・ミコロフ」（ch6a）と「トマーシュ・ミコロフ」（photos.json）が混在している | — | 「ホッホライター」「ラメルハート」「トマーシュ・ミコロフ」にそろえる。 | 一次資料で確認済み |
| REF-032 | 画像 | img/photos.json（ダートマス会議）、img/dartmouth.jpg | license_url が空である。dartmouth.jpg はどこからも参照されていない | その他 | P3 | Public domain でも、表記をそろえるには license_url（PD マークなど）があるとよい。参照されない画像は配布物に含める必要がない | — | license_url に「https://creativecommons.org/publicdomain/mark/1.0/」を入れる（Commons のページで PD の種類を確かめてから）。img/dartmouth.jpg は削除する。 | 一次資料で確認済み（欄の有無） |
| REF-033 | 画像 | img/people.json（ジョシュア・レーダーバーグ、ウィンストン・ロイス） | author が「http://profiles.nlm.nih.gov/BB/B/B/Q/C/」、ロイスの肖像は author「Winston Royce」・Public domain・1990 | その他 | P3 | 作者の欄に URL が入っている。本人が作者で PD とする根拠が、このデータからは分からない | Wikimedia Commons の各ファイルページ | レーダーバーグの author を「National Library of Medicine」とする。ロイスの写真は Commons のライセンスの根拠を確かめる。 | 未検証（Commons API がレート制限で 429 を返し、照合できなかった） |
| REF-034 | 年表 | src/timeline.js:35 | 「公開から約1日で停止された。」（Tay） | 歴史・人物 | P3 | Microsoft の説明では、Tay は公開から約16時間で停止された | lee2016learning | 「公開から約16時間で停止された。」 | 二次資料で確認 |

人物の注釈 75 件は、生没年、受賞（チューリング賞 1994/2017/2018/2024年度、ノーベル賞 1958/1981/2011/2024、ゲーデル賞 2003、京都賞 2006）、当時と現在の所属（ノーヴィグの NASA Ames・Google、ショレの Google を過去形で書く、ダヤンの MPI 所長、サットンのアルバータ大学など）を著者の知識と照らした。食い違いは見つからなかった（未検証）。年表のほかの53件（ダートマス会議1956年夏、Deep Blue 1997年5月、Watson 2011年2月、AlphaGo 4勝1敗、GDPR の2018年5月25日、著作権法30条の4の2019年1月1日、EU AI法の2024年8月1日発効など）も一致した。

## 4. 追加・強化の候補（Phase 3 の下準備）
- シラバス必須：なし（この担当には学習目標がない）。
- 理解を深める補足：系譜図に GPT／GPT-3 のノードを加える（REF-025）。Attention と Seq2Seq を並行研究として示す（REF-022）。年表の法令・政策の項目に出典を付ける（REF-030）。
- 大学レベルの発展：系譜図の辺に分類（3.3 節の①〜⑤）を持たせ、線の種類で描き分ける。読者が「構造を継いだ」のか「影響を受けた」のかを区別できるようになる。
- 仕組みの改善：build.py で、同じキーの定義が文面ごとに違うときに警告を出す。これで REF-001〜004 の再発を防げる。

## 5. 確かめた範囲と未検証事項
- 確かめた範囲：参考文献 425 件・固有 377 キー（arXiv の 139 件は API で、DOI の 21 件は Crossref で照合済み。URL 71 件の到達を確認し、すべてを手作業で照合した）。引用と主張の対応は 62 か所を抜き取った（全章、数値・歴史の主張を優先した）。系譜図は 63 ノード・61 辺。年表は 62 件。人物の注釈は 75 件。people.json は 75 件、photos.json は 37 件。index.html の一覧は 372 件。
- 未検証：
  - arXiv・DOI のない約 215 件（書籍・古典論文・法令・官公庁資料）の巻号・ページは、著者の知識とだけ照らした。食い違いは見つからなかったが、未検証である。Semantic Scholar API での一括照合は提出の時点で完了していなかった。
  - 403 を返した 22 件の URL（meti.go.jp、jftc.go.jp、iso.org、nytimes.com など）は、プロキシの拒否のためリンクが生きているか判定できなかった。
  - Wikimedia Commons のライセンス表記は、API のレート制限（429）のため照合できなかった。欄がそろっていることだけを確かめた。
  - REF-019（MYCIN の平均55.5%）、REF-004 の節番号、REF-013 の Science 版の巻号。
  - クイズ（content/quiz/*.json）にある人物・年号の問題は、この担当では点検していない。
