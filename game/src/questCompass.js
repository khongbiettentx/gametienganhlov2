// La bàn dẫn hướng nhiệm vụ thuần JS (test trực tiếp bằng node --test)

export const ZONE_LABELS = {
	lang_khoi_dau: 'Làng Khởi Đầu',
	son_mon: 'Sơn Môn',
	truc_lam: 'Trúc Lâm',
	ho_nguyet: 'Hồ Nguyệt',
	tang_kinh_cac: 'Hồ Nguyệt',
	tuyet_son: 'Tuyết Sơn',
	ma_vuc: 'Ma Vực',
	thien_gioi: 'Thần Giới',
}

export function normalizeQuestZone(zone = '') {
	const z = String(zone || '').trim().toLowerCase()
	if (z === 'tang_kinh_cac') return 'ho_nguyet'
	return ZONE_LABELS[z] ? z : ''
}

const KEYWORD_MATCHES = [
	{ kw: /học viện|bia|cổ ngữ/i, target: /học viện|bia|cổ ngữ|thầy|academy/i },
	{ kw: /luyện công|thẻ|sổ từ/i, target: /luyện công|sổ từ|thư|học/i },
	{ kw: /boss|thủ lĩnh|vương|long|giao|thạch|yeti|hộ pháp/i, target: /boss|thủ lĩnh|vương|long|giao|thạch|cổng|vượt ải/i },
	{ kw: /sư phụ|huyền chân|trả/i, target: /huyền chân|sư phụ|thôn trưởng|trưởng/i },
	{ kw: /rèn|kiếm|giáp|đan|chế/i, target: /rèn|tiệm|dược|đan|chế/i },
	{ kw: /thuyền|bến|hồ|cá/i, target: /thuyền|bến|hồ|cá/i },
	{ kw: /cổng|sang|tới|lên|vào/i, target: /cổng|vạn giới|sơn môn|trúc lâm|hồ nguyệt|tuyết sơn|ma vực|thần giới/i },
]

export function resolveQuestTarget({ zoneKey = 'lang_khoi_dau', activeQuest = null, interactables = [], waypoints = [], portals = [] } = {}) {
	const curZ = normalizeQuestZone(zoneKey)
	const qZ = normalizeQuestZone(activeQuest?.zone || '')
	const text = `${activeQuest?.title || ''} ${activeQuest?.desc || ''}`

	// Khi đang ở Làng Khởi Đầu và nhiệm vụ đầu là Sơn Môn Học Viện/Hộ Pháp, dẫn ngay tới mục tiêu tương ứng trong làng!
	const localAllowed = curZ === 'lang_khoi_dau' && qZ === 'son_mon'
	if (qZ && curZ && qZ !== curZ && !localAllowed) {
		return {
			mode: 'other_zone',
			targetZone: qZ,
			zoneLabel: ZONE_LABELS[qZ] || qZ,
			label: `Tới ${ZONE_LABELS[qZ] || qZ}`,
		}
	}

	const candidates = [
		...(interactables || []).map((it) => ({ x: Number(it.x), y: Number(it.y), label: String(it.label || it.prompt || '') })),
		...(portals || []).map((p) => ({ x: Number(p.x), y: Number(p.y), label: String(p.label || '') })),
		...(waypoints || []).map((w) => ({ x: Number(w.x), y: Number(w.y), label: String(w.name || '') })),
	].filter((c) => Number.isFinite(c.x) && Number.isFinite(c.y))

	if (!candidates.length) return null

	if (text.trim()) {
		for (const rule of KEYWORD_MATCHES) {
			if (rule.kw.test(text)) {
				const hit = candidates.find((c) => rule.target.test(c.label))
				if (hit) return { mode: 'point', x: hit.x, y: hit.y, label: hit.label || 'Mục tiêu' }
			}
		}
	}

	// Fallback: ưu tiên cổng tiến tới vùng tiếp theo hoặc mốc xa nhất phía Đông (khu Boss)
	const portalEast = [...(portals || [])].filter((p) => Number.isFinite(p.x)).sort((a, b) => b.x - a.x)[0]
	if (portalEast) return { mode: 'point', x: portalEast.x, y: portalEast.y, label: portalEast.label || 'Cổng tiến tới' }
	const eastMost = [...candidates].sort((a, b) => b.x - a.x)[0]
	return { mode: 'point', x: eastMost.x, y: eastMost.y, label: eastMost.label || 'Khu Boss' }
}

export function formatDirectionLabel(dx, dy) {
	const distPx = Math.hypot(dx, dy)
	const meters = Math.max(1, Math.round(distPx / 24))
	const deg = (Math.atan2(dy, dx) * 180) / Math.PI
	const dirs = [
		{ min: -22.5, max: 22.5, name: 'Đông' },
		{ min: 22.5, max: 67.5, name: 'Đông Nam' },
		{ min: 67.5, max: 112.5, name: 'Nam' },
		{ min: 112.5, max: 157.5, name: 'Tây Nam' },
		{ min: -157.5, max: -112.5, name: 'Tây Bắc' },
		{ min: -112.5, max: -67.5, name: 'Bắc' },
		{ min: -67.5, max: -22.5, name: 'Đông Bắc' },
	]
	let dirName = 'Tây'
	for (const d of dirs) {
		if (deg >= d.min && deg < d.max) { dirName = d.name; break }
	}
	return `${dirName} · ~${meters}m`
}
