import Incident from './Incident.js';
import { MANUAL } from './manual.js';

const FRAME_W = 313;
const FRAME_H = 313;
const SPEED = 155;
const SPAWN = { x: 717, y: 1000 }; // corredor, por baixo da porta da sala
const START_LIVES = 3;
const INCIDENT_TIME = 45000;
// Retângulos de interação em coordenadas do cenário; ficam junto à frente dos objetos.
const ZONES = [
    { id: 'computer', label: 'Prime E para usar o terminal', rect: [220, 650, 230, 65] },
    { id: 'nas', label: 'Prime E para inspecionar a NAS', rect: [625, 640, 200, 65] },
    { id: 'book', label: 'Prime E para ler o manual', rect: [1025, 650, 160, 65] },
];
const BLOCKS = [
    // Retângulos [x, y, largura, altura] para paredes e mobília.
    // Paredes
    [0, 0, 1435, 385],
    [0, 0, 165, 1096],
    [1270, 0, 165, 1096],
    [0, 800, 630, 296],
    [795, 800, 640, 296],

    // Mobília
    [208, 478, 254, 184],
    [610, 370, 230, 290],
    [1023, 548, 164, 114],
    [1115, 385, 160, 45],
    [170, 725, 100, 75],
    [1170, 715, 105, 85],
];

export default class ServerRoomScene extends Phaser.Scene {
    constructor() {
        super('ServerRoom');
    }

    create() {
        this.add.image(0, 0, 'server_room').setOrigin(0);

        this.player = this.physics.add.sprite(SPAWN.x, SPAWN.y, 'player', 12);
        this.player.setScale(0.6);
        this.player.setCollideWorldBounds(true);
        // A hitbox fica nos pés para corresponder ao ponto de contacto com o cenário.
        this.player.body.setSize(140, 100);
        this.player.body.setOffset(87, 178);

        // Os retângulos invisíveis impedem o jogador de atravessar paredes e objetos.
        this.walls = this.physics.add.staticGroup();
        for (const [x, y, width, height] of BLOCKS) {
            const wall = this.add.rectangle(
                x + width / 2,
                y + height / 2,
                width,
                height,
                0xff0000,
                0
            );
            this.physics.add.existing(wall, true);
            this.walls.add(wall);
        }
        this.physics.add.collider(this.player, this.walls);

        // Zonas estáticas usadas apenas para detetar proximidade, sem bloquear o jogador.
        this.zones = ZONES.map((zoneData) => {
            const [x, y, width, height] = zoneData.rect;
            const zone = this.add.zone(
                x + width / 2,
                y + height / 2,
                width,
                height
            );
            this.physics.add.existing(zone, true);
            zone.interactId = zoneData.id;
            zone.label = zoneData.label;
            return zone;
        });

        this.keyE = this.input.keyboard.addKey('E');
        this.keyEsc = this.input.keyboard.addKey('ESC');
        this.activeZone = null;

        this.prompt = this.add
            .text(717, 1040, '', {
                fontFamily: 'monospace',
                fontSize: '28px',
                color: '#00ff66',
                backgroundColor: '#000000',
                padding: { x: 16, y: 8 },
            })
            .setOrigin(0.5)
            .setDepth(100)
            .setVisible(false);

        this.toast = this.add
            .text(717, 100, '', {
                fontFamily: 'monospace',
                fontSize: '28px',
                color: '#ffffff',
                backgroundColor: '#222244',
                padding: { x: 16, y: 8 },
            })
            .setOrigin(0.5)
            .setDepth(100)
            .setVisible(false);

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
        this.facing = 'up';

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,A,S,D');

        this.terminalOpen = false;
        this.manualOpen = false;
        this.lives = START_LIVES;
        this.score = 0;
        this.gameOver = false;
        this.startIncident();

        this.hud = this.add
            .text(30, 20, '', {
                fontFamily: 'monospace',
                fontSize: '30px',
                color: '#ffffff',
                backgroundColor: '#000000aa',
                padding: { x: 14, y: 8 },
            })
            .setDepth(100);
    }

    update(time, delta) {
        if (this.gameOver) return;

        this.timeLeft -= delta;
        if (this.timeLeft <= 0) {
            this.failIncident();
            return;
        }
        this.updateHud();

        // Mantém o técnico parado enquanto o manual está aberto, mas permite fechá-lo.
        if (this.manualOpen) {
            if (
                Phaser.Input.Keyboard.JustDown(this.keyE) ||
                Phaser.Input.Keyboard.JustDown(this.keyEsc)
            ) {
                this.closeManual();
            }
            return;
        }

        if (this.terminalOpen) return;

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

        // A interação é ativada quando a hitbox dos pés entra numa zona.
        this.activeZone =
            this.zones.find((zone) => this.physics.overlap(this.player, zone)) || null;

        if (this.activeZone) {
            this.prompt.setText(this.activeZone.label).setVisible(true);
            if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
                this.interact(this.activeZone.interactId);
            }
        } else {
            this.prompt.setVisible(false);
        }
    }

    interact(id) {
        if (id === 'computer') {
            this.openTerminal();
            return;
        }
        if (id === 'book') {
            this.openManual();
            return;
        }

        const messages = {
            nas: 'NAS (por implementar)',
        };
        console.log('Interação:', id);

        this.toast.setText(messages[id]).setVisible(true);
        this.time.delayedCall(1500, () => this.toast.setVisible(false));
    }

    openManual() {
        if (this.manualOpen) return;
        this.manualOpen = true;
        this.player.setVelocity(0);
        this.player.anims.stop();
        this.prompt.setVisible(false);

        // Constrói o conteúdo do manual a partir dos dados partilhados em manual.js.
        const sections = MANUAL.map((section) => `
            <h3 style="margin:14px 0 6px;color:#ffd23f;">${section.title}</h3>
            ${section.entries.map((entry) => `
                <div style="margin-bottom:8px;">
                    ${entry.cmd ? `<code style="color:#00ff66;background:#0a0f0a;padding:2px 6px;">${entry.cmd}</code><br>` : ''}
                    <span style="color:#d8d2c0;">${entry.desc}</span>
                </div>`).join('')}
        `).join('');

        const html = `
            <div style="width:760px;max-height:600px;overflow-y:auto;background:#2b2418;
                        border:4px solid #c9a24a;border-radius:8px;padding:20px 28px;
                        font-family:monospace;font-size:20px;">
                <h2 style="margin:0;color:#ffd23f;">Manual de Segurança</h2>
                <div style="color:#9a8f73;margin-bottom:4px;">E ou Esc para fechar</div>
                ${sections}
            </div>`;

        this.manualDom = this.add.dom(717, 548).createFromHTML(html).setDepth(200);
    }

    closeManual() {
        if (!this.manualOpen) return;
        this.manualDom.destroy();
        this.manualOpen = false;
    }

    openTerminal() {
        if (this.terminalOpen) return;
        this.terminalOpen = true;

        // Evita que as teclas escritas no terminal também controlem o técnico.
        this.player.setVelocity(0);
        this.player.anims.stop();
        this.input.keyboard.resetKeys();
        this.input.keyboard.enabled = false;
        this.prompt.setVisible(false);

        const html = `
            <div style="width:900px;background:#050805;border:3px solid #00ff66;border-radius:8px;
                        font-family:monospace;font-size:20px;color:#00ff66;padding:16px;">
                <div style="color:#888;margin-bottom:8px;">RootGuard Terminal — Esc para sair</div>
                <div id="out" style="height:300px;overflow-y:auto;white-space:pre-wrap;"></div>
                <div style="display:flex;margin-top:8px;">
                    <span>root@server:~#&nbsp;</span>
                    <input id="cmd" type="text" autocomplete="off" spellcheck="false"
                           style="flex:1;background:transparent;border:none;outline:none;
                                  color:#00ff66;font:inherit;caret-color:#00ff66;" />
                </div>
            </div>`;

        this.terminalDom = this.add.dom(717, 548).createFromHTML(html).setDepth(200);
        const node = this.terminalDom.node;
        const out = node.querySelector('#out');
        const input = node.querySelector('#cmd');
        this.termOut = out;
        this.termInput = input;
        out.textContent = this.incident.logLines.join('\n');

        input.addEventListener('keydown', (event) => {
            // Impede o Phaser de receber as teclas digitadas no campo de comando.
            event.stopPropagation();
            if (event.key === 'Escape') this.closeTerminal();
            if (event.key === 'Enter') {
                const command = input.value;
                input.value = '';
                this.runCommand(command);
            }
        });

        setTimeout(() => input.focus(), 50);
    }

    runCommand(raw) {
        const print = (text) => {
            this.termOut.textContent += `\n${text}`;
            this.termOut.scrollTop = this.termOut.scrollHeight;
        };

        print(`root@server:~# ${raw}`);

        if (raw.trim() === 'clear') {
            this.termOut.textContent = '';
            return;
        }

        // A classe Incident valida o comando sem executar iptables no computador.
        const result = this.incident.check(raw);
        print(result.message);

        if (result.status === 'success') {
            this.termInput.disabled = true;
            this.resolveIncident();
            this.time.delayedCall(1200, () => this.closeTerminal());
        }
    }

    startIncident() {
        this.incident = new Incident();
        this.timeLeft = INCIDENT_TIME;
    }

    resolveIncident() {
        const bonus = Math.round(this.timeLeft / 1000) * 10;
        this.score += 100 + bonus;
        this.startIncident();
    }

    failIncident() {
        this.lives--;
        this.closeTerminal();
        this.closeManual();

        if (this.lives <= 0) {
            this.endGame();
            return;
        }
        this.showToast('Tempo esgotado! O cliente abandonou. -1 vida');
        this.startIncident();
    }

    endGame() {
        this.gameOver = true;
        this.player.setVelocity(0);
        this.player.anims.stop();
        this.prompt.setVisible(false);
        this.showToast(`GAME OVER — Pontuação: ${this.score}`, 3000);
        this.time.delayedCall(3000, () => this.scene.restart());
    }

    showToast(text, ms = 2000) {
        this.toast.setText(text).setVisible(true);
        this.time.delayedCall(ms, () => this.toast.setVisible(false));
    }

    updateHud() {
        const secs = Math.ceil(this.timeLeft / 1000);
        this.hud.setText(`Vidas: ${this.lives}   Pontos: ${this.score}   Tempo: ${secs}s`);
        this.hud.setColor(secs <= 10 ? '#ff5555' : '#ffffff');
    }

    closeTerminal() {
        if (!this.terminalOpen) return;
        this.terminalDom.destroy();
        this.terminalOpen = false;
        this.input.keyboard.enabled = true;
        this.input.keyboard.resetKeys();
    }
}