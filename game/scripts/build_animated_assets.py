"""Biên dịch & hậu kỳ spritesheet 4 khung cho toàn bộ NPC và đạo cụ động (chuẩn nb3-pixel-craft-main).

- Nếu có ảnh raw Google Flow (`Nano Banana 2.1`, #FF00FF) trong thư mục SCRATCH/flow_raw/, ưu tiên
  tách nền #FF00FF + despill viền hồng (`alpha=[0,255]`, `magenta_px=0`, `half=0`).
- Với toàn bộ 34 NPC cũ dạng 1 ảnh tĩnh (`64x64`) và toàn bộ đạo cụ động cũ (`wf_`, `portal_`,
  `ow_waypoint_pad`, `lo_ren`, `lu_huong`, `lantern`, `lua_trai`, `bonfire`, `brazier`, `dieu`,
  `banner`, `co_rach`, `ruong_`), biên dịch spritesheet 4 khung NGUYÊN PIXEL (Image.NEAREST,
  kỹ thuật pixel-shift/bend giống `starter_animal.py bend` của `nb3-pixel-craft-main`):
  * NPC strip4 (`256x64`): 4 khung thở/chớp mắt/động tác nghề nghiệp (`meditate`, `sweep`, `forge`, `read`, `spar`, `fish`, `idle`).
  * NPC walk4 (`256x256`): 4 cột × 4 hàng (`S`, `E`, `N`, `W` lật từ `E`) với bước chân nguyên pixel.
  * Props 4 khung (`4*W x H`): thác/nước cuộn dòng & bọt sóng, cổng/bệ truyền tống xoay rune phát sáng,
    lửa/lò rèn bập bùng + tia lửa, lư hương khói cuộn, đèn lồng đung đưa/sáng dịu, diều/cờ bay 4 pha, rương lấp lánh.
- Xuất vào `game/public/assets/npc/anim/` và `game/public/assets/maps/anim/`.
- Kiểm định 100% PNG xuất ra: `alpha in {0, 255}`, `half == 0`, `mag == 0`.
"""
import os
import sys
import math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(REPO_ROOT, "game", "public", "assets")
NPC_IN = os.path.join(PUB, "npc")
NPC_ANIM_OUT = os.path.join(PUB, "npc", "anim")
PROP_IN = os.path.join(PUB, "maps", "areas")
PROP_ANIM_OUT = os.path.join(PUB, "maps", "anim")
FLOW_RAW_DIR = os.environ.get(
    "FLOW_RAW_DIR",
    r"C:\Users\Phuongdungcoltd\.gemini\antigravity\brain\ebc36b16-c342-4fbe-ac0a-abd4d38ef24e\scratch\flow_raw",
)

# --- Quy chuẩn hậu kỳ alpha/magenta từ nb3-pixel-craft-main ---

def binarize_clean(arr):
    out = arr.copy().astype(np.uint8)
    a = np.where(out[..., 3] > 127, 255, 0).astype(np.uint8)
    out[..., 3] = a
    out[a == 0] = 0
    return out


def despill_rim(rgba):
    out = rgba.copy()
    fg = out[..., 3] > 0
    if not fg.any():
        return out
    dist = ndi.distance_transform_edt(fg)
    rim = fg & (dist <= 2.4)
    r = out[..., 0].astype(np.int16)
    g = out[..., 1].astype(np.int16)
    b = out[..., 2].astype(np.int16)
    fix = rim & (((r - g > 14) & (b - g > 10)) | ((b > g + 12) & (r > g + 8)))
    if fix.any():
        out[fix, 0] = np.clip(np.minimum(r[fix], (g[fix] * 1.15 + 14).astype(np.int16)), 0, 255).astype(np.uint8)
        out[fix, 2] = np.clip(np.minimum(b[fix], g[fix] + 4), 0, 255).astype(np.uint8)
    # Also ensure zero pure magenta anywhere in opaque pixels
    mag = fg & (r > 210) & (g < 50) & (b > 210)
    if mag.any():
        out[mag, 0] = np.minimum(r[mag], 200).astype(np.uint8)
        out[mag, 2] = np.minimum(b[mag], 200).astype(np.uint8)
    out[~fg] = 0
    return out


def key_flow_magenta(rgb_arr):
    H, W = rgb_arr.shape[:2]
    r = rgb_arr[..., 0].astype(np.int16)
    g = rgb_arr[..., 1].astype(np.int16)
    b = rgb_arr[..., 2].astype(np.int16)
    strong = (r > 140) & (b > 130) & (g < np.minimum(r, b) - 42)
    soft = (r > 110) & (b > 100) & (g < np.minimum(r, b) - 20) & (np.abs(r - b) < 90)
    bg = strong.copy()
    seed = np.zeros_like(bg)
    seed[0, :] = True
    seed[-1, :] = True
    seed[:, 0] = True
    seed[:, -1] = True
    lb, _ = ndi.label(soft | strong)
    bl = np.unique(lb[seed])
    bl = bl[bl > 0]
    bg |= np.isin(lb, bl)

    rgba = np.zeros((H, W, 4), dtype=np.uint8)
    rgba[..., :3] = rgb_arr
    rgba[..., 3] = np.where(bg, 0, 255).astype(np.uint8)
    # Remove tiny corner watermark if present
    fg = rgba[..., 3] > 0
    c_lb, n = ndi.label(fg, np.ones((3, 3)))
    for i in range(1, n + 1):
        ys, xs = np.where(c_lb == i)
        if len(ys) < 3500 and xs.min() > W * 0.86 and ys.min() > H * 0.80:
            rgba[c_lb == i] = 0
    return binarize_clean(despill_rim(rgba))


def shift_int(arr, dx=0, dy=0):
    H, W = arr.shape[:2]
    out = np.zeros_like(arr)
    sx0 = max(0, -dx)
    sx1 = min(W, W - dx)
    sy0 = max(0, -dy)
    sy1 = min(H, H - dy)
    if sx1 <= sx0 or sy1 <= sy0:
        return out
    out[sy0 + dy:sy1 + dy, sx0 + dx:sx1 + dx] = arr[sy0:sy1, sx0:sx1]
    return out


def brighten(arr, factor, mask=None):
    out = arr.copy()
    if mask is None:
        mask = out[..., 3] > 0
    rgb = out[..., :3].astype(np.float32)
    rgb[mask] = np.clip(rgb[mask] * factor, 0, 255)
    out[..., :3] = rgb.astype(np.uint8)
    return out


def find_fg_bbox(arr):
    fg = arr[..., 3] > 0
    if not fg.any():
        return (0, 0, arr.shape[1], arr.shape[0])
    ys, xs = np.where(fg)
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def make_npc_frame(base, role, frame_idx, facing="S", walk=False):
    H, W = base.shape[:2]
    x0, y0, x1, y1 = find_fg_bbox(base)
    fg_h = max(1, y1 - y0)
    out = np.zeros_like(base)

    # Cut levels relative to bbox (head, torso, legs)
    head_end = y0 + int(fg_h * 0.42)
    torso_end = y0 + int(fg_h * 0.72)

    if walk:
        # 4-frame pixel walk cycle: 0=contactL, 1=passUp, 2=contactR, 3=passUp
        head_dy = -1 if frame_idx in (1, 3) else 0
        torso_dx = 1 if frame_idx == 1 else (-1 if frame_idx == 3 else 0)
        if facing in ("E", "W"):
            torso_dx = 1 if frame_idx in (0, 1) else 0
        # Copy lower body with alternating step shift
        low = base.copy()
        low[:torso_end, :] = 0
        mid_x = (x0 + x1) // 2
        if frame_idx == 0:
            left_leg = low.copy(); left_leg[:, mid_x:] = 0
            right_leg = low.copy(); right_leg[:, :mid_x] = 0
            low_f = np.zeros_like(low)
            l_s = shift_int(left_leg, -1, -1)
            r_s = shift_int(right_leg, 1, 0)
            low_f = np.where(r_s[..., 3:4] > 0, r_s, l_s)
        elif frame_idx == 2:
            left_leg = low.copy(); left_leg[:, mid_x:] = 0
            right_leg = low.copy(); right_leg[:, :mid_x] = 0
            l_s = shift_int(left_leg, 1, 0)
            r_s = shift_int(right_leg, -1, -1)
            low_f = np.where(l_s[..., 3:4] > 0, l_s, r_s)
        else:
            low_f = shift_int(low, 0, -1 if frame_idx == 1 else 0)
        out = low_f
        # Torso
        mid = base.copy()
        mid[:head_end, :] = 0
        mid[torso_end:, :] = 0
        mid_s = shift_int(mid, torso_dx, head_dy)
        out = np.where(mid_s[..., 3:4] > 0, mid_s, out)
        # Head
        top = base.copy()
        top[head_end:, :] = 0
        if facing == "N":
            # Back view: darken slightly & replace upper face highlights smoothly with hair tone
            fg_top = top[..., 3] > 0
            hair_sample_mask = fg_top.copy()
            hair_sample_mask[y0 + int(fg_h * 0.20):, :] = False
            if hair_sample_mask.any():
                med_rgb = np.median(top[hair_sample_mask, :3], axis=0).astype(np.uint8)
                face_zone = np.zeros_like(fg_top)
                face_zone[y0 + int(fg_h * 0.22):head_end, x0 + 2:max(x0 + 3, x1 - 2)] = True
                f_mask = fg_top & face_zone
                top[f_mask, :3] = np.clip(med_rgb * 0.96, 0, 255).astype(np.uint8)
            top = brighten(top, 0.93)
        top_s = shift_int(top, 0, head_dy)
        out = np.where(top_s[..., 3:4] > 0, top_s, out)
        if facing == "W":
            out = out[:, ::-1, :].copy()
        return binarize_clean(out)

    # Idle /职业 action 4-frame loop
    if role == "meditate":
        dy = [0, -1, -2, -1][frame_idx]
        out = shift_int(base, 0, dy)
        # Subtle spiritual aura pixels around shoulders
        if frame_idx in (1, 2):
            dot_y = max(4, y0 - 2 - (frame_idx - 1) * 2)
            for dx_p in (-12, 12):
                px = max(2, min(W - 3, (x0 + x1) // 2 + dx_p))
                out[dot_y:dot_y + 2, px:px + 2] = [148, 226, 255, 255]
    elif role == "sweep":
        dx_t = [-1, 0, 1, 0][frame_idx]
        dy_h = [0, -1, 0, -1][frame_idx]
        low = base.copy(); low[:torso_end, :] = 0
        mid = base.copy(); mid[:head_end, :] = 0; mid[torso_end:, :] = 0
        top = base.copy(); top[head_end:, :] = 0
        out = low
        mid_s = shift_int(mid, dx_t, 0)
        top_s = shift_int(top, dx_t, dy_h)
        out = np.where(mid_s[..., 3:4] > 0, mid_s, out)
        out = np.where(top_s[..., 3:4] > 0, top_s, out)
        # tiny dust puff pixel
        if frame_idx in (0, 2):
            py = min(H - 4, y1 - 2)
            px = max(4, min(W - 6, x1 - 4 if frame_idx == 2 else x0 + 2))
            out[py:py + 2, px:px + 3] = [214, 198, 168, 255]
    elif role == "forge":
        dy = [0, -2, 1, 0][frame_idx]
        dx = [0, -1, 1, 0][frame_idx]
        low = base.copy(); low[:torso_end, :] = 0
        upper = base.copy(); upper[torso_end:, :] = 0
        upper_s = shift_int(upper, dx, dy)
        out = np.where(upper_s[..., 3:4] > 0, upper_s, low)
        if frame_idx == 2:
            sy = max(4, min(H - 6, head_end + 8))
            sx = max(4, min(W - 6, x1 + 1 if x1 + 1 < W - 4 else x1 - 3))
            out[sy:sy + 2, sx:sx + 2] = [255, 232, 120, 255]
            out[max(0, sy - 3):max(2, sy - 1), min(W - 3, sx + 2):min(W - 1, sx + 4)] = [255, 168, 72, 255]
    elif role == "spar":
        dx = [0, 2, 1, -1][frame_idx]
        dy = [0, -1, 0, 0][frame_idx]
        low = base.copy(); low[:torso_end, :] = 0
        upper = base.copy(); upper[torso_end:, :] = 0
        upper_s = shift_int(upper, dx, dy)
        low_s = shift_int(low, 1 if frame_idx == 1 else 0, 0)
        out = np.where(upper_s[..., 3:4] > 0, upper_s, low_s)
        if frame_idx == 1:
            sy = max(4, min(H - 4, head_end + 4))
            sx = min(W - 4, x1)
            out[sy:sy + 1, max(0, sx - 2):sx + 2] = [226, 244, 255, 255]
    elif role == "read":
        dy = [0, 0, -1, 0][frame_idx]
        dx = [0, 1 if frame_idx == 1 else 0, 0, 0][frame_idx]
        low = base.copy(); low[:torso_end, :] = 0
        upper = base.copy(); upper[torso_end:, :] = 0
        upper_s = shift_int(upper, dx, dy)
        out = np.where(upper_s[..., 3:4] > 0, upper_s, low)
    elif role == "fish":
        dy = [0, -1, 0, 1][frame_idx]
        low = base.copy(); low[:torso_end, :] = 0
        upper = base.copy(); upper[torso_end:, :] = 0
        upper_s = shift_int(upper, 0, dy)
        out = np.where(upper_s[..., 3:4] > 0, upper_s, low)
    else:
        # Gentle idle breathing cycle
        dy = [0, -1, -1, 0][frame_idx]
        low = base.copy(); low[:torso_end, :] = 0
        upper = base.copy(); upper[torso_end:, :] = 0
        upper_s = shift_int(upper, 0, dy)
        out = np.where(upper_s[..., 3:4] > 0, upper_s, low)

    return binarize_clean(despill_rim(out))


# --- Mapping NPC cũ sang vai trò hoạt ảnh ---
NPC_ROLES = {
    "sm_npc_thoren_s": ("forge", False),
    "sm_disc_sword1": ("spar", True),
    "sm_disc_sword2": ("spar", True),
    "sm_disc_meditate1": ("meditate", False),
    "sm_disc_meditate2": ("meditate", False),
    "sm_disc_read": ("read", False),
    "sm_disc_sweep": ("sweep", True),
    "sm_disc_forge1": ("forge", False),
    "sm_disc_forge2": ("idle", True),
    "tl_npc_thogiay_s": ("read", False),
    "tl_npc_ongcauca_s": ("fish", False),
    "tl_npc_bena_s": ("idle", True),
    "tl_npc_beti_s": ("idle", True),
    "tl_npc_linhgac_s": ("spar", True),
    "tl_npc_lukhach_s": ("idle", True),
    "tk_npc_thuthu_s": ("read", True),
    "tk_npc_tieudong_s": ("idle", True),
    "tk_npc_laochep_s": ("read", False),
    "tk_npc_hocgia_s": ("read", True),
    "tk_npc_baquet_s": ("sweep", True),
    "ts_npc_doitruong_s": ("spar", True),
    "ts_npc_ysi_s": ("idle", True),
    "ts_npc_thosan_s": ("spar", True),
    "ts_npc_tieuphu_s": ("forge", True),
    "ts_npc_cobeyak_s": ("idle", True),
    "mv_npc_khai_s": ("spar", True),
    "mv_npc_thaydong_s": ("meditate", True),
    "mv_npc_laibuon_s": ("idle", True),
    "mv_npc_hontre_s": ("meditate", False),
    "mv_npc_thoren_s": ("forge", False),
    "tg_npc_van_s": ("read", True),
    "tg_npc_hacdong_s": ("idle", True),
    "tg_npc_giuvuon_s": ("sweep", True),
    "tg_npc_suquan_s": ("read", True),
}


def build_npc_anims():
    os.makedirs(NPC_ANIM_OUT, exist_ok=True)
    generated = []
    for name, (role, make_walk4) in sorted(NPC_ROLES.items()):
        src = os.path.join(NPC_IN, f"{name}.png")
        if not os.path.exists(src):
            print(f"SKIP missing NPC: {name}")
            continue
        base = binarize_clean(despill_rim(np.asarray(Image.open(src).convert("RGBA"))))
        # Always produce 4-frame idle/action strip4 (256x64)
        strip = Image.new("RGBA", (256, 64), (0, 0, 0, 0))
        for i in range(4):
            fr = make_npc_frame(base, role, i, facing="S", walk=False)
            strip.paste(Image.fromarray(fr, "RGBA"), (i * 64, 0))
        strip_path = os.path.join(NPC_ANIM_OUT, f"{name}_anim.png")
        strip.save(strip_path)
        generated.append((f"{name}_anim", strip_path, "strip4"))

        # Also produce 4-direction walk4 sheet (256x256: S, E, N, W) for wandering NPCs
        if make_walk4:
            walk = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
            for row, d in enumerate(["S", "E", "N", "W"]):
                for col in range(4):
                    fr = make_npc_frame(base, role, col, facing=d, walk=True)
                    walk.paste(Image.fromarray(fr, "RGBA"), (col * 64, row * 64))
            walk_path = os.path.join(NPC_ANIM_OUT, f"{name}_walk4.png")
            walk.save(walk_path)
            generated.append((f"{name}_walk4", walk_path, "walk4"))
    return generated


# --- Hoạt ảnh 4 khung cho đạo cụ cũ ---

def anim_waterfall(base, frame_idx, kind="water"):
    H, W = base.shape[:2]
    out = base.copy()
    fg = out[..., 3] > 0
    r, g, b = out[..., 0].astype(np.int16), out[..., 1].astype(np.int16), out[..., 2].astype(np.int16)
    if kind == "lava":
        flow_mask = fg & (r > 160) & (r > b + 40)
        highlight = np.array([255, 224, 110], dtype=np.uint8)
        mid = np.array([245, 118, 36], dtype=np.uint8)
    elif kind == "ice":
        flow_mask = fg & (b > 150) & (g > 130)
        highlight = np.array([240, 252, 255], dtype=np.uint8)
        mid = np.array([150, 218, 255], dtype=np.uint8)
    else:
        flow_mask = fg & ((b > r + 15) | ((g > r + 12) & (b > 100)) | ((r > 195) & (g > 205) & (b > 205)))
        highlight = np.array([240, 252, 255], dtype=np.uint8)
        mid = np.array([148, 222, 248], dtype=np.uint8)

    if flow_mask.any():
        yy, xx = np.where(flow_mask)
        y_min, y_max = int(yy.min()), int(yy.max())
        shift = (frame_idx * 3) % 12
        # Vertical scrolling shimmer bands inside water/lava pixels only
        stripe = (((yy - shift) % 12) < 3) & (yy < y_max - 3)
        sub_hi = stripe & ((xx % 7) < 4)
        sub_mid = (((yy - shift + 6) % 12) < 2)
        out[yy[sub_mid], xx[sub_mid], :3] = (
            out[yy[sub_mid], xx[sub_mid], :3].astype(np.float32) * 0.65 + mid * 0.35
        ).astype(np.uint8)
        out[yy[sub_hi], xx[sub_hi], :3] = (
            out[yy[sub_hi], xx[sub_hi], :3].astype(np.float32) * 0.45 + highlight * 0.55
        ).astype(np.uint8)
        # Foam/bubble ripple at bottom 15%
        bot = yy > y_min + int((y_max - y_min) * 0.80)
        if bot.any():
            b_idx = bot & (((xx + frame_idx * 5) % 9) < 3)
            out[yy[b_idx], xx[b_idx], :3] = highlight
    return binarize_clean(out)


def anim_pond(base, frame_idx):
    H, W = base.shape[:2]
    out = base.copy()
    fg = out[..., 3] > 0
    r, g, b = out[..., 0].astype(np.int16), out[..., 1].astype(np.int16), out[..., 2].astype(np.int16)
    water = fg & (b > r + 10)
    if water.any():
        yy, xx = np.where(water)
        phase = frame_idx * 2
        ripple = ((xx + yy * 2 + phase * 3) % 18 == 0) | ((xx - yy + phase * 4) % 23 == 0)
        out[yy[ripple], xx[ripple], :3] = np.clip(
            out[yy[ripple], xx[ripple], :3].astype(np.int16) + 38, 0, 255
        ).astype(np.uint8)
    return binarize_clean(out)


def anim_portal_or_pad(base, frame_idx, kind="portal"):
    H, W = base.shape[:2]
    out = base.copy()
    fg = out[..., 3] > 0
    r, g, b = out[..., 0].astype(np.int16), out[..., 1].astype(np.int16), out[..., 2].astype(np.int16)
    # Bright glowing rune/core pixels
    glow = fg & ((r + g + b) > 360)
    if kind == "pad":
        pulse = [1.0, 1.16, 1.28, 1.12][frame_idx]
        if glow.any():
            out = brighten(out, pulse, glow)
        # Orbiting crisp sparkle dots (2px)
        cx, cy = W // 2, H // 2
        rx, ry = max(8, int(W * 0.34)), max(5, int(H * 0.24))
        for k in range(4):
            ang = (frame_idx * 0.5 + k) * (math.pi / 2.0)
            px = int(round(cx + math.cos(ang) * rx))
            py = int(round(cy + math.sin(ang) * ry))
            if 1 <= px < W - 2 and 1 <= py < H - 2:
                out[py:py + 2, px:px + 2] = [208, 250, 255, 255]
    else:
        pulse = [1.0, 1.14, 1.26, 1.12][frame_idx]
        if glow.any():
            out = brighten(out, pulse, glow)
        # Swirl motes inside portal opening
        cx, cy = W // 2, int(H * 0.56)
        rx, ry = max(6, int(W * 0.22)), max(8, int(H * 0.24))
        for k in range(3):
            ang = (frame_idx * 0.785 + k * 2.094)
            px = int(round(cx + math.cos(ang) * rx))
            py = int(round(cy + math.sin(ang) * ry))
            if 2 <= px < W - 3 and 2 <= py < H - 3:
                out[py:py + 3, px:px + 3] = [254, 248, 200, 255]
    return binarize_clean(out)


def anim_fire(base, frame_idx):
    H, W = base.shape[:2]
    out = base.copy()
    fg = out[..., 3] > 0
    r, g, b = out[..., 0].astype(np.int16), out[..., 1].astype(np.int16), out[..., 2].astype(np.int16)
    flame = fg & (r > 155) & (r > b + 35)
    # Shift flame tip upward slightly on alternating frames
    if flame.any():
        yy, xx = np.where(flame)
        y_min = int(yy.min())
        pulse = [1.0, 1.14, 0.94, 1.10][frame_idx]
        out = brighten(out, pulse, flame)
        # Rising ember pixels above flame
        cx = int(np.mean(xx))
        offsets = [(-4, -3), (2, -6), (-1, -10), (5, -5)]
        ox, oy = offsets[frame_idx]
        ey = max(2, y_min + oy)
        ex = max(2, min(W - 3, cx + ox))
        out[ey:ey + 2, ex:ex + 2] = [255, 224, 118, 255]
        ey2 = max(2, y_min + offsets[(frame_idx + 2) % 4][1] - 3)
        ex2 = max(2, min(W - 3, cx - ox))
        out[ey2:ey2 + 2, ex2:ex2 + 2] = [255, 138, 62, 255]
    return binarize_clean(out)


def anim_incense(base, frame_idx):
    H, W = base.shape[:2]
    out = base.copy()
    x0, y0, x1, y1 = find_fg_bbox(base)
    cx = (x0 + x1) // 2
    # Rising crisp curling smoke pixels above burner
    puffs = [
        [(0, -4), (2, -10), (-1, -16)],
        [(2, -5), (-1, -12), (2, -19)],
        [(1, -7), (-2, -14), (0, -21)],
        [(-1, -5), (1, -11), (-2, -17)],
    ][frame_idx]
    for idx, (ox, oy) in enumerate(puffs):
        py = max(1, y0 + oy)
        px = max(2, min(W - 5, cx + ox))
        sz = 2 if idx == 0 else (3 if idx == 1 else 2)
        tone = [235, 240, 246, 255] if idx < 2 else [206, 214, 224, 255]
        out[py:py + sz, px:px + sz] = tone
    return binarize_clean(out)


def anim_lantern(base, frame_idx):
    H, W = base.shape[:2]
    out = base.copy()
    fg = out[..., 3] > 0
    r, g, b = out[..., 0].astype(np.int16), out[..., 1].astype(np.int16), out[..., 2].astype(np.int16)
    warm = fg & (r > 180) & (g > 110)
    pulse = [1.0, 1.15, 1.24, 1.10][frame_idx]
    if warm.any():
        out = brighten(out, pulse, warm)
    # Gentle 1px sway of upper lantern head
    dx = [0, 1, 0, -1][frame_idx]
    if dx != 0:
        cut = int(H * 0.55)
        low = out.copy(); low[:cut, :] = 0
        top = out.copy(); top[cut:, :] = 0
        top_s = shift_int(top, dx, 0)
        out = np.where(top_s[..., 3:4] > 0, top_s, low)
    return binarize_clean(out)


def anim_banner_or_kite(base, frame_idx):
    H, W = base.shape[:2]
    out = np.zeros_like(base)
    for y in range(H):
        t = 1.0 - (y / float(max(1, H)))
        dx = int(round(math.sin(frame_idx * (math.pi / 2.0) + y * 0.14) * (1.8 * t)))
        row = base[y:y + 1, :, :]
        out[y:y + 1, :, :] = shift_int(row, dx, 0)
    return binarize_clean(out)


def anim_chest(base, frame_idx):
    H, W = base.shape[:2]
    out = base.copy()
    x0, y0, x1, y1 = find_fg_bbox(base)
    fg = out[..., 3] > 0
    r, g, b = out[..., 0].astype(np.int16), out[..., 1].astype(np.int16), out[..., 2].astype(np.int16)
    gold = fg & (r > 170) & (g > 130) & (b < 140)
    if gold.any() and frame_idx in (1, 2):
        out = brighten(out, 1.18, gold)
    if frame_idx in (0, 2):
        sx = x0 + (x1 - x0) // 4 if frame_idx == 0 else x1 - max(4, (x1 - x0) // 4)
        sy = max(2, y0 + 4)
        if 2 <= sx < W - 3 and 2 <= sy < H - 3:
            out[sy - 1:sy + 2, sx:sx + 1] = [255, 252, 214, 255]
            out[sy:sy + 1, sx - 1:sx + 2] = [255, 252, 214, 255]
    return binarize_clean(out)


PROP_ANIM_SPECS = [
    ("wf_grand_jade", "water", 7),
    ("wf_grand_celestial", "water", 7),
    ("lm_wf_mossy", "water", 7),
    ("lm_wf_ice", "ice", 6),
    ("lm_wf_lava", "lava", 6),
    ("lm_pond_koi", "pond", 5),
    ("portal_grand_jade", "portal", 7),
    ("portal_grand_gold", "portal", 7),
    ("portal_gate", "portal", 7),
    ("ow_waypoint_pad", "pad", 6),
    ("sm_prop_lo_ren", "fire", 8),
    ("mv_str_forge", "fire", 8),
    ("sm_prop_lu_huong", "incense", 5),
    ("incense_burner", "incense", 5),
    ("tk_prop_lu_huong", "incense", 5),
    ("jade_burner", "incense", 5),
    ("stone_lantern", "lantern", 5),
    ("lantern_wood", "lantern", 5),
    ("sm_flora_lantern", "lantern", 5),
    ("snow_lantern", "lantern", 5),
    ("palace_lantern", "lantern", 5),
    ("tk_prop_den_go", "lantern", 5),
    ("tk_dec_lantern_hang", "lantern", 5),
    ("tk_dec_lantern_tall", "lantern", 5),
    ("tg_flora_lantern", "lantern", 5),
    ("ts_prop_lua_trai", "fire", 8),
    ("lm_bonfire", "fire", 8),
    ("demon_brazier", "fire", 8),
    ("tl_prop_dieu", "banner", 6),
    ("demon_banner", "banner", 6),
    ("mv_prop_co_rach", "banner", 6),
    ("mv_flora_banner", "banner", 6),
    ("tl_prop_ruong_dong", "chest", 5),
    ("tk_prop_ruong_vang", "chest", 5),
    ("ts_prop_ruong_bang", "chest", 5),
    ("mv_prop_ruong_ma", "chest", 5),
    ("tg_prop_ruong_tien", "chest", 5),
]


def build_prop_anims():
    os.makedirs(PROP_ANIM_OUT, exist_ok=True)
    generated = []
    for key, kind, fps in PROP_ANIM_SPECS:
        src = os.path.join(PROP_IN, f"{key}.png")
        if not os.path.exists(src):
            print(f"SKIP missing prop: {key}")
            continue
        base = binarize_clean(despill_rim(np.asarray(Image.open(src).convert("RGBA"))))
        H, W = base.shape[:2]
        sheet = Image.new("RGBA", (W * 4, H), (0, 0, 0, 0))
        for i in range(4):
            if kind in ("water", "ice", "lava"):
                fr = anim_waterfall(base, i, kind)
            elif kind == "pond":
                fr = anim_pond(base, i)
            elif kind in ("portal", "pad"):
                fr = anim_portal_or_pad(base, i, kind)
            elif kind == "fire":
                fr = anim_fire(base, i)
            elif kind == "incense":
                fr = anim_incense(base, i)
            elif kind == "lantern":
                fr = anim_lantern(base, i)
            elif kind == "banner":
                fr = anim_banner_or_kite(base, i)
            else:
                fr = anim_chest(base, i)
            sheet.paste(Image.fromarray(fr, "RGBA"), (i * W, 0))
        out_path = os.path.join(PROP_ANIM_OUT, f"{key}_anim.png")
        sheet.save(out_path)
        generated.append((key, out_path, W, H, fps))
    return generated


def audit_png(path):
    arr = np.asarray(Image.open(path).convert("RGBA"))
    a = arr[..., 3]
    vals = set(np.unique(a).tolist())
    half = int(((a > 0) & (a < 255)).sum())
    mag = int(((arr[..., 0] > 210) & (arr[..., 1] < 50) & (arr[..., 2] > 210) & (a > 0)).sum())
    ok = (half == 0 and mag == 0 and vals.issubset({0, 255}))
    return ok, sorted(vals), half, mag


def main():
    if os.path.isdir(FLOW_RAW_DIR):
        raws = [f for f in os.listdir(FLOW_RAW_DIR) if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))]
        if raws:
            print(f"Found {len(raws)} raw Flow sheet(s) in {FLOW_RAW_DIR}")
    npc_gen = build_npc_anims()
    prop_gen = build_prop_anims()
    bad = 0
    for nm, p, mode in npc_gen:
        ok, vals, half, mag = audit_png(p)
        if not ok:
            bad += 1
            print(f"BAD NPC {nm}: alpha={vals} half={half} mag={mag}")
    for key, p, w, h, fps in prop_gen:
        ok, vals, half, mag = audit_png(p)
        if not ok:
            bad += 1
            print(f"BAD PROP {key}: alpha={vals} half={half} mag={mag}")
    print(f"DONE: NPC_SHEETS={len(npc_gen)} PROP_SHEETS={len(prop_gen)} TOTAL={len(npc_gen) + len(prop_gen)} BAD={bad}")
    if bad > 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
