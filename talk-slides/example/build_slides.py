"""slides.html を生成する。  python build_slides.py"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ICONS = ROOT / "assets" / "icons"
BURG = "#8A1C22"

BRAND = {
    "typescript": ("3178C6", "TypeScript"), "javascript": ("F7DF1E", "JavaScript"),
    "googleappsscript": ("4285F4", "Google Apps Script"), "python": ("3776AB", "Python"),
    "nextdotjs": ("000000", "Next.js"), "react": ("61DAFB", "React"), "hono": ("E36002", "Hono"),
    "threedotjs": ("000000", "three.js"), "cloudflare": ("F38020", "Cloudflare"),
    "cloudflareworkers": ("F38020", "Workers"), "git": ("F05032", "Git"), "github": ("181717", "GitHub"),
    "googlegemini": ("8E75B2", "Gemini"), "line": ("06C755", "LINE"), "stripe": ("635BFF", "Stripe"),
    "claude": ("D97757", "Claude"), "vitest": ("6E9F18", "Vitest"), "googlesheets": ("34A853", "Sheets"),
    "gmail": ("EA4335", "Gmail"),
}


def B(slug, size=64):
    hexc = BRAND[slug][0]
    svg = (ICONS / f"{slug}.svg").read_text(encoding="utf-8")
    svg = re.sub(r"<title>.*?</title>", "", svg)
    svg = svg.replace('role="img"', "").replace("<svg ", f'<svg width="{size}" height="{size}" fill="#{hexc}" ', 1)
    return f'<span class="ic" style="width:{size}px;height:{size}px">{svg}</span>'


def L(name, size=56, color=BURG, sw=2):
    svg = (ICONS / f"L_{name}.svg").read_text(encoding="utf-8")
    svg = re.sub(r"<!--.*?-->", "", svg, flags=re.S)
    svg = re.sub(r'\s+class="[^"]*"', "", svg, count=1)
    svg = re.sub(r'width="24"', f'width="{size}"', svg, count=1)
    svg = re.sub(r'height="24"', f'height="{size}"', svg, count=1)
    svg = svg.replace('stroke="currentColor"', f'stroke="{color}"').replace('stroke-width="2"', f'stroke-width="{sw}"')
    return f'<span class="ic" style="width:{size}px;height:{size}px">{svg}</span>'


SECTIONS = ["作ったもの", "改善の流れ", "これから"]
# 通し番号(1始まり)→(セクション番号, セクション内ページ)。S1表紙=1, S2目次=2, 締めは目次バーなし
SLIDE_SECTION = {3: (1, 1), 4: (2, 1), 5: (3, 1)}


def lab(sec, pg, sub=""):
    # 章の番号と名前は左端の目次バーに、章内ページ番号は出さない（1ページだけの章もあるため）。小見出しだけを出す
    return f'<span class="lsub">{sub}</span>' if sub else ""


def mk_bar(cur):
    segs = ""
    for k, name in enumerate(SECTIONS, 1):
        if k == cur:
            segs += f'<div class="bseg on"><b>{k}</b><span>{name}</span></div>'
        else:
            segs += f'<div class="bseg"><b>{k}</b></div>'
    return f'<div class="tocbar">{segs}</div>'


def head(label, l1, l2):
    return f'<div class="label">{label}</div><h2 class="msg">{l1}<br>{l2}</h2>'



def mark_bottom(body):
    # 中身の最後のブロック（注記 .note を除く）に cbottom を付け、上下の余白をそろえる
    body = body.strip()
    tops = list(re.finditer(r'^<div class="([^"]+)"', body, re.M))  # 行頭（字下げなし）＝最上位のブロックだけ
    for m in reversed(tops):
        if m.group(1).split()[0] not in ("no", "tocbar", "label"):
            st = m.start()
            return body[:st] + body[st:].replace(f'class="{m.group(1)}"', f'class="{m.group(1)} cbottom"', 1)
    return body


slides = []


def S(body, cls="", n=None):
    slides.append((cls, body))


# ---------------- 共通の小さな部品（すべて1行で返す。mark_bottom が行頭の <div を拾うため）
def head1(label, l1):
    return f'<div class="label">{label}</div><h2 class="msg one">{l1}</h2>'


def tag(t, dark=False):
    return f'<span class="tag{" dark" if dark else ""}">{t}</span>'


# ---------------- S1 表紙
S("""
<div class="cover-bar"></div>
<div class="cv-left">
  <div class="c-small">5分発表</div>
  <h1>作業ログくん</h1>
  <div class="c-rule"></div>
  <div class="c-aff">個人開発の作業記録アプリを、使う人の声で育てた話</div>
</div>
""", "cover")


# ---------------- S2 目次
def toc_row(num, icon, title):
    return (f'<div class="toc-row"><div class="badge on">{num}</div><div class="toc-ic">{icon}</div>'
            f'<div class="toc-body"><div class="toc-t">{title}</div></div></div>')


S(f"""
<div class="label">目次</div><h2 class="msg one">今日お話しすること</h2>
<div class="toc toc4">
{toc_row(1, L('rocket', 60), '作ったもの')}
{toc_row(2, L('trending-up', 60), '改善の流れ')}
{toc_row(3, L('target', 60), 'これから')}
</div>
""", "toc-slide")


# ---------------- S3 声と数字の2カード＋学び帯
def marker(t):
    return f'<span class="mk">{t}</span>'


bars = [("記録の画面", 28), ("集計の画面", 19), ("設定の画面", 7)]
bar_html = "".join(
    f'<div class="br {"hl" if n == "設定の画面" else ""}"><div class="bn">{n}</div>'
    f'<div class="bt2"><div class="bf" style="width:{v / 28 * 100:.1f}%"></div></div><div class="bv">{v}<small>回</small></div></div>'
    for n, v in bars)
S(f"""
{head(lab(1, 1, '作ったもの ── 使う人の反応'), '使う人の反応から、', '<em>次の改善</em>を決める。')}
<div class="s7w">
  <div class="pcols">
    <div class="pcard">
      <div class="pc-h">{tag('声')}<span>使ってくれた人にヒアリング</span></div>
      <div class="pc-p"><div class="quote"><span class="q1">「作業の開始と終了を</span><span class="q2">“押し忘れる”」</span></div></div>
      <div class="pc-arr">↓</div>
      <div class="pc-f">{L('clock', 56)}<div class="fixt"><b>1日の終わりに通知する</b><br>押し忘れを後から直せるようにした</div></div>
    </div>
    <div class="pcard">
      <div class="pc-h">{tag('数字')}<span>アクセスの記録を集計して</span></div>
      <div class="pc-p"><div class="chart"><div class="ctitle">画面ごとに開かれた回数（ダミー）</div>{bar_html}</div></div>
      <div class="pc-arr">↓</div>
      <div class="pc-f">{L('chart-bar', 56)}<div class="fixt">使ってほしいのに、他より少ない。<br><b>設定画面の入口を目立たせた</b></div></div>
    </div>
  </div>
  <div class="learn"><span class="lt">学び</span><span class="ls">作って終わりにせず、{marker('声と数字で改善し続ける')}</span></div>
</div>
<div class="note">数字はすべてダミーです（サンプル用）</div>
""")


# ---------------- S4 結果→原因→改善→成果の流れ
def flow(tg, text, hl=False):
    return f'<div class="fl{" hl" if hl else ""}">{tag(tg, not hl)}<div class="fltx">{text}</div></div>'


S(f"""
{head(lab(2, 1, '改善の流れ'), '登録は増えたのに、', '<em>続けた人</em>は少なかった。')}
<div class="s9w">
  <div class="flows">
    {flow('結果', '公開1か月で<br>登録は増えたが<br>1週間後に使う人は2割', False)}
    <div class="fla">→</div>
    {flow('原因', '最初の入力が<br>多すぎて<br>途中でやめていた')}
    <div class="fla">→</div>
    {flow('改善', '入力は<br>作業名だけに絞り、<br>残りは後から追加')}
    <div class="fla">→</div>
    {flow('成果', '1週間後に使う人が<br>2割から5割に', True)}
  </div>
  <div class="learn"><span class="lt">学び</span><span class="ls">使い続けてもらえるかは、{marker('最初の一歩の軽さ')}で決まる</span></div>
</div>
""")


# ---------------- S5 3枚のカード＋理由帯
def ccard(icon, t, sub="", to="", hl=False):
    s = f'<div class="csub">{sub}</div>' if sub else ""
    return f'<div class="chcard{" hl" if hl else ""}"><div class="cto">{to}</div>{L(icon, 80)}<div class="cht">{t}</div>{s}</div>'


S(f"""
{head(lab(3, 1, 'これから'), 'これからは、', '<em>続けやすさ</em>を磨く。')}
<div class="s12w">
  <div class="cards9">
    {ccard('clock', '毎日の通知を<br>使う人ごとに<br>選べるようにする', '', '通知へ')}
    {ccard('chart-bar', '週ごとの集計を<br>グラフで見せて<br>振り返りやすくする', '', '集計へ')}
    {ccard('users', '友だち同士で<br>記録を見せ合える<br>共有機能をつける', '', '共有へ')}
  </div>
  <div class="why"><span class="wl">一番の理由</span>アプリの価値は、<b>毎日続けて使ってもらえるか</b>で決まるから</div>
</div>
""")

# ---------------- S6 締め
S("""
<div class="end">
 <h1>ありがとうございました</h1>
 <div class="sum">小さな記録アプリを、<em>声と数字で改善しながら</em>、<br>毎日使ってもらえる形に育てていきます。</div>
</div>
""", "endslide")

CSS = (ROOT / "slides.css").read_text(encoding="utf-8") + (ROOT / "slides_v6.css").read_text(encoding="utf-8") + (ROOT / "slides_v7.css").read_text(encoding="utf-8")
out = ['<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>作業ログくん 5分発表（サンプル）</title>',
       f"<style>{CSS}</style></head><body>"]
for i, (cls, body) in enumerate(slides, 1):
    bar = ""
    if i in SLIDE_SECTION:
        bar = mk_bar(SLIDE_SECTION[i][0])
        cls += " hasbar"
    out.append(f'<section class="s {cls}">{bar}{mark_bottom(body)}<div class="no">{i}</div></section>')
out.append("</body></html>")
(ROOT / "slides.html").write_text("\n".join(out), encoding="utf-8")
print("slides:", len(slides))
