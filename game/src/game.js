// Điều khiển luồng Combat liên tục nhịp độ cao: Combo 1->2->3, Đỡ đòn (Parry), Ngã/Bật dậy (Knockdown)
import audio from './audio'
import { speak } from './speech'
import { VOCAB, parseCustom, loadCustom, saveCustom } from './vocab'
import { HEROES, ENEMIES, TRIAL_BOSS, hexToInt } from './characters'
import { MONSTERS_BY_ZONE, resolveMonsterCombatFx } from './data/monsters'
import { ITEMS as CATALOG_ITEMS } from './data/items'
import { SPIRIT_CONFIG, SKILL_MULTS, TU_COSTS } from './balance'
import {
	initialTu,
	advanceTurnQueue,
	computeSpiritGain,
	computeComboMultiplier,
	computeDamage,
	getSkillCost,
	getActionTu,
	pickAutoAction,
	getZoneCefrLevel,
	resolveSkillMultiplier,
	applyShieldAbsorb,
	applyTeamShield,
	applyTeamHealAndCleanse,
	applyFreezeOrDelay,
	tickUnitStatuses,
	detonatePoison,
	computeSplashTargets,
	computeBossShieldBreakDamage,
	chooseEnemyAction,
	applyHeroOpeningPassives,
	getHeroAttackPassiveMods,
	applyHeroGuardPassive,
	getTeamShieldDamageMult,
	resolveBossPhaseTrigger,
} from './battleRules'
import storage from './storage'
import progress from './progress'
import quests from './quests'
import skillTree from './skillTree'
import equipment from './equipment'
import pets from './pets'
import achievements, { collectLiveSnapshot } from './achievements.js'
import trucLamSecret from './data/trucLamSecret'
import hoNguyetSecret from './data/hoNguyetSecret'
import { allWords } from './library'
import { getAllWords, getExampleSentence } from './wordBank.js'
import { best } from './modes'
import academy, { ACADEMY_BANK } from './academy'
import { findAvailableSynergy, computeBoostMultiplier, buildQuickParryPrompt } from './combatSynergy.js'
import { rollRelicChoices, aggregateRelicEffects } from './roguelikeRelics.js'
import towerState, { getTowerFloorConfig, TOWER_MILESTONE_FLOORS } from './towerState.js'
import progressionGates, { SECRET_KEYS } from './world/progressionGates.js'
import { BOSS_INTRO_DIALOGUES, BOSS_OUTRO_DIALOGUES } from './storyData'
import { storyProgress, playEndingCutscene } from './ui/cutscenes'
import leitner from './leitner'
import { getZoneVocab, pickSmartDistractors } from './zoneVocab'
import applyScenery from './scenery'
import { setupExtras, SENTENCES } from './extras'

const TIME_LIMIT = 10
const CRIT_TIME = 3 // trả lời dưới 3 giây => Crit
const ENEMY_OFFSET_X = 380 // Quái đứng bên trái
const HERO_OFFSET_X = 900 // Nhân vật đứng bên phải
const ARENA_ZONES = ['truc_lam', 'tuyet_son', 'ma_vuc', 'tang_kinh_cac', 'thien_gioi']

const ELEM_FROM_SKILL = (el) => {
	if (el === 'hoa') return 'Hỏa'
	if (el === 'thuy_bang') return 'Băng'
	if (el === 'loi') return 'Lôi'
	if (el === 'doc') return 'Độc'
	return 'Kiếm'
}

const shuffle = (a) => {
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1))
		;[a[i], a[j]] = [a[j], a[i]]
	}
	return a
}

export default class Game {
	constructor(scene, ui) {
		this.scene = scene
		this.ui = ui
		this.state = 'lobby' // lobby | menu | practice | question | resolving | transition | ended
		this.custom = loadCustom()
		this.level = 'easy'
		this.topic = 'Tất cả'
		this.heroData = HEROES[0]
		this.stageIndex = 0
		this.waveNum = 1
		this.stageCamX = 0
		this.lastEnemyDmg = 0
		this.bossSkillIdx = 0
		this.battleSpeed = 1
		this.actionLock = false
		this.pendingShieldBreak = false
		this.boostLevel = 0
		this.activeRelics = []
		this.lastResultLoot = []
		this.pendingLevelUp = null
		this.extras = setupExtras(this, ui)
	}

	get words() {
		if (this.level === 'revenge') {
			const now = storage.getWrongList()
			return now.length ? now : this.revengeWords
		}
		if (this.level === 'endless' || this.level === 'boss_trial' || this.level === 'solo_monster' || this.level === 'tower') {
			if (this.level === 'tower' && this.towerFloorCfg?.cefr) {
				const cefr = this.towerFloorCfg.cefr
				const cefrPool = cefr === 'A1' ? VOCAB.easy
					: cefr === 'A2' ? [...VOCAB.easy, ...VOCAB.medium]
					: cefr === 'B1' ? VOCAB.medium
					: cefr === 'B2' ? [...VOCAB.medium, ...VOCAB.hard]
					: VOCAB.hard
				if (cefrPool?.length >= 4) return cefrPool
			}
			const all = allWords()
			if (this.topic && this.topic !== 'Tất cả') {
				const filtered = all.filter((w) => (w.topic || 'Giao tiếp') === this.topic)
				if (filtered.length >= 4) return filtered
			}
			return all
		}
		const list = this.level === 'custom' ? this.custom : VOCAB[this.level]
		const base = list.length ? list : VOCAB.easy
		if (this.level !== 'custom' && this.topic && this.topic !== 'Tất cả') {
			const byLevelTopic = base.filter((w) => (w.topic || 'Giao tiếp') === this.topic)
			if (byLevelTopic.length >= 4) return byLevelTopic
			const byAnyTopic = allWords().filter((w) => (w.topic || 'Giao tiếp') === this.topic)
			if (byAnyTopic.length >= 4) return byAnyTopic
		}
		return base
	}

	get enemyData() {
		if (this.level === 'boss_trial') return TRIAL_BOSS
		if (this.level === 'solo_monster' && this.soloMonster) return this.soloMonster
		return ENEMIES[this.stageIndex]
	}

	startSoloMonster(monster, returnSceneKey = null, opts = {}) {
		this.returnSceneKey = returnSceneKey
		this.returnPos = opts.returnPos || null
		this.safePos = opts.safePos || null
		this.patrolId = opts.patrolId || null
		this.interiorData = opts.interiorData || null
		this.returnWildsKey = opts.wildsKey || null
		this.soloGroup = Array.isArray(opts.group) && opts.group.length ? opts.group.map((m) => this.toBattleMonster(m, m.zone || 'truc_lam')) : null
		this.soloMonster = this.toBattleMonster(monster, monster.zone || 'truc_lam')
		if (monster?.wildsSubBossId) this.soloMonster.wildsSubBossId = monster.wildsSubBossId
		if (monster?.rewardSecretKey) this.soloMonster.rewardSecretKey = monster.rewardSecretKey
		if (monster?.secretRealmId) this.soloMonster.secretRealmId = monster.secretRealmId
		const heroId = this.ui.heroId || this.heroData.id
		const topic = this.ui.topic || 'Tất cả'
		this.start('solo_monster', heroId, topic)
	}

	startTowerFloor(floorCfg, activeRun = null, returnSceneKey = null, opts = {}) {
		this.returnSceneKey = returnSceneKey
		this.returnPos = opts.returnPos || null
		this.safePos = opts.safePos || opts.returnPos || null
		this.interiorData = null
		this.returnWildsKey = opts.wildsKey || null
		this.towerFloorCfg = floorCfg || getTowerFloorConfig(activeRun?.floor || 1)
		this.towerInitialRelics = Array.isArray(activeRun?.ownedRelics) ? [...activeRun.ownedRelics] : []
		const heroId = this.ui.heroId || this.heroData.id
		this.start('tower', heroId, 'Tất cả')
	}

	selectHero(heroId) {
		const found = HEROES.find((h) => h.id === heroId)
		if (!found) return
		this.heroData = found
		this.scene.hero.setCharacter(found)
	}

	playCustom(text) {
		const { words, bad } = parseCustom(text)
		const merged = [...new Map([...loadCustom(), ...words].map((w) => [w.en.toLowerCase(), w])).values()]
		if (merged.length < 4) {
			return { ok: false, msg: `Cần ít nhất 4 từ hợp lệ (đang có ${merged.length}). Mỗi dòng dạng: English - Tiếng Việt` }
		}
		this.custom = merged
		saveCustom(merged)
		this.ui.setCustomCount(merged.length)
		this.ui.selectLevel('custom')
		if (bad.length) console.warn('[vocab] bỏ qua dòng sai định dạng:', bad)
		this.start('custom', this.heroData.id)
		return { ok: true }
	}

	updateStageBadge() {
		if (this.level === 'boss_trial') this.ui.setStageLabel('👹 Boss Mẫu · Thử Nghiệm')
		else if (this.level === 'solo_monster') this.ui.setStageLabel(`⚔ Solo: ${this.enemyData.name} [${this.enemyData.element || 'Kiếm'}]`)
		else if (this.level === 'tower' && this.towerFloorCfg) this.ui.setStageLabel(`🗼 ${this.towerFloorCfg.title} [${this.towerFloorCfg.cefr}]`)
		else if (this.level === 'endless') this.ui.setStageLabel(`♾ Vô Tận · Đợt ${this.waveNum}`)
		else if (this.level === 'revenge') this.ui.setStageLabel('🔥 Phục Thù')
		else this.ui.setStage(this.stageIndex + 1, ENEMIES.length)
		this.ui.setMatchup(this.heroData.name, this.enemies?.[0]?.data?.name || this.enemyData.name)
	}

	// ----- bắt đầu / chơi lại -----
	start(level, heroId = this.heroData.id, topic = this.topic || 'Tất cả') {
		this.cancelRun()
		this.state = 'starting'
		this.actionLock = false
		if (this.scene?.tweens) this.scene.tweens.timeScale = 1
		if (this.scene?.time) this.scene.time.timeScale = 1
		this.scene?.cameras?.main?.resetFX?.()
		if (level === 'revenge') {
			this.revengeWords = storage.getWrongList()
			if (!this.revengeWords.length) {
				this.backToLobby()
				this.ui.showLobbyNotice('Chưa có từ nào cần phục thù! Hãy đánh 1 trận hoặc sai 1 từ trước.')
				return
			}
		}
		this.level = level
		this.topic = !topic || topic === 'all' ? 'Tất cả' : topic
		const chosen = HEROES.find((h) => h.id === heroId) || HEROES[0]
		this.heroData = chosen
		this.stageIndex = 0
		this.waveNum = 1
		this.stageCamX = 0
		this.lastEnemyDmg = 0
		this.bossSkillIdx = 0
		this.rage = 0
		this.basicStreak = 0
		this.pendingBasic = false
		this.pendingShieldBreak = false
		this.pendingSkillAction = null
		this.poisoned = false
		this.wardActive = false
		this.stageQuestionCount = 0
		this.lastResultLoot = []
		this.pendingLevelUp = null
		this.scene.vfx.clearHitstop()
		applyScenery(this.scene, 0)

		const SCENE_TO_ARENA_ZONE = {
			LangKhoiDauScene: 'lang_khoi_dau',
			SonMonPreviewScene: 'son_mon',
			TrucLamScene: 'truc_lam',
			TangKinhCacScene: 'ho_nguyet',
			TuyetSonScene: 'tuyet_son',
			MaVucScene: 'ma_vuc',
			ThienGioiScene: 'thien_gioi',
		}
		const zone =
			this.level === 'solo_monster'
				? this.soloMonster?.zone || 'truc_lam'
				: this.level === 'tower'
				? this.towerFloorCfg?.zoneKey || 'truc_lam'
				: this.level === 'boss_trial'
				? 'ma_vuc'
				: ARENA_ZONES[(this.level === 'endless' ? this.waveNum - 1 : this.stageIndex) % ARENA_ZONES.length]
		const arenaZone = this.level === 'solo_monster' ? (SCENE_TO_ARENA_ZONE[this.returnSceneKey] || zone) : zone
		this.currentZone = zone
		this.scene.setArenaZone?.(arenaZone)
		audio.stopAmbient?.()
		this.autoMode = false
		this.applyBattleSpeed(this.battleSpeed || 1)
		this.ui.setAutoMode?.(false)
		this.ui.setSpeedMode?.(this.battleSpeed || 1)
		this.ui.setTurnOrder?.([])

		this.boostLevel = 0
		if (this.level === 'tower') {
			const liveRun = towerState.getActiveRun()
			this.activeRelics = liveRun?.ownedRelics?.length ? [...liveRun.ownedRelics] : [...(this.towerInitialRelics || [])]
		} else {
			this.activeRelics = []
		}
		if (this.level === 'tower' && this.towerFloorCfg) this.waveNum = this.towerFloorCfg.floor
		this.gear = progress.bonus()
		this.buildSquads(chosen)

		const towerStartSpirit = this.level === 'tower' ? (aggregateRelicEffects(this.activeRelics).startSpiritBonus || 0) : 0
		const startBonusSpirit = (skillTree.getHeroBonus(chosen.id).startSpirit || 0) + (pets.getActivePetDef?.()?.startSpiritBonus || 0) + towerStartSpirit
		this.teamSpirit = Math.min(SPIRIT_CONFIG.max, SPIRIT_CONFIG.start + startBonusSpirit)
		this.maxTeamSpirit = SPIRIT_CONFIG.max
		this.ui.setBoostLevel?.(0)
		this.ui.setSynergyState?.(findAvailableSynergy(this.party, this.teamSpirit))

		this.score = 0
		this.combo = 0
		this.maxCombo = 0
		this.correctCount = 0
		this.total = 0
		this.wrongWords = []
		this.deck = []

		this.updateStageBadge()
		this.ui.setExplain('')
		this.ui.setScore(0, 0)
		this.ui.setRage(0)
		this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
		this.ui.setHeroStatuses({ poisoned: false, ward: false, guard: false, shield: false })
		this.ui.setShieldButtonVisible?.(false)
		this.ui.refreshBattleItems(false)
		this.ui.setCombatCue('')
		this.ui.setQuizPromptVisible?.(false)
		this.ui.showBattle()
		const hasBoss = (this.enemies || []).some((e) => e.data?.isBoss)
		audio.playBgm((this.level === 'tower' ? Boolean(this.towerFloorCfg?.isBoss) : (this.stageIndex === 2 || hasBoss)) ? 'boss' : 'battle')
		const bossKey = this.level === 'boss_trial' ? 'boss_trial' : this.currentZone
		const introLines = hasBoss ? BOSS_INTRO_DIALOGUES[bossKey] : null
		if (introLines?.length && this.ui.showStoryDialogue) {
			this.ui.showStoryDialogue(introLines, () => this.beginTurnLoop())
		} else {
			this.beginTurnLoop()
		}
	}

	buildSquads(chosen) {
		const activeIds = equipment.getActivePartyIds?.() || HEROES.slice(0, 4).map((h) => h.id)
		const baseList = activeIds.map((id) => HEROES.find((h) => h.id === id)).filter(Boolean)
		const heroOrder = [chosen, ...baseList.filter((h) => h.id !== chosen.id)].slice(0, 4)
		const hFighters = this.scene.heroUnits || [this.scene.hero]
		const eFighters = this.scene.enemyUnits || [this.scene.enemy]

		this.party = heroOrder.map((hData, idx) => {
			const f = hFighters[idx]
			const skB = skillTree.getHeroBonus(hData.id)
			const eqB = equipment.getHeroEquipBonus(hData.id)
			const eqVis = equipment.getHeroVisual(hData.id)
			const lvHp = Number(this.gear.lvHp || 0)
			const lvAtk = Number(this.gear.lvAtk || 0)
			const baseHp = Number(hData.hp || 100) + (idx === 0 ? Number(this.gear.hp || 0) : lvHp) + skB.hp + eqB.hp
			const baseAtk = (Number(hData.attack || 20) + (idx === 0 ? Number(this.gear.atk || 0) : lvAtk) + skB.atk + eqB.atk) * (1 + skB.atkPct)
			const spd = Number(hData.speed || 100) + skB.spd + eqB.spd
			const u = {
				id: `${hData.id}_${idx}`,
				idx,
				side: 'hero',
				data: hData,
				fighter: f,
				hp: Math.round(baseHp),
				maxHp: Math.round(baseHp),
				atk: Math.round(baseAtk),
				def: skB.def + eqB.def,
				critBonus: Number(hData.critBonus || 12) + skB.crit + eqB.crit,
				spd,
				tu: initialTu(spd),
				guard: false,
				poisoned: false,
				poisonTurns: 0,
				burnTurns: 0,
				frozenTurns: 0,
				shieldHp: 0,
				evadeNext: false,
				ward: false,
				alive: true,
			}
			if (f) {
				try {
					f.setCharacter(hData)
				} catch (err) {
					console.error(`[Game] setCharacter lỗi cho hero ${hData?.id}:`, err)
				}
				try {
					f.setEquipVisual?.({ ...eqVis, layers: equipment.getHeroEquipVisualLayers(hData.id) })
				} catch (err) {
					console.error(`[Game] setEquipVisual lỗi cho hero ${hData?.id}:`, err)
				}
				f.setUnitHp?.(u.hp, u.maxHp)
				f.setVisible(true)
			}
			return u
		})
		for (let i = this.party.length; i < hFighters.length; i++) hFighters[i]?.setVisible(false)
		// Nội tại mở đầu trận (Nữ Hiệp: Khinh Công Tiên Phát -25 TU)
		applyHeroOpeningPassives(this.party)

		// Tạo 1-5 quái tùy chế độ (mọi quái qua toBattleMonster để dùng ảnh HD chuẩn!)
		let enemyList = []
		if (this.level === 'solo_monster' && this.soloGroup?.length) {
			enemyList = this.soloGroup
		} else if (this.level === 'solo_monster' && this.soloMonster) {
			enemyList = [this.soloMonster]
		} else if (this.level === 'boss_trial') {
			const adds = (MONSTERS_BY_ZONE.ma_vuc || []).filter((m) => !m.isBoss).slice(0, 2).map((m) => this.toBattleMonster(m, 'ma_vuc'))
			enemyList = [{ ...TRIAL_BOSS, isBoss: true, element: 'Hỏa', speed: 105 }, ...adds]
		} else if (this.level === 'tower') {
			const cfg = this.towerFloorCfg || getTowerFloorConfig(this.waveNum)
			const zoneKey = cfg.zoneKey || 'truc_lam'
			const zPool = MONSTERS_BY_ZONE[zoneKey] || MONSTERS_BY_ZONE.truc_lam || []
			const normals = zPool.filter((m) => !m.isBoss)
			const sc = cfg.enemyScale || 1
			if (cfg.isBoss) {
				const bossRaw = zPool.find((m) => m.isBoss) || ENEMIES[2]
				const bossObj = bossRaw.zone ? this.toBattleMonster(bossRaw, zoneKey) : { ...bossRaw, isBoss: true }
				enemyList = [
					{
						...bossObj,
						isBoss: true,
						hp: Math.round(bossObj.hp * 0.9 * sc),
						attack: Math.round((bossObj.attack ?? bossObj.atk ?? 18) * sc),
						hasHalfHpShield: true,
					},
					...normals.slice(0, 2).map((m) => {
						const bm = this.toBattleMonster(m, zoneKey)
						return { ...bm, hp: Math.round(bm.hp * 0.85 * sc), attack: Math.round((bm.attack ?? 12) * sc) }
					}),
				]
			} else {
				const count = Math.max(2, Math.min(4, cfg.enemyCount || 3))
				for (let i = 0; i < count; i++) {
					const bm = this.toBattleMonster(normals[(cfg.floor + i * 3) % normals.length], zoneKey)
					enemyList.push({ ...bm, hp: Math.round(bm.hp * sc), attack: Math.round((bm.attack ?? 12) * sc) })
				}
			}
		} else if (this.level === 'endless') {
			const zoneKey = ARENA_ZONES[(this.waveNum - 1) % ARENA_ZONES.length]
			const waveScale = 1 + Math.max(0, this.waveNum - 1) * 0.08
			const zPool = MONSTERS_BY_ZONE[zoneKey] || []
			const normals = zPool.filter((m) => !m.isBoss)
			if (this.waveNum % 5 === 0) {
				const bossRaw = zPool.find((m) => m.isBoss) || ENEMIES[2]
				const bossObj = bossRaw.zone ? this.toBattleMonster(bossRaw, zoneKey) : { ...bossRaw, isBoss: true }
				enemyList = [
					{ ...bossObj, isBoss: true, hp: Math.round(bossObj.hp * 0.85 * waveScale), attack: Math.round((bossObj.attack ?? bossObj.atk ?? 18) * waveScale) },
					...normals.slice(0, 2).map((m) => {
						const bm = this.toBattleMonster(m, zoneKey)
						return { ...bm, hp: Math.round(bm.hp * waveScale), attack: Math.round((bm.attack ?? 12) * waveScale) }
					}),
				]
			} else {
				const count = Math.min(5, 2 + Math.floor((this.waveNum - 1) / 2))
				for (let i = 0; i < count; i++) {
					const bm = this.toBattleMonster(normals[(i * 3) % normals.length], zoneKey)
					enemyList.push({ ...bm, hp: Math.round(bm.hp * waveScale), attack: Math.round((bm.attack ?? 12) * waveScale) })
				}
			}
		} else if (this.level === 'revenge') {
			const pool = (MONSTERS_BY_ZONE.truc_lam || []).slice(0, 2)
			enemyList = pool.map((m) => this.toBattleMonster(m, 'truc_lam'))
		} else {
			// Story 3 ải: Ải 1 (3 quái Trúc Lâm), Ải 2 (4 quái Tuyết Sơn), Ải 3 (Boss + 2 quái Ma Vực)
			const zoneKey = this.stageIndex === 0 ? 'truc_lam' : this.stageIndex === 1 ? 'tuyet_son' : 'ma_vuc'
			const pool = MONSTERS_BY_ZONE[zoneKey] || []
			if (this.stageIndex === 2) {
				const boss = pool.find((m) => m.isBoss) || ENEMIES[2]
				const adds = pool.filter((m) => !m.isBoss).slice(0, 2)
				enemyList = [boss, ...adds].map((m) => (m.zone ? this.toBattleMonster(m, zoneKey) : m))
			} else {
				const cnt = this.stageIndex === 0 ? 3 : 4
				enemyList = pool.filter((m) => !m.isBoss).slice(0, cnt).map((m) => this.toBattleMonster(m, zoneKey))
			}
		}

		this.enemies = enemyList.slice(0, 5).map((mData, idx) => {
			// M5b / Ch.16: Ghi nhận loài quái đã chạm trán vào Sổ Quái
			storyProgress.markMonsterSeen(mData.id)
			storyProgress.markMonsterSeen(mData.name)
			if (mData.catalogId) storyProgress.markMonsterSeen(mData.catalogId)
			const f = eFighters[idx]
			const spd = Number(mData.speed || 90)
			const u = {
				id: `${mData.id}_${idx}`,
				idx,
				side: 'enemy',
				data: mData,
				fighter: f,
				hp: Number(mData.hp || 100),
				maxHp: Number(mData.hp || 100),
				atk: Number(mData.attack ?? mData.atk ?? 12),
				def: mData.isBoss ? 6 : 2,
				spd,
				tu: initialTu(spd),
				guard: false,
				poisoned: false,
				poisonTurns: 0,
				burnTurns: 0,
				frozenTurns: 0,
				telegraphing: false,
				telegraphTargetIdx: -1,
				shieldActive: false,
				shieldTriggered: false,
				alive: true,
			}
			if (f) {
				try {
					f.setCharacter(mData)
				} catch (err) {
					console.error(`[Game] setCharacter lỗi cho ${mData?.id}:`, err)
					throw err
				}
				f.setUnitHp?.(u.hp, u.maxHp)
				f.setShielded?.(false)
				f.setVisible(true)
			}
			return u
		})
		for (let i = this.enemies.length; i < eFighters.length; i++) eFighters[i]?.setVisible(false)

		this.selectedEnemyIdx = 0
		this.selectTarget(0)
		this.syncTeamHudCounts()
	}

	syncTeamHudCounts() {
		const hAlive = (this.party || []).filter((u) => u.alive).length
		const hTot = (this.party || []).length
		const eAlive = (this.enemies || []).filter((u) => u.alive).length
		const eTot = (this.enemies || []).length
		this.ui.setTeamCounts?.(hAlive, hTot, eAlive, eTot)
	}

	// Trận đấu dùng texture riêng của từng quái/Boss (TUYỆT ĐỐI không fallback âm thầm về enemy_1)
	toBattleMonster(m, zoneKey) {
		const isBoss = Boolean(m.isBoss)
		const hdPath = m.hdSprite || m.sprite || ''
		const baseName = hdPath.split('/').pop().replace(/\.[^.]+$/, '')
		const preKey = `solo_mob_${baseName}`
		let texKey = preKey
		if (this.scene.textures.exists(preKey)) {
			texKey = preKey
		} else if (m.id && this.scene.textures.exists(m.id)) {
			texKey = m.id
		} else {
			console.error(`[BattleTexture] Thiếu texture cho quái "${m.name}" (id=${m.id}, expected=${preKey}, path=${hdPath})`)
			texKey = preKey
		}
		const elem = m.element || 'Kiếm'
		const fxProfile = m.fxProfile || (elem === 'Hỏa' ? 'fire' : elem === 'Băng' || zoneKey === 'tuyet_son' ? 'ice' : elem === 'Lôi' ? 'lightning' : elem === 'Độc' || zoneKey === 'truc_lam' ? 'poison' : 'shadow')
		const fxMap = {
			fire: { fx: isBoss ? 'meteor' : 'fireball', elemKey: 'hoa', color: '#fb923c', style: 'ranged' },
			ice: { fx: isBoss ? 'frost-nova' : 'ice-lance', elemKey: 'thuy_bang', color: '#7dd3fc', style: 'ranged' },
			lightning: { fx: isBoss ? 'thunderclap' : 'chain-lightning', elemKey: 'loi', color: '#fde047', style: 'ranged' },
			poison: { fx: isBoss ? 'poison-cloud' : 'claw-swipe', elemKey: 'doc', color: '#4ade80', style: 'ranged' },
			shadow: { fx: isBoss ? 'scythe-reap' : 'claw-swipe', elemKey: 'hoa', color: '#c084fc', style: 'melee' },
		}
		const baseFcfg = fxMap[fxProfile] || fxMap.shadow
		const combatFx = m.combatFx ? { ...m.combatFx } : resolveMonsterCombatFx({ ...m, zone: zoneKey, element: elem })
		const fcfg = combatFx.archetype === 'slam' || /khổng lồ|golem/i.test(m.name || '')
			? { ...baseFcfg, fx: 'earth-spike', style: 'melee' }
			: combatFx.archetype === 'boar' || combatFx.archetype === 'claw' || /hổ|sói|lợn/i.test(m.name || '')
				? { ...baseFcfg, fx: 'claw-swipe', style: 'melee' }
				: combatFx.archetype === 'fire' && isBoss
					? { ...baseFcfg, fx: 'flame-pillar', style: 'ranged' }
					: baseFcfg
		return {
			id: texKey,
			catalogId: m.id,
			v2Zone: null,
			v2Id: null,
			name: m.name,
			role: m.role || (isBoss ? 'Boss Cuồng Nộ' : 'Lính thường'),
			aiPattern: m.aiPattern || (isBoss ? 'boss' : 'melee'),
			fxProfile,
			combatFx,
			lootTable: m.lootTable || null,
			sprite: hdPath,
			hdSprite: hdPath,
			zone: zoneKey,
			zoneName: m.zoneName || '',
			element: elem,
			hp: m.hp,
			attack: m.attack,
			speed: m.speed || 90,
			isBoss,
			soloSprite: true,
			skillName: m.skillName || 'Yêu Khí Kích',
			vfxColor: combatFx.color || fcfg.color,
			skills: [
				{
					name: m.skillName || 'Yêu Khí Kích',
					fx: combatFx.attackVfx || fcfg.fx,
					element: fcfg.elemKey,
					color: combatFx.color || fcfg.color,
					style: m.aiPattern === 'ranged' ? 'ranged' : (combatFx.style || fcfg.style),
					tag: elem.toUpperCase(),
				},
			],
		}
	}

	selectTarget(idx) {
		const target = this.enemies?.[idx]
		if (!target || !target.alive) return
		this.selectedEnemyIdx = idx
		this.enemies.forEach((e, i) => e.fighter?.setSelected?.(i === idx && e.alive))
		const activeHero = this.activeUnit?.side === 'hero' ? this.activeUnit : this.party?.[0]
		if (activeHero) {
			this.ui.setFighterNames(activeHero.data.name, target.data.name)
			this.ui.setHP('enemy', target.hp, target.maxHp)
		}
		if (this.level === 'solo_monster') {
			this.ui.setStageLabel(`⚔ ${target.data.name} [${target.data.element || 'Kiếm'}]`)
		}
		this.ui.setShieldButtonVisible?.(Boolean(target.shieldActive))
	}

	rebuildTurnQueue() {
		const alive = advanceTurnQueue([...(this.party || []), ...(this.enemies || [])])
		this.turnQueue = alive
		return alive
	}

	beginTurnLoop() {
		this.stepNextTurn()
	}

	applyBattleSpeed(spd) {
		this.battleSpeed = spd === 2 ? 2 : 1
		if (this.scene?.tweens) this.scene.tweens.timeScale = this.state === 'question' ? 1 : this.battleSpeed
		if (this.scene?.time) this.scene.time.timeScale = this.state === 'question' ? 1 : this.battleSpeed
	}

	toggleSpeed() {
		this.applyBattleSpeed(this.battleSpeed === 2 ? 1 : 2)
		this.ui.setSpeedMode?.(this.battleSpeed)
	}

	async stepNextTurn() {
		if (this.state === 'ended') return
		try {
			await this._stepNextTurnInner()
		} catch (err) {
			console.error('[Combat] stepNextTurn lỗi:', err)
			this.actionLock = false
			if (this.state !== 'ended') this.state = 'question'
		}
	}

	async _stepNextTurnInner() {
		if (this.state === 'ended') return
		this.syncTeamHudCounts()
		const aliveEnemies = (this.enemies || []).filter((e) => e.alive)
		const aliveHeroes = (this.party || []).filter((h) => h.alive)
		if (!aliveEnemies.length) {
			if (this.level !== 'boss_trial' && this.level !== 'solo_monster' && (this.level === 'endless' || this.level === 'tower' || this.stageIndex < ENEMIES.length - 1)) {
				return this.nextStage()
			}
			return this.end(true)
		}
		if (!aliveHeroes.length) return this.end(false)

		const queue = this.rebuildTurnQueue()
		const unit = queue[0]
		this.activeUnit = unit
		;(this.party || []).forEach((u) => u.fighter?.setActiveTurn?.(u === unit))
		;(this.enemies || []).forEach((u) => u.fighter?.setActiveTurn?.(u === unit))
		this.ui.setTurnOrder?.(queue, unit)

		if (unit.side === 'hero') {
			unit.guard = false
			// Xử lý hiệu ứng theo lượt (Cháy / Độc / Đóng Băng)
			const stTick = tickUnitStatuses(unit)
			if (stTick.totalDot > 0) {
				if (stTick.poisonDmg > 0) audio.poison()
				this.scene.vfx.damage(unit.fighter.sprite.x, unit.fighter.feetY - 82, stTick.totalDot, false)
				if (stTick.burnDmg > 0) this.scene.vfx.motes(unit.fighter.sprite.x, unit.fighter.centerY, 8, { color: 0xf97316, spread: 48, life: 0.6 })
				unit.fighter?.setUnitHp?.(unit.hp, unit.maxHp)
				if (stTick.died) {
					unit.fighter?.defeat?.('dark_smoke')
					return this.stepNextTurn()
				}
			}
			if (stTick.skippedByFreeze) {
				this.scene.vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 140, '❄ ĐÓNG BĂNG — Mất lượt!', '#7dd3fc', 1, 'TRẠNG THÁI')
				unit.tu += 80
				await this.wait(360)
				return this.stepNextTurn()
			}
			this.state = 'question'
			this.applyBattleSpeed(this.battleSpeed)
			const tgt = this.enemies[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : aliveEnemies[0]
			this.selectTarget(tgt.idx)
			this.ui.setFighterNames(unit.data.name, tgt.data.name)
			this.ui.setHP('hero', unit.hp, unit.maxHp)
			this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
			this.syncActiveHeroStatuses(unit, tgt)
			this.ui.setActiveHeroPortrait?.(unit.data)
			this.ui.setHeroKit(unit.data)
			this.ui.setShieldButtonVisible?.(Boolean(tgt.shieldActive))
			this.ui.setCombatCue(`⚔ Lượt ${unit.data.name} (0 TU) · Linh Khí ${this.teamSpirit}/${this.maxTeamSpirit}`, 'combo')
			// Tự động thông minh: ưu tiên Tuyệt Kỹ, Phòng thủ trước telegraph, tránh phí chiêu vào Khiên Boss hoặc khiên trùng
			if (this.autoMode) {
				const pick = pickAutoAction(this.teamSpirit, { unit, party: this.party, enemies: this.enemies, target: tgt, rage: this.rage })
				if (pick === 'ultimate') {
					const run = this.run
					this.scene.time.delayedCall(260, () => {
						if (this.run === run && this.state === 'question' && this.activeUnit === unit && this.autoMode) {
							this.triggerUltimate()
						}
					})
				} else if (pick !== 'basic') {
					const run = this.run
					this.scene.time.delayedCall(260, () => {
						if (this.run === run && this.state === 'question' && this.activeUnit === unit && this.autoMode) {
							this.triggerSpiritAction(pick)
						}
					})
				} else {
					this.triggerSpiritAction('basic')
				}
			}
			return
		}

		// Lượt của Quái (theo AI Pattern riêng + hiệu ứng chiêu thức riêng theo 9 nhóm loài + cảnh báo Boss)
		this.state = 'resolving'
		this.applyBattleSpeed(this.battleSpeed)
		const run = this.run
		await this.wait(280)
		if (this.run !== run || this.state === 'ended') return
		unit.guard = false

		// Tick Cháy / Độc / Đóng Băng trên quái
		const eTick = tickUnitStatuses(unit)
		if (eTick.totalDot > 0) {
			if (eTick.poisonDmg > 0) audio.poison()
			this.scene.vfx.damage(unit.fighter.sprite.x, unit.fighter.feetY - 90, eTick.totalDot, false)
			if (eTick.burnDmg > 0) {
				this.scene.vfx.motes(unit.fighter.sprite.x, unit.fighter.centerY, 10, { color: 0xf97316, spread: 56, life: 0.65 })
				this.scene.vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 148, `🔥 Cháy -${eTick.burnDmg}`, '#fb923c', 1, 'DOT')
			}
			if (eTick.poisonDmg > 0) {
				this.scene.vfx.motes(unit.fighter.sprite.x, unit.fighter.centerY, 10, { color: 0x84cc16, spread: 56, life: 0.65 })
			}
			unit.fighter?.setUnitHp?.(unit.hp, unit.maxHp)
			this.ui.setHP('enemy', unit.hp, unit.maxHp)
			this.checkBossHalfHpShield(unit)
			if (eTick.died) {
				unit.fighter?.defeat?.(unit.data?.combatFx?.deathVfx || 'dark_smoke')
				await this.wait(280)
				if (this.run !== run || this.state === 'ended') return
				return this.stepNextTurn()
			}
		}
		if (eTick.skippedByFreeze) {
			this.scene.vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 150, '❄ ĐÓNG BĂNG — Mất lượt!', '#7dd3fc', -1, 'BĂNG')
			unit.tu += TU_COSTS.enemy
			await this.wait(380)
			if (this.run !== run || this.state === 'ended') return
			return this.stepNextTurn()
		}

		const pattern = unit.data.aiPattern || (unit.data.isBoss ? 'boss' : 'melee')
		// Wave 9: AI phân vai thật từ battleRules.chooseEnemyAction()
		const decision = chooseEnemyAction(unit, aliveEnemies, aliveHeroes)
		if (decision.action === 'heal' && decision.target) {
			const healTarget = decision.target
			const healAmt = Math.max(12, Math.round(healTarget.maxHp * 0.18))
			healTarget.hp = Math.min(healTarget.maxHp, healTarget.hp + healAmt)
			healTarget.fighter?.setUnitHp?.(healTarget.hp, healTarget.maxHp)
			this.scene.vfx.playAtlas('heal', healTarget.fighter.sprite.x, healTarget.fighter.feetY + 6, { scale: 2.0, originX: 0.5, originY: 0.92, tint: 0x4ade80, depth: 16 })
			this.scene.vfx.skillName(healTarget.fighter.sprite.x, healTarget.fighter.feetY - 140, `💚 +${healAmt} HP`, '#4ade80', 1, 'HỒI PHỤC')
			this.ui.setCombatCue(`💚 ${unit.data.name} thi triển Hồi Phục (+${healAmt} HP)!`, 'combo')
			unit.tu += TU_COSTS.enemy
			await this.wait(420)
			if (this.run !== run || this.state === 'ended') return
			return this.stepNextTurn()
		}

		if (decision.action === 'guard') {
			unit.guard = true
			this.scene.vfx.playAtlas('divine-shield', unit.fighter.sprite.x, unit.fighter.feetY + 4, { scale: 2.2, originX: 0.5, originY: 0.9, tint: 0x93c5fd, depth: 16 })
			this.ui.setCombatCue(`🛡 ${unit.data.name} dựng Khiên Hộ Vệ (-50% ST)!`, 'parry')
			unit.tu += TU_COSTS.enemy
			await this.wait(380)
			if (this.run !== run || this.state === 'ended') return
			return this.stepNextTurn()
		}

		// Boss Cuồng Nộ theo pha
		let enrageMult = 1.0
		if (unit.data.isBoss && (unit.enraged || unit.hp <= unit.maxHp * 0.5)) {
			enrageMult = unit.bossEnrageMult || 1.25
			if (!unit.enraged) {
				unit.enraged = true
				this.ui.setCombatCue(`💢 ${unit.data.name} bước vào trạng thái CUỒNG NỘ (+${Math.round((enrageMult - 1) * 100)}% ST)!`, 'boss')
				this.scene.vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 175, '💢 CUỒNG NỘ!', '#ef4444', 1, 'BOSS')
				await this.wait(280)
				if (this.run !== run || this.state === 'ended') return
			}
		}

		// Boss cảnh báo vùng đỏ trước khi tung đòn nặng (đơn mục tiêu hoặc AoE Pha 2/3)
		if (decision.action === 'telegraph') {
			const warnedHero = decision.target || aliveHeroes[0]
			unit.telegraphTargetIdx = warnedHero.idx
			if (unit.bossAoEHeavy) {
				aliveHeroes.forEach((h) => h.fighter?.setTelegraphDanger?.(true))
				this.ui.setCombatCue(`⚠️ ${unit.data.name} tụ lực CHIÊU DIỆN RỘNG! (Hãy dựng Khiên cả đội hoặc Phòng thủ!)`, 'boss')
			} else {
				warnedHero.fighter?.setTelegraphDanger?.(true)
				this.ui.setCombatCue(`⚠️ ${unit.data.name} đang khóa mục tiêu ${warnedHero.data.name}! (Hãy dựng Khiên hoặc Né!)`, 'boss')
			}
			audio.telegraph?.()
			this.scene.vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 172, unit.bossAoEHeavy ? '⚠ TỤ LỰC DIỆN RỘNG!' : '⚠ TỤ LỰC ĐÒN NẶNG!', '#ef4444', 1, 'CẢNH BÁO')
			unit.tu += 70
			await this.wait(480)
			if (this.run !== run || this.state === 'ended') return
			return this.stepNextTurn()
		}

		const isTelegraphHeavy = decision.action === 'heavy'
		let heroTarget = null
		if (isTelegraphHeavy) {
			aliveHeroes.forEach((h) => h.fighter?.setTelegraphDanger?.(false))
			const saved = this.party?.[unit.telegraphTargetIdx]
			heroTarget = saved?.alive ? saved : (decision.target || aliveHeroes[0])
			unit.telegraphTargetIdx = -1
		} else {
			heroTarget = decision.target?.alive ? decision.target : aliveHeroes[0]
		}
		if (!heroTarget) return this.stepNextTurn()

		const fxProf = unit.data.fxProfile || 'shadow'
		const combatFx = unit.data.combatFx || resolveMonsterCombatFx(unit.data)
		const isAoeHit = isTelegraphHeavy && Boolean(unit.bossAoEHeavy) && aliveHeroes.length > 1

		if (isAoeHit) {
			this.rage = Math.min(100, (this.rage || 0) + 12)
			this.ui.setRage(this.rage)
			unit.tu += TU_COSTS.enemy
			const aoeResults = aliveHeroes.map((h) => {
				if (h.evadeNext) {
					h.evadeNext = false
					return { h, evaded: true, warded: false, dmg: 0, absorbed: 0, calc: null, wasGuarded: false }
				}
				if (h.ward) {
					h.ward = false
					return { h, evaded: false, warded: true, dmg: 0, absorbed: 0, calc: null, wasGuarded: false }
				}
				const calc = computeDamage({
					atk: unit.atk * enrageMult,
					mult: 1.15,
					attackerElem: unit.data.element || 'Kiếm',
					defenderElem: h.data.element || 'Kiếm',
					guarded: Boolean(h.guard),
					def: h.def || 0,
					passiveDmgMult: getTeamShieldDamageMult(h, this.party),
				})
				const wasGuarded = Boolean(h.guard)
				h.guard = false
				const shRes = applyShieldAbsorb(h, calc.damage)
				h.hp = Math.max(0, h.hp - shRes.hpDamage)
				if (h.hp <= 0) h.alive = false
				return { h, evaded: false, warded: false, dmg: shRes.hpDamage, absorbed: shRes.absorbed, calc, wasGuarded }
			})
			const primaryRes = aoeResults.find((r) => !r.evaded && !r.warded) || aoeResults[0]
			this.ui.setCombatCue(`🌊 ${unit.data.name} tung CHIÊU DIỆN RỘNG (${unit.data.skillName || 'Bão Cổ Ngữ'})!`, 'boss')
			await unit.fighter.attack(primaryRes.h.fighter, {
				damage: primaryRes.dmg,
				skill: { ...(unit.data.skills?.[0] || {}), name: unit.data.skillName || 'Tuyệt Kỹ Boss', style: 'ultimate' },
				knockdown: false,
				guarded: primaryRes.wasGuarded,
				onHit: () => {
					aoeResults.forEach((r, idx) => {
						const hx = r.h.fighter.sprite.x
						const hy = r.h.fighter.feetY
						this.scene.vfx.playMonsterCombatFx(unit.fighter, r.h.fighter, combatFx)
						if (r.evaded) this.scene.vfx.skillName(hx, hy - 140, '💨 NÉ ĐÒN!', '#c084fc', -1, 'ẢNH BỘ')
						else if (r.warded) this.scene.vfx.skillName(hx, hy - 140, '🧿 BÙA ĐỠ!', '#fde047', -1, 'HỘ MỆNH')
						else {
							if (idx > 0 && r.dmg > 0) this.scene.vfx.damage(hx, hy - 96, r.dmg, false)
							if (r.absorbed > 0) this.scene.vfx.skillName(hx, hy - 134, `🛡 Hấp thụ ${r.absorbed}`, '#fde047', -1, 'KHIÊN')
							r.h.fighter?.setUnitHp?.(r.h.hp, r.h.maxHp)
							if (!r.h.alive) r.h.fighter?.defeat?.('dark_smoke')
						}
					})
				},
			})
			await this.wait(320)
			if (this.run !== run || this.state === 'ended') return
			return this.stepNextTurn()
		}

		// Né đòn kế (Ảnh Bộ của Ảnh Vệ)
		if (heroTarget.evadeNext) {
			heroTarget.evadeNext = false
			audio.evade?.()
			if (heroTarget.fighter?.sprite) this.scene.vfx.afterimage(heroTarget.fighter.sprite, 0xc084fc, 0.72, 260)
			this.scene.vfx.skillName(heroTarget.fighter.sprite.x, heroTarget.fighter.feetY - 140, '💨 NÉ ĐÒN!', '#c084fc', -1, 'ẢNH BỘ')
			this.ui.setCombatCue(`💨 ${heroTarget.data.name} dùng Ảnh Bộ né trọn đòn đánh!`, 'parry')
			unit.tu += TU_COSTS.enemy
			await this.wait(360)
			if (this.run !== run || this.state === 'ended') return
			return this.stepNextTurn()
		}

		if (heroTarget.ward) {
			heroTarget.ward = false
			audio.item()
			this.scene.vfx.playAtlas('divine-shield', heroTarget.fighter.sprite.x, heroTarget.fighter.feetY, { scale: 1.9, depth: 17 })
			this.ui.setCombatCue(`🧿 Bùa Hộ Mệnh đỡ trọn đòn cho ${heroTarget.data.name}!`, 'parry')
			unit.tu += TU_COSTS.enemy
			await this.wait(360)
			if (this.run !== run || this.state === 'ended') return
			return this.stepNextTurn()
		}

		// Quick English Parry khi Boss đánh đơn mục tiêu (bỏ qua nếu Tự động)
		let quickParryMult = 1.0
		if (!this.autoMode && unit.data?.isBoss && typeof this.ui.showQuickParryPrompt === 'function') {
			const qp = buildQuickParryPrompt()
			const parried = await this.ui.showQuickParryPrompt(qp)
			if (this.run !== run || this.state === 'ended') return
			if (parried) {
				quickParryMult = 0.30
				this.teamSpirit = Math.min(this.maxTeamSpirit, this.teamSpirit + 1)
				this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
				const counterDmg = Math.max(12, Math.round((heroTarget.atk || 25) * 0.8))
				unit.hp = Math.max(1, unit.hp - counterDmg)
				unit.fighter?.setUnitHp?.(unit.hp, unit.maxHp)
				this.scene.vfx.damage(unit.fighter.sprite.x, unit.fighter.feetY - 120, counterDmg, true, 'PHẢN ĐÒN!')
				this.ui.setCombatCue(`⚔ PHẢN ĐÒN CỔ NGỮ! Giảm 70% ST · Phản ${counterDmg} HP · +1 LK!`, 'parry')
			}
		}

		const relicFxDef = aggregateRelicEffects(this.activeRelics)
		const calc = computeDamage({
			atk: unit.atk * enrageMult,
			mult: (isTelegraphHeavy ? 1.45 : (pattern === 'ranged' ? 1.05 : 1.0)) * quickParryMult * (relicFxDef.dmgTakenMult || 1),
			attackerElem: unit.data.element || 'Kiếm',
			defenderElem: heroTarget.data.element || 'Kiếm',
			guarded: Boolean(heroTarget.guard),
			def: heroTarget.def || 0,
			passiveDmgMult: getTeamShieldDamageMult(heroTarget, this.party),
		})
		const wasGuarded = Boolean(heroTarget.guard)
		heroTarget.guard = false
		const shieldRes = applyShieldAbsorb(heroTarget, calc.damage)
		const dmg = shieldRes.hpDamage
		heroTarget.hp = Math.max(0, heroTarget.hp - dmg)
		if (heroTarget.hp <= 0) heroTarget.alive = false

		let statusTxt = ''
		if (heroTarget.alive && dmg > 0) {
			if (fxProf === 'poison' && Math.random() < 0.4) {
				heroTarget.poisoned = true
				heroTarget.poisonTurns = Math.max(heroTarget.poisonTurns || 0, 2)
				statusTxt = '☠ Trúng độc (2 lượt)!'
			} else if (fxProf === 'ice' && Math.random() < 0.45) {
				heroTarget.tu += 18
				statusTxt = '❄️ Làm chậm (+18 TU)!'
			} else if (fxProf === 'lightning' && Math.random() < 0.4) {
				heroTarget.tu += 12
				statusTxt = '⚡ Tê liệt (+12 TU)!'
			}
		}

		this.rage = Math.min(100, (this.rage || 0) + 10)
		this.ui.setRage(this.rage)
		unit.tu += TU_COSTS.enemy
		const tx = heroTarget.fighter.sprite.x
		const ty = heroTarget.fighter.feetY

		await unit.fighter.attack(heroTarget.fighter, {
			damage: dmg,
			skill: isTelegraphHeavy ? { ...(unit.data.skills?.[0] || {}), name: unit.data.skillName || 'Tuyệt Kỹ Boss', style: 'ultimate' } : unit.data.skills?.[0],
			knockdown: false,
			guarded: wasGuarded,
			onHit: () => {
				this.scene.vfx.playMonsterCombatFx(unit.fighter, heroTarget.fighter, combatFx)
				heroTarget.fighter?.setUnitHp?.(heroTarget.hp, heroTarget.maxHp)
				if (shieldRes.absorbed > 0) {
					this.scene.vfx.skillName(tx, ty - 134, `🛡 Hấp thụ ${shieldRes.absorbed}`, '#fde047', -1, 'KHIÊN')
				}
				if (statusTxt) {
					this.scene.vfx.skillName(tx, ty - 166, statusTxt, combatFx.color || '#7dd3fc', -1, combatFx.archetype.toUpperCase())
				}
				if (calc.countered) {
					this.scene.vfx.skillName(tx, ty - 140, '🔥 Khắc hệ ×1.3!', '#fb923c', -1, 'KHẮC HỆ')
				}
				if (!heroTarget.alive) heroTarget.fighter?.defeat?.('dark_smoke')
			},
		})
		await this.wait(300)
		if (this.run !== run || this.state === 'ended') return
		this.stepNextTurn()
	}

	syncActiveHeroStatuses(unit, target) {
		this.ui.setHeroStatuses({
			poisoned: Boolean(unit?.poisoned || (unit?.poisonTurns || 0) > 0),
			poisonTurns: unit?.poisonTurns || 0,
			burnTurns: unit?.burnTurns || 0,
			frozenTurns: unit?.frozenTurns || 0,
			shieldHp: unit?.shieldHp || 0,
			evade: Boolean(unit?.evadeNext),
			ward: Boolean(unit?.ward),
			guard: Boolean(unit?.guard),
			shield: Boolean(target?.shieldActive),
		})
	}

	cancelRun() {
		this.run = (this.run || 0) + 1
		this.heroSwing = null
		this.scene.tweens.killTweensOf(this.scene.cameras.main)
		;(this.scene.heroUnits || [this.scene.hero]).forEach((u) => {
			u?.setTelegraphDanger?.(false)
			u?.reset?.()
		})
		;(this.scene.enemyUnits || [this.scene.enemy]).forEach((u) => {
			u?.setTelegraphDanger?.(false)
			u?.reset?.()
		})
	}

	resetArena() {
		this.cancelRun()
		this.scene.vfx.clearHitstop()
		this.scene.camJuice?.reset()
		this.scene.battlePostFX?.reset()
		audio.setLowHpTension?.(false)
		;(this.party || []).forEach((u) => u.fighter?.setComboAura?.(0))
		applyScenery(this.scene, 0)
		this.stageIndex = 0
		this.waveNum = 1
		this.stageCamX = 0
		this.parryReady = false
		this.scene.cameras.main.scrollX = 0
		this.scene.hero.setHomeX(HERO_OFFSET_X)
		this.scene.hero.setCharacter(this.heroData)
		this.scene.enemy.setHomeX(ENEMY_OFFSET_X)
		this.scene.enemy.setCharacter(ENEMIES[0])
	}

	syncBattleMood() {
		const aliveHeroes = (this.party || []).filter((u) => u.alive)
		const totalHp = aliveHeroes.reduce((s, u) => s + Math.max(0, u.hp || 0), 0)
		const totalMax = aliveHeroes.reduce((s, u) => s + Math.max(1, u.maxHp || 1), 0)
		const ratio = totalMax > 0 ? totalHp / totalMax : 1
		const lowHp = ratio < 0.25 ? Math.min(1, (0.25 - ratio) / 0.25) : 0
		const rageGlow = (this.rage || 0) >= 100 ? 0.95 : (this.combo || 0) >= 5 ? 0.55 : 0
		const bossCharge = (this.enemies || []).some((e) => e.alive && e.data?.isBoss && (e.shieldActive || e.enraged || e.telegraphing)) ? 0.65 : 0
		this.scene.battlePostFX?.setMoodState?.({ lowHp, rageGlow, bossCharge })
		;(this.enemies || []).forEach((e) => {
			e.fighter?.setTelegraphing?.(Boolean(e.alive && e.data?.isBoss && (e.shieldActive || e.enraged || e.telegraphing)))
		})
		audio.setLowHpTension?.(lowHp > 0.05 && this.state !== 'menu' && this.state !== 'lobby' && this.state !== 'ended')
		;(this.party || []).forEach((u) => u.fighter?.setComboAura?.(u.alive ? (this.combo || 0) : 0))
	}

	backToMenu() {
		this.state = 'menu'
		this.resetArena()
		this.ui.showMenu()
	}

	backToLobby() {
		this.state = 'lobby'
		this.resetArena()
		this.extras?.closeAll?.()
		// Bỏ sảnh ảnh tĩnh cũ: về Sơn Môn đi thẳng vào bản đồ tương tác SonMonPreviewScene
		if (this.ui.h.onExploreSonMon) {
			this.ui.lobby?.classList.add('hidden')
			this.ui.menu?.classList.add('hidden')
			this.ui.practice?.classList.add('hidden')
			this.ui.daily?.classList.add('hidden')
			this.ui.hud?.classList.add('hidden')
			this.ui.quiz?.classList.add('hidden')
			this.ui.result?.classList.add('hidden')
			this.ui.mainMenu?.classList.add('hidden')
			this.ui.h.onExploreSonMon()
			return
		}
		this.ui.showLobby()
	}

	// ----- câu hỏi -----
	distractors(word, key) {
		const ok = (w) => w.en.toLowerCase() !== word.en.toLowerCase() && w[key] !== word[key]
		const own = this.words.filter(ok)
		return own.length >= 3 ? own : allWords().filter(ok)
	}

	async nextQuestion() {
		const run = this.run
		if (this.run !== run) return

		if (this.deck.length === 0) {
			if (this.level === 'tower' || this.level === 'revenge' || this.level === 'custom') {
				const primaryPool = this.words
				this.deck = leitner.buildDeck(primaryPool, primaryPool, 24)
				if (this.deck.length === 0) this.deck = shuffle([...primaryPool])
			} else {
				const zonePool = getZoneVocab(this.currentZone)
				const basePool = getAllWords(this.custom)
				this.deck = leitner.buildDeck(zonePool, basePool, 24)
				if (this.deck.length === 0) {
					this.deck = shuffle([...basePool])
				}
			}
			if (this.deck.length === 0) {
				console.error('[Combat] Ngân hàng từ vựng rỗng! Không thể sinh câu hỏi.')
				return
			}
		}
		const word = this.deck.pop()
		const en2vi = Math.random() < 0.7
		const key = en2vi ? 'vi' : 'en'
		const smartPool = word.pos ? pickSmartDistractors(word, [...getZoneVocab(this.currentZone), ...this.words], 3) : this.distractors(word, key)
		const pool = smartPool.length >= 3 ? smartPool : this.distractors(word, key)
		const opts = shuffle([word, ...pool.slice(0, 3)])
		this.q = {
			word,
			en2vi,
			options: opts.map((w) => w[key]),
			correct: opts.indexOf(word),
		}
		const listen = 'speechSynthesis' in window && Math.random() < 0.25
		let text = en2vi ? `“${word.en}” nghĩa là gì?` : `Từ tiếng Anh của “${word.vi}” là gì?`
		let hint = en2vi ? word.pos : ''
		if (listen) {
			const sentence = getExampleSentence(word, SENTENCES)
			const field = sentence ? 'en' : 'vi'
			const others = this.distractors(word, field)
			const choices = shuffle([word, ...shuffle(others).slice(0, 3)])
			this.q = { word, options: choices.map((w) => w[field]), correct: choices.indexOf(word), audioText: sentence || word.en }
			text = sentence ? `🎧 ${sentence.replace(new RegExp(word.en, 'i'), '_____')}` : '🎧 Từ bạn vừa nghe nghĩa là gì?'
			hint = ''
		}
		this.q.listen = listen
		this.ui.setQuestion(text, hint, this.q.options, this.q.audioText || word.en)
		this.extras.showReplay(listen)

		// Kiểm tra pha Tụ ma khí của Giáo Chủ Ma Giáo (Ải 3): đếm ngược 4s
		this.stageQuestionCount++

		// Hiện gợi ý nhịp chiến đấu (bỏ đỡ đòn < 2s)
		if (this.combo > 0) {
			const nextStep = (this.combo % 3) + 1
			const cm = computeComboMultiplier(this.combo)
			this.ui.setCombatCue(cm > 1 ? `⚔ LIÊN KÍCH ${nextStep}/3 · Sát thương ×${cm.toFixed(1)}` : `⚔ LIÊN KÍCH ${nextStep}/3 · Đúng +1 Linh Khí`, 'combo')
		} else {
			this.ui.setCombatCue('⚔ Đánh thường — Đúng +1 Linh Khí (3 câu liên tiếp +2)', 'combo')
		}

		const acadBuffs = academy.getActiveBuffs()
		const relicFxT = aggregateRelicEffects(this.activeRelics)
		const base = this.level === 'endless' ? Math.max(4, TIME_LIMIT - Math.floor(this.correctCount / 5)) : TIME_LIMIT
		this.limit = (listen ? base + 5 : base) + (acadBuffs.quizTimeBonus || 0) + (relicFxT.quizTimeBonus || 0)
		this.t = this.limit
		this.ui.setTimer(this.t, this.limit)
		this.ui.setQuizPromptVisible?.(true)
		this.state = 'question'
		if (listen) speak(this.q.audioText, true)
	}

	update(delta) {
		if (this.state !== 'question') return
		if (!this.pendingBasic && !this.pendingShieldBreak) return
		// Đếm ngược thời gian câu hỏi luôn chạy thực 1× để không ép người chơi khi bật x2
		this.t -= delta / 1000
		this.ui.setTimer(this.t, this.limit)
		if (this.t <= 0) this.answer(-1)
	}

	wait(ms) {
		return new Promise((r) => this.scene.time.delayedCall(ms, r))
	}

	tw(targets, props, duration, ease = 'Sine.inOut') {
		return new Promise((r) => this.scene.tweens.add({ targets, ...props, duration, ease, onComplete: r }))
	}

	// ----- xử lý trả lời (Combat liên tục nhịp độ cao — không khóa lâu giữa các câu) -----
	async answer(idx) {
		if (this.state !== 'question' || !this.q || idx >= this.q.options.length) return
		this.state = 'resolving'
		this.actionLock = true
		try {
			await this._answerInner(idx)
		} catch (err) {
			console.error('[Combat] answer lỗi:', err)
			this.pendingBasic = false
			this.pendingShieldBreak = false
			this.ui.setQuizPromptVisible?.(false)
			if (this.state !== 'ended') {
				this.state = 'question'
				this.stepNextTurn()
			}
		} finally {
			this.actionLock = false
		}
	}

	async _answerInner(idx) {
		const run = this.run
		const q = this.q
		const elapsed = this.limit - Math.max(0, this.t)
		const ok = idx === q.correct
		const { hero, enemy, vfx } = this.scene
		this.total++

		this.ui.markAnswers(q.correct, idx)
		this.ui.showToast(q.word)
		speak(q.word.en)
		storage.recordAnswer(q.word, ok, { removeOnStreak: this.level === 'revenge' })
		leitner.record(q.word, ok)

		if (this.pendingShieldBreak) {
			this.pendingShieldBreak = false
			const target = this.enemies?.[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : (this.enemies || []).find((e) => e.shieldActive)
			const cefr = getZoneCefrLevel(this.currentZone, target?.data?.zoneName)
			this.ui.setQuizPromptVisible?.(false)
			this.extras?.showReplay?.(false)
			if (ok && target) {
				this.correctCount++
				target.shieldActive = false
				target.fighter?.setShielded?.(false)
				this.teamSpirit = Math.min(this.maxTeamSpirit, this.teamSpirit + 2)
				this.rage = Math.min(100, (this.rage || 0) + 25)
				this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
				this.ui.setRage(this.rage)
				this.ui.setShieldButtonVisible?.(false)
				this.syncActiveHeroStatuses(this.activeUnit, target)
				const { damage: baseBreakDmg, tuStagger } = computeBossShieldBreakDamage(target)
				const breakDmg = Math.round(baseBreakDmg * (academy.getActiveBuffs().shieldBreakMult || 1))
				target.hp = Math.max(1, target.hp - breakDmg)
				target.tu = (target.tu || 0) + tuStagger
				target.fighter?.setUnitHp?.(target.hp, target.maxHp)
				this.ui.setHP('enemy', target.hp, target.maxHp)
				vfx.shieldShatter(target.fighter.sprite.x, target.fighter.feetY, target.fighter.centerY)
				vfx.damage(target.fighter.sprite.x, target.fighter.feetY - 120, breakDmg, true, 'PHÁ CHIÊU!')
				let cleanseNote = ''
				if (target.cleanseOnShieldBreak) {
					target.cleanseOnShieldBreak = false
					applyTeamHealAndCleanse(this.party, 0.1, true)
					cleanseNote = ' · Thanh tẩy Nghiệp Hỏa!'
				}
				this.syncBattleMood()
				this.ui.setExplain('')
				this.ui.setCombatCue(`💥 PHÁ KHIÊN CEFR ${cefr}! -${breakDmg} HP · Boss khựng (+${tuStagger} TU)${cleanseNote}!`, 'parry')
				await this.wait(560)
			} else {
				audio.wrong()
				const exp = q.explainText || `“${q.word?.en || ''}” = “${q.word?.vi || ''}”`
				this.ui.setExplain(`❌ Chưa phá được khiên (CEFR ${cefr})! ${exp}`)
				this.ui.setCombatCue(`🛡 Khiên Cổ Ngữ (CEFR ${cefr}) vẫn còn! Thử lại ở lượt sau.`, 'boss')
				await this.wait(420)
			}
			if (this.run !== run) return
			if (this.activeUnit?.side === 'hero') this.activeUnit.tu += TU_COSTS.guard
			return this.stepNextTurn()
		}

		if (this.pendingBasic) {
			this.pendingBasic = false
			const unit = this.activeUnit?.side === 'hero' ? this.activeUnit : this.party?.[0]
			const target = this.enemies?.[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : (this.enemies || []).find((e) => e.alive)
			const gainRes = computeSpiritGain(this.basicStreak, ok)
			this.basicStreak = gainRes.streak
			if (ok) {
				this.correctCount++
				this.combo++
				this.maxCombo = Math.max(this.maxCombo, this.combo)
				audio.correct(this.combo)
				this.score += 100 + this.combo * 15
				this.teamSpirit = Math.min(this.maxTeamSpirit, this.teamSpirit + gainRes.gain)
				this.rage = Math.min(100, (this.rage || 0) + 18)
				this.ui.setRage(this.rage)
				this.ui.setScore(this.score, this.combo)
				this.syncBattleMood()
				if (unit?.poisoned) {
					unit.poisoned = false
					unit.poisonTurns = 0
					this.ui.setHeroStatuses({ poisoned: false, ward: Boolean(unit.ward), guard: false, shield: Boolean(target?.shieldActive) })
				}
				const lvRes = progress.reward(q.listen ? 15 : 10, q.listen ? 8 : 5)
				if (lvRes?.leveledUp) this.handleLevelUp(lvRes)
				this.ui.setExplain('')
				this.ui.setCombatCue(gainRes.bonus ? `✨ ĐÚNG 3 CÂU LIÊN TIẾP! +${gainRes.gain} Linh Khí!` : `✅ Đúng! +${gainRes.gain} Linh Khí`, 'combo')
			} else {
				audio.wrong()
				this.combo = 0
				this.ui.setScore(this.score, 0)
				this.syncBattleMood()
				if (q.word && !this.wrongWords.some((w) => w.en === q.word.en)) this.wrongWords.push(q.word)
				this.ui.setExplain(`❌ “${q.word.en}” = “${q.word.vi}” (Đánh nhẹ 0.4×, +0 Linh Khí)`)
			}
			this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
			await this.wait(280)
			if (this.run !== run) return
			this.ui.setQuizPromptVisible?.(false)
			this.extras?.showReplay?.(false)
			if (unit && target) {
				unit.tu += TU_COSTS.basic
				const mult = ok ? SKILL_MULTS.basic_correct : SKILL_MULTS.basic_wrong
				const comboMult = computeComboMultiplier(this.combo)
				const isFastCrit = ok && (elapsed < CRIT_TIME + (this.gear?.crit || 0) || gainRes.bonus)
				const pMod = getHeroAttackPassiveMods(unit, target, { isFastCrit })
				if (pMod.extraRage > 0) {
					this.rage = Math.min(100, (this.rage || 0) + pMod.extraRage)
					this.ui.setRage(this.rage)
				}
				const calc = computeDamage({
					atk: unit.atk,
					mult,
					attackerElem: unit.data.element || 'Kiếm',
					defenderElem: target.data.element || 'Kiếm',
					crit: isFastCrit,
					critBonus: unit.critBonus || 10,
					bossShielded: Boolean(target.shieldActive),
					def: target.def || 0,
					comboMult,
					passiveDmgMult: pMod.dmgMult,
					defIgnorePct: pMod.defIgnorePct,
				})
				const dmg = calc.damage
				target.hp = Math.max(0, target.hp - dmg)
				if (target.hp <= 0) target.alive = false
				const hpAfter = target.hp
				const fatal = !target.alive
				if (fatal && unit.data.id === 'hero_1') {
					this.teamSpirit = Math.min(this.maxTeamSpirit, this.teamSpirit + 1)
					this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
				}
				// Nội tại Pháp Sư Cổ Ngữ: mỗi 3 combo đúng gây Thiêu Đốt 1 địch ngẫu nhiên
				if (ok && this.combo > 0 && this.combo % 3 === 0 && (this.party || []).some((a) => a?.alive && a.data?.id === 'hero_4')) {
					const aliveE = (this.enemies || []).filter((e) => e.alive)
					const burnTgt = aliveE[Math.floor(Math.random() * aliveE.length)]
					if (burnTgt) {
						burnTgt.burnTurns = Math.max(burnTgt.burnTurns || 0, 2)
						vfx.skillName(burnTgt.fighter.sprite.x, burnTgt.fighter.feetY - 190, '🔥 Cổ Ngữ Dẫn Hỏa!', '#fb923c', 1, 'NỘI TẠI')
					}
				}
				await unit.fighter.attack(target.fighter, {
					damage: dmg,
					crit: isFastCrit,
					skill: unit.data.skills?.[0],
					onHit: () => {
						this.ui.setHP('enemy', hpAfter, target.maxHp)
						target.fighter?.setUnitHp?.(hpAfter, target.maxHp)
						if (ok && comboMult > 1) {
							vfx.skillName(target.fighter.sprite.x, target.fighter.feetY - 172, `🔥 Chuỗi ${this.combo} ×${comboMult.toFixed(1)}`, '#fde047', 1, 'COMBO')
						}
						if (calc.countered) {
							vfx.skillName(target.fighter.sprite.x, target.fighter.feetY - 148, '🔥 Khắc hệ ×1.3!', '#fb923c', 1, 'KHẮC HỆ')
						} else if (calc.resisted) {
							vfx.skillName(target.fighter.sprite.x, target.fighter.feetY - 148, '🛡 Kháng hệ ×0.85', '#94a3b8', 1, 'KHÁNG')
						}
						if (fatal && unit.data.id === 'hero_1') {
							vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 152, '⚔ Trảm Yêu +1 LK!', '#7dd3fc', 1, 'NỘI TẠI')
						}
						this.checkBossHalfHpShield(target)
						if (fatal) {
							vfx.slowmo(target.data?.isBoss ? 950 : 750, { isBossFinisher: Boolean(target.data?.isBoss) })
							target.fighter?.defeat?.()
						}
						this.syncBattleMood()
					},
				})
			}
			if (this.run !== run) return
			await this.wait(200)
			if (this.run !== run) return
			return this.stepNextTurn()
		}

		// Bỏ luồng cũ sau pendingBasic — mọi hành động đi qua TU & Linh Khí
		this.ui.setQuizPromptVisible?.(false)
		return this.stepNextTurn()
	}

	checkBossHalfHpShield(target) {
		if (!target || !target.alive) return
		const isBoss = Boolean(target.data?.isBoss || this.level === 'boss_trial')
		if (!isBoss) return
		const phaseRes = resolveBossPhaseTrigger(target, this.currentZone)
		if (!phaseRes.triggered) return
		const cefr = getZoneCefrLevel(this.currentZone, target?.data?.zoneName)
		target.bossEnrageMult = phaseRes.enrageMult || 1.25
		target.enraged = true
		if (phaseRes.partyTuDelay) {
			(this.party || []).forEach((h) => {
				if (h?.alive) h.tu = (h.tu || 0) + phaseRes.partyTuDelay
			})
		}
		if (phaseRes.inflictBurnPoison) {
			(this.party || []).forEach((h) => {
				if (!h?.alive) return
				h.burnTurns = Math.max(h.burnTurns || 0, phaseRes.inflictBurnPoison)
				h.poisoned = true
				h.poisonTurns = Math.max(h.poisonTurns || 0, phaseRes.inflictBurnPoison)
			})
		}
		if (phaseRes.raiseShield) {
			target.shieldTriggered = true
			target.shieldActive = true
			target.fighter?.setShielded?.(true)
			this.ui.setShieldButtonVisible?.(true)
			this.scene.vfx.playAtlas('divine-shield', target.fighter.sprite.x, target.fighter.centerY, { scale: 2.2, tint: 0xffd34a, depth: 18 })
		}
		this.syncActiveHeroStatuses(this.activeUnit, target)
		this.ui.setCombatCue(`${phaseRes.banner} (CEFR ${cefr}) — Bấm Phá Khiên!`, 'boss')
		this.scene.vfx.skillName(target.fighter.sprite.x, target.fighter.feetY - 180, `PHA ${phaseRes.phase}!`, '#fde047', 1, 'BOSS')
	}

	switchShieldMode(mode) {
		if (this.state !== 'question' || !this.pendingShieldBreak) return
		this.pendingShieldBreak = false
		this.startShieldBreak(mode)
	}

	async resolveDirectShieldBreak(ok, { skill = 'write', dmgMult = 1, extraSpirit = 0, word = null, explainText = '' } = {}) {
		if (this.state !== 'question' || !this.pendingShieldBreak) return
		this.state = 'resolving'
		this.actionLock = true
		this.pendingShieldBreak = false
		const run = this.run
		try {
			academy.recordAttempt(skill, ok)
			if (word) {
				storage.recordAnswer(word, ok, { removeOnStreak: this.level === 'revenge' })
				leitner.record(word, ok)
			}
			const target = this.enemies?.[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : (this.enemies || []).find((e) => e.shieldActive)
			const cefr = getZoneCefrLevel(this.currentZone, target?.data?.zoneName)
			this.ui.clearShieldExtras?.()
			this.ui.setQuizPromptVisible?.(false)
			this.extras?.showReplay?.(false)
			const { vfx } = this.scene
			if (ok && target) {
				this.correctCount++
				target.shieldActive = false
				target.fighter?.setShielded?.(false)
				this.teamSpirit = Math.min(this.maxTeamSpirit, this.teamSpirit + 2 + extraSpirit)
				this.rage = Math.min(100, (this.rage || 0) + 25)
				this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
				this.ui.setRage(this.rage)
				this.ui.setShieldButtonVisible?.(false)
				this.syncActiveHeroStatuses(this.activeUnit, target)
				const { damage: baseBreakDmg, tuStagger } = computeBossShieldBreakDamage(target)
				const breakDmg = Math.round(baseBreakDmg * dmgMult * (academy.getActiveBuffs().shieldBreakMult || 1) * (aggregateRelicEffects(this.activeRelics).shieldBreakMult || 1))
				target.hp = Math.max(1, target.hp - breakDmg)
				target.tu = (target.tu || 0) + tuStagger
				target.fighter?.setUnitHp?.(target.hp, target.maxHp)
				this.ui.setHP('enemy', target.hp, target.maxHp)
				vfx.shieldShatter(target.fighter.sprite.x, target.fighter.feetY, target.fighter.centerY)
				vfx.damage(target.fighter.sprite.x, target.fighter.feetY - 120, breakDmg, true, skill === 'speak' ? 'NIỆM CHÚ!' : 'PHÁ CHIÊU!')
				let cleanseNote = ''
				if (target.cleanseOnShieldBreak) {
					target.cleanseOnShieldBreak = false
					applyTeamHealAndCleanse(this.party, 0.1, true)
					cleanseNote = ' · Thanh tẩy Nghiệp Hỏa!'
				}
				this.syncBattleMood()
				this.ui.setExplain('')
				const bonusTag = skill === 'speak' ? 'NÓI +40% ST · +2 LK' : 'VIẾT +25% ST'
				this.ui.setCombatCue(`💥 PHÁ KHIÊN [${bonusTag} · CEFR ${cefr}]! -${breakDmg} HP · Boss khựng (+${tuStagger} TU)${cleanseNote}!`, 'parry')
				await this.wait(560)
			} else {
				audio.wrong()
				this.ui.setExplain(`❌ Chưa phá được khiên (CEFR ${cefr})! ${explainText || ''}`)
				this.ui.setCombatCue(`🛡 Khiên Cổ Ngữ (CEFR ${cefr}) vẫn còn! Thử lại ở lượt sau.`, 'boss')
				await this.wait(420)
			}
			if (this.run !== run) return
			if (this.activeUnit?.side === 'hero') this.activeUnit.tu += TU_COSTS.guard
			return this.stepNextTurn()
		} catch (err) {
			console.error('[Combat] resolveDirectShieldBreak lỗi:', err)
			this.ui.clearShieldExtras?.()
			this.ui.setQuizPromptVisible?.(false)
			if (this.state !== 'ended') this.stepNextTurn()
		} finally {
			this.actionLock = false
		}
	}

	startShieldBreak(mode = 'standard') {
		if (this.state !== 'question' || this.pendingBasic || this.pendingShieldBreak || this.actionLock) return
		const target = this.enemies?.[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : (this.enemies || []).find((e) => e.shieldActive)
		if (!target?.shieldActive) return
		const cefr = this.level === 'tower' && this.towerFloorCfg?.cefr
			? this.towerFloorCfg.cefr
			: getZoneCefrLevel(this.currentZone, target?.data?.zoneName)
		const acadTier = cefr === 'A1' || cefr === 'A2' ? 'basic' : cefr === 'B1' ? 'inter' : 'adv'
		this.pendingShieldBreak = true
		this.ui.showShieldModes?.({ activeMode: mode, onSwitch: (m) => this.switchShieldMode(m) })

		if (mode === 'write') {
			const pool = (ACADEMY_BANK.write?.[acadTier] || ACADEMY_BANK.write?.basic || []).filter((x) => x.mode === 'fill' || x.mode === 'order')
			const fallbackPool = ACADEMY_BANK.write?.[acadTier] || ACADEMY_BANK.write?.basic || []
			const pickPool = pool.length ? pool : fallbackPool
			const item = pickPool[Math.floor(Math.random() * pickPool.length)]
			if (item) {
				this.q = { word: { en: item.answer || 'Writing', vi: item.hint || '' }, options: [], correct: -1, listen: false, explainText: item.explain }
				this.extras.showReplay(false)
				this.limit = 26
				this.t = this.limit
				this.ui.setTimer(this.t, this.limit)
				this.ui.setQuizPromptVisible?.(true)
				this.ui.showShieldWriteChallenge?.({
					cefr,
					item,
					onResolve: (ok) => this.resolveDirectShieldBreak(ok, { skill: 'write', dmgMult: 1.25, extraSpirit: 0, explainText: item.explain }),
				})
				return
			}
		}

		if (mode === 'speak') {
			const pool = ACADEMY_BANK.speak?.[acadTier] || ACADEMY_BANK.speak?.basic || []
			const item = pool[Math.floor(Math.random() * pool.length)]
			if (item) {
				this.q = {
					word: { en: item.phrase, vi: item.vi || '' },
					options: [...item.choices],
					correct: item.correct,
					audioText: item.phrase,
					listen: true,
					explainText: item.explain,
				}
				this.extras.showReplay(true)
				this.limit = 24
				this.t = this.limit
				this.ui.setTimer(this.t, this.limit)
				this.ui.setQuizPromptVisible?.(true)
				this.ui.showShieldSpeakChallenge?.({
					cefr,
					item,
					onResolve: (ok) => this.resolveDirectShieldBreak(ok, { skill: 'speak', dmgMult: 1.4, extraSpirit: 2, word: this.q?.word, explainText: item.explain }),
				})
				speak(item.phrase, true)
				return
			}
		}

		const kinds = ['rune', 'listen', 'read']
		const kind = kinds[Math.floor(Math.random() * kinds.length)]
		if (kind === 'listen') {
			const pool = ACADEMY_BANK.listen?.[acadTier] || ACADEMY_BANK.listen?.basic || []
			const item = pool[Math.floor(Math.random() * pool.length)]
			if (item) {
				this.q = {
					word: { en: item.phrase, vi: item.options[item.correct] },
					options: [...item.options],
					correct: item.correct,
					audioText: item.phrase,
					listen: true,
					explainText: item.explain,
				}
				this.ui.setQuestion(`🎧 [Phá Khiên · CEFR ${cefr}] Nghe câu Cổ Ngữ và chọn nghĩa đúng:`, '', this.q.options, item.phrase)
				this.extras.showReplay(true)
				this.limit = 18
				this.t = this.limit
				this.ui.setTimer(this.t, this.limit)
				this.ui.setQuizPromptVisible?.(true)
				speak(item.phrase, true)
				return
			}
		}
		if (kind === 'read') {
			const pool = ACADEMY_BANK.read?.[acadTier] || ACADEMY_BANK.read?.basic || []
			const item = pool[Math.floor(Math.random() * pool.length)]
			if (item) {
				this.q = {
					word: { en: 'Reading', vi: item.options[item.correct] },
					options: [...item.options],
					correct: item.correct,
					listen: false,
					explainText: item.explain,
				}
				this.ui.setQuestion(`📖 [Phá Khiên · CEFR ${cefr}] ${item.question}`, item.passage.slice(0, 72) + '…', this.q.options, item.passage)
				this.extras.showReplay(false)
				this.limit = 20
				this.t = this.limit
				this.ui.setTimer(this.t, this.limit)
				this.ui.setQuizPromptVisible?.(true)
				return
			}
		}
		const zonePool = getZoneVocab(this.currentZone)
		const pool = zonePool.length >= 4 ? zonePool : this.words
		if (!pool.length) return
		const word = pool[Math.floor(Math.random() * pool.length)]
		const smart = word.pos ? pickSmartDistractors(word, [...zonePool, ...this.words], 3) : this.distractors(word, 'vi')
		const others = smart.length >= 3 ? smart : this.distractors(word, 'vi')
		const opts = shuffle([word, ...others.slice(0, 3)])
		this.q = {
			word,
			options: opts.map((w) => w.vi),
			correct: opts.indexOf(word),
			listen: false,
			explainText: `Cổ Ngữ “${word.en}” = “${word.vi}”`,
		}
		const sentence = getExampleSentence(word, SENTENCES)
		const prompt = sentence ? `📜 [Phá Khiên · CEFR ${cefr}] ${sentence.replace(new RegExp(word.en, 'i'), '_____')} (“${word.en}”?)` : `📜 [Phá Khiên · CEFR ${cefr}] “${word.en}” nghĩa là gì?`
		this.ui.setQuestion(prompt, word.ipa || '', this.q.options, word.en)
		this.extras.showReplay(false)
		this.limit = 16
		this.t = this.limit
		this.ui.setTimer(this.t, this.limit)
		this.ui.setQuizPromptVisible?.(true)
	}

	handleLevelUp(lvRes) {
		if (!lvRes?.leveledUp) return
		const gained = Math.max(1, lvRes.newLv - lvRes.prevLv)
		const prevLvAtk = Math.floor((lvRes.prevLv - 1) / 2)
		const newLvAtk = Math.floor((lvRes.newLv - 1) / 2)
		this.pendingLevelUp = {
			newLv: lvRes.newLv,
			hp: gained * 2,
			atk: Math.max(0, newLvAtk - prevLvAtk),
			def: 0,
			skillPoints: gained,
			unlockedSkill: lvRes.newLv % 2 === 0 ? 'Điểm Kỹ Năng mới' : 'Tăng Cảnh Giới',
		}
	}

	// ----- vượt ải -> hồi 25% máu đội & sinh đợt quái kế tiếp -----
	async nextStage() {
		this.state = 'transition'
		this.ui.setCombatCue('')
		const { vfx } = this.scene
		const run = this.run
		const clearedStage = this.level === 'tower' ? (this.towerFloorCfg?.floor || this.waveNum) : this.waveNum
		const isEndlessBossClear = (this.level === 'endless' || this.level === 'tower') && clearedStage % 5 === 0
		let towerRes = null
		let grantedFloor5Key = false
		if (this.level === 'tower') {
			towerRes = towerState.completeFloor(clearedStage, {
				onReward: (xpG, coinG) => {
					const lvRes = progress.reward(xpG, coinG)
					if (lvRes?.leveledUp) this.handleLevelUp(lvRes)
				},
				onAddItem: (id, qty) => equipment.addItem(id, qty),
			})
			if (clearedStage === 5) {
				grantedFloor5Key = progressionGates.grantSecretKey('key_mo_co_thanh_truc')
			}
		} else {
			const lvRes = progress.reward(isEndlessBossClear ? 50 : 20, isEndlessBossClear ? 80 : 30)
			if (lvRes?.leveledUp) this.handleLevelUp(lvRes)
		}

		this.ui.hideToast()
		const relicFxStage = aggregateRelicEffects(this.activeRelics)
		const floor5KeyTag = grantedFloor5Key ? ' · 🗝️ Nhận Chìa Khóa Mộ Cổ Thanh Trúc!' : ''
		this.ui.showBanner(
			this.level === 'tower'
				? `🗼 Vượt Tầng ${clearedStage}! +${towerRes?.coins || 0} 💎 · +${towerRes?.xp || 0} KN${floor5KeyTag} · Chọn Cổ Vật!`
				: isEndlessBossClear
				? `👑 Hạ Mini-Boss Đợt ${clearedStage}! +50 💎 thưởng & Hồi HP đội!`
				: `✨ Vượt Ải ${clearedStage}! Hồi HP đội hình…`
		)
		;(this.party || []).forEach((u) => {
			if (!u.alive) return
			const healAmt = Math.round(u.maxHp * (0.25 + (relicFxStage.stageHealBonus || 0)))
			u.hp = Math.min(u.maxHp, u.hp + healAmt)
			u.fighter?.setUnitHp?.(u.hp, u.maxHp)
			if (healAmt > 0) vfx.heal(u.fighter.sprite.x, u.fighter.feetY, healAmt)
		})

		if ((this.level === 'endless' || this.level === 'tower') && typeof this.ui.showRelicPicker === 'function') {
			const choices = this.level === 'tower' && towerRes?.relicChoices?.length ? towerRes.relicChoices : rollRelicChoices(this.activeRelics, 3)
			if (choices.length) {
				const pickedId = await this.ui.showRelicPicker(choices, this.activeRelics.length)
				if (this.run !== run) return
				if (pickedId) {
					this.activeRelics.push(pickedId)
					if (this.level === 'tower') towerState.pickRelic(pickedId)
					const rObj = choices.find((x) => x.id === pickedId)
					if (rObj) this.ui.showBanner(`🏺 Nhận Cổ Vật: ${rObj.icon} ${rObj.name} (${rObj.desc})`)
				}
			}
		}

		this.waveNum++
		if (this.level === 'tower') {
			const nextFloor = towerRes?.nextFloor || this.waveNum
			this.waveNum = nextFloor
			this.towerFloorCfg = getTowerFloorConfig(nextFloor)
			this.deck = []
		}
		const updatedRelicFx = aggregateRelicEffects(this.activeRelics)
		if (updatedRelicFx.startSpiritBonus > 0) {
			this.teamSpirit = Math.min(this.maxTeamSpirit, this.teamSpirit + updatedRelicFx.startSpiritBonus)
			this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
		}
		this.stageIndex = (this.stageIndex + 1) % ENEMIES.length
		const zone = this.level === 'tower'
			? this.towerFloorCfg.zoneKey
			: ARENA_ZONES[(this.level === 'endless' ? this.waveNum - 1 : this.stageIndex) % ARENA_ZONES.length]
		this.currentZone = zone
		this.scene.setArenaZone?.(zone)
		audio.playBgm((this.level === 'tower' ? this.towerFloorCfg.isBoss : this.stageIndex === 2) ? 'boss' : 'battle')
		await this.wait(750)
		if (this.run !== run) return

		this.buildSquads(this.heroData)
		this.updateStageBadge()
		this.ui.hideBanner()
		this.beginTurnLoop()
	}

	// ----- Vật phẩm & Tuyệt kỹ chủ động -----
	async useItem(id) {
		if (this.state !== 'question' || this.pendingBasic || this.pendingShieldBreak || this.actionLock) return
		const unit = this.activeUnit?.side === 'hero' ? this.activeUnit : this.party?.[0]
		if (!unit) return
		const { vfx } = this.scene
		if (id === 'heal_pill') {
			if (unit.hp >= unit.maxHp) return
			if (!progress.useItem('heal_pill')) return
			const amt = Math.round(unit.maxHp * 0.4)
			const actual = Math.min(unit.maxHp - unit.hp, amt)
			unit.hp += actual
			unit.fighter?.setUnitHp?.(unit.hp, unit.maxHp)
			this.ui.setHP('hero', unit.hp, unit.maxHp)
			this.ui.refreshBattleItems(Boolean(unit.ward))
			audio.item()
			audio.heal()
			vfx.heal(unit.fighter.sprite.x, unit.fighter.feetY, actual)
			this.ui.setCombatCue(`💊 ${unit.data.name} hồi +${actual} HP (+${TU_COSTS.potion} TU)!`, 'combo')
			unit.tu += TU_COSTS.potion
			this.state = 'resolving'
			await this.wait(280)
			return this.stepNextTurn()
		} else if (id === 'ward_charm') {
			if (unit.ward || !progress.useItem('ward_charm')) return
			unit.ward = true
			this.ui.setHeroStatuses({ poisoned: Boolean(unit.poisoned), ward: true, guard: Boolean(unit.guard) })
			this.ui.refreshBattleItems(true)
			audio.item()
			vfx.playAtlas('divine-shield', unit.fighter.sprite.x + 10, unit.fighter.feetY + 4, { scale: 2.0, depth: 16 })
			this.ui.setCombatCue(`🧿 ${unit.data.name} đã bật Bùa Hộ Mệnh!`, 'parry')
		}
	}

	toggleAuto() {
		this.autoMode = !this.autoMode
		this.ui.setAutoMode?.(this.autoMode)
		if (this.autoMode && this.state === 'question' && !this.pendingBasic && !this.pendingShieldBreak) {
			const pick = pickAutoAction(this.teamSpirit)
			this.triggerSpiritAction(pick)
		}
	}

	fleeBattle() {
		this.autoMode = false
		this.actionLock = false
		this.pendingBasic = false
		this.pendingShieldBreak = false
		this.cancelRun()
		this.state = 'ended'
		if ((this.level === 'solo_monster' || this.level === 'tower') && this.returnSceneKey) {
			const ret = this.returnSceneKey
			const safe = this.safePos
			const intData = this.interiorData
			const wk = this.returnWildsKey
			this.returnSceneKey = null
			const opts = intData ? { ...intData } : (safe ? { spawn: safe } : {})
			if (ret === 'WildsScene' && wk) opts.wildsKey = wk
			this.ui.h.onReturnMap?.(ret, opts)
			return
		}
		this.backToLobby()
	}

	async triggerSpiritAction(actionId) {
		if (this.state !== 'question' || this.pendingBasic || this.pendingShieldBreak || this.actionLock) return
		try {
			await this._triggerSpiritActionInner(actionId)
		} catch (err) {
			console.error(`[Combat] triggerSpiritAction(${actionId}) lỗi:`, err)
			this.actionLock = false
			if (this.state === 'resolving') {
				this.state = 'question'
				this.stepNextTurn()
			}
		}
	}

	cycleBoost() {
		if (this.state !== 'question') return
		const maxExtra = Math.max(0, Math.min(3, this.teamSpirit - 2))
		this.boostLevel = this.boostLevel >= maxExtra ? 0 : this.boostLevel + 1
		this.ui.setBoostLevel?.(this.boostLevel)
		this.ui.setCombatCue?.(
			this.boostLevel > 0 ? `⚡ BOOST ×${this.boostLevel} (ST ×${computeBoostMultiplier(this.boostLevel).toFixed(2)})` : 'Boost đã tắt',
			'combo'
		)
	}

	async triggerSynergyCombo() {
		if (this.state !== 'question' || this.actionLock) return
		const combo = findAvailableSynergy(this.party, this.teamSpirit)
		if (!combo) {
			this.ui.setCombatCue?.('🤝 Cần 2 tướng tương hợp còn sống & đủ 4 Linh Khí để Hợp Kích!', 'boss')
			return
		}
		const target = this.enemies?.[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : (this.enemies || []).find((e) => e.alive)
		const lead = this.party?.find((u) => u.alive && u.data?.id === combo.pair[0]) || this.activeUnit
		if (!target || !lead) return
		const run = this.run
		this.state = 'resolving'
		this.teamSpirit = Math.max(0, this.teamSpirit - combo.cost + (combo.refundSpirit || 0))
		this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
		this.ui.setSynergyState?.(findAvailableSynergy(this.party, this.teamSpirit))
		const targets = combo.aoe ? (this.enemies || []).filter((e) => e.alive) : [target]
		const dmg = Math.round((lead.atk || 30) * combo.mult * (aggregateRelicEffects(this.activeRelics).dmgMult || 1))
		this.ui.setCombatCue?.(`🤝 HỢP KÍCH: ${combo.name}! (${combo.desc})`, 'parry')
		for (const t of targets) {
			t.hp = Math.max(0, t.hp - dmg)
			if (t.hp <= 0) t.alive = false
			if (combo.burnTurns && t.alive) t.burnTurns = Math.max(t.burnTurns || 0, combo.burnTurns)
			if (combo.poisonTurns && t.alive) { t.poisoned = true; t.poisonTurns = Math.max(t.poisonTurns || 0, combo.poisonTurns) }
			if (combo.delayTu && t.alive) t.tu = (t.tu || 0) + combo.delayTu
			t.fighter?.setUnitHp?.(t.hp, t.maxHp)
			this.scene.vfx.damage(t.fighter.sprite.x, t.fighter.feetY - 110, dmg, true, 'HỢP KÍCH!')
			if (!t.alive) t.fighter?.defeat?.('dark_smoke')
		}
		if (combo.shieldPct) applyTeamShield(this.party, combo.shieldPct)
		if (combo.healPct || combo.cleanse) applyTeamHealAndCleanse(this.party, combo.healPct || 0, Boolean(combo.cleanse))
		audio.ult?.()
		await this.wait(520)
		if (this.run !== run || this.state === 'ended') return
		this.stepNextTurn()
	}

	async _triggerSpiritActionInner(actionId) {
		const unit = this.activeUnit?.side === 'hero' ? this.activeUnit : this.party?.[0]
		const target = this.enemies?.[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : (this.enemies || []).find((e) => e.alive)
		if (!unit || !target) return
		const { vfx } = this.scene
		const run = this.run

		if (actionId === 'guard') {
			unit.guard = true
			unit.tu += TU_COSTS.guard
			const ux = unit.fighter.sprite.x
			const uy = unit.fighter.feetY
			// Hiệu ứng Khiên Ngọc (Jade Shield) nổi bật quanh nhân vật khi phòng thủ
			this.scene.vfx.playAtlas('divine-shield', ux, uy + 4, { scale: 2.35, originX: 0.5, originY: 0.9, tint: 0x34d399, depth: 16.5 })
			const shieldRing = this.scene.add.circle(ux, uy - 58, 66, 0x34d399, 0.2).setStrokeStyle(3.5, 0xa7f3d0, 0.95).setBlendMode(Phaser.BlendModes.ADD).setDepth(17)
			this.scene.tweens.add({ targets: shieldRing, scale: 1.18, alpha: 0, duration: 720, ease: 'Cubic.out', onComplete: () => shieldRing.destroy() })
			this.scene.vfx.skillName(ux, uy - 148, '🛡️ Khiên Ngọc (-50% ST)', '#6ee7b7', 1, 'PHÒNG THỦ')
			const gp = applyHeroGuardPassive(unit, this.party)
			if (gp.ally && gp.amount > 0) {
				this.scene.vfx.skillName(gp.ally.fighter.sprite.x, gp.ally.fighter.feetY - 168, `☯ Hộ Tâm +${gp.amount} Khiên`, '#fde047', 1, 'NỘI TẠI')
			}
			this.ui.setCombatCue(`🛡️ ${unit.data.name} dựng Khiên Ngọc (+${TU_COSTS.guard} TU, -50% ST)`, 'parry')
			this.state = 'resolving'
			await this.wait(320)
			if (this.run !== run) return
			return this.stepNextTurn()
		}
		if (actionId === 'potion') {
			return this.useItem('heal_pill')
		}
		if (actionId === 'basic') {
			this.pendingBasic = true
			this.ui.setCombatCue(`⚔ ${unit.data.name} Đánh thường — Đúng +1 Linh Khí (3 câu liên tiếp +2)!`, 'combo')
			this.ui.setQuizPromptVisible?.(true)
			this.nextQuestion()
			return
		}

		// Skill 1, 2, 3 tốn 2, 3, 5 Linh Khí dùng chung — bấm là đánh, không hỏi!
		const cost = getSkillCost(actionId)
		if (this.teamSpirit < cost) {
			this.ui.setCombatCue(`⚡ Cần ${cost} Linh Khí! Hãy Đánh thường trả lời câu hỏi để tích.`, 'boss')
			return
		}
		this.teamSpirit -= cost
		this.rage = Math.min(100, (this.rage || 0) + (actionId === 'skill_3' ? 28 : actionId === 'skill_2' ? 20 : 14))
		this.ui.setRage(this.rage)
		this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)

		const skills = unit.data.skills || []
		const skill = actionId === 'skill_3' ? skills[2] || skills[0] : actionId === 'skill_2' ? skills[1] || skills[0] : skills[0]
		this.state = 'resolving'
		unit.tu += getActionTu(actionId)
		await this.executeHeroSkill(unit, skill, target, { isUlt: false, isCrit: actionId === 'skill_3' })
		if (this.run !== run || this.state === 'ended') return
		await this.wait(220)
		if (this.run !== run || this.state === 'ended') return
		this.stepNextTurn()
	}

	async executeHeroSkill(unit, skill, rawTarget, { isUlt = false, isCrit = false } = {}) {
		const { vfx } = this.scene
		const aliveEnemies = (this.enemies || []).filter((e) => e.alive)
		if (!skill) return

		// 1) Kỹ năng hỗ trợ toàn đội (Bát Quái Hộ Trận / Thái Cực Sinh Sinh)
		if (skill.supportOnly) {
			vfx.playHeroSkillVfx(unit.data.id, skill, unit.fighter, null, [], this.party)
			if (skill.teamShieldPct) {
				const granted = applyTeamShield(this.party, skill.teamShieldPct)
				granted.forEach(({ unit: ally, amount }) => {
					vfx.skillName(ally.fighter.sprite.x, ally.fighter.feetY - 140, `🛡 +${amount} Khiên`, '#fde047', 1, 'BÁT QUÁI')
				})
				this.ui.setCombatCue(`☯ ${unit.data.name} thi triển ${skill.name}! Khiên +${Math.round(skill.teamShieldPct * 100)}% HP cả đội!`, 'parry')
			}
			if (skill.teamHealPct) {
				const healed = applyTeamHealAndCleanse(this.party, skill.teamHealPct, Boolean(skill.cleanse))
				healed.forEach(({ unit: ally, amount, cleansed }) => {
					ally.fighter?.setUnitHp?.(ally.hp, ally.maxHp)
					if (amount > 0) vfx.heal(ally.fighter.sprite.x, ally.fighter.feetY, amount)
					if (cleansed) vfx.skillName(ally.fighter.sprite.x, ally.fighter.feetY - 164, '✨ Giải Độc & Băng!', '#6bff95', 1, 'THANH TẨY')
				})
				this.ui.setHP('hero', unit.hp, unit.maxHp)
				this.ui.setCombatCue(`✨ ${unit.data.name} thi triển ${skill.name}! Hồi ${Math.round(skill.teamHealPct * 100)}% HP & Xóa xấu cả đội!`, 'parry')
			}
			this.syncActiveHeroStatuses(unit, rawTarget)
			await this.wait(420)
			return
		}

		// 2) Chọn mục tiêu chính & nhóm mục tiêu
		let primary = rawTarget?.alive ? rawTarget : aliveEnemies[0]
		if (!primary) return
		if (skill.targetLowestHp && aliveEnemies.length > 0) {
			primary = [...aliveEnemies].sort((a, b) => a.hp - b.hp)[0]
		}
		if (skill.grantEvade) {
			unit.evadeNext = true
			vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 142, '💨 Né đòn kế!', '#c084fc', 1, 'ẢNH BỘ')
		}
		if (skill.teamTuAdvance) {
			(this.party || []).forEach((ally) => {
				if (ally?.alive) ally.tu = Math.max(0, (ally.tu || 0) - skill.teamTuAdvance)
			})
		}

		const splashList = skill.splashPct ? computeSplashTargets(this.enemies || [], primary) : []
		const hitTargets = skill.aoeSplit ? aliveEnemies : [primary, ...splashList]
		const atkElem = ELEM_FROM_SKILL(skill?.element) !== 'Kiếm' ? ELEM_FROM_SKILL(skill?.element) : (unit.data.element || 'Kiếm')

		// Tính trước sát thương & trạng thái cho tất cả mục tiêu (kèm Boost Linh Khí & Cổ Vật Roguelike)
		const skillComboMult = computeComboMultiplier(this.combo)
		const acadBuffs = academy.getActiveBuffs()
		const relicFx = aggregateRelicEffects(this.activeRelics)
		const usedBoost = isUlt ? 0 : Math.max(0, Math.min(this.boostLevel || 0, this.teamSpirit))
		if (usedBoost > 0) {
			this.teamSpirit -= usedBoost
			this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
		}
		this.boostLevel = 0
		this.ui.setBoostLevel?.(0)
		this.ui.setSynergyState?.(findAvailableSynergy(this.party, this.teamSpirit))
		const boostMult = computeBoostMultiplier(usedBoost)
		const acadCritAdd = Math.round((acadBuffs.critBonus || 0) * 100) + (relicFx.critAdd || 0)
		const results = hitTargets.map((t) => {
			let mult = resolveSkillMultiplier(skill, t, aliveEnemies.length)
			if (skill.splashPct && t !== primary) mult *= skill.splashPct
			const pMod = getHeroAttackPassiveMods(unit, t, { isFastCrit: isCrit || isUlt })
			if (pMod.extraRage > 0) {
				this.rage = Math.min(100, (this.rage || 0) + Math.round(pMod.extraRage * (relicFx.rageMult || 1)))
				this.ui.setRage(this.rage)
			}
			const calc = computeDamage({
				atk: unit.atk,
				mult,
				attackerElem: atkElem,
				defenderElem: t.data.element || 'Kiếm',
				crit: isCrit || isUlt,
				critBonus: (unit.critBonus || 12) + acadCritAdd,
				bossShielded: Boolean(t.shieldActive),
				def: t.def || 0,
				comboMult: skillComboMult,
				passiveDmgMult: pMod.dmgMult * (acadBuffs.skillDmgMult || 1) * boostMult * (relicFx.dmgMult || 1),
				defIgnorePct: pMod.defIgnorePct,
			})
			let poisonBurst = 0
			if (skill.detonatePoison) poisonBurst = detonatePoison(t)
			const totalDmg = calc.damage + poisonBurst
			const wasAlive = t.alive
			t.hp = Math.max(0, t.hp - totalDmg)
			if (t.hp <= 0) t.alive = false
			return { t, calc, totalDmg, poisonBurst, died: wasAlive && !t.alive }
		})

		const primaryRes = results[0]
		let anyKilled = results.some((r) => r.died)
		this.ui.setCombatCue(`${skill.icon || '⚔'} ${unit.data.name} tung ${skill.name}!`, isUlt ? 'parry' : 'combo')
		this.syncActiveHeroStatuses(unit, primary)

		await unit.fighter.attack(primary.fighter, {
			damage: primaryRes.totalDmg,
			crit: isCrit || isUlt,
			skill,
			parry: false,
			onHit: () => {
				if (isUlt || isCrit) {
					vfx.ultimateZoomImpact?.(primary.fighter.sprite.x, primary.fighter.feetY - 90, {
						isUlt,
						color: hexToInt(skill.color || '#fde047'),
					})
				}
				vfx.playHeroSkillVfx(unit.data.id, skill, unit.fighter, primary.fighter, hitTargets, this.party)
				results.forEach(({ t, calc, totalDmg, poisonBurst, died }, idx) => {
					const tx = t.fighter.sprite.x
					const ty = t.fighter.feetY
					if (idx > 0) vfx.damage(tx, ty - 110, totalDmg, isCrit || isUlt)
					t.fighter?.setUnitHp?.(t.hp, t.maxHp)
					if (idx === 0) this.ui.setHP('enemy', t.hp, t.maxHp)
					if (skillComboMult > 1 && idx === 0) {
						vfx.skillName(tx, ty - 190, `🔥 Chuỗi ${this.combo} ×${skillComboMult.toFixed(1)}`, '#fde047', 1, 'COMBO')
					}
					if (skill.hits && skill.hits > 1 && idx === 0) {
						vfx.skillName(tx, ty - 166, `${skill.hits} Liên Kích!`, skill.color || '#ffffff', 1, 'COMBO')
					}
					if (poisonBurst > 0) {
						vfx.skillName(tx, ty - 188, `☠ NỔ ĐỘC +${poisonBurst}!`, '#a855f7', 1, 'ĐỘC')
					}
					if (calc.countered) {
						vfx.skillName(tx, ty - 148, '🔥 Khắc hệ ×1.3!', '#fb923c', 1, 'KHẮC HỆ')
					} else if (calc.resisted) {
						vfx.skillName(tx, ty - 148, '🛡 Kháng hệ ×0.85', '#94a3b8', 1, 'KHÁNG')
					}
					if (t.alive) {
						if (skill.enemyTuDelay) {
							t.tu = (t.tu || 0) + skill.enemyTuDelay
							t.slowed = true
							vfx.skillName(tx, ty - 126, `+${skill.enemyTuDelay} TU`, '#7dd3fc', 1, 'LÀM CHẬM')
						}
						if (skill.freezeTurns) {
							const fr = applyFreezeOrDelay(t, skill.freezeTurns, skill.bossTuDelay || 20)
							vfx.skillName(tx, ty - 170, fr.frozen ? '❄ ĐÓNG BĂNG!' : `❄ Boss +${fr.tuAdded} TU!`, '#e0f2fe', 1, 'BĂNG')
						}
						if (skill.burnTurns) {
							t.burnTurns = Math.max(t.burnTurns || 0, skill.burnTurns)
							vfx.skillName(tx, ty - 168, `🔥 Cháy (${skill.burnTurns} lượt)`, '#fb923c', 1, 'HỎA')
						}
						if (skill.poisonTurns) {
							t.poisoned = true
							t.poisonTurns = Math.max(t.poisonTurns || 0, skill.poisonTurns)
							vfx.skillName(tx, ty - 168, `☠ Độc (${skill.poisonTurns} lượt)`, '#a3e635', 1, 'ĐỘC')
						}
					}
					this.checkBossHalfHpShield(t)
					if (died) {
						vfx.slowmo(t.data?.isBoss ? 950 : 750, { isBossFinisher: Boolean(t.data?.isBoss) })
						t.fighter?.defeat?.(t.data?.combatFx?.deathVfx || 'dark_smoke')
					}
					this.syncBattleMood()
				})
				if (anyKilled && unit.data.id === 'hero_1') {
					this.teamSpirit = Math.min(this.maxTeamSpirit, this.teamSpirit + 1)
					this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
					vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 152, '⚔ Trảm Yêu +1 LK!', '#7dd3fc', 1, 'NỘI TẠI')
				}
				if (skill.killRageRefund && anyKilled) {
					this.rage = Math.min(100, (this.rage || 0) + skill.killRageRefund)
					this.ui.setRage(this.rage)
					vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 166, `🔥 HỒI +${skill.killRageRefund}% NỘ!`, '#fde047', 1, 'VÔ ẢNH')
				}
			},
		})
	}

	async triggerUltimate() {
		if (this.state !== 'question' || this.rage < 100 || this.actionLock) return
		try {
			await this._triggerUltimateInner()
		} catch (err) {
			console.error('[Combat] triggerUltimate lỗi:', err)
			this.actionLock = false
			if (this.state === 'resolving') {
				this.state = 'question'
				this.stepNextTurn()
			}
		}
	}

	async _triggerUltimateInner() {
		const unit = this.activeUnit?.side === 'hero' ? this.activeUnit : this.party?.[0]
		const target = this.enemies?.[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : (this.enemies || []).find((e) => e.alive)
		if (!unit || !target) return
		this.state = 'resolving'
		const run = this.run
		const { vfx } = this.scene

		this.rage = 0
		this.ui.setRage(0)
		if (unit.poisoned && !unit.data.ultimate?.cleanse) {
			unit.poisoned = false
			unit.poisonTurns = 0
		}
		this.syncActiveHeroStatuses(unit, target)
		const skill = unit.data.ultimate || unit.data.skills?.[unit.data.skills.length - 1]
		this.ui.setCombatCue(`⚡ TUYỆT KỸ: ${skill?.name || 'VÕ HỌC'}!`, 'parry')

		audio.ult()
		if (!skill?.supportOnly) vfx.critSlashFlash(hexToInt(skill?.color || unit.data.vfxColor))
		this.score += 200
		this.ui.setScore(this.score, this.combo)

		await this.executeHeroSkill(unit, skill, target, { isUlt: true, isCrit: true })
		if (this.state !== 'resolving' || this.run !== run) return
		await this.wait(260)
		if (this.run !== run) return
		this.stepNextTurn()
	}

	reviveAfterReview() {
		this.state = 'question'
		;(this.party || []).forEach((u) => {
			u.alive = true
			u.hp = u.maxHp
			u.poisoned = false
			u.fighter?.setVisible(true)
			u.fighter?.reset?.()
			u.fighter?.setUnitHp?.(u.hp, u.maxHp)
		})
		this.wrongWords = []
		this.ui.showBattle()
		this.ui.setCombatCue('💖 Đã ôn xong từ sai — Toàn đội hồi sinh đầy máu!', 'combo')
		this.stepNextTurn()
	}

	async end(win) {
		this.state = 'ended'
		this.actionLock = false
		this.pendingBasic = false
		this.pendingShieldBreak = false
		;(this.party || []).forEach((u) => {
			u.fighter?.setTelegraphDanger?.(false)
			u.fighter?.setComboAura?.(0)
		})
		;(this.enemies || []).forEach((u) => u.fighter?.setTelegraphDanger?.(false))
		audio.setLowHpTension?.(false)
		this.scene.battlePostFX?.reset?.()
		const run = this.run
		this.ui.setCombatCue('')
		let note = this.level === 'endless' ? `♾ Đúng ${this.correctCount} câu · Kỷ lục ${best('endless', this.correctCount)} · ` : ''
		let xpGain = 0
		let coinGain = 0
		let loot = []
		if (win) {
			const isBoss = Boolean(this.soloMonster?.isBoss || this.level === 'boss_trial' || this.stageIndex === 2)
			if (this.level === 'solo_monster') {
				if (this.patrolId) {
					this.defeatedPatrols = this.defeatedPatrols || {}
					this.defeatedPatrols[this.patrolId] = Date.now() + 20000
				}
				xpGain = isBoss ? 120 : 45
				coinGain = isBoss ? 100 : 35
			} else {
				xpGain = 80
				coinGain = 60
			}
			const activePet = pets.getActivePetDef()
			if (activePet?.xpBonusPct > 0) {
				xpGain = Math.round(xpGain * (1 + activePet.xpBonusPct))
			}
			const acadXpMult = academy.getActiveBuffs().xpMult || 1
			if (acadXpMult > 1) xpGain = Math.round(xpGain * acadXpMult)
			const relicCoinMult = aggregateRelicEffects(this.activeRelics).coinMult || 1
			if (relicCoinMult > 1) coinGain = Math.round(coinGain * relicCoinMult)
			const lvRes = progress.reward(xpGain, coinGain)
			if (lvRes?.leveledUp) this.handleLevelUp(lvRes)
			loot = equipment.rollLoot(this.currentZone || 'truc_lam', isBoss, this.soloMonster, activePet?.lootDropBonus || 0)
			this.lastResultLoot = loot
			if (this.level === 'boss_trial') quests.recordEvent('boss_trial_win')
			if (isBoss && this.currentZone) {
				quests.recordEvent(`boss_${this.currentZone}_win`)
				// D1: Chiêu mộ dần đồng đội khi hạ Boss từng vùng
				if (this.currentZone === 'truc_lam' && equipment.unlockHero('hero_2')) {
					note = note ? `${note} · 🎉 Đạo Sĩ gia nhập đội!` : '🎉 Chúc mừng! Đạo Sĩ đã gia nhập đội hình!'
				}
				if (this.currentZone === 'tang_kinh_cac' && equipment.unlockHero('hero_4')) {
					note = note ? `${note} · 🎉 Pháp Sư Cổ Ngữ gia nhập đội!` : '🎉 Chúc mừng! Pháp Sư Cổ Ngữ đã gia nhập đội hình!'
				}
				if ((this.currentZone === 'tuyet_son' || this.currentZone === 'ma_vuc') && equipment.unlockHero('hero_5')) {
					note = note ? `${note} · 🎉 Ảnh Vệ gia nhập đội!` : '🎉 Chúc mừng! Ảnh Vệ đã gia nhập đội hình!'
				}
			}
			const monKey = this.soloMonster?.catalogId || this.soloMonster?.id || ''
			if (this.soloMonster?.wildsSubBossId) {
				progressionGates.markSubBossDefeated(this.soloMonster.wildsSubBossId, this.soloMonster.rewardSecretKey || null)
				if (this.soloMonster.secretRealmId) {
					progressionGates.markSecretRealmCleared(this.soloMonster.secretRealmId, this.soloMonster.rewardSecretKey || null)
				}
				const keyInfo = this.soloMonster.rewardSecretKey ? SECRET_KEYS[this.soloMonster.rewardSecretKey] : null
				if (keyInfo) {
					note = note ? `${note} · Nhận ${keyInfo.icon} ${keyInfo.name}!` : `🗝️ Đoạt được ${keyInfo.icon} ${keyInfo.name}!`
				}
			}
			if (this.currentZone === 'truc_lam') {
				if (monKey === 'boss_thanh_truc_xa_vuong' || monKey === 'v3_boss_white_tiger' || (isBoss && this.level === 'solo_monster')) {
					trucLamSecret.markSerpentDefeated()
					const unlockedBamboo = skillTree.unlockQuestSkill('tl_secret_done', 'hero_1', 'tl_bamboo_secret')
					quests.recordEvent('tl_secret_bamboo_done')
					if (unlockedBamboo) {
						note = note ? `${note} · Mở khóa Thanh Trúc Tâm Pháp!` : '🎁 Bí Mật Rừng Trúc: Mở khóa kỹ năng Thanh Trúc Tâm Pháp!'
					}
				} else if (this.level === 'solo_monster') {
					trucLamSecret.markBeastInvestigated()
				}
			}
			if (this.currentZone === 'tang_kinh_cac' && (monKey === 'boss_nguyet_giao' || monKey === 'v3_boss_moon_dragon' || (isBoss && this.level === 'solo_monster'))) {
				hoNguyetSecret.markNguyetGiaoDefeated()
				const unlockedWater = skillTree.unlockQuestSkill('hn_palace_done', 'hero_1', 'hn_water_bind')
				quests.recordEvent('hn_palace_done')
				quests.recordEvent('boss_tang_kinh_cac_win')
				const claim = hoNguyetSecret.claimCompletionRewards()
				if (claim.ok) {
					equipment.addItem('thuy_tinh', 5)
					equipment.addItem('ngoc_nguyet', 3)
					equipment.addItem('ao_thuy_ngoc', 1)
					equipment.addItem('ban_do_tuyet_son', 1)
					note = note ? `${note} · Mở khóa Hàn Thủy Trói Buộc & Bản Đồ Tuyết Sơn!` : '🎁 Thưởng Cung Điện Dưới Trăng: Thủy Ngọc Chiến Bào, Bản Đồ Tuyết Sơn & kỹ năng Hàn Thủy Trói Buộc!'
				} else if (unlockedWater) {
					note = note ? `${note} · Mở khóa Hàn Thủy Trói Buộc!` : '🎁 Thưởng Hồ Nguyệt: Mở khóa kỹ năng Hàn Thủy Trói Buộc!'
				}
			}
			const activePetEnd = pets.getActivePetDef()
			if (activePetEnd?.postBattleHealPct > 0) {
				const bonusCoins = 8
				progress.reward(0, bonusCoins)
				coinGain += bonusCoins
				note = note ? `${note} · ${activePetEnd.name} hồi lực!` : `🐾 ${activePetEnd.name} hồi +${Math.round(activePetEnd.postBattleHealPct * 100)}% HP & tặng +${bonusCoins} 💎`
			}
			achievements.syncAndReward(
				collectLiveSnapshot({ progress, leitner, academy, storyProgress, quests, currentZone: this.currentZone }),
				progress,
				true
			)
		}
		const winners = win ? (this.party || []).filter((u) => u.alive) : (this.enemies || []).filter((u) => u.alive)
		await this.wait(300)
		if (this.state !== 'ended' || this.run !== run) return
		winners.forEach((u) => u.fighter?.victory?.())
		await this.wait(900)
		if (this.state !== 'ended' || this.run !== run) return
		const targetReturnPos = win ? this.returnPos : this.safePos
		const isFinalBossWin = win && this.currentZone === 'thien_gioi' && Boolean(this.soloMonster?.isBoss || this.stageIndex === 2)
		const openResult = () => {
			const showRes = () => this.ui.showResult({
				win,
				note,
				xpGain,
				coinGain,
				loot,
				levelUp: this.pendingLevelUp,
				hero: this.heroData,
				stage: this.level === 'tower' ? (this.towerFloorCfg?.floor || this.waveNum) : this.stageIndex + 1,
				totalStages: this.level === 'tower' ? TOWER_MILESTONE_FLOORS : ENEMIES.length,
				score: this.score,
				maxCombo: this.maxCombo,
				correct: this.correctCount,
				total: this.total,
				wrong: this.wrongWords,
				returnSceneKey: (this.level === 'solo_monster' || this.level === 'tower') ? this.returnSceneKey : null,
				returnOpts: this.interiorData
					? { ...this.interiorData }
					: {
						...(targetReturnPos ? { spawn: targetReturnPos } : {}),
						...(this.returnSceneKey === 'WildsScene' && this.returnWildsKey ? { wildsKey: this.returnWildsKey } : {}),
					},
				onRevive: () => this.reviveAfterReview(),
			})
			if (isFinalBossWin) {
				const sum = storage.getSummary()
				const acc = sum.totalRight + sum.totalWrong > 0 ? Math.round((sum.totalRight / (sum.totalRight + sum.totalWrong)) * 100) : 0
				playEndingCutscene({ totalWords: sum.totalRight + sum.totalWrong, totalRight: sum.totalRight, accuracy: acc, maxCombo: this.maxCombo }, showRes)
			} else {
				showRes()
			}
		}
		const isBossWin = win && Boolean(this.soloMonster?.isBoss || this.level === 'boss_trial' || this.stageIndex === 2)
		const outroKey = this.level === 'boss_trial' ? 'boss_trial' : this.currentZone
		const outroLines = isBossWin ? BOSS_OUTRO_DIALOGUES[outroKey] : null
		if (outroLines?.length && this.ui.showStoryDialogue) {
			this.ui.showStoryDialogue(outroLines, openResult)
		} else {
			openResult()
		}
	}
}
