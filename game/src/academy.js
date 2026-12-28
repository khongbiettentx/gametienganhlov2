// Ngân hàng câu hỏi 4 kỹ năng (Listening, Speaking, Reading, Writing) & thống kê tiến độ Học Viện Cổ Ngữ
import progress from './progress'
import quests from './quests'

const KEY = 'kktv_academy_v1'

export const ACADEMY_LEVELS = [
	{ id: 'basic', label: 'Cơ bản (Luyện Khí)' },
	{ id: 'inter', label: 'Trung cấp (Trúc Cơ)' },
	{ id: 'adv', label: 'Nâng cao (Kim Đan)' },
]

export const ACADEMY_BANK = {
	listen: {
		basic: [
			{
				phrase: 'The ancient sword is on the stone table.',
				options: ['Thanh cổ kiếm nằm trên bàn đá.', 'Đệ tử đang chạy trong rừng trúc.', 'Cánh cổng sẽ đóng vào ban đêm.'],
				correct: 0,
				explain: '“ancient sword” = thanh cổ kiếm; “on the stone table” = trên bàn đá.',
			},
			{
				phrase: 'Listen to your master before entering the gate.',
				options: ['Hãy lắng nghe sư phụ trước khi bước vào cổng.', 'Hãy mang theo đèn lồng khi trời tối.', 'Đọc cuốn bí kíp này mỗi buổi sáng.'],
				correct: 0,
				explain: '“Listen to your master” = lắng nghe sư phụ; “before entering the gate” = trước khi vào cổng.',
			},
		],
		inter: [
			{
				phrase: 'Ancient words unlock the hidden power inside the temple.',
				options: ['Cổ ngữ mở khóa sức mạnh ẩn giấu bên trong ngôi đền.', 'Kẻ thù đang tụ tập ở chân núi tuyết.', 'Linh thạch giúp hồi phục sinh lực rất nhanh.'],
				correct: 0,
				explain: '“Ancient words” = Cổ ngữ; “unlock the hidden power” = mở khóa sức mạnh ẩn giấu.',
			},
			{
				phrase: 'Practice every day to strengthen your spirit and mind.',
				options: ['Luyện tập mỗi ngày để tăng cường tinh thần và tâm trí.', 'Nghỉ ngơi tại sơn môn sau khi đánh bại boss.', 'Giữ thanh kiếm bén nhọn trước trận chiến.'],
				correct: 0,
				explain: '“strengthen your spirit and mind” = tăng cường tinh thần và tâm trí.',
			},
		],
		adv: [
			{
				phrase: 'True wisdom comes from patience and consistent effort.',
				options: ['Trí tuệ đích thực đến từ sự kiên nhẫn và nỗ lực bền bỉ.', 'Sức mạnh tuyệt đối chỉ thuộc về người nhanh nhất.', 'Không ai có thể vượt qua trận pháp nếu thiếu linh khí.'],
				correct: 0,
				explain: '“patience” = sự kiên nhẫn; “consistent effort” = nỗ lực bền bỉ/đều đặn.',
			},
			{
				phrase: 'Only a calm warrior can parry a sudden strike.',
				options: ['Chỉ chiến binh điềm tĩnh mới có thể đỡ đòn đánh bất ngờ.', 'Ngọn lửa ma thuật thiêu rụi toàn bộ khu rừng.', 'Bí kíp cổ đại đã biến mất từ hàng trăm năm trước.'],
				correct: 0,
				explain: '“calm warrior” = chiến binh điềm tĩnh; “parry a sudden strike” = đỡ đòn đánh bất ngờ.',
			},
		],
	},
	speak: {
		basic: [
			{
				phrase: 'I am ready to learn ancient words.',
				vi: 'Tôi đã sẵn sàng học Cổ Ngữ.',
				situation: 'Khi Sư phụ hỏi bạn đã sẵn sàng nhập môn chưa, câu tiếng Anh nào phù hợp nhất?',
				choices: ['I am ready to learn ancient words.', 'The mountain is very cold.', 'Where is my dinner?'],
				correct: 0,
				explain: '“I am ready to…” dùng để nói mình đã sẵn sàng làm gì.',
			},
			{
				phrase: 'Thank you, Master, for your guidance.',
				vi: 'Cảm ơn Sư phụ đã chỉ dẫn.',
				situation: 'Khi nhận bí kíp từ Sư phụ, bạn nên nói câu nào?',
				choices: ['Thank you, Master, for your guidance.', 'Close the door right now.', 'I forgot my wooden sword.'],
				correct: 0,
				explain: '“Thank you ... for your guidance” = Cảm ơn vì sự chỉ dẫn.',
			},
		],
		inter: [
			{
				phrase: 'Could you explain this ancient scroll again?',
				vi: 'Ngài có thể giải thích lại cuộn bí kíp cổ này không?',
				situation: 'Khi chưa hiểu rõ một câu Cổ Ngữ trên bia đá, bạn hỏi Sư phụ thế nào cho lịch sự?',
				choices: ['Could you explain this ancient scroll again?', 'Give me all the spirit stones.', 'This scroll is too boring.'],
				correct: 0,
				explain: '“Could you explain ... again?” là cách hỏi lịch sự khi muốn được giảng lại.',
			},
			{
				phrase: 'I will protect the sect with my sword.',
				vi: 'Con sẽ bảo vệ tông môn bằng thanh kiếm của mình.',
				situation: 'Khi tuyên thệ bảo vệ Sơn Môn trước thử thách, câu nào đúng?',
				choices: ['I will protect the sect with my sword.', 'I am sleeping near the river.', 'The lantern is broken today.'],
				correct: 0,
				explain: '“protect the sect with my sword” = bảo vệ tông môn bằng thanh kiếm.',
			},
		],
		adv: [
			{
				phrase: 'Discipline and knowledge lead us to victory.',
				vi: 'Kỷ luật và tri thức dẫn dắt chúng ta tới chiến thắng.',
				situation: 'Chọn câu khẩu quyết khích lệ tinh thần đồng môn trước trận đấu boss:',
				choices: ['Discipline and knowledge lead us to victory.', 'Let us run away from the gate.', 'Nobody wants to practice today.'],
				correct: 0,
				explain: '“Discipline” = kỷ luật; “lead us to victory” = dẫn chúng ta tới chiến thắng.',
			},
			{
				phrase: 'Even a small step forward brings lasting progress.',
				vi: 'Dù chỉ một bước tiến nhỏ cũng mang lại tiến bộ bền vững.',
				situation: 'Chọn câu châm ngôn phù hợp về sự kiên trì tu luyện:',
				choices: ['Even a small step forward brings lasting progress.', 'Stop learning after one mistake.', 'Only luck matters in combat.'],
				correct: 0,
				explain: '“lasting progress” = tiến bộ bền vững/lâu dài.',
			},
		],
	},
	read: {
		basic: [
			{
				passage: 'Lina found a small glowing key beside the river. She used it to open an old wooden box. Inside, there was a map to the mountain temple.',
				vocab: 'glowing (phát sáng), beside (bên cạnh), temple (ngôi đền)',
				question: 'Lina tìm thấy chiếc chìa khóa ở đâu?',
				options: ['Beside the river (Bên bờ sông)', 'Inside the temple (Trong ngôi đền)', 'Under the mountain (Dưới ngọn núi)'],
				correct: 0,
				explain: 'Câu đầu tiên ghi rõ: “found a small glowing key beside the river”.',
			},
			{
				passage: 'Every morning at dawn, the swordsman practices near the stone lantern. He reads ten ancient words before training with his blade.',
				vocab: 'dawn (bình minh), lantern (đèn lồng), blade (lưỡi kiếm)',
				question: 'Kiếm khách làm gì trước khi luyện kiếm?',
				options: ['Đọc mười từ Cổ Ngữ', 'Ngủ đến trưa', 'Đi xuống núi mua đồ'],
				correct: 0,
				explain: 'Đoạn văn viết: “He reads ten ancient words before training with his blade.”',
			},
		],
		inter: [
			{
				passage: 'The ancient stele stands in the courtyard of Son Mon. Only disciples who understand the meaning of “resilient” can awaken its blue aura.',
				vocab: 'stele (bia đá), disciple (đệ tử), resilient (kiên cường)',
				question: 'Theo bí kíp, ai mới có thể đánh thức hào quang xanh của bia đá?',
				options: ['Đệ tử hiểu nghĩa của từ “resilient”', 'Bất kỳ ai chạm vào cổng', 'Chỉ các trưởng lão Ma Giáo'],
				correct: 0,
				explain: '“Only disciples who understand the meaning of resilient can awaken its blue aura.”',
			},
			{
				passage: 'When the dark boss gathers shadow energy, a calm defender must answer quickly to parry the strike and recover spirit health.',
				vocab: 'gather (tụ tập/tích tụ), defender (người phòng thủ), recover (hồi phục)',
				question: 'Người phòng thủ cần làm gì khi boss tụ hắc khí?',
				options: ['Trả lời nhanh để đỡ đòn và hồi phục', 'Đứng yên không làm gì', 'Bỏ chạy khỏi đấu trường'],
				correct: 0,
				explain: '“answer quickly to parry the strike and recover spirit health” = trả lời nhanh để đỡ đòn và hồi máu.',
			},
		],
		adv: [
			{
				passage: 'Legends say the Ancient Tongue was not meant for war alone. Scholars once used it to record medicine, astronomy, and peaceful treaties between sects.',
				vocab: 'scholars (học giả), astronomy (thiên văn học), treaty (hiệp ước)',
				question: 'Theo truyền thuyết, Cổ Ngữ từng được dùng vào những việc gì ngoài chiến đấu?',
				options: ['Ghi chép y thuật, thiên văn và hiệp ước hòa bình', 'Chỉ dùng để rèn binh khí', 'Dùng để triệu hồi quái vật'],
				correct: 0,
				explain: 'Đoạn văn liệt kê: “record medicine, astronomy, and peaceful treaties”.',
			},
			{
				passage: 'True mastery is not measured by how fast you swing a sword, but by how clearly you comprehend the words that guide your spirit.',
				vocab: 'mastery (sự tinh thông), measure (đo lường), comprehend (lĩnh hội/hiểu sâu)',
				question: 'Thông điệp chính của đoạn bí kíp là gì?',
				options: ['Sự tinh thông nằm ở việc hiểu thấu Cổ Ngữ dẫn dắt tinh thần', 'Chỉ cần vung kiếm thật nhanh là đủ', 'Không cần học từ vựng vẫn có thể mạnh'],
				correct: 0,
				explain: '“comprehend the words that guide your spirit” = hiểu thấu những lời dẫn dắt tinh thần.',
			},
		],
	},
	write: {
		basic: [
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “The _____ is very sharp.” (Thanh kiếm rất sắc bén.)',
				answer: 'sword',
				hint: 'Gợi ý: s _ _ _ d (nghĩa: thanh kiếm)',
				explain: '“sword” (danh từ) nghĩa là thanh kiếm. Câu đầy đủ: “The sword is very sharp.”',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “I _____ English every morning.” (Tôi học tiếng Anh mỗi sáng.)',
				answer: 'study',
				altAnswers: ['learn', 'practice'],
				hint: 'Gợi ý: study / learn / practice',
				explain: 'Có thể dùng “study”, “learn” hoặc “practice” để diễn đạt việc học/luyện tập.',
			},
		],
		inter: [
			{
				mode: 'order',
				prompt: 'Sắp xếp các từ sau thành câu hoàn chỉnh: [ gate / open / the / ancient / words ]',
				answer: 'ancient words open the gate',
				hint: 'Nghĩa: Cổ ngữ mở ra cánh cổng.',
				explain: 'Trật tự đúng (Chủ ngữ + Động từ + Tân ngữ): “Ancient words open the gate.”',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “He used a healing _____ to restore HP.” (Anh ấy dùng đan dược hồi máu.)',
				answer: 'pill',
				altAnswers: ['potion'],
				hint: 'Gợi ý: p _ _ l (viên đan)',
				explain: '“healing pill” = đan hồi máu (tương ứng vật phẩm Đan Hồi Máu trong game).',
			},
		],
		adv: [
			{
				mode: 'order',
				prompt: 'Sắp xếp thành câu hoàn chỉnh: [ knowledge / is / our / strongest / weapon ]',
				answer: 'knowledge is our strongest weapon',
				hint: 'Nghĩa: Tri thức là vũ khí mạnh nhất của chúng ta.',
				explain: 'Câu đúng: “Knowledge is our strongest weapon.”',
			},
			{
				mode: 'free',
				prompt: 'Viết 1 câu tiếng Anh có ít nhất 5 từ về mục tiêu luyện Cổ Ngữ của bạn (VD: “I practice English every day to become stronger.”).',
				minWords: 5,
				hint: 'Cần tối thiểu 5 từ tiếng Anh hoàn chỉnh.',
				explain: 'Hãy viết câu đủ Chủ ngữ + Động từ + Tân ngữ, ít nhất 5 từ tiếng Anh.',
			},
		],
	},
}

const todayStr = () => {
	const d = new Date()
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const prevDayStr = (day) => {
	const [y, m, d] = day.split('-').map(Number)
	const dt = new Date(y, m - 1, d)
	dt.setDate(dt.getDate() - 1)
	return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}

function defaultData() {
	return {
		streak: 0,
		lastStudyDate: '',
		dailyDay: '',
		dailyDone: [],
		skills: {
			listen: { done: 0, right: 0, total: 0 },
			speak: { done: 0, right: 0, total: 0 },
			read: { done: 0, right: 0, total: 0 },
			write: { done: 0, right: 0, total: 0 },
		},
	}
}

function load() {
	const base = defaultData()
	try {
		const raw = JSON.parse(localStorage.getItem(KEY) || '{}')
		const skills = { ...base.skills }
		for (const k of Object.keys(skills)) {
			if (raw.skills && raw.skills[k]) {
				skills[k] = {
					done: Number(raw.skills[k].done) || 0,
					right: Number(raw.skills[k].right) || 0,
					total: Number(raw.skills[k].total) || 0,
				}
			}
		}
		return {
			streak: Number(raw.streak) || 0,
			lastStudyDate: String(raw.lastStudyDate || ''),
			dailyDay: String(raw.dailyDay || ''),
			dailyDone: Array.isArray(raw.dailyDone) ? raw.dailyDone : [],
			skills,
		}
	} catch {
		return base
	}
}

let data = load()

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(data))
	} catch {
		/* bỏ qua nếu localStorage bị chặn */
	}
}

const academy = {
	getDailyDone() {
		const today = todayStr()
		if (data.dailyDay !== today) {
			data.dailyDay = today
			data.dailyDone = []
			save()
		}
		return data.dailyDone
	},

	recordAttempt(skillId, isCorrect) {
		const s = data.skills[skillId]
		if (!s) return
		s.total++
		if (isCorrect) s.right++
		save()
	},

	completeSkill(skillId) {
		const today = todayStr()
		const s = data.skills[skillId]
		if (s) s.done++

		// Cập nhật chuỗi ngày học liên tiếp (streak)
		if (data.lastStudyDate !== today) {
			data.streak = data.lastStudyDate === prevDayStr(today) ? data.streak + 1 : 1
			data.lastStudyDate = today
		}

		const doneList = this.getDailyDone()
		const firstToday = !doneList.includes(skillId)
		let xp = 10
		let coins = 5
		if (firstToday) {
			doneList.push(skillId)
			xp = 25
			coins = 20
		}
		progress.reward(xp, coins)
		quests.recordEvent('daily_done')
		save()
		return { firstToday, xp, coins, streak: data.streak }
	},

	getStats() {
		let totalRight = 0
		let totalAttempts = 0
		let totalDone = 0
		for (const s of Object.values(data.skills)) {
			totalRight += s.right
			totalAttempts += s.total
			totalDone += s.done
		}
		const accuracy = totalAttempts > 0 ? Math.round((totalRight / totalAttempts) * 100) : 0
		return {
			streak: data.streak,
			accuracy,
			totalDone,
			totalRight,
			totalAttempts,
			skills: data.skills,
			dailyDone: this.getDailyDone(),
		}
	},
}

export default academy
