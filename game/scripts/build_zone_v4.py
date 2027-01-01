#!/usr/bin/env python3
"""
Multi-zone v4 Painted Scenic World helper (3840x2160, 3x2 exact 4:3 tiles).

Usage:
  python game/scripts/build_zone_v4.py slice  --master <img_path> --out <tiles_dir>
  python game/scripts/build_zone_v4.py stitch --spec <spec.json> --out <webp_path> --qa-dir <dir> [--feather 72]
  python game/scripts/build_zone_v4.py qa     --map <webp_path> --json <qa_data.json> --out <png_path>
  python game/scripts/build_zone_v4.py crop-grid --map <webp_path> --box x0,y0,x1,y1 --out <png_path> [--step 50]
"""
import argparse
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

WORLD_W = 3840
WORLD_H = 2160
TILE_W = 1600
TILE_H = 1200


def tile_boxes():
    xs = [0, 1120, 2240]
    ys = [0, 960]
    out = []
    for r, y0 in enumerate(ys):
        for c, x0 in enumerate(xs):
            out.append((r, c, x0, y0, x0 + TILE_W, y0 + TILE_H))
    return out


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
    cw = canvas_w[y0:y1, x0:x1]
    mask = cw > 0.25
    if int(mask.sum()) < 500:
        return tile_rgb
    ref = canvas_sum[y0:y1, x0:x1] / np.maximum(cw[..., None], 1e-6)
    diff = ref[mask] - tile_rgb[mask]
    shift = np.clip(diff.mean(axis=0), -18.0, 18.0)
    return np.clip(tile_rgb + shift * 0.65, 0.0, 255.0)


def slice_master(master_path: Path, out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    src = Image.open(master_path).convert("RGB")
    if src.size != (WORLD_W, WORLD_H):
        src = src.resize((WORLD_W, WORLD_H), Image.Resampling.LANCZOS)
    manifest = []
    for r, c, x0, y0, x1, y1 in tile_boxes():
        crop = src.crop((x0, y0, x1, y1))
        name = f"tile_r{r}_c{c}.png"
        crop.save(out_dir / name)
        manifest.append({"file": str((out_dir / name).resolve()), "row": r, "col": c, "box": [x0, y0, x1, y1]})
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Sliced 6 exact 4:3 tiles -> {out_dir}")


def check_registration(master_path: Path, items: list):
    master = np.asarray(Image.open(master_path).convert("L"), dtype=np.float32)
    mh, mw = master.shape
    sx, sy = mw / float(WORLD_W), mh / float(WORLD_H)
    for it in items:
        x0, y0, x1, y1 = it["box"]
        tw = int(round((x1 - x0) * sx))
        th = int(round((y1 - y0) * sy))
        px = int(round(x0 * sx))
        py = int(round(y0 * sy))
        t = np.asarray(Image.open(it["file"]).convert("L").resize((tw, th), Image.Resampling.BILINEAR), dtype=np.float32)
        t = (t - t.mean()) / (t.std() + 1e-5)
        p = master[py:py + th, px:px + tw]
        p = (p - p.mean()) / (p.std() + 1e-5)
        err = float(np.mean((p - t) ** 2))
        print(f"  reg r{it['row']}_c{it['col']} err={err:.4f}")


def stitch_spec(spec_path: Path, out_webp: Path, qa_dir: Path, feather_px: int = 72, master_path: Path = None):
    items = json.loads(spec_path.read_text(encoding="utf-8"))
    if master_path and master_path.exists():
        check_registration(master_path, items)

    canvas_sum = np.zeros((WORLD_H, WORLD_W, 3), dtype=np.float32)
    canvas_w = np.zeros((WORLD_H, WORLD_W), dtype=np.float32)

    for idx, it in enumerate(items):
        cand = Path(it["file"])
        if not cand.exists():
            raise FileNotFoundError(f"Missing tile: {cand}")
        x0, y0, x1, y1 = it["box"]
        tw, th = x1 - x0, y1 - y0
        im = Image.open(cand).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        arr = np.asarray(im, dtype=np.float32)
        if idx > 0:
            arr = _match_rgb_to_canvas(arr, canvas_sum, canvas_w, x0, y0, x1, y1)
        ax = np.array(_cosine_alpha(tw, feather_px if x0 > 0 else 0, feather_px if x1 < WORLD_W else 0), dtype=np.float32)
        ay = np.array(_cosine_alpha(th, feather_px if y0 > 0 else 0, feather_px if y1 < WORLD_H else 0), dtype=np.float32)
        w = np.outer(ay, ax)
        canvas_sum[y0:y1, x0:x1] += arr * w[..., None]
        canvas_w[y0:y1, x0:x1] += w

    out_arr = np.clip(canvas_sum / np.maximum(canvas_w[..., None], 1e-6), 0, 255).astype(np.uint8)
    out_img = Image.fromarray(out_arr, mode="RGB")
    out_webp.parent.mkdir(parents=True, exist_ok=True)
    out_img.save(out_webp, format="WEBP", quality=90, method=5)
    print(f"Saved seamless map: {out_webp} ({out_img.size[0]}x{out_img.size[1]}, {out_webp.stat().st_size // 1024} KB)")

    qa_dir.mkdir(parents=True, exist_ok=True)
    # 4-way seam junction crops (at x=1120..1600, y=960..1200 and x=2240..2720, y=960..1200)
    out_img.crop((960, 760, 1760, 1360)).save(qa_dir / "seam_l.png")
    out_img.crop((2080, 760, 2880, 1360)).save(qa_dir / "seam_r.png")

    # Full 200px grid overlay at 1920x1080
    rgba = out_img.convert("RGBA")
    ov = Image.new("RGBA", rgba.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    f = ImageFont.load_default()
    for gx in range(0, WORLD_W + 1, 200):
        d.line([(gx, 0), (gx, WORLD_H)], fill=(255, 255, 0, 110), width=2)
        d.text((gx + 6, 10), str(gx), fill=(255, 255, 0, 255), font=f)
        d.text((gx + 6, WORLD_H - 24), str(gx), fill=(255, 255, 0, 255), font=f)
    for gy in range(0, WORLD_H + 1, 200):
        d.line([(0, gy), (WORLD_W, gy)], fill=(0, 255, 255, 110), width=2)
        d.text((10, gy + 6), str(gy), fill=(0, 255, 255, 255), font=f)
        d.text((WORLD_W - 44, gy + 6), str(gy), fill=(0, 255, 255, 255), font=f)
    Image.alpha_composite(rgba, ov).convert("RGB").resize((1920, 1080), Image.Resampling.LANCZOS).save(qa_dir / "grid_200.png")
    print(f"Saved seam_l.png, seam_r.png, grid_200.png -> {qa_dir}")


def make_qa_overlay(map_path: Path, data_json: Path, out_png: Path):
    img = Image.open(map_path).convert("RGBA")
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    data = json.loads(data_json.read_text(encoding="utf-8"))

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
        "vfx": (255, 180, 60, 255),
    }
    for pt in data.get("points", []):
        x, y = int(pt["x"]), int(pt["y"])
        c = color_map.get(pt.get("kind", "npc"), (255, 255, 255, 255))
        r = 15 if pt.get("kind") in ("portal", "shrine", "spawn") else 10
        d.ellipse([x - r, y - r, x + r, y + r], fill=c, outline=(10, 12, 18, 255), width=3)
        lbl = pt.get("label", "")
        if lbl:
            d.rectangle([x + r + 2, y - 9, x + r + 8 + len(lbl) * 6, y + 7], fill=(12, 16, 26, 200))
            d.text((x + r + 5, y - 6), lbl, fill=c, font=font)

    comp = Image.alpha_composite(img, overlay).convert("RGB").resize((1920, 1080), Image.Resampling.LANCZOS)
    out_png.parent.mkdir(parents=True, exist_ok=True)
    comp.save(out_png)
    print(f"Saved QA overlay: {out_png}")


def crop_grid(map_path: Path, box_str: str, out_png: Path, step: int = 50):
    x0, y0, x1, y1 = [int(v) for v in box_str.split(",")]
    im = Image.open(map_path).convert("RGBA").crop((x0, y0, x1, y1))
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    f = ImageFont.load_default()
    for x in range(((x0 + step - 1) // step) * step, x1, step):
        lx = x - x0
        d.line([(lx, 0), (lx, y1 - y0)], fill=(255, 255, 0, 120 if x % (step * 2) == 0 else 65), width=1)
        if x % (step * 2) == 0:
            d.text((lx + 2, 4), str(x), fill=(255, 255, 0, 255), font=f)
    for y in range(((y0 + step - 1) // step) * step, y1, step):
        ly = y - y0
        d.line([(0, ly), (x1 - x0, ly)], fill=(0, 255, 255, 120 if y % (step * 2) == 0 else 65), width=1)
        if y % (step * 2) == 0:
            d.text((4, ly + 2), str(y), fill=(0, 255, 255, 255), font=f)
    Image.alpha_composite(im, ov).convert("RGB").save(out_png)
    print(f"Saved crop grid: {out_png}")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("slice")
    s.add_argument("--master", required=True)
    s.add_argument("--out", required=True)
    st = sub.add_parser("stitch")
    st.add_argument("--spec", required=True)
    st.add_argument("--out", required=True)
    st.add_argument("--qa-dir", required=True)
    st.add_argument("--feather", type=int, default=72)
    st.add_argument("--master", default=None)
    q = sub.add_parser("qa")
    q.add_argument("--map", required=True)
    q.add_argument("--json", required=True)
    q.add_argument("--out", required=True)
    cg = sub.add_parser("crop-grid")
    cg.add_argument("--map", required=True)
    cg.add_argument("--box", required=True)
    cg.add_argument("--out", required=True)
    cg.add_argument("--step", type=int, default=50)

    args = ap.parse_args()
    if args.cmd == "slice":
        slice_master(Path(args.master), Path(args.out))
    elif args.cmd == "stitch":
        stitch_spec(Path(args.spec), Path(args.out), Path(args.qa_dir), args.feather, Path(args.master) if args.master else None)
    elif args.cmd == "qa":
        make_qa_overlay(Path(args.map), Path(args.json), Path(args.out))
    elif args.cmd == "crop-grid":
        crop_grid(Path(args.map), args.box, Path(args.out), args.step)


if __name__ == "__main__":
    main()
