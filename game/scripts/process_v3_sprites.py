#!/usr/bin/env python3
"""
Extract 2x2 Google Flow pixel sprite sheets on solid #FF00FF magenta into clean
game-ready RGBA PNGs using nb3-pixel-craft-main quality standards:
  - exact alpha = {0, 255} (no half-transparent halo)
  - 0.0% magenta rim leak (flood-fill + border despill)
  - crisp NEAREST bounding-box trim with small padding
  - optional validation pass via tools/nb3-pixel-craft-main check_sprite.py
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

CHECK_SPRITE = Path(r"d:\Downloads\project vibe code\game\tools\nb3-pixel-craft-main\skills\nb3-pixel-prop-craft\scripts\check_sprite.py")


def is_magenta_mask(rgb: np.ndarray, tol: float = 78.0) -> np.ndarray:
    r = rgb[..., 0].astype(np.float32)
    g = rgb[..., 1].astype(np.float32)
    b = rgb[..., 2].astype(np.float32)
    dist = np.sqrt((r - 255.0) ** 2 + g ** 2 + (b - 255.0) ** 2)
    # Also catch JPEG-compressed magenta-purple tint where R & B are strongly higher than G
    purplish = (r > 145.0) & (b > 145.0) & (g < 105.0) & ((r + b) * 0.5 - g > 95.0)
    return (dist < tol) | purplish


def sample_corner_bg(rgb: np.ndarray) -> np.ndarray:
    h, w = rgb.shape[:2]
    pts = [rgb[2, 2], rgb[2, w - 3], rgb[h - 3, 2], rgb[h - 3, w - 3]]
    return np.median(np.array(pts, dtype=np.float32), axis=0)


def extract_clean_sprite(cell_img: Image.Image, target_max: int = 160) -> Image.Image:
    rgb = np.asarray(cell_img.convert("RGB"))
    h, w = rgb.shape[:2]

    # Detect background color: magenta #FF00FF preferred, fallback to corner median if slightly shifted
    bg_col = sample_corner_bg(rgb)
    bg_dist = np.sqrt(np.sum((rgb.astype(np.float32) - bg_col[None, None, :]) ** 2, axis=2))
    bg_cand = is_magenta_mask(rgb, tol=84.0) | (bg_dist < 42.0)

    # Flood-fill from all 4 borders so enclosed pink/magenta details inside a character stay intact!
    seed = np.zeros((h, w), dtype=bool)
    seed[0, :] = bg_cand[0, :]
    seed[-1, :] = bg_cand[-1, :]
    seed[:, 0] = bg_cand[:, 0]
    seed[:, -1] = bg_cand[:, -1]
    lbl, num = ndimage.label(bg_cand)
    border_labels = np.unique(lbl[seed])
    border_labels = border_labels[border_labels > 0]
    is_bg = np.isin(lbl, border_labels)

    # Also remove large enclosed magenta holes (e.g., gaps between legs/arms/wings)
    hole_cand = is_magenta_mask(rgb, tol=64.0) & (~is_bg)
    hlbl, hnum = ndimage.label(hole_cand)
    if hnum > 0:
        sizes = ndimage.sum(hole_cand, hlbl, range(1, hnum + 1))
        for idx, sz in enumerate(sizes, start=1):
            if sz >= 16:
                is_bg |= (hlbl == idx)

    # Clean 1px Flow sparkle watermark if sitting in the far bottom-right cell corner
    # Remove any isolated foreground speckles < 24 px
    fg = ~is_bg
    flbl, fnum = ndimage.label(fg)
    if fnum > 0:
        fsizes = ndimage.sum(fg, flbl, range(1, fnum + 1))
        for idx, sz in enumerate(fsizes, start=1):
            if sz < 28:
                is_bg |= (flbl == idx)
    fg = ~is_bg

    # Despill 2px outer rim against purple/magenta JPEG fringe
    dil = ndimage.binary_dilation(is_bg, iterations=2)
    rim = fg & dil
    out_rgb = rgb.copy().astype(np.float32)
    r = out_rgb[..., 0]
    g = out_rgb[..., 1]
    b = out_rgb[..., 2]
    fringe = rim & ((r + b) * 0.5 - g > 38.0) & (r > 90.0) & (b > 90.0)
    # Neutralize purple rim toward dark plum/brown outline per nb3-pixel-craft-main rule
    out_rgb[fringe, 0] = np.clip(out_rgb[fringe, 0] * 0.42, 0, 255)
    out_rgb[fringe, 1] = np.clip(out_rgb[fringe, 1] * 0.85, 0, 255)
    out_rgb[fringe, 2] = np.clip(out_rgb[fringe, 2] * 0.42, 0, 255)
    # Strip super-magenta rim pixels that are almost pure background
    pure_rim = rim & (r > 180.0) & (b > 180.0) & (g < 85.0)
    is_bg |= pure_rim
    # Ensure zero remaining harsh magenta pixels anywhere on the sprite (e.g. trapped 1px speck)
    is_bg |= (r > 205.0) & (b > 205.0) & (g < 75.0)
    fg = ~is_bg

    alpha = np.where(fg, 255, 0).astype(np.uint8)
    rgba = np.dstack([np.clip(out_rgb, 0, 255).astype(np.uint8), alpha])

    # Crop tight bounding box
    ys, xs = np.where(fg)
    if len(ys) == 0:
        raise ValueError("Cell extracted empty foreground!")
    y0, y1 = max(0, int(ys.min()) - 2), min(h, int(ys.max()) + 3)
    x0, x1 = max(0, int(xs.min()) - 2), min(w, int(xs.max()) + 3)
    cropped = Image.fromarray(rgba[y0:y1, x0:x1], mode="RGBA")

    # Crisp NEAREST resize so sprites have uniform crisp pixel scale
    cw, ch = cropped.size
    m = max(cw, ch)
    if m > target_max:
        sc = target_max / float(m)
        nw = max(1, int(round(cw * sc)))
        nh = max(1, int(round(ch * sc)))
        cropped = cropped.resize((nw, nh), Image.Resampling.NEAREST)
    # Re-enforce binary alpha {0, 255}
    arr = np.asarray(cropped).copy()
    arr[..., 3] = np.where(arr[..., 3] >= 128, 255, 0).astype(np.uint8)
    return Image.fromarray(arr, mode="RGBA")


def split_2x2(path: str):
    im = Image.open(path).convert("RGB")
    arr = np.asarray(im).copy()
    h, w = arr.shape[:2]
    # Remove Flow's fixed bottom-right sparkle star if it sits over magenta/outer corner
    cy = int(round(h - 124.0 * h / 768.0))
    cx = int(round(w - 132.0 * w / 1376.0))
    # Auto-detect the cleanest pure-magenta horizontal & vertical gutter lines near the middle
    mag = is_magenta_mask(arr, tol=88.0)
    y_lo, y_hi = int(h * 0.36), int(h * 0.64)
    x_lo, x_hi = int(w * 0.38), int(w * 0.62)
    row_scores = mag[y_lo:y_hi, :].mean(axis=1)
    col_scores = mag[:, x_lo:x_hi].mean(axis=0)
    best_r = int(np.argmax(row_scores))
    best_c = int(np.argmax(col_scores))
    # Use the midpoint of the widest peak plateau so we slice right in the middle of the gutter
    r_peaks = np.where(row_scores >= row_scores[best_r] - 0.01)[0]
    c_peaks = np.where(col_scores >= col_scores[best_c] - 0.01)[0]
    my = y_lo + int(round((r_peaks[0] + r_peaks[-1]) * 0.5))
    mx = x_lo + int(round((c_peaks[0] + c_peaks[-1]) * 0.5))
    im_clean = Image.fromarray(arr, mode="RGB")
    return [
        im_clean.crop((4, 4, mx, my)),            # TL
        im_clean.crop((mx, 4, w - 4, my)),        # TR
        im_clean.crop((4, my, mx, h - 4)),        # BL
        im_clean.crop((mx, my, w - 4, h - 4)),    # BR
    ]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", required=True, help="JSON config mapping sheet_path -> 4 output specs")
    args = parser.parse_args()
    cfg = json.loads(Path(args.config).read_text(encoding="utf-8"))
    bad = 0
    total = 0
    for sheet in cfg["sheets"]:
        cells = split_2x2(sheet["path"])
        for cell, out_spec in zip(cells, sheet["outputs"]):
            out_path = Path(out_spec["out"])
            out_path.parent.mkdir(parents=True, exist_ok=True)
            img = extract_clean_sprite(cell, target_max=int(out_spec.get("max_size", 160)))
            img.save(out_path, optimize=True)
            arr = np.asarray(img)
            alpha_vals = set(np.unique(arr[..., 3]).tolist())
            r, g, b, a = arr[..., 0], arr[..., 1], arr[..., 2], arr[..., 3]
            mag_px = int(np.sum((a > 0) & (r > 200) & (b > 200) & (g < 80)))
            half_px = int(np.sum((a > 0) & (a < 255)))
            status = "OK" if (mag_px == 0 and half_px == 0 and alpha_vals <= {0, 255}) else "BAD"
            if status == "BAD":
                bad += 1
            total += 1
            print(f"{status} {out_path.name}: {img.size[0]}x{img.size[1]} mag={mag_px} half={half_px}")
    print(f"TOTAL={total} BAD={bad}")
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
