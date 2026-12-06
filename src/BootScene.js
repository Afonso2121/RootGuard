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
    }

    create() {
        this.scene.start('Reception');
    }
}
