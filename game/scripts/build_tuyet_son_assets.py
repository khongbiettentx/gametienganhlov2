# Tạo bộ asset Tuyết Sơn (Listening):
#  - tuyet_son_bg.png    : nền 1280x720 (hang băng xanh ngọc tương phản núi tuyết sáng)
#  - tuyet_son_tiles.png : tileset 32x32 (5 tile: mặt tuyết, mép tuyết trên, đường đá phủ băng, băng trong suốt, viền tuyết-đá)
#  - ice_crystal.png, pine_snow.png, frost_altar.png : PNG nền trong suốt [0, 255]
# Chạy: python scripts/build_tuyet_son_assets.py
import math
import os
import random

import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets')
AREAS = os.path.join(ROOT, 'maps', 'areas')
BGS = os.path.join(ROOT, 'maps', 'backgrounds')
TILES = os.path.join(ROOT, 'maps', 'tilesets')
for d in (AREAS, BGS, TILES):
    os.makedirs(d, exist_ok=True)

TILE = 32


def hexc(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def add_outline(img, color='#122436'):
    arr = np.array(img)
    alpha = arr[:, :, 3] >= 128
    h, w = alpha.shape
    pad = np.zeros((h + 2, w + 2), dtype=bool)
    pad[1:-1, 1:-1] = alpha
    neigh = pad[:-2, 1:-1] | pad[2:, 1:-1] | pad[1:-1, :-2] | pad[1:-1, 2:]
    edge = neigh & ~alpha
    arr[edge] = hexc(color)
    arr[:, :, 3] = np.where(alpha | edge, 255, 0)
    arr[arr[:, :, 3] == 0, :3] = 0
    out = Image.fromarray(arr, 'RGBA')
    return out.crop(out.getbbox())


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
    return im.size


# ---------------- 1. Nền hang băng & núi tuyết sáng 1280x720 ----------------
def build_bg():
    W, H = 1280, 720
    im = Image.new('RGB', (W, H), (22, 46, 68))
    d = ImageDraw.Draw(im)

    # Bầu trời núi tuyết sáng (lam ngọc -> trắng băng)
    for y in range(0, 440):
        t = y / 440
        r = int(132 + t * 92)
        g = int(192 + t * 48)
        b = int(224 + t * 24)
        d.line([(0, y), (W, y)], fill=(r, g, b))

    # Dãy núi tuyết xa sáng rực
    for x in range(0, W, 4):
        mh = 140 + int(math.sin(x * 0.0055) * 65 + math.cos(x * 0.014) * 32)
        d.rectangle([x, 432 - mh, x + 3, 432], fill=(176, 212, 232))
        d.rectangle([x, 432 - mh, x + 3, 432 - mh + 26], fill=(238, 248, 255))

    # Sương băng nhẹ chân núi
    d.rectangle([0, 385, W, 432], fill=(214, 236, 246))

    # Vòm hang băng xanh ngọc phía trên & hai bên (tạo tương phản với núi tuyết sáng)
    for x in range(0, W, 6):
        top_drop = 58 + int(math.sin(x * 0.011) * 20 + (abs(x - W / 2) / (W / 2)) ** 2 * 95)
        d.rectangle([x, 0, x + 5, top_drop], fill=(28, 72, 96))
        d.rectangle([x, max(0, top_drop - 18), x + 5, top_drop], fill=(56, 128, 152))
        # Nhũ băng rủ xuống
        if (x // 6) % 5 == 0:
            ic_len = 22 + ((x * 7) % 36)
            d.polygon([(x, top_drop), (x + 10, top_drop), (x + 5, top_drop + ic_len)], fill=(122, 214, 232))
            d.line([(x + 4, top_drop + 2), (x + 4, top_drop + ic_len - 4)], fill=(214, 248, 255))

    # Vách băng hai bên rìa hang
    for y in range(0, 434, 4):
        lw = 90 + int(math.sin(y * 0.025) * 24)
        d.rectangle([0, y, lw, y + 3], fill=(30, 76, 102))
        d.rectangle([lw - 14, y, lw, y + 3], fill=(64, 144, 168))
        rw = 90 + int(math.cos(y * 0.022) * 24)
        d.rectangle([W - rw, y, W, y + 3], fill=(30, 76, 102))
        d.rectangle([W - rw, y, W - rw + 14, y + 3], fill=(64, 144, 168))

    # Phần nền tuyết phẳng dưới y = 432
    d.rectangle([0, 432, W, H], fill=(212, 232, 244))

    p = os.path.join(BGS, 'tuyet_son_bg.png')
    im.save(p, 'PNG')
    print('[bg] saved', p, im.size)


# ---------------- 2. Tileset 32x32 ----------------
def tile_snow(rng):
    t = Image.new('RGBA', (TILE, TILE))
    d = ImageDraw.Draw(t)
    d.rectangle([0, 0, TILE - 1, TILE - 1], fill=hexc('#dcecf4'))
    for _ in range(75):
        x, y = rng.randrange(TILE), rng.randrange(TILE)
        d.point((x, y), fill=hexc(rng.choice(['#cfe3ee', '#eef8fc', '#c2d9e8'])))
    for _ in range(3):
        x, y = rng.randrange(2, TILE - 6), rng.randrange(2, TILE - 2)
        d.line([(x, y), (x + 4, y)], fill=hexc('#bdd5e5'))
    return t


def tile_snow_top_edge(rng):
    t = tile_snow(rng)
    arr = np.array(t)
    arr[:12, :, 3] = 0
    t = Image.fromarray(arr, 'RGBA')
    d = ImageDraw.Draw(t)
    for x in range(0, TILE, 2):
        hgt = rng.randrange(2, 7)
        d.line([(x, 12), (x, 12 - hgt)], fill=hexc(rng.choice(['#eef8fc', '#dcecf4'])))
    return t


def tile_stone_ice(rng):
    t = Image.new('RGBA', (TILE, TILE))
    d = ImageDraw.Draw(t)
    d.rectangle([0, 0, TILE - 1, TILE - 1], fill=hexc('#546c80'))
    for row in range(2):
        off = 0 if row == 0 else 8
        for col in range(-1, 3):
            x0, y0 = col * 16 + off, row * 16
            d.rectangle([x0 + 1, y0 + 1, x0 + 14, y0 + 14], fill=hexc('#7a94a8'))
            d.line([(x0 + 1, y0 + 1), (x0 + 14, y0 + 1)], fill=hexc('#c8e4f4'))
            d.line([(x0 + 1, y0 + 14), (x0 + 14, y0 + 14)], fill=hexc('#4d6478'))
    for _ in range(18):
        x, y = rng.randrange(TILE), rng.randrange(TILE)
        d.point((x, y), fill=hexc(rng.choice(['#a6d0e8', '#e6f5fc'])))
    return t


def tile_ice(rng):
    t = Image.new('RGBA', (TILE, TILE))
    d = ImageDraw.Draw(t)
    d.rectangle([0, 0, TILE - 1, TILE - 1], fill=hexc('#6ec4da'))
    for _ in range(50):
        d.point((rng.randrange(TILE), rng.randrange(TILE)), fill=hexc(rng.choice(['#5cb2ca', '#88d8ea'])))
    d.line([(2, 10), (12, 2)], fill=hexc('#dff9ff'), width=2)
    d.line([(16, 28), (28, 16)], fill=hexc('#c4f0fa'), width=2)
    return t


def tile_snow_border(rng):
    t = tile_snow(rng)
    d = ImageDraw.Draw(t)
    for x in range(TILE):
        if rng.random() < 0.7:
            d.rectangle([x, 0, x, 3], fill=hexc('#8ea8bc'))
            d.rectangle([x, TILE - 4, x, TILE - 1], fill=hexc('#8ea8bc'))
    return t


def build_tileset():
    rng = random.Random(61)
    tiles = [
        tile_snow(rng),          # 0 mặt tuyết
        tile_snow_top_edge(rng), # 1 mép tuyết trên cùng
        tile_stone_ice(rng),     # 2 đường đá phủ băng
        tile_ice(rng),           # 3 băng trong suốt
        tile_snow_border(rng),   # 4 viền tuyết-đá
    ]
    sheet = Image.new('RGBA', (TILE * len(tiles), TILE), (0, 0, 0, 0))
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * TILE, 0))
    p = os.path.join(TILES, 'tuyet_son_tiles.png')
    sheet.save(p, 'PNG')
    print('[tiles] saved', p, sheet.size, f'tile={TILE}x{TILE}')


# ---------------- 3. 3 Đạo cụ PNG nền trong suốt ----------------
def build_ice_crystal():
    W, H = 64, 96
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Khối tinh thể chính ở giữa + 2 nhánh hai bên
    d.polygon([(32, 4), (48, 34), (44, 90), (20, 90), (16, 34)], fill=hexc('#5cc4de'))
    d.polygon([(32, 4), (32, 90), (20, 90), (16, 34)], fill=hexc('#94e6f7'))
    d.polygon([(32, 8), (36, 34), (34, 86), (26, 86)], fill=hexc('#cff9ff'))
    # Nhánh trái
    d.polygon([(12, 38), (22, 54), (20, 92), (8, 92)], fill=hexc('#74d4ea'))
    # Nhánh phải
    d.polygon([(52, 44), (56, 92), (42, 92), (44, 58)], fill=hexc('#46a8c4'))
    out = add_outline(im, '#14384a')
    out.save(os.path.join(AREAS, 'ice_crystal.png'), 'PNG')


def build_pine_snow():
    W, H = 104, 152
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx = W // 2
    # Thân cây tùng
    d.rectangle([cx - 6, 114, cx + 6, H - 1], fill=hexc('#543824'))
    d.line([(cx - 4, 114), (cx - 4, H - 1)], fill=hexc('#765238'))
    # 4 tầng tán lá tùng xanh thẫm + lớp tuyết trắng phủ bên trên mỗi tầng
    tiers = [(cx, 6, 28, 36), (cx, 32, 36, 40), (cx, 58, 44, 42), (cx, 84, 50, 44)]
    for tx, ty, hw, th in tiers:
        d.polygon([(tx, ty), (tx + hw, ty + th), (tx - hw, ty + th)], fill=hexc('#275048'))
        d.polygon([(tx, ty), (tx, ty + th), (tx - hw, ty + th)], fill=hexc('#356a5e'))
        # Tuyết phủ trên ngọn tầng
        sh = int(th * 0.48)
        sw = int(hw * 0.52)
        d.polygon([(tx, ty), (tx + sw, ty + sh), (tx, ty + sh + 4), (tx - sw, ty + sh)], fill=hexc('#e6f5fc'))
        d.polygon([(tx, ty), (tx, ty + sh + 4), (tx - sw, ty + sh)], fill=hexc('#ffffff'))
    out = add_outline(im, '#122826')
    out.save(os.path.join(AREAS, 'pine_snow.png'), 'PNG')


def build_frost_altar():
    """Đài nghe Cổ Ngữ (frost_altar.png) có bệ đá băng + cầu âm thanh xanh ngọc phát sáng."""
    W, H = 84, 104
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx = W // 2
    # Đế đá băng 2 bậc
    d.rectangle([10, H - 14, W - 11, H - 1], fill=hexc('#546e82'))
    d.line([(10, H - 14), (W - 11, H - 14)], fill=hexc('#a6cde2'))
    d.rectangle([18, H - 26, W - 19, H - 14], fill=hexc('#66849a'))
    # Trụ đài
    d.rectangle([cx - 14, 44, cx + 14, H - 26], fill=hexc('#7494aa'))
    d.line([(cx - 12, 44), (cx - 12, H - 26)], fill=hexc('#9ec0d6'))
    d.rectangle([cx - 20, 38, cx + 20, 46], fill=hexc('#8cb2c9'))
    # Cổ ngữ phát sáng trên trụ
    for ry in (54, 66):
        d.rectangle([cx - 5, ry, cx + 5, ry + 5], fill=hexc('#72e8ff'))
    # Cầu linh âm phát sáng lơ lửng phía trên đài
    d.ellipse([cx - 14, 8, cx + 14, 36], fill=hexc('#4ec2e6'))
    d.ellipse([cx - 10, 12, cx + 10, 32], fill=hexc('#9cf0ff'))
    d.ellipse([cx - 5, 16, cx + 3, 24], fill=hexc('#ffffff'))
    out = add_outline(im, '#132838')
    out.save(os.path.join(AREAS, 'frost_altar.png'), 'PNG')


if __name__ == '__main__':
    build_bg()
    build_tileset()
    build_ice_crystal()
    build_pine_snow()
    build_frost_altar()
    print('---- KIỂM TRA ASSET TUYẾT SƠN ----')
    verify(os.path.join(BGS, 'tuyet_son_bg.png'))
    verify(os.path.join(TILES, 'tuyet_son_tiles.png'))
    for n in ('ice_crystal', 'pine_snow', 'frost_altar'):
        verify(os.path.join(AREAS, f'{n}.png'))
