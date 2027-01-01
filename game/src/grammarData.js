// Bí Kíp Ngữ Pháp Cổ Ngữ (8 chuyên đề cốt lõi A1 -> B2 × 3 bài luyện = 24 bài, thuần JS — không import DOM/Phaser)

export const GRAMMAR_TOPICS = [
	{
		id: 'present_simple',
		title: 'Hiện Tại Đơn (Present Simple)',
		cefr: 'A1',
		formula: 'S + V(s/es) + O · Do/Does + S + V?',
		tip: 'Dùng cho thói quen, sự thật hiển nhiên. Chủ ngữ số ít (he/she/it) thêm -s/-es sau động từ.',
		examples: [
			{ en: 'She drinks warm tea every morning.', vi: 'Cô ấy uống trà ấm mỗi sáng.' },
			{ en: 'The master teaches ancient words.', vi: 'Sư phụ dạy Cổ Ngữ.' },
		],
		drills: [
			{ prompt: 'He ___ the bamboo forest every dawn.', options: ['walk', 'walks', 'walking'], correct: 1, explain: 'Chủ ngữ “He” ngôi 3 số ít → thêm -s: “walks”.' },
			{ prompt: '___ you study English before battle?', options: ['Do', 'Does', 'Is'], correct: 0, explain: 'Chủ ngữ “you” đi với trợ động từ “Do”.' },
			{ prompt: 'Water ___ beside the village bridge.', options: ['flow', 'flows', 'flowed'], correct: 1, explain: '“Water” không đếm được (coi như số ít) → “flows”.' },
		],
	},
	{
		id: 'past_simple',
		title: 'Quá Khứ Đơn (Past Simple)',
		cefr: 'A1–A2',
		formula: 'S + V2/V-ed + O · Did + S + V?',
		tip: 'Diễn tả hành động đã xảy ra và kết thúc trong quá khứ (yesterday, last week, ago).',
		examples: [
			{ en: 'We crossed the wooden bridge yesterday.', vi: 'Hôm qua chúng ta đã qua cầu gỗ.' },
			{ en: 'The hero found a hidden scroll.', vi: 'Vị anh hùng đã tìm thấy một cuộn sách ẩn.' },
		],
		drills: [
			{ prompt: 'Yesterday, she ___ three spirit herbs.', options: ['gather', 'gathered', 'gathers'], correct: 1, explain: 'Có “Yesterday” → quá khứ đơn: “gathered”.' },
			{ prompt: 'Did the disciples ___ early this morning?', options: ['arrive', 'arrived', 'arriving'], correct: 0, explain: 'Sau trợ động từ “Did”, động từ trở về nguyên mẫu “arrive”.' },
			{ prompt: 'He ___ a glowing sword inside the cave.', options: ['see', 'saw', 'seen'], correct: 1, explain: 'Quá khứ bất quy tắc của “see” là “saw”.' },
		],
	},
	{
		id: 'prepositions',
		title: 'Giới Từ Thời Gian & Nơi Chốn (in / on / at)',
		cefr: 'A1–A2',
		formula: 'in (tháng/năm/phòng) · on (ngày/bề mặt) · at (giờ/điểm)',
		tip: 'Mẹo nhớ nhanh: in = rộng/bên trong, on = ngày/trên mặt, at = giờ cụ thể/một điểm.',
		examples: [
			{ en: 'Meet me at the gate at noon.', vi: 'Gặp ta ở cổng vào lúc trưa.' },
			{ en: 'The sword rests on the stone table.', vi: 'Thanh kiếm nằm trên bàn đá.' },
		],
		drills: [
			{ prompt: 'Training begins ___ 6:00 AM.', options: ['in', 'on', 'at'], correct: 2, explain: 'Trước giờ cụ thể luôn dùng “at”.' },
			{ prompt: 'The ancient book is ___ the wooden shelf.', options: ['on', 'at', 'to'], correct: 0, explain: 'Nằm trên bề mặt kệ sách → “on”.' },
			{ prompt: 'Snow falls heavily ___ winter.', options: ['in', 'on', 'at'], correct: 0, explain: 'Trước mùa/tháng/năm dùng “in”.' },
		],
	},
	{
		id: 'comparatives',
		title: 'So Sánh Hơn & So Sánh Nhất',
		cefr: 'A2',
		formula: 'Ngắn: adj-er / the adj-est · Dài: more / the most + adj',
		tip: 'Lưu ý bất quy tắc: good → better → the best; bad → worse → the worst.',
		examples: [
			{ en: 'This blade is sharper than the old one.', vi: 'Lưỡi kiếm này sắc hơn thanh cũ.' },
			{ en: 'Patience is the most powerful virtue.', vi: 'Kiên nhẫn là đức tính mạnh mẽ nhất.' },
		],
		drills: [
			{ prompt: 'The Dragon is ___ than the stone golem.', options: ['strong', 'stronger', 'strongest'], correct: 1, explain: 'Có “than” → so sánh hơn: “stronger”.' },
			{ prompt: 'She is the ___ scholar in the sect.', options: ['wise', 'wiser', 'wisest'], correct: 2, explain: 'Có “the ... in the sect” → so sánh nhất: “wisest”.' },
			{ prompt: 'Daily practice is ___ than cramming.', options: ['good', 'better', 'best'], correct: 1, explain: 'So sánh hơn của “good” là “better”.' },
		],
	},
	{
		id: 'present_perfect',
		title: 'Hiện Tại Hoàn Thành (Present Perfect)',
		cefr: 'B1',
		formula: 'S + have/has + V3/V-ed',
		tip: 'Nhấn mạnh kinh nghiệm hoặc kết quả kéo dài tới hiện tại (already, just, yet, since, for).',
		examples: [
			{ en: 'I have mastered thirty new words.', vi: 'Tôi đã thành thạo ba mươi từ mới.' },
			{ en: 'She has guarded the temple since dawn.', vi: 'Cô ấy đã canh giữ ngôi đền từ rạng sáng.' },
		],
		drills: [
			{ prompt: 'We ___ already unlocked the secret gate.', options: ['have', 'has', 'did'], correct: 0, explain: '“We” đi với “have” + V3 (“unlocked”).' },
			{ prompt: 'He has lived on Snow Peak ___ five years.', options: ['since', 'for', 'ago'], correct: 1, explain: 'Trước khoảng thời gian (“five years”) dùng “for”.' },
			{ prompt: 'Have you ever ___ a golden dragon?', options: ['see', 'saw', 'seen'], correct: 2, explain: 'Sau “Have you ever” dùng quá khứ phân từ V3: “seen”.' },
		],
	},
	{
		id: 'modals',
		title: 'Động Từ Khuyết Thiếu (must / should / might)',
		cefr: 'B1',
		formula: 'S + must / should / might + V (nguyên mẫu)',
		tip: 'must = bắt buộc · should = lời khuyên · might = khả năng không chắc chắn.',
		examples: [
			{ en: 'You should review due cards daily.', vi: 'Bạn nên ôn các thẻ đến hạn mỗi ngày.' },
			{ en: 'Disciples must respect the elders.', vi: 'Đệ tử phải tôn kính các trưởng lão.' },
		],
		drills: [
			{ prompt: 'The bridge is slippery, so you ___ walk carefully.', options: ['should', 'might', 'did'], correct: 0, explain: 'Đưa ra lời khuyên an toàn → “should”.' },
			{ prompt: 'It ___ snow tonight, so bring a warm cloak.', options: ['must', 'might', 'can'], correct: 1, explain: 'Dự đoán khả năng chưa chắc chắn → “might”.' },
			{ prompt: 'You must ___ calm during the boss fight.', options: ['stay', 'stays', 'staying'], correct: 0, explain: 'Sau modal verb luôn là động từ nguyên mẫu “stay”.' },
		],
	},
	{
		id: 'conditionals',
		title: 'Câu Điều Kiện Loại 1 & 2',
		cefr: 'B1–B2',
		formula: 'Loại 1: If + V(hiện tại), will + V · Loại 2: If + V2/were, would + V',
		tip: 'Loại 1 nói điều có thật/có thể xảy ra; Loại 2 giả định trái với hiện tại.',
		examples: [
			{ en: 'If you practice daily, you will speak fluently.', vi: 'Nếu luyện mỗi ngày, bạn sẽ nói trôi chảy.' },
			{ en: 'If I had wings, I would fly over Moon Lake.', vi: 'Nếu có cánh, tôi sẽ bay qua Hồ Nguyệt.' },
		],
		drills: [
			{ prompt: 'If we break the shield, the boss ___ stunned.', options: ['will be', 'would be', 'was'], correct: 0, explain: 'Điều kiện loại 1 (có thật trong trận) → “will be”.' },
			{ prompt: 'If I ___ a master, I would teach every villager.', options: ['am', 'were', 'will be'], correct: 1, explain: 'Điều kiện loại 2 giả định → dùng “were”.' },
			{ prompt: 'If she ___ early, she will catch the boat.', options: ['arrives', 'arrived', 'will arrive'], correct: 0, explain: 'Mệnh đề If loại 1 chia hiện tại đơn “arrives”.' },
		],
	},
	{
		id: 'passive_voice',
		title: 'Câu Bị Động (Passive Voice)',
		cefr: 'B2',
		formula: 'S + be + V3/V-ed (+ by O)',
		tip: 'Dùng khi muốn nhấn mạnh đối tượng chịu tác động hơn là người thực hiện hành động.',
		examples: [
			{ en: 'The ancient scroll was hidden inside the vault.', vi: 'Cuộn sách cổ đã được giấu trong mật thất.' },
			{ en: 'Rare blades are forged at the eastern camp.', vi: 'Những lưỡi kiếm hiếm được rèn ở trại phía đông.' },
		],
		drills: [
			{ prompt: 'The barrier ___ maintained by two wardens.', options: ['is', 'are', 'be'], correct: 0, explain: '“The barrier” số ít → “is maintained”.' },
			{ prompt: 'These runes were ___ centuries ago.', options: ['carve', 'carved', 'carving'], correct: 1, explain: 'Bị động quá khứ: “were” + V3 (“carved”).' },
			{ prompt: 'The treaty ___ signed before sunset.', options: ['will be', 'will', 'has'], correct: 0, explain: 'Bị động tương lai: “will be” + V3 (“signed”).' },
		],
	},
]

export function getGrammarTopic(topicId) {
	return GRAMMAR_TOPICS.find((t) => t.id === topicId) || null
}

export function checkGrammarAnswer(topicId, drillIdx, choiceIdx) {
	const topic = getGrammarTopic(topicId)
	const drill = topic?.drills?.[drillIdx]
	if (!drill) return { ok: false, explain: '' }
	return { ok: choiceIdx === drill.correct, correct: drill.correct, explain: drill.explain || '' }
}
