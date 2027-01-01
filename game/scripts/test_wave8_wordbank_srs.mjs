import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

import { getAllWords, getExampleSentence, validateFreeWriting } from '../src/wordBank.js'
import { ALL_ZONE_WORDS } from '../src/zoneVocab.js'
import { CEFR_ZONES } from '../src/academyData.js'
import { getZoneCefrLevel } from '../src/battleRules.js'

test('Wave 8: wordBank merges vocab + zoneVocab + custom with no duplicates and keeps examples', () => {
	const words = getAllWords([{ en: 'cultivation', vi: 'tu luyện', group: 'custom' }])
	assert.ok(words.length >= 450, `expected >=450 unique words, got ${words.length}`)
	const keys = words.map((w) => w.en.trim().toLowerCase())
	assert.equal(new Set(keys).size, keys.length, 'wordBank must deduplicate case-insensitively')
	assert.ok(words.some((w) => w.en === 'cultivation' && w.group === 'custom'))
	const withExample = words.filter((w) => Boolean(w.example))
	assert.ok(withExample.length >= 350, `expected >=350 words with example sentences, got ${withExample.length}`)
})

test('Wave 8: getExampleSentence resolves 100% of ALL_ZONE_WORDS and falls back to legacy map', () => {
	for (const w of ALL_ZONE_WORDS) {
		const s = getExampleSentence(w)
		assert.ok(s.length > 5, `zone word "${w.en}" missing example sentence`)
	}
	assert.equal(getExampleSentence({ en: 'apple' }, { apple: 'An apple a day.' }), 'An apple a day.')
})

test('Wave 8: validateFreeWriting accepts real sentences and rejects spam/gibberish', () => {
	const good = validateFreeWriting('I study English every morning to become stronger.', { minWords: 5 })
	assert.equal(good.ok, true)

	assert.equal(validateFreeWriting('a b c d e', { minWords: 5 }).ok, false)
	assert.equal(validateFreeWriting('go go go go go', { minWords: 5 }).ok, false)
	assert.equal(validateFreeWriting('hello world', { minWords: 5 }).ok, false)
	assert.equal(validateFreeWriting('The warrior trains hard at dawn.', { minWords: 5, keywords: ['bamboo'] }).ok, false)
	assert.equal(validateFreeWriting('The warrior trains in the bamboo forest.', { minWords: 5, keywords: ['bamboo'] }).ok, true)
})

test('Wave 8: CEFR_ZONES matches getZoneCefrLevel 100%', () => {
	for (const z of CEFR_ZONES) {
		assert.equal(z.cefr, getZoneCefrLevel(z.zone), `CEFR mismatch for ${z.zone}`)
	}
})

test('Wave 8: Leitner, wordBank, speech, and 4-skill shield wiring checks', () => {
	const libSrc = fs.readFileSync(path.join(SRC_DIR, 'library.js'), 'utf8')
	assert.match(libSrc, /getAllWords/)

	const modesSrc = fs.readFileSync(path.join(SRC_DIR, 'modes.js'), 'utf8')
	assert.ok((modesSrc.match(/leitner\.record\(/g) || []).length >= 4)

	const progSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/progressionScreens.js'), 'utf8')
	assert.match(progSrc, /getAllWords/)
	assert.match(progSrc, /leitner\.record\(/)

	const bagSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/bagAndBestiary.js'), 'utf8')
	assert.match(bagSrc, /getAllWords/)
	assert.match(bagSrc, /truc_lam/)

	const storageSrc = fs.readFileSync(path.join(SRC_DIR, 'storage.js'), 'utf8')
	assert.doesNotMatch(storageSrc, /getSrsWeight|pickSrsDeck/)

	const speechSrc = fs.readFileSync(path.join(SRC_DIR, 'speech.js'), 'utf8')
	assert.match(speechSrc, /onvoiceschanged/)
	assert.match(speechSrc, /u\.onend/)
	assert.match(speechSrc, /rate:\s*0\.7\b/)

	const audioSrc = fs.readFileSync(path.join(SRC_DIR, 'audio.js'), 'utf8')
	assert.match(audioSrc, /releaseSpeechDuck\(/)

	const gameSrc = fs.readFileSync(path.join(SRC_DIR, 'game.js'), 'utf8')
	assert.match(gameSrc, /getExampleSentence\(word, SENTENCES\)/)
	assert.match(gameSrc, /resolveDirectShieldBreak/)
	assert.match(gameSrc, /mode === 'write'/)
	assert.match(gameSrc, /mode === 'speak'/)

	const uiSrc = fs.readFileSync(path.join(SRC_DIR, 'ui.js'), 'utf8')
	assert.match(uiSrc, /showShieldWriteChallenge/)
	assert.match(uiSrc, /showShieldSpeakChallenge/)
	assert.match(uiSrc, /validateFreeWriting/)
	assert.match(uiSrc, /leitner\.record\(w/)
	assert.match(uiSrc, /'due'/)

	const mapNavSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/MapNavigation.js'), 'utf8')
	assert.match(mapNavSrc, /leitner\.getDueCount/)
})
