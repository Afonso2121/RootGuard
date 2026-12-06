import Player from './Player.js';
import gm from './GameManager.js';

const W = 1435;
const H = 1096;
const SPAWN = { x: 718, y: 868 }; // dentro da sala, mesmo em cima da porta de vidro
const INTERACT_DIST = 170;
const CLIENT_SCALE = 0.5;
const CLIENT_HEIGHT = 122;

// x, y = base da cadeira; side indica o lado da sala.
const CHAIRS = [
    { x: 212, y: 500, side: 'left' },
    { x: 212, y: 672, side: 'left' },
    { x: 212, y: 834, side: 'left' },
    { x: 1222, y: 500, side: 'right' },
    { x: 1222, y: 672, side: 'right' },
    { x: 1222, y: 834, side: 'right' },
];

// [x, y, largura, altura]
const BLOCKS = [
    // Paredes
    [0, 0, 1435, 375], // parede de cima (inclui estante, quadro, máquinas e plantas)
    [0, 0, 137, 1096], // esquerda
    [1300, 0, 135, 1096], // direita
    [0, 964, 605, 132], // baixo, à esquerda da porta
    [830, 964, 605, 132], // baixo, à direita da porta

    // Mobília
    [505, 299, 426, 119], // balcão
    [159, 396, 94, 120], // cadeiras esquerda
    [159, 565, 94, 120],
    [159, 729, 94, 120],
    [1187, 396, 94, 120], // cadeiras direita
    [1187, 565, 94, 120],
    [1187, 729, 94, 120],
    [279, 535, 89, 177], // mesa esquerda (com planta)
    [1068, 535, 89, 177], // mesa direita
    [151, 853, 91, 113], // plantas dos cantos
    [1196, 853, 91, 113],
];

export default class ReceptionScene extends Phaser.Scene {
    constructor() {
        super('Reception');
    }

    create() {
        this.add.image(0, 0, 'main_room2').setOrigin(0).setDisplaySize(W, H);

        this.walls = this.physics.add.staticGroup();
        for (const [x, y, w, h] of BLOCKS) {
            const r = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0xff0000, 0);
            this.physics.add.existing(r, true);
            this.walls.add(r);
        }

        this.player = new Player(this, SPAWN.x, SPAWN.y, 'up');
        this.physics.add.collider(this.player, this.walls);
        this.player.setDepth(10);

        this.scoreText = this.add
            .text(30, 20, '', {
                fontFamily: 'monospace',
                fontSize: '30px',
                color: '#ffffff',
                backgroundColor: '#000000aa',
                padding: { x: 14, y: 8 },
            })
            .setDepth(100);

        this.client = null;
        this.alert = null;
        this.waiting = false;
        if (gm.client) {
            this.showClient();
        } else if (gm.clientDelayPending) {
            gm.clientDelayPending = false;
            this.scheduleClient();
        } else {
            gm.newClient();
            this.showClient();
        }

        this.keyE = this.input.keyboard.addKey('E');
        this.prompt = this.add
            .text(717, 1040, 'Prime E para atender o cliente', {
                fontFamily: 'monospace',
                fontSize: '28px',
                color: '#00ff66',
                backgroundColor: '#000000',
                padding: { x: 16, y: 8 },
            })
            .setOrigin(0.5)
            .setDepth(100)
            .setVisible(false);

        if (gm.message) {
            this.showMessage(gm.message);
            gm.message = '';
        }
    }

    showMessage(text, ms = 3000) {
        if (!this.msg) {
            this.msg = this.add
                .text(717, 100, '', {
                    fontFamily: 'monospace',
                    fontSize: '28px',
                    color: '#ffffff',
                    backgroundColor: '#222244',
                    padding: { x: 14, y: 8 },
                    align: 'center',
                    wordWrap: { width: 1100 },
                })
                .setOrigin(0.5)
                .setDepth(100);
        }
        this.msg.setText(text).setVisible(true);
        this.msgTimer?.remove();
        this.msgTimer = this.time.delayedCall(ms, () => this.msg.setVisible(false));
    }

    showClient() {
        const chair = CHAIRS[0];
        this.client = this.add
            .sprite(chair.x, chair.y, 'clients', gm.client.frame)
            .setOrigin(0.5, 1)
            .setScale(CLIENT_SCALE)
            .setFlipX(chair.side === 'right');

        const alertX = this.client.x;
        const alertY = this.client.y - CLIENT_HEIGHT - 35;
        const alertBg = this.add.circle(0, 0, 20, 0xffd23f).setStrokeStyle(6, 0x000000);
        const alertMark = this.add
            .text(0, 0, '!', {
                fontFamily: 'monospace',
                fontSize: '38px',
                fontStyle: 'bold',
                color: '#000000',
            })
            .setOrigin(0.5);

        this.alert = this.add.container(alertX, alertY, [alertBg, alertMark]).setDepth(20);
        this.tweens.add({
            targets: this.alert,
            y: alertY - 14,
            duration: 450,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
    }

    scheduleClient() {
        this.waiting = true;
        this.time.delayedCall(2000, () => {
            gm.newClient();
            this.showClient();
            this.waiting = false;
        });
    }

    update() {
        this.player.move();
        this.scoreText.setText(`Vidas: ${gm.lives}   Pontos: ${gm.score}`);

        if (!gm.client && !this.waiting) {
            this.waiting = true;
            if (this.client) {
                this.client.destroy();
                this.client = null;
            }
            if (this.alert) {
                this.tweens.killTweensOf(this.alert);
                this.alert.destroy();
                this.alert = null;
            }
            this.scheduleClient();
        }

        if (!this.client) return;

        const dist = Phaser.Math.Distance.Between(
            this.player.x, this.player.y,
            this.client.x, this.client.y - CLIENT_HEIGHT / 2
        );
        const near = dist < INTERACT_DIST;
        this.prompt.setVisible(near);

        if (near && Phaser.Input.Keyboard.JustDown(this.keyE)) {
            gm.current = gm.client;
            this.scene.start('ServerRoom');
        }
    }
}
