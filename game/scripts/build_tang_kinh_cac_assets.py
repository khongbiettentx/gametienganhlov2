# Tạo bộ asset Tàng Kinh Các (Reading):
#  - tang_kinh_cac_bg.png    : nền 1280x720 (thư viện gỗ cổ trang ấm áp, ánh đèn vàng, gác lửng)
#  - tang_kinh_cac_tiles.png : tileset 32x32 (5 tile: sàn gỗ, sàn gỗ viền, thảm đỏ vàng, viền thảm, mép tường gỗ trên)
#  - bookshelf_ancient.png, reading_desk.png, wooden_ladder.png, scroll_stand.png : PNG nền trong suốt [0, 255]
# Chạy: python scripts/build_tang_kinh_cac_assets.py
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


def add_outline(img, color='#1c120b'):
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


# ---------------- 1. Nền thư viện gỗ ấm áp 1280x720 ----------------
def build_bg():
    W, H = 1280, 720
    im = Image.new('RGB', (W, H), (36, 22, 15))
    d = ImageDraw.Draw(im)

    # Tường gỗ tầng trên & vách ấm áp
    for y in range(0, 440):
        t = y / 440
        r = int(42 + t * 24)
        g = int(26 + t * 14)
        b = int(18 + t * 8)
        d.line([(0, y), (W, y)], fill=(r, g, b))

    # Các ô cửa sổ giấy dó ánh vàng ấm ở tầng trên
    for wx in (160, 460, 760, 1060):
        d.rectangle([wx, 75, wx + 100, 210], fill=(82, 50, 28))
        d.rectangle([wx + 8, 83, wx + 92, 202], fill=(228, 178, 98))
        # Nan gỗ cửa sổ
        for gx in range(wx + 28, wx + 92, 22):
            d.line([(gx, 83), (gx, 202)], fill=(76, 46, 26), width=3)
        for gy in range(112, 202, 30):
            d.line([(wx + 8, gy), (wx + 92, gy)], fill=(76, 46, 26), width=3)
        # Ánh sáng vàng lan nhẹ xung quanh cửa sổ
        d.rectangle([wx - 6, 69, wx + 106, 74], fill=(112, 70, 38))

    # Kệ sách hậu cảnh mờ tầng trệt (y: 255..432)
    d.rectangle([0, 232, W, 248], fill=(64, 38, 22)) # lan can gác lửng
    d.rectangle([0, 248, W, 256], fill=(44, 26, 16))
    rng = random.Random(31)
    for sx in range(30, W - 30, 130):
        d.rectangle([sx, 256, sx + 110, 432], fill=(48, 28, 18))
        d.rectangle([sx + 4, 260, sx + 106, 428], fill=(32, 18, 12))
        for sy in (296, 336, 376, 412):
            d.rectangle([sx + 4, sy, sx + 106, sy + 5], fill=(74, 45, 26))
            # Sách & cuộn giấy nhỏ phía sau
            for bx in range(sx + 8, sx + 98, 9):
                if rng.random() < 0.78:
                    bh = rng.randrange(18, 28)
                    col = rng.choice([(138, 52, 42), (62, 92, 114), (168, 132, 64), (92, 114, 72), (124, 82, 48)])
                    d.rectangle([bx, sy - bh, bx + 6, sy - 1], fill=col)

    # Cột gỗ lớn cổ trang định hình nhịp không gian
    for cx in (75, 375, 675, 975, 1215):
        d.rectangle([cx - 18, 0, cx + 18, 434], fill=(66, 38, 22))
        d.rectangle([cx - 14, 0, cx - 8, 434], fill=(88, 54, 32))
        d.rectangle([cx + 10, 0, cx + 18, 434], fill=(44, 24, 14))
        d.rectangle([cx - 22, 416, cx + 22, 434], fill=(86, 78, 72)) # chân đá cột

    # Đèn lồng giấy vàng treo trên xà
    for lx in (230, 530, 830, 1130):
        d.line([(lx, 0), (lx, 42)], fill=(40, 24, 14), width=2)
        d.ellipse([lx - 18, 42, lx + 18, 86], fill=(214, 134, 44))
        d.ellipse([lx - 10, 48, lx + 10, 80], fill=(255, 222, 128))
        d.rectangle([lx - 10, 40, lx + 10, 45], fill=(60, 30, 18))
        d.rectangle([lx - 10, 83, lx + 10, 88], fill=(60, 30, 18))

    # Phần dưới y: 432..720 nền gỗ phẳng (sẽ được Tilemap 32x32 phủ lên)
    d.rectangle([0, 432, W, H], fill=(78, 48, 28))

    p = os.path.join(BGS, 'tang_kinh_cac_bg.png')
    im.save(p, 'PNG')
    print('[bg] saved', p, im.size)


# ---------------- 2. Tileset 32x32 (sàn gỗ, thảm cổ trang, viền gỗ) ----------------
def tile_wood(rng, dark_edge=False):
    t = Image.new('RGBA', (TILE, TILE))
    d = ImageDraw.Draw(t)
    d.rectangle([0, 0, TILE - 1, TILE - 1], fill=hexc('#6c4529'))
    # 2 hàng ván gỗ ngang
    for row in range(2):
        y0 = row * 16
        c = '#784e30' if row == 0 else '#6e462a'
        d.rectangle([0, y0 + 1, TILE - 1, y0 + 14], fill=hexc(c))
        d.line([(0, y0 + 1), (TILE - 1, y0 + 1)], fill=hexc('#8c5d3a'))
        d.line([(0, y0 + 15), (TILE - 1, y0 + 15)], fill=hexc('#482b18'))
        vx = 8 if row == 0 else 22
        d.line([(vx, y0 + 1), (vx, y0 + 14)], fill=hexc('#482b18'))
    for _ in range(24):
        x, y = rng.randrange(TILE), rng.randrange(TILE)
        d.point((x, y), fill=hexc(rng.choice(['#5b381f', '#835736'])))
    if dark_edge:
        d.rectangle([0, 0, TILE - 1, 5], fill=hexc('#3d2415'))
        d.line([(0, 6), (TILE - 1, 6)], fill=hexc('#9a6a44'))
    return t


def tile_carpet(rng, border=False):
    t = Image.new('RGBA', (TILE, TILE))
    d = ImageDraw.Draw(t)
    d.rectangle([0, 0, TILE - 1, TILE - 1], fill=hexc('#7e2422'))
    for _ in range(45):
        d.point((rng.randrange(TILE), rng.randrange(TILE)), fill=hexc(rng.choice(['#6b1c1a', '#8f2d2a'])))
    # Họa tiết hoa văn vàng mờ trên thảm
    d.rectangle([12, 12, 19, 19], outline=hexc('#cfa346'))
    d.point((15, 15), fill=hexc('#e6be5c'))
    if border:
        d.rectangle([0, 0, TILE - 1, 3], fill=hexc('#cfa346'))
        d.rectangle([0, TILE - 4, TILE - 1, TILE - 1], fill=hexc('#cfa346'))
        d.line([(0, 4), (TILE - 1, 4)], fill=hexc('#541514'))
        d.line([(0, TILE - 5), (TILE - 1, TILE - 5)], fill=hexc('#541514'))
    return t


def tile_wood_trim():
    t = Image.new('RGBA', (TILE, TILE))
    d = ImageDraw.Draw(t)
    d.rectangle([0, 0, TILE - 1, TILE - 1], fill=hexc('#52321d'))
    d.line([(0, 2), (TILE - 1, 2)], fill=hexc('#8c5d3a'))
    d.line([(0, TILE - 2), (TILE - 1, TILE - 2)], fill=hexc('#341e10'))
    for x in range(4, TILE, 8):
        d.rectangle([x, 10, x + 3, 21], fill=hexc('#cfa346'))
    return t


def build_tileset():
    rng = random.Random(42)
    tiles = [
        tile_wood(rng, False),   # 0 sàn gỗ
        tile_wood(rng, True),    # 1 mép sàn gỗ trên cùng
        tile_carpet(rng, False), # 2 thảm đỏ cổ trang
        tile_carpet(rng, True),  # 3 thảm viền vàng
        tile_wood_trim(),        # 4 viền gỗ trang trí
    ]
    sheet = Image.new('RGBA', (TILE * len(tiles), TILE), (0, 0, 0, 0))
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * TILE, 0))
    p = os.path.join(TILES, 'tang_kinh_cac_tiles.png')
    sheet.save(p, 'PNG')
    print('[tiles] saved', p, sheet.size, f'tile={TILE}x{TILE}')


# ---------------- 3. 4 Đạo cụ PNG nền trong suốt ----------------
def build_bookshelf():
    """Kệ bí kíp cổ (bookshelf_ancient.png)."""
    rng = random.Random(55)
    W, H = 96, 136
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Khung gỗ ngoài + mái ngang
    d.rectangle([2, 6, W - 3, H - 1], fill=hexc('#5c3820'))
    d.rectangle([0, 2, W - 1, 10], fill=hexc('#7c4c2c'))
    d.line([(0, 2), (W - 1, 2)], fill=hexc('#a36a42'))
    d.rectangle([8, 12, W - 9, H - 8], fill=hexc('#2e1a0f'))
    # 4 tầng kệ sách & cuộn kinh phát sáng nhẹ
    for sy in (40, 68, 96, 124):
        d.rectangle([6, sy, W - 7, sy + 5], fill=hexc('#845230'))
        d.line([(6, sy), (W - 7, sy)], fill=hexc('#a86e44'))
        for bx in range(11, W - 14, 8):
            if rng.random() < 0.85:
                bh = rng.randrange(16, 24)
                col = rng.choice(['#b84238', '#42789e', '#cfa346', '#5e8c54', '#9e683c'])
                d.rectangle([bx, sy - bh, bx + 6, sy - 1], fill=hexc(col))
                d.line([(bx + 1, sy - bh + 2), (bx + 4, sy - bh + 2)], fill=hexc('#f4e2a8'))
    # Bí kíp phát sáng xanh Cổ Ngữ ở tầng giữa
    d.rectangle([42, 76, 54, 95], fill=hexc('#3684a8'))
    d.rectangle([45, 80, 51, 90], fill=hexc('#9ee7ff'))
    out = add_outline(im, '#1c1008')
    out.save(os.path.join(AREAS, 'bookshelf_ancient.png'), 'PNG')


def build_reading_desk():
    """Bàn đọc Cổ Ngữ (reading_desk.png) có sách mở + nến vàng."""
    W, H = 92, 62
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Chân bàn
    for lx in (10, W - 18):
        d.rectangle([lx, 26, lx + 7, H - 1], fill=hexc('#54321c'))
        d.line([(lx + 1, 26), (lx + 1, H - 1)], fill=hexc('#7c4d2e'))
    # Thanh ngang dưới
    d.rectangle([14, 44, W - 15, 49], fill=hexc('#482b18'))
    # Mặt bàn gỗ đỏ trầm
    d.rectangle([2, 18, W - 3, 28], fill=hexc('#7d4929'))
    d.line([(2, 18), (W - 3, 18)], fill=hexc('#a66840'))
    d.line([(2, 28), (W - 3, 28)], fill=hexc('#4a2915'))
    # Cuốn sách Cổ Ngữ đang mở ở giữa bàn
    d.rectangle([26, 12, 45, 22], fill=hexc('#f2e4c4'))
    d.rectangle([46, 12, 65, 22], fill=hexc('#e6d4ae'))
    d.line([(45, 12), (45, 22)], fill=hexc('#8c6a38'))
    for ly in (15, 18):
        d.line([(30, ly), (42, ly)], fill=hexc('#4f8ec4'))
        d.line([(49, ly), (61, ly)], fill=hexc('#4f8ec4'))
    # Cây nến vàng bên trái
    d.rectangle([12, 11, 16, 18], fill=hexc('#f6e9c8'))
    d.ellipse([12, 5, 16, 11], fill=hexc('#ffbe3b'))
    d.point((14, 7), fill=hexc('#fff9d6'))
    out = add_outline(im, '#1e1108')
    out.save(os.path.join(AREAS, 'reading_desk.png'), 'PNG')


def build_wooden_ladder():
    """Thang gỗ tựa kệ (wooden_ladder.png)."""
    W, H = 40, 122
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Hai thanh dọc nghiêng nhẹ
    d.line([(10, 4), (4, H - 2)], fill=hexc('#7c4e2e'), width=5)
    d.line([(28, 4), (22, H - 2)], fill=hexc('#7c4e2e'), width=5)
    d.line([(9, 4), (3, H - 2)], fill=hexc('#a36b42'), width=2)
    d.line([(27, 4), (21, H - 2)], fill=hexc('#a36b42'), width=2)
    # Các bậc thang ngang
    for i, ry in enumerate(range(18, H - 10, 18)):
        rx = int(8 - i * 1.1)
        d.rectangle([rx, ry, rx + 20, ry + 4], fill=hexc('#945f39'))
        d.line([(rx, ry), (rx + 20, ry)], fill=hexc('#b87c4e'))
    out = add_outline(im, '#1e1108')
    out.save(os.path.join(AREAS, 'wooden_ladder.png'), 'PNG')


def build_scroll_stand():
    """Giá cuộn kinh cổ (scroll_stand.png)."""
    W, H = 56, 78
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Chân đế & 2 trụ gỗ
    d.rectangle([8, H - 10, W - 9, H - 1], fill=hexc('#5c3820'))
    d.rectangle([14, 14, 19, H - 10], fill=hexc('#6e4428'))
    d.rectangle([W - 20, 14, W - 15, H - 10], fill=hexc('#6e4428'))
    # Thanh ngang trên
    d.rectangle([6, 10, W - 7, 16], fill=hexc('#8a5734'))
    # Cuộn kinh vàng-xanh rủ xuống ở giữa
    d.rectangle([20, 16, 36, 58], fill=hexc('#efe0b8'))
    d.rectangle([20, 16, 36, 20], fill=hexc('#cfa346'))
    d.rectangle([20, 54, 36, 58], fill=hexc('#cfa346'))
    for ly in (26, 32, 38, 44):
        d.line([(24, ly), (32, ly)], fill=hexc('#3b6d96'))
    out = add_outline(im, '#1e1108')
    out.save(os.path.join(AREAS, 'scroll_stand.png'), 'PNG')


if __name__ == '__main__':
    build_bg()
    build_tileset()
    build_bookshelf()
    build_reading_desk()
    build_wooden_ladder()
    build_scroll_stand()
    print('---- KIỂM TRA ASSET TÀNG KINH CÁC ----')
    verify(os.path.join(BGS, 'tang_kinh_cac_bg.png'))
    verify(os.path.join(TILES, 'tang_kinh_cac_tiles.png'))
    for n in ('bookshelf_ancient', 'reading_desk', 'wooden_ladder', 'scroll_stand'):
        verify(os.path.join(AREAS, f'{n}.png'))
