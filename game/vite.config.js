import fs from 'fs'
import path from 'path'
import { defineConfig } from 'vite'

function listPublicFiles(subDir, ext) {
	const dir = path.resolve(__dirname, 'public', subDir)
	if (!fs.existsSync(dir)) return []
	return fs
		.readdirSync(dir)
		.filter((f) => f.toLowerCase().endsWith(ext))
		.map((f) => f.slice(0, -ext.length))
}

export default defineConfig({
	base: './',
	plugins: [],
	define: {
		__PUBLIC_IMAGES__: JSON.stringify(listPublicFiles('images', '.webp')),
		__PUBLIC_POSES__: JSON.stringify(listPublicFiles('images/poses', '.webp')),
		__PUBLIC_SFX__: JSON.stringify(listPublicFiles('sfx', '.mp3')),
		__PUBLIC_VFX__: JSON.stringify(listPublicFiles('assets/vfx', '.png')),
	},
	server: {
		host: '0.0.0.0',
		port: 8000,
		watch: { ignored: ['**/dist/**', '**/*.zip', '**/public/sfx/**', '**/public/assets/video/**'] },
	},
	clearScreen: false,
	build: {
		chunkSizeWarningLimit: 1600,
		rollupOptions: {
			output: {
				manualChunks(id) {
					const norm = id.replace(/\\/g, '/')
					if (norm.includes('node_modules/phaser')) return 'vendor-phaser'
					if (norm.includes('node_modules/howler')) return 'vendor-audio'
				},
			},
		},
	},
})
