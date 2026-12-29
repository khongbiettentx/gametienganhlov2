"""Hậu kỳ 5 sheet 2x2 Trúc Lâm 'Bí Mật Sau Rừng Trúc' → 27 file PNG sạch (alpha=[0,255], mag=0, half=0)."""
import argparse
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB_DIR = os.path.join(REPO_ROOT, "game", "public")
SEC_DIR = os.path.join(PUB_DIR, "assets", "maps", "truclam_secret")
NPC_DIR = os.path.join(PUB_DIR, "assets", "npc")
NPC_ANIM_DIR = os.path.join(PUB_DIR, "assets", "npc", "anim")
MON_HD_DIR = os.path.join(PUB_DIR, "assets", "monsters")
MON_TL_DIR = os.path.join(PUB_DIR, "assets", "monsters", "quai_v2", "truc_lam")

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


def build_strip_4(crop, frame_size=64, foot_y=60, kind="npc"):
    strip = np.zeros((frame_size, frame_size * 4, 4), dtype=np.uint8)
    base = fit_nearest(crop, 56 if kind == "npc" else 52, 56 if kind == "npc" else 52)
    if kind == "npc":
        cfgs = [
            (0, 1.0, 1.0, 0.0),
            (-1, 0.99, 1.02, -1.2),
            (0, 1.01, 0.99, 0.0),
            (-1, 0.99, 1.02, 1.2),
        ]
    else:
        cfgs = [
            (0, 1.0, 1.0, 0.0),
            (-3, 0.96, 1.04, -3.0),
            (0, 1.03, 0.97, 0.0),
            (-3, 0.96, 1.04, 3.0),
        ]
    for fi, (dy, sx, sy, ang) in enumerate(cfgs):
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
    p.add_argument("--structures", required=True)
    p.add_argument("--props-a", required=True)
    p.add_argument("--props-b", required=True)
    p.add_argument("--npcs", required=True)
    p.add_argument("--monsters", required=True)
    args = p.parse_args()

    bad = 0

    for crop, (fn, mw, mh) in zip(slice_quadrants(args.structures), [
        ("tl_sec_cave_nameless.png", 220, 196),
        ("tl_sec_cave_beast.png", 210, 184),
        ("tl_sec_bridge_broken.png", 184, 112),
        ("tl_sec_bridge_fixed.png", 184, 112),
    ]):
        bad += save_clean(fit_nearest(crop, mw, mh), os.path.join(SEC_DIR, fn))

    for crop, (fn, mw, mh) in zip(slice_quadrants(args.props_a), [
        ("tl_sec_bush_secret.png", 136, 112),
        ("tl_sec_pillar_off.png", 76, 128),
        ("tl_sec_pillar_on.png", 76, 128),
        ("tl_sec_spirit_tree.png", 152, 168),
    ]):
        bad += save_clean(fit_nearest(crop, mw, mh), os.path.join(SEC_DIR, fn))

    for crop, (fn, mw, mh) in zip(slice_quadrants(args.props_b), [
        ("tl_sec_waterfall_stele.png", 96, 128),
        ("tl_sec_glow_bamboo.png", 128, 148),
        ("tl_sec_rune_altar.png", 124, 116),
        ("tl_sec_ma_ngu_shard.png", 96, 112),
    ]):
        bad += save_clean(fit_nearest(crop, mw, mh), os.path.join(SEC_DIR, fn))

    for crop, stem in zip(slice_quadrants(args.npcs), [
        "tl_sec_npc_lam_duoc_su",
        "tl_sec_npc_lac_son",
        "tl_sec_npc_gac_mieu",
        "tl_sec_npc_tho_san_vuong",
    ]):
        fitted = fit_nearest(crop, 56, 56)
        bad += save_clean(place_on_canvas(fitted, 64, 64, foot_y=60), os.path.join(NPC_DIR, f"{stem}.png"))
        bad += save_clean(build_strip_4(crop, 64, 60, kind="npc"), os.path.join(NPC_ANIM_DIR, f"{stem}_anim.png"))

    mon_specs = [
        ("tl_mob_soi_truc.png", 156, 140, "02"),
        ("tl_mob_nhen_doc.png", 156, 140, "05"),
        ("tl_mob_moc_linh.png", 160, 160, "08"),
        ("boss_thanh_truc_xa_vuong.png", 220, 200, None),
    ]
    for crop, (hd_fn, mw, mh, walk_id) in zip(slice_quadrants(args.monsters), mon_specs):
        bad += save_clean(fit_nearest(crop, mw, mh), os.path.join(MON_HD_DIR, hd_fn))
        if walk_id:
            bad += save_clean(build_strip_4(crop, 64, 60, kind="mob"), os.path.join(MON_TL_DIR, walk_id, "di_chuyen.png"))

    print(f"TOTAL_BAD={bad}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
