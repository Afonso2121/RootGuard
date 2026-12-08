import gm from './GameManager.js';

export default class BootScene extends Phaser.Scene {
    constructor() {
        super('Boot');
    }

    preload() {
        this.load.image('server_room', '../images/server_room.png');
        this.load.image('main_room2', '../images/main_room2.png');
        this.load.spritesheet('clients', '../images/clients.png', {
            frameWidth: 200,
            frameHeight: 300,
        });
        this.load.spritesheet('technician', '../images/Technician.png', {
            frameWidth: 313,
            frameHeight: 313,
        });
        this.load.audio('alert', '../assets/audio/alert.wav');
        this.load.audio('key', '../assets/audio/key.wav');
        this.load.audio('success', '../assets/audio/success.wav');
        this.load.audio('fail', '../assets/audio/fail.wav');
        this.load.audio('melancholic', '../assets/audio/melancholic_walk.mp3');
        this.load.audio('run', '../assets/audio/run_as_fast_as_you_can.mp3');
    }

    create() {
        gm.sfx = (key, volume = 0.5) => this.sound.play(key, { volume });

        // O gestor de som é global ao jogo, por isso a música continua entre cenas.
        let music = null;
        gm.playMusic = (key, volume = 0.35) => {
            if (music?.key === key) return;
            music?.destroy();
            music = this.sound.add(key, { loop: true, volume });
            music.play();
        };
        this.scene.start('Menu');
    }
}
