#!/usr/bin/env python3
"""
Masterplan, overlapping 3x2 tile slicer, seamless feathered stitcher,
and pixel-level QA overlay generator for Lang Khoi Dau v4 (3840x2160).

Usage:
  python game/scripts/generate_lkd_masterplan.py guide   --out <dir>
  python game/scripts/generate_lkd_masterplan.py slice   --master <img_path> --out <dir>
  python game/scripts/generate_lkd_masterplan.py stitch  --tiles <dir> --out <webp_path>
  python game/scripts/generate_lkd_masterplan.py qa      --map <webp_path> --json <qa_data.json> --out <png_path>
"""
import argparse
import json
import math
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

WORLD_W = 3840
WORLD_H = 2160

# 3 cols x 2 rows grid at EXACT 4:3 aspect (matches Nano Banana native 4:3 output — zero trimming!)
TILE_COLS = 3
TILE_ROWS = 2
TILE_W = 1600  # 3 tiles cover 3840 with 480px horizontal overlap per seam
TILE_H = 1200  # 2 tiles cover 2160 with 240px vertical overlap


def tile_boxes():
    """Return list of (row, col, x0, y0, x1, y1) inside WORLD_W x WORLD_H."""
    xs = [0, (WORLD_W - TILE_W) // 2, WORLD_W - TILE_W]
    ys = [0, WORLD_H - TILE_H]
    boxes = []
    for r, y0 in enumerate(ys):
        for c, x0 in enumerate(xs):
            boxes.append((r, c, x0, y0, x0 + TILE_W, y0 + TILE_H))
    return boxes


def make_guide(out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    img = Image.new("RGB", (WORLD_W, WORLD_H), (92, 134, 78))
    d = ImageDraw.Draw(img)

    # North mountain backdrop
    d.rectangle([0, 0, WORLD_W, 130], fill=(96, 108, 102))
    # NW Peach Blossom Hill & Old Shrine
    d.rounded_rectangle([140, 120, 1320, 690], radius=60, fill=(134, 168, 98), outline=(228, 150, 178), width=10)
    d.rectangle([620, 220, 920, 420], fill=(168, 118, 72), outline=(62, 40, 28), width=6)

    # NE Ancient Script Academy (walled courtyard with 4 symmetrical pavilions)
    d.rectangle([1480, 130, 2740, 720], fill=(204, 192, 164), outline=(92, 82, 74), width=22)
    for (px, py, col) in [
        (1640, 220, (74, 158, 210)),   # Listen
        (2320, 220, (148, 118, 210)),  # Speak
        (1640, 470, (214, 166, 62)),   # Read
        (2320, 470, (82, 174, 108)),   # Write
    ]:
        d.rectangle([px, py, px + 260, py + 170], fill=col, outline=(52, 38, 28), width=6)

    # East-North bamboo edge
    d.rectangle([2820, 140, 3760, 700], fill=(64, 114, 62))

    # Main East-West stone road axis
    d.rectangle([200, 1080, 2260, 1260], fill=(196, 184, 154))
    # Winding dirt road through Bamboo Forest to Bandit Camp & Gate
    d.polygon([(2240, 1100), (2620, 1040), (3040, 1140), (3760, 1140), (3760, 1290), (3040, 1290), (2600, 1190), (2240, 1260)], fill=(176, 142, 92))

    # West Martial Dojo & Training Ground
    d.rectangle([160, 800, 920, 1400], fill=(184, 172, 148), outline=(120, 72, 54), width=10)
    d.rectangle([380, 820, 700, 990], fill=(154, 64, 52))
    d.ellipse([380, 1060, 700, 1340], fill=(212, 200, 174), outline=(130, 106, 82), width=6)

    # Central Village Plaza & Market
    d.rectangle([960, 800, 2180, 1420], fill=(208, 194, 162))
    # Tavern / Inn (interior door)
    d.rectangle([1140, 820, 1480, 1030], fill=(138, 86, 52), outline=(48, 32, 20), width=6)
    # Teahouse (interior door)
    d.rectangle([1660, 820, 1960, 1020], fill=(116, 94, 72), outline=(48, 32, 20), width=6)
    # Blacksmith
    d.rectangle([1000, 1260, 1260, 1410], fill=(118, 78, 64), outline=(48, 32, 20), width=5)
    # Soup / Market stalls
    d.rectangle([1560, 1280, 1840, 1410], fill=(198, 126, 62), outline=(48, 32, 20), width=5)

    # North stone stairways down to plaza & academy gate
    d.rectangle([980, 620, 1140, 840], fill=(196, 188, 170))
    d.rectangle([2030, 700, 2190, 860], fill=(196, 188, 170))

    # East Bamboo Ambush Forest
    d.rectangle([2240, 720, 2940, 1460], fill=(56, 106, 56))
    d.polygon([(2240, 1100), (2620, 1040), (2940, 1120), (2940, 1280), (2600, 1190), (2240, 1260)], fill=(176, 142, 92))

    # Far-East Bandit Camp (wooden palisade ring) + Portal & Stone Gate
    d.ellipse([2960, 820, 3580, 1440], fill=(154, 128, 86), outline=(104, 68, 38), width=22)
    d.rectangle([3580, 1020, 3780, 1340], fill=(182, 166, 140))
    d.ellipse([3540, 1120, 3640, 1240], fill=(56, 210, 232))

    # South River flowing West -> East
    d.rectangle([0, 1490, WORLD_W, 1710], fill=(64, 148, 198))
    # Fishing pier
    d.rectangle([1300, 1450, 1440, 1590], fill=(148, 106, 62))
    # 3 wooden bridges
    for bx in [920, 1740, 2600]:
        d.rectangle([bx, 1460, bx + 160, 1740], fill=(166, 118, 68), outline=(72, 48, 28), width=6)

    # South Terraced Rice Fields
    d.rectangle([120, 1740, 3260, 2090], fill=(214, 184, 72))
    d.rectangle([120, 1760, 3260, 1860], fill=(192, 158, 92))  # dike path

    labels = [
        (460, 160, "NW: PEACH HILL & OLD SHRINE"),
        (1820, 150, "NE: ANCIENT ACADEMY (4 SHRINES)"),
        (320, 1040, "WEST: DOJO"),
        (1260, 1110, "CENTER: VILLAGE PLAZA & MARKET"),
        (2400, 920, "BAMBOO FOREST"),
        (3120, 1090, "BANDIT CAMP (BOSS)"),
        (3550, 980, "GATE -> SON MON"),
        (1200, 1560, "RIVER / 3 BRIDGES / PIER"),
        (1200, 1890, "SOUTH: TERRACED RICE FIELDS & BOARS"),
    ]
    font = ImageFont.load_default()
    for lx, ly, text in labels:
        d.text((lx, ly), text, fill=(20, 20, 20), font=font)

    out_path = out_dir / "masterplan_guide_lkd.png"
    img.save(out_path)
    print(f"Saved guide: {out_path} ({img.size[0]}x{img.size[1]})")


def slice_master(master_path: Path, out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    src = Image.open(master_path).convert("RGB")
    if src.size != (WORLD_W, WORLD_H):
        src = src.resize((WORLD_W, WORLD_H), Image.Resampling.LANCZOS)
    manifest = []
    for r, c, x0, y0, x1, y1 in tile_boxes():
        crop = src.crop((x0, y0, x1, y1))
        name = f"tile_r{r}_c{c}.png"
        p = out_dir / name
        crop.save(p)
        manifest.append({"file": name, "row": r, "col": c, "box": [x0, y0, x1, y1]})
        print(f"Sliced {name}: {crop.size[0]}x{crop.size[1]} @ ({x0},{y0})-({x1},{y1})")
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")


def _cosine_alpha(size: int, fade_lo: int, fade_hi: int):
    vals = [1.0] * size
    if fade_lo > 0:
        for i in range(min(fade_lo, size)):
            vals[i] = 0.5 - 0.5 * math.cos(math.pi * (i + 0.5) / fade_lo)
    if fade_hi > 0:
        for i in range(min(fade_hi, size)):
            vals[size - 1 - i] = min(vals[size - 1 - i], 0.5 - 0.5 * math.cos(math.pi * (i + 0.5) / fade_hi))
    return vals


def _match_rgb_to_canvas(tile_rgb, canvas_sum, canvas_w, x0, y0, x1, y1):
    """Subtle mean-shift colour/luminance matching in overlap region."""
    import numpy as np

    cw = canvas_w[y0:y1, x0:x1]
    mask = cw > 0.25
    if int(mask.sum()) < 500:
        return tile_rgb
    ref = canvas_sum[y0:y1, x0:x1] / np.maximum(cw[..., None], 1e-6)
    diff = ref[mask] - tile_rgb[mask]
    shift = np.clip(diff.mean(axis=0), -18.0, 18.0)
    return np.clip(tile_rgb + shift * 0.65, 0.0, 255.0)


def stitch_tiles(tiles_dir: Path, out_webp: Path, feather_px: int = 200, spec_path: Path = None):
    import numpy as np

    if spec_path and spec_path.exists():
        items = json.loads(spec_path.read_text(encoding="utf-8"))
    else:
        items = [
            {"file": str(tiles_dir / f"tile_r{r}_c{c}_refined.png"), "box": [x0, y0, x1, y1], "row": r, "col": c}
            for r, c, x0, y0, x1, y1 in tile_boxes()
        ]
    canvas_sum = np.zeros((WORLD_H, WORLD_W, 3), dtype=np.float32)
    canvas_w = np.zeros((WORLD_H, WORLD_W), dtype=np.float32)

    for idx, it in enumerate(items):
        cand = Path(it["file"])
        if not cand.exists():
            alt = tiles_dir / f"tile_r{it['row']}_c{it['col']}.png"
            if alt.exists():
                cand = alt
            else:
                raise FileNotFoundError(f"Missing tile: {cand}")
        x0, y0, x1, y1 = it["box"]
        tw, th = x1 - x0, y1 - y0
        im = Image.open(cand).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        arr = np.asarray(im, dtype=np.float32)
        if idx > 0:
            arr = _match_rgb_to_canvas(arr, canvas_sum, canvas_w, x0, y0, x1, y1)

        f_lo_x = feather_px if x0 > 0 else 0
        f_hi_x = feather_px if x1 < WORLD_W else 0
        f_lo_y = feather_px if y0 > 0 else 0
        f_hi_y = feather_px if y1 < WORLD_H else 0
        ax = np.array(_cosine_alpha(tw, f_lo_x, f_hi_x), dtype=np.float32)
        ay = np.array(_cosine_alpha(th, f_lo_y, f_hi_y), dtype=np.float32)
        w = np.outer(ay, ax)

        canvas_sum[y0:y1, x0:x1] += arr * w[..., None]
        canvas_w[y0:y1, x0:x1] += w
        print(f"Stitched {cand.name} -> ({x0},{y0})-({x1},{y1})")

    out_arr = np.clip(canvas_sum / np.maximum(canvas_w[..., None], 1e-6), 0, 255).astype(np.uint8)
    out_img = Image.fromarray(out_arr, mode="RGB")
    out_webp.parent.mkdir(parents=True, exist_ok=True)
    out_img.save(out_webp, format="WEBP", quality=90, method=5)
    print(f"Saved seamless map: {out_webp} ({out_img.size[0]}x{out_img.size[1]}, {out_webp.stat().st_size // 1024} KB)")

    # Also save seam zoom crops next to out_dir? Only if requested via env or scratch.


def make_qa_overlay(map_path: Path, data_json: Path, out_png: Path):
    img = Image.open(map_path).convert("RGBA")
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    data = json.loads(data_json.read_text(encoding="utf-8"))

    # Water / cliffs / solids / bridges
    for r in data.get("waterRects", []):
        d.rectangle([r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]], fill=(30, 120, 255, 65), outline=(90, 190, 255, 220), width=3)
    for r in data.get("cliffRects", []):
        d.rectangle([r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]], fill=(220, 40, 40, 55), outline=(255, 90, 90, 200), width=2)
    for r in data.get("solidRects", []):
        d.rectangle([r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]], fill=(255, 80, 0, 65), outline=(255, 140, 40, 220), width=2)
    for r in data.get("bridgeRects", []):
        d.rectangle([r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]], fill=(80, 240, 120, 75), outline=(140, 255, 160, 230), width=3)
    for fs in data.get("foregroundStrips", []):
        d.rectangle([fs["x"], fs["y"], fs["x"] + fs["w"], fs["y"] + fs["h"]], outline=(255, 230, 80, 230), width=3)
        d.line([fs["x"], fs["depthY"], fs["x"] + fs["w"], fs["depthY"]], fill=(255, 100, 255, 240), width=3)

    font = ImageFont.load_default()
    color_map = {
        "spawn": (255, 255, 255, 255),
        "shrine": (56, 189, 248, 255),
        "npc": (74, 222, 128, 255),
        "door": (250, 204, 21, 255),
        "fish": (96, 165, 250, 255),
        "puzzle": (192, 132, 252, 255),
        "portal": (34, 211, 238, 255),
        "patrol": (248, 113, 113, 255),
        "block": (251, 146, 60, 255),
        "sign": (253, 230, 138, 255),
    }
    for pt in data.get("points", []):
        x, y = int(pt["x"]), int(pt["y"])
        c = color_map.get(pt.get("kind", "npc"), (255, 255, 255, 255))
        r = 16 if pt.get("kind") in ("portal", "shrine", "spawn") else 11
        d.ellipse([x - r, y - r, x + r, y + r], fill=c, outline=(10, 12, 18, 255), width=3)
        label = pt.get("label", "")
        if label:
            d.rectangle([x + r + 2, y - 9, x + r + 8 + len(label) * 6, y + 7], fill=(12, 16, 26, 200))
            d.text((x + r + 5, y - 6), label, fill=c, font=font)

    # Coordinate grid every 400px for visual measurement
    for gx in range(0, WORLD_W + 1, 400):
        d.line([(gx, 0), (gx, WORLD_H)], fill=(255, 255, 255, 55), width=1)
        d.text((gx + 6, 8), str(gx), fill=(255, 255, 200, 220), font=font)
    for gy in range(0, WORLD_H + 1, 400):
        d.line([(0, gy), (WORLD_W, gy)], fill=(255, 255, 255, 55), width=1)
        d.text((8, gy + 6), str(gy), fill=(255, 255, 200, 220), font=font)

    comp = Image.alpha_composite(img, overlay).convert("RGB")
    comp = comp.resize((1920, 1080), Image.Resampling.LANCZOS)
    out_png.parent.mkdir(parents=True, exist_ok=True)
    comp.save(out_png)
    print(f"Saved QA overlay: {out_png}")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)

    g = sub.add_parser("guide")
    g.add_argument("--out", required=True)

    s = sub.add_parser("slice")
    s.add_argument("--master", required=True)
    s.add_argument("--out", required=True)

    st = sub.add_parser("stitch")
    st.add_argument("--tiles", required=True)
    st.add_argument("--out", required=True)
    st.add_argument("--feather", type=int, default=200)
    st.add_argument("--spec", default=None)

    q = sub.add_parser("qa")
    q.add_argument("--map", required=True)
    q.add_argument("--json", required=True)
    q.add_argument("--out", required=True)

    args = ap.parse_args()
    if args.cmd == "guide":
        make_guide(Path(args.out))
    elif args.cmd == "slice":
        slice_master(Path(args.master), Path(args.out))
    elif args.cmd == "stitch":
        stitch_tiles(Path(args.tiles), Path(args.out), feather_px=args.feather, spec_path=Path(args.spec) if args.spec else None)
    elif args.cmd == "qa":
        make_qa_overlay(Path(args.map), Path(args.json), Path(args.out))


if __name__ == "__main__":
    main()
