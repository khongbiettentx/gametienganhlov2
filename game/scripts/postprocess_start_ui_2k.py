import os
import numpy as np
from PIL import Image

DOWNLOADS = r"C:/Users/Phuongdungcoltd/.gemini/antigravity/brain/84e98989-d866-40da-861b-bd4442e2ec4d/browser_sandbox/downloads"
UI_DIR = r"d:/Downloads/project vibe code/game tu tien tieng anh/game/public/assets/ui"


def mask_watermark_corner(arr, size=150):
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
    bg_mask = (dist_mag < 95) | ((magenta_ness > 65) & (r > 130) & (b > 130))
    alpha[bg_mask] = 0

    soft_mask = (~bg_mask) & (dist_mag < 125) & (magenta_ness > 30)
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
    ys, xs = np.where(arr[:, :, 3] > 20)
    cropped = img_rgba.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    w, h = cropped.size
    scale = target_max_dim / max(w, h)
    resized = cropped.resize((max(1, int(round(w * scale))), max(1, int(round(h * scale)))), Image.LANCZOS)

    rarr = np.array(resized)
    rarr[rarr[:, :, 3] < 16, 3] = 0
    rmag = (rarr[:, :, 3] > 0) & (rarr[:, :, 0] > 180) & (rarr[:, :, 1] < 80) & (rarr[:, :, 2] > 180)
    rarr[rmag, 3] = 0
    ys2, xs2 = np.where(rarr[:, :, 3] > 0)
    return Image.fromarray(rarr, "RGBA").crop((int(xs2.min()), int(ys2.min()), int(xs2.max()) + 1, int(ys2.max()) + 1))


def process_bg(src_name, out_name):
    img = Image.open(os.path.join(DOWNLOADS, src_name)).convert("RGB")
    arr = np.array(img)
    h, w = arr.shape[:2]
    pw, ph = 140, 140
    arr[h - ph:h, w - pw:w] = arr[h - ph:h, w - 2 * pw:w - pw]
    out = Image.fromarray(arr, "RGB").resize((1280, 720), Image.LANCZOS)
    out_path = os.path.join(UI_DIR, out_name)
    out.save(out_path, "PNG")
    print(f"[BG] {out_name}: size={out.size[0]}x{out.size[1]}")


def process_ornaments():
    arr = mask_watermark_corner(np.array(Image.open(os.path.join(DOWNLOADS, "Gemini_Generated_Image_22.png")).convert("RGB")), 150)
    h, w = arr.shape[:2]
    hw = w // 2
    for fname, (x0, x1), dim in [("title_plaque.png", (0, hw), 660), ("btn_frame.png", (hw, w), 360)]:
        sub = Image.fromarray(arr[:, x0:x1], "RGB")
        out = trim_and_resize_rgba(remove_magenta_bg(sub), dim)
        out_path = os.path.join(UI_DIR, fname)
        out.save(out_path, "PNG")
        oarr = np.array(out)
        r, g, b, a = oarr[:, :, 0], oarr[:, :, 1], oarr[:, :, 2], oarr[:, :, 3]
        mag = int(np.sum((a > 20) & (r > 180) & (g < 80) & (b > 180)))
        trimmed = bool(np.any(a[0, :] > 0) and np.any(a[-1, :] > 0) and np.any(a[:, 0] > 0) and np.any(a[:, -1] > 0))
        print(f"[UI] {fname}: size={out.size[0]}x{out.size[1]}, alpha=[{int(a.min())}, {int(a.max())}], magenta_px={mag}, trimmed={trimmed}")


if __name__ == "__main__":
    os.makedirs(UI_DIR, exist_ok=True)
    process_bg("Gemini_Generated_Image_20.png", "main_menu_bg.png")
    process_bg("Gemini_Generated_Image_21.png", "char_select_bg.png")
    process_ornaments()
