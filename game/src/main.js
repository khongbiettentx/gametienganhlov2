import Phaser from 'phaser'
import './styles/ui.css'

import BattleScene from './scenes/BattleScene'
import LangKhoiDauScene from './scenes/LangKhoiDauScene'
import SonMonPreviewScene from './scenes/SonMonPreviewScene'
import TrucLamScene from './scenes/TrucLamScene'
import TangKinhCacScene from './scenes/TangKinhCacScene'
import TuyetSonScene from './scenes/TuyetSonScene'
import MaVucScene from './scenes/MaVucScene'
import ThienGioiScene from './scenes/ThienGioiScene'
import InteriorScene from './scenes/InteriorScene'
import WildsScene from './scenes/WildsScene'
import { GAME_W, GAME_H } from './config'
import { registerPhaserGame } from './ui/modalManager'
import { registerGamePostPipelines } from './shaders/PostFXPipelines'

const config = {
	type: Phaser.AUTO,
	parent: 'app',
	width: GAME_W,
	height: GAME_H,
	backgroundColor: '#14161c',
	render: {
		roundPixels: true,
		antialias: true,
	},
	scale: {
		mode: Phaser.Scale.FIT,
		autoCenter: Phaser.Scale.CENTER_BOTH,
	},
	scene: [BattleScene, LangKhoiDauScene, SonMonPreviewScene, TrucLamScene, TangKinhCacScene, TuyetSonScene, MaVucScene, ThienGioiScene, InteriorScene, WildsScene],
}

const game = new Phaser.Game(config)
registerPhaserGame(game)
registerGamePostPipelines(game)

if (import.meta.env.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
	window.addEventListener('load', () => {
		navigator.serviceWorker.register('./sw.js').catch(() => {})
	})
}

export default game
