#!/usr/bin/env bash
# claude.ai にアップロードするための zip をスキルごとに作る。
# 使い方: bash scripts/package-skills.sh [スキル名 ...]（省略すると全部）
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist
if [ $# -gt 0 ]; then skills=("$@"); else
  skills=(); for d in */SKILL.md; do skills+=("${d%/SKILL.md}"); done
fi
for s in "${skills[@]}"; do
  [ -f "$s/SKILL.md" ] || { echo "skip: $s (SKILL.md がない)"; continue; }
  rm -f "dist/$s.zip"
  python - "$s" <<'PY'
import os, sys, zipfile
s = sys.argv[1]
skip_dirs = {"node_modules", "preview", "__pycache__", ".git"}
skip_files = {"slides.pptx", "slides.pdf", "slides.html"}
with zipfile.ZipFile(f"dist/{s}.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for root, dirs, files in os.walk(s):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for f in files:
            if f in skip_files:
                continue
            p = os.path.join(root, f)
            z.write(p, p.replace(os.sep, "/"))
print(f"dist/{s}.zip")
PY
done
