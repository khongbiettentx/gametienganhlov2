"""
Generate 32x32 pixel-accurate Walkable Masks for all 7 Scenic v3 panoramas.
Outputs: game/public/assets/maps/scenic_v3/walkmask_<zone>.json
QC Image: <artifacts>/scratch/walkmask_qc_all7.png
"""
import json
import os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw

GAME_DIR = r"d:\Downloads\project vibe code\game\game tu tien tieng anh\game"
MAP_DIR = os.path.join(GAME_DIR, "public", "assets", "maps", "scenic_v3")
QC_OUT = r"C:\Users\Phuongdungcoltd\.gemini\antigravity\brain\94a2b57b-c712-4805-b15d-65294b8e6cf5\scratch\walkmask_qc_all7.png"

WORLD_W = 5800
WORLD_H = 864
CELL = 32
COLS = (WORLD_W + CELL - 1) // CELL  # 182
ROWS = WORLD_H // CELL               # 27

ZONES = {
    "lang_khoi_dau": {
        "file": "map_lang_khoi_dau.png",
        "mode": "water",
        "spawn": (720, 430),
        "anchors": [(250, 315), (720, 430), (2160, 390), (3560, 500), (4880, 470), (5060, 465), (5640, 465)],
        "hazard_rects": [
            (640, 0, 690, 235),       # Village top house roofs
            (1480, 260, 1220, 604),   # Rice terrace water canals
            (5220, 0, 190, 864),      # East bandit camp stream
        ],
        "bridge_rects": [
            (1460, 320, 1260, 96),    # Upper terrace dyke & bridge
            (2060, 448, 384, 96),     # Lower terrace wooden bridge
            (5180, 384, 288, 96),     # East camp wooden bridge
        ],
        "force_walkable": [
            (120, 256, 1260, 288),    # Làng Khởi Đầu plaza & road
        ],
    },
    "son_mon": {
        "file": "map_son_mon.png",
        "mode": "chasm",
        "spawn": (380, 480),
        "anchors": [(145, 560), (380, 480), (2060, 480), (3560, 445), (4880, 505), (5150, 455), (5620, 540)],
        "hazard_rects": [
            (3240, 90, 680, 774),     # Deep waterfall gorge
        ],
        "bridge_rects": [
            (3190, 160, 780, 88),     # Top rope bridge (exact planks)
            (3190, 344, 780, 96),     # Mid rope bridge (exact planks)
            (3190, 560, 780, 96),     # Bottom rope bridge (exact planks)
        ],
        "force_walkable": [
            (140, 256, 1140, 352),    # Bagua courtyard & stone road
        ],
    },
    "truc_lam": {
        "file": "map_truc_lam.png",
        "mode": "water",
        "spawn": (690, 545),
        "anchors": [(225, 635), (690, 545), (2150, 470), (3540, 520), (4860, 515), (5110, 455), (5625, 495)],
        "hazard_rects": [
            (40, 160, 680, 350),      # Stilt-house lotus pond
            (3340, 100, 620, 764),    # Twin waterfall emerald river
            (800, 670, 210, 120),     # Chicken coop interior
        ],
        "bridge_rects": [
            (180, 320, 520, 120),     # Pier walkway across pond edge
            (3290, 384, 720, 88),     # Upper stone bridge
            (3290, 504, 720, 96),     # Mid stone bridge
            (3290, 640, 720, 88),     # Lower stone bridge
        ],
        "force_walkable": [
            (440, 448, 860, 192),     # Stilt village plaza
        ],
    },
    "ho_nguyet": {
        "file": "map_ho_nguyet.png",
        "mode": "water",
        "spawn": (490, 485),
        "anchors": [(190, 605), (490, 485), (2150, 460), (3560, 495), (4940, 505), (5240, 420), (5625, 455)],
        "hazard_rects": [
            (1260, 96, 3440, 768),    # Moonlit lake open water
        ],
        "bridge_rects": [
            (1200, 416, 2120, 96),    # Cross-lotus wooden boardwalk
            (3280, 360, 600, 280),    # Willow Island walkable terrace
            (3840, 448, 920, 96),     # Causeway to Moon Dragon altar
        ],
        "force_walkable": [
            (4680, 352, 1020, 288),   # Boss arena terrace & exit portal
            (160, 384, 1080, 224),    # Moon canal town walkways
        ],
    },
    "tuyet_son": {
        "file": "map_tuyet_son.png",
        "mode": "chasm",
        "spawn": (520, 485),
        "anchors": [(145, 550), (520, 485), (2350, 475), (3560, 485), (4920, 495), (5090, 465), (5625, 525)],
        "hazard_rects": [
            (2030, 90, 670, 774),     # Deep ice gorge chasm
            (1100, 470, 195, 130),    # Yak pen interior
        ],
        "bridge_rects": [
            (1980, 268, 770, 92),     # Upper suspension bridge
            (1980, 432, 770, 96),     # Lower suspension bridge
        ],
        "force_walkable": [
            (280, 400, 780, 288),     # Snow village cabins & campfire plaza
        ],
    },
    "ma_vuc": {
        "file": "map_ma_vuc.png",
        "mode": "lava",
        "spawn": (860, 515),
        "anchors": [(185, 555), (860, 515), (2200, 485), (3600, 510), (4820, 495), (5080, 455), (5625, 445)],
        "hazard_rects": [
            (1960, 90, 580, 774),     # Molten lava river & chasm
        ],
        "bridge_rects": [
            (1900, 320, 700, 96),     # Upper cracked stone bridge
            (1900, 496, 700, 96),     # Lower cracked stone bridge
        ],
        "force_walkable": [
            (620, 352, 490, 264),     # Blue shield camp safe interior
            (4740, 360, 680, 256),    # Demon Lord red rune arena
        ],
    },
    "thien_gioi": {
        "file": "map_thien_gioi.png",
        "mode": "cloud",
        "spawn": (520, 485),
        "anchors": [(295, 530), (520, 485), (2040, 470), (3560, 495), (5110, 505), (5265, 475), (5460, 520)],
        "hazard_rects": [
            (2220, 90, 640, 774),     # Cloud sea gap between Market & Observatory
            (4060, 90, 360, 774),     # Cloud sea gap before Lightning Island
        ],
        "bridge_rects": [
            (2170, 280, 740, 92),     # Top jade arch bridge
            (2170, 432, 740, 96),     # Mid jade arch bridge
            (2170, 576, 740, 88),     # Bottom jade arch bridge
            (4000, 512, 480, 128),    # Diagonal lightning bridge to Boss island
        ],
        "force_walkable": [
            (256, 384, 960, 256),     # Peach Garden marble terrace
        ],
    },
}


def rect_to_cells(rx, ry, rw, rh):
    c0 = max(0, rx // CELL)
    r0 = max(0, ry // CELL)
    c1 = min(COLS - 1, (rx + rw - 1) // CELL)
    r1 = min(ROWS - 1, (ry + rh - 1) // CELL)
    return c0, r0, c1, r1


def classify_image_grid(rgb, mode):
    ih, iw, _ = rgb.shape
    hsv = np.array(Image.fromarray(rgb).convert("HSV"), dtype=np.float32)
    h = hsv[:, :, 0] * (360.0 / 255.0)
    s = hsv[:, :, 1] / 255.0
    v = hsv[:, :, 2] / 255.0
    gray = rgb.astype(np.float32).mean(axis=2)

    grid = np.ones((ROWS, COLS), dtype=np.uint8)
    for r in range(ROWS):
        if r <= 2 or r >= ROWS - 1:
            grid[r, :] = 0
            continue
        y0 = int(r * CELL * ih / WORLD_H)
        y1 = max(y0 + 1, int((r + 1) * CELL * ih / WORLD_H))
        for c in range(COLS):
            if c <= 1 or c >= COLS - 1:
                grid[r, c] = 0
                continue
            x0 = int(c * CELL * iw / WORLD_W)
            x1 = max(x0 + 1, int((c + 1) * CELL * iw / WORLD_W))
            ch = h[y0:y1, x0:x1]
            cs = s[y0:y1, x0:x1]
            cv = v[y0:y1, x0:x1]
            cg = gray[y0:y1, x0:x1]
            std_g = float(cg.std())

            if mode == "water":
                water_frac = float(((ch >= 145) & (ch <= 235) & (cs >= 0.22) & (cv >= 0.24)).mean())
                wood_stone = float((((ch <= 60) & (cs >= 0.14)) | (cs <= 0.16)).mean())
                if water_frac > 0.42 and wood_stone < 0.48:
                    grid[r, c] = 0
            elif mode == "lava":
                lava_frac = float((((ch <= 48) | (ch >= 338)) & (cs >= 0.50) & (cv >= 0.46)).mean())
                dark_frac = float((cv <= 0.19).mean())
                if lava_frac > 0.26 or dark_frac > 0.62:
                    grid[r, c] = 0
            elif mode == "chasm":
                dark_frac = float((cv <= 0.22).mean())
                ice_gorge = float(((ch >= 195) & (ch <= 242) & (cs >= 0.24) & (cv <= 0.48)).mean())
                if dark_frac > 0.55 or ice_gorge > 0.42:
                    grid[r, c] = 0
            elif mode == "cloud":
                cloud_frac = float(((ch >= 22) & (ch <= 62) & (cs >= 0.12) & (cs <= 0.58) & (cv >= 0.78)).mean())
                if cloud_frac > 0.62 and std_g < 22.0:
                    grid[r, c] = 0
    return grid


def ensure_connectivity(grid, spawn, anchors, hazard_mask):
    sc, sr = min(COLS - 1, max(0, spawn[0] // CELL)), min(ROWS - 1, max(0, spawn[1] // CELL))

    def bfs():
        vis = np.zeros_like(grid, dtype=bool)
        if grid[sr, sc] == 0:
            grid[sr, sc] = 1
        q = deque([(sc, sr)])
        vis[sr, sc] = True
        while q:
            c, r = q.popleft()
            for dc, dr in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nc, nr = c + dc, r + dr
                if 0 <= nc < COLS and 0 <= nr < ROWS and not vis[nr, nc] and grid[nr, nc] == 1:
                    vis[nr, nc] = True
                    q.append((nc, nr))
        return vis

    for ax, ay in anchors:
        ac, ar = min(COLS - 1, max(0, ax // CELL)), min(ROWS - 1, max(0, ay // CELL))
        for dr in range(-1, 2):
            for dc in range(-1, 2):
                nc, nr = ac + dc, ar + dr
                if 0 <= nc < COLS and 0 <= nr < ROWS and not hazard_mask[nr, nc]:
                    grid[nr, nc] = 1

    vis = bfs()
    for ax, ay in anchors:
        ac, ar = min(COLS - 1, max(0, ax // CELL)), min(ROWS - 1, max(0, ay // CELL))
        if vis[ar, ac]:
            continue
        # Carve clean 2-cell-tall horizontal corridor ONLY outside explicit hazard cells
        c_cur, r_cur = sc, sr
        step_c = 1 if ac >= c_cur else -1
        while c_cur != ac:
            for dr in (-1, 0, 1):
                nr = r_cur + dr
                if 0 <= nr < ROWS and not hazard_mask[nr, c_cur]:
                    grid[nr, c_cur] = 1
            if hazard_mask[r_cur, c_cur]:
                # Seek nearest bridge row at this column
                open_rows = np.where(grid[:, c_cur] == 1)[0]
                if len(open_rows) > 0:
                    r_cur = int(open_rows[np.argmin(np.abs(open_rows - ar))])
            c_cur += step_c
        step_r = 1 if ar >= r_cur else -1
        while r_cur != ar:
            if not hazard_mask[r_cur, ac]:
                grid[r_cur, ac] = 1
            r_cur += step_r
        grid[ar, ac] = 1
        vis = bfs()

    # Final BFS report
    missing = []
    for ax, ay in anchors:
        ac, ar = min(COLS - 1, max(0, ax // CELL)), min(ROWS - 1, max(0, ay // CELL))
        if not vis[ar, ac]:
            missing.append((ax, ay))
    return missing


def build_all():
    os.makedirs(os.path.dirname(QC_OUT), exist_ok=True)
    strips = []

    for zone, cfg in ZONES.items():
        img_path = os.path.join(MAP_DIR, cfg["file"])
        im = Image.open(img_path).convert("RGB")
        rgb = np.array(im)

        grid = classify_image_grid(rgb, cfg["mode"])

        # Apply strict hazard zones
        hazard_mask = np.zeros((ROWS, COLS), dtype=bool)
        for rx, ry, rw, rh in cfg.get("hazard_rects", []):
            c0, r0, c1, r1 = rect_to_cells(rx, ry, rw, rh)
            grid[r0:r1 + 1, c0:c1 + 1] = 0
            hazard_mask[r0:r1 + 1, c0:c1 + 1] = True

        # Carve bridge decks strictly through hazards (keep top/bottom 1-cell railings blocked!)
        for bx, by, bw, bh in cfg.get("bridge_rects", []):
            c0, r0, c1, r1 = rect_to_cells(bx, by, bw, bh)
            grid[r0:r1 + 1, c0:c1 + 1] = 1
            hazard_mask[r0:r1 + 1, c0:c1 + 1] = False

        for wx, wy, ww, wh in cfg.get("force_walkable", []):
            c0, r0, c1, r1 = rect_to_cells(wx, wy, ww, wh)
            grid[r0:r1 + 1, c0:c1 + 1] = 1
            hazard_mask[r0:r1 + 1, c0:c1 + 1] = False

        missing = ensure_connectivity(grid, cfg["spawn"], cfg["anchors"], hazard_mask)

        # Save JSON
        out = {
            "zone": zone,
            "cellSize": CELL,
            "worldW": WORLD_W,
            "worldH": WORLD_H,
            "cols": COLS,
            "rows": ROWS,
            "grid": ["".join("1" if v == 1 else "0" for v in grid[r]) for r in range(ROWS)],
        }
        out_path = os.path.join(MAP_DIR, f"walkmask_{zone}.json")
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(out, f, separators=(",", ":"))

        walk_pct = 100.0 * grid.mean()
        print(f"[walkmask] {zone:14s}: walkable={walk_pct:5.1f}%  blocked={100-walk_pct:5.1f}%  missing_anchors={missing}")

        # Build QC overlay strip (1450 x 216)
        sw, sh = 1450, 216
        base = im.resize((sw, sh), Image.Resampling.BILINEAR).convert("RGBA")
        ov = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
        dr = ImageDraw.Draw(ov)
        cw = sw / COLS
        ch = sh / ROWS
        for r in range(ROWS):
            for c in range(COLS):
                col = (34, 197, 94, 72) if grid[r, c] == 1 else (239, 68, 68, 108)
                dr.rectangle([c * cw, r * ch, (c + 1) * cw, (r + 1) * ch], fill=col)
        comp = Image.alpha_composite(base, ov).convert("RGB")
        dr2 = ImageDraw.Draw(comp)
        dr2.rectangle([6, 4, 240, 24], fill=(15, 23, 42))
        dr2.text((12, 8), f"{zone} (W:{walk_pct:.0f}%)", fill=(254, 240, 138))
        strips.append(comp)

    sheet = Image.new("RGB", (1450, 216 * len(strips)), (15, 23, 42))
    for i, st in enumerate(strips):
        sheet.paste(st, (0, i * 216))
    sheet.save(QC_OUT)
    print(f"QC saved -> {QC_OUT}")


if __name__ == "__main__":
    build_all()
