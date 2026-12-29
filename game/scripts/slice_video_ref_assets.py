#!/usr/bin/env python3
"""Slice the 2 Google Flow 0-credit 2x2 sheets into crisp game-ready RGBA PNGs (alpha in {0,255}, mag=0, half=0)."""
import os
import sys
from collections import deque
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB_DIR = os.path.join(REPO_ROOT, "game", "public")
REF_DIR = os.path.join(PUB_DIR, "assets", "maps", "video_ref")
DL_DIR = r"C:\Users\Phuongdungcoltd\.gemini\antigravity\brain\94a2b57b-c712-4805-b15d-65294b8e6cf5\browser_sandbox\downloads"

sys.path.insert(0, os.path.join(REPO_ROOT, "game", "scripts"))
from build_animated_assets import key_flow_magenta, despill_rim, binarize_clean, audit_png


def save_fit(arr, out_path, max_w, max_h):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    clean = binarize_clean(despill_rim(arr))
    sc = min(1.0, max_w / float(clean.shape[1]), max_h / float(clean.shape[0]))
    if sc < 0.999:
        nw = max(1, int(round(clean.shape[1] * sc)))
        nh = max(1, int(round(clean.shape[0] * sc)))
        clean = np.asarray(Image.fromarray(clean, "RGBA").resize((nw, nh), Image.NEAREST))
        clean = binarize_clean(clean)
    Image.fromarray(clean, "RGBA").save(out_path)
    ok, alpha_rng, mag, half = audit_png(out_path)
    print(f"SAVED {os.path.relpath(out_path, PUB_DIR)}: {clean.shape[1]}x{clean.shape[0]} ok={ok} alpha={alpha_rng} mag={mag} half={half}")
    return 0 if ok else 1


def slice_sheet_b():
    raw_path = os.path.join(DL_DIR, "Pixel_art_RPG_grid_elements_b38e8e9e.png")
    rgb = np.asarray(Image.open(raw_path).convert("RGB"))
    rgba = key_flow_magenta(rgb)
    h, w = rgba.shape[:2]
    specs = [
        ((0, 0, w // 2, h // 2), "vid_sm_wood_arch_bridge.png", 260, 180),
        ((w // 2, 0, w, h // 2), "vid_ts_ice_cave_arch.png", 240, 200),
        ((0, h // 2, w // 2, h), "vid_mv_rune_stele.png", 104, 176),
        ((w // 2, h // 2, w, h), "vid_tg_gold_rune_pillar.png", 104, 196),
    ]
    bad = 0
    for (x0, y0, x1, y1), fname, mw, mh in specs:
        sub = rgba[y0:y1, x0:x1].copy()
        fg = sub[..., 3] > 0
        lb, n = ndi.label(fg, np.ones((3, 3)))
        # Keep only the largest connected component(s), dropping tiny sparkle watermark in Q4
        sizes = [(int((lb == i).sum()), i) for i in range(1, n + 1)]
        if not sizes:
            raise RuntimeError(f"Empty quadrant for {fname}")
        max_sz = max(s for s, _ in sizes)
        for s, i in sizes:
            if s < max(250, int(max_sz * 0.08)):
                sub[lb == i] = 0
        ys, xs = np.where(sub[..., 3] > 0)
        crop = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        bad += save_fit(crop, os.path.join(REF_DIR, fname), mw, mh)
    return bad


def extract_hn_boat():
    raw_path = os.path.join(DL_DIR, "Pixel_art_RPG_grid_scenes_7105dc31.png")
    rgb = np.asarray(Image.open(raw_path).convert("RGB"))
    h, w = rgb.shape[:2]
    # Quadrant 2 (top-right) inside the magenta border
    sub = rgb[0:h // 2, w // 2:w].copy()
    sub_rgba = key_flow_magenta(sub)
    ys, xs = np.where(sub_rgba[..., 3] > 0)
    panel = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    ph, pw = panel.shape[:2]
    # Flood-fill remove the flat dark blue/teal water backdrop from panel edges (preserving brown boat, oars & glowing lantern)
    ref_colors = np.array([panel[2, 2], panel[2, pw - 3], panel[ph - 3, 2], panel[ph - 3, pw - 3]], dtype=np.int32)
    bg_mask = np.zeros((ph, pw), dtype=bool)
    q = deque()
    for x in range(pw):
        for y in (0, ph - 1):
            q.append((y, x))
    for y in range(ph):
        for x in (0, pw - 1):
            q.append((y, x))
    arr_i = panel.astype(np.int32)
    while q:
        y, x = q.popleft()
        if bg_mask[y, x]:
            continue
        p = arr_i[y, x]
        # Water color is dark blue-teal (B >= R + 12 and G >= R + 4) close to edge samples
        d = np.min(np.linalg.norm(ref_colors - p, axis=1))
        is_water = (d < 46) or (p[2] > p[0] + 22 and p[1] > p[0] + 8 and p[2] < 135 and p[0] < 65)
        if not is_water:
            continue
        bg_mask[y, x] = True
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < ph and 0 <= nx < pw and not bg_mask[ny, nx]:
                q.append((ny, nx))
    out = np.dstack([panel, np.where(bg_mask, 0, 255).astype(np.uint8)])
    # Also remove tiny detached water ripple specks
    fg = out[..., 3] > 0
    lb, n = ndi.label(fg, np.ones((3, 3)))
    sizes = [(int((lb == i).sum()), i) for i in range(1, n + 1)]
    max_sz = max(s for s, _ in sizes)
    for s, i in sizes:
        if s < max(200, int(max_sz * 0.08)):
            out[lb == i] = 0
    ys, xs = np.where(out[..., 3] > 0)
    crop = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return save_fit(crop, os.path.join(REF_DIR, "hn_wooden_boat.png"), 136, 86)


if __name__ == "__main__":
    bad = 0
    bad += slice_sheet_b()
    bad += extract_hn_boat()
    print(f"TOTAL_BAD={bad}")
    raise SystemExit(bad)
