const FRAME_W = 313;
const FRAME_H = 313;
const SPEED = 155;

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
        this.player.setScale(0.6);
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(140, 100);
        this.player.body.setOffset(87, 178);

        const dirs = { down: 0, up: 12 };
        for (const [name, start] of Object.entries(dirs)) {
            this.anims.create({
                key: `walk-${name}`,
                frames: this.anims.generateFrameNumbers('player', {
                    start,
                    end: start + 3,
                }),
                frameRate: 8,
                repeat: -1,
            });
        }
        this.anims.create({
            key: 'walk-left',
            frames: this.anims.generateFrameNumbers('player', {
                frames: [4, 5, 6, 5],
            }),
            frameRate: 6,
            repeat: -1,
        });
        this.anims.create({
            key: 'walk-right',
            frames: this.anims.generateFrameNumbers('player', {
                frames: [8, 9, 10, 9],
            }),
            frameRate: 6,
            repeat: -1,
        });
        this.facing = 'down';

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

        const vx = right - left;
        const vy = down - up;
        if (vx !== 0 || vy !== 0) {
            if (vy !== 0) this.facing = vy < 0 ? 'up' : 'down';
            else this.facing = vx < 0 ? 'left' : 'right';
            this.player.anims.play(`walk-${this.facing}`, true);
        } else {
            this.player.anims.stop();
            const idle = { down: 0, left: 4, right: 8, up: 12 };
            this.player.setFrame(idle[this.facing]);
        }
    }
}