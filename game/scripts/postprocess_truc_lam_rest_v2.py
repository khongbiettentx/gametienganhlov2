"""
Post-process remaining 15 Truc Lam v2 monsters (03,04,06,07,08,10,11,12,13,14,15,16,17,18,19)
following nb3-pixel-craft:
- Remove #FF00FF magenta background (alpha = [0, 255], magenta_px = 0, Image.NEAREST)
- Slice horizontal animation strips into game/public/assets/monsters/quai_v2/truc_lam/<id>/
  * 64x64/frame -> di_chuyen (256x64), danh (256x64), trung_don (192x64), chet (256x64)
- Export 20-monster Truc Lam v2 showcase image.
"""
import os
import numpy as np
from PIL import Image, ImageDraw

from postprocess_truc_lam_v2 import (
    DOWNLOADS,
    V2_DIR,
    remove_magenta_bg_crisp,
    extract_monster,
)

SOURCES = [
    ("watermarked_img_1729480156949902618.png", 8, [("03", 0), ("04", 4)]),
    ("watermarked_img_4982152016813565992.png", 8, [("06", 0), ("07", 4)]),
    ("watermarked_img_6011756549267375368.png", 8, [("08", 0), ("10", 4)]),
    ("upsampled_img_9436586339204550769.png", 8, [("11", 0), ("12", 4)]),
    ("upsampled_img_6630390379291050857.png", 8, [("13", 0), ("14", 4)]),
    ("upsampled_img_17909631356190873919.png", 8, [("15", 0), ("16", 4)]),
    ("watermarked_img_10950734176755423747.png", 8, [("17", 0), ("18", 4)]),
    ("watermarked_img_11205592045720954616.png", 4, [("19", 0)]),
]

SHOWCASE_OUT = r"C:/Users/Phuongdungcoltd/.gemini/antigravity/brain/3e4115de-5c84-4f26-bccb-dac295f3e155/tong_hop_20_quai_truc_lam_v2.png"

NAMES = {
    "01": "01 Nhot Truc",
    "02": "02 Soi Rung",
    "03": "03 Lon Loi",
    "04": "04 Truc Diep Xa",
    "05": "05 Nhen Truc",
    "06": "06 Doi Mang",
    "07": "07 Hoa An Thit",
    "08": "08 Thach Nhan Reu",
    "09": "09 Son Tac",
    "10": "10 Nam Doc",
    "11": "11 Truc Quy",
    "12": "12 Bo Cap Mang",
    "13": "13 Thu Nhan",
    "14": "14 Sua Suong",
    "15": "15 Ech Truc",
    "16": "16 Cua Suoi",
    "17": "17 Sau Mang",
    "18": "18 Buom La",
    "19": "19 Ruong Co Ma",
    "20": "20 BOSS Truc Yeu Vuong",
}


def build_showcase_20():
    canvas = Image.new("RGBA", (1420, 960), (16, 24, 34, 255))
    d = ImageDraw.Draw(canvas)
    d.text((24, 16), "TONG HOP 20 QUAI VAT VUNG TRUC LAM (QUAI_V2 - PIXEL ART HD 2K)", fill=(254, 240, 138, 255))

    cols = 5
    cell_w, cell_h = 270, 222
    for idx in range(20):
        mob_id = f"{idx + 1:02d}"
        col = idx % cols
        row = idx // cols
        x0 = 28 + col * cell_w
        y0 = 54 + row * cell_h
        d.rectangle([x0, y0, x0 + cell_w - 14, y0 + cell_h - 14], fill=(24, 34, 48, 255), outline=(217, 119, 6, 200), width=2)
        d.text((x0 + 10, y0 + 8), NAMES[mob_id], fill=(226, 232, 240, 255))

        fsize = 128 if mob_id == "20" else 64
        mv = Image.open(os.path.join(V2_DIR, mob_id, "di_chuyen.png")).convert("RGBA").crop((0, 0, fsize, fsize))
        ak = Image.open(os.path.join(V2_DIR, mob_id, "danh.png")).convert("RGBA").crop((fsize, 0, fsize * 2, fsize))
        scale = 1 if fsize == 128 else 2
        mv_z = mv.resize((fsize * scale, fsize * scale), Image.NEAREST)
        ak_z = ak.resize((fsize * scale, fsize * scale), Image.NEAREST)
        canvas.paste(mv_z, (x0 + 10, y0 + 44), mv_z)
        canvas.paste(ak_z, (x0 + 132, y0 + 44), ak_z)

    canvas.save(SHOWCASE_OUT, "PNG")
    print(f"Saved 20-monster showcase: {SHOWCASE_OUT}")


if __name__ == "__main__":
    for fname, total_rows, entries in SOURCES:
        path = os.path.join(DOWNLOADS, fname)
        im = Image.open(path).convert("RGB")
        arr = np.array(im)
        h, w = arr.shape[:2]
        arr[h - 95:h, w - 95:w] = [255, 0, 255]
        clean = remove_magenta_bg_crisp(Image.fromarray(arr))
        for mob_id, start_row in entries:
            extract_monster(clean, total_rows, start_row, mob_id, 64)

    build_showcase_20()
