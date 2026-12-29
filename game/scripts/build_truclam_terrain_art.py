#!/usr/bin/env python3
"""
Generate seamless organic pixel-art tileset & flora sprites for Trúc Lâm ("Người Gác Đèn" muted jade-moss palette),
and clean dark charcoal outer square corners on tl_sec_cave_beast.png.

Outputs (all crisp pixel art, alpha strictly in {0, 255}, zero anti-aliasing halo):
  1. game/public/assets/maps/tilesets/truc_lam_tiles.png   (256x32, 8 toroidally seamless 32x32 tiles)
  2. game/public/assets/maps/truclam_terrain/tl_fg_canopy_a.png      (192x128)
  3. game/public/assets/maps/truclam_terrain/tl_fg_canopy_b.png      (192x128)
  4. game/public/assets/maps/truclam_terrain/tl_clump_fern_flowers.png (96x72)
  5. game/public/assets/maps/truclam_terrain/tl_clump_reeds_pebbles.png (96x76)
  6. game/public/assets/maps/truclam_terrain/tl_leaf_carpet.png      (128x72)
  7. Cleans outer dark box corners on game/public/assets/maps/truclam_secret/tl_sec_cave_beast.png
"""
import math
import random
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]  # game/
TILESET_OUT = ROOT / "public/assets/maps/tilesets/truc_lam_tiles.png"
TERRAIN_DIR = ROOT / "public/assets/maps/truclam_terrain"
CAVE_BEAST_PATH = ROOT / "public/assets/maps/truclam_secret/tl_sec_cave_beast.png"


def hex_rgba(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def put_wrap(px, x, y, col, w=32, h=32):
    px[x % w, y % h] = col


def build_tile_grass(seed, palette, clover=False, leaves=False):
    rng = random.Random(seed)
    im = Image.new("RGBA", (32, 32), hex_rgba(palette[0]))
    px = im.load()
    cols = [hex_rgba(c) for c in palette]
    # Subtle multi-tone dithered moss patches (toroidally wrapped)
    for _ in range(18):
        cx, cy = rng.randrange(32), rng.randrange(32)
        rx = rng.randint(2, 5)
        ry = rng.randint(2, 4)
        col = rng.choice(cols[1:])
        for dy in range(-ry, ry + 1):
            for dx in range(-rx, rx + 1):
                if (dx * dx) / (rx * rx + 0.5) + (dy * dy) / (ry * ry + 0.5) <= 1.0:
                    if rng.random() < 0.72:
                        put_wrap(px, cx + dx, cy + dy, col)
    # Fine pixel grain
    for y in range(32):
        for x in range(32):
            if rng.random() < 0.14:
                put_wrap(px, x, y, rng.choice(cols))
    # Delicate micro-grass tufts
    for _ in range(14):
        gx, gy = rng.randrange(32), rng.randrange(32)
        tuft_hi = hex_rgba("#6e8e63") if not clover else hex_rgba("#628559")
        tuft_sh = hex_rgba("#385038")
        put_wrap(px, gx, gy, tuft_sh)
        put_wrap(px, gx, gy - 1, tuft_hi)
        if rng.random() < 0.6:
            put_wrap(px, gx + 1, gy - 2, tuft_hi)
        if rng.random() < 0.45:
            put_wrap(px, gx - 1, gy - 1, cols[-1])
    if clover:
        for _ in range(4):
            fx, fy = rng.randrange(32), rng.randrange(32)
            put_wrap(px, fx, fy, hex_rgba("#769c6d"))
            put_wrap(px, fx + 1, fy, hex_rgba("#597d54"))
            if rng.random() < 0.4:
                put_wrap(px, fx, fy - 1, hex_rgba("#eef5d8"))
    if leaves:
        leaf_cols = [hex_rgba("#a2965c"), hex_rgba("#8a8450"), hex_rgba("#b3a466"), hex_rgba("#6e7d4e")]
        for _ in range(16):
            lx, ly = rng.randrange(32), rng.randrange(32)
            lc = rng.choice(leaf_cols)
            dx = rng.choice([-1, 1])
            dy = rng.choice([-1, 0, 1])
            put_wrap(px, lx, ly, hex_rgba("#3c4b32"))
            put_wrap(px, lx + dx, ly + dy, lc)
            put_wrap(px, lx + dx * 2, ly + dy, lc)
            if rng.random() < 0.5:
                put_wrap(px, lx + dx * 3, ly + dy * 2, lc)
    return im


def build_tile_dirt(seed):
    rng = random.Random(seed)
    palette = ["#8c7a5c", "#7c6b4f", "#9b896a", "#6d5d44", "#a89675"]
    cols = [hex_rgba(c) for c in palette]
    im = Image.new("RGBA", (32, 32), cols[0])
    px = im.load()
    for _ in range(22):
        cx, cy = rng.randrange(32), rng.randrange(32)
        rx, ry = rng.randint(2, 5), rng.randint(2, 4)
        c = rng.choice(cols)
        for dy in range(-ry, ry + 1):
            for dx in range(-rx, rx + 1):
                if (dx * dx) / (rx * rx + 0.5) + (dy * dy) / (ry * ry + 0.5) <= 1.0 and rng.random() < 0.65:
                    put_wrap(px, cx + dx, cy + dy, c)
    for _ in range(120):
        put_wrap(px, rng.randrange(32), rng.randrange(32), rng.choice(cols[:4]))
    # Tiny pebbles
    for _ in range(7):
        ox, oy = rng.randrange(32), rng.randrange(32)
        put_wrap(px, ox, oy, hex_rgba("#5c5240"))
        put_wrap(px, ox, oy - 1, hex_rgba("#a4a296"))
        put_wrap(px, ox + 1, oy - 1, hex_rgba("#878478"))
    return im


def build_tile_water(seed):
    rng = random.Random(seed)
    im = Image.new("RGBA", (32, 32), hex_rgba("#2c757a"))
    px = im.load()
    for y in range(32):
        for x in range(32):
            wave = math.sin((x + y * 0.6) * math.pi / 8.0) + math.cos((y - x * 0.4) * math.pi / 8.0)
            if wave > 1.1:
                px[x, y] = hex_rgba("#419698")
            elif wave > 0.2:
                px[x, y] = hex_rgba("#358489")
            elif wave < -0.9:
                px[x, y] = hex_rgba("#25646b")
    for _ in range(10):
        rx, ry = rng.randrange(32), rng.randrange(32)
        w = rng.randint(3, 6)
        col = hex_rgba("#70c4bf") if rng.random() < 0.55 else hex_rgba("#96ded8")
        for i in range(w):
            put_wrap(px, rx + i, ry + (1 if i >= w - 1 else 0), col)
    return im


def build_tile_moss_stone(seed):
    rng = random.Random(seed)
    im = Image.new("RGBA", (32, 32), hex_rgba("#4c5952"))
    px = im.load()
    base_cols = [hex_rgba("#4c5952"), hex_rgba("#55635a"), hex_rgba("#445049"), hex_rgba("#5d6a62")]
    moss_cols = [hex_rgba("#3c5c43"), hex_rgba("#4b704e"), hex_rgba("#33503b")]
    for _ in range(28):
        cx, cy = rng.randrange(32), rng.randrange(32)
        rx, ry = rng.randint(2, 5), rng.randint(2, 4)
        col = rng.choice(base_cols)
        for dy in range(-ry, ry + 1):
            for dx in range(-rx, rx + 1):
                if (dx * dx) / (rx * rx + 0.8) + (dy * dy) / (ry * ry + 0.8) <= 1.0 and rng.random() < 0.72:
                    put_wrap(px, cx + dx, cy + dy, col)
    # Soft irregular mossy seams & fine mineral flecks (zero boxy grid!)
    for _ in range(22):
        mx, my = rng.randrange(32), rng.randrange(32)
        mc = rng.choice(moss_cols)
        put_wrap(px, mx, my, mc)
        if rng.random() < 0.65:
            put_wrap(px, mx + rng.choice([-1, 1]), my, mc)
    for _ in range(28):
        sx, sy = rng.randrange(32), rng.randrange(32)
        put_wrap(px, sx, sy, hex_rgba("#6e7971") if rng.random() < 0.55 else hex_rgba("#39443e"))
    return im


def build_tile_cave_stone(seed):
    rng = random.Random(seed)
    cols = [hex_rgba("#1f2727"), hex_rgba("#242e2d"), hex_rgba("#2b3634"), hex_rgba("#1a2222")]
    im = Image.new("RGBA", (32, 32), cols[0])
    px = im.load()
    for _ in range(26):
        cx, cy = rng.randrange(32), rng.randrange(32)
        rx, ry = rng.randint(2, 6), rng.randint(2, 4)
        c = rng.choice(cols)
        for dy in range(-ry, ry + 1):
            for dx in range(-rx, rx + 1):
                if (dx * dx) / (rx * rx + 0.7) + (dy * dy) / (ry * ry + 0.7) <= 1.0 and rng.random() < 0.68:
                    put_wrap(px, cx + dx, cy + dy, c)
    for _ in range(90):
        put_wrap(px, rng.randrange(32), rng.randrange(32), rng.choice(cols))
    # Subtle damp cracks
    for _ in range(3):
        cx, cy = rng.randrange(32), rng.randrange(32)
        for _ in range(rng.randint(3, 5)):
            put_wrap(px, cx, cy, hex_rgba("#141a1a"))
            cx += rng.choice([-1, 0, 1])
            cy += rng.choice([0, 1])
    # Very sparse soft glowing moss specks
    for _ in range(2):
        gx, gy = rng.randrange(32), rng.randrange(32)
        put_wrap(px, gx, gy, hex_rgba("#2e6b58"))
        put_wrap(px, gx, gy - 1, hex_rgba("#46b896"))
    return im


def build_tile_plaza_earth(seed):
    rng = random.Random(seed)
    base_cols = [hex_rgba("#8a7b5d"), hex_rgba("#817255"), hex_rgba("#928365"), hex_rgba("#786a4e")]
    im = Image.new("RGBA", (32, 32), base_cols[0])
    px = im.load()
    for _ in range(32):
        cx, cy = rng.randrange(32), rng.randrange(32)
        rx, ry = rng.randint(2, 5), rng.randint(2, 4)
        col = rng.choice(base_cols)
        for dy in range(-ry, ry + 1):
            for dx in range(-rx, rx + 1):
                if (dx * dx) / (rx * rx + 0.8) + (dy * dy) / (ry * ry + 0.8) <= 1.0 and rng.random() < 0.72:
                    put_wrap(px, cx + dx, cy + dy, col)
    # Fine packed-earth grit & sparse tiny pebbles (zero repeating ovals!)
    for _ in range(95):
        put_wrap(px, rng.randrange(32), rng.randrange(32), rng.choice(base_cols))
    for _ in range(10):
        mx, my = rng.randrange(32), rng.randrange(32)
        put_wrap(px, mx, my, hex_rgba("#546d49"))
    for _ in range(5):
        ox, oy = rng.randrange(32), rng.randrange(32)
        put_wrap(px, ox, oy, hex_rgba("#6d6552"))
        put_wrap(px, ox, oy - 1, hex_rgba("#a8a493"))
    return im


def build_tileset():
    tiles = [
        build_tile_grass(101, ["#547151", "#4c6848", "#5d7b57", "#455e43"], clover=False, leaves=False),  # 0 base
        build_tile_grass(102, ["#4a6648", "#415c40", "#567251", "#3b543b"], clover=True, leaves=False),   # 1 alt
        build_tile_grass(103, ["#526c4c", "#476042", "#5c7755", "#3f573d"], clover=False, leaves=True),   # 2 leaf
        build_tile_dirt(104),                                                                              # 3 road
        build_tile_water(105),                                                                             # 4 water
        build_tile_moss_stone(106),                                                                        # 5 moss_stone
        build_tile_cave_stone(107),                                                                        # 6 cave_stone
        build_tile_plaza_earth(108),                                                                       # 7 plaza
    ]
    sheet = Image.new("RGBA", (256, 32), (0, 0, 0, 0))
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * 32, 0))
    TILESET_OUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(TILESET_OUT)
    print(f"OK tileset: {TILESET_OUT} {sheet.size}")


def add_pixel_outline(im, outline_col=(22, 34, 24, 255)):
    w, h = im.size
    src = im.load()
    out = im.copy()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] == 0:
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] == 255:
                        dst[x, y] = outline_col
                        break
    return out


def draw_bamboo_leaf_blade(d, x, y, ang_rad, length, width, col):
    ca, sa = math.cos(ang_rad), math.sin(ang_rad)
    nx, ny = -sa, ca
    pts = [
        (x, y),
        (x + ca * length * 0.4 + nx * width, y + sa * length * 0.4 + ny * width),
        (x + ca * length, y + sa * length),
        (x + ca * length * 0.4 - nx * width, y + sa * length * 0.4 - ny * width),
    ]
    d.polygon(pts, fill=col)


def _load_area_sprite(name, target_h=None):
    p = ROOT / "public/assets/maps/areas" / name
    im = Image.open(p).convert("RGBA")
    if target_h and im.height != target_h:
        nw = max(1, round(im.width * (target_h / im.height)))
        im = im.resize((nw, target_h), Image.NEAREST)
    # Snap alpha strictly to 0/255
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a != 0 and a != 255:
                px[x, y] = (r, g, b, 255 if a >= 128 else 0)
    return im


def _paste_alpha(dst, src, x, y, flip=False):
    if flip:
        src = src.transpose(Image.FLIP_LEFT_RIGHT)
    dst.alpha_composite(src, (int(x), int(y)))


def build_fg_canopy(path, flip=False, seed=201):
    # Compose lush foreground bamboo canopy from existing crisp pixel-art bamboo/fern sprites
    rng = random.Random(seed)
    w, h = 192, 128
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    fern = _load_area_sprite("tl_flora_fern.png", 52)
    bmed = _load_area_sprite("tl_flora_bamboo_med.png", 104)
    shrub = _load_area_sprite("tl_flora_shrub.png", 54)
    # Layer foliage densely along bottom-left corner arching inward
    _paste_alpha(im, bmed, -12, 22, flip=False)
    _paste_alpha(im, bmed, 26, 32, flip=True)
    _paste_alpha(im, shrub, 6, 70, flip=False)
    _paste_alpha(im, fern, 64, 72, flip=False)
    _paste_alpha(im, fern, 102, 82, flip=True)
    _paste_alpha(im, shrub, 44, 80, flip=True)
    # Soft atmospheric darken slightly for rich foreground depth & snap binary alpha
    px = im.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 100:
                px[x, y] = (max(0, int(r * 0.86)), max(0, int(g * 0.94)), max(0, int(b * 0.90)), 255)
            else:
                px[x, y] = (0, 0, 0, 0)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im.save(path)
    print(f"OK sprite: {path} {im.size}")


def build_clump_fern_flowers(path, seed=301):
    im = Image.new("RGBA", (96, 72), (0, 0, 0, 0))
    peb = _load_area_sprite("tl_flora_pebbles.png", 26)
    fern = _load_area_sprite("tl_flora_fern.png", 44)
    flw = _load_area_sprite("tl_flora_flowers.png", 36)
    _paste_alpha(im, peb, 26, 42)
    _paste_alpha(im, fern, 4, 22)
    _paste_alpha(im, fern, 34, 26, flip=True)
    _paste_alpha(im, flw, 30, 34)
    # Ensure binary alpha
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a != 0 and a != 255:
                px[x, y] = (r, g, b, 255 if a >= 128 else 0)
    im.save(path)
    print(f"OK sprite: {path} {im.size}")


def build_clump_reeds_pebbles(path, seed=401):
    im = Image.new("RGBA", (96, 76), (0, 0, 0, 0))
    peb = _load_area_sprite("tl_flora_pebbles.png", 28)
    reeds = _load_area_sprite("tl_flora_reeds.png", 58)
    fern = _load_area_sprite("tl_flora_fern.png", 30)
    _paste_alpha(im, reeds, 6, 8)
    _paste_alpha(im, reeds, 42, 16, flip=True)
    _paste_alpha(im, fern, 32, 40)
    _paste_alpha(im, peb, 18, 48)
    _paste_alpha(im, peb, 44, 46, flip=True)
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a != 0 and a != 255:
                px[x, y] = (r, g, b, 255 if a >= 128 else 0)
    im.save(path)
    print(f"OK sprite: {path} {im.size}")


def build_leaf_carpet(path, seed=501):
    rng = random.Random(seed)
    im = Image.new("RGBA", (128, 72), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    leaf_cols = [
        hex_rgba("#a89b5e"), hex_rgba("#8e8650"), hex_rgba("#bda96a"),
        hex_rgba("#768553"), hex_rgba("#9c854e"),
    ]
    # Scattered fallen bamboo leaves & fine twigs (no heavy outline so decal melts into ground)
    for _ in range(44):
        cx = rng.randint(12, 114)
        cy = rng.randint(10, 60)
        # Cluster organically near ellipse center
        if ((cx - 64) / 56.0) ** 2 + ((cy - 36) / 28.0) ** 2 > 1.0:
            continue
        ang = rng.uniform(0, math.tau)
        ln = rng.randint(6, 13)
        wd = rng.randint(2, 3)
        draw_bamboo_leaf_blade(d, cx, cy, ang, ln, wd, rng.choice(leaf_cols))
    for _ in range(5):
        tx = rng.randint(26, 98)
        ty = rng.randint(20, 52)
        d.line([(tx, ty), (tx + rng.randint(-14, 14), ty + rng.randint(-6, 6))], fill=hex_rgba("#5c4f38"), width=1)
    im.save(path)
    print(f"OK sprite: {path} {im.size}")


def clean_cave_beast_corners():
    if not CAVE_BEAST_PATH.exists():
        print(f"SKIP missing: {CAVE_BEAST_PATH}")
        return
    im = Image.open(CAVE_BEAST_PATH).convert("RGBA")
    w, h = im.size
    # Clip into a clean rocky dome/arch silhouette so outer dark square corners vanish with ZERO floating shards
    mask = Image.new("L", (w, h), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([4, int(h * 0.24), w - 5, h - 1], radius=34, fill=255)
    md.ellipse([6, 4, w - 7, int(h * 0.88)], fill=255)
    # Keep bottom ground edge flat and crisp
    md.rectangle([6, int(h * 0.72), w - 7, h - 1], fill=255)
    px = im.load()
    mp = mask.load()
    removed = 0
    for y in range(h):
        for x in range(w):
            if mp[x, y] == 0:
                if px[x, y][3] > 0:
                    removed += 1
                px[x, y] = (0, 0, 0, 0)
            else:
                r, g, b, a = px[x, y]
                px[x, y] = (r, g, b, 255 if a >= 128 else 0)
    im.save(CAVE_BEAST_PATH)
    print(f"OK clipped cave_beast dome: removed {removed} px ({w}x{h})")


def main():
    TERRAIN_DIR.mkdir(parents=True, exist_ok=True)
    build_tileset()
    build_fg_canopy(TERRAIN_DIR / "tl_fg_canopy_a.png", flip=False, seed=201)
    build_fg_canopy(TERRAIN_DIR / "tl_fg_canopy_b.png", flip=True, seed=202)
    build_clump_fern_flowers(TERRAIN_DIR / "tl_clump_fern_flowers.png", seed=301)
    build_clump_reeds_pebbles(TERRAIN_DIR / "tl_clump_reeds_pebbles.png", seed=401)
    build_leaf_carpet(TERRAIN_DIR / "tl_leaf_carpet.png", seed=501)
    clean_cave_beast_corners()

    # Verify alpha strictly {0, 255} on all generated PNGs
    all_paths = [
        TILESET_OUT,
        TERRAIN_DIR / "tl_fg_canopy_a.png",
        TERRAIN_DIR / "tl_fg_canopy_b.png",
        TERRAIN_DIR / "tl_clump_fern_flowers.png",
        TERRAIN_DIR / "tl_clump_reeds_pebbles.png",
        TERRAIN_DIR / "tl_leaf_carpet.png",
        CAVE_BEAST_PATH,
    ]
    bad = 0
    for p in all_paths:
        im = Image.open(p).convert("RGBA")
        alphas = set(im.getdata(3))
        ok = alphas.issubset({0, 255})
        if not ok:
            bad += 1
        print(f"  VERIFY {p.name}: size={im.size}, alphas={sorted(alphas)}, ok={ok}")
    if bad:
        raise SystemExit(1)
    print("ALL_OK (TOTAL_BAD=0)")


if __name__ == "__main__":
    main()
