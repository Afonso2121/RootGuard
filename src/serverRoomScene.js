import { MANUAL } from './manual.js';
import Player from './Player.js';
import gm from './GameManager.js';

const SPAWN = { x: 717, y: 1000 }; // corredor, por baixo da porta da sala
// Retângulos de interação em coordenadas do cenário; ficam junto à frente dos objetos.
const ZONES = [
    { id: 'computer', label: 'Prime E para usar o terminal', rect: [220, 650, 230, 65] },
    { id: 'nas', label: 'Prime E para inspecionar a NAS', rect: [625, 640, 200, 65] },
    { id: 'book', label: 'Prime E para ler o manual', rect: [1025, 650, 160, 65] },
    { id: 'exit', label: 'Prime E para desistir do cliente', rect: [630, 1040, 165, 56] },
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
        console.log(
            'teclado:',
            this.input.keyboard.enabled,
            '| terminal:',
            this.terminalOpen,
            '| manual:',
            this.manualOpen,
            '| leaving:',
            this.leaving
        );
        this.input.keyboard.enabled = true;
        this.input.keyboard.resetKeys();
        this.leaving = false;
        this.terminalOpen = false;
        this.manualOpen = false;
        this.exitArmed = false;

        if (!gm.current) {
            this.scene.start('Reception');
            return;
        }

        this.add.image(0, 0, 'server_room').setOrigin(0);

        this.player = new Player(this, SPAWN.x, SPAWN.y, 'up');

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

        this.incident = gm.current.incident;

        this.hudText = this.add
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
        if (this.leaving) return;

        const left = gm.tick(delta);
        if (gm.gameOver) {
            this.leaving = true;
            this.closeTerminal();
            this.closeManual();
            this.scene.start('GameOver');
            return;
        }

        if (left.includes(gm.current)) {
            this.expel();
            return;
        }

        const secs = Math.ceil(gm.timeLeft() / 1000);
        this.hudText
            .setText(`Vidas: ${gm.lives}   Pontos: ${gm.score}   Tempo: ${secs}s`)
            .setColor(secs <= 10 ? '#ff5555' : '#ffffff');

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

        this.player.move();

        // A interação é ativada quando a hitbox dos pés entra numa zona.
        const zone = this.zones.find((item) => this.physics.overlap(this.player, item));
        this.activeZone = zone || null;

        if (zone) {
            const text =
                zone.interactId === 'exit' && this.exitArmed
                    ? 'Prime E outra vez para confirmar: o cliente vai-se embora e perdes 1 vida'
                    : zone.label;
            this.prompt.setText(text).setVisible(true);
            if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
                this.interact(zone.interactId);
            }
        } else {
            this.prompt.setVisible(false);
            this.exitArmed = false;
        }
    }

    interact(id) {
        if (id === 'exit') return this.tryGiveUp();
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

    tryGiveUp() {
        if (!this.exitArmed) {
            this.exitArmed = true;
            return;
        }
        this.leaving = true;
        gm.giveUp();
        gm.message = 'Desististe do cliente. -1 vida';
        this.scene.start('Reception');
    }

    openManual() {
        if (this.manualOpen) return;
        this.manualOpen = true;
        this.player.setVelocity(0);
        this.player.anims.stop();
        this.prompt.setVisible(false);

        // Converte caracteres reservados em texto visível no HTML.
        const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        // Constrói o conteúdo do manual a partir dos dados partilhados em manual.js.
        const sections = MANUAL.map(
            (section) => `
                <h3 style="margin:14px 0 6px;color:#ffd23f;">${esc(section.title)}</h3>
                ${section.entries
                    .map(
                        (entry) => `
                    <div style="margin-bottom:8px;">
                        ${entry.cmd ? `<code style="color:#00ff66;background:#0a0f0a;padding:2px 6px;">${esc(entry.cmd)}</code><br>` : ''}
                        <span style="color:#d8d2c0;">${esc(entry.desc)}</span>
                    </div>`
                    )
                    .join('')}`
        ).join('');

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

    expel() {
        this.leaving = true;
        this.closeTerminal();
        this.closeManual();

        gm.current = null;
        gm.message = 'Tempo esgotado! O cliente abandonou e foste expulso da sala. -1 vida';
        this.scene.start('Reception');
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
            this.leaving = true;
            this.termInput.disabled = true;
            gm.solve();
            this.time.delayedCall(1200, () => {
                this.closeTerminal();
                this.scene.start('Reception');
            });
        }
    }

    showToast(text, ms = 2000) {
        this.toast.setText(text).setVisible(true);
        this.time.delayedCall(ms, () => this.toast.setVisible(false));
    }

    closeTerminal() {
        if (!this.terminalOpen) return;
        this.terminalDom.destroy();
        this.terminalOpen = false;
        this.input.keyboard.enabled = true;
        this.input.keyboard.resetKeys();
    }
}