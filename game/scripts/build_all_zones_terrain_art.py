#!/usr/bin/env python3
"""
Generate 5 toroidally seamless 256x32 organic pixel-art tilesets (8 tiles x 32x32, alpha strictly in {0, 255})
and clean landmark pixel-art sprites for the 6-zone visual overhaul matching the 2 reference videos.

Does NOT overwrite legacy tilesets (writes new *_organic.png files).
Outputs:
  Tilesets (game/public/assets/maps/tilesets/):
    - sm_tiles_organic.png  (Son Mon: sunlit grass A/B/flower, dirt, jade koi water, warm stone, moss, plaza)
    - tk_tiles_organic.png  (Tang Kinh Cac / Ho Nguyet: lakeside moss grass A/B/damp, stone path, deep moonlit water, indoor wood, dark moss, wood trim)
    - ts_tiles_organic.png  (Tuyet Son: wind-swept snow A/B/C, snow stone trail, icy gorge water, slate rock, camp snow, frost stone)
    - mv_tiles_organic.png  (Ma Vuc: dark volcanic basalt A/B/cracked, basalt road, molten lava, ruin flagstone, ash, obsidian)
    - tg_tiles_organic.png  (Thien Gioi: cream-gold cloud sea A/B/C, white-jade walkway, turquoise koi water, marble slab, cloud mist, gold-trim marble)
  Landmark sprites (game/public/assets/maps/video_ref/):
    - vid_ts_ice_cave_arch.png
    - vid_mv_rune_stele.png
    - vid_tg_gold_rune_pillar.png
    - vid_sm_tea_table.png
    - hn_wooden_boat.png
    - vid_pink_lotus.png
    - vid_cloud_puff.png
"""
import math
import random
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]  # game/
TILESET_DIR = ROOT / "public/assets/maps/tilesets"
REF_DIR = ROOT / "public/assets/maps/video_ref"


def hx(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def put_wrap(px, x, y, col, w=32, h=32):
    px[x % w, y % h] = col


def make_organic_ground(seed, palette, tufts=0, tuft_hi="#6e9a54", tuft_sh="#3e5e32", flowers=None, cracks=None, wisps=None):
    rng = random.Random(seed)
    cols = [hx(c) for c in palette]
    im = Image.new("RGBA", (32, 32), cols[0])
    px = im.load()
    for _ in range(20):
        cx, cy = rng.randrange(32), rng.randrange(32)
        rx, ry = rng.randint(2, 6), rng.randint(2, 4)
        col = rng.choice(cols[1:])
        for dy in range(-ry, ry + 1):
            for dx in range(-rx, rx + 1):
                if (dx * dx) / (rx * rx + 0.5) + (dy * dy) / (ry * ry + 0.5) <= 1.0 and rng.random() < 0.72:
                    put_wrap(px, cx + dx, cy + dy, col)
    for y in range(32):
        for x in range(32):
            if rng.random() < 0.14:
                put_wrap(px, x, y, rng.choice(cols))
    for _ in range(tufts):
        gx, gy = rng.randrange(32), rng.randrange(32)
        put_wrap(px, gx, gy, hx(tuft_sh))
        put_wrap(px, gx, gy - 1, hx(tuft_hi))
        if rng.random() < 0.55:
            put_wrap(px, gx + 1, gy - 2, hx(tuft_hi))
    if flowers:
        fcols = [hx(c) for c in flowers]
        for _ in range(5):
            fx, fy = rng.randrange(32), rng.randrange(32)
            put_wrap(px, fx, fy, hx(tuft_sh))
            put_wrap(px, fx, fy - 1, rng.choice(fcols))
            if rng.random() < 0.45:
                put_wrap(px, fx + 1, fy - 1, rng.choice(fcols))
    if cracks:
        ccol, gcol = hx(cracks[0]), hx(cracks[1])
        for _ in range(3):
            cx, cy = rng.randrange(32), rng.randrange(32)
            for step in range(rng.randint(4, 9)):
                put_wrap(px, cx, cy, ccol)
                if rng.random() < 0.4:
                    put_wrap(px, cx, cy - 1, gcol)
                cx += rng.choice([-1, 0, 1])
                cy += rng.choice([0, 1])
    if wisps:
        wcol = hx(wisps)
        for _ in range(7):
            wx, wy = rng.randrange(32), rng.randrange(32)
            for k in range(rng.randint(3, 6)):
                put_wrap(px, wx + k, wy + (k // 4), wcol)
    return im


def make_water_tile(seed, base_hex, mid_hex, hi_hex, deep_hex):
    rng = random.Random(seed)
    base, mid, hi, deep = hx(base_hex), hx(mid_hex), hx(hi_hex), hx(deep_hex)
    im = Image.new("RGBA", (32, 32), base)
    px = im.load()
    for y in range(32):
        for x in range(32):
            v = math.sin((x + y * 0.6) * math.pi / 8) + math.cos((y - x * 0.3) * math.pi / 16)
            if v > 1.15:
                px[x, y] = hi
            elif v > 0.25:
                px[x, y] = mid
            elif v < -0.95:
                px[x, y] = deep
    for _ in range(10):
        rx, ry = rng.randrange(32), rng.randrange(32)
        for k in range(rng.randint(2, 4)):
            put_wrap(px, rx + k, ry, hi)
    return im


def make_stone_tile(seed, palette, mortar_hex, grid_step=16):
    rng = random.Random(seed)
    cols = [hx(c) for c in palette]
    mortar = hx(mortar_hex)
    im = Image.new("RGBA", (32, 32), cols[0])
    px = im.load()
    for y in range(32):
        row = y // (grid_step // 2)
        off = 8 if (row % 2 == 1) else 0
        for x in range(32):
            if y % (grid_step // 2) == 0 or (x + off) % grid_step == 0:
                px[x, y] = mortar
            else:
                v = ((x + off) // grid_step) * 7 + row * 13
                px[x, y] = cols[v % len(cols)]
                if rng.random() < 0.08:
                    px[x, y] = rng.choice(cols)
    return im


def make_wood_floor_tile(seed):
    rng = random.Random(seed)
    planks = [hx("#7c4e2e"), hx("#6f4427"), hx("#875634"), hx("#653c22")]
    seam = hx("#3e2414")
    hi = hx("#96643d")
    im = Image.new("RGBA", (32, 32), planks[0])
    px = im.load()
    for y in range(32):
        row = y // 8
        c = planks[row % len(planks)]
        for x in range(32):
            if y % 8 == 0:
                px[x, y] = seam
            elif y % 8 == 1:
                px[x, y] = hi if rng.random() < 0.65 else c
            else:
                px[x, y] = c if rng.random() < 0.85 else planks[(row + 1) % len(planks)]
        # vertical board joints staggered per row
        jx = (row * 13 + 7) % 32
        for dy in range(1, 8):
            if row * 8 + dy < 32:
                px[jx, row * 8 + dy] = seam
    return im


def pack_strip(tiles, out_path):
    strip = Image.new("RGBA", (32 * len(tiles), 32), (0, 0, 0, 0))
    for i, t in enumerate(tiles):
        strip.paste(t, (i * 32, 0))
    strip.save(out_path)
    print(f"TILESET {out_path.name}: {strip.size[0]}x{strip.size[1]} ({len(tiles)} tiles)")


def build_all_tilesets():
    TILESET_DIR.mkdir(parents=True, exist_ok=True)
    # 1. Sơn Môn: sunlit warm emerald-olive grass, blossom petals, warm village dirt, jade koi water
    pack_strip([
        make_organic_ground(11, ["#5e8644", "#557a3c", "#6a934c", "#4d6e37"], tufts=15, tuft_hi="#7da959", tuft_sh="#3e5c2c"),
        make_organic_ground(12, ["#557d3e", "#4c7237", "#628b46", "#6c924b"], tufts=12, tuft_hi="#7ca85a", tuft_sh="#3c582b"),
        make_organic_ground(13, ["#628a47", "#59803f", "#6e9650", "#52753a"], tufts=10, tuft_hi="#80aa5c", tuft_sh="#3e5c2c", flowers=["#fbcfe8", "#fde68a", "#ffffff"]),
        make_organic_ground(14, ["#b39467", "#a28458", "#c2a374", "#92764e"]),
        make_water_tile(15, "#2f8992", "#46a6a8", "#8de0db", "#216770"),
        make_stone_tile(16, ["#b6ad99", "#a89f8b", "#c4bba7", "#9a917e"], "#6b6557"),
        make_organic_ground(17, ["#4a6e3c", "#3f6033", "#567c46"], tufts=14, tuft_hi="#6e9658", tuft_sh="#314b27"),
        make_stone_tile(18, ["#c9c0ac", "#bab19d", "#d5ccba", "#ada38f"], "#7a7364"),
    ], TILESET_DIR / "sm_tiles_organic.png")

    # 2. Tàng Kinh Các · Hồ Nguyệt: mossy lakeside grass (NOT brown wood!), deep twilight water, indoor wood ONLY at index 5
    pack_strip([
        make_organic_ground(21, ["#35584a", "#2e4d41", "#3e6454", "#274339"], tufts=12, tuft_hi="#53826d", tuft_sh="#1f362e"),
        make_organic_ground(22, ["#2e5045", "#28463d", "#395e50", "#426856"], tufts=10, tuft_hi="#4e7d69", tuft_sh="#1c3029"),
        make_organic_ground(23, ["#3a5a49", "#314e3f", "#4a644e", "#2b4539"], tufts=9, tuft_hi="#5c866e", tuft_sh="#1f342b", flowers=["#a7f3d0", "#fef3c7"]),
        make_stone_tile(24, ["#6b7d75", "#5f7069", "#788981", "#55655f"], "#34423d"),
        make_water_tile(25, "#194358", "#235c72", "#5eb8cb", "#102e40"),
        make_wood_floor_tile(26),  # indoor library floor ONLY!
        make_organic_ground(27, ["#4b5b4f", "#3e4d42", "#5a685b"], tufts=8, tuft_hi="#6c8270", tuft_sh="#2a352d"),
        make_stone_tile(28, ["#876747", "#76593d", "#967452"], "#433020"),
    ], TILESET_DIR / "tk_tiles_organic.png")

    # 3. Tuyết Sơn: soft wind-swept snow, snow stone trail, deep icy gorge water, slate cliff
    pack_strip([
        make_organic_ground(31, ["#dceaf5", "#cde0ef", "#e8f3fb", "#bfd6e8"], wisps="#ffffff"),
        make_organic_ground(32, ["#cde0ee", "#bfd4e5", "#d9e9f5", "#b1cae0"], wisps="#f0f9ff"),
        make_organic_ground(33, ["#d4e5f2", "#c3d8e9", "#e6f2fb", "#adc6dc"], tufts=5, tuft_hi="#93c5fd", tuft_sh="#64748b"),
        make_stone_tile(34, ["#8da0b2", "#7e91a3", "#a2b4c4", "#708394"], "#475569"),
        make_water_tile(35, "#1e4b68", "#2c688c", "#9bdcf5", "#133248"),
        make_stone_tile(36, ["#66788a", "#58697a", "#788a9c", "#4d5c6c"], "#334155"),
        make_organic_ground(37, ["#e6f0f8", "#d8e6f2", "#f2f8fc", "#c8d9e8"], wisps="#ffffff"),
        make_stone_tile(38, ["#a7b8c9", "#94a6b8", "#bdcde0", "#8295a8"], "#52657a"),
    ], TILESET_DIR / "ts_tiles_organic.png")

    # 4. Ma Vực: dark volcanic basalt with glowing orange fissures, molten lava chasm, dark ruin flagstone
    pack_strip([
        make_organic_ground(41, ["#34262b", "#2a1e23", "#3f2e34", "#23181c"]),
        make_organic_ground(42, ["#2e2126", "#251a1f", "#39292f", "#201519"]),
        make_organic_ground(43, ["#352529", "#2b1d21", "#412d31"], cracks=["#ff6b2b", "#b8321b"]),
        make_stone_tile(44, ["#4c3f44", "#403439", "#594a50", "#362b30"], "#1d1519"),
        make_water_tile(45, "#d9480f", "#f76707", "#ffd43b", "#9c2208"),
        make_stone_tile(46, ["#44373c", "#382c31", "#514248", "#2e2328"], "#191216"),
        make_organic_ground(47, ["#422d2d", "#342222", "#523834"], cracks=["#f97316", "#7f1d1d"]),
        make_stone_tile(48, ["#3c2e34", "#302429", "#49383f"], "#1a1216"),
    ], TILESET_DIR / "mv_tiles_organic.png")

    # 5. Thiên Giới: billowing warm cream-gold cloud sea, white-jade walkway, turquoise celestial koi water, marble
    pack_strip([
        make_organic_ground(51, ["#efe7d4", "#e6dcc5", "#f8f2e4", "#ddd0b4"], wisps="#fffcf2"),
        make_organic_ground(52, ["#e8dfc9", "#ddd2b9", "#f5eedc", "#d3c6a8"], wisps="#fffdf7"),
        make_organic_ground(53, ["#f2ebda", "#e5dac0", "#fcf8ee", "#e9d8b3"], flowers=["#fde68a", "#fbcfe8"]),
        make_stone_tile(54, ["#ebe4d3", "#dfd6c2", "#f6f1e3", "#d4c9b2"], "#b0a284"),
        make_water_tile(55, "#46a8a8", "#65c7c2", "#c8f6ee", "#2e848a"),
        make_stone_tile(56, ["#f3ede0", "#e7dfd0", "#fbf8f0", "#dcd2bf"], "#b8a88a"),
        make_organic_ground(57, ["#f5efe2", "#eae1ce", "#ffffff", "#e0d4ba"], wisps="#ffffff"),
        make_stone_tile(58, ["#f0e8d4", "#e3d6b8", "#faf4e6", "#d8c28c"], "#c9a24b"),
    ], TILESET_DIR / "tg_tiles_organic.png")


def binarize_alpha(im):
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
    return im


def build_ice_cave_arch():
    w, h = 192, 168
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Dark icy rock cliff body arching around glowing cave mouth
    d.polygon([(12, 164), (8, 92), (24, 34), (60, 12), (132, 12), (168, 34), (184, 92), (180, 164)], fill=hx("#35485b"), outline=hx("#16202b"))
    # Faceted rock highlights & snow cap on top
    d.polygon([(22, 40), (62, 14), (130, 14), (170, 40), (156, 52), (118, 34), (74, 34), (36, 52)], fill=hx("#cbe0ef"), outline=hx("#6f8da6"))
    d.polygon([(18, 52), (48, 36), (144, 36), (174, 52), (164, 66), (124, 50), (68, 50), (28, 66)], fill=hx("#4d667e"))
    # Carved stone archway frame
    d.pieslice([38, 42, 154, 198], 180, 360, fill=hx("#5b748a"), outline=hx("#1c2a38"), width=3)
    d.rectangle([38, 118, 56, 164], fill=hx("#526a80"), outline=hx("#1c2a38"))
    d.rectangle([136, 118, 154, 164], fill=hx("#526a80"), outline=hx("#1c2a38"))
    # Deep glowing icy cavern interior
    d.pieslice([54, 62, 138, 204], 180, 360, fill=hx("#0d2236"), outline=hx("#143952"), width=2)
    d.rectangle([54, 128, 138, 164], fill=hx("#0b1d2f"))
    # Inner soft cyan depth bands (solid pixel steps)
    d.pieslice([62, 74, 130, 198], 180, 360, fill=hx("#123650"))
    d.pieslice([72, 90, 120, 196], 180, 360, fill=hx("#1b5272"))
    # Glowing cyan runes along the arch & pillars
    rune_pts = [
        (46, 126), (47, 132), (45, 138), (47, 144), (46, 150),
        (145, 126), (144, 132), (146, 138), (144, 144), (145, 150),
        (68, 56), (82, 50), (96, 48), (110, 50), (124, 56),
    ]
    for rx, ry in rune_pts:
        d.rectangle([rx - 2, ry - 3, rx + 2, ry + 3], fill=hx("#38bdf8"))
        d.point((rx, ry), fill=hx("#e0f2fe"))
    # Hanging icicles across arch rim & cliff edges
    for ix, ilen in [(26, 18), (60, 22), (76, 16), (92, 24), (108, 18), (124, 22), (162, 20)]:
        d.polygon([(ix - 4, 62 if 55 < ix < 135 else 46), (ix + 4, 62 if 55 < ix < 135 else 46), (ix, (62 if 55 < ix < 135 else 46) + ilen)], fill=hx("#93d5f5"), outline=hx("#3b7fa8"))
        d.line([(ix - 1, (62 if 55 < ix < 135 else 46) + 2), (ix - 1, (62 if 55 < ix < 135 else 46) + ilen - 5)], fill=hx("#e0f2fe"))
    # Stone threshold steps
    d.rectangle([50, 156, 142, 166], fill=hx("#7d93a8"), outline=hx("#2b3a4a"))
    return binarize_alpha(im)


def build_mv_rune_stele():
    w, h = 64, 128
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Jagged volcanic basalt obelisk
    d.polygon([(14, 124), (10, 36), (20, 10), (36, 6), (50, 22), (54, 124)], fill=hx("#3f353a"), outline=hx("#161013"))
    d.polygon([(14, 120), (14, 38), (24, 14), (34, 12), (34, 120)], fill=hx("#53464b"))
    d.polygon([(36, 12), (48, 24), (50, 120), (36, 120)], fill=hx("#2b2327"))
    # Cracks & glowing ember runes
    d.line([(16, 48), (28, 56), (22, 68), (38, 76)], fill=hx("#1a1215"), width=2)
    for ry in range(28, 98, 16):
        d.rectangle([28, ry, 36, ry + 8], outline=hx("#f97316"))
        d.line([(26, ry + 4), (38, ry + 4)], fill=hx("#fbbf24"))
    # Base rubble stones
    d.rectangle([8, 114, 56, 125], fill=hx("#32272c"), outline=hx("#161013"))
    return binarize_alpha(im)


def build_tg_gold_rune_pillar():
    w, h = 64, 168
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Pedestal & crown
    d.rectangle([10, 148, 54, 164], fill=hx("#d6cdb8"), outline=hx("#5c4e33"))
    d.rectangle([14, 140, 50, 150], fill=hx("#c9a24b"), outline=hx("#5c4e33"))
    # Fluted stone/bronze pillar shaft
    d.rectangle([18, 28, 46, 142], fill=hx("#5c5548"), outline=hx("#2d271e"))
    d.rectangle([20, 30, 30, 140], fill=hx("#756c5b"))
    d.rectangle([38, 30, 44, 140], fill=hx("#403a30"))
    # Ornate golden top cap
    d.rectangle([12, 18, 52, 30], fill=hx("#d4aa4c"), outline=hx("#5c4218"))
    d.polygon([(16, 18), (32, 6), (48, 18)], fill=hx("#e8c86c"), outline=hx("#5c4218"))
    # Vertical glowing golden ancient runes
    for ry in range(40, 130, 18):
        d.rectangle([29, ry, 35, ry + 11], fill=hx("#f59e0b"))
        d.line([(27, ry + 5), (37, ry + 5)], fill=hx("#fef08a"))
        d.point((32, ry + 2), fill=hx("#ffffff"))
        d.point((32, ry + 8), fill=hx("#ffffff"))
    return binarize_alpha(im)


def build_sm_tea_table():
    w, h = 96, 68
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # 2 side wooden stools
    for sx in (6, 70):
        d.rectangle([sx, 36, sx + 20, 44], fill=hx("#9a6539"), outline=hx("#3e2414"))
        d.rectangle([sx + 3, 44, sx + 7, 58], fill=hx("#6e4322"), outline=hx("#3e2414"))
        d.rectangle([sx + 13, 44, sx + 17, 58], fill=hx("#6e4322"), outline=hx("#3e2414"))
    # Center wooden tea table
    d.rectangle([24, 24, 72, 36], fill=hx("#a86e3e"), outline=hx("#3e2414"))
    d.rectangle([26, 26, 70, 30], fill=hx("#c48854"))
    d.rectangle([29, 36, 34, 62], fill=hx("#6e4322"), outline=hx("#3e2414"))
    d.rectangle([62, 36, 67, 62], fill=hx("#6e4322"), outline=hx("#3e2414"))
    # Ceramic teapot + 2 small tea cups
    d.ellipse([40, 14, 54, 26], fill=hx("#e8e2d2"), outline=hx("#4d473d"))
    d.rectangle([45, 11, 49, 15], fill=hx("#c9a24b"))
    d.rectangle([31, 20, 36, 25], fill=hx("#d7e8dc"), outline=hx("#40574a"))
    d.rectangle([59, 20, 64, 25], fill=hx("#d7e8dc"), outline=hx("#40574a"))
    return binarize_alpha(im)


def build_hn_wooden_boat():
    w, h = 112, 58
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Curved wooden hull
    d.polygon([(8, 28), (22, 14), (88, 14), (104, 28), (90, 44), (22, 44)], fill=hx("#6b4426"), outline=hx("#2b190d"))
    d.polygon([(16, 28), (26, 18), (84, 18), (94, 28), (84, 39), (26, 39)], fill=hx("#4e3019"))
    # Wooden seat planks
    for bx in (34, 54, 72):
        d.rectangle([bx, 18, bx + 7, 39], fill=hx("#8c5c36"), outline=hx("#2b190d"))
    # Pair of oars resting over gunwale
    d.line([(46, 18), (34, 4)], fill=hx("#a87447"), width=3)
    d.line([(62, 39), (74, 53)], fill=hx("#a87447"), width=3)
    # Small warm glowing bow lantern
    d.ellipse([90, 22, 102, 34], fill=hx("#fbbf24"), outline=hx("#78350f"))
    d.ellipse([93, 25, 99, 31], fill=hx("#fef9c3"))
    return binarize_alpha(im)


def build_pink_lotus():
    w, h = 44, 34
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([2, 12, 42, 32], fill=hx("#2d6f4e"), outline=hx("#173d2a"))
    d.ellipse([6, 14, 36, 28], fill=hx("#3f8f64"))
    d.polygon([(22, 22), (34, 20), (30, 28)], fill=hx("#194358"))
    # Pink lotus flower
    d.polygon([(22, 2), (14, 18), (30, 18)], fill=hx("#f472b6"), outline=hx("#831843"))
    d.polygon([(12, 10), (16, 21), (24, 18)], fill=hx("#f9a8d4"), outline=hx("#9d174d"))
    d.polygon([(32, 10), (28, 21), (20, 18)], fill=hx("#f9a8d4"), outline=hx("#9d174d"))
    d.ellipse([19, 13, 25, 19], fill=hx("#fef08a"))
    return binarize_alpha(im)


def build_cloud_puff():
    w, h = 148, 72
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Soft gold-tinted cloud underside shadow
    for cx, cy, rx, ry in [(34, 44, 28, 18), (74, 48, 42, 20), (112, 44, 28, 18)]:
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=hx("#e0d2b4"))
    # Main billowing ivory-cream puffs
    for cx, cy, rx, ry in [(38, 36, 26, 18), (64, 28, 30, 22), (96, 32, 28, 20), (116, 40, 22, 14), (24, 42, 18, 13)]:
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=hx("#f9f3e3"))
    # Bright sunlit highlights
    for cx, cy, rx, ry in [(62, 22, 20, 12), (92, 26, 18, 10), (40, 30, 14, 9)]:
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=hx("#fffdf6"))
    return binarize_alpha(im)


def audit_dir(paths):
    bad = 0
    for p in paths:
        im = Image.open(p).convert("RGBA")
        alphas = set(p[3] for p in im.getdata())
        ok = alphas.issubset({0, 255})
        if not ok:
            bad += 1
        print(f"AUDIT {p.name}: {im.size[0]}x{im.size[1]} alphas={sorted(alphas)} ok={ok}")
    print(f"TOTAL_BAD={bad}")
    return bad


if __name__ == "__main__":
    build_all_tilesets()
    REF_DIR.mkdir(parents=True, exist_ok=True)
    sprites = [
        ("vid_ts_ice_cave_arch.png", build_ice_cave_arch()),
        ("vid_mv_rune_stele.png", build_mv_rune_stele()),
        ("vid_tg_gold_rune_pillar.png", build_tg_gold_rune_pillar()),
        ("vid_sm_tea_table.png", build_sm_tea_table()),
        ("hn_wooden_boat.png", build_hn_wooden_boat()),
        ("vid_pink_lotus.png", build_pink_lotus()),
        ("vid_cloud_puff.png", build_cloud_puff()),
    ]
    out_paths = []
    for name, im in sprites:
        p = REF_DIR / name
        im.save(p)
        out_paths.append(p)
    for name in [
        "sm_tiles_organic.png", "tk_tiles_organic.png",
        "ts_tiles_organic.png", "mv_tiles_organic.png", "tg_tiles_organic.png",
    ]:
        out_paths.append(TILESET_DIR / name)
    raise SystemExit(audit_dir(out_paths))
