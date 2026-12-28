"""Reusable Google Flow sheet slicer & nb3-pixel-craft post-processor.

Strictly follows nb3-pixel-prop-craft / nb3-pixel-character-craft hygiene:
- Masks out Flow's bottom-right corner sparkle watermark (x>0.88W, y>0.84H) on #FF00FF sheets
- Removes #FF00FF backdrop via border flood-fill + strict magenta distance
- Applies dedicated outer-rim purple/magenta despill (purple_rim_left = 0)
- Outputs strict binary alpha [0, 255] (0 half-clear pixels)
- Scales NPC sprites to match studio_64 / kiem_khach_sheet.png (55-60px tall inside 64x64 cell)
"""
import json
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

BASE = r"d:\Downloads\project vibe code\game\game tu tien tieng anh"
RAW = os.path.join(BASE, "pixel_flow_raw")
PUB = os.path.join(BASE, "game", "public", "assets")


def key_and_despill(rgb_arr, ignore_corner=True):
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

    if ignore_corner:
        # Remove tiny isolated Flow sparkle mark in bottom-right corner if present
        fg = rgba[..., 3] > 0
        c_lb, n = ndi.label(fg, np.ones((3, 3)))
        for i in range(1, n + 1):
            ys, xs = np.where(c_lb == i)
            if len(ys) < 3500 and xs.min() > W * 0.86 and ys.min() > H * 0.80:
                rgba[c_lb == i] = 0

    return despill_rim(rgba)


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
    out[~fg] = 0
    return out


def extract_components(rgba, min_area=120, gap=6):
    fg = rgba[..., 3] > 0
    dil = ndi.binary_dilation(fg, np.ones((gap * 2 + 1, gap * 2 + 1)))
    lb, n = ndi.label(dil)
    items = []
    for i in range(1, n + 1):
        mask = fg & (lb == i)
        area = int(mask.sum())
        if area < min_area:
            continue
        ys, xs = np.where(mask)
        y0, y1, x0, x1 = int(ys.min()), int(ys.max()) + 1, int(xs.min()), int(xs.max()) + 1
        crop = np.where(mask[y0:y1, x0:x1, None], rgba[y0:y1, x0:x1], 0)
        items.append({"bbox": (x0, y0, x1, y1), "cx": (x0 + x1) / 2, "cy": (y0 + y1) / 2, "h": y1 - y0, "w": x1 - x0, "area": area, "rgba": crop})
    return items


def group_rows(items, y_tol=90):
    items = sorted(items, key=lambda it: it["cy"])
    rows = []
    for it in items:
        if not rows or abs(it["cy"] - np.mean([x["cy"] for x in rows[-1]])) > y_tol:
            rows.append([it])
        else:
            rows[-1].append(it)
    for r in rows:
        r.sort(key=lambda it: it["cx"])
    return rows


def save_scaled_prop(crop, out_path, max_h=None, target_w=None):
    h, w = crop.shape[:2]
    if target_w:
        scale = target_w / float(w)
    elif max_h:
        scale = max_h / float(h)
    else:
        scale = 1.0
    nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    im = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.NEAREST)
    arr = despill_rim(np.asarray(im))
    arr[..., 3] = np.where(arr[..., 3] > 127, 255, 0).astype(np.uint8)
    arr[arr[..., 3] == 0] = 0
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    Image.fromarray(arr, "RGBA").save(out_path)
    return nw, nh


def save_npc_64(crop, out_path, target_h=56):
    h, w = crop.shape[:2]
    scale = target_h / float(h)
    nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    if nw > 60:
        scale = 60.0 / float(w)
        nw, nh = int(round(w * scale)), int(round(h * scale))
    im = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.NEAREST)
    arr = despill_rim(np.asarray(im))
    arr[..., 3] = np.where(arr[..., 3] > 127, 255, 0).astype(np.uint8)
    arr[arr[..., 3] == 0] = 0
    cell = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    px = 32 - nw // 2
    py = max(1, 60 - nh)
    cell.alpha_composite(Image.fromarray(arr, "RGBA"), (px, py))
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    cell.save(out_path)
    return nw, nh


def save_stage_hd(src_path, dst_path, width=1280, height=720):
    im = Image.open(src_path).convert("RGB")
    im = im.resize((width, height), Image.LANCZOS)
    # Trim tiny bottom-right corner sparkle softly by cropping? Better: keep clean 1280x720 with subtle edge inpaint on exact sparkle box if needed
    arr = np.asarray(im).copy()
    # Simple clean clone over Flow bottom-right watermark corner (last 110x100 only)
    # Copy adjacent left patch softly so no diamond sparkle sits over the ground corner
    patch = arr[height - 125:height - 15, width - 260:width - 150]
    if patch.shape[:2] == (110, 110):
        arr[height - 125:height - 15, width - 135:width - 25] = patch
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    Image.fromarray(arr, "RGB").save(dst_path, quality=92)
    return width, height


def process_dot1():
    d = os.path.join(RAW, "dot1")
    out_areas = os.path.join(PUB, "maps", "areas")
    out_npc = os.path.join(PUB, "npc")
    out_arenas = os.path.join(PUB, "maps", "arenas")
    stats = {}

    # 1. Houses & Props sheet (tl_sheet_houses_props.png)
    im = np.asarray(Image.open(os.path.join(d, "tl_sheet_houses_props.png")).convert("RGB"))
    rgba = key_and_despill(im)
    rows = group_rows(extract_components(rgba, min_area=400, gap=6), y_tol=110)
    print("tl_sheet_houses_props rows:", [len(r) for r in rows])
    if len(rows) >= 1 and len(rows[0]) >= 2:
        stats["tl_prop_xuong_giay"] = save_scaled_prop(rows[0][0]["rgba"], os.path.join(out_areas, "tl_prop_xuong_giay.png"), max_h=145)
        stats["tl_prop_choi_cau"] = save_scaled_prop(rows[0][1]["rgba"], os.path.join(out_areas, "tl_prop_choi_cau.png"), max_h=138)
    # Flatten remaining rows (Row 2+) left-to-right then map known props cleanly
    small = [it for r in rows[1:] for it in r]
    print("  small props bboxes:", [(it["bbox"], f"{it['w']}x{it['h']}") for it in small])
    names_map = [
        ("tl_prop_rao_tre", 68),
        ("tl_prop_bien_den", 96),
        ("tl_prop_chum_vai", 64),
        ("tl_prop_xe_day", 72),
        ("tl_prop_ruong_rau", 66),
        ("tl_prop_ruong_dong", 56),
        ("tl_prop_ruong_mo", 64),
        ("tl_prop_bia_vo", 78),
        ("tl_prop_lau_say", 48),
        ("tl_prop_dieu", 66),
    ]
    # Keep distinct items up to matching count (note the sheet drew 1 small garden + 1 dup chest — skip exact dups cleanly)
    used_idx = []
    if len(small) >= 12:
        # Pick the 10 clean distinct ones by visual layout (skipping dup garden & chests)
        picks = [0, 1, 2, 3, 6, 4, 5, 10, 11, 12] if len(small) >= 13 else [0, 1, 2, 3, 4, 5, 6, 9, 10, 11]
        for (nm, mh), idx in zip(names_map, picks):
            if idx < len(small):
                stats[nm] = save_scaled_prop(small[idx]["rgba"], os.path.join(out_areas, f"{nm}.png"), max_h=mh)
    else:
        for (nm, mh), it in zip(names_map, small):
            stats[nm] = save_scaled_prop(it["rgba"], os.path.join(out_areas, f"{nm}.png"), max_h=mh)

    # 2. 7 Standing NPCs + 2 Critters (tl_sheet_npcs_critters.png)
    im = np.asarray(Image.open(os.path.join(d, "tl_sheet_npcs_critters.png")).convert("RGB"))
    rgba = key_and_despill(im)
    rows = group_rows(extract_components(rgba, min_area=300, gap=6), y_tol=120)
    print("tl_sheet_npcs_critters rows:", [len(r) for r in rows])
    npc_names = [
        ("tl_npc_thogiay_s", 56),
        ("tl_npc_ongcauca_s", 57),
        ("tl_npc_bena_s", 46),
        ("tl_npc_beti_s", 45),
        ("tl_npc_linhgac_s", 58),
        ("tl_npc_lukhach_s", 57),
        ("sm_npc_thoren_s", 58),
    ]
    if len(rows) >= 1:
        for (nm, th), it in zip(npc_names, rows[0]):
            stats[nm] = save_npc_64(it["rgba"], os.path.join(out_npc, f"{nm}.png"), target_h=th)
    if len(rows) >= 2:
        critters = [("tl_critter_ga", 28), ("tl_critter_buom", 22)]
        for (nm, mh), it in zip(critters, rows[1]):
            stats[nm] = save_scaled_prop(it["rgba"], os.path.join(out_areas, f"{nm}.png"), max_h=mh)

    # 3. Sơn Môn props (sm_sheet_props.png)
    im = np.asarray(Image.open(os.path.join(d, "sm_sheet_props.png")).convert("RGB"))
    rgba = key_and_despill(im)
    rows = group_rows(extract_components(rgba, min_area=500, gap=8), y_tol=120)
    print("sm_sheet_props rows:", [len(r) for r in rows])
    sm_names = [
        ("sm_prop_lo_ren", 118),
        ("sm_prop_gia_kiem", 96),
        ("sm_prop_bia_hoc_vien", 116),
        ("sm_prop_lu_huong", 88),
    ]
    if rows:
        for (nm, mh), it in zip(sm_names, rows[0]):
            stats[nm] = save_scaled_prop(it["rgba"], os.path.join(out_areas, f"{nm}.png"), max_h=mh)

    # 4. Trúc Lâm Anime HD battle stage (tl_stage_hd.png -> 1280x720 clean)
    stats["tl_stage_hd"] = save_stage_hd(os.path.join(d, "tl_stage_hd.png"), os.path.join(out_arenas, "tl_stage_hd.png"))

    print("\nDOT 1 SUMMARY:")
    for k, v in stats.items():
        print(f"  {k}: {v}")
    return stats


def process_generic_zone(dot_folder, prop_sheet, prop_specs, npc_sheet, npc_specs, stage_file, stage_out):
    d = os.path.join(RAW, dot_folder)
    out_areas = os.path.join(PUB, "maps", "areas")
    out_npc = os.path.join(PUB, "npc")
    out_arenas = os.path.join(PUB, "maps", "arenas")
    stats = {}

    if prop_sheet and os.path.exists(os.path.join(d, prop_sheet)):
        im = np.asarray(Image.open(os.path.join(d, prop_sheet)).convert("RGB"))
        rgba = key_and_despill(im)
        items = [it for r in group_rows(extract_components(rgba, min_area=400, gap=6), y_tol=115) for it in r]
        print(f"{prop_sheet}: found {len(items)} items (wanted {len(prop_specs)})")
        for (nm, mh), it in zip(prop_specs, items):
            stats[nm] = save_scaled_prop(it["rgba"], os.path.join(out_areas, f"{nm}.png"), max_h=mh)

    if npc_sheet and os.path.exists(os.path.join(d, npc_sheet)):
        im = np.asarray(Image.open(os.path.join(d, npc_sheet)).convert("RGB"))
        rgba = key_and_despill(im)
        items = [it for r in group_rows(extract_components(rgba, min_area=300, gap=6), y_tol=120) for it in r]
        print(f"{npc_sheet}: found {len(items)} items (wanted {len(npc_specs)})")
        for (nm, th), it in zip(npc_specs, items):
            stats[nm] = save_npc_64(it["rgba"], os.path.join(out_npc, f"{nm}.png"), target_h=th)

    if stage_file and os.path.exists(os.path.join(d, stage_file)):
        stats[stage_out] = save_stage_hd(os.path.join(d, stage_file), os.path.join(out_arenas, f"{stage_out}.png"))

    print(f"\n{dot_folder.upper()} SUMMARY:", stats)
    return stats


def save_icon_64(crop, out_path, pad=4):
    h, w = crop.shape[:2]
    inner = 64 - pad * 2
    scale = min(inner / float(max(1, w)), inner / float(max(1, h)))
    nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    im = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.LANCZOS)
    arr = np.asarray(im).copy()
    arr[..., 3] = np.where(arr[..., 3] > 110, 255, 0).astype(np.uint8)
    arr = despill_rim(arr)
    arr[arr[..., 3] == 0] = 0
    cell = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    cell.alpha_composite(Image.fromarray(arr, "RGBA"), ((64 - nw) // 2, (64 - nh) // 2))
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    cell.save(out_path)
    return nw, nh


def slice_grid_4x4(src_path, names_and_paths, cell_x_bounds=None, cell_y_bounds=None):
    im = np.asarray(Image.open(src_path).convert("RGB"))
    rgba = key_and_despill(im, ignore_corner=True)
    H, W = rgba.shape[:2]
    # Estimate clean horizontal/vertical bands by projection so icons never clip
    fg = rgba[..., 3] > 0
    if cell_x_bounds is None or cell_y_bounds is None:
        # Remove tiny far-edge dots before slicing
        items = extract_components(rgba, min_area=180, gap=8)
        rows = group_rows(items, y_tol=int(H * 0.14))
        flat = [it for r in rows[:4] for it in r[:4]]
        print(f"{os.path.basename(src_path)}: row counts={[len(r) for r in rows]} (total {len(flat)})")
        if len(flat) == len(names_and_paths):
            out = {}
            for (nm, path), it in zip(names_and_paths, flat):
                out[nm] = save_icon_64(it["rgba"], path)
            return out
    # Fallback equal cell crop (handles split particles / thin hollow outlines cleanly)
    out = {}
    xs = cell_x_bounds or [int(W * i / 4) for i in range(5)]
    ys = cell_y_bounds or [int(H * i / 4) for i in range(5)]
    for idx, (nm, path) in enumerate(names_and_paths):
        r, c = divmod(idx, 4)
        sub = rgba[ys[r]:ys[r + 1], xs[c]:xs[c + 1]]
        fg_s = sub[..., 3] > 0
        if not fg_s.any():
            continue
        yy, xx = np.where(fg_s)
        crop = sub[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
        out[nm] = save_icon_64(crop, path)
    return out


def process_dot4():
    d = os.path.join(RAW, "dot4")
    out_items = os.path.join(PUB, "items")
    out_ui = os.path.join(PUB, "ui")
    stats = {}

    item_names = [
        ("flow_icon_elixir_red", os.path.join(out_items, "flow_icon_elixir_red.png")),
        ("flow_icon_potion_blue", os.path.join(out_items, "flow_icon_potion_blue.png")),
        ("flow_icon_pill_jade", os.path.join(out_items, "flow_icon_pill_jade.png")),
        ("flow_icon_pill_gold", os.path.join(out_items, "flow_icon_pill_gold.png")),
        ("flow_icon_talisman_yellow", os.path.join(out_items, "flow_icon_talisman_yellow.png")),
        ("flow_icon_talisman_crimson", os.path.join(out_items, "flow_icon_talisman_crimson.png")),
        ("flow_icon_scroll_bamboo", os.path.join(out_items, "flow_icon_scroll_bamboo.png")),
        ("flow_icon_book_rune", os.path.join(out_items, "flow_icon_book_rune.png")),
        ("flow_icon_herb_bamboo", os.path.join(out_items, "flow_icon_herb_bamboo.png")),
        ("flow_icon_lotus_snow", os.path.join(out_items, "flow_icon_lotus_snow.png")),
        ("flow_icon_ore_lava", os.path.join(out_items, "flow_icon_ore_lava.png")),
        ("flow_icon_ingot_star", os.path.join(out_items, "flow_icon_ingot_star.png")),
        ("flow_icon_gem_spirit", os.path.join(out_items, "flow_icon_gem_spirit.png")),
        ("flow_icon_jade_pendant", os.path.join(out_items, "flow_icon_jade_pendant.png")),
        ("flow_icon_orb_dragon", os.path.join(out_items, "flow_icon_orb_dragon.png")),
        ("flow_icon_inkstone", os.path.join(out_items, "flow_icon_inkstone.png")),
    ]
    # Use clean horizontal/vertical gutter bounds matching the centered 4x4 grid margins
    im_a = np.asarray(Image.open(os.path.join(d, "icons_items_a.png")).convert("RGB"))
    Ha, Wa = im_a.shape[:2]
    stats.update(slice_grid_4x4(
        os.path.join(d, "icons_items_a.png"),
        item_names,
        cell_x_bounds=[int(Wa * 0.14), int(Wa * 0.31), int(Wa * 0.49), int(Wa * 0.67), int(Wa * 0.85)],
        cell_y_bounds=[int(Ha * 0.01), int(Ha * 0.25), int(Ha * 0.50), int(Ha * 0.75), int(Ha * 0.99)],
    ))

    equip_names = [
        ("flow_icon_sword_bamboo", os.path.join(out_items, "flow_icon_sword_bamboo.png")),
        ("flow_icon_sword_steel", os.path.join(out_items, "flow_icon_sword_steel.png")),
        ("flow_icon_sword_frost", os.path.join(out_items, "flow_icon_sword_frost.png")),
        ("flow_icon_glaive_flame", os.path.join(out_items, "flow_icon_glaive_flame.png")),
        ("flow_icon_robe_linen", os.path.join(out_items, "flow_icon_robe_linen.png")),
        ("flow_icon_armor_bamboo", os.path.join(out_items, "flow_icon_armor_bamboo.png")),
        ("flow_icon_cloak_frost", os.path.join(out_items, "flow_icon_cloak_frost.png")),
        ("flow_icon_armor_celestial", os.path.join(out_items, "flow_icon_armor_celestial.png")),
        ("slot_mu", os.path.join(out_ui, "slot_mu.png")),
        ("slot_ao", os.path.join(out_ui, "slot_ao.png")),
        ("slot_quan", os.path.join(out_ui, "slot_quan.png")),
        ("slot_giay", os.path.join(out_ui, "slot_giay.png")),
        ("slot_vu_khi", os.path.join(out_ui, "slot_vu_khi.png")),
        ("slot_nhan", os.path.join(out_ui, "slot_nhan.png")),
        ("slot_ngoc_boi", os.path.join(out_ui, "slot_ngoc_boi.png")),
        ("slot_canh", os.path.join(out_ui, "slot_canh.png")),
    ]
    im_e = np.asarray(Image.open(os.path.join(d, "icons_equip_slots.png")).convert("RGB"))
    He, We = im_e.shape[:2]
    stats.update(slice_grid_4x4(
        os.path.join(d, "icons_equip_slots.png"),
        equip_names,
        cell_x_bounds=[0, int(We * 0.25), int(We * 0.50), int(We * 0.75), We],
        cell_y_bounds=[0, int(He * 0.25), int(He * 0.50), int(He * 0.75), He],
    ))

    for cg in ["cg_intro_study", "cg_intro_beam", "cg_intro_votu", "cg_ending_sotroi"]:
        src = os.path.join(d, f"{cg}.png")
        dst = os.path.join(out_ui, f"{cg}.png")
        stats[cg] = save_stage_hd(src, dst, 1280, 720)

    print(f"\nDOT4 SUMMARY ({len(stats)} assets):", stats)
    return stats


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "dot1"
    if mode == "dot1":
        process_dot1()
    elif mode == "dot4":
        process_dot4()
    elif mode == "dot2":
        process_generic_zone(
            "dot2",
            "tk_sheet_props.png",
            [
                ("tk_prop_ke_sach", 132), ("tk_prop_ke_xoay", 130), ("tk_prop_ban_doc", 84), ("tk_prop_ho_sen", 92),
                ("tk_prop_den_go", 98), ("tk_prop_lu_huong", 74), ("tk_prop_chong_sach", 56), ("tk_prop_thang", 104), ("tk_prop_ruong_vang", 58),
            ],
            "tk_sheet_npcs.png",
            [("tk_npc_thuthu_s", 57), ("tk_npc_tieudong_s", 47), ("tk_npc_laochep_s", 57), ("tk_npc_hocgia_s", 57), ("tk_npc_baquet_s", 55)],
            "tk_stage_hd.png",
            "tk_stage_hd",
        )
        process_generic_zone(
            "dot2",
            "ts_sheet_props.png",
            [
                ("ts_prop_leu_trai", 112), ("ts_prop_lua_trai", 68), ("ts_prop_tinh_the", 102), ("ts_prop_cay_thong", 138),
                ("ts_prop_cui_kho", 64), ("ts_prop_den_da", 94), ("ts_prop_coc_cau", 72), ("ts_prop_ruong_bang", 58), ("ts_prop_yak", 60),
            ],
            "ts_sheet_npcs.png",
            [("ts_npc_doitruong_s", 58), ("ts_npc_ysi_s", 56), ("ts_npc_thosan_s", 57), ("ts_npc_tieuphu_s", 57), ("ts_npc_cobeyak_s", 47)],
            "ts_stage_hd.png",
            "ts_stage_hd",
        )
    elif mode == "dot3":
        process_generic_zone(
            "dot3",
            "mv_sheet_props.png",
            [
                ("mv_prop_nha_chay", 132), ("mv_prop_lo_dao_nghia", 122), ("mv_prop_cot_vo", 112), ("mv_prop_lo_lua", 84),
                ("mv_prop_bia_ma", 92), ("mv_prop_co_rach", 104), ("mv_prop_ruong_ma", 58),
            ],
            "mv_sheet_npcs.png",
            [("mv_npc_khai_s", 58), ("mv_npc_thaydong_s", 57), ("mv_npc_laibuon_s", 57), ("mv_npc_hontre_s", 45), ("mv_npc_thoren_s", 56)],
            "mv_stage_hd.png",
            "mv_stage_hd",
        )
        process_generic_zone(
            "dot3",
            "tg_sheet_props.png",
            [
                ("tg_prop_thu_dai", 132), ("tg_prop_sen_vang", 86), ("tg_prop_cot_ngoc", 124), ("tg_prop_cay_dao", 134),
                ("tg_prop_den_cung", 96), ("tg_prop_lu_ngoc", 74), ("tg_prop_ruong_tien", 58),
            ],
            "tg_sheet_npcs.png",
            [("tg_npc_van_s", 57), ("tg_npc_hacdong_s", 48), ("tg_npc_giuvuon_s", 56), ("tg_npc_suquan_s", 57)],
            "tg_stage_hd.png",
            "tg_stage_hd",
        )
