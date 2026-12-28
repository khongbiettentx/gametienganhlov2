# Nâng cấp bộ asset Trúc Lâm HD (tông màu dịu sương khói đồng bộ truc_lam_bg.png):
#  - truc_lam_tiles.png : lưới 32x32 px (7 tile), màu dịu tự nhiên, không ô vuông cứng
#  - bamboo_dense.png, wooden_bridge.png, portal_gate.png : chi tiết khối, highlight/shadow, alpha nhị phân [0, 255]
# Chạy: python scripts/build_truc_lam_assets.py
import math
import os
import random
import sys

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


def add_outline(img, color='#1b261c'):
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


def build_bg(src):
    bg = Image.open(src).convert('RGB').resize((1280, 720), Image.Resampling.LANCZOS)
    p = os.path.join(BGS, 'truc_lam_bg.png')
    bg.save(p, 'PNG')
    print('[bg] saved', p, bg.size)


# ---------------- 2. Tileset 32x32 (tông dịu sương khói đồng bộ truc_lam_bg.png) ----------------
def noise_fill(d, base, dots, rng, count=95):
    d.rectangle([0, 0, TILE - 1, TILE - 1], fill=hexc(base))
    for _ in range(count):
        x, y = rng.randrange(TILE), rng.randrange(TILE)
        d.point((x, y), fill=hexc(rng.choice(dots)))


def tile_grass(rng, flowers=False):
    t = Image.new('RGBA', (TILE, TILE))
    d = ImageDraw.Draw(t)
    # Tông xanh rêu-trúc dịu mắt (#5c7747 chủ đạo, khớp truc_lam_bg.png)
    noise_fill(d, '#5c7747', ['#536d40', '#678351', '#4c653a', '#728d5b'], rng, 120)
    # Ngọn cỏ mảnh
    for _ in range(12):
        x, y = rng.randrange(1, TILE - 1), rng.randrange(3, TILE)
        col = rng.choice(['#6f8d58', '#7a9862', '#4d663c'])
        d.line([(x, y), (x, y - 2)], fill=hexc(col))
    # Lá trúc rụng khô/xanh lác đác
    for _ in range(2):
        lx, ly = rng.randrange(3, TILE - 5), rng.randrange(3, TILE - 3)
        lc = rng.choice(['#959b62', '#7e9358'])
        d.line([(lx, ly), (lx + 3, ly - 1)], fill=hexc(lc))
    if flowers:
        for _ in range(2):
            x, y = rng.randrange(4, TILE - 4), rng.randrange(4, TILE - 4)
            c = rng.choice(['#e8ddb0', '#d8e6c8'])
            d.point([(x, y - 1), (x - 1, y), (x + 1, y), (x, y + 1)], fill=hexc(c))
            d.point((x, y), fill=hexc('#cfa852'))
    return t


def tile_dirt(rng):
    """Đất bờ chuyển tiếp giữa cỏ và đường đá (bo viền mềm bằng cỏ hai mép)."""
    t = Image.new('RGBA', (TILE, TILE))
    d = ImageDraw.Draw(t)
    noise_fill(d, '#73684c', ['#685d43', '#7f7356', '#5e553e', '#897d5e'], rng, 130)
    # Viền cỏ lưa thưa ở mép trên/dưới để chuyển tiếp mềm
    for x in range(TILE):
        if rng.random() < 0.65:
            d.point((x, 0), fill=hexc('#5c7747'))
            if rng.random() < 0.45:
                d.point((x, 1), fill=hexc('#678351'))
        if rng.random() < 0.65:
            d.point((x, TILE - 1), fill=hexc('#5c7747'))
            if rng.random() < 0.45:
                d.point((x, TILE - 2), fill=hexc('#536d40'))
    # Sỏi nhỏ & lá trúc rụng
    for _ in range(5):
        x, y = rng.randrange(2, TILE - 3), rng.randrange(4, TILE - 5)
        d.rectangle([x, y, x + 1, y], fill=hexc('#8c8678'))
    return t


def tile_stone(rng):
    """Đường đá lát cổ trang dịu màu, có vết nứt & rêu nhẹ, không kẻ lưới đen gắt."""
    t = Image.new('RGBA', (TILE, TILE))
    d = ImageDraw.Draw(t)
    d.rectangle([0, 0, TILE - 1, TILE - 1], fill=hexc('#5c6668'))
    for row in range(2):
        off = 0 if row == 0 else 8
        for col in range(-1, 3):
            x0 = col * 16 + off
            y0 = row * 16
            d.rectangle([x0 + 1, y0 + 1, x0 + 14, y0 + 14], fill=hexc('#7c868a'))
            d.line([(x0 + 1, y0 + 1), (x0 + 14, y0 + 1)], fill=hexc('#949fa2'))
            d.line([(x0 + 1, y0 + 14), (x0 + 14, y0 + 14)], fill=hexc('#656f72'))
    # Vết nứt nhỏ & rêu xanh dịu ở khe đá
    for _ in range(28):
        x, y = rng.randrange(TILE), rng.randrange(TILE)
        px = t.getpixel((x, y))
        if px[0] > 100:
            d.point((x, y), fill=hexc(rng.choice(['#727c80', '#879194', '#637856'])))
    # Rêu ở góc khe
    for (rx, ry) in [(2, 15), (17, 15), (8, 30), (24, 1)]:
        d.rectangle([rx, ry, rx + 2, ry + 1], fill=hexc('#5d7849'))
    return t


def tile_water(rng, edge=False):
    """Suối nước xanh ngọc sương khói khớp hồ thác truc_lam_bg.png."""
    t = Image.new('RGBA', (TILE, TILE))
    d = ImageDraw.Draw(t)
    noise_fill(d, '#42777c', ['#3b6c71', '#4c8489', '#38666b'], rng, 70)
    for y in range(4, TILE, 7):
        for x in range(0, TILE, 14):
            xs = (x + (y // 7) * 6) % TILE
            d.line([(xs, y), (min(TILE - 1, xs + 6), y)], fill=hexc('#7ab2b5'))
            if xs + 2 < TILE - 1:
                d.point((xs + 2, y - 1), fill=hexc('#9ad0d2'))
    if edge:
        # Bờ cỏ + đá rêu tự nhiên phía trên mặt nước
        d.rectangle([0, 0, TILE - 1, 7], fill=hexc('#5c7747'))
        for x in range(0, TILE, 2):
            d.point((x, 7), fill=hexc(rng.choice(['#4c653a', '#678351'])))
        d.line([(0, 8), (TILE - 1, 8)], fill=hexc('#4c5c4a'))
        d.line([(0, 9), (TILE - 1, 9)], fill=hexc('#9fd4d6'))
    return t


def tile_grass_top_edge(rng):
    """Mép cỏ trên cùng (nửa trên trong suốt có ngọn cỏ mờ hòa vào nền)."""
    t = tile_grass(rng)
    arr = np.array(t)
    arr[:14, :, 3] = 0
    t = Image.fromarray(arr, 'RGBA')
    d = ImageDraw.Draw(t)
    for x in range(0, TILE, 2):
        hgt = rng.randrange(3, 11)
        d.line([(x, 14), (x, 14 - hgt)], fill=hexc(rng.choice(['#5c7747', '#678351', '#536d40'])))
    return t


def build_tileset():
    rng = random.Random(17)
    tiles = [
        tile_grass(rng),
        tile_grass(rng, True),
        tile_dirt(rng),
        tile_stone(rng),
        tile_water(rng),
        tile_water(rng, True),
        tile_grass_top_edge(rng),
    ]
    sheet = Image.new('RGBA', (TILE * len(tiles), TILE), (0, 0, 0, 0))
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * TILE, 0))
    p = os.path.join(TILES, 'truc_lam_tiles.png')
    sheet.save(p, 'PNG')
    print('[tiles] saved', p, sheet.size, f'tile={TILE}x{TILE}')


# ---------------- 3. Đạo cụ HD tách lẻ ----------------
def leaf(d, x, y, ang, length, col):
    dx, dy = math.cos(ang), math.sin(ang)
    px, py = -dy, dx
    tip = (x + dx * length, y + dy * length)
    mid = (x + dx * length * 0.45, y + dy * length * 0.45)
    pts = [(x, y), (mid[0] + px * 2.4, mid[1] + py * 2.4), tip, (mid[0] - px * 2.4, mid[1] - py * 2.4)]
    d.polygon(pts, fill=hexc(col))


def build_bamboo():
    """Bụi trúc rậm HD tông xanh trúc trầm dịu, có khối highlight trái & shadow phải."""
    rng = random.Random(23)
    W, H = 122, 188
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    stalks = [(22, 42, '#416d3b'), (40, 14, '#4e7e46'), (58, 4, '#56884d'), (76, 22, '#487641'), (94, 48, '#3d6637')]
    for x0, top, base in stalks:
        d.rectangle([x0, top, x0 + 7, H - 1], fill=hexc(base))
        d.line([(x0 + 1, top), (x0 + 1, H - 1)], fill=hexc('#7ca866'))
        d.line([(x0 + 2, top), (x0 + 2, H - 1)], fill=hexc('#669454'))
        d.line([(x0 + 6, top), (x0 + 6, H - 1)], fill=hexc('#2e4d2b'))
        d.line([(x0 + 7, top), (x0 + 7, H - 1)], fill=hexc('#233c21'))
        for ny in range(top + 18, H - 4, 22):
            d.line([(x0, ny), (x0 + 7, ny)], fill=hexc('#254223'))
            d.line([(x0 + 1, ny - 1), (x0 + 6, ny - 1)], fill=hexc('#9ec07c'))
    for x0, top, _ in stalks:
        for cy in range(top + 4, top + 96, 15):
            for _ in range(4):
                side = rng.choice([-1, 1])
                ang = math.radians(rng.uniform(-32, 26)) if side > 0 else math.radians(180 + rng.uniform(-26, 32))
                col = rng.choice(['#4b7843', '#608f53', '#3b6236', '#76a364'])
                leaf(d, x0 + 3, cy + rng.randrange(-4, 5), ang, rng.randrange(13, 21), col)
    out = add_outline(im, '#172817')
    out.save(os.path.join(AREAS, 'bamboo_dense.png'), 'PNG')


def build_bridge():
    """Cầu gỗ cổ trang HD có vân gỗ, khe ván, tay vịn đổ bóng & trụ chạm."""
    W, H = 144, 78
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Mặt ván gỗ (tông gỗ nâu trầm ấm + highlight cạnh trên + khe tối)
    for i, x in enumerate(range(6, 138, 8)):
        c = '#8d6640' if i % 2 == 0 else '#7c5836'
        d.rectangle([x, 18, x + 6, 58], fill=hexc(c))
        d.line([(x + 1, 19), (x + 5, 19)], fill=hexc('#ab8054'))
        d.line([(x, 20), (x, 57)], fill=hexc('#9c7349'))
        d.line([(x + 6, 18), (x + 6, 58)], fill=hexc('#543920'))
        # Bóng đổ của tay vịn trên lên mặt ván
        d.rectangle([x, 18, x + 6, 22], fill=hexc('#5c3e24'))
    # Hai thanh tay vịn ngang
    for yb in (10, 56):
        d.rectangle([0, yb, W - 1, yb + 7], fill=hexc('#694628'))
        d.line([(0, yb + 1), (W - 1, yb + 1)], fill=hexc('#8c623d'))
        d.line([(0, yb + 7), (W - 1, yb + 7)], fill=hexc('#462d18'))
    # 3 cặp trụ cầu có mũ tròn
    for px in (4, 69, 134):
        for py_top, py_bot in [(2, 24), (50, H - 1)]:
            d.rectangle([px, py_top + 2, px + 6, py_bot], fill=hexc('#56381e'))
            d.line([(px + 1, py_top + 2), (px + 1, py_bot)], fill=hexc('#7c5534'))
            d.rectangle([px - 1, py_top, px + 7, py_top + 3], fill=hexc('#8f6540'))
    out = add_outline(im, '#24160c')
    out.save(os.path.join(AREAS, 'wooden_bridge.png'), 'PNG')


def build_portal():
    """Cổng dịch chuyển đá cổ trang HD (mái ngói cong + trụ đá rêu + cổ ngữ phát sáng)."""
    W, H = 124, 154
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 96
    # Vòng xoáy linh khí bên trong
    for r, c in [(33, '#1a385c'), (28, '#234c7e'), (22, '#2e679e'), (16, '#4fa8cf'), (10, '#8ae0f2'), (4, '#dcfaff')]:
        d.ellipse([cx - r + 4, cy - r - 18, cx + r - 4, cy + r + 18], fill=hexc(c))
    for k in range(44):
        a = k * 0.52
        rr = 4 + k * 0.68
        x = cx + math.cos(a) * rr * 0.78
        y = cy + math.sin(a) * rr * 1.38
        d.point((x, y), fill=hexc('#e8fcff'))
    # Trụ đá cổ trang hai bên có highlight, rêu & cổ ngữ phát sáng
    for x0 in (10, 92):
        d.rectangle([x0, 40, x0 + 21, H - 1], fill=hexc('#707a7e'))
        d.line([(x0 + 2, 40), (x0 + 2, H - 1)], fill=hexc('#949fa2'))
        d.line([(x0 + 20, 40), (x0 + 20, H - 1)], fill=hexc('#525b5f'))
        d.rectangle([x0 - 3, H - 13, x0 + 24, H - 1], fill=hexc('#5c666a'))
        d.line([(x0 - 3, H - 13), (x0 + 24, H - 13)], fill=hexc('#869296'))
        d.rectangle([x0 + 2, H - 10, x0 + 7, H - 7], fill=hexc('#587646')) # rêu chân cột
        for ry in range(56, H - 18, 22):
            d.rectangle([x0 + 7, ry, x0 + 14, ry + 6], fill=hexc('#66d4ec'))
            d.rectangle([x0 + 9, ry + 2, x0 + 12, ry + 4], fill=hexc('#cff9ff'))
    # Xà ngang gỗ đỏ trầm + bảng hiệu viền vàng
    d.rectangle([6, 26, W - 7, 41], fill=hexc('#7a3228'))
    d.line([(6, 27), (W - 7, 27)], fill=hexc('#a34a3a'))
    d.rectangle([32, 29, W - 33, 38], fill=hexc('#281812'))
    d.rectangle([33, 30, W - 34, 37], outline=hexc('#cfa346'))
    for x in range(40, W - 40, 8):
        d.rectangle([x, 32, x + 3, 35], fill=hexc('#e6be5c'))
    # Mái ngói cong cổ trang (2 đầu hếch nhẹ)
    d.polygon([(0, 26), (12, 8), (W - 13, 8), (W - 1, 26)], fill=hexc('#3d4650'))
    for x in range(14, W - 14, 6):
        d.line([(x, 9), (x - 2, 25)], fill=hexc('#2b333b'))
        d.line([(x + 1, 9), (x - 1, 25)], fill=hexc('#586370'))
    d.line([(12, 8), (W - 13, 8)], fill=hexc('#8c6a38'))
    d.rectangle([10, 4, 16, 8], fill=hexc('#d4a848'))
    d.rectangle([W - 17, 4, W - 11, 8], fill=hexc('#d4a848'))
    out = add_outline(im, '#141a20')
    out.save(os.path.join(AREAS, 'portal_gate.png'), 'PNG')


if __name__ == '__main__':
    build_tileset()
    build_bamboo()
    build_bridge()
    build_portal()
    print('---- KIỂM TRA SAU KHI NÂNG CẤP ----')
    verify(os.path.join(BGS, 'truc_lam_bg.png'))
    verify(os.path.join(TILES, 'truc_lam_tiles.png'))
    for n in ('bamboo_dense', 'wooden_bridge', 'spirit_herb', 'portal_gate'):
        verify(os.path.join(AREAS, f'{n}.png'))
