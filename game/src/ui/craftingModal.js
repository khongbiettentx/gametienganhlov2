// Modal Chế tạo & Nâng cấp Pháp bảo (4 tab: Luyện đan / Rèn vũ khí / Chế tạo trang bị / Nâng cấp pháp bảo)
import equipment, { resolveItemDef } from '../equipment.js'
import progress from '../progress.js'
import quests from '../quests.js'
import audio from '../audio.js'
import { CRAFT_RECIPES } from '../data/openWorldSystems.js'
import { pushModal, popModal } from './modalManager.js'

const TABS = [
	{ id: 'alchemy', label: '🧪 Luyện đan' },
	{ id: 'weapon', label: '⚔ Rèn vũ khí' },
	{ id: 'armor', label: '🛡 Trang bị' },
	{ id: 'enhance', label: '✨ Cường hóa +5' },
	{ id: 'artifact', label: '🔮 Pháp bảo' },
]

function ensureCraftStyle() {
	if (document.getElementById('kktv-craft-style')) return
	const st = document.createElement('style')
	st.id = 'kktv-craft-style'
	st.textContent = `
		.cr-overlay { position: fixed; inset: 0; z-index: 10800; background: rgba(11,14,22,0.78); display: flex; align-items: center; justify-content: center; font-family: "Noto Serif", Georgia, serif; color: #F6EFD9; }
		.cr-panel { width: min(820px, 95vw); max-height: 86vh; overflow: hidden; display: flex; flex-direction: column; background: #1B1E2B; border: 2.5px solid #C9A24B; border-radius: 14px; box-shadow: 0 24px 64px rgba(0,0,0,0.72); }
		.cr-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 12px 18px; border-bottom: 2px solid #C9A24B; background: rgba(16,19,29,0.96); }
		.cr-title { font-size: 18px; font-weight: 700; color: #F3D37A; }
		.cr-nav { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
		.cr-close { background: #6b2121; color: #F6EFD9; border: 1.5px solid #e08c8c; border-radius: 8px; padding: 5px 10px; font-size: 12.5px; font-weight: 700; cursor: pointer; font-family: inherit; }
		.cr-close:hover { background: #922e2e; }
		.cr-tabs { display: flex; gap: 8px; padding: 12px 18px 8px; flex-wrap: wrap; }
		.cr-tab { background: #262c40; color: #cbd5e1; border: 1.5px solid rgba(201,162,75,0.4); border-radius: 10px; padding: 8px 14px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: inherit; }
		.cr-tab.active { background: #C9A24B; color: #1B1E2B; border-color: #fde68a; }
		.cr-body { padding: 10px 18px 18px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
		.cr-card { display: flex; align-items: center; gap: 14px; padding: 12px 14px; background: rgba(15,23,42,0.72); border: 1.5px solid rgba(201,162,75,0.45); border-radius: 12px; }
		.cr-ico { width: 56px; height: 56px; object-fit: contain; border-radius: 9px; background: #131622; border: 1.5px solid rgba(201,162,75,0.5); padding: 4px; flex-shrink: 0; }
		.cr-info { flex: 1; }
		.cr-name { font-size: 16px; font-weight: 700; color: #F3D37A; }
		.cr-desc { font-size: 13px; color: #cbd5e1; margin: 2px 0 6px; }
		.cr-costs { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12.5px; }
		.cr-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px 3px 5px; border-radius: 999px; background: rgba(255,255,255,0.06); border: 1px solid rgba(201,162,75,0.4); }
		.cr-pill-ico { width: 18px; height: 18px; object-fit: contain; border-radius: 3px; flex-shrink: 0; }
		.cr-pill.ok { color: #86efac; border-color: rgba(134,239,172,0.55); }
		.cr-pill.miss { color: #fca5a5; border-color: rgba(252,165,165,0.55); }
		.cr-btn { min-width: 110px; padding: 9px 14px; border-radius: 10px; border: 1.5px solid #C9A24B; background: #14532d; color: #dcfce7; font-size: 14px; font-weight: 700; cursor: pointer; font-family: inherit; }
		.cr-btn:disabled { opacity: 0.45; cursor: not-allowed; background: #334155; color: #cbd5e1; }
		.cr-msg { padding: 0 18px 12px; font-size: 13.5px; color: #86efac; min-height: 20px; text-align: center; font-weight: 700; }
	`
	document.head.appendChild(st)
}

export function openCraftingModal(root = document.body, { initialTab = 'alchemy', onCrafted = null, onClose = null } = {}) {
	ensureCraftStyle()
	document.getElementById('kktv-craft-modal')?.remove()
	const el = document.createElement('div')
	el.id = 'kktv-craft-modal'
	el.className = 'cr-overlay'

	let curTab = initialTab
	let msg = ''

	const close = () => {
		el.remove()
		popModal('crafting')
		onClose?.()
	}

	const render = () => {
		const artLv = equipment.getArtifactLevel?.() || 0
		const coins = progress.coins || 0
		let bodyHtml = ''
		if (curTab === 'enhance') {
			const eqIds = new Set(Object.values(equipment.getEquipped?.('hero_1') || {}).filter(Boolean))
			const bagGear = (equipment.getBagEntries?.() || []).filter((it) => it.slot)
			const gearMap = new Map()
			for (const id of eqIds) {
				const def = resolveItemDef(id)
				if (def) gearMap.set(id, { ...def, isEquipped: true })
			}
			for (const it of bagGear) {
				if (!gearMap.has(it.id)) gearMap.set(it.id, { ...it, isEquipped: false })
			}
			const gearList = [...gearMap.values()]
			const setInfo = equipment.getHeroSetBonuses?.('hero_1') || { activeSets: [] }
			const setSummary = setInfo.activeSets.length
				? setInfo.activeSets.map((s) => `${s.name} (${s.equippedCount} món): ${s.activeTiers.map((t) => t.label).join(' · ')}`).join(' | ')
				: 'Mặc 2 hoặc 4 món cùng bộ để kích hoạt Hiệu Ứng Bộ Trang Bị!'
			bodyHtml = `
				<div style="padding:8px 12px;border-radius:10px;background:rgba(120,76,12,0.22);border:1px solid rgba(251,191,36,0.45);font-size:12.5px;color:#fde68a;">
					💎 Linh Thạch: <b>${coins}</b> · ✨ Bộ đang kích hoạt: ${setSummary}
				</div>
				${gearList.length ? gearList.map((g) => {
					const lv = equipment.getEnhanceLevel?.(g.id) || 0
					const cost = equipment.getEnhanceCost?.(g.id) || { coins: 40, max: false }
					const canUp = !cost.max && coins >= cost.coins
					return `
						<div class="cr-card">
							<img class="cr-ico" src="${g.icon}" alt="${g.name}" />
							<div class="cr-info">
								<div class="cr-name">${g.name} <span style="color:#fde047">+${lv}</span>${g.isEquipped ? ' <span style="font-size:11px;color:#86efac">(Đang mặc)</span>' : ''}</div>
								<div class="cr-desc">Tăng +12% toàn bộ chỉ số gốc mỗi cấp (+${lv * 12}% hiện tại)</div>
								<div class="cr-costs"><span class="cr-pill ${canUp ? 'ok' : 'miss'}">${cost.max ? 'Đã đạt +5 tối đa' : `💎 ${cost.coins} Linh Thạch`}</span></div>
							</div>
							<button type="button" class="cr-btn cr-enh-btn" data-eid="${g.id}" ${canUp ? '' : 'disabled'}>${cost.max ? 'Tối đa' : `Cường hóa +${lv + 1}`}</button>
						</div>
					`
				}).join('') : '<div style="padding:18px;text-align:center;color:#94a3b8;">Chưa có trang bị nào để cường hóa.</div>'}
			`
		} else {
			const recipes = CRAFT_RECIPES.filter((r) => r.tab === curTab)
			bodyHtml = recipes.map((r) => {
				const canCraft = r.cost.every((c) => (equipment.getBagCount?.(c.id) || 0) >= c.qty)
				return `
					<div class="cr-card">
						<img class="cr-ico" src="${r.icon}" alt="${r.name}" />
						<div class="cr-info">
							<div class="cr-name">${r.name}${r.isArtifactUpgrade ? ` (→ Cấp ${artLv + 1})` : ''}${r.zoneLabel ? ` <span style="font-size:11px;font-weight:700;padding:2px 7px;margin-left:6px;border-radius:999px;background:rgba(201,162,75,0.2);border:1px solid rgba(201,162,75,0.5);color:#fde68a;vertical-align:middle;">${r.zoneLabel}</span>` : ''}</div>
							<div class="cr-desc">${r.desc}</div>
							<div class="cr-costs">
								${r.cost.map((c) => {
									const have = equipment.getBagCount?.(c.id) || 0
									const cIco = resolveItemDef(c.id)?.icon
									return `<span class="cr-pill ${have >= c.qty ? 'ok' : 'miss'}">${cIco ? `<img class="cr-pill-ico" src="${cIco}" alt="" />` : ''}${c.name}: ${have}/${c.qty}</span>`
								}).join('')}
							</div>
						</div>
						<button type="button" class="cr-btn cr-craft-btn" data-rid="${r.id}" ${canCraft ? '' : 'disabled'}>${r.isArtifactUpgrade ? 'Nâng cấp' : 'Chế tạo'}</button>
					</div>
				`
			}).join('')
		}
		el.innerHTML = `
			<div class="cr-panel">
				<div class="cr-head">
					<div class="cr-title">⚒ Lò Rèn & Đài Đan · Pháp Bảo Cấp ${artLv}</div>
					<div class="cr-nav">
						<button type="button" class="ml-top-btn" data-nav="bag">🎒 Hành trang [I]</button>
						<button type="button" class="ml-top-btn" data-nav="skill">🌟 Kỹ năng [K]</button>
						<button type="button" class="ml-top-btn active">⚒ Chế tạo [C]</button>
						<button type="button" class="ml-top-btn" data-nav="worldmap">🗺 Bản đồ [M]</button>
						<button type="button" class="cr-close" id="cr-close-btn">✕ Đóng [Esc]</button>
					</div>
				</div>
				<div class="cr-tabs">
					${TABS.map((t) => `<button type="button" class="cr-tab ${t.id === curTab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('')}
				</div>
				<div class="cr-body">
					${bodyHtml}
				</div>
				<div class="cr-msg">${msg}</div>
			</div>
		`
		el.querySelector('#cr-close-btn').onclick = (ev) => { ev.stopPropagation(); close() }
		el.querySelectorAll('[data-nav]').forEach((b) => {
			b.onclick = () => {
				const kind = b.dataset.nav
				close()
				window.__kktvOpenModal?.(kind)
			}
		})
		el.querySelectorAll('.cr-tab').forEach((btn) => {
			btn.onclick = () => {
				curTab = btn.dataset.tab
				msg = ''
				render()
			}
		})
		el.querySelectorAll('.cr-enh-btn').forEach((btn) => {
			btn.onclick = () => {
				const eid = btn.dataset.eid
				const res = equipment.enhanceItem?.(eid, progress)
				if (res?.ok) {
					audio.item?.()
					msg = `✨ Cường hóa ${resolveItemDef(eid)?.name || eid} lên +${res.level}! (-${res.cost} 💎)`
					onCrafted?.({ id: eid, enhanced: res.level })
				} else {
					msg = `⚠ ${res?.reason || 'Không thể cường hóa.'}`
				}
				render()
			}
		})
		el.querySelectorAll('.cr-craft-btn').forEach((btn) => {
			btn.onclick = () => {
				const rec = CRAFT_RECIPES.find((x) => x.id === btn.dataset.rid)
				if (!rec) return
				if (!equipment.consumeItems?.(rec.cost)) {
					msg = 'Chưa đủ nguyên liệu!'
					render()
					return
				}
				audio.item?.()
				if (rec.isArtifactUpgrade) {
					const nl = equipment.upgradeArtifact?.() || 1
					if (rec.xpBonus) progress.reward(rec.xpBonus, 0)
					msg = `✨ Đã nâng cấp Pháp Bảo lên Cấp ${nl}! (+${nl * 4} ATK, +${nl * 18} HP)${rec.xpBonus ? ` · +${rec.xpBonus} KN` : ''}`
				} else {
					equipment.addItem(rec.output.id, rec.output.qty || 1)
					if (rec.xpBonus) progress.reward(rec.xpBonus, 0)
					msg = `✅ Đã chế tạo: ${rec.output.name} ×${rec.output.qty || 1}!`
				}
				quests.recordEvent('sm_craft_done')
				onCrafted?.(rec)
				render()
			}
		})
	}

	el.addEventListener('pointerdown', (ev) => ev.stopPropagation())
	el.addEventListener('click', (ev) => {
		if (ev.target === el) close()
	})
	pushModal('crafting', close, () => el.isConnected)
	;(root || document.body).appendChild(el)
	render()
}
