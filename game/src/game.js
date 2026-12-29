// Điều khiển luồng Combat liên tục nhịp độ cao: Combo 1->2->3, Đỡ đòn (Parry), Ngã/Bật dậy (Knockdown)
import audio from './audio'
import { speak } from './speech'
import { VOCAB, parseCustom, loadCustom, saveCustom } from './vocab'
import { HEROES, ENEMIES, TRIAL_BOSS, hexToInt } from './characters'
import { MONSTERS_BY_ZONE } from './data/monsters'
import { ITEMS as CATALOG_ITEMS } from './data/items'
import { SPIRIT_CONFIG, SKILL_MULTS, TU_COSTS } from './balance'
import {
	initialTu,
	advanceTurnQueue,
	computeSpiritGain,
	computeDamage,
	getSkillCost,
	getActionTu,
	pickAutoAction,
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

		const zone =
			this.level === 'solo_monster'
				? this.soloMonster?.zone || 'truc_lam'
				: this.level === 'boss_trial'
				? 'ma_vuc'
				: ARENA_ZONES[(this.level === 'endless' ? this.waveNum - 1 : this.stageIndex) % ARENA_ZONES.length]
		this.currentZone = zone
		this.scene.setArenaZone?.(zone)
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
			fire: { fx: isBoss ? 'fire-tornado' : 'fire-ring', elemKey: 'hoa', color: '#fb923c', style: 'ranged' },
			ice: { fx: 'dagger-flurry', elemKey: 'thuy_bang', color: '#7dd3fc', style: 'ranged' },
			lightning: { fx: 'lightning-strike', elemKey: 'loi', color: '#fde047', style: 'ranged' },
			poison: { fx: 'leaf-storm', elemKey: 'doc', color: '#4ade80', style: 'ranged' },
			shadow: { fx: isBoss ? 'dark-explosion' : 'dash-strike', elemKey: 'hoa', color: '#c084fc', style: 'melee' },
		}
		const fcfg = fxMap[fxProfile] || fxMap.shadow
		return {
			id: texKey,
			catalogId: m.id,
			v2Zone: null,
			v2Id: null,
			name: m.name,
			role: m.role || (isBoss ? 'Boss Cuồng Nộ' : 'Lính thường'),
			aiPattern: m.aiPattern || (isBoss ? 'boss' : 'melee'),
			fxProfile,
			lootTable: m.lootTable || null,
			sprite: hdPath,
			hdSprite: hdPath,
			zone: zoneKey,
			element: elem,
			hp: m.hp,
			attack: m.attack,
			speed: m.speed || 90,
			isBoss,
			soloSprite: true,
			skillName: m.skillName || 'Yêu Khí Kích',
			vfxColor: fcfg.color,
			skills: [
				{
					name: m.skillName || 'Yêu Khí Kích',
					fx: fcfg.fx,
					element: fcfg.elemKey,
					color: fcfg.color,
					style: m.aiPattern === 'ranged' ? 'ranged' : fcfg.style,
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
			// Trúng độc: mất 4-5 HP khi tới lượt tướng đó
			if (unit.poisoned && unit.hp > 0) {
				const dot = 4 + Math.floor(Math.random() * 2)
				unit.hp = Math.max(0, unit.hp - dot)
				audio.poison()
				this.scene.vfx.damage(unit.fighter.sprite.x, unit.fighter.feetY - 80, dot, false)
				unit.fighter?.setUnitHp?.(unit.hp, unit.maxHp)
				if (unit.hp <= 0) {
					unit.alive = false
					unit.fighter?.defeat?.()
					return this.stepNextTurn()
				}
			}
			this.state = 'question'
			this.applyBattleSpeed(this.battleSpeed)
			const tgt = this.enemies[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : aliveEnemies[0]
			this.selectTarget(tgt.idx)
			this.ui.setFighterNames(unit.data.name, tgt.data.name)
			this.ui.setHP('hero', unit.hp, unit.maxHp)
			this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
			this.ui.setHeroStatuses({
				poisoned: Boolean(unit.poisoned),
				ward: Boolean(unit.ward),
				guard: Boolean(unit.guard),
				shield: Boolean(tgt.shieldActive),
			})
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

		// Lượt của Quái (theo AI Pattern riêng + hiệu ứng chiêu thức riêng theo hệ/loài)
		this.state = 'resolving'
		this.applyBattleSpeed(this.battleSpeed)
		const run = this.run
		await this.wait(280)
		if (this.run !== run || this.state === 'ended') return
		unit.guard = false

		const pattern = unit.data.aiPattern || (unit.data.isBoss ? 'boss' : 'melee')
		// AI Hồi phục: tự chữa trị hoặc hồi cho đồng đội khi HP < 62%
		if (pattern === 'healer' && unit.hp < unit.maxHp * 0.62 && Math.random() < 0.55) {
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
		if (pattern === 'tank' && unit.hp < unit.maxHp * 0.55 && Math.random() < 0.45) {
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

		const heroTarget = aliveHeroes[Math.floor(Math.random() * aliveHeroes.length)]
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
			mult: pattern === 'ranged' ? 1.05 : 1.0,
			attackerElem: unit.data.element || 'Kiếm',
			defenderElem: heroTarget.data.element || 'Kiếm',
			guarded: Boolean(heroTarget.guard),
			def: heroTarget.def || 0,
		})
		const dmg = calc.damage
		const wasGuarded = Boolean(heroTarget.guard)
		heroTarget.guard = false
		heroTarget.hp = Math.max(0, heroTarget.hp - dmg)
		if (heroTarget.hp <= 0) heroTarget.alive = false

		const fxProf = unit.data.fxProfile || 'shadow'
		let statusTxt = ''
		if (heroTarget.alive) {
			if (fxProf === 'poison' && Math.random() < 0.4) {
				heroTarget.poisoned = true
				statusTxt = '☠ Trúng độc!'
			} else if (fxProf === 'ice' && Math.random() < 0.5) {
				heroTarget.tu += 18
				statusTxt = '❄️ Đóng băng (+18 TU)!'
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
		const isNguyetGiao = Boolean(
			unit.data.catalogId === 'boss_nguyet_giao' ||
			unit.data.id === 'solo_mob_boss_nguyet_giao' ||
			/nguyệt giao/i.test(unit.data.name || '')
		)
		const playElemVfx = () => {
			if (isNguyetGiao) {
				this.scene.vfx.playVideoVfx('vfx_nguyet_giao_wave', tx, ty - 52, {
					scale: 2.3,
					depth: 17.5,
					tint: 0xe0f2fe,
					fps: 10,
				})
				this.scene.vfx.shake(0.0085, 220)
				this.scene.vfx.burst(tx, ty - 42, 34, { color: 0xe0f2fe, speed: 390, size: 1.5, g: 460, up: 165 })
				this.scene.vfx.burst(tx, ty - 50, 22, { color: 0x38bdf8, speed: 320, size: 1.35, g: 420, up: 130 })
				const foamRing = this.scene.add.ellipse(tx, ty + 2, 118, 34, 0x38bdf8, 0.25).setStrokeStyle(3, 0xe0f2fe, 0.96).setBlendMode(Phaser.BlendModes.ADD).setDepth(17.1)
				this.scene.tweens.add({ targets: foamRing, scaleX: 1.85, scaleY: 1.7, alpha: 0, duration: 640, ease: 'Cubic.out', onComplete: () => foamRing.destroy() })
				this.scene.vfx.skillName(tx, ty - 148, '🌊 Nguyệt Triều Sóng Lớn!', '#7dd3fc', -1, 'NGUYỆT GIAO')
			} else if (fxProf === 'ice') {
				this.scene.vfx.playAtlas('magic-circle-cast', tx, ty + 8, { scale: 1.95, originX: 0.5, originY: 0.9, tint: 0x38bdf8, depth: 16 })
				this.scene.vfx.playAtlas('dagger-flurry', tx, ty - 56, { flipX: true, scale: 2.1, originX: 0.5, originY: 0.5, tint: 0xe0f2fe, depth: 16.5 })
				this.scene.vfx.burst(tx, ty - 56, 28, { color: 0x7dd3fc, speed: 380, size: 1.45 })
				// 3 gai băng nhô chéo + khung băng giá đóng quanh nhân vật bị trúng chiêu Băng
				for (const [ox, ang] of [[-26, -18], [0, 0], [26, 18]]) {
					const shard = this.scene.add.triangle(tx + ox, ty - 16, 0, 56, 14, 0, 28, 56, 0xbae6fd, 0.9).setStrokeStyle(2, 0x0284c7, 0.95).setAngle(ang).setDepth(17.2)
					this.scene.tweens.add({ targets: shard, y: ty - 48, scaleY: 1.25, alpha: 0, duration: 760, ease: 'Cubic.out', onComplete: () => shard.destroy() })
				}
				const frostBox = this.scene.add.rectangle(tx, ty - 60, 106, 138, 0x38bdf8, 0.28).setStrokeStyle(3.5, 0xe0f2fe, 0.98).setDepth(17)
				this.scene.tweens.add({ targets: frostBox, alpha: 0, scale: 1.14, duration: 860, onComplete: () => frostBox.destroy() })
			} else if (fxProf === 'fire') {
				this.scene.vfx.playAtlas(unit.data.isBoss ? 'fire-tornado' : 'fire-ring', tx, ty + 8, { scale: 2.05, originX: 0.5, originY: 0.92, tint: 0xf97316, depth: 16.2 })
				this.scene.vfx.burst(tx, ty - 54, 30, { color: 0xfb923c, speed: 420, size: 1.5 })
				const flameRing = this.scene.add.circle(tx, ty - 54, 58, 0xf97316, 0.2).setStrokeStyle(3, 0xfde047, 0.92).setBlendMode(Phaser.BlendModes.ADD).setDepth(16.8)
				this.scene.tweens.add({ targets: flameRing, scale: 1.35, alpha: 0, duration: 540, onComplete: () => flameRing.destroy() })
			} else if (fxProf === 'lightning') {
				this.scene.cameras?.main?.flash?.(90, 186, 230, 253)
				this.scene.vfx.playAtlas('lightning-strike', tx, ty + 6, { scale: 2.2, originX: 0.5, originY: 0.94, tint: 0xfef08a, depth: 16.5 })
				this.scene.vfx.burst(tx, ty - 70, 24, { color: 0x60a5fa, speed: 460, size: 1.4 })
			} else if (fxProf === 'poison') {
				this.scene.vfx.playAtlas('leaf-storm', tx, ty + 6, { scale: 2.0, originX: 0.5, originY: 0.9, tint: 0x4ade80, depth: 16 })
				this.scene.vfx.playAtlas('poison-cloud', tx, ty + 8, { scale: 1.65, originX: 0.5, originY: 0.9, tint: 0xa855f7, depth: 16.3 })
				const vineRing = this.scene.add.ellipse(tx, ty - 14, 96, 36, 0x22c55e, 0.24).setStrokeStyle(3, 0xc084fc, 0.92).setDepth(16.8)
				this.scene.tweens.add({ targets: vineRing, scaleX: 1.3, scaleY: 1.25, alpha: 0, duration: 680, onComplete: () => vineRing.destroy() })
			} else {
				this.scene.vfx.playAtlas('dash-strike', tx, ty + 4, { flipX: true, scale: 2.05, originX: 0.5, originY: 0.9, tint: 0xc084fc, depth: 16.2 })
				this.scene.vfx.playAtlas('dark-explosion', tx, ty - 48, { scale: 1.7, originX: 0.5, originY: 0.5, tint: 0xa855f7, depth: 16.4 })
			}
		}

		await unit.fighter.attack(heroTarget.fighter, {
			damage: dmg,
			skill: unit.data.skills?.[0],
			knockdown: false,
			guarded: wasGuarded,
			onHit: () => {
				playElemVfx()
				heroTarget.fighter?.setUnitHp?.(heroTarget.hp, heroTarget.maxHp)
				if (statusTxt) {
					this.scene.vfx.skillName(tx, ty - 166, statusTxt, unit.data.vfxColor || '#7dd3fc', -1, fxProf.toUpperCase())
				}
				if (calc.countered) {
					this.scene.vfx.skillName(tx, ty - 140, '🔥 Khắc hệ ×1.3!', '#fb923c', -1, 'KHẮC HỆ')
				}
				if (!heroTarget.alive) heroTarget.fighter?.defeat?.()
			},
		})
		await this.wait(300)
		if (this.run !== run || this.state === 'ended') return
		this.stepNextTurn()
	}

	cancelRun() {
		this.run = (this.run || 0) + 1
		this.heroSwing = null
		this.scene.tweens.killTweensOf(this.scene.cameras.main)
		;(this.scene.heroUnits || [this.scene.hero]).forEach((u) => u?.reset?.())
		;(this.scene.enemyUnits || [this.scene.enemy]).forEach((u) => u?.reset?.())
	}

	resetArena() {
		this.cancelRun()
		this.scene.vfx.clearHitstop()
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
		this.ui.setQuestion(text, hint, this.q.options)
		this.extras.showReplay(listen)

		// Kiểm tra pha Tụ ma khí của Giáo Chủ Ma Giáo (Ải 3): đếm ngược 4s
		this.stageQuestionCount++
		this.bossCharging = this.enemyData.id === 'enemy_3' && this.stageQuestionCount % 3 === 0

		// Hiện gợi ý nhịp chiến đấu (bỏ đỡ đòn < 2s)
		if (this.combo > 0) {
			const nextStep = (this.combo % 3) + 1
			this.ui.setCombatCue(`⚔ LIÊN KÍCH ${nextStep}/3 · Đúng +1 Linh Khí`, 'combo')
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
			this.ui.setQuizPromptVisible?.(false)
			this.extras?.showReplay?.(false)
			if (ok && target) {
				audio.correct()
				this.correctCount++
				target.shieldActive = false
				target.fighter?.setShielded?.(false)
				this.teamSpirit = Math.min(this.maxTeamSpirit, this.teamSpirit + 2)
				this.rage = Math.min(100, (this.rage || 0) + 25)
				this.ui.setTeamSpirit?.(this.teamSpirit, this.maxTeamSpirit)
				this.ui.setRage(this.rage)
				this.ui.setShieldButtonVisible?.(false)
				this.ui.setHeroStatuses({ poisoned: Boolean(this.activeUnit?.poisoned), ward: Boolean(this.activeUnit?.ward), guard: false, shield: false })
				const breakDmg = Math.max(15, Math.round(target.maxHp * 0.12))
				target.hp = Math.max(1, target.hp - breakDmg)
				target.fighter?.setUnitHp?.(target.hp, target.maxHp)
				vfx.playAtlas('divine-shield', target.fighter.sprite.x, target.fighter.centerY, { scale: 2.1, tint: 0xffd34a, depth: 18 })
				vfx.damage(target.fighter.sprite.x, target.fighter.feetY - 120, breakDmg, true)
				this.ui.setExplain('')
				this.ui.setCombatCue(`💥 PHÁ KHIÊN THÀNH CÔNG! +2 Linh Khí · +25% Nộ`, 'parry')
				await this.wait(420)
			} else {
				audio.wrong()
				const exp = q.explainText || `“${q.word?.en || ''}” = “${q.word?.vi || ''}”`
				this.ui.setExplain(`❌ Chưa phá được khiên! ${exp}`)
				this.ui.setCombatCue('🛡 Khiên Cổ Ngữ vẫn còn! Thử lại ở lượt sau.', 'boss')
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
				audio.correct()
				this.correctCount++
				this.combo++
				this.maxCombo = Math.max(this.maxCombo, this.combo)
				this.score += 100 + this.combo * 15
				this.teamSpirit = Math.min(this.maxTeamSpirit, this.teamSpirit + gainRes.gain)
				this.rage = Math.min(100, (this.rage || 0) + 18)
				this.ui.setRage(this.rage)
				this.ui.setScore(this.score, this.combo)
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
				const calc = computeDamage({
					atk: unit.atk,
					mult,
					attackerElem: unit.data.element || 'Kiếm',
					defenderElem: target.data.element || 'Kiếm',
					crit: ok && (elapsed < CRIT_TIME + (this.gear?.crit || 0) || gainRes.bonus),
					critBonus: unit.critBonus || 10,
					bossShielded: Boolean(target.shieldActive),
					def: target.def || 0,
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
						if (calc.countered) {
							vfx.skillName(target.fighter.sprite.x, target.fighter.feetY - 148, '🔥 Khắc hệ ×1.3!', '#fb923c', 1, 'KHẮC HỆ')
						}
						this.checkBossHalfHpShield(target)
						if (fatal) {
							vfx.slowmo()
							target.fighter?.defeat?.()
						}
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
			target.shieldTriggered = true
			target.shieldActive = true
			target.fighter?.setShielded?.(true)
			this.ui.setShieldButtonVisible?.(true)
			this.ui.setHeroStatuses({ poisoned: Boolean(this.activeUnit?.poisoned), ward: Boolean(this.activeUnit?.ward), guard: false, shield: true })
			this.ui.setCombatCue('🛡 BOSS DỰNG KHIÊN CỔ NGỮ (50% HP) — Bấm Phá Khiên (Nghe/Đọc/Cổ Ngữ)!', 'boss')
			this.scene.vfx.playAtlas('divine-shield', target.fighter.sprite.x, target.fighter.centerY, { scale: 2.2, tint: 0xffd34a, depth: 18 })
		}
	}

	startShieldBreak() {
		if (this.state !== 'question' || this.pendingBasic || this.pendingShieldBreak || this.actionLock) return
		const target = this.enemies?.[this.selectedEnemyIdx]?.alive ? this.enemies[this.selectedEnemyIdx] : (this.enemies || []).find((e) => e.shieldActive)
		if (!target?.shieldActive) return
		this.pendingShieldBreak = true
		const kinds = ['listen', 'read', 'rune']
		const kind = kinds[Math.floor(Math.random() * kinds.length)]
		if (kind === 'listen') {
			const pool = ACADEMY_BANK.listen?.basic || []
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
				this.ui.setQuestion('🎧 [Phá Khiên · Nghe] Nghe câu Cổ Ngữ và chọn nghĩa đúng:', '', this.q.options)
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
			const pool = ACADEMY_BANK.read?.basic || []
			const item = pool[Math.floor(Math.random() * pool.length)]
			if (item) {
				this.q = {
					word: { en: 'Reading', vi: item.options[item.correct] },
					options: [...item.options],
					correct: item.correct,
					listen: false,
					explainText: item.explain,
				}
				this.ui.setQuestion(`📖 [Phá Khiên · Đọc] ${item.question}`, item.passage.slice(0, 72) + '…', this.q.options)
				this.extras.showReplay(false)
				this.limit = 20
				this.t = this.limit
				this.ui.setTimer(this.t, this.limit)
				this.ui.setQuizPromptVisible?.(true)
				return
			}
		}
		const pool = this.words
		if (!pool.length) return
		const word = pool[Math.floor(Math.random() * pool.length)]
		const others = this.distractors(word, 'vi')
		const opts = shuffle([word, ...shuffle(others).slice(0, 3)])
		this.q = {
			word,
			options: opts.map((w) => w.vi),
			correct: opts.indexOf(word),
			listen: false,
			explainText: `Cổ Ngữ “${word.en}” = “${word.vi}”`,
		}
		const sentence = SENTENCES[word.en]
		const prompt = sentence ? `📜 [Phá Khiên · Cổ Ngữ] ${sentence.replace(new RegExp(word.en, 'i'), '_____')} (“${word.en}”?)` : `📜 [Phá Khiên · Cổ Ngữ] “${word.en}” nghĩa là gì?`
		this.ui.setQuestion(prompt, word.ipa || '', this.q.options)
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
		const multMap = {
			skill_1: SKILL_MULTS.skill_1,
			skill_2: SKILL_MULTS.skill_2,
			skill_3: SKILL_MULTS.skill_3,
		}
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
		const mult = multMap[actionId] ?? SKILL_MULTS.skill_1
		const atkElem = ELEM_FROM_SKILL(skill?.element) !== 'Kiếm' ? ELEM_FROM_SKILL(skill?.element) : (unit.data.element || 'Kiếm')
		const calc = computeDamage({
			atk: unit.atk,
			mult,
			attackerElem: atkElem,
			defenderElem: target.data.element || 'Kiếm',
			crit: actionId === 'skill_3',
			critBonus: unit.critBonus || 12,
			bossShielded: Boolean(target.shieldActive),
			def: target.def || 0,
		})
		const dmg = calc.damage

		this.state = 'resolving'
		unit.tu += getActionTu(actionId)
		target.hp = Math.max(0, target.hp - dmg)
		if (target.hp <= 0) target.alive = false
		const hpAfter = target.hp
		const fatal = !target.alive

		await unit.fighter.attack(target.fighter, {
			damage: dmg,
			crit: actionId === 'skill_3',
			skill,
			parry: false,
			onHit: () => {
				this.ui.setHP('enemy', hpAfter, target.maxHp)
				target.fighter?.setUnitHp?.(hpAfter, target.maxHp)
				if (calc.countered) {
					vfx.skillName(target.fighter.sprite.x, target.fighter.feetY - 148, '🔥 Khắc hệ ×1.3!', '#fb923c', 1, 'KHẮC HỆ')
				}
				this.checkBossHalfHpShield(target)
				if (fatal) {
					vfx.slowmo()
					target.fighter?.defeat?.()
				}
			},
		})
		if (this.run !== run) return
		await this.wait(220)
		if (this.run !== run) return
		this.stepNextTurn()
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
		if (unit.poisoned) {
			unit.poisoned = false
			this.ui.setHeroStatuses({ poisoned: false, ward: Boolean(unit.ward), guard: false, shield: Boolean(target.shieldActive) })
		}
		this.ui.setCombatCue('⚡ TUYỆT KỸ VÕ HỌC!', 'parry')

		audio.ult()
		vfx.critSlashFlash(hexToInt(unit.data.vfxColor))
		const skill = unit.data.ultimate || unit.data.skills?.[unit.data.skills.length - 1]
		const calc = computeDamage({
			atk: unit.atk,
			mult: 2.6,
			attackerElem: unit.data.element || 'Kiếm',
			defenderElem: target.data.element || 'Kiếm',
			crit: true,
			critBonus: unit.critBonus || 16,
			bossShielded: Boolean(target.shieldActive),
			def: target.def || 0,
		})
		const damage = calc.damage
		this.score += 200
		this.ui.setScore(this.score, this.combo)

		target.hp = Math.max(0, target.hp - damage)
		if (target.hp <= 0) target.alive = false
		const targetHpAfter = target.hp
		const fatal = !target.alive

		await unit.fighter.attack(target.fighter, {
			damage,
			crit: true,
			skill,
			parry: false,
			onHit: () => {
				this.ui.setHP('enemy', targetHpAfter, target.maxHp)
				target.fighter?.setUnitHp?.(targetHpAfter, target.maxHp)
				this.checkBossHalfHpShield(target)
				if (fatal) {
					vfx.slowmo()
					target.fighter?.defeat?.()
				}
			},
		})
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
