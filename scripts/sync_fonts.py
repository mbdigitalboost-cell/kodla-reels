#!/usr/bin/env python3
"""Marka profillerindeki fontları node_modules/@fontsource'tan public/fonts'a kopyalar
ve src/brand/fonts.manifest.json'u üretir. Yeni marka/font ekleyince çalıştır:
  npm i @fontsource/<paket> && python3 scripts/sync_fonts.py
"""
import json, pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parent.parent
out = ROOT / "public/fonts"; out.mkdir(parents=True, exist_ok=True)
seen, manifest = set(), []
for bj in sorted((ROOT / "public/brands").glob("*/brand.json")):
    b = json.loads(bj.read_text())
    for role in ("display", "body"):
        f = b["fonts"][role]
        for w in f["weights"]:
            for subset in ("latin", "latin-ext"):
                key = (f["pkg"], w, subset)
                if key in seen: continue
                src = ROOT / f"node_modules/@fontsource/{f['pkg']}/files/{f['pkg']}-{subset}-{w}-normal.woff2"
                if not src.exists():
                    print("YOK:", src); continue
                seen.add(key)
                shutil.copy(src, out / src.name)
                manifest.append({"family": f["family"], "weight": w, "subset": subset, "file": f"fonts/{src.name}"})
(ROOT / "src/brand/fonts.manifest.json").write_text(json.dumps(manifest, indent=1))
print(f"ok: {len(manifest)} font dosyası")
