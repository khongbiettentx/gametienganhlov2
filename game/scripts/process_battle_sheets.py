"""Generalized pixel-art sprite sheet extractor (nb3-pixel-craft standard).

Supports 64x64 regular units (foot_y=60, target_h=52) and 128x128 bosses (foot_y=120, target_h=106).
Reads JSON batch spec or built-in --batch presets, strips #FF00FF + Flow corner watermarks +
enclosed magenta holes, enforces binary alpha=[0, 255] & magenta_px=0, NEAREST scaling only,
uniform height per character, and outputs zoomed QC contact sheet.
"""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_RAW = ROOT / "scripts" / "raw_m3"
ARTIFACT_SCRATCH = Path(r"C:\Users\Phuongdungcoltd\.gemini\antigravity\brain\94a2b57b-c712-4805-b15d-65294b8e6cf5\scratch")


def remove_magenta(img: Image.Image) -> np.ndarray:
    rgba = np.array(img.convert("RGBA"), dtype=np.int16)
    r, g, b = rgba[..., 0], rgba[..., 1], rgba[..., 2]
    is_bg = (r > 150) & (b > 150) & (g < 115) & ((r - g) > 55) & ((b - g) > 55)
    is_watermark = (r > 215) & (b > 215) & (g > 110) & (g < 220) & (np.abs(r - b) < 28) & ((r - g) > 35) & ((b - g) > 35)
    near_mag = (r > 120) & (b > 120) & (g < 140) & (np.abs(r - b) < 48) & ((r + b) * 0.5 - g > 68)

    alpha = np.where(is_bg | is_watermark, 0, 255).astype(np.uint8)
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

    fg_lbl, n_fg = ndimage.label(alpha > 0)
    if n_fg > 0:
        counts = np.bincount(fg_lbl.ravel())
        keep = counts >= 55
        keep[0] = False
        alpha = np.where(keep[fg_lbl], 255, 0).astype(np.uint8)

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
    row_cnt = (arr[..., 3] > 0).sum(axis=1)
    row_has = row_has & (row_cnt > max(10, int(arr.shape[1] * 0.02)))
    runs = find_runs(row_has, min_gap=10, min_len=24)
    if len(runs) == expected_rows:
        return runs
    for gap in (18, 28, 40, 6, 4):
        r2 = find_runs(row_has, min_gap=gap, min_len=20)
        if len(r2) == expected_rows:
            return r2
    if expected_rows == 1:
        if runs:
            return [max(runs, key=lambda r: (arr[r[0]:r[1], :, 3] > 0).sum())]
        ys = np.where(row_has)[0]
        return [(int(ys[0]), int(ys[-1]) + 1)]
    h = arr.shape[0]
    counts = (arr[..., 3] > 0).sum(axis=1)
    mid0, mid1 = int(h * 0.25), int(h * 0.75)
    split_y = mid0 + int(np.argmin(counts[mid0:mid1]))
    top = np.where(row_has[:split_y])[0]
    bot = np.where(row_has[split_y:])[0]
    return [(int(top[0]), int(top[-1]) + 1), (int(split_y + bot[0]), int(split_y + bot[-1]) + 1)]


def segment_cols(row_arr: np.ndarray, expected_n: int):
    col_has = (row_arr[..., 3] > 0).any(axis=0)
    for gap in (2, 4, 6, 8, 12, 16, 22, 28, 36, 48):
        runs = find_runs(col_has, min_gap=gap, min_len=36)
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


def extract_frames_from_row(row_arr: np.ndarray, expected_n: int):
    """Prefer connected-component masking so overlapping horns/tails/weapons are never sliced."""
    fg = row_arr[..., 3] > 0
    total_fg = int(fg.sum())
    if total_fg == 0:
        return [np.zeros((1, 1, 4), dtype=np.uint8) for _ in range(expected_n)]

    lbl, n = ndimage.label(fg)
    if n == 0:
        return [trim_crop(row_arr[:, x0:x1]) for (x0, x1) in segment_cols(row_arr, expected_n)]

    sizes = np.bincount(lbl.ravel())
    min_major = max(600, int(total_fg * 0.04 / max(1, expected_n)))
    major = [i for i in range(1, n + 1) if sizes[i] >= min_major]

    if not major or len(major) > expected_n:
        cols = segment_cols(row_arr, expected_n)
        return [trim_crop(row_arr[:, cx0:cx1]) for (cx0, cx1) in cols]

    xs_by_id = {}
    mean_x_by_id = {}
    for bi in major:
        xs = np.where(lbl == bi)[1]
        xs_by_id[bi] = (int(xs.min()), int(xs.max()) + 1)
        mean_x_by_id[bi] = float(xs.mean())
    major.sort(key=lambda i: mean_x_by_id[i])

    # Assign small detached wisps/sparks/debris (>=55 px) to nearest major component horizontally
    owner = np.zeros(n + 1, dtype=np.int32)
    for k, bi in enumerate(major, 1):
        owner[bi] = k
    maj_centers = [mean_x_by_id[bi] for bi in major]
    for i in range(1, n + 1):
        if owner[i] == 0 and sizes[i] >= 55:
            cx = float(np.where(lbl == i)[1].mean())
            owner[i] = int(np.argmin([abs(cx - c) for c in maj_centers])) + 1

    if len(major) == expected_n:
        crops = []
        for k in range(1, expected_n + 1):
            comp = row_arr.copy()
            comp[owner[lbl] != k] = 0
            crops.append(trim_crop(comp))
        return crops

    # 1 <= len(major) < expected_n: allocate frame counts k_i >= 1 by component width
    widths = [max(1, xs_by_id[bi][1] - xs_by_id[bi][0]) for bi in major]
    alloc = [1] * len(major)
    rem = expected_n - len(major)
    while rem > 0:
        idx = max(range(len(major)), key=lambda i: widths[i] / alloc[i])
        alloc[idx] += 1
        rem -= 1

    crops = []
    for k, count in enumerate(alloc, 1):
        comp = row_arr.copy()
        comp[owner[lbl] != k] = 0
        if count == 1:
            crops.append(trim_crop(comp))
        else:
            sub_cols = segment_cols(comp, count)
            for (cx0, cx1) in sub_cols:
                crops.append(trim_crop(comp[:, cx0:cx1]))
    return crops


def trim_crop(crop: np.ndarray):
    ys, xs = np.where(crop[..., 3] > 0)
    if len(xs) == 0:
        return crop
    return crop[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def place_in_cell(trimmed: np.ndarray, scale: float, cell_size: int, foot_y: int) -> np.ndarray:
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
    pil = Image.fromarray(trimmed, mode="RGBA").resize((nw, nh), resample=Image.NEAREST)
    resized = np.array(pil, dtype=np.uint8)
    resized[..., 3] = np.where(resized[..., 3] >= 128, 255, 0).astype(np.uint8)
    resized[resized[..., 3] == 0, :3] = 0

    fg_lbl, n_fg = ndimage.label(resized[..., 3] > 0)
    if n_fg > 1:
        counts = np.bincount(fg_lbl.ravel())
        min_px = 6 if cell_size <= 64 else 12
        keep = counts >= min_px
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


def find_raw_file(raw_dir: Path, stem: str) -> Path:
    for ext in (".png", ".jpg", ".jpeg", ".webp"):
        p = raw_dir / f"{stem}{ext}"
        if p.exists():
            return p
    raise FileNotFoundError(f"Missing raw file for stem '{stem}' in {raw_dir}")


def process_character(name: str, out_dir: Path, file_specs, raw_dir: Path, cell_size: int = 64, ref_state: str = "idle"):
    foot_y = 60 if cell_size == 64 else int(round(cell_size * 0.9375))
    target_h = 52.0 if cell_size == 64 else round(cell_size * 0.82, 1)
    out_dir.mkdir(parents=True, exist_ok=True)
    raw_states = {}
    for stem, states in file_specs:
        src = find_raw_file(raw_dir, stem)
        arr = remove_magenta(Image.open(src))
        rows = segment_rows(arr, len(states))
        print(f"[{name}] {src.name} shape={arr.shape[:2]} rows={rows}")
        for (ry0, ry1), (st_name, n_frames) in zip(rows, states):
            row_arr = arr[ry0:ry1, :]
            crops = extract_frames_from_row(row_arr, n_frames)
            raw_states[st_name] = crops
            print(f"  -> {st_name}: {len(crops)} frames sizes={[c.shape[:2] for c in crops]}")

    ref_hs = [c.shape[0] for c in raw_states.get(ref_state, raw_states["idle"]) if c.shape[0] > 0]
    ref_h = float(np.median(ref_hs)) if ref_hs else 100.0
    base_scale = target_h / ref_h
    print(f"[{name}] cell={cell_size} ref_{ref_state}_h={ref_h:.1f} -> base_scale={base_scale:.4f}")

    # For sheets whose source images were generated at different zoomed sizes (idle vs walk/attack/hit),
    # normalize standing states (idle, walk, attack, hit) softly if they differ > 14% from target_h
    final_strips = {}
    for st_name, crops in raw_states.items():
        if st_name.startswith("_"):
            continue
        use_scale = base_scale
        if st_name in ("idle", "walk", "attack", "hit") and crops:
            med_h = float(np.median([c.shape[0] for c in crops if c.shape[0] > 0]))
            est_h = med_h * base_scale
            if est_h > target_h * 1.14 or est_h < target_h * 0.84:
                use_scale = target_h / med_h
        elif st_name == "death" and crops:
            # Match death F0 (standing stagger) to target_h so collapse stays proportional
            d0_h = float(crops[0].shape[0])
            if d0_h > 0 and (d0_h * base_scale > target_h * 1.14 or d0_h * base_scale < target_h * 0.84):
                use_scale = target_h / d0_h
        cells = [place_in_cell(c, use_scale, cell_size, foot_y) for c in crops]
        strip = np.concatenate(cells, axis=1)
        out_path = out_dir / f"{st_name}.png"
        Image.fromarray(strip, mode="RGBA").save(out_path)
        alphas = sorted(set(np.unique(strip[..., 3]).tolist()))
        mag = count_magenta(strip)
        final_strips[st_name] = strip
        print(f"  SAVED {out_path.name}: {strip.shape[1]}x{strip.shape[0]} alpha={alphas} magenta_px={mag}")
    return (name, cell_size, foot_y, final_strips)


def build_qc_sheet(results, out_path: Path):
    out_path.parent.mkdir(parents=True, exist_ok=True)
    rows = []
    for cname, cell_size, foot_y, strips in results:
        zoom = 3 if cell_size <= 64 else 1
        for st_name in ("idle", "walk", "attack", "hit", "death"):
            if st_name in strips:
                rows.append((f"{cname}/{st_name}", cell_size, foot_y, zoom, strips[st_name]))
    max_w = max(s.shape[1] * z for _, _, _, z, s in rows) + 230
    total_h = sum(cs * z + 14 for _, cs, _, z, _ in rows) + 20
    canvas = Image.new("RGBA", (max_w, total_h), (28, 34, 46, 255))
    draw = ImageDraw.Draw(canvas)
    y = 12
    for label, cs, foot_y, z, s in rows:
        draw.text((12, y + (cs * z) // 2 - 6), label, fill=(246, 239, 217, 255))
        n = s.shape[1] // cs
        for i in range(n):
            x0 = 215 + i * cs * z
            draw.rectangle([x0, y, x0 + cs * z - 1, y + cs * z - 1], outline=(70, 82, 102, 255), fill=(40, 48, 64, 255))
            draw.line([x0, y + foot_y * z, x0 + cs * z, y + foot_y * z], fill=(255, 190, 60, 140), width=1)
        up = Image.fromarray(s, mode="RGBA").resize((s.shape[1] * z, cs * z), resample=Image.NEAREST)
        canvas.alpha_composite(up, (215, y))
        y += cs * z + 14
    canvas.save(out_path)
    print(f"QC contact sheet saved: {out_path} ({canvas.size[0]}x{canvas.size[1]})")


PRESETS = {
    "heroes": [
        {"name": "kiem_khach", "out": "public/assets/sheets/heroes/kiem_khach", "cell": 64, "files": [["kk_idle_walk", [["idle", 4], ["walk", 6]]], ["kk_attack", [["attack", 6]]], ["kk_hit_death", [["hit", 2], ["death", 6]]]]},
        {"name": "dao_si", "out": "public/assets/sheets/heroes/dao_si", "cell": 64, "files": [["ds_idle_walk", [["idle", 4], ["walk", 6]]], ["ds_attack", [["attack", 6]]], ["ds_hit_death", [["hit", 2], ["death", 6]]]]},
        {"name": "phap_su", "out": "public/assets/sheets/heroes/phap_su", "cell": 64, "files": [["ps_idle_walk", [["idle", 4], ["walk", 6]]], ["ps_attack", [["attack", 6]]], ["ps_hit_death", [["hit", 2], ["death", 6]]]]},
        {"name": "anh_ve", "out": "public/assets/sheets/heroes/anh_ve", "cell": 64, "files": [["av_idle_walk", [["idle", 4], ["walk", 6]]], ["av_attack", [["attack", 6]]], ["av_hit_death", [["hit", 2], ["death", 6]]]]},
    ],
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--batch", help="Preset batch name")
    ap.add_argument("--config", help="Path to JSON batch config")
    ap.add_argument("--raw-dir", default=str(DEFAULT_RAW))
    ap.add_argument("--qc-out", default=None)
    args = ap.parse_args()

    raw_dir = Path(args.raw_dir)
    if args.config:
        specs = json.loads(Path(args.config).read_text(encoding="utf-8-sig"))
        qc_name = Path(args.config).stem + "_qc.png"
    elif args.batch in PRESETS:
        specs = PRESETS[args.batch]
        qc_name = f"{args.batch}_qc.png"
    else:
        raise SystemExit("Provide --batch <name> or --config <json>")

    results = []
    for sp in specs:
        res = process_character(
            sp["name"],
            ROOT / sp["out"],
            sp["files"],
            raw_dir,
            cell_size=sp.get("cell", 64),
            ref_state=sp.get("ref_state", "idle"),
        )
        results.append(res)

    qc_path = Path(args.qc_out) if args.qc_out else ARTIFACT_SCRATCH / qc_name
    build_qc_sheet(results, qc_path)


if __name__ == "__main__":
    main()
