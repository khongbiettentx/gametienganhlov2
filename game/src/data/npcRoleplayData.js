// Kịch bản Hội Thoại NPC Rẽ Nhánh Tiếng Anh (10 tình huống kiểu Wagotabi — thuần JS, không import Phaser/DOM)

export const NPC_ROLEPLAY_SCENARIOS = [
	{
		id: 'rp_tea_vendor',
		npcKeys: ['tea_vendor'],
		situation: 'Gọi một tách trà ấm tại quán trà ven đường:',
		npcEn: 'Welcome! What would you like to drink today?',
		npcVi: 'Chào mừng! Hôm nay bạn muốn uống gì?',
		enWord: { en: 'order', ipa: '/ˈɔːrdər/', vi: 'gọi món / đặt hàng' },
		choices: [
			{ en: 'May I have a cup of warm tea, please?', vi: 'Cho tôi một tách trà ấm nhé?', ok: true, reply: 'Lịch sự lắm! Trà nóng đây, thưởng thức nhé!', reward: { coins: 15, xp: 20 } },
			{ en: 'Where is the dark cave?', vi: 'Hang động tối ở đâu?', ok: false, reply: 'Chà, quán ta chỉ bán trà thôi — thử gọi đồ uống xem sao!' },
			{ en: 'Close the wooden door.', vi: 'Đóng cánh cửa gỗ lại.', ok: false, reply: 'Haha, trời đẹp thế này sao lại đóng cửa?' },
		],
	},
	{
		id: 'rp_soup_chef',
		npcKeys: ['soup_chef'],
		situation: 'Hỏi giá một tô phở nóng tại phố chợ:',
		npcEn: 'Hot soup is ready! Do you want a bowl?',
		npcVi: 'Phở nóng xong rồi! Bạn có muốn một tô không?',
		enWord: { en: 'price', ipa: '/praɪs/', vi: 'giá cả' },
		choices: [
			{ en: 'Yes! How much is one bowl?', vi: 'Vâng! Một tô bao nhiêu tiền vậy?', ok: true, reply: 'Quá chuẩn! Giảm giá đặc biệt cho vị khách giỏi Cổ Ngữ!', reward: { coins: 15, xp: 20 } },
			{ en: 'My sword is blue.', vi: 'Thanh kiếm của tôi màu xanh.', ok: false, reply: 'Kiếm đẹp đấy, nhưng bạn định hỏi giá tô phở mà!' },
			{ en: 'The moon is falling.', vi: 'Mặt trăng đang rơi.', ok: false, reply: 'Ối, đừng làm ta giật mình rơi mất cái muôi!' },
		],
	},
	{
		id: 'rp_blacksmith',
		npcKeys: ['blacksmith'],
		situation: 'Nhờ thợ rèn kiểm tra và mài sắc thanh kiếm:',
		npcEn: 'Show me your weapon. How can I help you?',
		npcVi: 'Cho ta xem vũ khí của bạn. Ta giúp gì được?',
		enWord: { en: 'sharpen', ipa: '/ˈʃɑːrpən/', vi: 'mài sắc' },
		choices: [
			{ en: 'Could you sharpen my sword, please?', vi: 'Ông có thể mài sắc thanh kiếm của tôi không?', ok: true, reply: 'Hảo kiếm! Ta mài sáng loáng ngay đây!', reward: { coins: 18, xp: 22 } },
			{ en: 'I want to buy two apples.', vi: 'Tôi muốn mua hai quả táo.', ok: false, reply: 'Ở đây chỉ có lửa và thép, không bán táo đâu!' },
			{ en: 'Sleep near the river.', vi: 'Ngủ cạnh dòng sông.', ok: false, reply: 'Muốn nhờ rèn kiếm thì hãy dùng từ “sharpen” nhé.' },
		],
	},
	{
		id: 'rp_herbalist',
		npcKeys: ['herbalist'],
		situation: 'Hỏi mua thảo dược hồi phục trước khi vào rừng sâu:',
		npcEn: 'Many warriors enter the bamboo grove. What do you need?',
		npcVi: 'Nhiều chiến binh vào rừng trúc. Bạn cần gì?',
		enWord: { en: 'remedy', ipa: '/ˈremədi/', vi: 'bài thuốc / phương thuốc' },
		choices: [
			{ en: 'I need a healing remedy for the journey.', vi: 'Tôi cần thuốc hồi phục cho chuyến đi.', ok: true, reply: 'Thông minh lắm! Mang theo thảo dược này cho yên tâm.', reward: { coins: 18, xp: 22 } },
			{ en: 'Open the window now.', vi: 'Mở cửa sổ ngay.', ok: false, reply: 'Ta đang ở ngoài trời mà bạn ơi!' },
			{ en: 'Look at that tall tree.', vi: 'Nhìn cái cây cao kia.', ok: false, reply: 'Cây đẹp đấy, nhưng bạn nên hỏi mua “remedy” nhé.' },
		],
	},
	{
		id: 'rp_fisherman',
		npcKeys: ['fisherman'],
		situation: 'Hỏi đường qua cầu gỗ bên kia sông:',
		npcEn: 'Quiet by the water today. Are you lost?',
		npcVi: 'Hôm nay bên sông yên tĩnh quá. Bạn bị lạc à?',
		enWord: { en: 'direction', ipa: '/dəˈrekʃən/', vi: 'phương hướng / chỉ đường' },
		choices: [
			{ en: 'Which way is the bridge across the river?', vi: 'Đường nào ra cầu bắc qua sông vậy?', ok: true, reply: 'Cứ đi thẳng lối đá phía Nam là thấy ngay cây cầu!', reward: { coins: 16, xp: 20 } },
			{ en: 'I hate warm soup.', vi: 'Tôi ghét súp nóng.', ok: false, reply: 'Hôm nay trời mát, không ăn súp cũng không sao...' },
			{ en: 'Please paint my roof.', vi: 'Làm ơn sơn mái nhà tôi.', ok: false, reply: 'Lão chỉ biết câu cá và chỉ đường thôi!' },
		],
	},
	{
		id: 'rp_calligrapher',
		npcKeys: ['calligrapher'],
		situation: 'Mời học giả giải thích ý nghĩa một cuộn cổ thư:',
		npcEn: 'This old scroll is difficult to read.',
		npcVi: 'Cuộn sách cổ này thật khó đọc.',
		enWord: { en: 'explain', ipa: '/ɪkˈspleɪn/', vi: 'giải thích' },
		choices: [
			{ en: 'Could you explain this ancient sentence?', vi: 'Ngài có thể giải thích câu cổ ngữ này không?', ok: true, reply: 'Rất hiếu học! Nghe ta giảng từng chữ nhé.', reward: { coins: 20, xp: 25 } },
			{ en: 'Jump into the lake.', vi: 'Nhảy xuống hồ đi.', ok: false, reply: 'Sách bị ướt hết mất!' },
			{ en: 'My shoes are wet.', vi: 'Giày tôi bị ướt.', ok: false, reply: 'Hãy hỏi “Could you explain...?” khi cần giải thích nhé!' },
		],
	},
	{
		id: 'rp_farmer',
		npcKeys: ['farmer'],
		situation: 'Chào hỏi và đề nghị phụ giúp mùa thu hoạch:',
		npcEn: 'The harvest is huge this season!',
		npcVi: 'Mùa gặt năm nay bội thu quá!',
		enWord: { en: 'harvest', ipa: '/ˈhɑːrvɪst/', vi: 'vụ thu hoạch' },
		choices: [
			{ en: 'Can I help you with the harvest?', vi: 'Tôi có thể giúp bác thu hoạch không?', ok: true, reply: 'Cảm ơn cháu nhiều! Người tốt bụng luôn được quý mến.', reward: { coins: 16, xp: 20 } },
			{ en: 'Why is the sky purple?', vi: 'Sao bầu trời màu tím?', ok: false, reply: 'Trời xanh thế này mà cháu!' },
			{ en: 'Hide under the bridge.', vi: 'Trốn dưới gầm cầu đi.', ok: false, reply: 'Đâu có mưa đâu mà trốn!' },
		],
	},
	{
		id: 'rp_martial',
		npcKeys: ['martial'],
		situation: 'Chào đồng môn trước khi bước vào sân tập:',
		npcEn: 'Care to practice a friendly duel with me?',
		npcVi: 'Muốn giao lưu luyện kiếm một hiệp không?',
		enWord: { en: 'practice', ipa: '/ˈpræktɪs/', vi: 'luyện tập' },
		choices: [
			{ en: 'Sure! Let us practice together.', vi: 'Được chứ! Chúng ta cùng luyện tập nào.', ok: true, reply: 'Khí thế tốt lắm! Luyện công cùng nhau tiến bộ rất nhanh.', reward: { coins: 16, xp: 20 } },
			{ en: 'Where is my pillow?', vi: 'Cái gối của tôi ở đâu?', ok: false, reply: 'Sân tập chứ đâu phải phòng ngủ!' },
			{ en: 'Count to one hundred.', vi: 'Đếm tới một trăm đi.', ok: false, reply: 'Haha, ta chỉ muốn rủ luyện kiếm thôi!' },
		],
	},
	{
		id: 'rp_chess_elder',
		npcKeys: ['chess_elder'],
		situation: 'Chấp nhận lời mời đánh cờ một cách lịch sự:',
		npcEn: 'Would you care to play a calm game of chess?',
		npcVi: 'Đạo hữu có muốn chơi một ván cờ tĩnh tâm không?',
		enWord: { en: 'patience', ipa: '/ˈpeɪʃəns/', vi: 'sự kiên nhẫn' },
		choices: [
			{ en: 'I would love to! Chess builds patience.', vi: 'Tôi rất sẵn lòng! Chơi cờ rèn sự kiên nhẫn.', ok: true, reply: 'Lời hay! Ngồi xuống nhâm nhi nước cờ đầu tiên nào.', reward: { coins: 20, xp: 25 } },
			{ en: 'Give me your hat.', vi: 'Đưa cái mũ của ông đây.', ok: false, reply: 'Ơ hay, mũ này lão đội mấy chục năm rồi!' },
			{ en: 'The forest is loud.', vi: 'Khu rừng ồn quá.', ok: false, reply: 'Gió trúc thổi nhẹ nhàng mà!' },
		],
	},
	{
		id: 'rp_celestial_vendor',
		npcKeys: ['celestial_vendor'],
		situation: 'Cảm ơn tiên nữ vì món quà linh dược quý:',
		npcEn: 'Here is a blessing elixir for the final trial.',
		npcVi: 'Đây là bình linh dược chúc phúc cho trận cuối.',
		enWord: { en: 'grateful', ipa: '/ˈɡreɪtfəl/', vi: 'biết ơn' },
		choices: [
			{ en: 'Thank you! I am truly grateful.', vi: 'Cảm ơn! Tôi thực sự rất biết ơn.', ok: true, reply: 'Lòng biết ơn giúp linh khí của bạn thêm thuần khiết!', reward: { coins: 24, xp: 30 } },
			{ en: 'It looks very dusty.', vi: 'Trông nó đầy bụi.', ok: false, reply: 'Linh dược tiên cung lúc nào cũng tinh khiết mà!' },
			{ en: 'Turn off the stars.', vi: 'Tắt các ngôi sao đi.', ok: false, reply: 'Sao trời đâu có công tắc để tắt!' },
		],
	},
]

export function getRoleplayForNpc(npcId = '', v3Key = '') {
	const idLow = String(npcId || '').toLowerCase()
	const keyLow = String(v3Key || '').toLowerCase()
	return (
		NPC_ROLEPLAY_SCENARIOS.find((sc) =>
			sc.npcKeys.some((k) => k === keyLow || idLow.includes(k))
		) || null
	)
}
