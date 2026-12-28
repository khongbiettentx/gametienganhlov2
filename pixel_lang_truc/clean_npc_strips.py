"""Clean measured-grid extraction + outer purple-rim despill for Làng Trúc NPC walk sheets.

Reads raw 4:3 2x4 sheets from pixel_lang_truc/npcs/<npc>/raw/, samples on the exact
measured virtual grid (sub-pixel phase search + 3x3 inner-core median), keys out #FF00FF
strictly (alpha 0 or 255), normalizes uniform per-sheet scale onto 64x64 cells anchored
at (cx=32, foot_y=60), applies a dedicated outer-rim purple/magenta despill pass within
<=2px of transparency, and saves 512x64 strips for tools/assemble_sheet.py.
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

BASE = r"d:\Downloads\project vibe code\game\game tu tien tieng anh\pixel_lang_truc"
GAME_ASSETS = r"d:\Downloads\project vibe code\game\game tu tien tieng anh\game\public\assets"

JOBS = [
    ("thon_truong", "S", 256),
    ("thon_truong", "E", 256),
    ("tieu_thuong", "S", 200),
    ("tieu_thuong", "E", 256),
]


def find_best_grid_offset(arr, gw, gh):
    H, W = arr.shape[:2]
    sx = W / float(gw)
    sy = H / float(gh)
    best_score = 1e18
    best_off = (0.0, 0.0)
    shifts = np.linspace(-0.45, 0.45, 19)
    for dy_frac in shifts:
        oy = dy_frac * sy
        ys1 = np.clip(np.round((np.arange(gh) + 0.34) * sy + oy).astype(int), 0, H - 1)
        ys2 = np.clip(np.round((np.arange(gh) + 0.66) * sy + oy).astype(int), 0, H - 1)
        for dx_frac in shifts:
            ox = dx_frac * sx
            xs1 = np.clip(np.round((np.arange(gw) + 0.34) * sx + ox).astype(int), 0, W - 1)
            xs2 = np.clip(np.round((np.arange(gw) + 0.66) * sx + ox).astype(int), 0, W - 1)
            a = arr[np.ix_(ys1, xs1)].astype(np.float32)
            b = arr[np.ix_(ys2, xs2)].astype(np.float32)
            c = arr[np.ix_(ys1, xs2)].astype(np.float32)
            d = arr[np.ix_(ys2, xs1)].astype(np.float32)
            score = float((np.abs(a - b) + np.abs(c - d)).mean())
            if score < best_score:
                best_score = score
                best_off = (ox, oy)
    return best_off, best_score


def sample_exact_grid(img_path, gw):
    im = Image.open(img_path).convert("RGB")
    arr = np.asarray(im)
    H, W = arr.shape[:2]
    gh = int(round(gw * H / float(W)))
    sx = W / float(gw)
    sy = H / float(gh)
    (ox, oy), score = find_best_grid_offset(arr, gw, gh)

    # 3x3 inner-core median rejects JPEG/bilinear edge bleed from #FF00FF backdrop
    fracs = (0.36, 0.50, 0.64)
    samples = []
    for fy in fracs:
        ys = np.clip(np.round((np.arange(gh) + fy) * sy + oy).astype(int), 0, H - 1)
        for fx in fracs:
            xs = np.clip(np.round((np.arange(gw) + fx) * sx + ox).astype(int), 0, W - 1)
            samples.append(arr[np.ix_(ys, xs)])
    grid_rgb = np.median(np.stack(samples, axis=0), axis=0).astype(np.uint8)
    return grid_rgb, (gw, gh), score


def key_out_magenta(rgb):
    r = rgb[..., 0].astype(np.int16)
    g = rgb[..., 1].astype(np.int16)
    b = rgb[..., 2].astype(np.int16)
    strong = (r > 140) & (b > 130) & (g < np.minimum(r, b) - 42)
    soft = (r > 115) & (b > 105) & (g < np.minimum(r, b) - 22) & (np.abs(r - b) < 85)

    # Flood-fill soft magenta only when connected to image border (protects interior colors)
    bg = strong.copy()
    seed = np.zeros_like(bg)
    seed[0, :] = True
    seed[-1, :] = True
    seed[:, 0] = True
    seed[:, -1] = True
    labeled, _ = ndi.label(soft | strong)
    border_labels = np.unique(labeled[seed])
    border_labels = border_labels[border_labels > 0]
    bg |= np.isin(labeled, border_labels)

    rgba = np.zeros((rgb.shape[0], rgb.shape[1], 4), dtype=np.uint8)
    rgba[..., :3] = rgb
    rgba[..., 3] = np.where(bg, 0, 255).astype(np.uint8)
    return rgba


def despill_outer_rim(rgba):
    """Neutralize purple/magenta fringe strictly on opaque pixels <=2px from alpha==0."""
    out = rgba.copy()
    fg = out[..., 3] > 0
    if not fg.any():
        return out, 0
    # Distance to nearest transparent pixel
    dist = ndi.distance_transform_edt(fg)
    rim = fg & (dist <= 2.2)

    r = out[..., 0].astype(np.int16)
    g = out[..., 1].astype(np.int16)
    b = out[..., 2].astype(np.int16)

    # Detect magenta/purple bias on rim (strictly avoids green eyes, brown cloth, warm skin)
    mag_rim = rim & (((r - g > 14) & (b - g > 10)) | ((b > g + 12) & (r > g + 8)))
    # Also catch very dark violet outlines pushed slightly purple by #FF00FF bleed
    dark_violet = rim & (b > g + 8) & (r > g + 6) & (np.maximum(r, np.maximum(g, b)) < 110)
    fix = mag_rim | dark_violet

    fixed_count = int(fix.sum())
    if fixed_count > 0:
        r_new = np.minimum(r[fix], (g[fix].astype(np.float32) * 1.15 + 14).astype(np.int16))
        b_new = np.minimum(b[fix], g[fix] + 4)
        out[fix, 0] = np.clip(r_new, 0, 255).astype(np.uint8)
        out[fix, 2] = np.clip(b_new, 0, 255).astype(np.uint8)
    # Force pure RGB=0 on transparent pixels
    out[~fg] = 0
    return out, fixed_count


def count_purple_rim(rgba):
    fg = rgba[..., 3] > 0
    if not fg.any():
        return 0
    dist = ndi.distance_transform_edt(fg)
    rim = fg & (dist <= 2.2)
    r = rgba[..., 0].astype(np.int16)
    g = rgba[..., 1].astype(np.int16)
    b = rgba[..., 2].astype(np.int16)
    bad = rim & (((r - g > 14) & (b - g > 10)) | ((b > g + 12) & (r > g + 8)))
    return int(bad.sum())


def prune_slivers(slot_rgba, min_area=12):
    fg = slot_rgba[..., 3] > 0
    lb, n = ndi.label(fg, np.ones((3, 3)))
    if n <= 1:
        return slot_rgba
    out = slot_rgba.copy()
    for i in range(1, n + 1):
        comp = lb == i
        area = int(comp.sum())
        if area < min_area:
            out[comp] = 0
    return out


def process_sheet(npc, direction, gw, target_h=57):
    raw_path = os.path.join(BASE, "npcs", npc, "raw", f"walk_{direction}_2x4.png")
    out_dir = os.path.join(BASE, "npcs", npc, "strips")
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, f"{npc}_{direction}.png")

    grid_rgb, (gw, gh), score = sample_exact_grid(raw_path, gw)
    rgba = key_out_magenta(grid_rgb)
    # Despill once at native virtual grid scale before slicing/scaling
    rgba, fixed_pre = despill_outer_rim(rgba)

    # Slice into 2x4 slots
    cw = gw / 4.0
    ch = gh / 2.0
    slots = []
    heights = []
    for row in range(2):
        for col in range(4):
            x0, x1 = int(round(col * cw)), int(round((col + 1) * cw))
            y0, y1 = int(round(row * ch)), int(round((row + 1) * ch))
            sl = prune_slivers(rgba[y0:y1, x0:x1])
            ys, xs = np.where(sl[..., 3] > 0)
            if len(ys) == 0:
                slots.append(None)
                continue
            crop = sl[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            slots.append(crop)
            heights.append(crop.shape[0])

    # Uniform scale across all 8 frames so natural walk bob is preserved!
    med_h = float(np.median(heights))
    # Cap height so even tallest frame stays <= 59px inside 64x64 cell (foot_y=60 -> y0>=1..2)
    max_h = float(np.max(heights))
    scale = min(target_h / med_h, 58.0 / max_h)

    strip = Image.new("RGBA", (64 * 8, 64), (0, 0, 0, 0))
    frame_info = []
    fixed_post_total = 0
    bad_rim_total = 0
    for i, crop in enumerate(slots):
        if crop is None:
            continue
        sh, sw = crop.shape[:2]
        nw = max(1, int(round(sw * scale)))
        nh = max(1, int(round(sh * scale)))
        im_crop = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.NEAREST)
        arr_c = np.asarray(im_crop)
        arr_c, fp = despill_outer_rim(arr_c)
        fixed_post_total += fp
        bad_rim_total += count_purple_rim(arr_c)

        # Place bottom-centered at (cx=32, foot_y=60)
        tile = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
        px = 32 - nw // 2
        py = 60 - nh
        if py < 1:
            py = 1
        tile.alpha_composite(Image.fromarray(arr_c, "RGBA"), (px, py))
        strip.paste(tile, (i * 64, 0))
        frame_info.append((i, nw, nh, py, py + nh))

    arr_s = np.asarray(strip)
    alphas = sorted(set(int(v) for v in np.unique(arr_s[..., 3])))
    strip.save(out_path)
    print(
        f"[{npc} {direction}] grid=({gw}x{gh}) var={score:.2f} med_h={med_h:.1f} scale={scale:.3f} "
        f"despill_pre={fixed_pre} despill_post={fixed_post_total} purple_rim_left={bad_rim_total} alpha={alphas}"
    )
    print("  frames:", [(f[0], f"{f[1]}x{f[2]}", f"y={f[3]}..{f[4]}") for f in frame_info])


def build_preview():
    tt = Image.open(os.path.join(BASE, "npcs", "thon_truong", "thon_truong_walk_4dir.png")).convert("RGBA")
    th = Image.open(os.path.join(BASE, "npcs", "tieu_thuong", "tieu_thuong_walk_4dir.png")).convert("RGBA")
    hero = Image.open(os.path.join(GAME_ASSETS, "characters", "spritesheets", "kiem_khach_sheet.png")).convert("RGBA").crop((0, 0, 64, 64))

    S = 3
    pad = 20
    W = 512 * S + pad * 2
    row_h = 64 * S + 26
    H = 60 + row_h * 7 + 20
    arr = np.zeros((H, W, 4), dtype=np.uint8)
    yy, xx = np.indices((H, W))
    mask = ((xx // 12) + (yy // 12)) % 2 == 0
    arr[mask] = (48, 52, 58, 255)
    arr[~mask] = (38, 42, 47, 255)
    board = Image.fromarray(arr, "RGBA")
    draw = ImageDraw.Draw(board)
    try:
        font = ImageFont.truetype("arial.ttf", 18)
        font_b = ImageFont.truetype("arialbd.ttf", 21)
    except Exception:
        font = ImageFont.load_default()
        font_b = font

    draw.text((pad, 14), "NPC 4-DIR CLEAN CHECK (zoom 3x, exact measured grid + purple-rim despill, N tam dung S cho 429 reset)", fill=(242, 214, 128, 255), font=font_b)
    rows = [
        ("Thon Truong - Row 0: S (real, grid 256)", tt.crop((0, 0, 512, 64))),
        ("Thon Truong - Row 1: E (real, grid 256)", tt.crop((0, 64, 512, 128))),
        ("Thon Truong - Row 3: W (flip E)", tt.crop((0, 192, 512, 256))),
        ("Tieu Thuong - Row 0: S (real, grid 200)", th.crop((0, 0, 512, 64))),
        ("Tieu Thuong - Row 1: E (real, grid 256)", th.crop((0, 64, 512, 128))),
        ("Tieu Thuong - Row 3: W (flip E)", th.crop((0, 192, 512, 256))),
    ]
    y = 56
    for lbl, strip in rows:
        draw.text((pad, y), lbl, fill=(225, 232, 238, 255), font=font)
        board.alpha_composite(strip.resize((strip.width * S, strip.height * S), Image.NEAREST), (pad, y + 22))
        y += row_h

    # Scale comparison row
    draw.text((pad, y), "Ti le 1:1 (zoom 3x): Hero (55px) vs Thon Truong S/E/W vs Tieu Thuong S/E/W", fill=(242, 214, 128, 255), font=font)
    comp = [hero, tt.crop((128, 0, 192, 64)), tt.crop((128, 64, 192, 128)), tt.crop((128, 192, 192, 256)), th.crop((128, 0, 192, 64)), th.crop((128, 64, 192, 128)), th.crop((128, 192, 192, 256))]
    cx = pad
    for spr in comp:
        board.alpha_composite(spr.resize((64 * S, 64 * S), Image.NEAREST), (cx, y + 22))
        cx += 64 * S + 18
    draw.line((pad, y + 22 + 60 * S, cx, y + 22 + 60 * S), fill=(255, 198, 86, 170), width=2)

    out_path = os.path.join(BASE, "preview", "npc_4dir_clean_3x.png")
    board.save(out_path)
    print("SAVED PREVIEW:", out_path, board.size)


def main():
    if "--preview-only" in sys.argv:
        build_preview()
        return
    for npc, d, gw in JOBS:
        process_sheet(npc, d, gw, target_h=57)
    # Temporarily copy S -> N until quota resets (4h48m) or user generates walk_N via Mode B
    for npc in ("thon_truong", "tieu_thuong"):
        s_path = os.path.join(BASE, "npcs", npc, "strips", f"{npc}_S.png")
        n_path = os.path.join(BASE, "npcs", npc, "strips", f"{npc}_N.png")
        Image.open(s_path).save(n_path)
        print(f"[{npc}] temp fallback N <- S saved at {n_path}")


if __name__ == "__main__":
    main()
