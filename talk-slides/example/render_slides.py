"""slides.html -> PDF / PNG / contact / pptx"""
import io
import subprocess
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
(ROOT / "preview").mkdir(exist_ok=True)
subprocess.run(["python", str(ROOT / "build_slides.py")], check=True)
pngs = []
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True)
    pg = br.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto((ROOT / "slides.html").as_uri())
    pg.wait_for_timeout(800)
    pg.evaluate("document.fonts.ready")
    n = pg.evaluate("document.querySelectorAll('section.s').length")
    # overflow check
    bad = pg.evaluate("""()=>{const r=[];document.querySelectorAll('section.s').forEach((s,i)=>{
      const sb=s.getBoundingClientRect();
      s.querySelectorAll('*').forEach(e=>{const b=e.getBoundingClientRect();
        if(b.width&&(b.bottom>sb.bottom-40||b.right>sb.right+1)&&!e.classList.contains('no')&&!e.classList.contains('note')) r.push([i+1,e.className||e.tagName,Math.round(b.bottom-sb.top),Math.round(b.right-sb.left)])});
      s.querySelectorAll('.s *').forEach(()=>{});
    });return r.slice(0,40)}""")
    print("slides", n, "overflow candidates", bad)
    for i in range(n):
        el = pg.query_selector_all("section.s")[i]
        pg.screenshot(path=str(ROOT / "preview" / f"slide-{i+1:02d}.png"), full_page=True, clip={"x":0,"y":i*1080,"width":1920,"height":1080})
        pngs.append(ROOT / "preview" / f"slide-{i+1:02d}.png")
    pg.pdf(path=str(ROOT / "slides.pdf"), width="1920px", height="1080px", print_background=True, prefer_css_page_size=True)
    br.close()

tw, th, cols = 640, 360, 3
rows = (len(pngs) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * th), "white")
for i, f in enumerate(pngs):
    sheet.paste(Image.open(f).convert("RGB").resize((tw, th), Image.LANCZOS), ((i % cols) * tw, (i // cols) * th))
sheet.save(ROOT / "preview" / "contact.jpg", quality=88)

from pptx import Presentation
from pptx.util import Emu
prs = Presentation()
prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
for f in pngs:
    s = prs.slides.add_slide(prs.slide_layouts[6])
    s.shapes.add_picture(str(f), 0, 0, prs.slide_width, prs.slide_height)
prs.save(str(ROOT / "slides.pptx"))
print("done")
