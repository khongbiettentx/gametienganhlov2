#!/usr/bin/env python3
"""
Slice an AI-generated VFX video (e.g., vfx_nguyet_giao_wave.mp4, ~3s on solid #000000 black background)
into a crisp horizontal pixel-art spritesheet for Phaser 3 BlendModes.ADD playback.

Usage:
    python game/scripts/slice_vfx_video.py --input vfx_nguyet_giao_wave.mp4 --start 0.8 --duration 1.1 --fps 10 --size 160
"""
import argparse
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    print("ERROR: Pillow is required. Install with: pip install pillow", file=sys.stderr)
    sys.exit(1)


def main():
    parser = argparse.ArgumentParser(description="Slice VFX video into horizontal pixel spritesheet")
    parser.add_argument("--input", default="vfx_nguyet_giao_wave.mp4", help="Input MP4/WebM video path")
    parser.add_argument("--start", type=float, default=0.8, help="Climax start time in seconds (default: 0.8)")
    parser.add_argument("--duration", type=float, default=1.1, help="Climax duration in seconds, 0.9-1.2s (default: 1.1)")
    parser.add_argument("--fps", type=int, default=10, help="Output frame rate (default: 10)")
    parser.add_argument("--size", type=int, default=160, help="Square frame size in pixels (default: 160)")
    parser.add_argument(
        "--output",
        default="game/public/assets/vfx/vfx_nguyet_giao_wave.png",
        help="Output horizontal spritesheet PNG path",
    )
    args = parser.parse_args()

    in_path = Path(args.input)
    if not in_path.exists():
        print(f"MISSING INPUT: {in_path.resolve()} not found.")
        print("Place vfx_nguyet_giao_wave.mp4 next to the project or pass --input <path>.")
        sys.exit(2)

    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        print("MISSING FFMPEG: 'ffmpeg' was not found in PATH.")
        print("Install ffmpeg (e.g. winget install Gyan.FFmpeg) and re-run this script.")
        sys.exit(3)

    if args.duration < 0.5 or args.duration > 3.0:
        print(f"WARNING: duration={args.duration}s is outside recommended 0.9-1.2s climax window.")

    with tempfile.TemporaryDirectory(prefix="vfx_slice_") as tmpdir:
        pattern = os.path.join(tmpdir, "frame_%03d.png")
        vf = f"fps={args.fps},scale={args.size}:{args.size}:flags=neighbor"
        cmd = [
            ffmpeg,
            "-y",
            "-ss", f"{args.start:.3f}",
            "-t", f"{args.duration:.3f}",
            "-i", str(in_path),
            "-vf", vf,
            "-pix_fmt", "rgb24",
            pattern,
        ]
        print("Running:", " ".join(cmd))
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            print("ffmpeg failed:", res.stderr, file=sys.stderr)
            sys.exit(res.returncode)

        frame_files = sorted(Path(tmpdir).glob("frame_*.png"))
        if not frame_files:
            print("ERROR: No frames extracted. Check --start and --duration.", file=sys.stderr)
            sys.exit(4)

        count = len(frame_files)
        sheet_w = count * args.size
        sheet_h = args.size
        sheet = Image.new("RGB", (sheet_w, sheet_h), (0, 0, 0))
        for idx, fp in enumerate(frame_files):
            with Image.open(fp) as im:
                rgb = im.convert("RGB")
                if rgb.size != (args.size, args.size):
                    rgb = rgb.resize((args.size, args.size), Image.NEAREST)
                sheet.paste(rgb, (idx * args.size, 0))

        out_path = Path(args.output)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        sheet.save(out_path, optimize=True)
        print(f"OK: {out_path} ({sheet_w}x{sheet_h}, {count} frames @ {args.fps} FPS, {args.size}x{args.size}/frame)")


if __name__ == "__main__":
    main()
