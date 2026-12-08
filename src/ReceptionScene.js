import Player from './Player.js';
import gm, { MAX_QUEUE, STREAK_FOR_LIFE } from './GameManager.js';

const W = 1435;
const H = 1096;
const SPAWN = { x: 718, y: 868 }; // dentro da sala, mesmo em cima da porta de vidro
// Caixa de interação à frente do técnico (em px do jogo)
const REACH = { length: 140, width: 110 };
const CLIENT_SCALE = 0.5;
const CLIENT_H = 245 * CLIENT_SCALE;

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
        this.ending = false;
        gm.playMusic(gm.level.music);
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
        this.reachGfx = this.add.graphics().setDepth(50);

        this.scoreText = this.add
            .text(30, 20, '', {
                fontFamily: 'monospace',
                fontSize: '30px',
                color: '#ffffff',
                backgroundColor: '#000000aa',
                padding: { x: 14, y: 8 },
            })
            .setDepth(100);

        this.sprites = new Map();
        gm.current = null;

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

        this.messageText = this.add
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
            .setDepth(100)
            .setVisible(false);
        this.msgTimer = null;

        if (gm.message) {
            this.showMessage(gm.message);
            gm.message = '';
        }
    }

    showMessage(text, ms = 3000) {
        this.messageText.setText(text).setVisible(true);
        this.msgTimer?.remove();
        this.msgTimer = this.time.delayedCall(ms, () => this.messageText.setVisible(false));
    }

    syncClients() {
        for (const [id, sprite] of this.sprites) {
            if (!gm.queue.some((client) => client.id === id)) {
                this.tweens.killTweensOf(sprite.alert);
                Object.values(sprite).forEach((object) => object.destroy());
                this.sprites.delete(id);
            }
        }

        for (const client of gm.queue) {
            let sprite = this.sprites.get(client.id);
            if (!sprite) {
                sprite = this.createClient(client);
                this.sprites.set(client.id, sprite);
            }
            const fraction = Phaser.Math.Clamp(gm.timeLeft(client) / client.patience, 0, 1);
            sprite.bar.scaleX = fraction;
            sprite.bar.setFillStyle(fraction < 0.25 ? 0xff5555 : 0x00ff66);
        }
    }

    createClient(clientData) {
        const chair = CHAIRS[clientData.chair];
        const client = this.add
            .sprite(chair.x, chair.y, 'clients', clientData.frame)
            .setOrigin(0.5, 1)
            .setScale(CLIENT_SCALE)
            .setFlipX(chair.side === 'right');

        const alertX = chair.x + 30;
        const alertY = chair.y - CLIENT_H - 35;
        const alertColor = clientData.incident.type === 'nas_ransomware' ? 0xff7043 : 0xffd23f;
        const alertBg = this.add.circle(0, 0, 20, alertColor).setStrokeStyle(6, 0x000000);
        const alertMark = this.add
            .text(0, 0, '!', {
                fontFamily: 'monospace',
                fontSize: '38px',
                fontStyle: 'bold',
                color: '#000000',
            })
            .setOrigin(0.5);

        const alert = this.add.container(alertX, alertY, [alertBg, alertMark]).setDepth(20);
        this.tweens.add({
            targets: alert,
            y: alertY - 14,
            duration: 450,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        const barY = chair.y - CLIENT_H - 90;
        const barBg = this.add.rectangle(chair.x, barY, 90, 12, 0x000000).setDepth(20);
        const bar = this.add.rectangle(chair.x - 45, barY, 90, 12, 0x00ff66)
            .setOrigin(0, 0.5)
            .setDepth(21);

        return { client, alert, barBg, bar };
    }

    getReachBox() {
        const body = this.player.body;
        const { length, width } = REACH;
        switch (this.player.facing) {
            case 'left':
                return new Phaser.Geom.Rectangle(body.left - length, body.center.y - width / 2, length, width);
            case 'right':
                return new Phaser.Geom.Rectangle(body.right, body.center.y - width / 2, length, width);
            case 'up':
                return new Phaser.Geom.Rectangle(body.center.x - width / 2, body.top - length, width, length);
            default:
                return new Phaser.Geom.Rectangle(body.center.x - width / 2, body.bottom, width, length);
        }
    }

    nearestClient() {
        const box = this.getReachBox();
        const p = this.player.body.center;
        let best = null;
        let bestDistance = Infinity;

        for (const client of gm.queue) {
            const sprite = this.sprites.get(client.id);
            if (!sprite) continue;
            if (!Phaser.Geom.Intersects.RectangleToRectangle(box, sprite.client.getBounds())) continue;

            const distance = Phaser.Math.Distance.Between(p.x, p.y, sprite.client.x, sprite.client.y - 60);
            if (distance < bestDistance) {
                bestDistance = distance;
                best = client;
            }
        }
        return best;
    }

    update(time, delta) {
        if (this.ending) return;

        gm.tick(delta);
        if (gm.gameOver) {
            this.ending = true;
            this.scene.start('GameOver');
            return;
        }
        if (gm.levelComplete) {
            this.ending = true;
            this.scene.start('LevelComplete');
            return;
        }

        this.player.move();
        this.reachGfx.clear().lineStyle(2, 0x00ff66).strokeRectShape(this.getReachBox());
        this.syncClients();
        const goal = gm.level.goal ? `/${gm.level.goal.resolved}` : '';
        this.scoreText.setText(
            `Nível ${gm.level.id}   Vidas: ${Math.max(gm.lives, 0)}   ` +
            `Série: ${gm.streak % STREAK_FOR_LIFE}/${STREAK_FOR_LIFE}   Pontos: ${gm.score}   ` +
            `Resolvidos: ${gm.resolved}${goal}   Fila: ${gm.queue.length}/${MAX_QUEUE}`
        );

        const target = this.nearestClient();
        this.prompt.setVisible(!!target);
        if (target && Phaser.Input.Keyboard.JustDown(this.keyE)) {
            gm.startAttending(target);
            this.scene.start('ServerRoom');
        }
    }
}
