import { MANUAL, NAS_FEEDBACK } from './manual.js';
import Player from './Player.js';
import Terminal from './Terminal.js';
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
// Atalhos do terminal: preenchem o comando e deixam o cursor no IP ou na porta.
const SHORTCUTS = {
    a: { before: 'iptables -A INPUT -s ', after: ' -j DROP' },
    p: { before: 'iptables -A INPUT -p tcp --dport ', after: ' -j DROP' },
};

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
        this.sideManualDom = null;
        this.manualOpen = false;
        this.nasOpen = false;
        this.exitArmed = false;
        this.nasKeys = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'].map((key) =>
            this.input.keyboard.addKey(key)
        );
        this.keyTab = this.input.keyboard.addKey('TAB');
        this.keyUp = this.input.keyboard.addKey('UP');
        this.keyDown = this.input.keyboard.addKey('DOWN');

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
            this.closeNas();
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

        if (this.nasOpen) {
            if (
                Phaser.Input.Keyboard.JustDown(this.keyE) ||
                Phaser.Input.Keyboard.JustDown(this.keyEsc)
            ) {
                this.closeNas();
                return;
            }
            if (Phaser.Input.Keyboard.JustDown(this.keyTab)) this.toggleSideManual('NAS');
            if (Phaser.Input.Keyboard.JustDown(this.keyUp)) this.scrollSideManual(-80);
            if (Phaser.Input.Keyboard.JustDown(this.keyDown)) this.scrollSideManual(80);
            this.nasKeys.forEach((key, index) => {
                if (Phaser.Input.Keyboard.JustDown(key)) this.chooseNas(index);
            });
            return;
        }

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
        if (id === 'nas') {
            if (this.incident.type === 'nas_ransomware') {
                this.openNas();
                return;
            }
            this.toast.setText('A NAS está a funcionar normalmente.').setVisible(true);
            this.time.delayedCall(1500, () => this.toast.setVisible(false));
            return;
        }

        console.log('Interação:', id);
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

        const html = this.buildManualHtml(824, 600, 20, 'E ou Esc para fechar');
        this.manualDom = this.add.dom(717, 548).createFromHTML(html).setDepth(200);
    }

    buildManualHtml(width, maxHeight, fontSize, hint) {
        const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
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

        return `
            <div style="position:relative;box-sizing:border-box;width:${width}px;max-height:${maxHeight}px;overflow-y:auto;
                        background:#2b2418;border:4px solid #c9a24a;border-radius:8px;padding:20px 28px;
                        font-family:monospace;font-size:${fontSize}px;">
                <h2 style="margin:0;color:#ffd23f;">Manual de Segurança</h2>
                <div style="color:#9a8f73;margin-bottom:4px;">${hint}</div>
                ${sections}
            </div>`;
    }

    openSideManual(focusTitle) {
        if (this.sideManualDom) return;
        const html = this.buildManualHtml(560, 590, 18, 'Tab: fechar · ↑ ↓: percorrer');
        this.sideManualDom = this.add.dom(1108, 548).createFromHTML(html).setDepth(200);
        if (focusTitle) this.scrollSideManualTo(focusTitle);
    }

    closeSideManual() {
        if (!this.sideManualDom) return;
        this.sideManualDom.destroy();
        this.sideManualDom = null;
    }

    toggleSideManual(focusTitle) {
        if (this.sideManualDom) this.closeSideManual();
        else this.openSideManual(focusTitle);
    }

    // Salta para a secção do manual cujo título contém o texto indicado.
    scrollSideManualTo(text) {
        const box = this.sideManualDom.node.firstElementChild;
        const title = [...box.querySelectorAll('h3')].find((h) =>
            h.textContent.toUpperCase().includes(text.toUpperCase())
        );
        if (title) box.scrollTop = title.offsetTop - 10;
    }

    scrollSideManual(dy) {
        if (this.sideManualDom) {
            this.sideManualDom.node.firstElementChild.scrollTop += dy;
        }
    }

    openNas() {
        if (this.nasOpen) return;
        this.nasOpen = true;
        this.player.setVelocity(0);
        this.player.anims.stop();
        this.prompt.setVisible(false);

        const html = `
            <div style="box-sizing:border-box;width:700px;background:#1a1010;border:4px solid #ff7043;border-radius:8px;
                        padding:20px 28px;font-family:monospace;font-size:22px;color:#d8d2c0;">
                <h2 style="margin:0 0 4px;color:#ff7043;">NAS — Ransomware em curso</h2>
                <div style="color:#9a8f73;margin-bottom:10px;">Teclas 1 a 6 para escolher · Tab: manual · E ou Esc para fechar</div>
                <div id="nasbody"></div>
            </div>`;

        this.nasDom = this.add.dom(428, 548).createFromHTML(html).setDepth(200);
        this.nasBody = this.nasDom.node.querySelector('#nasbody');
        this.openSideManual('NAS');
        this.renderNas();
    }

    renderNas(message = '', bad = false) {
        const incident = this.incident;
        const done = incident.nasSteps.slice(0, incident.nasProgress);
        const step = Math.min(incident.nasProgress + 1, incident.nasSteps.length);
        const rows = incident.nasOptions
            .map((option, index) => {
                const isDone = done.includes(option.id);
                return `<div style="margin:8px 0;${isDone ? 'color:#00ff66;' : ''}">
                    <span style="color:#ffd23f;">[${index + 1}]</span> ${isDone ? '✔ ' : ''}${option.label}</div>`;
            })
            .join('');

        const color = bad ? '#ff5555' : '#00ff66';
        this.nasBody.innerHTML = `
            <div style="color:#9a8f73;margin-bottom:8px;">Partilha ${incident.share} — passo ${step} de ${incident.nasSteps.length}</div>
            ${rows}
            <div style="margin-top:14px;min-height:64px;font-weight:bold;font-size:24px;color:${color};">${message}</div>`;
    }

    chooseNas(index) {
        const incident = this.incident;
        const option = incident.nasOptions[index];
        if (incident.nasSteps.slice(0, incident.nasProgress).includes(option.id)) return;

        const result = incident.nasPick(option.id);
        console.log('NAS:', option.id, result.status);
        if (result.status === 'wrong') {
            gm.penalty(5000);
            const hint = NAS_FEEDBACK[option.id] || 'Ação certa, mas na ordem errada. Consulta o manual.';
            this.renderNas(`✘ ${hint} (-5 s)`, true);

            const box = this.nasDom.node.firstElementChild;
            box.style.borderColor = '#ff0000';
            this.time.delayedCall(300, () => {
                if (this.nasOpen) box.style.borderColor = '#ff7043';
            });
            return;
        }

        if (result.status === 'done') {
            this.renderNas('✔ Ransomware contido! Partilha segura.');
            this.leaving = true;
            gm.solve();
            this.time.delayedCall(1200, () => {
                this.closeNas();
                this.scene.start('Reception');
            });
            return;
        }

        this.renderNas('✔ Passo concluído.');
    }

    closeNas() {
        if (!this.nasOpen) return;
        this.nasDom.destroy();
        this.closeSideManual();
        this.nasOpen = false;
    }

    expel() {
        this.leaving = true;
        this.closeTerminal();
        this.closeManual();
        this.closeNas();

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
            <div style="box-sizing:border-box;width:760px;background:#050805;border:3px solid #00ff66;border-radius:8px;
                        font-family:monospace;font-size:18px;color:#00ff66;padding:16px;">
                <div style="color:#888;margin-bottom:8px;">RootGuard Terminal — A: IP · P: porta · Tab: manual · Esc: sair</div>
                <div id="out" style="height:460px;overflow-y:auto;white-space:pre-wrap;"></div>
                <div style="display:flex;margin-top:8px;">
                    <span>root@server:~#&nbsp;</span>
                    <input id="cmd" type="text" autocomplete="off" spellcheck="false"
                           style="flex:1;background:transparent;border:none;outline:none;
                                  color:#00ff66;font:inherit;caret-color:#00ff66;" />
                </div>
            </div>`;

        this.terminalDom = this.add.dom(428, 548).createFromHTML(html).setDepth(200);
        const node = this.terminalDom.node;
        const out = node.querySelector('#out');
        const input = node.querySelector('#cmd');
        this.termOut = out;
        this.termInput = input;
        this.terminal = new Terminal(this.incident);
        out.textContent = this.terminal.getInitialText();

        input.addEventListener('keydown', (event) => {
            // Impede o Phaser de receber as teclas digitadas no campo de comando.
            event.stopPropagation();
            const shortcut = SHORTCUTS[event.key.toLowerCase()];
            if (input.value === '' && shortcut) {
                event.preventDefault();
                input.value = shortcut.before + shortcut.after;
                input.setSelectionRange(shortcut.before.length, shortcut.before.length);
                return;
            }
            if (event.key === 'Tab') {
                event.preventDefault();
                this.toggleSideManual();
                return;
            }
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                this.scrollSideManual(event.key === 'ArrowDown' ? 80 : -80);
                return;
            }
            if (event.key.length === 1 || event.key === 'Backspace') {
                this.sound.play('key', { volume: 0.3 });
            }
            if (event.key === 'Escape') this.closeTerminal();
            if (event.key === 'Enter') {
                const command = input.value;
                input.value = '';
                this.submitTerminalCommand(command);
            }
        });

        this.openSideManual();
        setTimeout(() => input.focus(), 50);
    }

    submitTerminalCommand(raw) {
        const response = this.terminal.execute(raw);
        if (response.status === 'clear') {
            this.termOut.textContent = response.text;
            return;
        }

        this.termOut.textContent += `\n${response.text}`;
        this.termOut.scrollTop = this.termOut.scrollHeight;

        if (response.status === 'wrong_ip' || response.status === 'wrong_port') {
            gm.penalty(5000);
        } else if (response.status !== 'success') {
            gm.sfx?.('fail');
        }

        if (response.status === 'success') {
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
        this.closeSideManual();
        this.terminalOpen = false;
        this.input.keyboard.enabled = true;
        this.input.keyboard.resetKeys();
    }
}