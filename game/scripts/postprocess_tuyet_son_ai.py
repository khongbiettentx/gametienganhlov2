import os
import numpy as np
from PIL import Image

DOWNLOADS = r"C:/Users/Phuongdungcoltd/.gemini/antigravity/brain/84e98989-d866-40da-861b-bd4442e2ec4d/browser_sandbox/downloads"
GAME_ASSETS = r"d:/Downloads/project vibe code/game tu tien tieng anh/game/public/assets/maps"

BG_OUT = os.path.join(GAME_ASSETS, "backgrounds", "tuyet_son_bg.png")
TILES_OUT = os.path.join(GAME_ASSETS, "tilesets", "tuyet_son_tiles.png")
AREAS_DIR = os.path.join(GAME_ASSETS, "areas")


def mask_watermark_corner(arr, size=140):
    out = arr.copy()
    h, w = out.shape[:2]
    out[max(0, h - size):h, max(0, w - size):w] = [255, 0, 255]
    return out


def remove_magenta_bg(img_rgb, extra_glow_clean=False):
    arr = np.array(img_rgb.convert("RGB"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Distance to pure magenta (255, 0, 255)
    dist_mag = np.sqrt((255.0 - r) ** 2 + g ** 2 + (255.0 - b) ** 2)
    # Also catch purplish-pink fringe where R and B are high and G is low
    magenta_ness = np.minimum(r, b) - g

    alpha = np.full(r.shape, 255, dtype=np.uint8)
    bg_mask = (dist_mag < 95) | ((magenta_ness > 65) & (r > 130) & (b > 130))
    alpha[bg_mask] = 0

    if extra_glow_clean:
        soft_mask = (~bg_mask) & ((dist_mag < 140) | ((magenta_ness > 35) & (r > 110) & (b > 110)))
        alpha[soft_mask] = np.clip((dist_mag[soft_mask] - 95) * 4, 0, 255).astype(np.uint8)
    else:
        soft_mask = (~bg_mask) & (dist_mag < 120) & (magenta_ness > 30)
        alpha[soft_mask] = np.clip((dist_mag[soft_mask] - 95) * 8, 0, 255).astype(np.uint8)

    # Despill residual magenta tint on semi-transparent edge pixels
    edge = (alpha > 0) & (alpha < 255)
    if np.any(edge):
        max_rb = np.maximum(r[edge], b[edge])
        # Pull R and B down slightly toward G where magenta_ness > 15
        excess = np.maximum(0, np.minimum(r[edge], b[edge]) - g[edge] - 10)
        r[edge] = np.clip(r[edge] - excess * 0.7, 0, 255)
        b[edge] = np.clip(b[edge] - excess * 0.7, 0, 255)

    rgba = np.dstack([
        np.clip(r, 0, 255).astype(np.uint8),
        np.clip(g, 0, 255).astype(np.uint8),
        np.clip(b, 0, 255).astype(np.uint8),
        alpha,
    ])
    return Image.fromarray(rgba, "RGBA")


def trim_and_resize_rgba(img_rgba, target_max_dim):
    arr = np.array(img_rgba)
    alpha = arr[:, :, 3]
    ys, xs = np.where(alpha > 20)
    if len(xs) == 0 or len(ys) == 0:
        raise ValueError("Empty foreground after magenta removal!")
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    cropped = img_rgba.crop((x0, y0, x1, y1))

    w, h = cropped.size
    scale = target_max_dim / max(w, h)
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    resized = cropped.resize((nw, nh), Image.LANCZOS)

    # Clean near-zero alpha halo after Lanczos
    rarr = np.array(resized)
    rarr[rarr[:, :, 3] < 16, 3] = 0
    # Zero any residual magenta fringe pixel after Lanczos
    rmag = (rarr[:, :, 3] > 0) & (rarr[:, :, 0] > 180) & (rarr[:, :, 1] < 80) & (rarr[:, :, 2] > 180)
    rarr[rmag, 3] = 0
    # Final trim
    ys2, xs2 = np.where(rarr[:, :, 3] > 0)
    final_img = Image.fromarray(rarr, "RGBA").crop(
        (int(xs2.min()), int(ys2.min()), int(xs2.max()) + 1, int(ys2.max()) + 1)
    )
    return final_img


def verify_rgba(name, path):
    img = Image.open(path).convert("RGBA")
    arr = np.array(img)
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    mag = int(np.sum((a > 20) & (r > 180) & (g < 80) & (b > 180)))
    # Check trimmed (no completely empty border row/col)
    trimmed = bool(
        np.any(a[0, :] > 0) and np.any(a[-1, :] > 0) and np.any(a[:, 0] > 0) and np.any(a[:, -1] > 0)
    )
    print(f"[PROP] {name}: size={img.size[0]}x{img.size[1]}, alpha=[{int(a.min())}, {int(a.max())}], magenta_px={mag}, trimmed={trimmed}")


def process_bg():
    src = os.path.join(DOWNLOADS, "Gemini_Generated_Image_4.png")
    img = Image.open(src).convert("RGB")
    arr = np.array(img)
    h, w = arr.shape[:2]
    # Patch bottom-right 140x140 Gemini sparkle using adjacent left snow/ice strip
    patch_w = 140
    patch_h = 140
    arr[h - patch_h:h, w - patch_w:w] = arr[h - patch_h:h, w - 2 * patch_w:w - patch_w]
    out = Image.fromarray(arr, "RGB").resize((1280, 720), Image.LANCZOS)
    os.makedirs(os.path.dirname(BG_OUT), exist_ok=True)
    out.save(BG_OUT, "PNG")
    print(f"[BG] tuyet_son_bg.png: size={out.size[0]}x{out.size[1]}")


def process_main_props():
    src = os.path.join(DOWNLOADS, "Gemini_Generated_Image_5.png")
    arr = mask_watermark_corner(np.array(Image.open(src).convert("RGB")), size=150)
    h, w = arr.shape[:2]
    hw, hh = w // 2, h // 2

    specs = [
        ("ice_crystal.png", (0, 0, hw, hh), True, 112),
        ("pine_snow.png", (hw, 0, w, hh), True, 200),
        ("frost_altar.png", (0, hh, hw, h), True, 160),
        ("snow_lantern.png", (hw, hh, w, h), True, 108),
    ]
    os.makedirs(AREAS_DIR, exist_ok=True)
    for fname, (x0, y0, x1, y1), glow, dim in specs:
        sub = Image.fromarray(arr[y0:y1, x0:x1], "RGB")
        rgba = remove_magenta_bg(sub, extra_glow_clean=glow)
        out = trim_and_resize_rgba(rgba, dim)
        out_path = os.path.join(AREAS_DIR, fname)
        out.save(out_path, "PNG")
        verify_rgba(fname, out_path)


def process_detail_props():
    src = os.path.join(DOWNLOADS, "Gemini_Generated_Image_7.png")
    arr = mask_watermark_corner(np.array(Image.open(src).convert("RGB")), size=150)
    h, w = arr.shape[:2]
    hw = w // 2

    specs = [
        ("frost_rock.png", (0, 0, hw, h), False, 92),
        ("frozen_bush.png", (hw, 0, w, h), False, 84),
    ]
    for fname, (x0, y0, x1, y1), glow, dim in specs:
        sub = Image.fromarray(arr[y0:y1, x0:x1], "RGB")
        rgba = remove_magenta_bg(sub, extra_glow_clean=glow)
        out = trim_and_resize_rgba(rgba, dim)
        out_path = os.path.join(AREAS_DIR, fname)
        out.save(out_path, "PNG")
        verify_rgba(fname, out_path)


def process_tileset():
    src = os.path.join(DOWNLOADS, "Gemini_Generated_Image_6.png")
    arr = mask_watermark_corner(np.array(Image.open(src).convert("RGB")), size=150)
    h, w = arr.shape[:2]

    # Detect non-magenta bounding boxes in 6 horizontal slices
    sheet = Image.new("RGBA", (32 * 6, 32), (0, 0, 0, 0))
    for i in range(6):
        sx0 = (i * w) // 6
        sx1 = ((i + 1) * w) // 6
        sl = arr[:, sx0:sx1]
        r, g, b = sl[:, :, 0].astype(np.float32), sl[:, :, 1].astype(np.float32), sl[:, :, 2].astype(np.float32)
        dist_mag = np.sqrt((255.0 - r) ** 2 + g ** 2 + (255.0 - b) ** 2)
        fg = dist_mag > 110
        ys, xs = np.where(fg)
        x0, x1 = int(xs.min()), int(xs.max()) + 1
        y0, y1 = int(ys.min()), int(ys.max()) + 1

        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        half = min((x1 - x0) // 2, (y1 - y0) // 2) - 20
        crop_rgb = Image.fromarray(sl[cy - half:cy + half, cx - half:cx + half], "RGB")
        if i == 5:
            # Tile 5 is tufted snow top-edge border; keep transparent top if magenta appears
            tile_rgba = remove_magenta_bg(crop_rgb, extra_glow_clean=False).resize((32, 32), Image.LANCZOS)
        else:
            tile_rgba = crop_rgb.convert("RGBA").resize((32, 32), Image.LANCZOS)
        sheet.paste(tile_rgba, (i * 32, 0))

    os.makedirs(os.path.dirname(TILES_OUT), exist_ok=True)
    sheet.save(TILES_OUT, "PNG")
    sarr = np.array(sheet)
    mag = int(np.sum((sarr[:, :, 3] > 20) & (sarr[:, :, 0] > 180) & (sarr[:, :, 1] < 80) & (sarr[:, :, 2] > 180)))
    print(f"[TILESET] tuyet_son_tiles.png: size={sheet.size[0]}x{sheet.size[1]}, tile=32x32, magenta_px={mag}")


if __name__ == "__main__":
    process_bg()
    process_main_props()
    process_detail_props()
    process_tileset()
