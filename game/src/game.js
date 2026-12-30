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
} from './battleRules'
import storage from './storage'
import progress from './progress'
import quests from './quests'
import skillTree from './skillTree'
import equipment from './equipment'
import pets from './pets'
import trucLamSecret from './data/trucLamSecret'
import hoNguyetSecret from './data/hoNguyetSecret'
import { allWords } from './library'
import { best } from './modes'
import { ACADEMY_BANK } from './academy'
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
		this.lastResultLoot = []
		this.pendingLevelUp = null
		this.extras = setupExtras(this, ui)
	}

	get words() {
		if (this.level === 'revenge') {
			const now = storage.getWrongList()
			return now.length ? now : this.revengeWords
		}
		if (this.level === 'endless' || this.level === 'boss_trial' || this.level === 'solo_monster') {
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
		this.soloGroup = Array.isArray(opts.group) && opts.group.length ? opts.group.map((m) => this.toBattleMonster(m, m.zone || 'truc_lam')) : null
		this.soloMonster = this.toBattleMonster(monster, monster.zone || 'truc_lam')
		const heroId = this.ui.heroId || this.heroData.id
		const topic = this.ui.topic || 'Tất cả'
		this.start('solo_monster', heroId, topic)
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
		else if (this.level === 'endless') this.ui.setStageLabel(`♾ Vô Tận · Đợt ${this.waveNum}`)
		else if (this.level === 'revenge') this.ui.setStageLabel('🔥 Phục Thù')
		else this.ui.setStage(this.stageIndex + 1, ENEMIES.length)
		this.ui.setMatchup(this.heroData.name, this.enemyData.name)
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

		this.gear = progress.bonus()
		this.buildSquads(chosen)

		const startBonusSpirit = skillTree.getHeroBonus(chosen.id).startSpirit || 0
		this.teamSpirit = Math.min(SPIRIT_CONFIG.max, SPIRIT_CONFIG.start + startBonusSpirit)
		this.maxTeamSpirit = SPIRIT_CONFIG.max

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
		audio.playBgm(this.stageIndex === 2 ? 'boss' : 'battle')
		const hasBoss = (this.enemies || []).some((e) => e.data?.isBoss)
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
			const baseHp = Number(hData.hp || 100) + (idx === 0 ? Number(this.gear.hp || 0) : 0) + skB.hp + eqB.hp
			const baseAtk = (Number(hData.attack || 20) + (idx === 0 ? Number(this.gear.atk || 0) : 0) + skB.atk + eqB.atk) * (1 + skB.atkPct)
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

		// Tạo 1-5 quái tùy chế độ (mọi quái qua toBattleMonster để dùng ảnh HD chuẩn!)
		let enemyList = []
		if (this.level === 'solo_monster' && this.soloGroup?.length) {
			enemyList = this.soloGroup
		} else if (this.level === 'solo_monster' && this.soloMonster) {
			enemyList = [this.soloMonster]
		} else if (this.level === 'boss_trial') {
			const adds = (MONSTERS_BY_ZONE.ma_vuc || []).filter((m) => !m.isBoss).slice(0, 2).map((m) => this.toBattleMonster(m, 'ma_vuc'))
			enemyList = [{ ...TRIAL_BOSS, isBoss: true, element: 'Hỏa', speed: 105 }, ...adds]
		} else if (this.level === 'endless') {
			const count = Math.min(5, 2 + Math.floor((this.waveNum - 1) / 2))
			const zoneKey = ARENA_ZONES[(this.waveNum - 1) % ARENA_ZONES.length]
			const pool = (MONSTERS_BY_ZONE[zoneKey] || []).filter((m) => !m.isBoss)
			for (let i = 0; i < count; i++) enemyList.push(this.toBattleMonster(pool[(i * 3) % pool.length], zoneKey))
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
			if (this.level !== 'boss_trial' && this.level !== 'solo_monster' && (this.level === 'endless' || this.stageIndex < ENEMIES.length - 1)) {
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
			// Tự động: chỉ tự dùng chiêu khi đủ Linh Khí; tuyệt đối không tự trả lời câu hỏi
			if (this.autoMode) {
				const pick = pickAutoAction(this.teamSpirit)
				if (pick !== 'basic') {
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
		// AI Hồi phục: tự chữa trị hoặc hồi cho đồng đội khi HP < 62%
		if (!unit.telegraphing && pattern === 'healer' && unit.hp < unit.maxHp * 0.62 && Math.random() < 0.55) {
			const healTarget = [...aliveEnemies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || unit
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

		// AI Hộ vệ: dựng khiên giảm 50% sát thương khi HP < 55%
		if (!unit.telegraphing && pattern === 'tank' && unit.hp < unit.maxHp * 0.55 && Math.random() < 0.45) {
			unit.guard = true
			this.scene.vfx.playAtlas('divine-shield', unit.fighter.sprite.x, unit.fighter.feetY + 4, { scale: 2.2, originX: 0.5, originY: 0.9, tint: 0x93c5fd, depth: 16 })
			this.ui.setCombatCue(`🛡 ${unit.data.name} dựng Khiên Hộ Vệ (-50% ST)!`, 'parry')
			unit.tu += TU_COSTS.enemy
			await this.wait(380)
			if (this.run !== run || this.state === 'ended') return
			return this.stepNextTurn()
		}

		// Boss Cuồng Nộ khi HP <= 50%
		let enrageMult = 1.0
		if (unit.data.isBoss && unit.hp <= unit.maxHp * 0.5) {
			enrageMult = 1.25
			if (!unit.enraged) {
				unit.enraged = true
				this.ui.setCombatCue(`💢 ${unit.data.name} bước vào trạng thái CUỒNG NỘ (+25% ST)!`, 'boss')
				this.scene.vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 175, '💢 CUỒNG NỘ!', '#ef4444', 1, 'BOSS')
				await this.wait(280)
				if (this.run !== run || this.state === 'ended') return
			}
		}

		// Boss cảnh báo vùng đỏ trước khi tung đòn chém nặng (M5)
		let isTelegraphHeavy = false
		let heroTarget = null
		if (unit.telegraphing) {
			unit.telegraphing = false
			isTelegraphHeavy = true
			const saved = this.party?.[unit.telegraphTargetIdx]
			if (saved?.fighter) saved.fighter.setTelegraphDanger?.(false)
			heroTarget = saved?.alive ? saved : aliveHeroes[0]
			unit.telegraphTargetIdx = -1
		} else if (unit.data.isBoss) {
			unit.bossTurnCounter = (unit.bossTurnCounter || 0) + 1
			if (unit.bossTurnCounter % 3 === 1 || Math.random() < 0.35) {
				const warnedHero = aliveHeroes[Math.floor(Math.random() * aliveHeroes.length)]
				unit.telegraphing = true
				unit.telegraphTargetIdx = warnedHero.idx
				warnedHero.fighter?.setTelegraphDanger?.(true)
				audio.telegraph?.()
				this.scene.vfx.skillName(unit.fighter.sprite.x, unit.fighter.feetY - 172, '⚠ TỤ LỰC ĐÒN NẶNG!', '#ef4444', 1, 'CẢNH BÁO')
				this.ui.setCombatCue(`⚠️ ${unit.data.name} đang khóa mục tiêu ${warnedHero.data.name}! (Hãy dựng Khiên hoặc Né!)`, 'boss')
				unit.tu += 70
				await this.wait(480)
				if (this.run !== run || this.state === 'ended') return
				return this.stepNextTurn()
			}
		}

		if (!heroTarget) heroTarget = aliveHeroes[Math.floor(Math.random() * aliveHeroes.length)]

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

		const calc = computeDamage({
			atk: unit.atk * enrageMult,
			mult: isTelegraphHeavy ? 1.45 : (pattern === 'ranged' ? 1.05 : 1.0),
			attackerElem: unit.data.element || 'Kiếm',
			defenderElem: heroTarget.data.element || 'Kiếm',
			guarded: Boolean(heroTarget.guard),
			def: heroTarget.def || 0,
		})
		const wasGuarded = Boolean(heroTarget.guard)
		heroTarget.guard = false
		const shieldRes = applyShieldAbsorb(heroTarget, calc.damage)
		const dmg = shieldRes.hpDamage
		heroTarget.hp = Math.max(0, heroTarget.hp - dmg)
		if (heroTarget.hp <= 0) heroTarget.alive = false

		const fxProf = unit.data.fxProfile || 'shadow'
		const combatFx = unit.data.combatFx || resolveMonsterCombatFx(unit.data)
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
		const bossCharge = (this.enemies || []).some((e) => e.alive && e.data?.isBoss && (e.shieldActive || e.enraged)) ? 0.65 : 0
		this.scene.battlePostFX?.setMoodState?.({ lowHp, rageGlow, bossCharge })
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
		// Cơ chế Trúng độc (Ải 2): mất 4-5 HP mỗi câu cho tới khi trả lời đúng để Giải độc
		if (this.poisoned && this.heroHp > 0) {
			const dot = 4 + Math.floor(Math.random() * 2)
			this.heroHp = Math.max(0, this.heroHp - dot)
			audio.poison()
			this.scene.vfx.damage(this.scene.hero.sprite.x, this.scene.hero.feetY - 80, dot, false)
			this.ui.setHP('hero', this.heroHp, this.heroMaxHp)
			if (this.heroHp <= 0) return this.end(false)
		}
		if (this.run !== run) return

		if (this.deck.length === 0) {
			const zonePool = getZoneVocab(this.currentZone)
			const basePool = this.words?.length >= 4 ? this.words : zonePool
			this.deck = leitner.buildDeck(zonePool, basePool, 24)
			if (this.deck.length === 0) {
				this.deck = shuffle([...allWords()])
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
			const sentence = SENTENCES[word.en]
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
		this.bossCharging = this.enemyData.id === 'enemy_3' && this.stageQuestionCount % 3 === 0

		// Hiện gợi ý nhịp chiến đấu (bỏ đỡ đòn < 2s)
		if (this.combo > 0) {
			const nextStep = (this.combo % 3) + 1
			const cm = computeComboMultiplier(this.combo)
			this.ui.setCombatCue(cm > 1 ? `⚔ LIÊN KÍCH ${nextStep}/3 · Sát thương ×${cm.toFixed(1)}` : `⚔ LIÊN KÍCH ${nextStep}/3 · Đúng +1 Linh Khí`, 'combo')
		} else {
			this.ui.setCombatCue('⚔ Đánh thường — Đúng +1 Linh Khí (3 câu liên tiếp +2)', 'combo')
		}

		const base = this.level === 'endless' ? Math.max(4, TIME_LIMIT - Math.floor(this.correctCount / 5)) : TIME_LIMIT
		this.limit = listen ? base + 5 : base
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
				const { damage: breakDmg, tuStagger } = computeBossShieldBreakDamage(target)
				target.hp = Math.max(1, target.hp - breakDmg)
				target.tu = (target.tu || 0) + tuStagger
				target.fighter?.setUnitHp?.(target.hp, target.maxHp)
				this.ui.setHP('enemy', target.hp, target.maxHp)
				vfx.shieldShatter(target.fighter.sprite.x, target.fighter.feetY, target.fighter.centerY)
				vfx.damage(target.fighter.sprite.x, target.fighter.feetY - 120, breakDmg, true, 'PHÁ CHIÊU!')
				this.syncBattleMood()
				this.ui.setExplain('')
				this.ui.setCombatCue(`💥 PHÁ KHIÊN CEFR ${cefr}! -${breakDmg} HP · Boss khựng (+${tuStagger} TU)!`, 'parry')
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
				const calc = computeDamage({
					atk: unit.atk,
					mult,
					attackerElem: unit.data.element || 'Kiếm',
					defenderElem: target.data.element || 'Kiếm',
					crit: ok && (elapsed < CRIT_TIME + (this.gear?.crit || 0) || gainRes.bonus),
					critBonus: unit.critBonus || 10,
					bossShielded: Boolean(target.shieldActive),
					def: target.def || 0,
					comboMult,
				})
				const dmg = calc.damage
				target.hp = Math.max(0, target.hp - dmg)
				if (target.hp <= 0) target.alive = false
				const hpAfter = target.hp
				const fatal = !target.alive
				await unit.fighter.attack(target.fighter, {
					damage: dmg,
					crit: ok && gainRes.bonus,
					skill: unit.data.skills?.[0],
					onHit: () => {
						this.ui.setHP('enemy', hpAfter, target.maxHp)
						target.fighter?.setUnitHp?.(hpAfter, target.maxHp)
						if (ok && comboMult > 1) {
							vfx.skillName(target.fighter.sprite.x, target.fighter.feetY - 172, `🔥 Chuỗi ${this.combo} ×${comboMult.toFixed(1)}`, '#fde047', 1, 'COMBO')
						}
						if (calc.countered) {
							vfx.skillName(target.fighter.sprite.x, target.fighter.feetY - 148, '🔥 Khắc hệ ×1.3!', '#fb923c', 1, 'KHẮC HỆ')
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
		if (!target || !target.alive || target.shieldTriggered) return
		const isBoss = Boolean(target.data?.isBoss || this.level === 'boss_trial')
		if (isBoss && target.hp <= target.maxHp * 0.5) {
			const cefr = getZoneCefrLevel(this.currentZone, target?.data?.zoneName)
			target.shieldTriggered = true
			target.shieldActive = true
			target.fighter?.setShielded?.(true)
			this.ui.setShieldButtonVisible?.(true)
			this.syncActiveHeroStatuses(this.activeUnit, target)
			this.ui.setCombatCue(`🛡 BOSS DỰNG KHIÊN CỔ NGỮ (50% HP · CEFR ${cefr}) — Bấm Phá Khiên!`, 'boss')
			this.scene.vfx.playAtlas('divine-shield', target.fighter.sprite.x, target.fighter.centerY, { scale: 2.2, tint: 0xffd34a, depth: 18 })
		}
	}

	startShieldBreak() {
		if (this.state !== 'question' || this.pendingBasic || this.pendingShieldBreak || this.actionLock) return
		const target = this.enemies?.[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : (this.enemies || []).find((e) => e.shieldActive)
		if (!target?.shieldActive) return
		const cefr = getZoneCefrLevel(this.currentZone, target?.data?.zoneName)
		const acadTier = cefr === 'A1' || cefr === 'A2' ? 'basic' : cefr === 'B1' ? 'inter' : 'adv'
		this.pendingShieldBreak = true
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
		const sentence = SENTENCES[word.en]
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
		skillTree.addPoints(lvRes.newLv - lvRes.prevLv)
		this.pendingLevelUp = {
			newLv: lvRes.newLv,
			hp: 40,
			atk: 8,
			def: 3,
			skillPoints: lvRes.newLv - lvRes.prevLv,
			unlockedSkill: lvRes.newLv % 2 === 0 ? 'Liên Hoàn Kiếm' : 'Kiếm Khí',
		}
	}

	// ----- vượt ải -> hồi 25% máu đội & sinh đợt quái kế tiếp -----
	async nextStage() {
		this.state = 'transition'
		this.ui.setCombatCue('')
		const { vfx } = this.scene
		const run = this.run
		const clearedStage = this.waveNum
		const lvRes = progress.reward(20, 30)
		if (lvRes?.leveledUp) this.handleLevelUp(lvRes)

		this.ui.hideToast()
		this.ui.showBanner(`✨ Vượt Ải ${clearedStage}! Hồi 25% HP đội hình…`)
		;(this.party || []).forEach((u) => {
			if (!u.alive) return
			const healAmt = Math.round(u.maxHp * 0.25)
			u.hp = Math.min(u.maxHp, u.hp + healAmt)
			u.fighter?.setUnitHp?.(u.hp, u.maxHp)
			if (healAmt > 0) vfx.heal(u.fighter.sprite.x, u.fighter.feetY, healAmt)
		})

		this.waveNum++
		this.stageIndex = (this.stageIndex + 1) % ENEMIES.length
		const zone = ARENA_ZONES[(this.level === 'endless' ? this.waveNum - 1 : this.stageIndex) % ARENA_ZONES.length]
		this.currentZone = zone
		this.scene.setArenaZone?.(zone)
		audio.playBgm(this.stageIndex === 2 ? 'boss' : 'battle')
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
		if (this.level === 'solo_monster' && this.returnSceneKey) {
			const ret = this.returnSceneKey
			const safe = this.safePos
			this.returnSceneKey = null
			this.ui.h.onReturnMap?.(ret, safe ? { spawn: safe } : {})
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

		// Tính trước sát thương & trạng thái cho tất cả mục tiêu
		const skillComboMult = computeComboMultiplier(this.combo)
		const results = hitTargets.map((t) => {
			let mult = resolveSkillMultiplier(skill, t, aliveEnemies.length)
			if (skill.splashPct && t !== primary) mult *= skill.splashPct
			const calc = computeDamage({
				atk: unit.atk,
				mult,
				attackerElem: atkElem,
				defenderElem: t.data.element || 'Kiếm',
				crit: isCrit || isUlt,
				critBonus: unit.critBonus || 12,
				bossShielded: Boolean(t.shieldActive),
				def: t.def || 0,
				comboMult: skillComboMult,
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
					}
					if (t.alive) {
						if (skill.enemyTuDelay) {
							t.tu = (t.tu || 0) + skill.enemyTuDelay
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
			const lvRes = progress.reward(xpGain, coinGain)
			if (lvRes?.leveledUp) this.handleLevelUp(lvRes)
			loot = equipment.rollLoot(this.currentZone || 'truc_lam', isBoss, this.soloMonster)
			this.lastResultLoot = loot
			if (this.level === 'boss_trial') quests.recordEvent('boss_trial_win')
			if (isBoss && this.currentZone) quests.recordEvent(`boss_${this.currentZone}_win`)
			if (this.currentZone === 'truc_lam') {
				if (this.soloMonster?.id === 'boss_thanh_truc_xa_vuong') {
					trucLamSecret.markSerpentDefeated()
					quests.recordEvent('tl_serpent_boss_win')
				} else if (this.level === 'solo_monster') {
					trucLamSecret.markBeastInvestigated()
				}
			}
			if (this.currentZone === 'tang_kinh_cac' && this.soloMonster?.id === 'boss_nguyet_giao') {
				hoNguyetSecret.markNguyetGiaoDefeated()
				const claim = hoNguyetSecret.claimCompletionRewards()
				if (claim.ok) {
					equipment.addItem('thuy_tinh', 5)
					equipment.addItem('ngoc_nguyet', 3)
					equipment.addItem('ao_thuy_ngoc', 1)
					equipment.addItem('ban_do_tuyet_son', 1)
					skillTree.unlockQuestSkill('hn_palace_done', 'hero_1', 'hn_water_bind')
					quests.recordEvent('hn_palace_done')
					quests.recordEvent('boss_tang_kinh_cac_win')
					note = note ? `${note} · Mở khóa Hàn Thủy Trói Buộc & Bản Đồ Tuyết Sơn!` : '🎁 Thưởng Cung Điện Dưới Trăng: Thủy Ngọc Chiến Bào, Bản Đồ Tuyết Sơn & kỹ năng Hàn Thủy Trói Buộc!'
				}
			}
			const activePet = pets.getActivePetDef()
			if (activePet?.postBattleHealPct > 0) {
				const bonusCoins = 8
				progress.reward(0, bonusCoins)
				coinGain += bonusCoins
				note = note ? `${note} · ${activePet.name} hồi lực!` : `🐾 ${activePet.name} hồi +${Math.round(activePet.postBattleHealPct * 100)}% HP & tặng +${bonusCoins} 💎`
			}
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
				stage: this.stageIndex + 1,
				totalStages: ENEMIES.length,
				score: this.score,
				maxCombo: this.maxCombo,
				correct: this.correctCount,
				total: this.total,
				wrong: this.wrongWords,
				returnSceneKey: this.level === 'solo_monster' ? this.returnSceneKey : null,
				returnOpts: targetReturnPos ? { spawn: targetReturnPos } : {},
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
