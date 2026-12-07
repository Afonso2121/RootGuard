import BootScene from './BootScene.js';
import MenuScene from './MenuScene.js';
import ReceptionScene from './ReceptionScene.js';
import ServerRoomScene from './serverRoomScene.js';
import GameOverScene from './GameOverScene.js';
import LevelCompleteScene from './LevelCompleteScene.js';

new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    pixelArt: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 1435,
        height: 1096,
    },
    physics: {
        default: 'arcade',
        arcade: { debug: true }, // desligar no fim
    },
    // Necessário para apresentar o terminal e o manual como elementos HTML.
    dom: { createContainer: true },
    scene: [BootScene, MenuScene, ReceptionScene, ServerRoomScene, GameOverScene, LevelCompleteScene],
});