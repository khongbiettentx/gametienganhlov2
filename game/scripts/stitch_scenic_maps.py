#!/usr/bin/env python3
"""
Seamless panorama stitcher for the 6 Google Flow video-exact scenic maps.
Removes the tiny bottom-right Flow sparkle watermark via local median/inpaint blend,
then stitches 3 plates per zone using S-curve feathered overlap (~150px) + gentle
exposure/color harmonization along the seam zone.

Outputs to game/public/assets/maps/scenic_v2/:
  - map_son_mon.png     (vertical 3-plate stack: sm_3_north / sm_2_mid / sm_1_south)
  - map_truc_lam.png    (vertical 3-plate stack: tl_3_cave / tl_2_stream / tl_1_village)
  - map_ho_nguyet.png   (horizontal 3-plate pan: hn_1_pier | hn_2_island | hn_3_waterfall)
  - map_tuyet_son.png   (horizontal 3-plate pan: ts_1_village | ts_2_bridge | ts_3_cave)
  - map_ma_vuc.png      (horizontal 3-plate pan: mv_1_fortress | mv_2_bridge | mv_3_arena)
  - map_thien_gioi.png  (horizontal 3-plate pan: tg_1_courtyard | tg_2_bridge | tg_3_palace)
"""
import argparse
import json
import os
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]  # game/
OUT_DIR = ROOT / "public/assets/maps/scenic_v2"


def clean_sparkle_watermark(arr: np.ndarray) -> np.ndarray:
    """Erase Flow's fixed 4-point sparkle watermark in the bottom-right region using smooth transfinite edge blending."""
    out = arr.copy().astype(np.float32)
    h, w = out.shape[:2]
    # Measured across all 18 1376x768 Flow plates: center ~ (w-132, h-124), bbox ~ [1222..1272, 610..693]
    cx = int(round(w - 132.0 * w / 1376.0))
    cy = int(round(h - 124.0 * h / 768.0))
    rx = max(24, int(round(36.0 * w / 1376.0)))
    ry = max(32, int(round(48.0 * h / 768.0)))

    x0 = max(3, cx - rx)
    x1 = min(w - 4, cx + rx)
    y0 = max(3, cy - ry)
    y1 = min(h - 4, cy + ry)
    if x1 <= x0 + 4 or y1 <= y0 + 4:
        return arr

    # Smooth 3-px perimeter strips just outside the watermark box to avoid single-pixel noise streaks
    left_col = np.median(out[y0:y1, max(0, x0 - 5):x0, :], axis=1, keepdims=True)
    right_col = np.median(out[y0:y1, x1:min(w, x1 + 5), :], axis=1, keepdims=True)
    top_row = np.median(out[max(0, y0 - 5):y0, x0:x1, :], axis=0, keepdims=True)
    bot_row = np.median(out[y1:min(h, y1 + 5), x0:x1, :], axis=0, keepdims=True)

    pw, ph = x1 - x0, y1 - y0
    tx = np.linspace(0.0, 1.0, pw, dtype=np.float32)[None, :, None]
    ty = np.linspace(0.0, 1.0, ph, dtype=np.float32)[:, None, None]

    h_fill = left_col * (1.0 - tx) + right_col * tx
    v_fill = top_row * (1.0 - ty) + bot_row * ty
    fill = 0.5 * (h_fill + v_fill)

    # Smooth 4-point star / diamond feather mask so non-watermark texture outside the star stays 100% untouched
    yy, xx = np.mgrid[y0:y1, x0:x1]
    nd = (np.abs(xx - cx) / max(1.0, float(rx))) ** 0.72 + (np.abs(yy - cy) / max(1.0, float(ry))) ** 0.72
    alpha = np.clip((1.08 - nd) / 0.34, 0.0, 1.0)[..., None]
    alpha = alpha * alpha * (3.0 - 2.0 * alpha)

    # Preserve darker natural crevices inside the outer halo; strongly erase pixels brighter than the interpolated bg
    patch = out[y0:y1, x0:x1, :]
    p_lum = patch[..., 0] * 0.299 + patch[..., 1] * 0.587 + patch[..., 2] * 0.114
    f_lum = fill[..., 0] * 0.299 + fill[..., 1] * 0.587 + fill[..., 2] * 0.114
    bright_gate = np.clip((p_lum - f_lum + 8.0) / 14.0, 0.0, 1.0)[..., None]
    core_gate = np.clip((0.72 - nd) / 0.28, 0.0, 1.0)[..., None]
    w_blend = np.maximum(alpha * bright_gate, core_gate)

    out[y0:y1, x0:x1, :] = patch * (1.0 - w_blend) + fill * w_blend
    return np.clip(out, 0, 255).astype(np.uint8)


def s_curve(t: np.ndarray) -> np.ndarray:
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def harmonize_edge(img_a: np.ndarray, img_b: np.ndarray, overlap: int, axis: int) -> np.ndarray:
    """Gentle color/exposure shift on img_b to match img_a's seam mean (clamped ±18 to prevent washout)."""
    if axis == 1:  # horizontal: A left, B right
        sa = img_a[:, -overlap:, :].astype(np.float32)
        sb = img_b[:, :overlap, :].astype(np.float32)
    else:  # vertical: A top, B bottom
        sa = img_a[-overlap:, :, :].astype(np.float32)
        sb = img_b[:overlap, :, :].astype(np.float32)
    delta = np.clip((sa.mean(axis=(0, 1)) - sb.mean(axis=(0, 1))) * 0.45, -18.0, 18.0)
    # Apply stronger correction at the seam fading to 0 across the far half of img_b
    out = img_b.astype(np.float32)
    if axis == 1:
        w = np.linspace(1.0, 0.0, img_b.shape[1], dtype=np.float32)[None, :, None]
    else:
        w = np.linspace(1.0, 0.0, img_b.shape[0], dtype=np.float32)[:, None, None]
    return np.clip(out + delta[None, None, :] * w, 0, 255).astype(np.uint8)


def stitch_strip(paths, orientation: str, overlap: int = 128, max_dim: int = 3840) -> np.ndarray:
    imgs = []
    for p in paths:
        im = Image.open(p).convert("RGB")
        arr = clean_sparkle_watermark(np.asarray(im))
        imgs.append(arr)

    if orientation == "vertical":
        # Resize widths to common width (first image's width)
        tw = imgs[0].shape[1]
        imgs = [
            np.asarray(Image.fromarray(a).resize((tw, int(round(a.shape[0] * tw / a.shape[1]))), Image.Resampling.LANCZOS))
            if a.shape[1] != tw else a
            for a in imgs
        ]
        # Blend top -> mid -> bottom
        canvas = imgs[0]
        for nxt in imgs[1:]:
            nxt = harmonize_edge(canvas, nxt, min(overlap, canvas.shape[0] // 4, nxt.shape[0] // 4), axis=0)
            ov = min(overlap, canvas.shape[0] // 4, nxt.shape[0] // 4)
            h_new = canvas.shape[0] + nxt.shape[0] - ov
            out = np.zeros((h_new, tw, 3), dtype=np.float32)
            out[:canvas.shape[0] - ov] = canvas[:canvas.shape[0] - ov]
            alpha = s_curve(np.linspace(0.0, 1.0, ov, dtype=np.float32))[:, None, None]
            out[canvas.shape[0] - ov:canvas.shape[0]] = (
                canvas[canvas.shape[0] - ov:].astype(np.float32) * (1.0 - alpha)
                + nxt[:ov].astype(np.float32) * alpha
            )
            out[canvas.shape[0]:] = nxt[ov:]
            canvas = np.clip(out, 0, 255).astype(np.uint8)
        if canvas.shape[0] > max_dim:
            sc = max_dim / float(canvas.shape[0])
            canvas = np.asarray(Image.fromarray(canvas).resize((int(round(canvas.shape[1] * sc)), max_dim), Image.Resampling.LANCZOS))
    else:
        # Horizontal: resize heights to common height
        th = imgs[0].shape[0]
        imgs = [
            np.asarray(Image.fromarray(a).resize((int(round(a.shape[1] * th / a.shape[0])), th), Image.Resampling.LANCZOS))
            if a.shape[0] != th else a
            for a in imgs
        ]
        canvas = imgs[0]
        for nxt in imgs[1:]:
            nxt = harmonize_edge(canvas, nxt, min(overlap, canvas.shape[1] // 4, nxt.shape[1] // 4), axis=1)
            ov = min(overlap, canvas.shape[1] // 4, nxt.shape[1] // 4)
            w_new = canvas.shape[1] + nxt.shape[1] - ov
            out = np.zeros((th, w_new, 3), dtype=np.float32)
            out[:, :canvas.shape[1] - ov] = canvas[:, :canvas.shape[1] - ov]
            alpha = s_curve(np.linspace(0.0, 1.0, ov, dtype=np.float32))[None, :, None]
            out[:, canvas.shape[1] - ov:canvas.shape[1]] = (
                canvas[:, canvas.shape[1] - ov:].astype(np.float32) * (1.0 - alpha)
                + nxt[:, :ov].astype(np.float32) * alpha
            )
            out[:, canvas.shape[1]:] = nxt[:, ov:]
            canvas = np.clip(out, 0, 255).astype(np.uint8)
        if canvas.shape[1] > max_dim:
            sc = max_dim / float(canvas.shape[1])
            canvas = np.asarray(Image.fromarray(canvas).resize((max_dim, int(round(canvas.shape[0] * sc))), Image.Resampling.LANCZOS))
    return canvas


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", help="JSON mapping zone -> {orientation, paths, out, overlap?, max_dim?}")
    parser.add_argument("--out-dir", help="Optional override output directory")
    args = parser.parse_args()
    out_dir = Path(args.out_dir) if args.out_dir else OUT_DIR
    out_dir.mkdir(parents=True, exist_ok=True)
    if not args.config:
        print("Provide --config <json_path>")
        return 1
    with open(args.config, "r", encoding="utf-8") as f:
        cfg = json.load(f)
    for zone, spec in cfg.items():
        arr = stitch_strip(
            spec["paths"],
            spec["orientation"],
            overlap=int(spec.get("overlap", 128)),
            max_dim=int(spec.get("max_dim", 3600)),
        )
        out_path = out_dir / spec["out"]
        Image.fromarray(arr).save(out_path, optimize=True)
        kb = out_path.stat().st_size // 1024
        print(f"STITCHED [{zone}] -> {out_path.name}: {arr.shape[1]}x{arr.shape[0]} ({kb} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
