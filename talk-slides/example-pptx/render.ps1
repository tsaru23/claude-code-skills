# slides.pptx を PowerPoint（COM）で開き、各スライドを preview/slide-NN.png、全体を slides.pdf に書き出す。
# Windows + PowerPoint が必要。使い方: powershell -ExecutionPolicy Bypass -File render.ps1
$ErrorActionPreference = "Stop"
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $dir
node build.js
$out = Join-Path $dir "preview"
New-Item -ItemType Directory -Force $out | Out-Null
$pp = New-Object -ComObject PowerPoint.Application
try {
  $d = $pp.Presentations.Open((Join-Path $dir "slides.pptx"), -1, 0, 0)  # 読み取り専用・ウィンドウなし
  foreach ($i in 1..$d.Slides.Count) {
    $d.Slides.Item($i).Export((Join-Path $out ("slide-{0:D2}.png" -f $i)), "PNG", 1280, 720)
  }
  $d.SaveAs((Join-Path $dir "slides.pdf"), 32)  # 32 = PDF
  $d.Close()
} finally {
  $pp.Quit()
}
Write-Host "done: preview/slide-NN.png, slides.pdf"
