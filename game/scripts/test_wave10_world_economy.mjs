import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const mem = new Map()
globalThis.localStorage = {
	get length() { return mem.size },
	key: (i) => Array.from(mem.keys())[i] ?? null,
	getItem: (k) => (mem.has(k) ? mem.get(k) : null),
	setItem: (k, v) => { mem.set(String(k), String(v)) },
	removeItem: (k) => { mem.delete(String(k)) },
	clear: () => { mem.clear() },
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

const { default: equipment, EQUIP_SETS } = await import('../src/equipment.js')
const { default: progress } = await import('../src/progress.js')
const { default: skillTree } = await import('../src/skillTree.js')
const { PET_DEFS } = await import('../src/pets.js')
const { default: quests } = await import('../src/quests.js')

test('Wave 10 (D3): fresh starter bag excludes Legendary/Epic giveaways', () => {
	const eqSrc = fs.readFileSync(path.join(SRC_DIR, 'equipment.js'), 'utf8')
	const defBagMatch = eqSrc.match(/const DEFAULT_BAG = \{([\s\S]*?)\}/)
	assert.ok(defBagMatch, 'DEFAULT_BAG block missing')
	for (const banned of ['kiem_hoang_long', 'ao_xich_lan', 'canh_kim_vu', 'giay_dap_van']) {
		assert.equal(defBagMatch[1].includes(banned), false, `DEFAULT_BAG must not give ${banned} at Lv1`)
	}
})

test('Wave 10 (D1): progressive hero unlocks and party enforcement', () => {
	assert.equal(equipment.isHeroUnlocked('hero_1'), true)
	assert.equal(equipment.isHeroUnlocked('hero_3'), true)
	assert.equal(equipment.isHeroUnlocked('hero_5'), false)
	assert.equal(equipment.togglePartyMember('hero_5').ok, false)

	assert.equal(equipment.unlockHero('hero_5'), true)
	assert.equal(equipment.unlockHero('hero_5'), false)
	assert.equal(equipment.isHeroUnlocked('hero_5'), true)
	assert.ok(equipment.getActivePartyIds().includes('hero_5'))
})

test('Wave 10: enhancement +1..+5 and 2pc/4pc set bonuses boost hero stats', () => {
	assert.ok(Object.keys(EQUIP_SETS).length >= 5)
	progress.reward(0, 1000)
	const before = equipment.getHeroEquipBonus('hero_1')
	const enhRes = equipment.enhanceItem('kiem_thiet', progress)
	assert.equal(enhRes.ok, true)
	assert.equal(enhRes.level, 1)
	const after = equipment.getHeroEquipBonus('hero_1')
	assert.ok(after.atk > before.atk || after.power > before.power)

	equipment.addItem('ngoc_boi_bich', 1)
	equipment.equip('hero_1', 'ngoc_boi_bich')
	const sets = equipment.getHeroSetBonuses('hero_1')
	assert.ok(sets.activeSets.some((s) => s.id === 'son_mon' && s.equippedCount >= 2))
	assert.ok(sets.stats.def >= 4)
})

test('Wave 10: pet passives expose real numeric bonuses', () => {
	const shiba = PET_DEFS.find((p) => p.id === 'pet_shiba')
	const fox = PET_DEFS.find((p) => p.id === 'pet_fox')
	const cat = PET_DEFS.find((p) => p.id === 'pet_cat')
	const crane = PET_DEFS.find((p) => p.id === 'pet_crane')
	assert.equal(shiba.xpBonusPct, 0.1)
	assert.equal(fox.lootDropBonus, 0.2)
	assert.equal(cat.startSpiritBonus, 1)
	assert.equal(crane.flyMult, 1.15)
})

test('Wave 10: skillTree.respecHero refunds spent points and preserves quest skill Lv1', () => {
	skillTree.addPoints(4)
	skillTree.unlockQuestSkill('tl_secret_done', 'hero_1', 'tl_bamboo_secret')
	assert.equal(skillTree.upgrade('hero_1', 'root'), true)
	assert.equal(skillTree.upgrade('hero_1', 'root'), true)
	const beforePts = skillTree.getPoints()
	progress.reward(0, 100)
	const res = skillTree.respecHero('hero_1', progress, 50)
	assert.equal(res.ok, true)
	assert.ok(res.refunded >= 2)
	assert.equal(skillTree.getPoints(), beforePts + res.refunded)
	assert.equal(skillTree.getNodeLevel('hero_1', 'tl_bamboo_secret'), 1)
	assert.equal(skillTree.getNodeLevel('hero_1', 'root'), 0)
})

test('Wave 10: quests auto-unlock, accept, and claim in journal', () => {
	const unlocked = quests.unlockZoneQuests('truc_lam')
	assert.ok(Array.isArray(unlocked))
	assert.equal(quests.acceptQuestById('main_1'), true)
	assert.equal(quests.getStatus('main_1'), 'active')
	assert.equal(quests.recordEvent('daily_done'), true)
	const claim = quests.claimQuestById('main_1')
	assert.equal(claim.ok, true)
	assert.equal(quests.getStatus('main_1'), 'claimed')
})

test('Wave 10: Scenic V3 exploration, World Map lock, and achievement wiring checks', () => {
	const scenicSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/ScenicMapBase.js'), 'utf8')
	assert.match(scenicSrc, /quests\.unlockZoneQuests/)
	assert.match(scenicSrc, /storyProgress\.markChestOpened/)
	assert.match(scenicSrc, /storyProgress\.markResourceCollected/)
	assert.match(scenicSrc, /storyProgress\.markRuneSolved/)
	assert.match(scenicSrc, /storyProgress\.markNpcMet/)

	const mapNavSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/MapNavigation.js'), 'utf8')
	assert.match(mapNavSrc, /getZoneMapBlocks\(curZoneKey\)/)
	assert.doesNotMatch(mapNavSrc, /TRUC_LAM_SEVEN_ZONES\.forEach/)
	const lockFn = mapNavSrc.match(/export function isZoneUnlocked\(zoneKey\) \{[\s\S]*?\n\}/)
	assert.ok(lockFn && /return false;/.test(lockFn[0]), 'isZoneUnlocked must return false when locked')

	const gameSrc = fs.readFileSync(path.join(SRC_DIR, 'game.js'), 'utf8')
	assert.match(gameSrc, /achievements\.syncAndReward/)
	assert.match(gameSrc, /equipment\.unlockHero\('hero_2'\)/)
	assert.match(gameSrc, /equipment\.unlockHero\('hero_4'\)/)
	assert.match(gameSrc, /equipment\.unlockHero\('hero_5'\)/)
	assert.match(gameSrc, /startSpiritBonus/)

	const uiSrc = fs.readFileSync(path.join(SRC_DIR, 'ui.js'), 'utf8')
	assert.match(uiSrc, /achievements\.syncAndReward/)

	const craftSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/craftingModal.js'), 'utf8')
	assert.match(craftSrc, /enhanceItem/)
})
