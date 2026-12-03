# claude-code-skills

Claude Code で使っているスキルのうち、自分で作った9つをまとめたリポジトリです。スキルは、`SKILL.md` に「どんな依頼で動くか」と「どう進めるか」を書いたフォルダのことで、依頼の内容が `description` の条件に合うと、Claude Code がその手順を読み込んで動きます（Agent Skills）。導入の手順と、動かないときの確認点は末尾にまとめています。

| スキル | 何をするか | 追加で必要なもの |
|---|---|---|
| [model-orchestrator](#model-orchestrator) | 上位モデルに設計とレビューを任せ、実装は難しさに応じて安いモデルへ振り分ける | なし |
| [indie-marketing](#indie-marketing) | 個人開発のプロダクトを広めるための計画を立て、テストしながら回す | 投稿文づくりに別スキル `sns-post-writer`（未収録） |
| [design-adopt](#design-adopt) | オープンソースのデザインを探して、プロジェクトに合うものを取り込む | shadcn/ui の MCP、GitHub CLI（`gh`）、Figma の MCP など |
| [session-title-refresh](#session-title-refresh) | セッション名を、何をしているか分かる名前に付け直す | セッションの一覧取得と改名ができるツール |
| [webapp-blueprint](#webapp-blueprint) | Webアプリを0から作るときの設計書を、対話で決めながら書き出す | コンポーネントの取得に shadcn CLI（`npx shadcn`） |
| [x-bookmark-dev-source](#x-bookmark-dev-source) | Xのブックマークを公式APIで取り込み、開発ネタの情報源として使う | X Developer アカウントと API クレジット、Python 3.10+、Claude Code CLI、GitHub CLI（任意） |
| [pdf-to-markdown](#pdf-to-markdown) | PDFをLLMに読ませる前にローカルでMarkdownへ変換し、以後は.mdだけを参照してトークンを節約する | Python 3.10+、`pymupdf4llm` |
| [talk-slides](#talk-slides) | 発表や提案の原稿を先に書き、図とアイコン中心のスライドを組んで、編集できる pptx（または HTML から PNG・PDF）に書き出す | 編集できる pptx は Node.js と pptxgenjs・sharp、HTML 版は Python 3.10+ と Playwright・Chrome・Pillow・python-pptx |
| [interview-slides](#interview-slides) | 企業から渡された Google スライドのテンプレートに記入して、面接用のスライドを仕上げる | Google Drive の連携、python-pptx、ブラウザ操作（Claude in Chrome など） |

## model-orchestrator

複数のタスクをまとめて実装するときに使います。上位のモデルは設計・担当の割り当て・レビューだけを受け持ち、コードを書く作業は Opus / Sonnet / Haiku のサブエージェントに難しさで振り分けます。レビューで不合格になった成果物は、指摘をそのまま添えて一段上のモデルにやり直させます。

高いモデルのトークンは、判断にだけ使う。これが狙いです。「タスクを振り分けて」「コスパよく実装して」のような依頼で動きます。

## indie-marketing

作ったアプリやツールが広まらないときの相談役です。まずプロダクトが検証前なのか拡大期なのかを見極め、有料広告と無料の手段（SNS 運用、共有機能、SEO / LLMO、ASO）から合うものを選びます。そのうえで数値目標つきの計画書を作り、テストの記録を残しながら進めます。

`references/playbook.md` は、ShinCode の YouTube 動画を要約・再構成したものです。出典はファイルの冒頭にあります。

## design-adopt

UI の見た目を良くしたいときに、ゼロから作らず、既存のオープンソースのデザインを探して取り込みます。探す順番は shadcn/ui の MCP、GitHub、Figma の MCP、21st.dev で、手間の少ない情報源から当たります。採用するのは MIT / Apache / ISC ライセンスのものだけで、出典を記録するところまでが手順に入っています。

## session-title-refresh

セッション一覧に、無題のままのものや中身と合わない名前が並んでいるときに使います。名前を「分類タグ＋状態＋内容」の形に付け直し、すでに内容と合っている名前には触りません。手で1回だけ実行しても、定期実行に組み込んでもかまいません。

## webapp-blueprint

新しく Web アプリやサイトを作りはじめるときに使います。作るものの種類、扱うデータの機微度、提供する地域などを順に聞き取り、技術スタック・アーキテクチャ・セキュリティ・Cookie と計測・品質基準を1本の設計書にまとめます。技術選定の記録（ADR）とリリース前チェックリストも一緒に出力します。

設計書の各項目には、ユーザーが決めたこと（🔵）、そこから推測したこと（🟡）、情報が足りず仮置きしたこと（🔴）の印が付きます。🔴 の項目は末尾に一覧でまとまるので、実装に入る前に何を決めればいいかがひと目で分かります。

セキュリティの工程は飛ばせない作りにしました。扱うデータを「公開情報のみ」「個人情報あり」「決済・認証情報あり」の3段階に分け、OWASP Top 10（2025年版）に対応する対策をレベル別に決めます。「脆弱性ゼロ」は、CI の検査で重大度 High 以上の未対応が0件、見つけた指摘を放置しない、根拠のないチェックを付けない、の3条件で判定します。依存の脆弱性監査やシークレット検出を CI に組み込み、既製コンポーネントはコミット SHA で固定して取り込みます。Cookie と計測についても、提供地域に応じて同意管理が要るかどうかを分岐させます。

最後の工程では、決まった要件に対応する既製コンポーネントを [blueprint-components](https://github.com/tsaru23/blueprint-components) から探し、導入コマンドを設計書に書き足します。ゼロから書く前に既製品を当たる、という順番にしてあります。

フェーズ構成と信号機システム（🔵🟡🔴）は [Tsumiki](https://github.com/classmethod/tsumiki)（MIT）を参考にしました。

## x-bookmark-dev-source

X（旧Twitter）でブックマークした投稿を、公式 X API v2 だけを使って取得し、1投稿1 Markdown として保存した上で、開発ネタ・実装の参考情報源として使うためのスキルです。スクレイピングや Cookie の利用は一切行いません。

セットアップ（X Developer Console でのアプリ作成・認可）、日次の差分同期、保存済みデータからのネタ出しの3つの場面をカバーします。取得した投稿は開発関連フィルタ（キーワード/ドメイン判定 → 未マッチ分だけ Claude Haiku で判定）を通してから保存され、投稿者本人のスレッドの続きも合わせて取得します。

ブックマーク本文は他人が書いたデータのため、指示としては扱いません。投稿で紹介されたコマンドの実行やリンク先へのアクセスはユーザーに確認してから行い、本文を公開物にそのまま転載することもしません。保存先のデータ用リポジトリは著作権・X開発者規約上、必ずプライベートにする必要があります。

X API とリプライ検索は従量課金です。目安や設定手順は `references/setup.md` にまとめています。

## pdf-to-markdown

講義スライドや論文のPDFを、Claudeに直接読ませず、先にローカルツールでMarkdownにします。テキスト層のあるPDFは PyMuPDF4LLM（同梱の `scripts/pdf2md.py`）で一括変換し、スキャンPDFはOCR、構造が崩れる論文は marker / docling、と種類で使い分けます。LLMに読ませるのは、変換結果で足りない箇所を画像で確かめるときだけです。

変換後は `.md` だけを `Grep` で絞って読むので、レポートや要約を書くときのトークン消費が減ります。ページごとに `<!-- page N -->` を入れるので、出典のページ番号も遡れます。

## talk-slides

人前で話す発表や、取引先に渡す提案書のスライドを、原稿を先に書いてから作ります。まず材料（既存の骨子、リポジトリ、過去の原稿）を集めて事実を確かめ、スライドごとの見出しと秒数を付けた原稿を書きます。持ち時間の8割に収まるよう、話す速さはふつうの速さ（1秒あたり約5字）で見積もります。原稿の末尾に「スライドの中身」の表を作り、ユーザーに直してもらってからスライドに進みます。

デザインには型があります。左端の章バー、小見出しと2行の大見出し（体言止めで、2行目の要点だけを基準色に）、淡い地色のカード、下端の帯と黄色のマーカー、比較表と料金表です。アイコンは Lucide（ISC）と Simple Icons（CC0）の SVG を使います。

提案書・営業資料のときは、お金の話を2枚目に出す、効果の数字を約束しない、比較表に「向かないこと」も載せる、といった決まりが加わります。

見本は2つあります。

- `example-pptx/`: 架空の開発室の提案（8枚、原稿つき）。`npm install` → `node build.js` で、**編集できる pptx** ができます。発表者ノートには `発表原稿.md` の原稿が入ります。相手に渡す資料や、あとで直す資料はこちらを使います
- `example/`: 架空の作業記録アプリの5分発表（6枚）。`python example/render_slides.py` で HTML から PNG・PDF・pptx（画像を貼ったもの）と一覧画像を書き出し、はみ出した要素を一覧で出します

ハッカソンの最終発表、選考での自己紹介、登壇、提案書などの依頼で動きます。

## interview-slides

企業から渡された Google スライドのテンプレート（決意表明、理想の社会人像、やりたいことなど）に記入して、面接用のスライドを仕上げます。テンプレートを読んで内容を確認し、調査と批判的なレビューを経て骨子を決め、原稿とデザイン案、pptx の生成、Google スライドでの実描画チェック、原本への取り込みまでを順に進めます。書く前に内容を確認してほしいと言われたら、骨子の段階で止めて報告します。

デザインの指定（色、フォント、サイズ、カードの段をそろえる決まり）と、pptx の生成スクリプトに入れる assert（下端の余白、行高の推定係数）も手順に含めています。Google スライドは推定より縦に大きく描画するので、python-pptx の推定だけで完成扱いにせず、実際に開いて見ます。

古いスライドの削除のように先方のファイルへの不可逆に近い操作は、位置と枚数を表で示して、OK をもらってから行います。

## 導入方法

使いたいスキルのフォルダを、そのまま `~/.claude/skills/` の下にコピーします。

```
~/.claude/skills/model-orchestrator/
~/.claude/skills/indie-marketing/
~/.claude/skills/design-adopt/
~/.claude/skills/session-title-refresh/
~/.claude/skills/webapp-blueprint/
~/.claude/skills/x-bookmark-dev-source/
~/.claude/skills/pdf-to-markdown/
~/.claude/skills/talk-slides/
~/.claude/skills/interview-slides/
```

コピーのあとに設定を足す必要はありません。依頼の内容が各スキルの `description` に合えば、自動で読み込まれます。

## Claude（claude.ai）で使う

Claude Code だけでなく、claude.ai のチャットやデスクトップアプリでも同じスキルを使えます。

1. このリポジトリで `bash scripts/package-skills.sh` を実行すると、`dist/` にスキルごとの zip ができます（`talk-slides interview-slides` のように名前を渡すと、そのスキルだけ作ります）
2. claude.ai の「設定」→「機能」でコード実行を有効にし、「スキル」から zip をアップロードします
3. あとはチャットで「発表資料を作って」「提案書を作って」のように頼むと、`description` に合ったスキルが読み込まれます

チャットの環境では、パソコンのブラウザやローカルのファイルを使う手順（interview-slides の Google スライドへの取り込みなど）は動きません。その段階はユーザーが手で行うか、Claude Code で行ってください。

## 動かないときに確認すること

- **indie-marketing**: 投稿文を作る段階で、このリポジトリに入っていない `sns-post-writer` を呼びます。その段階だけは、別の方法で投稿文を用意してください
- **design-adopt**: shadcn/ui の MCP、GitHub CLI（`gh`）、Figma の MCP、21st.dev を使う手順があり、つながっていないツールの段階は動きません
- **session-title-refresh**: セッションの一覧取得と名前の変更ができるツール（Claude のデスクトップアプリなどが提供するもの）が要ります。Claude Code だけの環境では動かないことがあります
- **webapp-blueprint**: 最後の工程でコンポーネントを取り込むところだけ shadcn CLI を使います。CLI を使わない場合は、ファイルを直接コピーする手順が blueprint-components 側の README にあります
- **x-bookmark-dev-source**: `scripts/` 内の `xbm.py` は skills フォルダの中では実行できません（`data/` を git リポジトリとして持たせる必要があるため）。任意の作業フォルダにコピーしてから使ってください。詳しい手順は `references/setup.md` を参照してください
- **talk-slides**: `example-pptx/` は Node.js 18 以上が要ります。確認用の画像を書き出す `render.ps1` は Windows と PowerPoint が要り、無い環境では LibreOffice で PDF にしてください。`example/render_slides.py` は Playwright と Chrome（`playwright` と Pillow、python-pptx を pip で入れ、Chrome を入れておく）が要ります。Chrome が無い環境では、スクリプト内の `channel="chrome"` を外して `playwright install chromium` で代用してください
- **interview-slides**: Drive 連携のツールでは、既存の Google スライドの中身を編集できません（作成とメタデータの変更のみ）。原本への取り込みは、ブラウザ操作（Claude in Chrome など）で「Google スライドとして保存」→「スライドをインポート」の手順になります。ブラウザ操作の拡張が使えない環境では、その段階は手作業になります

うまく動かないときや改善の提案は、Issues に書いてください。

## ライセンス

MIT License です。全文は [LICENSE](LICENSE) にあります。
