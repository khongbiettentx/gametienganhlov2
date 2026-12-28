"""Slicer for Maps_Refresh_A / B / C Google Flow sheets -> strict binary alpha [0,255], magenta_px=0."""
import os
import sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from slice_flow_sheets import key_and_despill, extract_components, group_rows, save_scaled_prop, PUB

OUT_AREAS = os.path.join(PUB, "maps", "areas")
OUT_TILES = os.path.join(PUB, "maps", "tilesets")


def slice_rows(src_path, row_specs, min_area=260, gap=8, y_tol=95):
    """row_specs: list of lists of (out_name, max_h) matching visual rows top->bottom, left->right."""
    im = np.asarray(Image.open(src_path).convert("RGB"))
    rgba = key_and_despill(im, ignore_corner=True)
    # Use bounding-box grouping by cell if a sheet has tiny scattered bits (like mushrooms/pebbles)
    items = extract_components(rgba, min_area=min_area, gap=gap)
    rows = group_rows(items, y_tol=y_tol)
    got_counts = [len(r) for r in rows]
    want_counts = [len(r) for r in row_specs]
    print(f"{os.path.basename(src_path)}: got rows {got_counts}, want {want_counts}")
    stats = {}
    if got_counts != want_counts:
        # Fallback: proportional row band slicing using fixed row bands
        H, W = rgba.shape[:2]
        n_rows = len(row_specs)
        for ri, spec in enumerate(row_specs):
            y0, y1 = int(H * ri / n_rows), int(H * (ri + 1) / n_rows)
            n_cols = len(spec)
            for ci, (nm, mh) in enumerate(spec):
                x0, x1 = int(W * ci / n_cols), int(W * (ci + 1) / n_cols)
                sub = rgba[y0:y1, x0:x1]
                fg = sub[..., 3] > 0
                if not fg.any():
                    continue
                yy, xx = np.where(fg)
                crop = sub[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
                stats[nm] = save_scaled_prop(crop, os.path.join(OUT_AREAS, f"{nm}.png"), max_h=mh)
        return stats

    for r_items, r_spec in zip(rows, row_specs):
        for it, (nm, mh) in zip(r_items, r_spec):
            stats[nm] = save_scaled_prop(it["rgba"], os.path.join(OUT_AREAS, f"{nm}.png"), max_h=mh)
    return stats


def slice_tileset_2x4_to_strip(src_path, out_name):
    """Slice a 2x4 seamless tile sheet into a clean 8x1 32x32 horizontal strip (256x32)."""
    im = Image.open(src_path).convert("RGB")
    W, H = im.size
    strip = Image.new("RGBA", (8 * 32, 32), (0, 0, 0, 0))
    for r in range(2):
        for c in range(4):
            x0, x1 = int(W * c / 4) + 2, int(W * (c + 1) / 4) - 2
            y0, y1 = int(H * r / 2) + 2, int(H * (r + 1) / 2) - 2
            tile = im.crop((x0, y0, x1, y1)).resize((32, 32), Image.LANCZOS).convert("RGBA")
            strip.paste(tile, ((r * 4 + c) * 32, 0))
    os.makedirs(OUT_TILES, exist_ok=True)
    out_path = os.path.join(OUT_TILES, f"{out_name}.png")
    strip.save(out_path)
    return (256, 32)


def run_refresh_a():
    d = os.path.join(HERE, "refresh_a")
    s = {}
    s.update(slice_rows(os.path.join(d, "sm_sheet_buildings.png"), [
        [("sm_bld_hoc_vien", 185), ("sm_bld_ren_phuong", 180)],
        [("sm_bld_vo_duong", 185), ("sm_bld_dien_thu_thach", 195)],
    ], min_area=5000, gap=2, y_tol=160))
    s.update(slice_rows(os.path.join(d, "sm_sheet_flora.png"), [
        [("sm_flora_pine", 148), ("sm_flora_peach", 142), ("sm_flora_bamboo_tall", 150), ("sm_flora_bamboo_low", 104)],
        [("sm_flora_bush", 86), ("sm_flora_flower_bush", 90), ("sm_flora_grass", 68), ("sm_flora_rock_lg", 94), ("sm_flora_rock_md", 74)],
        [("sm_flora_rock_sm", 54), ("sm_flora_fence_h", 82), ("sm_flora_fence_v", 88), ("sm_flora_lantern", 92), ("sm_flora_water_jar", 72)],
    ], min_area=300, gap=8, y_tol=80))
    s.update(slice_rows(os.path.join(d, "tl_sheet_structures.png"), [
        [("tl_str_gate_village", 168), ("tl_str_gate_monster", 164), ("tl_str_gate_boss", 168)],
        [("tl_str_fence_h", 78), ("tl_str_fence_v", 86), ("tl_str_fence_corner", 84), ("tl_str_bridge_v2", 106)],
    ], min_area=500, gap=10, y_tol=110))
    s.update(slice_rows(os.path.join(d, "tl_sheet_flora.png"), [
        [("tl_flora_bamboo_tall", 156), ("tl_flora_bamboo_med", 132), ("tl_flora_shoots", 78), ("tl_flora_banyan", 156)],
        [("tl_flora_stump", 86), ("tl_flora_fern", 74), ("tl_flora_shrub", 86), ("tl_flora_flowers", 72), ("tl_flora_mushrooms", 64)],
        [("tl_flora_reeds", 88), ("tl_flora_grass", 68), ("tl_flora_rock_lg", 90), ("tl_flora_rock_md", 70), ("tl_flora_pebbles", 44)],
    ], min_area=180, gap=8, y_tol=120))
    print(f"\nREFRESH_A ({len(s)} assets):", s)


def run_refresh_b():
    d = os.path.join(HERE, "refresh_b")
    s = {}
    s.update(slice_rows(os.path.join(d, "tk_sheet_structures.png"), [
        [("tk_str_gate_read", 165), ("tk_str_screen", 138), ("tk_str_gate_secret", 165)],
        [("tk_str_shelf_tall", 145), ("tk_str_shelf_arch", 145), ("tk_str_rail_h", 78), ("tk_str_rail_v", 88)],
    ], min_area=400, gap=10, y_tol=110))
    s.update(slice_rows(os.path.join(d, "tk_sheet_decor.png"), [
        [("tk_dec_bonsai_pine", 98), ("tk_dec_bonsai_plum", 96), ("tk_dec_bamboo_pot", 112), ("tk_dec_carpet_roll", 74), ("tk_dec_book_pile", 66)],
        [("tk_dec_tea_table", 82), ("tk_dec_lantern_tall", 104), ("tk_dec_lantern_hang", 104), ("tk_dec_incense", 82), ("tk_dec_courtyard_bamboo", 108)],
    ], min_area=250, gap=8, y_tol=105))
    s.update(slice_rows(os.path.join(d, "ts_sheet_structures.png"), [
        [("ts_str_tent", 138), ("ts_str_gate_monster", 164), ("ts_str_gate_boss", 170)],
        [("ts_str_fence_h", 82), ("ts_str_fence_v", 86), ("ts_str_bridge_rail", 88)],
    ], min_area=400, gap=10, y_tol=110))
    s.update(slice_rows(os.path.join(d, "ts_sheet_flora.png"), [
        [("ts_flora_pine_tall", 156), ("ts_flora_pine_med", 132), ("ts_flora_pine_sm", 98), ("ts_flora_stump", 82)],
        [("ts_flora_shrub", 82), ("ts_flora_berry", 80), ("ts_flora_snow_lg", 68), ("ts_flora_snow_md", 56), ("ts_flora_snow_sm", 42)],
        [("ts_flora_rock_lg", 90), ("ts_flora_rock_md", 70), ("ts_flora_rock_sm", 54), ("ts_flora_crystals", 88), ("ts_flora_torch", 92)],
    ], min_area=220, gap=8, y_tol=80))
    if os.path.exists(os.path.join(d, "ts_tileset_v2.png")):
        s["ts_tileset_v2"] = slice_tileset_2x4_to_strip(os.path.join(d, "ts_tileset_v2.png"), "ts_tileset_v2")
    print(f"\nREFRESH_B ({len(s)} assets):", s)


def run_refresh_c():
    d = os.path.join(HERE, "refresh_c")
    s = {}
    s.update(slice_rows(os.path.join(d, "mv_sheet_structures.png"), [
        [("mv_str_camp", 152), ("mv_str_gate_monster", 164), ("mv_str_gate_boss", 170)],
        [("mv_str_fence_bone", 84), ("mv_str_fence_iron", 88), ("mv_str_forge", 128)],
    ], min_area=400, gap=10, y_tol=110))
    s.update(slice_rows(os.path.join(d, "mv_sheet_flora.png"), [
        [("mv_flora_dead_tree_1", 148), ("mv_flora_dead_tree_2", 142), ("mv_flora_thorn_bush", 86), ("mv_flora_rock_lg", 92)],
        [("mv_flora_rock_md", 72), ("mv_flora_rock_sm", 54), ("mv_flora_lava_crystal", 92), ("mv_flora_pillar", 108)],
        [("mv_flora_lava_crack", 54), ("mv_flora_bones", 66), ("mv_flora_banner", 98)],
    ], min_area=220, gap=8, y_tol=85))
    s.update(slice_rows(os.path.join(d, "tg_sheet_structures.png"), [
        [("tg_str_pavilion", 168), ("tg_str_gate_garden", 166), ("tg_str_gate_boss", 172)],
        [("tg_str_rail_h", 82), ("tg_str_rail_v", 88), ("tg_str_rail_corner", 86)],
    ], min_area=400, gap=10, y_tol=110))
    s.update(slice_rows(os.path.join(d, "tg_sheet_flora.png"), [
        [("tg_flora_peach_1", 150), ("tg_flora_peach_2", 144), ("tg_flora_peach_sm", 108), ("tg_flora_lotus_gold", 78)],
        [("tg_flora_lotus_pink", 78), ("tg_flora_flowers_1", 74), ("tg_flora_flowers_2", 74), ("tg_flora_flowers_3", 74)],
        [("tg_flora_cloud_lg", 76), ("tg_flora_cloud_sm", 58), ("tg_flora_crane_statue", 98), ("tg_flora_lantern", 96)],
    ], min_area=220, gap=8, y_tol=85))
    if os.path.exists(os.path.join(d, "sm_tileset_v2.png")):
        s["sm_tileset_v2"] = slice_tileset_2x4_to_strip(os.path.join(d, "sm_tileset_v2.png"), "sm_tileset_v2")
    print(f"\nREFRESH_C ({len(s)} assets):", s)


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "a"
    if mode == "a":
        run_refresh_a()
    elif mode == "b":
        run_refresh_b()
    elif mode == "c":
        run_refresh_c()
