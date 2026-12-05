import Player from './Player.js';

const W = 1435;
const H = 1096;
const SPAWN = { x: 717, y: 800 };
const BLOCKS = [];

export default class ReceptionScene extends Phaser.Scene {
    constructor() {
        super('Reception');
    }

    create() {
        this.add.image(0, 0, 'main_room').setOrigin(0).setDisplaySize(W, H);

        this.walls = this.physics.add.staticGroup();
        for (const [x, y, w, h] of BLOCKS) {
            const r = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0xff0000, 0);
            this.physics.add.existing(r, true);
            this.walls.add(r);
        }

        this.player = new Player(this, SPAWN.x, SPAWN.y, 'up');
        this.physics.add.collider(this.player, this.walls);
    }

    update() {
        this.player.move();
    }
}
