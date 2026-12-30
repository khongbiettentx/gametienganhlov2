#!/usr/bin/env python3
"""Slice, clean, normalize, and QC the 10 V3 NPC action sprite sheets (96x96 cells).

Follows nb3-pixel-craft standards (modeled on process_battle_sheets.py):
  - Magenta #FF00FF border flood-fill + enclosed hole cleanup (>=12 px) + 2px rim despill
  - Strict binary alpha in {0, 255}, magenta_px == 0
  - Single-row connected-component extraction (6 frames -> 576x96, 4 frames -> 384x96)
    assigning detached sparks/orbs/flames/ribbons to nearest major component horizontally
  - Uniform scale per character targeting target_h=84 (76 for seated chess_elder)
  - NEAREST resampling only, median-X centered, bottom-anchored at foot_y=90
  - Outputs 3x zoomed QC contact sheet on dark checkerboard with cell borders & foot line
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "assets" / "v3" / "npc" / "anim"
PORTRAIT_DIR = ROOT / "public" / "assets" / "v3" / "npc"
SCRATCH_DIR = Path(r"C:\Users\Phuongdungcoltd\.gemini\antigravity\brain\2c1c2ebe-a361-4a16-80c6-9f13fbf6da82\scratch")
RAW_DIR = SCRATCH_DIR / "raw_v3_npc_anim"
QC_PATH = SCRATCH_DIR / "v3_npc_anim_qc.png"

CELL = 96
FOOT_Y = 90

# (role, frames, target_h)
SPECS = [
    ("blacksmith", 6, 84),
    ("martial", 6, 84),
    ("farmer", 6, 84),
    ("fisherman", 6, 84),
    ("miner", 6, 84),
    ("tea_vendor", 4, 84),
    ("mage", 4, 84),
    ("chess_elder", 4, 76),
    ("peach_fairy", 4, 84),
    ("cultist", 4, 84),
    ("soup_chef", 4, 84),
    ("sweeper", 4, 84),
    ("meditator", 4, 74),
    ("herbalist", 4, 84),
    ("calligrapher", 4, 84),
    ("woodcutter", 6, 84),
    ("yak_herder", 4, 84),
    ("demon_alchemist", 4, 84),
    ("celestial_musician", 4, 84),
    ("celestial_guard", 4, 84),
    ("celestial_immortal", 4, 84),
    ("celestial_vendor", 4, 84),
    ("demon_guard", 4, 84),
    ("demon_warden", 4, 84),
]


def remove_magenta(img: Image.Image) -> np.ndarray:
    rgba = np.array(img.convert("RGBA"), dtype=np.int16)
    r, g, b = rgba[..., 0], rgba[..., 1], rgba[..., 2]

    # Sample corner color in case magenta shifted slightly
    h, w = r.shape
    pts = [rgba[2, 2, :3], rgba[2, w - 3, :3], rgba[h - 3, 2, :3], rgba[h - 3, w - 3, :3]]
    bg_med = np.median(np.array(pts, dtype=np.float32), axis=0)
    bg_dist = np.sqrt((r - bg_med[0]) ** 2 + (g - bg_med[1]) ** 2 + (b - bg_med[2]) ** 2)

    is_bg = (r > 150) & (b > 150) & (g < 115) & ((r - g) > 55) & ((b - g) > 55)
    is_bg |= (bg_dist < 42.0) & (r > 130) & (b > 130) & (g < 120)
    is_watermark = (
        (r > 215) & (b > 215) & (g > 110) & (g < 220)
        & (np.abs(r - b) < 28) & ((r - g) > 35) & ((b - g) > 35)
    )
    near_mag = (r > 120) & (b > 120) & (g < 140) & (np.abs(r - b) < 48) & ((r + b) * 0.5 - g > 68)

    alpha = np.where(is_bg | is_watermark, 0, 255).astype(np.uint8)

    # Border flood-fill
    bg_seed = np.zeros_like(alpha, dtype=bool)
    bg_seed[0, :] = True
    bg_seed[-1, :] = True
    bg_seed[:, 0] = True
    bg_seed[:, -1] = True
    candidate = (alpha == 0) | near_mag
    labeled, _ = ndimage.label(candidate)
    border_labels = set(np.unique(labeled[bg_seed])) - {0}
    ext_bg = np.isin(labeled, list(border_labels))
    alpha[ext_bg] = 0

    # Enclosed magenta hole cleanup (>= 12 px)
    hole_cand = ((r > 155) & (b > 155) & (g < 95) & ((r + b) * 0.5 - g > 85)) & (alpha > 0)
    hlbl, hnum = ndimage.label(hole_cand)
    if hnum > 0:
        hsizes = np.bincount(hlbl.ravel())
        for idx in range(1, hnum + 1):
            if hsizes[idx] >= 12:
                alpha[hlbl == idx] = 0

    # Remove tiny isolated dust specks (< 28 px)
    fg_lbl, n_fg = ndimage.label(alpha > 0)
    if n_fg > 0:
        counts = np.bincount(fg_lbl.ravel())
        keep = counts >= 28
        keep[0] = False
        alpha = np.where(keep[fg_lbl], 255, 0).astype(np.uint8)

    # 2px rim despill
    dil = ndimage.binary_dilation(alpha == 0, iterations=2)
    edge = (alpha > 0) & dil
    mag_fringe = edge & (r > g + 28) & (b > g + 28) & (np.abs(r - b) < 70)
    out = rgba.astype(np.uint8)
    rim_r = np.minimum(out[..., 0], out[..., 1] + 22)
    rim_b = np.minimum(out[..., 2], out[..., 1] + 22)
    out[..., 0] = np.where(mag_fringe, rim_r, out[..., 0])
    out[..., 2] = np.where(mag_fringe, rim_b, out[..., 2])

    # Strip any remaining pure magenta rim pixel
    pure_mag = (out[..., 0].astype(np.int16) > 180) & (out[..., 2].astype(np.int16) > 180) & (out[..., 1].astype(np.int16) < 80)
    alpha[pure_mag] = 0

    out[..., 3] = alpha
    out[alpha == 0, :3] = 0
    return out


def find_runs(mask: np.ndarray, min_gap: int = 8, min_len: int = 12):
    idx = np.where(mask)[0]
    if len(idx) == 0:
        return []
    runs = []
    s = e = int(idx[0])
    for v in idx[1:]:
        v = int(v)
        if v - e <= min_gap:
            e = v
        else:
            if e - s + 1 >= min_len:
                runs.append((s, e + 1))
            s = e = v
    if e - s + 1 >= min_len:
        runs.append((s, e + 1))
    return runs


def segment_cols(row_arr: np.ndarray, expected_n: int):
    col_has = (row_arr[..., 3] > 0).any(axis=0)
    for gap in (2, 4, 6, 8, 12, 16, 22, 28, 36, 48):
        runs = find_runs(col_has, min_gap=gap, min_len=24)
        if len(runs) == expected_n:
            return runs
    xs = np.where(col_has)[0]
    x0, x1 = int(xs[0]), int(xs[-1]) + 1
    span = x1 - x0
    counts = (row_arr[..., 3] > 0).sum(axis=0)
    cuts = [x0]
    for i in range(1, expected_n):
        ideal = x0 + int(round(span * i / expected_n))
        lo = max(cuts[-1] + 10, ideal - int(span * 0.42 / expected_n))
        hi = min(x1 - 10, ideal + int(span * 0.42 / expected_n))
        if hi <= lo:
            cuts.append(ideal)
        else:
            zeros = np.where(counts[lo:hi] == 0)[0]
            if len(zeros) > 0:
                best_x = lo + int(zeros[np.argmin(np.abs(lo + zeros - ideal))])
            else:
                best_x = lo + int(np.argmin(counts[lo:hi]))
            cuts.append(best_x)
    cuts.append(x1)
    return [(cuts[i], cuts[i + 1]) for i in range(expected_n)]


def trim_crop(crop: np.ndarray):
    ys, xs = np.where(crop[..., 3] > 0)
    if len(xs) == 0:
        return crop
    return crop[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def extract_frames(arr: np.ndarray, expected_n: int):
    # Focus on main horizontal band (discard stray top/bottom specks)
    row_cnt = (arr[..., 3] > 0).sum(axis=1)
    row_has = row_cnt > max(8, int(arr.shape[1] * 0.008))
    rruns = find_runs(row_has, min_gap=24, min_len=24)
    if rruns:
        y0, y1 = max(rruns, key=lambda r: (arr[r[0]:r[1], :, 3] > 0).sum())
        # Slightly pad row band to keep sparks/particles
        y0 = max(0, y0 - 20)
        y1 = min(arr.shape[0], y1 + 20)
        arr = arr[y0:y1, :]

    fg = arr[..., 3] > 0
    total_fg = int(fg.sum())
    if total_fg == 0:
        return [np.zeros((1, 1, 4), dtype=np.uint8) for _ in range(expected_n)]

    lbl, n = ndimage.label(fg)
    if n == 0:
        return [trim_crop(arr[:, x0:x1]) for (x0, x1) in segment_cols(arr, expected_n)]

    sizes = np.bincount(lbl.ravel())
    min_major = max(500, int(total_fg * 0.045 / max(1, expected_n)))
    major = [i for i in range(1, n + 1) if sizes[i] >= min_major]

    # If exact match isn't found directly, try bridging tiny 2px gaps (thin rods/lines)
    if len(major) != expected_n:
        bridged = ndimage.binary_dilation(fg, iterations=2)
        blbl, bn = ndimage.label(bridged)
        bsizes = np.bincount(blbl.ravel())
        bmajor = [i for i in range(1, bn + 1) if bsizes[i] >= min_major]
        if len(bmajor) == expected_n:
            bmajor.sort(key=lambda i: float(np.where(blbl == i)[1].mean()))
            bcenters = [float(np.where(blbl == i)[1].mean()) for i in bmajor]
            bowner = np.zeros(bn + 1, dtype=np.int32)
            for k, bi in enumerate(bmajor, 1):
                bowner[bi] = k
            for i in range(1, bn + 1):
                if bowner[i] == 0 and bsizes[i] >= 28:
                    cx = float(np.where(blbl == i)[1].mean())
                    bowner[i] = int(np.argmin([abs(cx - c) for c in bcenters])) + 1
            crops = []
            for k in range(1, expected_n + 1):
                comp = arr.copy()
                comp[(bowner[blbl] != k) | (~fg)] = 0
                crops.append(trim_crop(comp))
            return crops

    if not major or len(major) > expected_n:
        cols = segment_cols(arr, expected_n)
        return [trim_crop(arr[:, cx0:cx1]) for (cx0, cx1) in cols]

    xs_by_id = {}
    mean_x_by_id = {}
    for bi in major:
        xs = np.where(lbl == bi)[1]
        xs_by_id[bi] = (int(xs.min()), int(xs.max()) + 1)
        mean_x_by_id[bi] = float(xs.mean())
    major.sort(key=lambda i: mean_x_by_id[i])

    owner = np.zeros(n + 1, dtype=np.int32)
    for k, bi in enumerate(major, 1):
        owner[bi] = k
    maj_centers = [mean_x_by_id[bi] for bi in major]
    for i in range(1, n + 1):
        if owner[i] == 0 and sizes[i] >= 28:
            cx = float(np.where(lbl == i)[1].mean())
            owner[i] = int(np.argmin([abs(cx - c) for c in maj_centers])) + 1

    if len(major) == expected_n:
        crops = []
        for k in range(1, expected_n + 1):
            comp = arr.copy()
            comp[owner[lbl] != k] = 0
            crops.append(trim_crop(comp))
        return crops

    widths = [max(1, xs_by_id[bi][1] - xs_by_id[bi][0]) for bi in major]
    alloc = [1] * len(major)
    rem = expected_n - len(major)
    while rem > 0:
        idx = max(range(len(major)), key=lambda i: widths[i] / alloc[i])
        alloc[idx] += 1
        rem -= 1

    crops = []
    for k, count in enumerate(alloc, 1):
        comp = arr.copy()
        comp[owner[lbl] != k] = 0
        if count == 1:
            crops.append(trim_crop(comp))
        else:
            for (cx0, cx1) in segment_cols(comp, count):
                crops.append(trim_crop(comp[:, cx0:cx1]))
    return crops


def place_in_cell(trimmed: np.ndarray, scale: float, cell_size: int = CELL, foot_y: int = FOOT_Y) -> np.ndarray:
    h, w = trimmed.shape[:2]
    if h == 0 or w == 0:
        return np.zeros((cell_size, cell_size, 4), dtype=np.uint8)
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    if nw > cell_size - 2:
        k = (cell_size - 2) / nw
        nw = cell_size - 2
        nh = max(1, int(round(nh * k)))
    if nh > foot_y - 1:
        k = (foot_y - 1) / nh
        nh = foot_y - 1
        nw = max(1, int(round(nw * k)))
    pil = Image.fromarray(trimmed, mode="RGBA").resize((nw, nh), resample=Image.Resampling.NEAREST)
    resized = np.array(pil, dtype=np.uint8)
    resized[..., 3] = np.where(resized[..., 3] >= 128, 255, 0).astype(np.uint8)
    resized[resized[..., 3] == 0, :3] = 0

    # Keep small particles (sparks/orbs/petals) >= 4px
    fg_lbl, n_fg = ndimage.label(resized[..., 3] > 0)
    if n_fg > 1:
        counts = np.bincount(fg_lbl.ravel())
        keep = counts >= 4
        keep[0] = False
        resized[..., 3] = np.where(keep[fg_lbl], 255, 0).astype(np.uint8)
        resized[resized[..., 3] == 0, :3] = 0

    cell = np.zeros((cell_size, cell_size, 4), dtype=np.uint8)
    ys, xs = np.where(resized[..., 3] > 0)
    med_x = int(np.median(xs)) if len(xs) else nw // 2
    px = max(0, min(cell_size - nw, (cell_size // 2) - med_x))
    py = max(0, min(cell_size - nh, foot_y - nh))
    cell[py:py + nh, px:px + nw] = resized
    return cell


def count_magenta(arr: np.ndarray) -> int:
    a = arr[..., 3] > 0
    r, g, b = arr[..., 0].astype(np.int16), arr[..., 1].astype(np.int16), arr[..., 2].astype(np.int16)
    return int((a & (r > 180) & (b > 180) & (g < 80)).sum())


def find_raw(role: str) -> Path:
    for stem in (f"v3_npc_{role}_raw", f"v3_npc_{role}", role):
        for ext in (".png", ".jpg", ".jpeg", ".webp"):
            p = RAW_DIR / f"{stem}{ext}"
            if p.exists():
                return p
    raise FileNotFoundError(f"Missing raw sheet for role '{role}' in {RAW_DIR}")


def make_checker(w: int, h: int, sq: int = 12) -> Image.Image:
    yy, xx = np.indices((h, w))
    c = ((xx // sq) + (yy // sq)) % 2
    rgb = np.where(c[..., None] == 0, np.array([34, 38, 48], np.uint8), np.array([48, 52, 66], np.uint8))
    return Image.fromarray(rgb, mode="RGB").convert("RGBA")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--roles", nargs="*", help="Subset of roles to process (default: all 10)")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    selected = [s for s in SPECS if not args.roles or s[0] in args.roles]

    results = []
    bad = 0
    for role, n_frames, target_h in selected:
        raw_path = find_raw(role)
        im = Image.open(raw_path)
        cleaned = remove_magenta(im)
        crops = extract_frames(cleaned, n_frames)
        heights = [c.shape[0] for c in crops if c.shape[0] > 0]
        med_h = float(np.median(heights)) if heights else 1.0
        scale = target_h / max(1.0, med_h)

        # Also prevent max frame width from crushing character too much
        max_w = max(c.shape[1] for c in crops) if crops else 1
        if max_w * scale > CELL - 2:
            # Clamp uniform scale slightly only if needed so all frames stay matched in scale
            scale = min(scale, (CELL - 2) / max_w)

        strip = np.zeros((CELL, CELL * n_frames, 4), dtype=np.uint8)
        for i, c in enumerate(crops):
            cell = place_in_cell(c, scale, CELL, FOOT_Y)
            strip[:, i * CELL:(i + 1) * CELL] = cell

        out_path = OUT_DIR / f"v3_npc_{role}_anim.png"
        Image.fromarray(strip, mode="RGBA").save(out_path, optimize=True)

        # Save tight-cropped frame 0 portrait if missing (for openNpcDialogue & SAMPLE_ASSETS.v3Npc)
        portrait_path = PORTRAIT_DIR / f"v3_npc_{role}.png"
        if not portrait_path.exists():
            f0 = strip[:, :CELL]
            pys, pxs = np.where(f0[..., 3] > 0)
            if len(pys) > 0:
                y0, y1 = max(0, int(pys.min()) - 1), min(CELL, int(pys.max()) + 2)
                x0, x1 = max(0, int(pxs.min()) - 1), min(CELL, int(pxs.max()) + 2)
                pimg = Image.fromarray(f0[y0:y1, x0:x1], mode="RGBA")
                pscale = 122.0 / max(1, pimg.height)
                pw = max(1, int(round(pimg.width * pscale)))
                ph = max(1, int(round(pimg.height * pscale)))
                pimg.resize((pw, ph), Image.Resampling.NEAREST).save(portrait_path, optimize=True)
                print(f"   portrait saved -> {portrait_path.name} ({pw}x{ph})")

        alpha_vals = set(np.unique(strip[..., 3]).tolist())
        mag_px = count_magenta(strip)
        half_px = int(((strip[..., 3] > 0) & (strip[..., 3] < 255)).sum())
        status = "OK" if (mag_px == 0 and half_px == 0 and alpha_vals <= {0, 255}) else "BAD"
        if status == "BAD":
            bad += 1
        print(f"{status} {out_path.name}: {strip.shape[1]}x{strip.shape[0]} ({n_frames}f, scale={scale:.3f}) mag={mag_px} half={half_px}")
        results.append((role, n_frames, Image.fromarray(strip, mode="RGBA")))

    # Build 3x zoomed QC contact sheet for all existing strips in OUT_DIR
    all_strips = []
    for role, n_frames, _ in SPECS:
        p = OUT_DIR / f"v3_npc_{role}_anim.png"
        if p.exists():
            all_strips.append((role, n_frames, Image.open(p).convert("RGBA")))

    if all_strips:
        zoom = 2
        label_h = 22
        row_h = CELL * zoom + label_h
        max_cols = 6
        sheet_w = max_cols * CELL * zoom
        sheet_h = len(all_strips) * row_h + 10
        qc = Image.new("RGBA", (sheet_w, sheet_h), (20, 22, 28, 255))
        draw = ImageDraw.Draw(qc, "RGBA")
        for idx, (role, n_frames, strip_img) in enumerate(all_strips):
            ry = idx * row_h
            draw.text((6, ry + 4), f"{role} ({n_frames}f, {strip_img.width}x{strip_img.height})", fill=(254, 243, 199, 255))
            zw, zh = strip_img.width * zoom, strip_img.height * zoom
            chk = make_checker(zw, zh, sq=16)
            scaled = strip_img.resize((zw, zh), Image.Resampling.NEAREST)
            chk.alpha_composite(scaled)
            qc.alpha_composite(chk, (0, ry + label_h))
            # Cell grid lines & foot_y=90 baseline
            for c in range(n_frames + 1):
                cx = c * CELL * zoom
                draw.line([(cx, ry + label_h), (cx, ry + label_h + zh)], fill=(250, 204, 21, 140), width=1)
            fy = ry + label_h + FOOT_Y * zoom
            draw.line([(0, fy), (zw, fy)], fill=(34, 197, 94, 190), width=1)
        qc.convert("RGB").save(QC_PATH, optimize=True)
        print(f"QC saved -> {QC_PATH} ({qc.size[0]}x{qc.size[1]})")

    return 0 if bad == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
