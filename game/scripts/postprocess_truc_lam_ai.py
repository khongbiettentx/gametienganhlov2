# Hậu kỳ tách nền trong suốt & cắt lưới 32x32 từ ảnh gốc AI (Trúc Lâm v2)
import os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets')
AREAS = os.path.join(ROOT, 'maps', 'areas')
TILES = os.path.join(ROOT, 'maps', 'tilesets')

PROPS_SRC = r'C:\Users\Phuongdungcoltd\.gemini\antigravity\brain\84e98989-d866-40da-861b-bd4442e2ec4d\wuxia_bamboo_props_sheet_1798351047038.jpg'
TILES_SRC = r'C:\Users\Phuongdungcoltd\.gemini\antigravity\brain\84e98989-d866-40da-861b-bd4442e2ec4d\bamboo_forest_ground_tileset_1798351102488.jpg'


def remove_magenta_bg(img_rgb):
    arr = np.array(img_rgb, dtype=np.int16)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    is_mag = (r > 130) & (b > 130) & (g < np.minimum(r, b) - 40)
    bg = is_mag.copy()

    halo = np.zeros((h, w), dtype=bool)
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        halo |= np.roll(np.roll(bg, dy, axis=0), dx, axis=1)
    halo &= ~bg
    bg |= halo & (r > g + 25) & (b > g + 25) & ((r + b) / 2 - g > 28)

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


def process_props():
    img = Image.open(PROPS_SRC).convert('RGB')
    rgba = remove_magenta_bg(img)
    W, H = rgba.size
    hw, hh = W // 2, H // 2
    specs = [
        ((0, 0, hw, hh), 'bamboo_dense.png', 195),
        ((hw, 0, W, hh), 'wooden_bridge.png', 110),
        ((0, hh, hw, H), 'spirit_herb.png', 48),
        ((hw, hh, W, H), 'bamboo_pavilion.png', 210),
    ]
    for box, name, target_h in specs:
        cell = rgba.crop(box)
        cropped = cell.crop(cell.getbbox())
        scale = target_h / cropped.height
        nw = max(1, round(cropped.width * scale))
        out = clean_resize_rgba(cropped, nw, target_h)
        out = out.crop(out.getbbox())
        dst = os.path.join(AREAS, name)
        out.save(dst, 'PNG')
        verify(dst)


def process_tiles():
    img = Image.open(TILES_SRC).convert('RGB')
    rgba = remove_magenta_bg(img)
    W, H = rgba.size
    cols = 7
    cell_w = W // cols

    # Tìm vùng dọc chung của các tile vuông (lấy theo nửa dưới để tránh nhiễu)
    bboxes = []
    for i in range(cols):
        cell = rgba.crop((i * cell_w, 0, (i + 1) * cell_w, H))
        lower = cell.crop((0, H // 2, cell.width, int(H * 0.72)))
        lb = lower.getbbox()
        full_b = cell.getbbox()
        bboxes.append((lb[0], full_b[1], lb[2], full_b[3]))
    # Cắt hình vuông tâm chuẩn (bỏ 8px rìa mỗi bên để sạch 100% viền JPEG)
    _, y0, _, y1 = bboxes[0]
    cy = (y0 + y1) // 2
    half = (y1 - y0) // 2 - 8

    sheet = Image.new('RGBA', (32 * cols, 32), (0, 0, 0, 0))
    for i in range(cols):
        cell = rgba.crop((i * cell_w, 0, (i + 1) * cell_w, H))
        x0, _, x1, _ = bboxes[i]
        cx = (x0 + x1) // 2
        if i < 6:
            sub = cell.crop((cx - half, cy - half, cx + half, cy + half))
            t = sub.resize((32, 32), Image.Resampling.LANCZOS)
            arr = np.array(t)
            arr[:, :, 3] = 255
            t = Image.fromarray(arr, 'RGBA')
        else:
            sub = cell.crop((cx - half, cy - half, cx + half, cy + half))
            t = clean_resize_rgba(sub, 32, 32)
        sheet.paste(t, (i * 32, 0))

    dst = os.path.join(TILES, 'truc_lam_tiles.png')
    sheet.save(dst, 'PNG')
    verify(dst)


if __name__ == '__main__':
    process_props()
    process_tiles()
