// Lưu tiến độ học từ vựng vào localStorage:
// - wrongWords: danh sách từ trả lời sai (kèm chuỗi đúng liên tiếp cho Phục Thù)
// - mastered: từ đã đánh dấu "Đã thuộc" trong Luyện Công
// - stats: số lần trả lời đúng / sai của từng từ

const STORAGE_KEY = 'kktv_progress_v1'
export const SAVE_META_KEY = 'kktv_save_meta_v1'
export const SAVE_VERSION = 2

const norm = (en) => String(en || '').trim().toLowerCase()

let lastCorruptWarning = ''

export function safeReadJson(key, fallback) {
	if (typeof localStorage === 'undefined') return fallback
	try {
		const raw = localStorage.getItem(key)
		if (!raw) return fallback
		return JSON.parse(raw)
	} catch (err) {
		try {
			const raw = localStorage.getItem(key)
			if (raw && !localStorage.getItem(`${key}_corrupt_backup`)) {
				localStorage.setItem(`${key}_corrupt_backup`, raw)
			}
		} catch { /* ignore */ }
		lastCorruptWarning = `Dữ liệu lưu (${key}) bị lỗi định dạng — đã giữ bản sao tại ${key}_corrupt_backup.`
		console.warn('[save]', lastCorruptWarning, err)
		return fallback
	}
}

export function ensureSaveMeta() {
	try {
		const meta = safeReadJson(SAVE_META_KEY, null)
		if (!meta || meta.saveVersion !== SAVE_VERSION) {
			const hadLegacySave = Boolean(
				localStorage.getItem('kktv_rpg_v1') || localStorage.getItem('kktv_progress_v1')
			)
			localStorage.setItem(
				SAVE_META_KEY,
				JSON.stringify({
					saveVersion: SAVE_VERSION,
					previousVersion: meta?.saveVersion ?? (hadLegacySave ? 1 : SAVE_VERSION),
					updatedAt: new Date().toISOString(),
				})
			)
		}
	} catch { /* ignore */ }
}

export function popCorruptWarning() {
	const msg = lastCorruptWarning
	lastCorruptWarning = ''
	return msg
}

export const ALL_SAVE_KEYS = [
	'kktv_rpg_v1',
	'kktv_quests_v1',
	'kktv_academy_v1',
	'kktv_daily_v1',
	'kktv_settings_v1',
	'kktv_skills_v1',
	'kktv_equip_v1',
	'kktv_progress_v1',
	'kktv_tower_v1',
	'kktv_progression_gates_v1',
	'kktv_toeic_progress_v1',
	'kktv_wilds_nodes_v1',
	SAVE_META_KEY,
]

export const SAVE_SLOT_COUNT = 3
const SLOT_PREFIX = 'kktv_slot_'
const isSlotKey = (k) => k.startsWith(SLOT_PREFIX)

export function exportAllSavesJson() {
	const snapshot = {
		saveVersion: SAVE_VERSION,
		exportedAt: new Date().toISOString(),
		data: {},
	}
	try {
		for (let i = 0; i < localStorage.length; i++) {
			const k = localStorage.key(i)
			if (!k) continue
			if (k.startsWith('kktv_') && !isSlotKey(k) && !k.endsWith('_corrupt_backup') && k !== 'kktv_import_backup_v1') {
				snapshot.data[k] = localStorage.getItem(k)
			}
		}
	} catch { /* ignore */ }
	return JSON.stringify(snapshot, null, 2)
}

export function importAllSavesJson(jsonText) {
	let parsed
	try {
		parsed = JSON.parse(jsonText)
	} catch {
		return { ok: false, msg: 'File JSON không hợp lệ.' }
	}
	if (!parsed || typeof parsed !== 'object' || !parsed.data || typeof parsed.data !== 'object') {
		return { ok: false, msg: 'Thiếu trường dữ liệu "data" trong file lưu.' }
	}
	try {
		// Giữ bản sao lưu trước khi ghi đè
		localStorage.setItem('kktv_import_backup_v1', exportAllSavesJson())
		for (const [k, v] of Object.entries(parsed.data)) {
			if (!k.startsWith('kktv_') || isSlotKey(k) || k.endsWith('_corrupt_backup') || k === 'kktv_import_backup_v1') continue
			if (typeof v === 'string') localStorage.setItem(k, v)
		}
		ensureSaveMeta()
		return { ok: true, msg: 'Đã nhập dữ liệu lưu thành công! Tải lại trang để áp dụng đầy đủ.' }
	} catch {
		return { ok: false, msg: 'Không thể ghi dữ liệu vào localStorage.' }
	}
}

export function saveToSlot(slotIdx, meta = {}) {
	const idx = Math.max(1, Math.min(SAVE_SLOT_COUNT, Number(slotIdx) || 1))
	const key = `${SLOT_PREFIX}${idx}`
	const payload = {
		slot: idx,
		savedAt: new Date().toISOString(),
		meta: {
			realm: meta.realm || 'Luyện Khí',
			cefr: meta.cefr || 'A1',
			level: Number(meta.level) || 1,
			coins: Number(meta.coins) || 0,
		},
		data: JSON.parse(exportAllSavesJson()).data || {},
	}
	try {
		localStorage.setItem(key, JSON.stringify(payload))
		return { ok: true, slot: idx, savedAt: payload.savedAt, meta: payload.meta }
	} catch {
		return { ok: false, msg: 'Không thể lưu vào ô này.' }
	}
}

export function listSaveSlots() {
	const out = []
	for (let i = 1; i <= SAVE_SLOT_COUNT; i++) {
		const raw = safeReadJson(`${SLOT_PREFIX}${i}`, null)
		if (raw && typeof raw === 'object' && raw.data) {
			out.push({ slot: i, empty: false, savedAt: raw.savedAt || '', meta: raw.meta || {} })
		} else {
			out.push({ slot: i, empty: true, savedAt: '', meta: null })
		}
	}
	return out
}

export function loadFromSlot(slotIdx) {
	const idx = Math.max(1, Math.min(SAVE_SLOT_COUNT, Number(slotIdx) || 1))
	const raw = safeReadJson(`${SLOT_PREFIX}${idx}`, null)
	if (!raw || !raw.data || typeof raw.data !== 'object') {
		return { ok: false, msg: `Ô lưu ${idx} đang trống.` }
	}
	return importAllSavesJson(JSON.stringify({ saveVersion: SAVE_VERSION, data: raw.data }))
}

export function deleteSaveSlot(slotIdx) {
	const idx = Math.max(1, Math.min(SAVE_SLOT_COUNT, Number(slotIdx) || 1))
	try {
		localStorage.removeItem(`${SLOT_PREFIX}${idx}`)
		return { ok: true, slot: idx }
	} catch {
		return { ok: false }
	}
}

function emptyData() {
	return { wrongWords: {}, mastered: {}, stats: {} }
}

function load() {
	ensureSaveMeta()
	const parsed = safeReadJson(STORAGE_KEY, null)
	if (!parsed || typeof parsed !== 'object') return emptyData()
	return {
		wrongWords: parsed.wrongWords && typeof parsed.wrongWords === 'object' ? parsed.wrongWords : {},
		mastered: parsed.mastered && typeof parsed.mastered === 'object' ? parsed.mastered : {},
		stats: parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {},
	}
}

function save(data) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
	} catch {
		/* bỏ qua nếu trình duyệt chặn localStorage */
	}
}

let cache = load()

const storage = {
	// Ghi nhận kết quả 1 lượt trả lời trong trận đấu (Vượt Ải / Phục Thù)
	recordAnswer(word, isCorrect, { removeOnStreak = false } = {}) {
		if (!word || !word.en) return
		const k = norm(word.en)
		const st = cache.stats[k] || { right: 0, wrong: 0 }
		if (isCorrect) {
			st.right++
			if (cache.wrongWords[k]) {
				cache.wrongWords[k].streak = (cache.wrongWords[k].streak || 0) + 1
				if (removeOnStreak && cache.wrongWords[k].streak >= 3) {
					delete cache.wrongWords[k]
				}
			}
		} else {
			st.wrong++
			cache.wrongWords[k] = {
				en: word.en,
				vi: word.vi,
				ipa: word.ipa || '',
				pos: word.pos || '',
				streak: 0,
			}
		}
		cache.stats[k] = st
		save(cache)
	},

	// Đánh dấu Đã thuộc / Chưa thuộc trong Luyện Công
	setMastered(word, isMastered) {
		if (!word || !word.en) return
		const k = norm(word.en)
		if (isMastered) {
			cache.mastered[k] = true
		} else {
			delete cache.mastered[k]
		}
		save(cache)
	},

	isMastered(en) {
		return Boolean(cache.mastered[norm(en)])
	},

	getWordStats(en) {
		return cache.stats[norm(en)] || { right: 0, wrong: 0 }
	},

	getWrongList() {
		return Object.values(cache.wrongWords)
	},

	getSummary() {
		let totalRight = 0
		let totalWrong = 0
		for (const k in cache.stats) {
			totalRight += cache.stats[k].right || 0
			totalWrong += cache.stats[k].wrong || 0
		}
		return {
			masteredCount: Object.keys(cache.mastered).length,
			wrongCount: Object.keys(cache.wrongWords).length,
			totalRight,
			totalWrong,
		}
	},

	saveVersion: SAVE_VERSION,
	safeReadJson,
	exportAllSavesJson,
	importAllSavesJson,
	popCorruptWarning,
}

export default storage
