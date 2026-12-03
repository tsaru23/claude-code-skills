# example-pptx: 編集できる pptx の作例

架空の提案資料（ミナト開発室「日報まとめツール」8枚）。文字・図形・表がすべて PowerPoint で直せる pptx を、pptxgenjs で作る。

```
npm install
npm run build      # slides.pptx ができる（ノートは 発表原稿.md から入る）
```

- 自分の発表に直す手順は `build.js` の冒頭コメントを見る（色は冒頭の BASE など数か所だけ）。
- アイコンは `../example/assets/icons/`（Lucide）を使う。
- 見た目の確認（Windows + PowerPoint）: `powershell -ExecutionPolicy Bypass -File render.ps1`
  → `preview/slide-NN.png` と `slides.pdf` ができる。
- PowerPoint が無い場合は LibreOffice でも PDF にできる: `soffice --headless --convert-to pdf slides.pptx`
- 登場する会社名・金額はすべて架空の例。
