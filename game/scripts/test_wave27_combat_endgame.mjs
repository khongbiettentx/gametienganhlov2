import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
	SYNERGY_COMBOS,
	findAvailableSynergy,
	computeBoostMultiplier,
	buildQuickParryPrompt,
} from '../src/combatSynergy.js'
import {
	ROGUELIKE_RELICS,
	rollRelicChoices,
	aggregateRelicEffects,
} from '../src/roguelikeRelics.js'
import pets, { feedPet, getPetEvolutionInfo, setActivePet, getActivePetDef } from '../src/pets.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

test('Wave 27: 5 Synergy combos, alive/spirit gating, Boost multipliers, and Quick Parry prompt', () => {
	assert.equal(SYNERGY_COMBOS.length, 5)
	assert.equal(computeBoostMultiplier(0), 1.0)
	assert.equal(computeBoostMultiplier(1), 1.35)
	assert.equal(computeBoostMultiplier(2), 1.75)
	assert.equal(computeBoostMultiplier(3), 2.25)

	const party = [{ data: { id: 'hero_1' }, alive: true }, { data: { id: 'hero_4' }, alive: true }]
	assert.equal(findAvailableSynergy(party, 2), null, 'needs 4 spirit')
	const syn = findAvailableSynergy(party, 4)
	assert.equal(syn?.id, 'syn_fire_sword')

	const qp = buildQuickParryPrompt(() => 0.25)
	assert.ok(qp.word && qp.options.length === 2 && (qp.correct === 0 || qp.correct === 1))
	assert.equal(qp.durationMs, 2600)
})

test('Wave 27: 12 Roguelike relics roll without duplicates and stack cleanly', () => {
	assert.equal(ROGUELIKE_RELICS.length, 12)
	const picks = rollRelicChoices(['rel_swift_heal', 'rel_iron_body'], 3, () => 0.3)
	assert.equal(picks.length, 3)
	assert.equal(new Set(picks.map((p) => p.id)).size, 3)
	assert.equal(picks.some((p) => p.id === 'rel_swift_heal'), false)

	const fx = aggregateRelicEffects(['rel_crit_edge', 'rel_iron_body', 'rel_gold_charm', 'rel_scholar_eye'])
	assert.ok(fx.dmgMult >= 1.14)
	assert.equal(fx.critAdd, 18)
	assert.equal(fx.dmgTakenMult, 0.80)
	assert.equal(fx.coinMult, 1.40)
	assert.equal(fx.quizTimeBonus, 2)
})

test('Wave 27: Pet feeding levels up and evolves through 3 tiers scaling passive bonuses', () => {
	setActivePet('pet_shiba')
	const before = getActivePetDef()
	assert.equal(before.evo.tier, 1)

	let res = null
	for (let i = 0; i < 6; i++) res = feedPet('pet_shiba', 40)
	const info = getPetEvolutionInfo('pet_shiba')
	assert.ok(info.level >= 3, `expected pet level >= 3 after feeding, got ${info.level}`)
	assert.ok(info.evo.tier >= 2)
	assert.ok(res)

	for (let i = 0; i < 14; i++) feedPet('pet_shiba', 50)
	const after = getActivePetDef()
	assert.equal(after.evo.tier, 3)
	assert.equal(after.evo.label, 'Thần Thú')
	assert.ok(after.xpBonusPct > before.xpBonusPct, 'evolved pet XP bonus must scale higher')
})

test('Wave 28: static wiring checks for Boost, Synergy, Quick Parry, Relics, and Pet feeding', () => {
	const gameSrc = fs.readFileSync(path.join(SRC_DIR, 'game.js'), 'utf8')
	assert.match(gameSrc, /cycleBoost\(/, 'game.js must implement cycleBoost')
	assert.match(gameSrc, /triggerSynergyCombo\(/, 'game.js must implement triggerSynergyCombo')
	assert.match(gameSrc, /showRelicPicker/, 'game.js must call showRelicPicker in Endless')
	assert.match(gameSrc, /showQuickParryPrompt/, 'game.js must call showQuickParryPrompt on Boss attacks')

	const uiSrc = fs.readFileSync(path.join(SRC_DIR, 'ui.js'), 'utf8')
	assert.match(uiSrc, /showRelicPicker\(/, 'ui.js must implement showRelicPicker')
	assert.match(uiSrc, /showQuickParryPrompt\(/, 'ui.js must implement showQuickParryPrompt')
	assert.match(uiSrc, /setBoostLevel\(/, 'ui.js must implement setBoostLevel')

	const bagSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/bagAndBestiary.js'), 'utf8')
	assert.match(bagSrc, /feedPet\(/, 'bagAndBestiary.js must wire pet feeding')
	assert.ok(typeof pets.feedPet === 'function')
})
