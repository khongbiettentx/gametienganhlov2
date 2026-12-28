import json
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BASE = r"d:\Downloads\project vibe code\game\game tu tien tieng anh\pixel_lang_truc"
GAME_ASSETS = r"d:\Downloads\project vibe code\game\game tu tien tieng anh\game\public\assets"
OUT_DIR = os.path.join(BASE, "preview")
os.makedirs(OUT_DIR, exist_ok=True)


def extract_stand_and_check(npc_name):
    strip_path = os.path.join(BASE, "npcs", npc_name, "strips", "walk_S_8f.png")
    stand_path = os.path.join(BASE, "npcs", npc_name, "strips", "stand_S.png")
    im = Image.open(strip_path).convert("RGBA")
    arr = np.asarray(im)
    alpha_vals = sorted(set(int(v) for v in np.unique(arr[..., 3])))
    a = arr[..., 3] > 0
    r, g, b = arr[..., 0].astype(int), arr[..., 1].astype(int), arr[..., 2].astype(int)
    mag = int((a & (r > 150) & (b > 140) & (g < np.minimum(r, b) - 35)).sum())
    # f2 (0-indexed frame 2 = 3rd frame)
    stand = im.crop((128, 0, 192, 64))
    stand.save(stand_path)
    sb = stand.getbbox()
    print(f"NPC {npc_name}: strip={im.size}, alpha={alpha_vals}, mag_px={mag}, stand_bbox={sb}, stand_wh=({sb[2]-sb[0]},{sb[3]-sb[1]})")
    return im, stand


def load_prop(name):
    p = os.path.join(BASE, "props", "final", f"{name}.png")
    jp = os.path.join(BASE, "props", "final", f"{name}.json")
    im = Image.open(p).convert("RGBA")
    meta = json.load(open(jp)) if os.path.exists(jp) else {}
    arr = np.asarray(im)
    # Count unique opaque RGB tones
    rgb = arr[arr[..., 3] > 0][:, :3]
    tones = len(set(map(tuple, rgb.tolist())))
    return im, meta, tones


def add_shadow(canvas, cx, cy, rx, ry, alpha=82):
    ov = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=(18, 28, 16, alpha))
    canvas.alpha_composite(ov)


def paste_bottom_center(canvas, im, cx, foot_y):
    w, h = im.size
    canvas.alpha_composite(im, (int(round(cx - w / 2)), int(round(foot_y - h))))


def checker(w, h, cell=8, c1=(58, 62, 66, 255), c2=(46, 50, 54, 255)):
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    yy, xx = np.indices((h, w))
    mask = ((xx // cell) + (yy // cell)) % 2 == 0
    arr[mask] = c1
    arr[~mask] = c2
    return Image.fromarray(arr, "RGBA")


def build_scene(tt_strip, tt_stand, th_strip, th_stand, hero_f0, props):
    W, H = 512, 320
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 255))

    # Ground from real truc_lam_tiles.png (7 tiles x 32x32 = 224x32)
    ts = Image.open(os.path.join(GAME_ASSETS, "maps", "tilesets", "truc_lam_tiles.png")).convert("RGBA")
    tiles = [ts.crop((i * 32, 0, (i + 1) * 32, 32)) for i in range(ts.width // 32)]
    # Tile IDs per TrucLamScene.js: 0 grass, 1 flower grass, 2 dirt, 3 mossy stone, 4 water, 5 bank, 6 top edge
    rng = np.random.default_rng(42)
    for row in range(H // 32):
        for col in range(W // 32):
            tid = 0
            if rng.random() < 0.16:
                tid = 1
            # Village dirt courtyard & curving lane
            cx_t, cy_t = col, row
            if (4 <= cy_t <= 6 and 2 <= cx_t <= 13) or (5 <= cx_t <= 10 and 6 <= cy_t <= 8):
                tid = 2
            if (cx_t in (4, 5, 11, 12) and cy_t == 4):
                tid = 3
            if (7 <= cx_t <= 8 and 5 <= cy_t <= 7):
                tid = 3
            canvas.alpha_composite(tiles[tid], (col * 32, row * 32))

    # Soft contact shadows & depth-sorted village corner props/actors
    nha1, _, _ = props["nha_truc_1"]
    nha2, _, _ = props["nha_truc_2"]
    gieng, _, _ = props["gieng_da"]
    sap, _, _ = props["sap_cho"]

    # Walk frames for living motion demo
    tt_walk = tt_strip.crop((0, 0, 64, 64))       # f0
    th_walk = th_strip.crop((4 * 64, 0, 5 * 64, 64))  # f4

    entities = [
        # (sort_y, shadow_rx, shadow_ry, shadow_dy, img, cx, foot_y, label)
        (146, 68, 12, -4, nha1, 126, 146, None),
        (150, 72, 13, -4, nha2, 378, 150, None),
        (228, 30, 9, -4, gieng, 116, 228, None),
        (224, 46, 10, -4, sap, 368, 224, None),
        (244, 15, 5, -3, tt_stand, 200, 244, "Thon Truong (f2 dung)"),
        (258, 15, 5, -3, hero_f0, 260, 258, "Hero (kiem_khach)"),
        (246, 15, 5, -3, th_stand, 318, 246, "Tieu Thuong (f2 dung)"),
        (286, 15, 5, -3, tt_walk, 118, 286, "Thon Truong (f0 di)"),
        (288, 15, 5, -3, th_walk, 408, 288, "Tieu Thuong (f4 di)"),
    ]
    entities.sort(key=lambda e: e[0])

    for _, srx, sry, sdy, im, cx, fy, _ in entities:
        add_shadow(canvas, cx, fy + sdy, srx, sry, alpha=86)
        paste_bottom_center(canvas, im, cx, fy)

    # Upscale 2x nearest-neighbor for crisp viewing (matches Phaser setScale(2) on hero)
    out2x = canvas.resize((W * 2, H * 2), Image.NEAREST)
    draw = ImageDraw.Draw(out2x)
    try:
        font = ImageFont.truetype("arial.ttf", 14)
        font_b = ImageFont.truetype("arialbd.ttf", 16)
    except Exception:
        font = ImageFont.load_default()
        font_b = font

    # Subtle top title banner
    draw.rectangle((12, 10, 620, 40), fill=(20, 28, 18, 210), outline=(210, 178, 98, 255), width=2)
    draw.text((22, 16), "PILOT LANG TRUC (1 goc, Top-Down 3/4, 2x nearest)  |  Hero cao 55px", fill=(248, 242, 220, 255), font=font_b)

    for _, _, _, _, _, cx, fy, label in entities:
        if label:
            lx = cx * 2
            ly = fy * 2 + 4
            bbox = draw.textbbox((0, 0), label, font=font)
            tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
            draw.rectangle((lx - tw // 2 - 4, ly, lx + tw // 2 + 4, ly + th + 4), fill=(18, 24, 16, 195))
            draw.text((lx - tw // 2, ly + 1), label, fill=(245, 240, 215, 255), font=font)

    out_path = os.path.join(OUT_DIR, "pilot_lang_truc_scene_2x.png")
    out2x.save(out_path)
    print("SAVED SCENE PREVIEW:", out_path, out2x.size)


def build_inspect(tt_strip, tt_stand, th_strip, th_stand, hero_f0, props):
    S = 3
    # Canvas size large enough for 3x inspection of strips + comparison + 4 props
    pad = 24
    W = 512 * S + pad * 2  # 1584
    H = 1280
    board = checker(W, H, cell=12, c1=(52, 56, 62, 255), c2=(42, 46, 51, 255))
    draw = ImageDraw.Draw(board)
    try:
        font = ImageFont.truetype("arial.ttf", 18)
        font_b = ImageFont.truetype("arialbd.ttf", 22)
    except Exception:
        font = ImageFont.load_default()
        font_b = font

    def header(y, text):
        draw.rectangle((pad, y, W - pad, y + 32), fill=(26, 32, 38, 240))
        draw.text((pad + 10, y + 4), text, fill=(242, 214, 128, 255), font=font_b)
        return y + 42

    y = 18
    y = header(y, "1) NPC 1: THON TRUONG LANG TRUC - walk_S 8f (studio_64, 64x64/frame, zoom 3x)")
    board.alpha_composite(tt_strip.resize((tt_strip.width * S, tt_strip.height * S), Image.NEAREST), (pad, y))
    for i in range(8):
        draw.text((pad + i * 64 * S + 6, y + 64 * S + 2), f"f{i}", fill=(220, 226, 232, 255), font=font)
    y += 64 * S + 34

    y = header(y, "2) NPC 2: TIEU THUONG CHO TRUC - walk_S 8f (studio_64, 64x64/frame, zoom 3x)")
    board.alpha_composite(th_strip.resize((th_strip.width * S, th_strip.height * S), Image.NEAREST), (pad, y))
    for i in range(8):
        draw.text((pad + i * 64 * S + 6, y + 64 * S + 2), f"f{i}", fill=(220, 226, 232, 255), font=font)
    y += 64 * S + 34

    y = header(y, "3) SO SANH TI LE 1:1 (zoom 3x): Hero hien tai (55px) vs Thon Truong (f2) vs Tieu Thuong (f2)")
    trio = [
        ("kiem_khach f0 (h=55px)", hero_f0),
        ("thon_truong f2", tt_stand),
        ("tieu_thuong f2", th_stand),
    ]
    tx = pad + 40
    for lbl, spr in trio:
        board.alpha_composite(spr.resize((spr.width * S, spr.height * S), Image.NEAREST), (tx, y))
        draw.text((tx, y + 64 * S + 4), lbl, fill=(235, 240, 245, 255), font=font)
        tx += 260
    # Draw baseline reference line under feet (y=61 of 64)
    draw.line((pad + 20, y + 61 * S, pad + 820, y + 61 * S), fill=(255, 196, 84, 180), width=2)
    y += 64 * S + 40

    y = header(y, "4) 4 PROPS LANG TRUC (prop_tool.py sheet + trim, check_sprite 0 FAIL, zoom 2x)")
    PS = 2
    px = pad + 20
    row_h = 0
    for name in ("nha_truc_1", "nha_truc_2", "gieng_da", "sap_cho"):
        im, meta, tones = props[name]
        if px + im.width * PS > W - pad:
            px = pad + 20
            y += row_h + 46
            row_h = 0
        board.alpha_composite(im.resize((im.width * PS, im.height * PS), Image.NEAREST), (px, y + max(0, 270 - im.height * PS)))
        draw.text((px, y + 276), f"{name}  ({im.width}x{im.height}px, {tones} tones)", fill=(235, 240, 245, 255), font=font)
        px += max(im.width * PS + 48, 300)
        row_h = max(row_h, im.height * PS)

    out_path = os.path.join(OUT_DIR, "pilot_assets_inspect_3x.png")
    board = board.crop((0, 0, W, min(H, y + 325)))
    board.save(out_path)
    print("SAVED INSPECT BOARD:", out_path, board.size)


def main():
    tt_strip, tt_stand = extract_stand_and_check("thon_truong")
    th_strip, th_stand = extract_stand_and_check("tieu_thuong")
    hero_sheet = Image.open(os.path.join(GAME_ASSETS, "characters", "spritesheets", "kiem_khach_sheet.png")).convert("RGBA")
    hero_f0 = hero_sheet.crop((0, 0, 64, 64))
    props = {n: load_prop(n) for n in ("nha_truc_1", "nha_truc_2", "gieng_da", "sap_cho")}
    for n, (im, meta, tones) in props.items():
        print(f"PROP {n}: {im.size}, tones={tones}, meta={meta}")
    build_scene(tt_strip, tt_stand, th_strip, th_stand, hero_f0, props)
    build_inspect(tt_strip, tt_stand, th_strip, th_stand, hero_f0, props)


if __name__ == "__main__":
    main()
