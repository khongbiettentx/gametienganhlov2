// Độ tuổi của tướng theo cấp: thiếu niên 1-4, thanh niên 5-9, trưởng thành từ 10
import progress from './progress'

export const AGES = ['teen', 'adult'] // thanh niên dùng bộ ảnh gốc
export const currentAge = () => (progress.level() >= 10 ? 'adult' : progress.level() >= 5 ? 'young' : 'teen')
