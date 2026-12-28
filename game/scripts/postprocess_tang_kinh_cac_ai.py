# Hậu kỳ tách nền trong suốt & cắt lưới 32x32 từ 4 ảnh Gemini 2K (Tàng Kinh Các v2)
import os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets')
AREAS = os.path.join(ROOT, 'maps', 'areas')
BGS = os.path.join(ROOT, 'maps', 'backgrounds')
TILES = os.path.join(ROOT, 'maps', 'tilesets')
DL = r'C:\Users\Phuongdungcoltd\.gemini\antigravity\brain\84e98989-d866-40da-861b-bd4442e2ec4d\browser_sandbox\downloads'

BG_SRC = os.path.join(DL, 'Gemini_Generated_Image_1.png')
MAIN_SRC = os.path.join(DL, 'Gemini_Generated_Image.png')
DETAIL_SRC = os.path.join(DL, 'Gemini_Generated_Image_2.png')
TILES_KOI_SRC = os.path.join(DL, 'Gemini_Generated_Image_3.png')


def remove_magenta_bg(img_rgb, extra_glow_clean=False):
    arr = np.array(img_rgb, dtype=np.int16)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Magenta thuần + vùng glow hồng quanh đèn lồng
    is_mag = (r > 130) & (b > 130) & (g < np.minimum(r, b) - 40)
    if extra_glow_clean:
        is_mag |= (r > 165) & (b > 145) & (g < r - 35) & (b > g + 20)
    bg = is_mag.copy()

    for _ in range(2):
        halo = np.zeros((h, w), dtype=bool)
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            halo |= np.roll(np.roll(bg, dy, axis=0), dx, axis=1)
        halo &= ~bg
        bg |= halo & (r > g + 22) & (b > g + 22) & ((r + b) / 2 - g > 24)

    edge2 = np.zeros((h, w), dtype=bool)
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        edge2 |= np.roll(np.roll(bg, dy, axis=0), dx, axis=1)
    edge2 &= ~bg
    spill = edge2 & (r > g + 10) & (b > g + 10)
    arr[spill, 0] = np.minimum(arr[spill, 0], arr[spill, 1] + 5)
    arr[spill, 2] = np.minimum(arr[spill, 2], arr[spill, 1] + 5)

    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = np.clip(arr, 0, 255).astype(np.uint8)
    rgba[:, :, 3] = np.where(bg, 0, 255).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def clean_resize_rgba(crop, nw, nh):
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    arr = np.array(resized)
    arr[:, :, 3] = np.where(arr[:, :, 3] >= 120, 255, 0).astype(np.uint8)
    arr[arr[:, :, 3] == 0, :3] = 0
    return Image.fromarray(arr, 'RGBA')


def verify(path):
    im = Image.open(path)
    arr = np.array(im.convert('RGBA'))
    alphas = sorted(set(np.unique(arr[:, :, 3]).tolist()))
    opaque = arr[:, :, 3] == 255
    r, g, b = arr[:, :, 0].astype(int), arr[:, :, 1].astype(int), arr[:, :, 2].astype(int)
    magenta = int((opaque & (r > 180) & (b > 180) & (g < 90)).sum())
    bbox = im.getbbox()
    trimmed = bbox == (0, 0, im.width, im.height)
    print(f'[verify] {os.path.basename(path)}: {im.width}x{im.height} mode={im.mode} alpha={alphas} magenta_px={magenta} trimmed={trimmed}')


def mask_watermark_corner(img_rgb):
    arr = np.array(img_rgb)
    h, w, _ = arr.shape
    arr[h - 140 :, w - 140 :] = [255, 0, 255]
    return Image.fromarray(arr, 'RGB')


def process_bg():
    img = Image.open(BG_SRC).convert('RGB')
    # Che góc phải dưới watermark bằng mảng sàn gỗ ngay bên cạnh
    w, h = img.size
    patch = img.crop((w - 260, h - 130, w - 130, h))
    img.paste(patch, (w - 130, h - 130))
    bg = img.resize((1280, 720), Image.Resampling.LANCZOS)
    dst = os.path.join(BGS, 'tang_kinh_cac_bg.png')
    bg.save(dst, 'PNG')
    verify(dst)


def extract_grid_2x2(src_path, specs):
    img = mask_watermark_corner(Image.open(src_path).convert('RGB'))
    W, H = img.size
    hw, hh = W // 2, H // 2
    for col, row, name, target_h, extra_glow in specs:
        cell = img.crop((col * hw, row * hh, (col + 1) * hw, (row + 1) * hh))
        rgba = remove_magenta_bg(cell, extra_glow_clean=extra_glow)
        cropped = rgba.crop(rgba.getbbox())
        scale = target_h / cropped.height
        nw = max(1, round(cropped.width * scale))
        out = clean_resize_rgba(cropped, nw, target_h)
        out = out.crop(out.getbbox())
        dst = os.path.join(AREAS, name)
        out.save(dst, 'PNG')
        verify(dst)


def process_tiles_and_koi():
    img = mask_watermark_corner(Image.open(TILES_KOI_SRC).convert('RGB'))
    W, H = img.size

    # Nửa dưới: cá chép koi
    koi_cell = img.crop((0, int(H * 0.48), W, H))
    koi_rgba = remove_magenta_bg(koi_cell)
    koi_crop = koi_rgba.crop(koi_rgba.getbbox())
    kh = 68
    kw = max(1, round(koi_crop.width * (kh / koi_crop.height)))
    koi_out = clean_resize_rgba(koi_crop, kw, kh)
    koi_out = koi_out.crop(koi_out.getbbox())
    koi_dst = os.path.join(AREAS, 'koi_fish.png')
    koi_out.save(koi_dst, 'PNG')
    verify(koi_dst)

    # Nửa trên: 6 tile vuông
    top_band = remove_magenta_bg(img.crop((0, 0, W, int(H * 0.50))))
    cols = 6
    cell_w = W // cols
    bboxes = []
    for i in range(cols):
        c = top_band.crop((i * cell_w, 0, (i + 1) * cell_w, top_band.height))
        bboxes.append(c.getbbox())
    _, y0, _, y1 = bboxes[0]
    cy = (y0 + y1) // 2
    half = (y1 - y0) // 2 - 20

    sheet = Image.new('RGBA', (32 * cols, 32), (0, 0, 0, 0))
    for i in range(cols):
        c = top_band.crop((i * cell_w, 0, (i + 1) * cell_w, top_band.height))
        x0, _, x1, _ = bboxes[i]
        cx = (x0 + x1) // 2
        sub = c.crop((cx - half, cy - half, cx + half, cy + half))
        t = sub.resize((32, 32), Image.Resampling.LANCZOS)
        arr = np.array(t)
        arr[:, :, 3] = 255
        t = Image.fromarray(arr, 'RGBA')
        sheet.paste(t, (i * 32, 0))

    tiles_dst = os.path.join(TILES, 'tang_kinh_cac_tiles.png')
    sheet.save(tiles_dst, 'PNG')
    verify(tiles_dst)


if __name__ == '__main__':
    process_bg()
    extract_grid_2x2(
        MAIN_SRC,
        [
            (0, 0, 'bookshelf_ancient.png', 165, False),
            (1, 0, 'reading_desk.png', 105, False),
            (0, 1, 'scroll_stand.png', 120, False),
            (1, 1, 'lotus_pad.png', 62, False),
        ],
    )
    extract_grid_2x2(
        DETAIL_SRC,
        [
            (0, 0, 'lantern_wood.png', 108, True),
            (1, 0, 'incense_burner.png', 78, True),
            (0, 1, 'book_stack.png', 60, False),
            (1, 1, 'bonsai_pot.png', 92, False),
        ],
    )
    process_tiles_and_koi()
