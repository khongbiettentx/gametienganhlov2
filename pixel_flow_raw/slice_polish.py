"""Slicer for Polish World & Living Craft sheets (Google Flow Nano Banana 2.1, #FF00FF).

Outputs:
- game/public/assets/maps/areas/wf_grand_{jade,celestial}.png (wide multi-tier waterfalls)
- game/public/assets/maps/areas/portal_grand_{jade,gold}.png (grand rune portals)
- game/public/assets/npc/sm_disc_*.png (8 Sơn Môn disciples, 64x64 foot-anchored at foot_y=60)
- game/public/assets/maps/areas/var_*.png (12 varied cliffs/trees/courtyard tiểu cảnh)
- game/public/assets/pets/pet_{shiba,fox,cat,crane}_walk.png (192x48, 4 frames of 48x48)
"""
import os
import sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from slice_flow_sheets import key_and_despill, despill_rim, extract_components, group_rows, save_scaled_prop, PUB

RAW_POLISH = os.path.join(HERE, "polish")
OUT_AREAS = os.path.join(PUB, "maps", "areas")
OUT_NPC = os.path.join(PUB, "npc")
OUT_PETS = os.path.join(PUB, "pets")


def save_scaled_fit(crop, out_path, max_w=380, max_h=280):
    h, w = crop.shape[:2]
    scale = min(max_w / float(max(1, w)), max_h / float(max(1, h)))
    nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    im = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.NEAREST)
    arr = despill_rim(np.asarray(im))
    arr[..., 3] = np.where(arr[..., 3] > 127, 255, 0).astype(np.uint8)
    arr[arr[..., 3] == 0] = 0
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    Image.fromarray(arr, "RGBA").save(out_path)
    return nw, nh


def save_npc_64(crop, out_path, target_h=57, foot_y=60):
    h, w = crop.shape[:2]
    scale = min(56.0 / float(max(1, w)), target_h / float(max(1, h)))
    nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    im = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.NEAREST)
    arr = despill_rim(np.asarray(im))
    arr[..., 3] = np.where(arr[..., 3] > 127, 255, 0).astype(np.uint8)
    arr[arr[..., 3] == 0] = 0
    cell = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    px = (64 - nw) // 2
    py = max(1, foot_y - nh)
    cell.alpha_composite(Image.fromarray(arr, "RGBA"), (px, py))
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    cell.save(out_path)
    return cell.size


def make_pet_strip_4(frames_rgba, out_path, cell=48, foot_y=44):
    max_h = max(f.shape[0] for f in frames_rgba)
    max_w = max(f.shape[1] for f in frames_rgba)
    scale = min((cell - 6) / float(max(1, max_w)), (cell - 8) / float(max(1, max_h)))
    strip = Image.new("RGBA", (cell * 4, cell), (0, 0, 0, 0))
    for i, crop in enumerate(frames_rgba[:4]):
        h, w = crop.shape[:2]
        nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
        im = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.NEAREST)
        arr = despill_rim(np.asarray(im))
        arr[..., 3] = np.where(arr[..., 3] > 127, 255, 0).astype(np.uint8)
        arr[arr[..., 3] == 0] = 0
        px = i * cell + (cell - nw) // 2
        py = max(1, foot_y - nh)
        strip.alpha_composite(Image.fromarray(arr, "RGBA"), (px, py))
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    strip.save(out_path)
    return strip.size


def load_rows_or_grid(fname, row_specs, min_area=300, gap=8, y_tol=120):
    p = os.path.join(RAW_POLISH, fname)
    if not os.path.exists(p):
        print(f"MISSING: {p}")
        return None
    im = np.asarray(Image.open(p).convert("RGB"))
    rgba = key_and_despill(im, ignore_corner=True)
    rows = group_rows(extract_components(rgba, min_area=min_area, gap=gap), y_tol=y_tol)
    got = [len(r) for r in rows]
    want = [len(r) for r in row_specs]
    print(f"{fname}: got rows {got}, want {want}")
    if got == want:
        return [[it["rgba"] for it in r] for r in rows]
    H, W = rgba.shape[:2]
    out = []
    for ri, spec in enumerate(row_specs):
        y0, y1 = int(H * ri / len(row_specs)), int(H * (ri + 1) / len(row_specs))
        row_out = []
        for ci in range(len(spec)):
            x0, x1 = int(W * ci / len(spec)), int(W * (ci + 1) / len(spec))
            sub = rgba[y0:y1, x0:x1]
            fg = sub[..., 3] > 0
            if not fg.any():
                continue
            yy, xx = np.where(fg)
            row_out.append(sub[yy.min():yy.max() + 1, xx.min():xx.max() + 1])
        out.append(row_out)
    return out


def main():
    stats = {}

    # 1. Grand wide waterfalls (2 rows x 1)
    wf = load_rows_or_grid("waterfall_grand_sheet.png", [["wf_grand_jade"], ["wf_grand_celestial"]], min_area=1200, gap=12, y_tol=150)
    if wf:
        for row, nm in zip(wf, ["wf_grand_jade", "wf_grand_celestial"]):
            if row:
                stats[nm] = save_scaled_fit(row[0], os.path.join(OUT_AREAS, f"{nm}.png"), max_w=520, max_h=280)

    # 2. Grand portals (1 row x 2)
    pt = load_rows_or_grid("portal_grand_sheet.png", [["portal_grand_jade", "portal_grand_gold"]], min_area=1000, gap=12, y_tol=160)
    if pt and len(pt[0]) == 2:
        stats["portal_grand_jade"] = save_scaled_fit(pt[0][0], os.path.join(OUT_AREAS, "portal_grand_jade.png"), max_w=210, max_h=196)
        stats["portal_grand_gold"] = save_scaled_fit(pt[0][1], os.path.join(OUT_AREAS, "portal_grand_gold.png"), max_w=210, max_h=196)

    # 3. 8 Sơn Môn disciples (2 rows x 4)
    ds_spec = [
        [("sm_disc_sword1", 57), ("sm_disc_sword2", 57), ("sm_disc_meditate1", 49), ("sm_disc_meditate2", 49)],
        [("sm_disc_read", 52), ("sm_disc_sweep", 57), ("sm_disc_forge1", 57), ("sm_disc_forge2", 57)],
    ]
    ds = load_rows_or_grid("sm_disciples_sheet.png", ds_spec, min_area=400, gap=6, y_tol=120)
    if ds:
        for row, spec in zip(ds, ds_spec):
            for crop, (nm, th) in zip(row, spec):
                stats[nm] = save_npc_64(crop, os.path.join(OUT_NPC, f"{nm}.png"), target_h=th, foot_y=60)

    # 4. Nature & courtyard variety (3 rows x 4)
    nv_spec = [
        [("var_cliff_moss_a", 164), ("var_cliff_moss_b", 162), ("var_cliff_bamboo_rock", 174), ("var_cliff_flower_rock", 168)],
        [("var_tree_ancient_pine", 172), ("var_tree_maple_gold", 166), ("var_bamboo_arch", 174), ("var_bush_blossom", 92)],
        [("var_stone_bench", 78), ("var_flower_bed", 86), ("var_drying_rack", 118), ("var_low_wood_fence", 74)],
    ]
    nv = load_rows_or_grid("nature_variety_sheet.png", nv_spec, min_area=350, gap=6, y_tol=110)
    if nv:
        for row, spec in zip(nv, nv_spec):
            for crop, (nm, mh) in zip(row, spec):
                stats[nm] = save_scaled_prop(crop, os.path.join(OUT_AREAS, f"{nm}.png"), max_h=mh)

    # 5. Companion pets (2 sheets x 2 rows x 4 frames)
    pa = load_rows_or_grid("pets_walk_sheet_a.png", [[0, 1, 2, 3], [0, 1, 2, 3]], min_area=280, gap=4, y_tol=120)
    if pa:
        if len(pa[0]) == 4:
            stats["pet_shiba_walk"] = make_pet_strip_4(pa[0], os.path.join(OUT_PETS, "pet_shiba_walk.png"))
        if len(pa[1]) == 4:
            stats["pet_fox_walk"] = make_pet_strip_4(pa[1], os.path.join(OUT_PETS, "pet_fox_walk.png"))

    pb = load_rows_or_grid("pets_walk_sheet_b.png", [[0, 1, 2, 3], [0, 1, 2, 3]], min_area=280, gap=4, y_tol=120)
    if pb:
        if len(pb[0]) == 4:
            stats["pet_cat_walk"] = make_pet_strip_4(pb[0], os.path.join(OUT_PETS, "pet_cat_walk.png"))
        if len(pb[1]) == 4:
            stats["pet_crane_walk"] = make_pet_strip_4(pb[1], os.path.join(OUT_PETS, "pet_crane_walk.png"), foot_y=40)

    # Audit every newly written sprite
    print(f"\nPOLISH SLICED ({len(stats)} assets):")
    bad = 0
    for nm, sz in stats.items():
        if nm.startswith("sm_disc_"):
            p = os.path.join(OUT_NPC, f"{nm}.png")
        elif nm.startswith("pet_"):
            p = os.path.join(OUT_PETS, f"{nm}.png")
        else:
            p = os.path.join(OUT_AREAS, f"{nm}.png")
        arr = np.asarray(Image.open(p).convert("RGBA"))
        a = arr[..., 3]
        vals = sorted(set(np.unique(a).tolist()))
        mag = int(((arr[..., 0] > 210) & (arr[..., 1] < 50) & (arr[..., 2] > 210) & (a > 0)).sum())
        half = int(((a > 0) & (a < 255)).sum())
        ok = (mag == 0 and half == 0)
        if not ok:
            bad += 1
        print(f"  {nm:26s} size={sz} alpha={vals} mag={mag} half={half} ok={ok}")
    print(f"TOTAL={len(stats)} BAD={bad}")


if __name__ == "__main__":
    main()
