"""
Post-process Gem Gemini 2K hero spritesheets & battle portraits
following nb3-pixel-craft pipeline:
- Solid #FF00FF magenta removal (magenta_px = 0)
- Crisp alpha = [0, 255] (no blurry semi-transparent edge halo)
- Spritesheets: 256x128 RGBA (64x64/frame: 4 Idle + 4 Walk)
- Portraits: hero_2.webp .. hero_5.webp trimmed RGBA
"""
import os
import numpy as np
from PIL import Image

DOWNLOADS = r"C:/Users/Phuongdungcoltd/.gemini/antigravity/brain/3e4115de-5c84-4f26-bccb-dac295f3e155/browser_sandbox/downloads"
SHEET_SRC = os.path.join(DOWNLOADS, "upsampled_img_9240994553690479155.png")
PORTRAIT_SRC = os.path.join(DOWNLOADS, "upsampled_img_10110354815147318553.png")

OUT_SHEETS = r"d:/Downloads/project vibe code/game tu tien tieng anh/game/public/assets/characters/spritesheets"
OUT_IMAGES = r"d:/Downloads/project vibe code/game tu tien tieng anh/game/public/images"


def mask_watermark_corner(arr, size=140):
    out = arr.copy()
    h, w = out.shape[:2]
    out[max(0, h - size):h, max(0, w - size):w] = [255, 0, 255]
    return out


def remove_magenta_bg(img_rgb, crisp_binary=False):
    arr = np.array(img_rgb.convert("RGB"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    dist_mag = np.sqrt((255.0 - r) ** 2 + g ** 2 + (255.0 - b) ** 2)
    magenta_ness = np.minimum(r, b) - g

    alpha = np.full(r.shape, 255, dtype=np.uint8)
    bg_mask = (dist_mag < 110) | ((magenta_ness > 60) & (r > 130) & (b > 130))
    alpha[bg_mask] = 0

    if not crisp_binary:
        soft_mask = (~bg_mask) & (dist_mag < 140) & (magenta_ness > 30)
        alpha[soft_mask] = np.clip((dist_mag[soft_mask] - 110) * 8, 0, 255).astype(np.uint8)
    else:
        soft_mask = (~bg_mask) & (dist_mag < 130) & (magenta_ness > 40)
        alpha[soft_mask] = 0

    # Neutralize magenta spill on remaining edge pixels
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


def clean_cell_rgba(cell_rgba, crisp_binary=False):
    arr = np.array(cell_rgba)
    if crisp_binary:
        arr[:, :, 3] = np.where(arr[:, :, 3] >= 128, 255, 0).astype(np.uint8)
    else:
        arr[arr[:, :, 3] < 16, 3] = 0
    rmag = (arr[:, :, 3] > 0) & (arr[:, :, 0] > 180) & (arr[:, :, 1] < 80) & (arr[:, :, 2] > 180)
    arr[rmag, 3] = 0
    return Image.fromarray(arr, "RGBA")


def verify_rgba(tag, name, path, check_trimmed=True):
    img = Image.open(path).convert("RGBA")
    arr = np.array(img)
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    mag = int(np.sum((a > 20) & (r > 180) & (g < 80) & (b > 180)))
    trimmed = bool(
        np.any(a[0, :] > 0) and np.any(a[-1, :] > 0) and np.any(a[:, 0] > 0) and np.any(a[:, -1] > 0)
    )
    print(f"[{tag}] {name}: size={img.size[0]}x{img.size[1]}, alpha=[{int(a.min())}, {int(a.max())}], magenta_px={mag}, trimmed={trimmed if check_trimmed else 'grid'}")


def process_spritesheets():
    raw = Image.open(SHEET_SRC).convert("RGB")
    arr = np.array(raw)
    h, w = arr.shape[:2]
    # Remove only the Gemini watermark star in the very bottom-right corner
    arr[h - 90:h, w - 90:w] = [255, 0, 255]
    clean_full = remove_magenta_bg(Image.fromarray(arr), crisp_binary=True)

    heroes = [
        ("dao_si_sheet.png", 0),
        ("nu_hiep_sheet.png", 2),
        ("phap_su_sheet.png", 4),
        ("anh_ve_sheet.png", 6),
    ]
    cw = w / 4.0
    rh = h / 8.0

    for fname, start_row in heroes:
        sheet = Image.new("RGBA", (256, 128), (0, 0, 0, 0))
        # First pass: collect frame crops to compute uniform scale per hero
        crops = []
        max_dim = 1
        for local_r in range(2):
            r_idx = start_row + local_r
            for c_idx in range(4):
                x0 = int(round(c_idx * cw))
                x1 = int(round((c_idx + 1) * cw))
                y0 = int(round(r_idx * rh))
                y1 = int(round((r_idx + 1) * rh))
                cell = clean_full.crop((x0, y0, x1, y1))
                carr = np.array(cell)
                ys, xs = np.where(carr[:, :, 3] > 0)
                if len(xs) == 0 or len(ys) == 0:
                    crops.append(None)
                    continue
                cropped = cell.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
                max_dim = max(max_dim, cropped.size[0], cropped.size[1])
                crops.append(cropped)

        scale = 54.0 / max_dim
        for idx, cropped in enumerate(crops):
            if cropped is None:
                continue
            local_r = idx // 4
            c_idx = idx % 4
            nw = max(1, int(round(cropped.size[0] * scale)))
            nh = max(1, int(round(cropped.size[1] * scale)))
            resized = cropped.resize((nw, nh), Image.NEAREST)
            resized = clean_cell_rgba(resized, crisp_binary=True)
            px = c_idx * 64 + (64 - nw) // 2
            py = local_r * 64 + (61 - nh)  # Align feet at y=61 inside 64x64 frame
            sheet.paste(resized, (px, py), resized)

        out_path = os.path.join(OUT_SHEETS, fname)
        sheet.save(out_path, "PNG")
        verify_rgba("Sheet", fname, out_path, check_trimmed=False)


def process_portraits():
    raw = Image.open(PORTRAIT_SRC).convert("RGB")
    arr = mask_watermark_corner(np.array(raw), size=180)
    clean_full = remove_magenta_bg(Image.fromarray(arr), crisp_binary=False)
    w, h = clean_full.size

    cells = [
        ("hero_2.webp", (0, 0, w // 2, h // 2)),
        ("hero_3.webp", (w // 2, 0, w, h // 2)),
        ("hero_4.webp", (0, h // 2, w // 2, h)),
        ("hero_5.webp", (w // 2, h // 2, w, h)),
    ]
    for fname, box in cells:
        cell = clean_full.crop(box)
        carr = np.array(cell)
        ys, xs = np.where(carr[:, :, 3] > 20)
        cropped = cell.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
        cw, ch = cropped.size
        scale = 240.0 / max(cw, ch)
        nw = max(1, int(round(cw * scale)))
        nh = max(1, int(round(ch * scale)))
        resized = cropped.resize((nw, nh), Image.LANCZOS)
        resized = clean_cell_rgba(resized, crisp_binary=False)
        rarr = np.array(resized)
        ys2, xs2 = np.where(rarr[:, :, 3] > 0)
        final_img = Image.fromarray(rarr, "RGBA").crop(
            (int(xs2.min()), int(ys2.min()), int(xs2.max()) + 1, int(ys2.max()) + 1)
        )
        out_path = os.path.join(OUT_IMAGES, fname)
        final_img.save(out_path, "WEBP", lossless=True)
        verify_rgba("Portrait", fname, out_path, check_trimmed=True)


if __name__ == "__main__":
    process_spritesheets()
    process_portraits()
