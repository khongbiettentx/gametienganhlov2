"""Hậu kỳ 6 sheet công trình & cầu đồ sộ nguy nga từ Google Flow (Nano Banana 2.1, #FF00FF, 2×2).

Xuất 24 ảnh PNG chuẩn `nb3-pixel-craft-main` (`alpha=[0,255]`, `mag=0`, `half=0`) vào `game/public/assets/maps/grand/`.
Cách chạy:
  python game/scripts/slice_grand_architecture.py <key=path> ...
Ví dụ:
  python game/scripts/slice_grand_architecture.py sm=C:/.../sm.png tl=C:/.../tl.png
"""
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT_DIR = os.path.join(REPO_ROOT, "game", "public", "assets", "maps", "grand")
sys.path.insert(0, os.path.join(REPO_ROOT, "game", "scripts"))
from build_animated_assets import key_flow_magenta, despill_rim, binarize_clean, audit_png

SPECS = {
    "sm": [
        ("grand_sm_palace", 340, 290),
        ("grand_sm_pagoda", 240, 310),
        ("grand_sm_bell", 220, 230),
        ("grand_sm_bridge", 320, 180),
    ],
    "tl": [
        ("grand_tl_shrine", 310, 270),
        ("grand_tl_teahouse", 250, 230),
        ("grand_tl_stilt_house", 240, 240),
        ("grand_tl_bridge", 320, 180),
    ],
    "tk": [
        ("grand_tk_imperial_hall", 350, 290),
        ("grand_tk_water_pavilion", 260, 250),
        ("grand_tk_secret_vault", 320, 270),
        ("grand_tk_bridge", 320, 195),
    ],
    "ts": [
        ("grand_ts_ice_altar", 340, 290),
        ("grand_ts_lodge", 260, 230),
        ("grand_ts_guard_post", 220, 230),
        ("grand_ts_suspension_bridge", 340, 175),
    ],
    "mv": [
        ("grand_mv_citadel", 360, 310),
        ("grand_mv_ruin_arch", 290, 260),
        ("grand_mv_furnace", 290, 270),
        ("grand_mv_lava_bridge", 330, 185),
    ],
    "tg": [
        ("grand_tg_celestial_palace", 360, 310),
        ("grand_tg_sky_library", 310, 285),
        ("grand_tg_water_pavilion", 260, 255),
        ("grand_tg_cloud_bridge", 340, 185),
    ],
}


def strip_br_sparkle(sub):
    out = sub.copy()
    h, w = out.shape[:2]
    r = out[..., 0].astype(np.int16)
    g = out[..., 1].astype(np.int16)
    b = out[..., 2].astype(np.int16)
    a = out[..., 3]
    yy, xx = np.indices((h, w))
    # Only touch isolated tiny pale diamond near bottom-right corner
    fg = a > 0
    lb, n = ndi.label(fg, np.ones((3, 3)))
    for i in range(1, n + 1):
        ys, xs = np.where(lb == i)
        if len(ys) < 2800 and xs.min() > w * 0.78 and ys.min() > h * 0.78:
            # Check if pale greyish/lavender sparkle
            if float(r[ys, xs].mean()) > 165 and abs(float(r[ys, xs].mean()) - float(b[ys, xs].mean())) < 35:
                out[lb == i] = 0
    return out


def slice_sheet(key, path):
    if key not in SPECS:
        raise ValueError(f"Unknown key: {key}")
    if not os.path.exists(path):
        print(f"MISSING {key}: {path}")
        return 1
    rgb = np.asarray(Image.open(path).convert("RGB"))
    rgba = key_flow_magenta(rgb)
    H, W = rgba.shape[:2]
    # 2x2 grid: TL, TR, BL, BR
    cells = [
        (0, 0, W // 2, H // 2),
        (W // 2, 0, W, H // 2),
        (0, H // 2, W // 2, H),
        (W // 2, H // 2, W, H),
    ]
    os.makedirs(OUT_DIR, exist_ok=True)
    bad = 0
    for idx, ((x0, y0, x1, y1), (name, max_w, max_h)) in enumerate(zip(cells, SPECS[key])):
        sub = rgba[y0:y1, x0:x1].copy()
        if idx == 3:
            sub = strip_br_sparkle(sub)
        fg = sub[..., 3] > 0
        # Drop stray tiny dust (< 40px)
        lb, n = ndi.label(fg, np.ones((3, 3)))
        for i in range(1, n + 1):
            if int((lb == i).sum()) < 40:
                sub[lb == i] = 0
        fg = sub[..., 3] > 0
        if not fg.any():
            print(f"EMPTY CELL {name}!")
            bad += 1
            continue
        ys, xs = np.where(fg)
        crop = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        sc = min(max_w / float(crop.shape[1]), max_h / float(crop.shape[0]))
        nw, nh = max(1, int(round(crop.shape[1] * sc))), max(1, int(round(crop.shape[0] * sc)))
        im = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.NEAREST)
        arr = binarize_clean(despill_rim(np.asarray(im)))
        out_path = os.path.join(OUT_DIR, f"{name}.png")
        Image.fromarray(arr, "RGBA").save(out_path)
        ok, vals, half, mag = audit_png(out_path)
        if not ok:
            bad += 1
        print(f"  {name:28s} size=({nw:3d}x{nh:3d}) alpha={vals} half={half} mag={mag} ok={ok}")
    return bad


def main():
    total_bad = 0
    for arg in sys.argv[1:]:
        if "=" not in arg:
            continue
        k, p = arg.split("=", 1)
        print(f"=== SLICE {k.upper()} ===")
        total_bad += slice_sheet(k.strip(), p.strip().strip('"'))
    print(f"TOTAL_BAD={total_bad}")
    if total_bad > 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
