// Dữ liệu Tướng (HEROES), 3 Boss vượt ải (ENEMIES) và Boss mẫu thử nghiệm (TRIAL_BOSS)
// Mỗi tướng có: 3 kỹ năng chủ động (skills), 2 kỹ năng bị động (passives) và 1 kỹ năng tối thượng (ultimate).

import { HERO_BALANCE } from './balance'

export const HEROES = [
	{
		id: 'hero_1',
		...HERO_BALANCE.hero_1,
		name: 'Kiếm Khách',
		desc: 'Cân bằng · Kiếm khí',
		image: 'images/hero_1.webp',
		flipX: false,
		hp: 100,
		attack: 22,
		critBonus: 14,
		skillName: 'Vạn Kiếm Quy Tông',
		vfxColor: '#5ec8ff',
		skills: [
			{ name: 'Song Kiếm Hợp Bích', fx: 'double-slash', element: 'phong', color: '#5ec8ff', style: 'melee', tag: 'CHỦ ĐỘNG 1 · PHONG' },
			{ name: 'Vạn Kiếm Quy Tông', fx: 'energy-disc', element: 'thuy_bang', color: '#7fe3ff', style: 'ranged', tag: 'CHỦ ĐỘNG 2 · THỦY/BĂNG' },
			{ name: 'Nhất Kiếm Đoạt Hồn', fx: 'dash-strike', element: 'loi', color: '#ffd34a', style: 'ultimate', tag: 'CHỦ ĐỘNG 3 · LÔI' },
		],
		passives: [
			{ id: 'crit_mind', name: 'Kiếm Tâm Thông Minh', desc: '+15% sát thương khi Crit' },
			{ id: 'ward_body', name: 'Linh Giáp Hộ Thể', desc: 'Hồi +4 HP khi Đỡ đòn (Parry)' },
		],
		ultimate: {
			name: 'Thiên Ngoại Phi Tiên',
			fx: 'heavy-cleave',
			extraFx: 'lightning-strike',
			element: 'loi',
			color: '#ffd34a',
			style: 'ultimate',
			tag: 'TỐI THƯỢNG!',
		},
	},
	{
		id: 'hero_2',
		...HERO_BALANCE.hero_2,
		name: 'Đạo Sĩ',
		desc: 'Máu cao · Bùa chú',
		image: 'images/hero_2.webp',
		flipX: false,
		hp: 140,
		attack: 18,
		critBonus: 12,
		skillName: 'Thái Cực Kiếm Pháp',
		vfxColor: '#ffd34a',
		skills: [
			{ name: 'Thái Cực Hộ Thể', fx: 'heal-aoe', element: 'thuy_bang', color: '#ffe680', style: 'aura', tag: 'CHỦ ĐỘNG 1' },
			{ name: 'Bát Quái Tru Tà Trận', fx: 'magic-circle-cast', element: 'loi', color: '#fff2b8', style: 'ground', tag: 'CHỦ ĐỘNG 2' },
			{ name: 'Cửu Tiêu Thần Lôi', fx: 'lightning-strike', element: 'loi', color: '#ffd34a', style: 'ultimate', tag: 'CHỦ ĐỘNG 3' },
		],
		passives: [
			{ id: 'taiji_vital', name: 'Thái Cực Dưỡng Khí', desc: '+15% hồi phục khi Parry' },
			{ id: 'ward_body', name: 'Hộ Thân Phù', desc: 'Hồi +3 HP khi Đỡ đòn' },
		],
		ultimate: {
			name: 'Cửu Tiêu Thần Lôi Trận',
			fx: 'lightning-strike',
			extraFx: 'holy-pillar',
			element: 'loi',
			color: '#ffd34a',
			style: 'ultimate',
			tag: 'TỐI THƯỢNG!',
		},
	},
	{
		id: 'hero_3',
		...HERO_BALANCE.hero_3,
		name: 'Nữ Hiệp',
		desc: 'Sát thương / Crit cao',
		image: 'images/hero_3.webp',
		flipX: false,
		hp: 85,
		attack: 26,
		critBonus: 22,
		skillName: 'Lăng Ba Vi Bộ',
		vfxColor: '#f078ff',
		skills: [
			{ name: 'Lăng Ba Vi Bộ', fx: 'leaf-storm', element: 'phong', color: '#ff8ce0', style: 'melee', tag: 'CHỦ ĐỘNG 1 · PHONG' },
			{ name: 'Liên Hoàn Đoản Kiếm', fx: 'dagger-flurry', element: 'phong', color: '#f078ff', style: 'flurry', tag: 'CHỦ ĐỘNG 2' },
			{ name: 'Hoa Vũ Tuyệt Sát', fx: 'crit-hit', element: 'hoa', color: '#ff66d9', style: 'ultimate', tag: 'CHỦ ĐỘNG 3' },
		],
		passives: [
			{ id: 'crit_mind', name: 'Ảnh Bộ Xuyên Tâm', desc: '+15% sát thương khi Crit' },
			{ id: 'agile_parry', name: 'Khinh Công Phản Kích', desc: 'Hồi +3 HP khi Đỡ đòn' },
		],
		ultimate: {
			name: 'Vạn Hoa Tuyệt Sát',
			fx: 'crit-hit',
			extraFx: 'leaf-storm',
			element: 'phong',
			color: '#ff66d9',
			style: 'ultimate',
			tag: 'TỐI THƯỢNG!',
		},
	},
	{
		id: 'hero_4',
		...HERO_BALANCE.hero_4,
		name: 'Pháp Sư Cổ Ngữ',
		desc: 'Phép diện rộng · Băng/Lôi',
		image: 'images/hero_4.webp',
		flipX: false,
		hp: 95,
		attack: 25,
		critBonus: 18,
		skillName: 'Hàn Băng Cổ Trận',
		vfxColor: '#b784ff',
		skills: [
			{ name: 'Cổ Ngữ Tinh Cầu', fx: 'energy-disc', element: 'thuy_bang', color: '#7fe3ff', style: 'ranged', tag: 'CHỦ ĐỘNG 1 · BĂNG' },
			{ name: 'Hàn Băng Cổ Trận', fx: 'magic-circle-cast', element: 'thuy_bang', color: '#b784ff', style: 'ground', tag: 'CHỦ ĐỘNG 2 · BĂNG' },
			{ name: 'Thiên Lôi Phá Ấn', fx: 'lightning-strike', element: 'loi', color: '#ffd34a', style: 'ultimate', tag: 'CHỦ ĐỘNG 3 · LÔI' },
		],
		passives: [
			{ id: 'crit_mind', name: 'Cổ Ngữ Cộng Hưởng', desc: '+15% sát thương khi Crit' },
			{ id: 'ward_body', name: 'Pháp Thuẫn Hộ Tâm', desc: 'Hồi +4 HP khi Đỡ đòn' },
		],
		ultimate: {
			name: 'Cửu Thiên Huyền Trận',
			fx: 'magic-circle-cast',
			extraFx: 'holy-pillar',
			element: 'loi',
			color: '#c792ff',
			style: 'ultimate',
			tag: 'TỐI THƯỢNG!',
		},
	},
	{
		id: 'hero_5',
		...HERO_BALANCE.hero_5,
		name: 'Ảnh Vệ',
		desc: 'Ám sát · Liên kích',
		image: 'images/hero_5.webp',
		flipX: false,
		hp: 90,
		attack: 27,
		critBonus: 24,
		skillName: 'U Ảnh Đoạt Mệnh',
		vfxColor: '#ff5268',
		skills: [
			{ name: 'Hắc Ảnh Đột Kích', fx: 'dash-strike', element: 'hoa', color: '#ff5268', style: 'melee', tag: 'CHỦ ĐỘNG 1 · HỎA' },
			{ name: 'Phi Đao Đoạt Hồn', fx: 'dagger-flurry', element: 'phong', color: '#ff8a9b', style: 'flurry', tag: 'CHỦ ĐỘNG 2 · PHONG' },
			{ name: 'Huyết Nguyệt Nhất Trảm', fx: 'heavy-cleave', element: 'hoa', color: '#ff3b5c', style: 'ultimate', tag: 'CHỦ ĐỘNG 3 · HỎA' },
		],
		passives: [
			{ id: 'crit_mind', name: 'Ám Ảnh Chí Mạng', desc: '+15% sát thương khi Crit' },
			{ id: 'agile_parry', name: 'Thân Pháp Ảnh Bộ', desc: 'Hồi +3 HP khi Đỡ đòn' },
		],
		ultimate: {
			name: 'Vô Ảnh Tuyệt Mệnh Trảm',
			fx: 'dash-strike',
			extraFx: 'crit-hit',
			element: 'hoa',
			color: '#ff3b5c',
			style: 'ultimate',
			tag: 'TỐI THƯỢNG!',
		},
	},
]

export const ENEMIES = [
	{
		id: 'enemy_1',
		stage: 1,
		name: 'Lâu La Ma Giáo',
		desc: 'Ải 1 — Dễ',
		image: 'images/enemy_1.webp',
		flipX: true, // ảnh gốc quay phải -> lật sang trái đối diện người chơi
		hp: 70,
		attack: 14,
		critBonus: 6,
		skillName: 'Huyết Đao Trảm',
		vfxColor: '#ff6666',
		skills: [
			{ name: 'Huyết Đao Trảm', fx: 'heavy-cleave', element: 'hoa', color: '#ff5c4a', style: 'melee', tag: 'MA ĐAO' },
			{ name: 'Liệt Hỏa Hoàn', fx: 'fire-ring', element: 'hoa', color: '#ff8a3a', style: 'ground', tag: 'HỎA TRẬN' },
		],
	},
	{
		id: 'enemy_2',
		stage: 2,
		name: 'Trưởng Lão Độc Cốc',
		desc: 'Ải 2 — Trung bình',
		image: 'images/enemy_2.webp',
		flipX: false, // ảnh gốc đã quay trái
		hp: 100,
		attack: 18,
		critBonus: 10,
		skillName: 'Độc Long Chưởng',
		vfxColor: '#7be34a',
		skills: [
			{ name: 'Độc Long Chưởng', fx: 'poison-cloud', element: 'doc', color: '#7be34a', style: 'ground', tag: 'ĐỘC CHƯỞNG' },
			{ name: 'U Minh Độc Bộc', fx: 'dark-explosion', element: 'doc', color: '#9c5cff', style: 'ground', tag: 'ÁM BỘC' },
		],
	},
	{
		id: 'enemy_3',
		stage: 3,
		name: 'Giáo Chủ Ma Giáo',
		desc: 'Ải 3 — Boss cuối',
		image: 'images/enemy_3.webp',
		flipX: false, // ảnh gốc đã quay trái
		hp: 145,
		attack: 24,
		critBonus: 14,
		skillName: 'Thiên Ma Giải Thể',
		vfxColor: '#c84aff',
		skills: [
			{ name: 'Ma Đao Phá Thiên', fx: 'heavy-cleave', element: 'hoa', color: '#d45cff', style: 'melee', tag: 'MA ĐAO' },
			{ name: 'Nghiệp Hỏa Cuồng Phong', fx: 'fire-tornado', element: 'hoa', color: '#ff6e2e', style: 'ground', tag: 'NGHIỆP HỎA' },
			{ name: 'Thiên Ma Giải Thể', fx: 'dark-explosion', element: 'loi', color: '#c84aff', style: 'ultimate', tag: 'MA TÔN!' },
		],
	},
]

// Boss mẫu cho ải thử nghiệm Giai đoạn 4 (tái sử dụng sprite Giáo Chủ Ma Giáo để đảm bảo đủ 6 pose)
export const TRIAL_BOSS = {
	id: 'enemy_3',
	stage: 1,
	isTrialBoss: true,
	name: 'Huyết Ma Hộ Pháp (Boss Mẫu)',
	desc: 'Ải Thử Nghiệm — Đa nguyên tố Hỏa / Thủy-Băng / Lôi / Độc',
	image: 'images/enemy_3.webp',
	flipX: false,
	hp: 120,
	attack: 16,
	critBonus: 12,
	skillName: 'Nghiệp Hỏa Cuồng Phong',
	vfxColor: '#ff6e2e',
	skills: [
		{ name: 'Liệt Hỏa Cuồng Phong', fx: 'fire-tornado', element: 'hoa', color: '#ff6e2e', style: 'ground', tag: 'HỎA' },
		{ name: 'Hàn Băng Ma Trận', fx: 'magic-circle-cast', element: 'thuy_bang', color: '#5ec8ff', style: 'ground', tag: 'THỦY/BĂNG' },
		{ name: 'U Minh Độc Chưởng', fx: 'poison-cloud', element: 'doc', color: '#7be34a', style: 'ground', tag: 'ĐỘC' },
		{ name: 'Thiên Lôi Ma Trảm', fx: 'lightning-strike', element: 'loi', color: '#ffd34a', style: 'ultimate', tag: 'LÔI!' },
	],
}

export function hexToInt(hex) {
	return parseInt(String(hex || '#ffffff').replace('#', ''), 16)
}
