"""
Post-process 5 Isometric 2.5D Wuxia Battle Arenas from Gem Gemini
following nb3-pixel-craft pipeline:
- Mask Gemini watermark corner
- Remove #FF00FF magenta background (magenta_px = 0)
- Trim & resize cleanly (alpha = [0, 255], trimmed = True)
"""
import os
import numpy as np
from PIL import Image

DOWNLOADS = r"C:/Users/Phuongdungcoltd/.gemini/antigravity/brain/3e4115de-5c84-4f26-bccb-dac295f3e155/browser_sandbox/downloads"
GRID_SRC = os.path.join(DOWNLOADS, "upsampled_img_408067169738277079.png")
THIEN_SRC = os.path.join(DOWNLOADS, "upsampled_img_16386856143504248125.png")
OUT_DIR = r"d:/Downloads/project vibe code/game tu tien tieng anh/game/public/assets/maps/arenas"
os.makedirs(OUT_DIR, exist_ok=True)


def mask_watermark_corner(arr, size=220):
    out = arr.copy()
    h, w = out.shape[:2]
    out[max(0, h - size):h, max(0, w - size):w] = [255, 0, 255]
    return out


def remove_magenta_bg(img_rgb):
    arr = np.array(img_rgb.convert("RGB"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    dist_mag = np.sqrt((255.0 - r) ** 2 + g ** 2 + (255.0 - b) ** 2)
    magenta_ness = np.minimum(r, b) - g

    alpha = np.full(r.shape, 255, dtype=np.uint8)
    bg_mask = (dist_mag < 105) | ((magenta_ness > 60) & (r > 130) & (b > 130))
    alpha[bg_mask] = 0

    soft_mask = (~bg_mask) & (dist_mag < 135) & (magenta_ness > 30)
    alpha[soft_mask] = np.clip((dist_mag[soft_mask] - 105) * 8, 0, 255).astype(np.uint8)

    edge = (alpha > 0) & (magenta_ness > 15) & (r > 100) & (b > 100)
    if np.any(edge):
        excess = np.maximum(0, np.minimum(r[edge], b[edge]) - g[edge] - 8)
        r[edge] = np.clip(r[edge] - excess * 0.85, 0, 255)
        b[edge] = np.clip(b[edge] - excess * 0.85, 0, 255)

    rgba = np.dstack([
        np.clip(r, 0, 255).astype(np.uint8),
        np.clip(g, 0, 255).astype(np.uint8),
        np.clip(b, 0, 255).astype(np.uint8),
        alpha,
    ])
    return Image.fromarray(rgba, "RGBA")


def trim_and_resize_rgba(img_rgba, target_max_dim=1020):
    arr = np.array(img_rgba)
    ys, xs = np.where(arr[:, :, 3] > 20)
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
    return Image.fromarray(rarr, "RGBA").crop(
        (int(xs2.min()), int(ys2.min()), int(xs2.max()) + 1, int(ys2.max()) + 1)
    )


def verify_rgba(name, path):
    img = Image.open(path).convert("RGBA")
    arr = np.array(img)
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    mag = int(np.sum((a > 20) & (r > 180) & (g < 80) & (b > 180)))
    trimmed = bool(
        np.any(a[0, :] > 0) and np.any(a[-1, :] > 0) and np.any(a[:, 0] > 0) and np.any(a[:, -1] > 0)
    )
    print(f"[Arena] {name}: size={img.size[0]}x{img.size[1]}, alpha=[{int(a.min())}, {int(a.max())}], magenta_px={mag}, trimmed={trimmed}")


if __name__ == "__main__":
    grid_raw = Image.open(GRID_SRC).convert("RGB")
    grid_clean = remove_magenta_bg(Image.fromarray(mask_watermark_corner(np.array(grid_raw))))
    gw, gh = grid_clean.size
    cells = [
        ("arena_truc_lam.png", (0, 0, gw // 2, gh // 2)),
        ("arena_tang_kinh_cac.png", (gw // 2, 0, gw, gh // 2)),
        ("arena_tuyet_son.png", (0, gh // 2, gw // 2, gh)),
        ("arena_ma_vuc.png", (gw // 2, gh // 2, gw, gh)),
    ]
    for fname, box in cells:
        out_path = os.path.join(OUT_DIR, fname)
        trim_and_resize_rgba(grid_clean.crop(box), target_max_dim=1020).save(out_path, "PNG")
        verify_rgba(fname, out_path)

    thien_raw = Image.open(THIEN_SRC).convert("RGB")
    thien_clean = remove_magenta_bg(Image.fromarray(mask_watermark_corner(np.array(thien_raw))))
    thien_path = os.path.join(OUT_DIR, "arena_thien_gioi.png")
    trim_and_resize_rgba(thien_clean, target_max_dim=1020).save(thien_path, "PNG")
    verify_rgba("arena_thien_gioi.png", thien_path)
