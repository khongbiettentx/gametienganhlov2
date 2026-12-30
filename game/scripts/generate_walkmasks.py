"""
Generate exact 16x16 pixel-accurate Walkable Masks (363x54) for all 7 Scenic v3 panoramas
using void-blocked-by-default polygon/polyline/ellipse rasterization (NO HSV guessing!).
Every visible road, courtyard, plaza, staircase, grass clearing, riverbank, terrace,
and curved/diagonal bridge is carved walkable (1), while every void, cloud sea, sky,
deep water pond, lava chasm, yak pen, and solid house roof stays strictly blocked (0).

Outputs: game/public/assets/maps/scenic_v3/walkmask_<zone>.json
QC Images: <scratch>/walkmask_qc_v3/wm_<zone>.jpg
"""
import json
import os
import numpy as np
from PIL import Image, ImageDraw

GAME_DIR = r"d:\Downloads\project vibe code\game\game tu tien tieng anh\game"
MAP_DIR = os.path.join(GAME_DIR, "public", "assets", "maps", "scenic_v3")
QC_DIR = r"C:\Users\Phuongdungcoltd\.gemini\antigravity\brain\02cb65c2-7a14-4bd8-89ed-02851957abe3\scratch\walkmask_qc_v3"

WORLD_W = 5800
WORLD_H = 864
CELL = 16
COLS = (WORLD_W + CELL - 1) // CELL  # 363
ROWS = WORLD_H // CELL               # 54
SCALE = 2  # rasterize at 2900 x 432 (2 world px per canvas px)
CW = WORLD_W // SCALE
CH = WORLD_H // SCALE


def pt(x, y):
    return (int(round(x / SCALE)), int(round(y / SCALE)))


def carve_poly(draw, pts, val=255):
    draw.polygon([pt(x, y) for x, y in pts], fill=val)


def carve_rect(draw, x, y, w, h, val=255):
    x0, y0 = pt(x, y)
    x1, y1 = pt(x + w, y + h)
    draw.rectangle([x0, y0, x1, y1], fill=val)


def carve_ellipse(draw, x0, y0, x1, y1, val=255):
    draw.ellipse([pt(x0, y0), pt(x1, y1)], fill=val)


def carve_line(draw, pts, width=90, val=255):
    w = max(2, int(round(width / SCALE)))
    r = w // 2
    p2 = [pt(x, y) for x, y in pts]
    draw.line(p2, fill=val, width=w, joint="curve")
    for px, py in p2:
        draw.ellipse([px - r, py - r, px + r, py + r], fill=val)


def build_zone_mask(zone):
    m = Image.new("L", (CW, CH), 0)
    d = ImageDraw.Draw(m)

    if zone == "lang_khoi_dau":
        # 1. Võ đài & sân tây
        carve_poly(d, [(70, 120), (440, 120), (440, 400), (470, 440), (470, 825), (70, 825)])
        # 2. Chợ làng, sân rèn & đường phố chính
        carve_rect(d, 430, 235, 1050, 585)
        # 3. Đường đất nam & bãi cỏ dưới suối guồng nước (gồm điểm lkd_herb_1 & [1800,620])
        carve_poly(d, [(1440, 405), (1710, 410), (2080, 560), (2500, 745), (2500, 835), (1440, 835)])
        # 4. Ruộng lúa bậc thang phía bắc & đường ven suối
        carve_poly(d, [(1480, 36), (2960, 36), (2960, 360), (1480, 360)])
        # 5. Bãi nông trại đông & lối vào rừng trúc
        carve_poly(d, [(2100, 200), (2960, 200), (2960, 780), (2420, 780), (2100, 530)])
        # 6. Đường rừng trúc & các khoảng đất trống hai bên đường
        carve_rect(d, 2840, 305, 1690, 365)
        carve_rect(d, 2890, 255, 480, 195)
        carve_rect(d, 2900, 620, 420, 130)
        # 7. Sơn trại gỗ (tròn) & bệ cổ ngữ (5210,330) & thung lũng phía đông sang Sơn Môn
        carve_ellipse(d, 4450, 220, 5295, 680)
        carve_ellipse(d, 5130, 250, 5295, 405)  # bệ cổ ngữ portal phụ (5210, 330)
        carve_rect(d, 5370, 240, 410, 390)

        # Chặn cứng mái nhà & công trình kín ở làng + nông trại
        carve_rect(d, 680, 0, 710, 242, val=0)      # Mái nhà dãy chợ trên
        carve_rect(d, 588, 488, 232, 196, val=0)    # Mái nhà trái dưới
        carve_rect(d, 1184, 476, 224, 292, val=0)   # Mái nhà phải dưới
        carve_rect(d, 905, 760, 265, 104, val=0)    # Mép mái nhà đáy giữa
        carve_rect(d, 2395, 36, 215, 145, val=0)    # Nhà lá tây bắc nông trại
        carve_rect(d, 2665, 82, 195, 128, val=0)    # Nhà lá đông bắc nông trại
        carve_rect(d, 2628, 288, 252, 152, val=0)   # Nhà lá đông nam nông trại
        # Chặn mái/tường rào núi quanh sơn trại & sông suối xanh
        carve_poly(d, [
            (1910, 0), (1790, 145), (1565, 265), (1685, 345),
            (1975, 455), (2230, 585), (2510, 750), (2730, 864),
            (2510, 864), (2290, 735), (2050, 595), (1780, 480),
            (1505, 325), (1660, 185), (1795, 0)
        ], val=0)
        # Chặn suối phía đông sơn trại
        carve_rect(d, 5240, 0, 145, 864, val=0)

        # Mở lại đúng các cầu gỗ + bờ câu cá + bờ bắc cạnh guồng nước
        carve_line(d, [(1575, 312), (1825, 268)], width=92)
        carve_line(d, [(2120, 550), (2440, 515)], width=102)
        carve_line(d, [(2030, 525), (2240, 490), (2460, 470)], width=92)
        carve_line(d, [(5130, 458), (5465, 458)], width=98)
        carve_ellipse(d, 1685, 345, 1795, 425)  # bờ suối câu cá lkd_fisher

    elif zone == "son_mon":
        # 1. Sân Thái Cực, cổng sơn môn, phố chợ & lò rèn
        carve_poly(d, [(100, 145), (490, 145), (490, 290), (1465, 290), (1465, 815), (100, 815)])
        # 2. Bậc đá phía bắc lên núi & phía nam xuống chân đèo
        carve_rect(d, 1360, 32, 560, 430)
        carve_rect(d, 1360, 420, 1050, 400)
        # 3. Quán trà & lối xuống bờ thác dưới
        carve_rect(d, 1740, 320, 460, 260)
        carve_rect(d, 2280, 360, 720, 440)
        # 4. Vách núi tây & bậc thang trước 3 cầu treo
        carve_rect(d, 2860, 130, 410, 670)
        # 5. Đồi cổng rừng, bậc đá lên đài & toàn bộ sân Boss Bát Quái + cổng đông
        carve_rect(d, 3780, 210, 780, 540)
        carve_rect(d, 4420, 240, 1330, 545)
        carve_rect(d, 5020, 235, 420, 120)

        # Chặn cứng vùng nước thác, vực mây và mái nhà quán trà/nhà trái
        carve_rect(d, 1780, 200, 265, 165, val=0)   # Mái quán trà trên
        carve_rect(d, 2280, 210, 390, 290, val=0)   # Vực & dòng thác giữa 2 cầu vòm
        carve_rect(d, 2280, 360, 220, 130, val=0)   # Dòng nước thác trắng phía trái cầu
        carve_rect(d, 3240, 0, 580, 864, val=0)     # Khe vực 3 cầu treo
        carve_rect(d, 0, 0, 5800, 72, val=0)        # Bầu trời trên cùng
        carve_rect(d, 0, 822, 5800, 42, val=0)      # Rìa dưới

        # Mở lại chính xác 2 cầu vòm thác & 3 cầu treo dây gỗ cong
        carve_line(d, [(2160, 365), (2360, 295), (2550, 265), (2750, 325), (2910, 410)], width=88)
        carve_line(d, [(2140, 565), (2420, 515), (2680, 550), (2940, 545)], width=94)
        carve_line(d, [(3230, 125), (3440, 175), (3620, 202), (3870, 215)], width=72)  # Cầu treo trên
        carve_line(d, [(3190, 325), (3400, 392), (3580, 420), (3830, 430)], width=78)  # Cầu treo giữa
        carve_line(d, [(3110, 680), (3450, 670), (3740, 600), (3930, 550)], width=78)  # Cầu treo dưới
        # Chỗ đứng NPC/khỉ gần đầu cầu treo trên (vẫn chừa khoảng trống [3560, 300]!)
        carve_ellipse(d, 3330, 295, 3430, 375)
        carve_rect(d, 3500, 250, 120, 96, val=0)    # Đảm bảo [3560, 300] là khe vực
        carve_ellipse(d, 1135, 310, 1265, 415)      # sm_smith
        carve_ellipse(d, 1890, 410, 2000, 500)      # quán trà NPC

    elif zone == "truc_lam":
        # 1. Làng dược sư & bến đá phía nam
        carve_rect(d, 60, 390, 1300, 435)
        # 2. Sân rừng trúc ngập nắng & các lối đất phụ
        carve_rect(d, 1210, 245, 1930, 550)
        # 3. Cầu vòm trên & lầu đỏ ngắm thác
        carve_rect(d, 3060, 215, 620, 175)
        # 4. Bậc đá & sân đình phía nam thác
        carve_rect(d, 3710, 535, 540, 285)
        # 5. Hang nhện, Đàn tế Bạch Hổ 6 trụ & cổng đông
        carve_rect(d, 4080, 310, 1690, 480)
        carve_rect(d, 4800, 215, 540, 120)

        # Chặn mặt hồ sen phía tây, chuồng gà, vách thác bắc ([3600,220]) & hồ sâu chân thác
        carve_rect(d, 60, 120, 600, 320, val=0)     # Hồ sen tây trên
        carve_ellipse(d, 130, 405, 595, 595, val=0) # Mặt nước hồ sen xanh phía tây
        carve_rect(d, 785, 645, 255, 145, val=0)    # Chuồng gà
        carve_rect(d, 3395, 0, 665, 285, val=0)     # Vách thác phía bắc (khóa [3600,220])
        carve_rect(d, 3110, 405, 615, 120, val=0)   # Bể nước sâu chân thác

        # Mở lại lối đi nhà sàn gỗ tây, bến câu thuyền, 2 cầu đá thác đôi
        carve_line(d, [(210, 280), (430, 250), (670, 345)], width=88)
        carve_line(d, [(455, 470), (655, 560)], width=94)
        carve_ellipse(d, 435, 465, 565, 560)        # Bến gỗ nhỏ cạnh thuyền
        carve_line(d, [(3155, 415), (3375, 348), (3635, 388), (3920, 425), (4160, 470)], width=88)
        carve_line(d, [(3205, 565), (3480, 585), (3740, 545), (3950, 575), (4190, 580)], width=98)
        carve_ellipse(d, 3400, 550, 3575, 645)      # tl_fish

    elif zone == "ho_nguyet":
        # 1. Phố kênh trăng bờ tây & sân đình
        carve_rect(d, 130, 365, 640, 350)
        # 2. Thư các bờ bắc & bến thuyền gỗ
        carve_rect(d, 1080, 255, 465, 260)
        # 3. Đình sen giữa hồ (tk_herb_1)
        carve_rect(d, 2110, 340, 380, 180)
        # 4. Đảo Liễu xanh + bến nam (tk_ore_1)
        carve_rect(d, 3115, 408, 850, 265)
        # 5. Di tích thủy cung & đường đá (tk_chest_moon)
        carve_rect(d, 4135, 370, 710, 235)
        # 6. Tế đàn xoáy nước 8 trụ & lối ra đông
        carve_ellipse(d, 4930, 325, 5625, 685)
        carve_rect(d, 5455, 375, 320, 230)

        # Mở lại chính xác từng cầu gỗ/đá (giữ mặt hồ mở [2200,260] bị khóa!)
        carve_line(d, [(675, 520), (880, 418), (1045, 370), (1220, 320)], width=92)
        carve_line(d, [(1440, 395), (1875, 412), (2155, 470), (2380, 435)], width=82)
        carve_line(d, [(2380, 350), (2620, 235), (2860, 118)], width=78)  # Nhánh Đông-Bắc
        carve_line(d, [(2380, 460), (2620, 592), (2860, 720)], width=78)  # Nhánh Đông-Nam
        carve_line(d, [(2140, 510), (1890, 665), (1640, 815)], width=78)  # Nhánh Tây-Nam
        carve_line(d, [(2440, 442), (2820, 462), (3200, 480)], width=80)  # Cầu sang Đảo Liễu
        carve_line(d, [(3910, 468), (4190, 468)], width=92)               # Cầu sang Di Tích
        carve_line(d, [(4660, 445), (4820, 375), (5000, 395)], width=84)  # Cầu bắc vào tế đàn
        carve_line(d, [(4660, 555), (4820, 635), (5000, 595)], width=84)  # Cầu nam vào tế đàn

        # Khóa chặt vùng nước mặt hồ phía bắc đình sen [2200, 260] & bể nước di tích
        carve_rect(d, 2000, 80, 380, 255, val=0)
        carve_rect(d, 4135, 250, 310, 120, val=0)

    elif zone == "tuyet_son":
        # 1. Làng tuyết & sân giữa 2 bếp lửa trại
        carve_rect(d, 100, 335, 1030, 415)
        # 2. Đường vòng quanh chuồng yak + bậc tuyết + mỏm tây cầu treo
        carve_rect(d, 1030, 245, 740, 505)
        carve_rect(d, 1650, 245, 400, 320)
        # 3. Vành mỏ pha lê xanh & nền mỏ
        carve_line(d, [(2715, 420), (2980, 215), (3400, 148), (3880, 168), (4185, 290), (4365, 430)], width=98)
        carve_rect(d, 2870, 225, 1415, 480)
        carve_line(d, [(2960, 675), (3560, 685), (4040, 625), (4330, 520)], width=102)
        # 4. Hồ băng nứt, bờ tuyết bắc/nam, hang Cổ Ngữ & cổng đông
        carve_rect(d, 4215, 255, 1555, 530)

        # Chặn cứng mái nhà gỗ dưới, chuồng yak & hẻm vực băng trên ([2350,180])
        carve_rect(d, 170, 625, 360, 195, val=0)    # Mái nhà gỗ tây nam
        carve_rect(d, 800, 695, 390, 169, val=0)    # Mái nhà gỗ giữa nam
        carve_rect(d, 1100, 455, 210, 125, val=0)   # Chuồng yak
        carve_rect(d, 2040, 60, 660, 220, val=0)    # Vực băng phía bắc

        # 2 cầu treo vực băng cong thật (nối sát bệ tuyết phía đông)
        carve_line(d, [(1955, 320), (2240, 385), (2520, 365), (2810, 315)], width=88)
        carve_line(d, [(1955, 480), (2240, 540), (2520, 520), (2810, 470)], width=96)

    elif zone == "ma_vuc":
        # 1. Đường đá obsidian tây
        carve_rect(d, 55, 405, 610, 355)
        # 2. Trại khiên xanh (elip rộng)
        carve_ellipse(d, 575, 285, 1185, 665)
        # 3. Bình nguyên đá phía đông vòm khiên
        carve_rect(d, 1115, 250, 870, 415)
        # 4. Sân pháo đài & nghĩa địa bia mộ (liền mạch)
        carve_rect(d, 2535, 235, 1930, 530)
        # 5. Đảo nổi Ngũ Mang Tinh đỏ
        carve_ellipse(d, 4695, 265, 5395, 660)

        # Chặn tường/tháp cao phía trên pháo đài, thác dung nham & sông dung nham ([2200,200])
        carve_rect(d, 2880, 0, 700, 325, val=0)
        carve_rect(d, 2000, 60, 460, 210, val=0)
        carve_rect(d, 2600, 225, 175, 240, val=0)   # Thác dung nham cam rực

        # Mở 2 cầu đá qua dung nham + cầu xích vào đảo Boss + cầu ra cổng vàng
        carve_line(d, [(1895, 355), (2220, 320), (2590, 345)], width=90)
        carve_line(d, [(1895, 525), (2220, 525), (2605, 515)], width=94)
        carve_line(d, [(4395, 490), (4745, 490)], width=92)
        carve_line(d, [(5335, 465), (5745, 465)], width=96)

    elif zone == "thien_gioi":
        # 1. Vườn Đào & đại lộ bạch ngọc tây
        carve_rect(d, 215, 255, 1290, 410)
        # 2. Bậc thang chéo lên Chợ Mây
        carve_poly(d, [(1275, 360), (1565, 235), (1685, 350), (1440, 565)])
        # 3. Toàn bộ quảng trường Chợ Mây bạch ngọc
        carve_rect(d, 1435, 220, 1010, 545)
        # 4. 3 cầu vòm bạch ngọc cong thật (chừa biển mây [2500,190]!)
        carve_line(d, [(2335, 335), (2600, 265), (2925, 330)], width=78)
        carve_line(d, [(2335, 485), (2600, 435), (2925, 480)], width=84)
        carve_line(d, [(2345, 648), (2600, 595), (2925, 635)], width=80)
        # 5. 3 Đài Quan Tinh + cầu nối
        carve_ellipse(d, 2895, 95, 3365, 320)
        carve_ellipse(d, 2895, 350, 3385, 660)
        carve_ellipse(d, 3415, 95, 3905, 360)
        carve_line(d, [(3155, 275), (3525, 335)], width=84)
        # 6. Lối đi quanh Hồ Cá Koi, đình ngọc & Đại bậc thang cẩm thạch
        carve_rect(d, 3295, 335, 960, 480)
        carve_poly(d, [(3935, 95), (4385, 255), (4305, 545), (3835, 360)])
        # 7. Đảo Sét + Cầu xích chéo + Nam Thiên Môn + Sân Thái Cực Boss
        carve_rect(d, 4255, 335, 470, 275)
        carve_line(d, [(4615, 460), (4985, 620)], width=108)
        carve_rect(d, 4915, 435, 450, 190)
        carve_ellipse(d, 5255, 355, 5780, 695)

        # Chặn cứng 3 Hồ Cá Koi & khoảng trời trên cầu [2500, 190]
        carve_rect(d, 800, 320, 310, 120, val=0)
        carve_rect(d, 615, 620, 430, 180, val=0)
        carve_rect(d, 3435, 600, 455, 240, val=0)
        carve_rect(d, 2320, 75, 440, 170, val=0)

    # Convert rasterized canvas (2900x432) -> exact 363x54 cell grid
    arr = np.array(m, dtype=np.uint8)
    grid = np.zeros((ROWS, COLS), dtype=np.uint8)
    for r in range(ROWS):
        y0 = int(r * CELL / SCALE)
        y1 = min(CH, max(y0 + 1, int((r + 1) * CELL / SCALE)))
        cy = min(CH - 1, (y0 + y1) // 2)
        for c in range(COLS):
            x0 = int(c * CELL / SCALE)
            x1 = min(CW, max(x0 + 1, int((c + 1) * CELL / SCALE)))
            cx = min(CW - 1, (x0 + x1) // 2)
            patch = arr[y0:y1, x0:x1]
            if arr[cy, cx] > 127 or (patch > 127).mean() >= 0.45:
                grid[r, c] = 1

    # Keep outer 1-cell border strictly blocked
    grid[0, :] = 0
    grid[-1, :] = 0
    grid[:, 0] = 0
    grid[:, -1] = 0
    return grid


def main():
    os.makedirs(QC_DIR, exist_ok=True)
    zones = ["lang_khoi_dau", "son_mon", "truc_lam", "ho_nguyet", "tuyet_son", "ma_vuc", "thien_gioi"]
    for z in zones:
        grid = build_zone_mask(z)
        out = {
            "zone": z,
            "cellSize": CELL,
            "worldW": WORLD_W,
            "worldH": WORLD_H,
            "cols": COLS,
            "rows": ROWS,
            "grid": ["".join("1" if v == 1 else "0" for v in grid[r]) for r in range(ROWS)],
        }
        out_path = os.path.join(MAP_DIR, f"walkmask_{z}.json")
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(out, f, separators=(",", ":"))
        wp = 100.0 * grid.mean()
        print(f"[walkmask v3 16px] {z:14s}: walkable={wp:5.1f}%  blocked={100 - wp:5.1f}%")

        # Render crisp stacked 2-half overlay for visual inspection
        im = Image.open(os.path.join(MAP_DIR, f"map_{z}.webp")).convert("RGBA").resize((2900, 432), Image.LANCZOS)
        ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
        dr = ImageDraw.Draw(ov)
        cell = CELL / 2.0
        for r in range(ROWS):
            for c in range(COLS):
                x0, y0 = int(c * cell), int(r * cell)
                x1, y1 = int((c + 1) * cell), int((r + 1) * cell)
                dr.rectangle([x0, y0, x1, y1], fill=(34, 197, 94, 56) if grid[r, c] == 1 else (239, 68, 68, 92))
        comp = Image.alpha_composite(im, ov).convert("RGB")
        dr2 = ImageDraw.Draw(comp)
        for wx in range(0, 5800, 400):
            sx = wx // 2
            dr2.line([(sx, 0), (sx, 432)], fill=(255, 255, 0), width=1)
            dr2.text((sx + 3, 4), str(wx), fill=(255, 255, 0))
        for wy in range(100, 864, 100):
            sy = wy // 2
            dr2.line([(0, sy), (2900, sy)], fill=(255, 255, 0), width=1)
            dr2.text((4, sy + 2), str(wy), fill=(255, 255, 0))
            dr2.text((1454, sy + 2), str(wy), fill=(255, 255, 0))
        stacked = Image.new("RGB", (1450, 864))
        stacked.paste(comp.crop((0, 0, 1450, 432)), (0, 0))
        stacked.paste(comp.crop((1450, 0, 2900, 432)), (0, 432))
        stacked.save(os.path.join(QC_DIR, f"wm_{z}.jpg"), quality=88)
    print(f"QC overlays saved -> {QC_DIR}")


if __name__ == "__main__":
    main()
