const FRAME_W = 313;
const FRAME_H = 313;
const SPEED = 140;

export default class ServerRoomScene extends Phaser.Scene {
    constructor() {
        super('ServerRoom');
    }

    preload() {
        this.load.image('server_room', '../images/server_room.png');
        this.load.spritesheet('player', '../images/Technician.png', {
            frameWidth: FRAME_W,
            frameHeight: FRAME_H,
        });
    }

    create() {
        this.add.image(0, 0, 'server_room').setOrigin(0);

        this.player = this.physics.add.sprite(400, 450, 'player', 0);
        this.player.setScale(0.5);
        this.player.setCollideWorldBounds(true);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,A,S,D');
    }

    update() {
        const left = this.cursors.left.isDown || this.wasd.A.isDown;
        const right = this.cursors.right.isDown || this.wasd.D.isDown;
        const up = this.cursors.up.isDown || this.wasd.W.isDown;
        const down = this.cursors.down.isDown || this.wasd.S.isDown;

        this.player.setVelocity(
            (right - left) * SPEED,
            (down - up) * SPEED
        );
        this.player.body.velocity.normalize().scale(SPEED);
    }
}