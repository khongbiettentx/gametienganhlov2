"""
Post-process 5 Truc Lam v2 monsters from Gem Gemini following nb3-pixel-craft:
- Remove #FF00FF magenta background (alpha = [0, 255], magenta_px = 0, crisp pixel art)
- Slice horizontal animation strips into game/public/assets/monsters/quai_v2/truc_lam/<id>/
  * 01, 02, 05, 09: 64x64/frame -> di_chuyen (256x64), danh (256x64), trung_don (192x64), chet (256x64)
  * 20 (BOSS): 128x128/frame -> di_chuyen (512x128), danh (512x128), trung_don (384x128), chet (512x128)
- Export 4x scaled Old-vs-New comparison image for user review.
"""
import os
import numpy as np
from PIL import Image, ImageDraw

DOWNLOADS = r"C:/Users/Phuongdungcoltd/.gemini/antigravity/brain/3e4115de-5c84-4f26-bccb-dac295f3e155/browser_sandbox/downloads"
SRC_01_02 = os.path.join(DOWNLOADS, "upsampled_img_11987602584457131570.png")
SRC_05_09 = os.path.join(DOWNLOADS, "upsampled_img_11972900810127453436.png")
SRC_20 = os.path.join(DOWNLOADS, "upsampled_img_14376185209561107709.png")

MONSTERS_DIR = r"d:/Downloads/project vibe code/game tu tien tieng anh/game/public/assets/monsters"
V2_DIR = os.path.join(MONSTERS_DIR, "quai_v2", "truc_lam")
COMPARE_OUT = r"C:/Users/Phuongdungcoltd/.gemini/antigravity/brain/3e4115de-5c84-4f26-bccb-dac295f3e155/so_sanh_quai_v2_truc_lam_4x.png"


def remove_magenta_bg_crisp(img_rgb):
    arr = np.array(img_rgb.convert("RGB"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    dist_mag = np.sqrt((255.0 - r) ** 2 + g ** 2 + (255.0 - b) ** 2)
    magenta_ness = np.minimum(r, b) - g

    alpha = np.full(r.shape, 255, dtype=np.uint8)
    bg_mask = (dist_mag < 120) | ((magenta_ness > 50) & (r > 125) & (b > 125))
    alpha[bg_mask] = 0

    edge = (alpha > 0) & (magenta_ness > 15) & (r > 100) & (b > 100)
    if np.any(edge):
        excess = np.maximum(0, np.minimum(r[edge], b[edge]) - g[edge] - 8)
        r[edge] = np.clip(r[edge] - excess * 0.9, 0, 255)
        b[edge] = np.clip(b[edge] - excess * 0.9, 0, 255)

    rgba = np.dstack([
        np.clip(r, 0, 255).astype(np.uint8),
        np.clip(g, 0, 255).astype(np.uint8),
        np.clip(b, 0, 255).astype(np.uint8),
        alpha,
    ])
    return Image.fromarray(rgba, "RGBA")


def verify_strip(tag, path):
    img = Image.open(path).convert("RGBA")
    arr = np.array(img)
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    mag = int(np.sum((a > 20) & (r > 180) & (g < 80) & (b > 180)))
    print(f"[{tag}] {os.path.basename(path)}: size={img.size[0]}x{img.size[1]}, alpha=[{int(a.min())}, {int(a.max())}], magenta_px={mag}")


def extract_monster(clean_full, total_rows, start_row, mob_id, frame_size):
    out_dir = os.path.join(V2_DIR, mob_id)
    os.makedirs(out_dir, exist_ok=True)
    w, h = clean_full.size
    cw = w / 4.0
    rh = h / float(total_rows)

    strips = [
        ("di_chuyen.png", 0, 4),
        ("danh.png", 1, 4),
        ("trung_don.png", 2, 3),
        ("chet.png", 3, 4),
    ]

    # Collect all crops to compute a consistent scale per monster
    all_crops = {}
    max_dim = 1
    for fname, r_off, n_frames in strips:
        r_idx = start_row + r_off
        row_crops = []
        for c_idx in range(n_frames):
            x0, x1 = int(round(c_idx * cw)), int(round((c_idx + 1) * cw))
            y0, y1 = int(round(r_idx * rh)), int(round((r_idx + 1) * rh))
            cell = clean_full.crop((x0, y0, x1, y1))
            carr = np.array(cell)
            ys, xs = np.where(carr[:, :, 3] > 0)
            if len(xs) == 0 or len(ys) == 0:
                row_crops.append(None)
                continue
            cropped = cell.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
            max_dim = max(max_dim, cropped.size[0], cropped.size[1])
            row_crops.append(cropped)
        all_crops[fname] = row_crops

    target_inner = frame_size - 6
    scale = float(target_inner) / float(max_dim)

    for fname, _, n_frames in strips:
        strip_img = Image.new("RGBA", (frame_size * n_frames, frame_size), (0, 0, 0, 0))
        for c_idx, cropped in enumerate(all_crops[fname]):
            if cropped is None:
                continue
            nw = max(1, int(round(cropped.size[0] * scale)))
            nh = max(1, int(round(cropped.size[1] * scale)))
            resized = cropped.resize((nw, nh), Image.NEAREST)
            px = c_idx * frame_size + (frame_size - nw) // 2
            py = (frame_size - 3) - nh  # Align feet near bottom edge
            strip_img.paste(resized, (px, py), resized)
        out_path = os.path.join(out_dir, fname)
        strip_img.save(out_path, "PNG")
        verify_strip(f"quai_v2/{mob_id}", out_path)


def build_comparison_4x():
    # Compare old monsters vs new quai_v2 (zoomed 4x with NEAREST)
    rows = [
        ("01 Nhot Truc", "bamboo_snake.png", "01", 64),
        ("02 Soi Rung", "bamboo_snake.png", "02", 64),
        ("05 Nhen Truc", "carnivorous_plant.png", "05", 64),
        ("09 Son Tac", "carnivorous_plant.png", "09", 64),
        ("20 BOSS Truc Yeu Vuong", "boss_truc_yeu_vuong.png", "20", 128),
    ]
    canvas = Image.new("RGBA", (1500, 1480), (18, 24, 36, 255))
    d = ImageDraw.Draw(canvas)
    d.text((24, 16), "SO SANH QUAI TRUC LAM: BAN CU (TRAI) vs QUAI_V2 PHONG TO 4X (PHAI)", fill=(254, 240, 138, 255))

    y = 56
    for label, old_name, mob_id, fsize in rows:
        d.text((24, y + 10), label, fill=(226, 232, 240, 255))
        # Old sprite
        old_path = os.path.join(MONSTERS_DIR, old_name)
        if os.path.exists(old_path):
            old_im = Image.open(old_path).convert("RGBA")
            old_im = old_im.resize((160, 160), Image.NEAREST)
            canvas.paste(old_im, (24, y + 36), old_im)

        # New quai_v2 frame 0 of di_chuyen & frame 1 of danh zoomed 4x (capped for Boss)
        zoom = 4 if fsize == 64 else 2
        mv = Image.open(os.path.join(V2_DIR, mob_id, "di_chuyen.png")).convert("RGBA").crop((0, 0, fsize, fsize))
        ak = Image.open(os.path.join(V2_DIR, mob_id, "danh.png")).convert("RGBA").crop((fsize, 0, fsize * 2, fsize))
        mv_z = mv.resize((fsize * zoom, fsize * zoom), Image.NEAREST)
        ak_z = ak.resize((fsize * zoom, fsize * zoom), Image.NEAREST)
        canvas.paste(mv_z, (300, y + 10), mv_z)
        canvas.paste(ak_z, (620, y + 10), ak_z)
        y += max(230, fsize * zoom + 28)

    canvas.save(COMPARE_OUT, "PNG")
    print(f"Saved 4x comparison image: {COMPARE_OUT}")


if __name__ == "__main__":
    # Sheet 1: 01 & 02 (4x8)
    im1 = Image.open(SRC_01_02).convert("RGB")
    arr1 = np.array(im1)
    h1, w1 = arr1.shape[:2]
    arr1[h1 - 95:h1, w1 - 95:w1] = [255, 0, 255]
    c1 = remove_magenta_bg_crisp(Image.fromarray(arr1))
    extract_monster(c1, 8, 0, "01", 64)
    extract_monster(c1, 8, 4, "02", 64)

    # Sheet 2: 05 & 09 (4x8)
    im2 = Image.open(SRC_05_09).convert("RGB")
    arr2 = np.array(im2)
    h2, w2 = arr2.shape[:2]
    arr2[h2 - 95:h2, w2 - 95:w2] = [255, 0, 255]
    c2 = remove_magenta_bg_crisp(Image.fromarray(arr2))
    extract_monster(c2, 8, 0, "05", 64)
    extract_monster(c2, 8, 4, "09", 64)

    # Sheet 3: 20 BOSS (4x4)
    im3 = Image.open(SRC_20).convert("RGB")
    arr3 = np.array(im3)
    h3, w3 = arr3.shape[:2]
    arr3[h3 - 120:h3, w3 - 120:w3] = [255, 0, 255]
    c3 = remove_magenta_bg_crisp(Image.fromarray(arr3))
    extract_monster(c3, 4, 0, "20", 128)

    build_comparison_4x()
