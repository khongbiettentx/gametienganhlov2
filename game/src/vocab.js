// Dữ liệu từ vựng mẫu — dễ chỉnh sửa: thêm/xoá dòng trong mảng của từng cấp độ.
// Mỗi từ: { en, vi, ipa, pos, topic }
export const LEVELS = [
	{ id: 'easy', label: 'Dễ (Cơ bản)' },
	{ id: 'medium', label: 'Trung bình (Giao tiếp)' },
	{ id: 'hard', label: 'Khó (Học thuật)' },
]

export const TOPICS = ['Tất cả', 'Gia đình', 'Công việc', 'Du lịch', 'Ẩm thực', 'Giao tiếp']

export const VOCAB = {
	easy: [
		{ en: 'apple', vi: 'quả táo', ipa: '/ˈæp.əl/', pos: 'noun', topic: 'Ẩm thực' },
		{ en: 'water', vi: 'nước', ipa: '/ˈwɔː.tər/', pos: 'noun', topic: 'Ẩm thực' },
		{ en: 'friend', vi: 'bạn bè', ipa: '/frend/', pos: 'noun', topic: 'Gia đình' },
		{ en: 'happy', vi: 'vui vẻ', ipa: '/ˈhæp.i/', pos: 'adjective', topic: 'Gia đình' },
		{ en: 'run', vi: 'chạy', ipa: '/rʌn/', pos: 'verb', topic: 'Du lịch' },
		{ en: 'house', vi: 'ngôi nhà', ipa: '/haʊs/', pos: 'noun', topic: 'Gia đình' },
		{ en: 'book', vi: 'quyển sách', ipa: '/bʊk/', pos: 'noun', topic: 'Công việc' },
	],
	medium: [
		{ en: 'appointment', vi: 'cuộc hẹn', ipa: '/əˈpɔɪnt.mənt/', pos: 'noun', topic: 'Công việc' },
		{ en: 'borrow', vi: 'mượn', ipa: '/ˈbɒr.əʊ/', pos: 'verb', topic: 'Giao tiếp' },
		{ en: 'comfortable', vi: 'thoải mái', ipa: '/ˈkʌm.fə.tə.bəl/', pos: 'adjective', topic: 'Giao tiếp' },
		{ en: 'deadline', vi: 'hạn chót', ipa: '/ˈded.laɪn/', pos: 'noun', topic: 'Công việc' },
		{ en: 'recommend', vi: 'giới thiệu, đề xuất', ipa: '/ˌrek.əˈmend/', pos: 'verb', topic: 'Giao tiếp' },
		{ en: 'invite', vi: 'mời', ipa: '/ɪnˈvaɪt/', pos: 'verb', topic: 'Giao tiếp' },
		{ en: 'reliable', vi: 'đáng tin cậy', ipa: '/rɪˈlaɪ.ə.bəl/', pos: 'adjective', topic: 'Công việc' },
	],
	hard: [
		{ en: 'ambiguous', vi: 'mơ hồ, không rõ ràng', ipa: '/æmˈbɪɡ.ju.əs/', pos: 'adjective', topic: 'Giao tiếp' },
		{ en: 'meticulous', vi: 'tỉ mỉ, cẩn thận', ipa: '/məˈtɪk.jə.ləs/', pos: 'adjective', topic: 'Giao tiếp' },
		{ en: 'ephemeral', vi: 'phù du, ngắn ngủi', ipa: '/ɪˈfem.ər.əl/', pos: 'adjective', topic: 'Du lịch' },
		{ en: 'mitigate', vi: 'giảm nhẹ', ipa: '/ˈmɪt.ɪ.ɡeɪt/', pos: 'verb', topic: 'Giao tiếp' },
		{ en: 'substantiate', vi: 'chứng minh, xác thực', ipa: '/səbˈstæn.ʃi.eɪt/', pos: 'verb', topic: 'Giao tiếp' },
		{ en: 'pragmatic', vi: 'thực dụng, thực tế', ipa: '/præɡˈmæt.ɪk/', pos: 'adjective', topic: 'Giao tiếp' },
	],
}

const CUSTOM_KEY = 'kktv_custom_vocab'

// Đọc danh sách dán vào, mỗi dòng: "English - Tiếng Việt"
export function parseCustom(text) {
	const words = []
	const bad = []
	for (const raw of text.split(/\r?\n/)) {
		const line = raw.trim()
		if (!line) continue
		let m = line.match(/^(.+?)\s+[-–—:]\s+(.+)$/) || line.match(/^([^-–—:]+?)\s*[-–—:]\s*(.+)$/)
		if (!m) {
			bad.push(line)
			continue
		}
		words.push({ en: m[1].trim(), vi: m[2].trim(), ipa: '', pos: '', topic: 'Giao tiếp' })
	}
	return { words, bad }
}

export function loadCustom() {
	try {
		return JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]')
	} catch {
		return []
	}
}

export function saveCustom(words) {
	try {
		localStorage.setItem(CUSTOM_KEY, JSON.stringify(words))
	} catch {
		/* bỏ qua nếu bị chặn localStorage */
	}
}

// Từ bổ sung theo cấp độ: "english:nghĩa:loại từ:chủ đề"
const EXTRA = {
	easy: 'dog:con chó:noun:Gia đình|cat:con mèo:noun:Gia đình|milk:sữa:noun:Ẩm thực|rice:cơm, gạo:noun:Ẩm thực|school:trường học:noun:Công việc|teacher:giáo viên:noun:Công việc|family:gia đình:noun:Gia đình|mother:mẹ:noun:Gia đình|father:bố:noun:Gia đình|chair:cái ghế:noun:Gia đình|window:cửa sổ:noun:Gia đình|eat:ăn:verb:Ẩm thực|drink:uống:verb:Ẩm thực|sleep:ngủ:verb:Gia đình|read:đọc:verb:Công việc|write:viết:verb:Công việc|big:to, lớn:adjective:Du lịch|small:nhỏ:adjective:Du lịch|hot:nóng:adjective:Ẩm thực|cold:lạnh:adjective:Ẩm thực',
	medium: 'airport:sân bay:noun:Du lịch|luggage:hành lý:noun:Du lịch|ticket:vé:noun:Du lịch|meeting:cuộc họp:noun:Công việc|salary:tiền lương:noun:Công việc|colleague:đồng nghiệp:noun:Công việc|receipt:biên lai:noun:Ẩm thực|schedule:lịch trình:noun:Công việc|discount:giảm giá:noun:Ẩm thực|neighbor:hàng xóm:noun:Gia đình|cancel:huỷ bỏ:verb:Du lịch|improve:cải thiện:verb:Giao tiếp|decide:quyết định:verb:Công việc|explain:giải thích:verb:Công việc|prepare:chuẩn bị:verb:Công việc|arrive:đến nơi:verb:Du lịch|available:có sẵn:adjective:Du lịch|expensive:đắt đỏ:adjective:Ẩm thực|polite:lịch sự:adjective:Giao tiếp|crowded:đông đúc:adjective:Du lịch',
	hard: 'hypothesis:giả thuyết:noun:Công việc|phenomenon:hiện tượng:noun:Công việc|consensus:sự đồng thuận:noun:Công việc|criterion:tiêu chí:noun:Công việc|discrepancy:sự khác biệt, chênh lệch:noun:Công việc|paradigm:mô hình tư duy:noun:Công việc|implication:hàm ý, hệ quả:noun:Công việc|analyze:phân tích:verb:Công việc|allocate:phân bổ:verb:Công việc|advocate:ủng hộ, biện hộ:verb:Giao tiếp|deteriorate:xấu đi:verb:Giao tiếp|facilitate:tạo điều kiện:verb:Giao tiếp|undermine:làm suy yếu:verb:Giao tiếp|coherent:mạch lạc:adjective:Công việc|empirical:dựa trên thực nghiệm:adjective:Công việc|inevitable:không thể tránh khỏi:adjective:Giao tiếp|arbitrary:tuỳ tiện:adjective:Giao tiếp|comprehensive:toàn diện:adjective:Công việc|plausible:hợp lý:adjective:Công việc|resilient:kiên cường:adjective:Giao tiếp',
}
for (const [level, raw] of Object.entries(EXTRA)) {
	for (const item of raw.split('|')) {
		const [en, vi, pos, topic] = item.split(':')
		VOCAB[level].push({ en, vi, pos, topic: topic || 'Giao tiếp', ipa: '' })
	}
}
