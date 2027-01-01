#!/usr/bin/env python3
"""Safely optimize heavy VFX PNG atlases (>200 KB) in game/public/vfx/ using Pillow.
Preserves exact pixel dimensions, alpha transparency, PNG format, and verifies integrity before replacing.
"""
from pathlib import Path
from PIL import Image
import os
import sys

VFX_DIR = Path(__file__).resolve().parent.parent / "public" / "vfx"
THRESHOLD_BYTES = 200 * 1024


def optimize_png(path: Path):
    orig_size = path.stat().st_size
    if orig_size <= THRESHOLD_BYTES:
        return orig_size, orig_size, "skip_small"

    tmp_path = path.with_suffix(".opt.tmp.png")
    try:
        with Image.open(path) as im:
            orig_size_wh = im.size
            rgba = im.convert("RGBA")
            # Try lossless-feeling palette quantization (256 colors, FASTOCTREE, zero dither) for pixel-art VFX
            q = rgba.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
            q.save(tmp_path, format="PNG", optimize=True, compress_level=9)

        # Verify integrity and exact dimensions before replacing
        with Image.open(tmp_path) as check:
            check.verify()
        with Image.open(tmp_path) as check2:
            if check2.size != orig_size_wh:
                raise ValueError(f"size mismatch {check2.size} != {orig_size_wh}")

        new_size = tmp_path.stat().st_size
        if new_size < orig_size * 0.92:
            os.replace(tmp_path, path)
            return orig_size, new_size, "quant256"
        else:
            tmp_path.unlink(missing_ok=True)
            # Fall back to lossless PNG recompression
            with Image.open(path) as im:
                im.save(tmp_path, format="PNG", optimize=True, compress_level=9)
            new_size2 = tmp_path.stat().st_size
            if new_size2 < orig_size:
                os.replace(tmp_path, path)
                return orig_size, new_size2, "lossless"
            tmp_path.unlink(missing_ok=True)
            return orig_size, orig_size, "keep_orig"
    except Exception as exc:
        tmp_path.unlink(missing_ok=True)
        print(f"WARN {path.name}: {exc}", file=sys.stderr)
        return orig_size, orig_size, "error"


def main():
    if not VFX_DIR.exists():
        print(f"Missing {VFX_DIR}", file=sys.stderr)
        sys.exit(1)

    total_before = 0
    total_after = 0
    changed = 0
    for png in sorted(VFX_DIR.rglob("*.png")):
        b, a, mode = optimize_png(png)
        total_before += b
        total_after += a
        if a < b:
            changed += 1
            pct = (1 - a / b) * 100
            print(f"OPT [{mode}] {png.relative_to(VFX_DIR)}: {b/1024:.0f} KB -> {a/1024:.0f} KB (-{pct:.1f}%)")

    saved_mb = (total_before - total_after) / (1024 * 1024)
    print(
        f"\nDONE: {changed} PNGs optimized | "
        f"{total_before/(1024*1024):.2f} MB -> {total_after/(1024*1024):.2f} MB "
        f"(saved {saved_mb:.2f} MB)"
    )


if __name__ == "__main__":
    main()
