"""Slicer for World_Overhaul_Flow: 20 scenic landmarks + 8 animated 4-frame di_chuyen.png strips."""
import os
import sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from slice_flow_sheets import key_and_despill, despill_rim, extract_components, group_rows, save_scaled_prop, PUB

OUT_AREAS = os.path.join(PUB, "maps", "areas")
OUT_MOBS = os.path.join(PUB, "monsters", "quai_v2")


def slice_landmarks():
    d = os.path.join(HERE, "overhaul")
    stats = {}

    def do_sheet(fname, row_specs, min_area=300, gap=8, y_tol=110):
        im = np.asarray(Image.open(os.path.join(d, fname)).convert("RGB"))
        rgba = key_and_despill(im, ignore_corner=True)
        rows = group_rows(extract_components(rgba, min_area=min_area, gap=gap), y_tol=y_tol)
        got = [len(r) for r in rows]
        want = [len(r) for r in row_specs]
        print(f"{fname}: got rows {got}, want {want}")
        if got != want:
            H, W = rgba.shape[:2]
            for ri, spec in enumerate(row_specs):
                y0, y1 = int(H * ri / len(row_specs)), int(H * (ri + 1) / len(row_specs))
                for ci, (nm, mh) in enumerate(spec):
                    x0, x1 = int(W * ci / len(spec)), int(W * (ci + 1) / len(spec))
                    sub = rgba[y0:y1, x0:x1]
                    fg = sub[..., 3] > 0
                    if not fg.any():
                        continue
                    yy, xx = np.where(fg)
                    stats[nm] = save_scaled_prop(sub[yy.min():yy.max() + 1, xx.min():xx.max() + 1], os.path.join(OUT_AREAS, f"{nm}.png"), max_h=mh)
        else:
            for r_items, r_spec in zip(rows, row_specs):
                for it, (nm, mh) in zip(r_items, r_spec):
                    stats[nm] = save_scaled_prop(it["rgba"], os.path.join(OUT_AREAS, f"{nm}.png"), max_h=mh)

    do_sheet("landmarks_water_sheet.png", [
        [("lm_wf_mossy", 172), ("lm_wf_celestial", 176), ("lm_wf_ice", 168), ("lm_wf_lava", 172)],
        [("lm_pond_koi", 132), ("lm_rockery", 148), ("lm_bridge_stone", 122), ("lm_bridge_jade", 124)],
    ])
    do_sheet("landmarks_variety_sheet.png", [
        [("lm_tree_cliff_pine", 156), ("lm_tree_willow", 154), ("lm_tree_wind_spruce", 150), ("lm_tree_golden", 156)],
        [("lm_pergola_flower", 152), ("lm_statue_lion", 122), ("lm_gazebo", 154), ("lm_stele_lore", 124)],
        [("lm_lantern_arch", 118), ("lm_bonfire", 92), ("lm_crystal_boulder", 114), ("lm_flower_garden", 82)],
    ], min_area=350, gap=4, y_tol=120)
    return stats


def make_strip_4(frames_rgba, frame_size, out_path):
    """Anchor 4 RGBA crops into a crisp horizontal 4*S x S strip using uniform row scale & NEAREST."""
    max_h = max(f.shape[0] for f in frames_rgba)
    max_w = max(f.shape[1] for f in frames_rgba)
    target_box = frame_size - (8 if frame_size >= 128 else 6)
    foot_y = frame_size - (6 if frame_size >= 128 else 4)
    scale = min(target_box / float(max(1, max_w)), target_box / float(max(1, max_h)))

    strip = Image.new("RGBA", (frame_size * 4, frame_size), (0, 0, 0, 0))
    for i, crop in enumerate(frames_rgba[:4]):
        h, w = crop.shape[:2]
        nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
        im = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.NEAREST)
        arr = despill_rim(np.asarray(im))
        arr[..., 3] = np.where(arr[..., 3] > 127, 255, 0).astype(np.uint8)
        arr[arr[..., 3] == 0] = 0
        px = i * frame_size + (frame_size - nw) // 2
        py = max(1, foot_y - nh)
        strip.alpha_composite(Image.fromarray(arr, "RGBA"), (px, py))

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    strip.save(out_path)
    return strip.size


def slice_walk_sheet(fname, zone_key):
    src = os.path.join(HERE, "overhaul", fname)
    im = np.asarray(Image.open(src).convert("RGB"))
    rgba = key_and_despill(im, ignore_corner=True)
    rows = group_rows(extract_components(rgba, min_area=400, gap=2), y_tol=135)
    print(f"{fname}: got rows {[len(r) for r in rows]}, want [4, 4]")
    out = {}
    if len(rows) == 2 and len(rows[0]) == 4 and len(rows[1]) == 4:
        r0 = [it["rgba"] for it in rows[0]]
        r1 = [it["rgba"] for it in rows[1]]
    else:
        # Clean 2x4 grid fallback
        H, W = rgba.shape[:2]
        r0, r1 = [], []
        for c in range(4):
            x0, x1 = int(W * c / 4), int(W * (c + 1) / 4)
            for ri, bucket in ((0, r0), (1, r1)):
                y0, y1 = int(H * ri / 2), int(H * (ri + 1) / 2)
                sub = rgba[y0:y1, x0:x1]
                fg = sub[..., 3] > 0
                if not fg.any():
                    continue
                yy, xx = np.where(fg)
                bucket.append(sub[yy.min():yy.max() + 1, xx.min():xx.max() + 1])
    out[f"{zone_key}_01"] = make_strip_4(r0, 64, os.path.join(OUT_MOBS, zone_key, "01", "di_chuyen.png"))
    out[f"{zone_key}_20"] = make_strip_4(r1, 128, os.path.join(OUT_MOBS, zone_key, "20", "di_chuyen.png"))
    return out


if __name__ == "__main__":
    s = slice_landmarks()
    for fname, zk in [
        ("pmob_tk_walk_sheet.png", "tang_kinh_cac"),
        ("pmob_ts_walk_sheet.png", "tuyet_son"),
        ("pmob_mv_walk_sheet.png", "ma_vuc"),
        ("pmob_tg_walk_sheet.png", "thien_gioi"),
    ]:
        s.update(slice_walk_sheet(fname, zk))
    print(f"\nOVERHAUL SUMMARY ({len(s)} assets):", s)
