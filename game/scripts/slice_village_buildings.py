"""Hậu kỳ sheet nhà làng/phố 2x2 từ Google Flow (Nano Banana 2.1, #FF00FF, 0 tín dụng).
Xuất 4 ảnh PNG chuẩn nb3-pixel-craft-main (alpha=[0,255], mag=0, half=0) vào game/public/assets/maps/villages/.
"""
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT_DIR = os.path.join(REPO_ROOT, "game", "public", "assets", "maps", "villages")
sys.path.insert(0, os.path.join(REPO_ROOT, "game", "scripts"))
from build_animated_assets import key_flow_magenta, despill_rim, binarize_clean, audit_png

SPECS = [
    ("vil_sm_teahouse", 240, 210),
    ("vil_ts_log_cabin", 240, 210),
    ("vil_tk_reading_pav", 240, 220),
    ("vil_tl_stilt_house", 210, 230),
]

def main():
    if len(sys.argv) < 2:
        print("Usage: python game/scripts/slice_village_buildings.py <raw.png>")
        sys.exit(1)
    path = sys.argv[1]
    rgb = np.asarray(Image.open(path).convert("RGB"))
    rgba = key_flow_magenta(rgb)
    H, W = rgba.shape[:2]
    cells = [
        (0, 0, W // 2, H // 2),
        (W // 2, 0, W, H // 2),
        (0, H // 2, W // 2, H),
        (W // 2, H // 2, W, H),
    ]
    os.makedirs(OUT_DIR, exist_ok=True)
    bad = 0
    for (x0, y0, x1, y1), (name, max_w, max_h) in zip(cells, SPECS):
        sub = rgba[y0:y1, x0:x1].copy()
        fg = sub[..., 3] > 0
        lb, n = ndi.label(fg, np.ones((3, 3)))
        for i in range(1, n + 1):
            if int((lb == i).sum()) < 40:
                sub[lb == i] = 0
        fg = sub[..., 3] > 0
        ys, xs = np.where(fg)
        crop = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        sc = min(max_w / float(crop.shape[1]), max_h / float(crop.shape[0]))
        nw, nh = max(1, int(round(crop.shape[1] * sc))), max(1, int(round(crop.shape[0] * sc)))
        im = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.NEAREST)
        arr = binarize_clean(despill_rim(np.asarray(im)))
        out_path = os.path.join(OUT_DIR, f"{name}.png")
        Image.fromarray(arr, "RGBA").save(out_path)
        ok, alpha_rng, mag, half = audit_png(out_path)
        print(f"SAVED {name}: {nw}x{nh} -> ok={ok} alpha={alpha_rng} mag={mag} half={half}")
        if not ok:
            bad += 1
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
