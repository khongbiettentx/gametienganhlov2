"""Extract clean 64x64 pixel-art horizontal sprite strips from raw Google Flow #FF00FF sheets.

Outputs:
  game/public/assets/sheets/monsters/ma_dao_thu/{idle,walk,attack,hit,death}.png
  game/public/assets/sheets/heroes/nu_hiep/{idle,walk,attack,hit,death}.png
And a 3x zoomed QC contact sheet preview:
  <artifact_dir>/scratch/pilot_sheets_qc.png
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "scripts" / "raw_pilot_m3"
OUT_MON = ROOT / "public" / "assets" / "sheets" / "monsters" / "ma_dao_thu"
OUT_HERO = ROOT / "public" / "assets" / "sheets" / "heroes" / "nu_hiep"
QC_OUT = Path(r"C:\Users\Phuongdungcoltd\.gemini\antigravity\brain\94a2b57b-c712-4805-b15d-65294b8e6cf5\scratch\pilot_sheets_qc.png")

CELL = 64
FOOT_Y = 60


def remove_magenta(img: Image.Image) -> np.ndarray:
    rgba = np.array(img.convert("RGBA"), dtype=np.int16)
    r, g, b = rgba[..., 0], rgba[..., 1], rgba[..., 2]
    # Primary chroma key: pure/compressed magenta (#FF00FF) including enclosed holes (cleaver hole, arm gaps)
    is_bg = (r > 150) & (b > 150) & (g < 115) & ((r - g) > 55) & ((b - g) > 55)
    # Catch Flow/Gemini semi-transparent pale-magenta diamond watermark on #FF00FF
    is_watermark = (r > 215) & (b > 215) & (g > 110) & (g < 220) & (np.abs(r - b) < 28) & ((r - g) > 35) & ((b - g) > 35)
    # Halo touching exterior background (safe for warm pink robes where r > b + 20)
    near_mag = (r > 120) & (b > 120) & (g < 140) & (np.abs(r - b) < 48) & ((r + b) * 0.5 - g > 68)

    alpha = np.where(is_bg | is_watermark, 0, 255).astype(np.uint8)
    # Flood-fill from borders through near_mag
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

    # Strip tiny isolated noise specks (< 55 px, removes stray 1-2px sparkles above ribbons)
    fg_lbl, n_fg = ndimage.label(alpha > 0)
    if n_fg > 0:
        counts = np.bincount(fg_lbl.ravel())
        keep = counts >= 55
        keep[0] = False
        alpha = np.where(keep[fg_lbl], 255, 0).astype(np.uint8)

    # Despill outer 2px edge touching transparent background
    dil = ndimage.binary_dilation(alpha == 0, iterations=2)
    edge = (alpha > 0) & dil
    mag_fringe = edge & (r > g + 30) & (b > g + 30) & (np.abs(r - b) < 65)
    out = rgba.astype(np.uint8)
    rim_r = np.minimum(out[..., 0], out[..., 1] + 24)
    rim_b = np.minimum(out[..., 2], out[..., 1] + 24)
    out[..., 0] = np.where(mag_fringe, rim_r, out[..., 0])
    out[..., 2] = np.where(mag_fringe, rim_b, out[..., 2])
    out[..., 3] = alpha
    out[alpha == 0, :3] = 0
    return out


def find_runs(mask: np.ndarray, min_gap: int = 8, min_len: int = 12):
    """Find contiguous True spans in 1D bool array, bridging gaps < min_gap."""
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


def segment_rows(arr: np.ndarray, expected_rows: int):
    row_has = (arr[..., 3] > 0).any(axis=1)
    # Remove tiny corner watermark rows (width < 8% of image width)
    row_cnt = (arr[..., 3] > 0).sum(axis=1)
    row_has = row_has & (row_cnt > max(10, int(arr.shape[1] * 0.02)))
    runs = find_runs(row_has, min_gap=10, min_len=24)
    if len(runs) == expected_rows:
        return runs
    # Try larger or smaller gap
    for gap in (18, 28, 40, 6, 4):
        r2 = find_runs(row_has, min_gap=gap, min_len=20)
        if len(r2) == expected_rows:
            return r2
    if expected_rows == 1:
        if runs:
            # Pick tallest / widest row run (ignores corner watermark)
            return [max(runs, key=lambda r: (arr[r[0]:r[1], :, 3] > 0).sum())]
        ys = np.where(row_has)[0]
        return [(int(ys[0]), int(ys[-1]) + 1)]
    # Fallback: split at deepest horizontal valley between top/bottom halves
    h = arr.shape[0]
    counts = (arr[..., 3] > 0).sum(axis=1)
    mid0, mid1 = int(h * 0.25), int(h * 0.75)
    split_y = mid0 + int(np.argmin(counts[mid0:mid1]))
    top = np.where(row_has[:split_y])[0]
    bot = np.where(row_has[split_y:])[0]
    return [(int(top[0]), int(top[-1]) + 1), (int(split_y + bot[0]), int(split_y + bot[-1]) + 1)]


def segment_cols(row_arr: np.ndarray, expected_n: int):
    """Segment a single horizontal row into exactly expected_n sprite crops."""
    col_has = (row_arr[..., 3] > 0).any(axis=0)
    # Try clean separated runs first (smallest gap first so close weapons don't merge)
    for gap in (2, 4, 6, 8, 12, 16, 22, 28, 36, 48):
        runs = find_runs(col_has, min_gap=gap, min_len=36)
        if len(runs) == expected_n:
            return runs

    # Fallback: merge connected islands to closest seed centers using deepest valleys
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
            # Prefer empty columns closest to ideal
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


def place_in_cell(trimmed: np.ndarray, scale: float, anchor_bottom: bool = True) -> np.ndarray:
    h, w = trimmed.shape[:2]
    if h == 0 or w == 0:
        return np.zeros((CELL, CELL, 4), dtype=np.uint8)
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    # Clamp if a very wide weapon slash exceeds CELL - 2
    if nw > CELL - 2:
        k = (CELL - 2) / nw
        nw = CELL - 2
        nh = max(1, int(round(nh * k)))
    if nh > FOOT_Y - 1:
        k = (FOOT_Y - 1) / nh
        nh = FOOT_Y - 1
        nw = max(1, int(round(nw * k)))
    pil = Image.fromarray(trimmed, mode="RGBA").resize((nw, nh), resample=Image.NEAREST)
    resized = np.array(pil, dtype=np.uint8)
    # Enforce strictly binary alpha
    resized[..., 3] = np.where(resized[..., 3] >= 128, 255, 0).astype(np.uint8)
    resized[resized[..., 3] == 0, :3] = 0

    # Remove tiny isolated specks (< 6 px after resize) and stray horizontal sword fragments from adjacent frames
    fg_lbl, n_fg = ndimage.label(resized[..., 3] > 0)
    if n_fg > 1:
        counts = np.bincount(fg_lbl.ravel())
        keep = counts >= 6
        keep[0] = False
        resized[..., 3] = np.where(keep[fg_lbl], 255, 0).astype(np.uint8)
        resized[resized[..., 3] == 0, :3] = 0

    cell = np.zeros((CELL, CELL, 4), dtype=np.uint8)
    # Center horizontally on body mass (median X of pixels) so swords don't push torso off-center
    ys, xs = np.where(resized[..., 3] > 0)
    med_x = int(np.median(xs)) if len(xs) else nw // 2
    px = (CELL // 2) - med_x
    px = max(0, min(CELL - nw, px))
    py = (FOOT_Y - nh) if anchor_bottom else ((CELL - nh) // 2)
    py = max(0, min(CELL - nh, py))
    cell[py:py + nh, px:px + nw] = resized
    return cell


def count_magenta(arr: np.ndarray) -> int:
    a = arr[..., 3] > 0
    r, g, b = arr[..., 0].astype(np.int16), arr[..., 1].astype(np.int16), arr[..., 2].astype(np.int16)
    return int((a & (r > 180) & (b > 180) & (g < 80)).sum())


def process_character(name: str, out_dir: Path, file_specs, ref_state: str = "idle"):
    out_dir.mkdir(parents=True, exist_ok=True)
    raw_states = {}
    for fname, states in file_specs:
        src = RAW_DIR / fname
        if not src.exists():
            raise FileNotFoundError(f"Missing raw file: {src}")
        arr = remove_magenta(Image.open(src))
        rows = segment_rows(arr, len(states))
        print(f"[{name}] {fname} shape={arr.shape[:2]} rows={rows}")
        for (ry0, ry1), (st_name, n_frames) in zip(rows, states):
            row_arr = arr[ry0:ry1, :]
            cols = segment_cols(row_arr, n_frames)
            crops = [trim_crop(row_arr[:, cx0:cx1]) for (cx0, cx1) in cols]
            raw_states[st_name] = crops
            print(f"  -> {st_name}: {len(crops)} frames sizes={[c.shape[:2] for c in crops]}")

    # Compute uniform scale from reference state median height targeting 52px tall inside 64x64
    ref_hs = [c.shape[0] for c in raw_states.get(ref_state, raw_states["idle"]) if c.shape[0] > 0]
    ref_h = float(np.median(ref_hs)) if ref_hs else 100.0
    base_scale = 52.0 / ref_h
    print(f"[{name}] ref_{ref_state}_h={ref_h:.1f} -> base_scale={base_scale:.4f}")

    final_strips = {}
    for st_name, crops in raw_states.items():
        if st_name.startswith("_"):
            continue
        cells = [place_in_cell(c, base_scale, anchor_bottom=True) for c in crops]
        strip = np.concatenate(cells, axis=1)
        out_path = out_dir / f"{st_name}.png"
        Image.fromarray(strip, mode="RGBA").save(out_path)
        alphas = sorted(set(np.unique(strip[..., 3]).tolist()))
        mag = count_magenta(strip)
        final_strips[st_name] = strip
        print(f"  SAVED {out_path.name}: {strip.shape[1]}x{strip.shape[0]} alpha={alphas} magenta_px={mag}")
    return final_strips


def build_qc_sheet(all_chars):
    QC_OUT.parent.mkdir(parents=True, exist_ok=True)
    Z = 3
    rows = []
    for cname, strips in all_chars:
        for st_name in ("idle", "walk", "attack", "hit", "death"):
            rows.append((f"{cname}/{st_name}", strips[st_name]))
    max_w = max(s.shape[1] for _, s in rows) * Z + 210
    total_h = len(rows) * (CELL * Z + 16) + 20
    canvas = Image.new("RGBA", (max_w, total_h), (28, 34, 46, 255))
    draw = ImageDraw.Draw(canvas)
    y = 12
    for label, s in rows:
        draw.text((12, y + 60), label, fill=(246, 239, 217, 255))
        n = s.shape[1] // CELL
        # Draw checkerboard cell guides & foot_y line
        for i in range(n):
            x0 = 200 + i * CELL * Z
            draw.rectangle([x0, y, x0 + CELL * Z - 1, y + CELL * Z - 1], outline=(70, 82, 102, 255), fill=(40, 48, 64, 255))
            draw.line([x0, y + FOOT_Y * Z, x0 + CELL * Z, y + FOOT_Y * Z], fill=(255, 190, 60, 140), width=1)
        up = Image.fromarray(s, mode="RGBA").resize((s.shape[1] * Z, CELL * Z), resample=Image.NEAREST)
        canvas.alpha_composite(up, (200, y))
        y += CELL * Z + 16
    canvas.save(QC_OUT)
    print(f"QC contact sheet saved: {QC_OUT} ({canvas.size[0]}x{canvas.size[1]})")


def main():
    mdt = process_character(
        "ma_dao_thu",
        OUT_MON,
        [
            ("mdt_idle_walk.png", [("idle", 4), ("walk", 6)]),
            ("mdt_attack.png", [("attack", 6)]),
            ("mdt_hit_death.png", [("hit", 2), ("death", 6)]),
        ],
    )
    nh = process_character(
        "nu_hiep",
        OUT_HERO,
        [
            ("nh_idle_clean.png", [("idle", 4)]),
            ("nh_walk_clean.png", [("walk", 6)]),
            ("nh_attack.png", [("attack", 6)]),
            ("nh_hit_death.png", [("hit", 2), ("death", 6)]),
        ],
        ref_state="walk",
    )
    build_qc_sheet([("ma_dao_thu", mdt), ("nu_hiep", nh)])


if __name__ == "__main__":
    main()
