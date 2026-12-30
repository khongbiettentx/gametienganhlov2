// Xuất 24 atlas pixelfx tuyển chọn (18 Chiến đấu + 6 Thế giới/Khối) kèm palette Ngũ Hành & trích meta.pixelfx
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const PIXELFX_DIR = 'D:\\Downloads\\project vibe code\\game\\tools\\pixelfx-main'
const GAME_ROOT = path.resolve(import.meta.dirname || path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..')
const BATTLE_OUT = path.join(GAME_ROOT, 'public', 'vfx')
const WORLD_OUT = path.join(GAME_ROOT, 'public', 'vfx', 'world')

const PALS = {
	ice: ['#0c1430', '#162c5c', '#1f4f94', '#2f7fcc', '#58b4ec', '#9bdcff', '#d8f4ff', '#ffffff'],
	fire: ['#1f0b10', '#4a1118', '#8c1d1c', '#cc3a1a', '#f2701f', '#ffae35', '#ffe27a', '#fff8d6'],
	lava: ['#14060a', '#380a10', '#6e1210', '#ac2410', '#e8501a', '#ff8c2a', '#ffd25a'],
	electric: ['#0a0f2e', '#172a78', '#2550d0', '#3f8cff', '#7cc8ff', '#c8f0ff', '#ffffff'],
	volt: ['#24160a', '#5e3a0c', '#a8680f', '#e8a218', '#ffd23c', '#fff08a', '#ffffff'],
	poison: ['#0d1a0c', '#173a14', '#265e18', '#3f8a1e', '#6cb82a', '#a8e04a', '#e0ff8a'],
	holy: ['#2a1c08', '#5a3e10', '#9a6c18', '#d8a428', '#ffd84a', '#fff09a', '#fffbe6', '#ffffff'],
	shadow: ['#050308', '#0f0a18', '#1c1230', '#2c1a4a', '#432468', '#5e3290', '#8048b8', '#a970e0'],
	earth: ['#140e0a', '#2a1e14', '#47321e', '#69492a', '#8e6638', '#b88a52', '#dcb47c'],
	gold: ['#1e1206', '#4a2c08', '#86520c', '#c48412', '#f0b424', '#ffe066', '#fff6c4', '#ffffff'],
	swordBlue: ['#10203a', '#24528a', '#4aa8f0', '#9ce6ff', '#ffffff'],
	runeCyan: ['#071b2e', '#0e4b6e', '#22b8cf', '#7ce8ff', '#ffffff'],
}

const BATTLE_EXPORTS = [
	{ out: 'ice-lance', id: 'ice/ice-lance', opts: { palette: PALS.ice } },
	{ out: 'ice-spikes', id: 'ice/ice-spikes', opts: { palette: PALS.ice } },
	{ out: 'frost-nova', id: 'ice/frost-nova', opts: { palette: PALS.ice } },
	{ out: 'ice-shatter', id: 'ice/ice-shatter', opts: { palette: PALS.ice } },
	{ out: 'fireball', id: 'fire/fireball', opts: { palette: PALS.fire } },
	{ out: 'flame-pillar', id: 'fire/flame-pillar', opts: { palette: PALS.fire } },
	{ out: 'meteor', id: 'fire/meteor', opts: { palette: PALS.lava } },
	{ out: 'chain-lightning', id: 'lightning/chain-lightning', opts: { palette: PALS.electric } },
	{ out: 'thunderclap', id: 'lightning/thunderclap', opts: { palette: PALS.volt } },
	{ out: 'resurrection', id: 'holy/resurrection', opts: { palette: PALS.holy } },
	{ out: 'spin-slash', id: 'melee/spin-slash', opts: { palette: PALS.swordBlue } },
	{ out: 'thrust', id: 'melee/thrust', opts: { palette: PALS.gold } },
	{ out: 'scythe-reap', id: 'melee/scythe-reap', opts: { palette: PALS.shadow } },
	{ out: 'life-steal', id: 'shadow/life-steal', opts: { palette: PALS.poison } },
	{ out: 'claw-swipe', id: 'melee/claw-swipe', opts: { palette: PALS.fire } },
	{ out: 'earth-spike', id: 'nature/earth-spike', opts: { palette: PALS.earth } },
	{ out: 'parry-clash', id: 'impacts/parry', opts: { palette: PALS.gold } },
	{ out: 'impact-frame', id: 'impacts/impact-frame', opts: null },
]

const WORLD_EXPORTS = [
	{ out: 'vfx_world_chest_open', id: 'pickups/chest-open', opts: { palette: PALS.gold } },
	{ out: 'vfx_world_collect_burst', id: 'pickups/collect-burst', opts: { palette: PALS.gold } },
	{ out: 'vfx_world_loot_beam', id: 'pickups/loot-beam', opts: { palette: PALS.holy } },
	{ out: 'vfx_world_rune_portal', id: 'arcane/portal', opts: { palette: PALS.runeCyan } },
	{ out: 'vfx_world_rune_circle', id: 'arcane/rune-circle', opts: { palette: PALS.gold } },
	{ out: 'vfx_world_level_up', id: 'ui/level-up', opts: { palette: PALS.gold } },
]

fs.mkdirSync(BATTLE_OUT, { recursive: true })
fs.mkdirSync(WORLD_OUT, { recursive: true })

function exportOne(item, destDir, isWorld = false) {
	const args = ['tools/render.mjs', item.id, '--sheet', '--no-actor']
	if (item.opts) {
		args.push('--opts', JSON.stringify(item.opts))
	}
	try {
		execFileSync('node', args, { cwd: PIXELFX_DIR, stdio: 'pipe' })
	} catch (err) {
		console.warn(`[WARN] Thử lại ${item.id} không có --opts do lỗi:`, err.stderr?.toString()?.slice(0, 140))
		execFileSync('node', ['tools/render.mjs', item.id, '--sheet', '--no-actor'], { cwd: PIXELFX_DIR, stdio: 'pipe' })
	}
	const srcDir = path.join(PIXELFX_DIR, 'records', ...item.id.split('/'))
	const baseName = item.id.split('/')[1]
	const srcPng = path.join(srcDir, `${baseName}.png`)
	const srcJson = path.join(srcDir, `${baseName}.json`)
	if (!fs.existsSync(srcPng) || !fs.existsSync(srcJson)) {
		throw new Error(`Thiếu file xuất cho ${item.id}: ${srcPng}`)
	}
	const rawJson = JSON.parse(fs.readFileSync(srcJson, 'utf8'))
	rawJson.meta = rawJson.meta || {}
	rawJson.meta.image = `${item.out}.png`
	const dstPng = path.join(destDir, `${item.out}.png`)
	const dstJson = path.join(destDir, `${item.out}.json`)
	fs.copyFileSync(srcPng, dstPng)
	fs.writeFileSync(dstJson, JSON.stringify(rawJson, null, 1), 'utf8')
	const sizeKb = Math.round(fs.statSync(dstPng).size / 1024)
	const pf = rawJson.meta?.pixelfx || {}
	const fw = rawJson.frames?.[0]?.frame?.w || 0
	const fh = rawJson.frames?.[0]?.frame?.h || 0
	return {
		scope: isWorld ? 'world' : 'battle',
		out: item.out,
		id: item.id,
		frames: rawJson.frames?.length || 0,
		fw,
		fh,
		fps: pf.fps || 30,
		loop: Boolean(pf.loop),
		pivot: pf.pivot || [Math.round(fw / 2), Math.round(fh / 2)],
		act: pf.act || null,
		sizeKb,
	}
}

const report = []
let totalKb = 0
for (const item of BATTLE_EXPORTS) {
	const r = exportOne(item, BATTLE_OUT, false)
	totalKb += r.sizeKb
	report.push(r)
	console.log(`✅ [battle] ${r.out.padEnd(18)} ${String(r.frames).padStart(3)}f ${r.fw}x${r.fh} fps=${r.fps} piv=${JSON.stringify(r.pivot)} (${r.sizeKb} KB)`)
}
for (const item of WORLD_EXPORTS) {
	const r = exportOne(item, WORLD_OUT, true)
	totalKb += r.sizeKb
	report.push(r)
	console.log(`✅ [world]  ${r.out.padEnd(24)} ${String(r.frames).padStart(3)}f ${r.fw}x${r.fh} fps=${r.fps} loop=${r.loop} piv=${JSON.stringify(r.pivot)} (${r.sizeKb} KB)`)
}
const reportPath = path.join(GAME_ROOT, 'scripts', 'pixelfx_upgrades_report.json')
fs.writeFileSync(reportPath, JSON.stringify({ totalCount: report.length, totalKb, items: report }, null, 2), 'utf8')
console.log(`\n🎉 EXPORTED ${report.length}/24 ATLASES — TOTAL PNG SIZE: ${(totalKb / 1024).toFixed(2)} MB`)
