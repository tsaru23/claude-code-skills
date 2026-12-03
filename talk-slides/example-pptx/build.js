// 発表原稿.md から、PowerPoint で直接編集できる pptx（slides.pptx）を作る例。
// 架空の提案資料「日報まとめツールのご提案」8枚。
//
// 使い方:  npm install  →  npm run build  （= node build.js）
//
// 自分の発表に直すとき（上から順に）:
//  1. 下の「色」を変える。BASE（基準色）を1か所変えれば、章の帯・強調・表の見出しが全部変わる。
//  2. CH（章の名前）を、発表の章立てに合わせる。数は4〜6個がきれい。
//  3. 「スライド」の S(...) の並びを、発表原稿.md の「スライドの中身（正）」の表に合わせて書き換える。
//     大見出しは2行（1行目は黒、2行目は基準色）。体言止めで、言いたいことの文にする。
//  4. ノート（話す内容）は 発表原稿.md の「## S<番号>」から自動で入る。原稿を直せばノートも変わる。
//  5. アイコンは ../example/assets/icons/ の Lucide（L_*.svg）を名前で指定する。
//
// フォント: Noto Sans JP（無い環境では PowerPoint が代わりの日本語フォントで表示する）。
//           確実に表示したいときは FONT を "Meiryo"（Windows）や "Yu Gothic" に変える。
const P = require("pptxgenjs"), fs = require("fs"), path = require("path"), sharp = require("sharp");

// ---------------- 色（ここだけ変えればよい） ----------------
const BASE   = "8A1C22"; // 基準色（現在の章・強調・表の見出し）
const TINT   = "F6ECEC"; // 基準色をうすくした色（カードの地・他の章）
const BORDER = "E8DCDC"; // 枠線
const TEXT   = "1F1A1A"; // 本文
const MUTED  = "6B5F5F"; // 注記・補足
const FAINT  = "A89E9E"; // 現在でない章の番号
const WHITE  = "FFFFFF";
const HL     = "FFE35A"; // 黄色の下地。強調の帯（band）の中だけで使う
const FONT   = "Noto Sans JP";

const ICONS = path.join(__dirname, "../example/assets/icons/"); // リポジトリ内のアイコン
const MD = path.join(__dirname, "発表原稿.md");

// 章（左の帯に出る）。現在の章は基準色で塗り、縦書きで章名を出す
const CH = ["お金の話", "困りごと", "進め方", "比較", "料金"];

// ---------------- 土台（座標は 1920x1080 で考え、u() でインチに直す） ----------------
const u = x => x / 144;
const p = new P();
p.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 インチ = 1920x1080 の 144分の1
p.title = "日報まとめツールのご提案（架空の例）";
p.author = "ミナト開発室（架空）";
p.theme = { headFontFace: FONT, bodyFontFace: FONT };
const SH = p.ShapeType;

// ノートは原稿から取り込む（原稿とスライドの食い違いを防ぐ）。「---」より前を「## S<n>」で分ける
const notes = {};
fs.readFileSync(MD, "utf8").replace(/\r/g, "").split("\n---\n")[0].split(/\n## (?=S\d)/).slice(1).forEach(x => {
  const [h, ...b] = x.split("\n");
  notes[+h.match(/S(\d+)/)[1]] = h + "\n" + b.join("\n").trim();
});

// 小見出し(label)と大見出し(title)の枠。スライド側は placeholder で文字だけ入れる
const ph = (x = 144) => [
  { placeholder: { options: { name: "label", type: "body", x: u(x), y: u(58), w: u(1600), h: u(48), fontSize: 15, bold: true, color: BASE, margin: 0, valign: "middle" }, text: "" } },
  { placeholder: { options: { name: "title", type: "title", x: u(x), y: u(112), w: u(1676), h: u(190), fontSize: 36, bold: true, color: TEXT, margin: 0, valign: "middle", align: "left" }, text: "" } },
];
const num = { x: u(1770), y: u(1010), w: u(90), h: u(40), fontSize: 13, color: MUTED, align: "right" };

// 左の章の帯。現在の章だけ長く、基準色で塗る
const bar = c => {
  const o = [], small = 160, big = 1080 - small * (CH.length - 1);
  let y = 0;
  CH.forEach((n, i) => {
    const on = i + 1 === c, h = on ? big : small;
    o.push({ rect: { x: 0, y: u(y), w: u(75), h: u(h - 3), fill: { color: on ? BASE : TINT } } });
    o.push({ text: { text: String(i + 1), options: { x: 0, y: u(y + (on ? 24 : 50)), w: u(75), h: u(56), fontSize: 17, bold: true, align: "center", valign: "middle", margin: 0, color: on ? WHITE : FAINT } } });
    if (on) o.push({ text: { text: n, options: { x: u(10), y: u(y + 86), w: u(55), h: u(300), fontSize: 13, bold: true, vert: "eaVert", align: "left", valign: "middle", margin: 0, color: WHITE } } });
    y += h;
  });
  return o;
};
CH.forEach((n, i) => p.defineSlideMaster({ title: "CH" + (i + 1), background: { color: WHITE }, objects: [...bar(i + 1), ...ph()], slideNumber: num }));
p.defineSlideMaster({ title: "COVER", background: { color: WHITE }, objects: [
  { rect: { x: 0, y: 0, w: u(34), h: 7.5, fill: { color: BASE } } },
  { placeholder: { options: { name: "label", type: "body", x: u(144), y: u(250), w: u(1500), h: u(56), fontSize: 18, bold: true, color: BASE, margin: 0, valign: "middle" }, text: "" } },
  { placeholder: { options: { name: "title", type: "title", x: u(144), y: u(320), w: u(1650), h: u(270), fontSize: 48, bold: true, color: TEXT, margin: 0, valign: "middle", align: "left" }, text: "" } },
] });
p.defineSlideMaster({ title: "PLAIN", background: { color: WHITE }, objects: ph(), slideNumber: num });

// ---------------- 部品 ----------------
let n = 0, s;
const nm = k => k + (++n); // 選択ウィンドウで見分けやすい名前
const T = (t, x, y, w, h, o = {}) => s.addText(t, { isTextBox: true, margin: 0, x: u(x), y: u(y), w: u(w), h: u(h), fontSize: 16, color: TEXT, valign: "middle", objectName: nm("text"), ...o });
const card = (x, y, w, h, hot) => s.addShape(SH.roundRect, { x: u(x), y: u(y), w: u(w), h: u(h), rectRadius: u(26), fill: { color: hot ? WHITE : TINT }, line: { color: hot ? BASE : BORDER, width: hot ? 2.5 : 1 }, objectName: nm("card") });
// 小さなラベル（丸い札）。dark=true で黒、false で基準色
const tag = (t, x, y, dark) => {
  const w = t.length * 30 + 44;
  s.addText(t, { shape: SH.roundRect, rectRadius: u(24), x: u(x), y: u(y), w: u(w), h: u(50), fill: { color: dark ? TEXT : BASE }, color: WHITE, bold: true, fontSize: 14, align: "center", valign: "middle", margin: 0, objectName: nm("tag") });
  return w;
};
// 下の強調の帯。runs の中の配列 ["語"] だけ黄色の下地にする（黄色はここだけで使う）
const band = (t, runs, y = 880, h = 110) => {
  card(144, y, 1676, h, true);
  const w = t.length * 34 + 40;
  s.addText(t, { shape: SH.roundRect, rectRadius: u(12), x: u(184), y: u(y + (h - 58) / 2), w: u(w), h: u(58), fill: { color: BASE }, color: WHITE, bold: true, fontSize: 16, align: "center", valign: "middle", margin: 0, objectName: nm("bandtag") });
  T(runs.map(r => typeof r === "string" ? { text: r, options: { bold: true } } : { text: r[0], options: { bold: true, highlight: HL } }), 184 + w + 30, y, 1676 - 40 - w - 60, h, { fontSize: 20 });
};
const arrow = (x, y) => T("→", x, y, 60, 60, { fontSize: 26, bold: true, color: BASE, align: "center" });
// Lucide の SVG を基準色に塗り直し、sharp で PNG にして貼る
const icon = async (name, x, y, sz) => {
  const svg = fs.readFileSync(ICONS + name + ".svg", "utf8")
    .replace(/currentColor/g, "#" + BASE)
    .replace(/width="24"/, 'width="256"').replace(/height="24"/, 'height="256"');
  const buf = await sharp(Buffer.from(svg), { density: 300 }).resize(256, 256, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  s.addImage({ data: "image/png;base64," + buf.toString("base64"), x: u(x), y: u(y), w: u(sz), h: u(sz), altText: name.replace("L_", ""), objectName: nm("icon") });
};
// スライドを1枚作る。大見出しは2行（l1 は黒、em は基準色）。ノートは原稿の「## S<n>」から
let cnt = 0;
const S = (master, section, label, l1, em) => {
  s = p.addSlide({ masterName: master, sectionTitle: section });
  s.addText(label, { placeholder: "label" });
  s.addText([{ text: l1, options: { breakLine: true } }, { text: em, options: { color: BASE } }], { placeholder: "title" });
  s.addNotes(notes[++cnt] || "");
};
const G = (i, c = 3) => { const gap = 36, w = (1676 - gap * (c - 1)) / c; return [144 + i * (w + gap), w]; }; // c 列の i 番目の x と幅
const b = (t, o = {}) => ({ text: t, options: { bold: true, ...o } });
const hd = (t, o = {}) => b(t, { color: WHITE, fill: { color: BASE }, align: "center", ...o }); // 表の見出しセル
// 表。最後の列（hot）を基準色の太字＋うす色の地にする
const table = (head, rows, o) => s.addTable(
  [head.map(h => hd(h)), ...rows.map(r => r.map((c, j) => ({ text: c, options: { bold: j === 0 || j === r.length - 1, color: j === r.length - 1 ? BASE : TEXT, fill: { color: j === r.length - 1 ? TINT : WHITE } } })))],
  { x: u(144), w: u(1676), valign: "middle", border: { type: "solid", pt: 1, color: BORDER }, ...o });

(async () => {
  // ---- S1 表紙
  p.addSection({ title: "表紙" });
  S("COVER", "表紙", "日報まとめツールのご提案", "毎日の日報集計を、", "手作業から解放する仕組み");
  T([{ text: "ミナト開発室（架空の小さな開発事務所）", options: { bold: true, fontSize: 20, breakLine: true } }, { text: "2026年12月　提案資料（例）" }], 144, 680, 1600, 130, { fontSize: 15, color: MUTED, valign: "top", paraSpaceAfter: 6 });

  // ---- S2 最初にお金の話
  p.addSection({ title: "1 お金の話" });
  S("CH1", "1 お金の話", "最初にお金の話", "費用は最初にお見せする、", "初期・月額・無料の3つの目安");
  for (const [i, a] of [
    ["L_code", "初期開発", "30〜120", "万円（例）", "会社の規模と\n作るものに応じて見積もり"],
    ["L_calendar-days", "月額保守", "2〜5", "万円／月（例）", "使われ方を見て直し、\n現場の質問に答える"],
    ["L_message-circle", "無料の範囲", "1", "回だけ", "最初の業務ヒアリング。\n試作から先は有料"],
  ].entries()) {
    const [x, w] = G(i);
    card(x, 350, w, 490, i === 2);
    await icon(a[0], x + w - 110, 374, 70);
    tag(a[1], x + 34, 384, i === 2);
    T([{ text: a[2], options: { fontSize: 34, bold: true, color: BASE } }, { text: " " + a[3], options: { fontSize: 17, bold: true } }], x + 34, 480, w - 60, 140);
    T(a[4], x + 34, 660, w - 60, 130, { fontSize: 17, bold: true });
  }
  band("お願い", ["任せたい作業の", ["ご検討"], "と、困っている会社の", ["ご紹介"]]);

  // ---- S3 困りごと
  p.addSection({ title: "2 困りごと" });
  S("CH2", "2 困りごと", "よくある困りごと", "日報の集計に追われる、", "現場の3つの困りごと");
  for (const [i, a] of [
    ["L_file-spreadsheet", "合わない", "サービスを入れたのに、\n結局Excelで\n集計している"],
    ["L_copy", "転記が多い", "同じ内容を何度も\n写していて、毎週\n時間がつぶれる"],
    ["L_eye", "見返せない", "書いた日報が\n読み返されず、\n役に立っていない"],
  ].entries()) {
    const [x, w] = G(i);
    card(x, 350, w, 490);
    tag(a[1], x + 34, 384);
    await icon(a[0], x + 34, 470, 92);
    T(a[2], x + 34, 590, w - 60, 210, { fontSize: 20, bold: true });
  }
  band("お客様", ["従業員", ["10〜99人"], "で、日報を", ["毎日書く"], "会社"]);

  // ---- S4 進め方
  p.addSection({ title: "3 進め方" });
  S("CH3", "3 進め方", "進め方", "見て、絞って、作って直す、", "4ステップの進め方");
  for (const [i, a] of [
    ["L_eye", "見る", "作業を横で見て、\n時間のかかる所を\n知る"],
    ["L_target", "絞る", "困りごとを\n1つに絞る"],
    ["L_code", "作る", "その会社に合う\n小さな仕組みを\n作る"],
    ["L_trending-up", "直す", "使われ方を見て、\n毎月直す"],
  ].entries()) {
    const w = 364, x = 144 + i * (w + 73.3);
    card(x, 370, w, 460, i === 3);
    tag(a[1], x + 28, 400, i < 3);
    await icon(a[0], x + 28, 486, 80);
    T(a[2], x + 28, 590, w - 44, 210, { fontSize: 18, bold: true, valign: "top" });
    if (i < 3) arrow(x + w + 6, 570);
  }
  band("目安", [["最短2週間（例）"], "で、動く試作をお見せする"]);

  // ---- S5 デモ（区切り。章の帯は付けない）
  p.addSection({ title: "デモ" });
  S("PLAIN", "デモ", "デモ　日報まとめ（2分）", "実際の画面で見る、", "日報まとめのデモ");
  // 画面を映す枠（ここに実際のスクリーンショットを置き換える）
  s.addShape(SH.roundRect, { x: u(740), y: u(330), w: u(1080), h: u(600), rectRadius: u(26), fill: { color: TINT }, line: { color: BORDER, width: 1 }, objectName: "demoFrame" });
  await icon("L_monitor", 1230, 560, 100);
  T("ここに実際の画面を置く", 740, 680, 1080, 60, { fontSize: 22, bold: true, color: MUTED, align: "center" });
  ["日報を書く", "まとめが自動で出る", "週ごとの一覧が出る"].forEach((t, i) => {
    card(144, 330 + i * 200, 500, 150, i === 2);
    T([{ text: `${i + 1}　`, options: { color: BASE } }, { text: t }], 180, 330 + i * 200, 450, 150, { fontSize: 20, bold: true });
  });

  // ---- S6 比較
  p.addSection({ title: "4 比較" });
  S("CH4", "4 比較", "ほかの選択肢との比較", "小さな会社の困りごとを、", "引き受ける開発室");
  table(["", "既製のサービス", "開発会社", "ミナト開発室"], [
    ["合わせ方", "業務を道具に合わせる", "要件をまとめて渡す", "作業を見て、こちらが合わせる"],
    ["費用", "月額の利用料", "数百万円になることも", "初期30〜120万円（例）＋保守"],
    ["使い始めるまで", "すぐ", "数か月かかることも", "数週間が目安"],
    ["入れたあと", "自社で使いこなす", "改修は別料金が多い", "保守で毎月直す"],
    ["向かないもの", "独自の帳票・流れ", "小さな困りごと", "大規模な基幹、24時間対応"],
  ], { y: u(340), colW: [u(290), u(400), u(426), u(560)], rowH: u(94), fontSize: 16, margin: [0, .12, 0, .12], objectName: "comparison" });
  T("既製のサービスと開発会社の欄は、一般的な傾向です（例）。", 144, 935, 1500, 44, { fontSize: 13, color: MUTED });

  // ---- S7 料金の目安
  p.addSection({ title: "5 料金" });
  S("CH5", "5 料金", "料金の目安", "会社の規模に合わせた、", "初期費用と月額の目安");
  table(["従業員数", "初期開発", "月額保守", "1年目の合計"], [
    ["10〜19人", "30〜50万円", "2〜3万円", "54〜86万円"],
    ["20〜49人", "50〜80万円", "3〜4万円", "86〜128万円"],
    ["50〜99人", "80〜120万円", "4〜5万円", "128〜180万円"],
  ], { y: u(345), colW: [u(390), u(440), u(390), u(456)], rowH: u(112), fontSize: 22, align: "center", objectName: "price" });
  band("流れ", ["ヒアリングのあとに", ["見積もり"], "、合意してから試作"], 835, 104);
  T("1年目の合計＝初期開発＋月額保守×12か月。金額はすべて架空の例です。", 144, 955, 1500, 44, { fontSize: 13, color: MUTED });

  // ---- S8 お願い（締め）
  p.addSection({ title: "お願い" });
  S("PLAIN", "お願い", "お願い", "最初のお願いは、", "30分の業務ヒアリング");
  for (const [i, a] of [
    ["L_briefcase", "発注", "減らしたい作業を1つ、\n有料で任せてください"],
    ["L_users-round", "紹介", "同じ困りごとのある\n会社を、1社\nご紹介ください"],
    ["L_calendar-days", "次の日程", "30分、作業を\n見せていただく日を\n決めましょう"],
  ].entries()) {
    const [x, w] = G(i);
    card(x, 350, w, 490, i === 0);
    tag(a[1], x + 34, 384);
    await icon(a[0], x + 34, 470, 92);
    T(a[2], x + 34, 590, w - 60, 210, { fontSize: 20, bold: true });
  }
  T("ご連絡は、この資料をお送りした宛先へお願いします（例）", 144, 900, 1600, 46, { fontSize: 14, color: MUTED });

  await p.writeFile({ fileName: path.join(__dirname, "slides.pptx") });
  console.log("ok: slides.pptx");
})();
