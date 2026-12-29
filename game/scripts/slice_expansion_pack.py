"""Hậu kỳ gói mở rộng 4 sheet 2x2 (16 asset mới → 20 PNG chuẩn alpha=[0,255], mag=0, half=0).
Sử dụng lại key_flow_magenta, despill_rim, binarize_clean, audit_png từ build_animated_assets.py.
"""
import argparse
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB_DIR = os.path.join(REPO_ROOT, "game", "public")
VILLAGE_DIR = os.path.join(PUB_DIR, "assets", "maps", "villages")
NPC_DIR = os.path.join(PUB_DIR, "assets", "npc")
MON_HD_DIR = os.path.join(PUB_DIR, "assets", "monsters")
MON_V2_DIR = os.path.join(PUB_DIR, "assets", "monsters", "quai_v2")

sys.path.insert(0, os.path.join(REPO_ROOT, "game", "scripts"))
from build_animated_assets import key_flow_magenta, despill_rim, binarize_clean, audit_png


def slice_quadrants(raw_path):
    rgb = np.asarray(Image.open(raw_path).convert("RGB"))
    rgba = key_flow_magenta(rgb)
    h, w = rgba.shape[:2]
    boxes = [
        (0, 0, w // 2, h // 2),
        (w // 2, 0, w, h // 2),
        (0, h // 2, w // 2, h),
        (w // 2, h // 2, w, h),
    ]
    crops = []
    for idx, (x0, y0, x1, y1) in enumerate(boxes):
        sub = rgba[y0:y1, x0:x1].copy()
        fg = sub[..., 3] > 0
        lb, n = ndi.label(fg, np.ones((3, 3)))
        for i in range(1, n + 1):
            if int((lb == i).sum()) < 40:
                sub[lb == i] = 0
        fg = sub[..., 3] > 0
        if not np.any(fg):
            raise RuntimeError(f"Empty quadrant {idx} in {raw_path}")
        ys, xs = np.where(fg)
        crop = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        if crop.shape[0] < 24 or crop.shape[1] < 24:
            raise RuntimeError(f"Too small quadrant {idx} in {raw_path}: {crop.shape}")
        crops.append(crop)
    return crops


def save_clean(arr, out_path):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    clean = binarize_clean(despill_rim(arr))
    Image.fromarray(clean, "RGBA").save(out_path)
    ok, alpha_rng, mag, half = audit_png(out_path)
    print(f"SAVED {os.path.relpath(out_path, PUB_DIR)}: {clean.shape[1]}x{clean.shape[0]} -> ok={ok} alpha={alpha_rng} mag={mag} half={half}")
    return 0 if ok else 1


def fit_nearest(crop, max_w, max_h):
    sc = min(max_w / float(crop.shape[1]), max_h / float(crop.shape[0]))
    nw = max(1, int(round(crop.shape[1] * sc)))
    nh = max(1, int(round(crop.shape[0] * sc)))
    return np.asarray(Image.fromarray(crop, "RGBA").resize((nw, nh), Image.NEAREST))


def place_on_canvas(arr, cw, ch, foot_y=60):
    canvas = np.zeros((ch, cw, 4), dtype=np.uint8)
    ah, aw = arr.shape[:2]
    x0 = (cw - aw) // 2
    y0 = max(0, foot_y - ah)
    if y0 + ah > ch:
        y0 = ch - ah
    canvas[y0:y0 + ah, x0:x0 + aw] = arr
    return canvas


def build_walk_strip_4(crop, frame_size=64, foot_y=60):
    """Tạo dải 256×64 (4 khung đi tuần nhún/nghiêng sạch bằng Image.NEAREST)."""
    strip = np.zeros((frame_size, frame_size * 4, 4), dtype=np.uint8)
    base = fit_nearest(crop, 52, 52)
    configs = [
        (0, 0, 1.0, 1.0, 0.0),
        (0, -3, 0.96, 1.04, -3.0),
        (0, 0, 1.03, 0.97, 0.0),
        (0, -3, 0.96, 1.04, 3.0),
    ]
    for fi, (_dx, dy, sx, sy, ang) in enumerate(configs):
        tw = max(1, int(round(base.shape[1] * sx)))
        th = max(1, int(round(base.shape[0] * sy)))
        im = Image.fromarray(base, "RGBA").resize((tw, th), Image.NEAREST)
        if abs(ang) > 0.1:
            im = im.rotate(ang, resample=Image.NEAREST, expand=True)
        arr = np.asarray(im)
        if arr.shape[0] > frame_size - 2 or arr.shape[1] > frame_size - 2:
            arr = fit_nearest(arr, frame_size - 4, frame_size - 4)
        frame = place_on_canvas(arr, frame_size, frame_size, foot_y=max(arr.shape[0], foot_y + dy))
        strip[:, fi * frame_size:(fi + 1) * frame_size] = frame
    return strip


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--mv-tg", required=True)
    p.add_argument("--east", required=True)
    p.add_argument("--npcs", required=True)
    p.add_argument("--monsters", required=True)
    args = p.parse_args()

    bad = 0

    mv_tg_specs = [
        ("vil_mv_forge_stall.png", 240, 210),
        ("vil_mv_basalt_house.png", 240, 210),
        ("vil_tg_jade_tea.png", 240, 210),
        ("vil_tg_crane_pav.png", 240, 220),
    ]
    for crop, (fn, mw, mh) in zip(slice_quadrants(args.mv_tg), mv_tg_specs):
        bad += save_clean(fit_nearest(crop, mw, mh), os.path.join(VILLAGE_DIR, fn))

    east_specs = [
        ("vil_sm_inn.png", 250, 220),
        ("vil_tl_watermill.png", 240, 210),
        ("vil_tk_scroll_shop.png", 240, 210),
        ("vil_ts_hotspring_hut.png", 240, 210),
    ]
    for crop, (fn, mw, mh) in zip(slice_quadrants(args.east), east_specs):
        bad += save_clean(fit_nearest(crop, mw, mh), os.path.join(VILLAGE_DIR, fn))

    npc_specs = [
        "vil_npc_peddler_s.png",
        "vil_npc_scholar_s.png",
        "vil_npc_soup_vendor_s.png",
        "vil_npc_peach_maiden_s.png",
    ]
    for crop, fn in zip(slice_quadrants(args.npcs), npc_specs):
        fitted = fit_nearest(crop, 56, 56)
        canvas = place_on_canvas(fitted, 64, 64, foot_y=60)
        bad += save_clean(canvas, os.path.join(NPC_DIR, fn))

    mon_specs = [
        ("ink_slime.png", "tang_kinh_cac"),
        ("snow_yeti.png", "tuyet_son"),
        ("lava_hound.png", "ma_vuc"),
        ("cloud_kirin.png", "thien_gioi"),
    ]
    for crop, (hd_fn, zone_dir) in zip(slice_quadrants(args.monsters), mon_specs):
        bad += save_clean(fit_nearest(crop, 160, 160), os.path.join(MON_HD_DIR, hd_fn))
        strip = build_walk_strip_4(crop, frame_size=64, foot_y=60)
        bad += save_clean(strip, os.path.join(MON_V2_DIR, zone_dir, "02", "di_chuyen.png"))

    print(f"TOTAL_BAD={bad}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
