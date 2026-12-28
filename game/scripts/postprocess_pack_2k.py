import os
import numpy as np
from PIL import Image

DOWNLOADS = r"C:/Users/Phuongdungcoltd/.gemini/antigravity/brain/84e98989-d866-40da-861b-bd4442e2ec4d/browser_sandbox/downloads"
PUBLIC_ASSETS = r"d:/Downloads/project vibe code/game tu tien tieng anh/game/public/assets"

MONSTERS_DIR = os.path.join(PUBLIC_ASSETS, "monsters")
ITEMS_DIR = os.path.join(PUBLIC_ASSETS, "items")
UI_DIR = os.path.join(PUBLIC_ASSETS, "ui")


def mask_watermark_corner(arr, size=150):
    out = arr.copy()
    h, w = out.shape[:2]
    out[max(0, h - size):h, max(0, w - size):w] = [255, 0, 255]
    return out


def remove_magenta_bg(img_rgb, extra_glow_clean=False):
    arr = np.array(img_rgb.convert("RGB"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    dist_mag = np.sqrt((255.0 - r) ** 2 + g ** 2 + (255.0 - b) ** 2)
    magenta_ness = np.minimum(r, b) - g

    alpha = np.full(r.shape, 255, dtype=np.uint8)
    bg_mask = (dist_mag < 95) | ((magenta_ness > 65) & (r > 130) & (b > 130))
    alpha[bg_mask] = 0

    if extra_glow_clean:
        soft_mask = (~bg_mask) & ((dist_mag < 145) | ((magenta_ness > 35) & (r > 110) & (b > 110)))
        alpha[soft_mask] = np.clip((dist_mag[soft_mask] - 95) * 4, 0, 255).astype(np.uint8)
    else:
        soft_mask = (~bg_mask) & (dist_mag < 120) & (magenta_ness > 35)
        alpha[soft_mask] = np.clip((dist_mag[soft_mask] - 95) * 8, 0, 255).astype(np.uint8)

    edge = (alpha > 0) & (alpha < 255)
    if np.any(edge):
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
        raise ValueError("Empty foreground!")
    cropped = img_rgba.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))

    w, h = cropped.size
    scale = target_max_dim / max(w, h)
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    resized = cropped.resize((nw, nh), Image.LANCZOS)

    rarr = np.array(resized)
    rarr[rarr[:, :, 3] < 16, 3] = 0
    rmag = (rarr[:, :, 3] > 0) & (rarr[:, :, 0] > 180) & (rarr[:, :, 1] < 80) & (rarr[:, :, 2] > 180)
    rarr[rmag, 3] = 0

    ys2, xs2 = np.where(rarr[:, :, 3] > 0)
    final_img = Image.fromarray(rarr, "RGBA").crop(
        (int(xs2.min()), int(ys2.min()), int(xs2.max()) + 1, int(ys2.max()) + 1)
    )
    return final_img


def verify_rgba(tag, name, path):
    img = Image.open(path).convert("RGBA")
    arr = np.array(img)
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    mag = int(np.sum((a > 20) & (r > 180) & (g < 80) & (b > 180)))
    trimmed = bool(
        np.any(a[0, :] > 0) and np.any(a[-1, :] > 0) and np.any(a[:, 0] > 0) and np.any(a[:, -1] > 0)
    )
    print(f"[{tag}] {name}: size={img.size[0]}x{img.size[1]}, alpha=[{int(a.min())}, {int(a.max())}], magenta_px={mag}, trimmed={trimmed}")


def process_grid(src_name, rows, cols, names, out_dir, tag, target_dim, glow_flags=None):
    src = os.path.join(DOWNLOADS, src_name)
    arr = mask_watermark_corner(np.array(Image.open(src).convert("RGB")), size=150)
    h, w = arr.shape[:2]
    os.makedirs(out_dir, exist_ok=True)
    idx = 0
    for r in range(rows):
        y0, y1 = (r * h) // rows, ((r + 1) * h) // rows
        for c in range(cols):
            x0, x1 = (c * w) // cols, ((c + 1) * w) // cols
            name = names[idx]
            glow = glow_flags[idx] if glow_flags else False
            idx += 1
            sub = Image.fromarray(arr[y0:y1, x0:x1], "RGB")
            rgba = remove_magenta_bg(sub, extra_glow_clean=glow)
            out = trim_and_resize_rgba(rgba, target_dim)
            out_path = os.path.join(out_dir, f"{name}.png")
            out.save(out_path, "PNG")
            verify_rgba(tag, f"{name}.png", out_path)


def process_world_map():
    src = os.path.join(DOWNLOADS, "Gemini_Generated_Image_19.png")
    img = Image.open(src).convert("RGB")
    arr = np.array(img)
    h, w = arr.shape[:2]
    # Patch bottom-right Gemini sparkle using adjacent parchment strip
    pw, ph = 130, 130
    arr[h - ph:h, w - pw:w] = arr[h - ph:h, w - 2 * pw:w - pw]
    out = Image.fromarray(arr, "RGB").resize((1040, 585), Image.LANCZOS)
    os.makedirs(UI_DIR, exist_ok=True)
    out_path = os.path.join(UI_DIR, "world_map_scroll.png")
    out.save(out_path, "PNG")
    print(f"[UI] world_map_scroll.png: size={out.size[0]}x{out.size[1]}")


if __name__ == "__main__":
    process_grid(
        "Gemini_Generated_Image_17.png",
        2, 3,
        ["bamboo_snake", "carnivorous_plant", "scroll_spirit", "frost_wolf", "ice_golem", "demon_soldier"],
        MONSTERS_DIR,
        "MONSTER",
        112,
        [True, False, True, False, True, False],
    )
    process_grid(
        "Gemini_Generated_Image_16.png",
        2, 3,
        ["boss_truc_yeu_vuong", "boss_tang_kinh_ho_phap", "boss_bang_long", "boss_ma_long", "heaven_guard", "boss_co_ngu_than_long"],
        MONSTERS_DIR,
        "BOSS",
        156,
        [False, False, True, True, True, True],
    )
    process_grid(
        "Gemini_Generated_Image_18.png",
        2, 5,
        ["kiem", "binh_khi", "ao", "mu", "giay", "thuoc", "bi_kip", "linh_thao", "trang_suc", "khoang_thach"],
        ITEMS_DIR,
        "ITEM",
        64,
        [True, False, False, False, False, True, False, True, True, True],
    )
    process_world_map()
