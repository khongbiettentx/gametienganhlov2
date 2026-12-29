// Dữ liệu cốt truyện dùng chung cho 6 vùng: Banner mở vùng, Hội thoại chuyển sinh, Hội thoại gặp Boss & Kết thúc

export const ZONE_BANNERS = {
	lang_khoi_dau: {
		title: '🏡 LÀNG KHỞI ĐẦU',
		sub: 'Sân Võ Tân Thủ · Ruộng Guồng Nước · Sơn Trại — nơi hành trình Cổ Ngữ bắt đầu.',
	},
	son_mon: {
		title: '⛩ SƠN MÔN',
		sub: 'Nơi linh quang chuyển sinh khai mở — khởi đầu hành trình lĩnh hội Cổ Ngữ.',
	},
	truc_lam: {
		title: '🎋 TRÚC LÂM',
		sub: 'Rừng trúc mù sương vọng tiếng Cổ Ngữ, ẩn náu Trúc Yêu Vương nơi cuối suối.',
	},
	tang_kinh_cac: {
		title: '🌙 HỒ NGUYỆT',
		sub: 'Hồ trăng ngàn năm — nơi ánh đèn lồng soi sáng Thủy Cung cổ chìm dưới đáy nước.',
	},
	tuyet_son: {
		title: '❄️ TUYẾT SƠN',
		sub: 'Đỉnh băng vĩnh cửu, gió gào như vần thơ cổ — thử thách Thính Ngữ nơi đài hàn ngọc.',
	},
	ma_vuc: {
		title: '🔥 MA VỰC',
		sub: 'Biển dung nham đỏ thẫm rền vang ma khí — cửa ải sống còn trước khi phi thăng.',
	},
	thien_gioi: {
		title: '✨ THẦN GIỚI',
		sub: 'Đảo mây bạch ngọc và cầu ánh sáng — nơi Cổ Ngữ Thần Long canh giữ ấn ký tối thượng.',
	},
}

export const INTRO_REINCARNATION = [
	{
		speaker: 'Ký ức Chuyển Sinh',
		text: 'Một luồng linh quang chói lòa lóe lên giữa thế giới hiện đại… Khi mở mắt ra, ngươi thấy mình đang đứng trước cổng cổ tự giữa biển mây Sơn Môn.',
	},
	{
		speaker: 'Ký ức Chuyển Sinh',
		text: 'Kỳ lạ thay, những ký tự cổ xưa khắc trên bia đá nơi đây lại chính là tiếng Anh! Ở thế giới tu tiên này, người ta gọi nó là “Cổ Ngữ”.',
	},
	{
		speaker: 'Ký ức Chuyển Sinh',
		text: 'Ai lĩnh hội được Cổ Ngữ sẽ khai mở công pháp, phá giải phong ấn và tung ra kiếm khí vô song. Ngươi sở hữu thiên phú đọc hiểu Cổ Ngữ bẩm sinh!',
	},
	{
		speaker: 'Hệ thống Sơn Môn',
		text: 'Hãy gặp Sư phụ Sơn Môn (nhấn E hoặc Click) để nhận bí kíp và khám phá đủ các công trình tu luyện quanh sân!',
	},
]

export const BOSS_INTRO_DIALOGUES = {
	boss_trial: [
		{ speaker: 'Huyết Ma Hộ Pháp', text: 'Kẻ chuyển sinh kia! Dám bước lên Diễn Võ Trường thử sức với ta sao?' },
		{ speaker: 'Kiếm Khách', text: 'Cổ Ngữ trong tâm ta đã sáng rõ — hôm nay nhất định phá vỡ khiên ma của ngươi!' },
	],
	truc_lam: [
		{ speaker: 'Trúc Yêu Vương', text: 'Hừ… loài người dám vượt suối phá tan giấc ngủ của rừng trúc ngàn năm!' },
		{ speaker: 'Kiếm Khách', text: 'Ma khí từ ngươi đang làm héo úa Linh Thảo. Đứng lại tiếp chiêu!' },
	],
	tang_kinh_cac: [
		{ speaker: 'Tàng Kinh Hộ Pháp', text: 'Kẻ nào không đọc thông bí kíp Cổ Ngữ thì chớ mong mang chân kinh rời khỏi các!' },
		{ speaker: 'Kiếm Khách', text: 'Ta đến để giải phóng tri thức bị phong ấn — hãy để kiếm và Cổ Ngữ phân cao thấp!' },
	],
	tuyet_son: [
		{ speaker: 'Băng Long', text: 'Gió tuyết nơi đây sẽ nuốt chửng mọi thanh âm yếu ớt… Ngươi nghe rõ lời sấm băng chăng?' },
		{ speaker: 'Kiếm Khách', text: 'Dù hàn khí thấu xương, đôi tai Cổ Ngữ của ta vẫn nghe rõ từng chữ!' },
	],
	ma_vuc: [
		{ speaker: 'Ma Long', text: 'Bọn phàm nhân ngu muội! Chỉ cần vượt qua lửa Ma Vực này là ngươi sẽ hóa tro bụi!' },
		{ speaker: 'Kiếm Khách', text: 'Cổng Thiên Giới ngay phía sau ngươi — ngọn lửa của ngươi không thể ngăn bước ta!' },
	],
	thien_gioi: [
		{ speaker: 'Cổ Ngữ Thần Long', text: 'Xuất sắc lắm, người chuyển sinh… Hãy chứng minh ngươi xứng đáng kế thừa Ấn Ký Cổ Ngữ tối thượng!' },
		{ speaker: 'Kiếm Khách', text: 'Ta đã đi qua năm vùng trời đất. Đây là trận chiến cuối cùng để khai mở thiên đạo!' },
	],
}

export const BOSS_OUTRO_DIALOGUES = {
	boss_trial: [
		{ speaker: 'Huyết Ma Hộ Pháp', text: 'Khá lắm… Cổ Ngữ của ngươi quả thực sắc bén! Cứ tiến về Trúc Lâm thử sức tiếp.' },
	],
	truc_lam: [
		{ speaker: 'Trúc Yêu Vương', text: 'Linh khí rừng trúc đã thanh khiết trở lại… Hãy mang Trúc Linh tới Tàng Kinh Các tìm manh mối tiếp theo.' },
	],
	tang_kinh_cac: [
		{ speaker: 'Tàng Kinh Hộ Pháp', text: 'Ngươi đã lĩnh hội bí điển Cổ Ngữ! Con đường tới Tuyết Sơn đã mở rộng.' },
	],
	tuyet_son: [
		{ speaker: 'Băng Long', text: 'Đài Hàn Ngọc thừa nhận ngươi… Ma Vực rực lửa đang chờ phía Đông.' },
	],
	ma_vuc: [
		{ speaker: 'Ma Long', text: 'Không ngờ Ma Hỏa của ta bị Cổ Ngữ trấn áp… Hãy bước lên cầu ánh sáng tới Thiên Giới!' },
	],
	thien_gioi: [
		{ speaker: 'Cổ Ngữ Thần Long', text: 'Tuyệt vời! Ấn Ký Cổ Ngữ Tối Thượng nay thuộc về ngươi — ngươi đã hoàn thành đại chương Phi Thăng Cổ Ngữ!' },
		{ speaker: 'Kiếm Khách', text: 'Hành trình học hỏi Cổ Ngữ không có hồi kết. Ta sẽ tiếp tục tu luyện để vươn tới đỉnh cao mới!' },
	],
}
