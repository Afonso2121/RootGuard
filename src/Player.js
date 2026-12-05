const SPEED = 155;
const SCALE = 0.6;
const IDLE = { down: 0, left: 4, right: 8, up: 12 };

export default class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, facing = 'down') {
        super(scene, x, y, 'technician', IDLE[facing]);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setScale(SCALE);
        this.setCollideWorldBounds(true);
        this.body.setSize(140, 100);
        this.body.setOffset(87, 178);

        this.facing = facing;
        this.cursors = scene.input.keyboard.createCursorKeys();
        this.wasd = scene.input.keyboard.addKeys('W,A,S,D');

        Player.createAnims(scene);
    }

    static createAnims(scene) {
        if (scene.anims.exists('walk-down')) return;
        const make = (key, frames, rate) =>
            scene.anims.create({
                key,
                frames: scene.anims.generateFrameNumbers('technician', { frames }),
                frameRate: rate,
                repeat: -1,
            });
        make('walk-down', [0, 1, 2, 3], 8);
        make('walk-up', [12, 13, 14, 15], 8);
        make('walk-left', [4, 5, 6, 5], 6);
        make('walk-right', [8, 9, 10, 9], 6);
    }

    move() {
        const left = this.cursors.left.isDown || this.wasd.A.isDown;
        const right = this.cursors.right.isDown || this.wasd.D.isDown;
        const up = this.cursors.up.isDown || this.wasd.W.isDown;
        const down = this.cursors.down.isDown || this.wasd.S.isDown;

        const vx = right - left;
        const vy = down - up;
        this.setVelocity(vx * SPEED, vy * SPEED);
        this.body.velocity.normalize().scale(SPEED);

        if (vx !== 0 || vy !== 0) {
            if (vy !== 0) this.facing = vy < 0 ? 'up' : 'down';
            else this.facing = vx < 0 ? 'left' : 'right';
            this.anims.play(`walk-${this.facing}`, true);
        } else {
            this.anims.stop();
            this.setFrame(IDLE[this.facing]);
        }
    }
}
