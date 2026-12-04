import Incident from './Incident.js';

const FRAME_W = 313;
const FRAME_H = 313;
const SPEED = 155;
const ZONES = [
    { id: 'computer', label: 'Prime E para usar o terminal', rect: [220, 650, 230, 65] },
    { id: 'nas', label: 'Prime E para inspecionar a NAS', rect: [625, 640, 200, 65] },
    { id: 'book', label: 'Prime E para ler o manual', rect: [1025, 650, 160, 65] },
];
const BLOCKS = [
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
        this.facing = 'down';

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,A,S,D');

        this.terminalOpen = false;
        this.incident = new Incident();
    }

    update() {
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

        const messages = {
            nas: 'NAS (por implementar)',
            book: 'Manual (por implementar)',
        };
        console.log('Interação:', id);

        this.toast.setText(messages[id]).setVisible(true);
        this.time.delayedCall(1500, () => this.toast.setVisible(false));
    }

    openTerminal() {
        if (this.terminalOpen) return;
        this.terminalOpen = true;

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
        out.textContent = this.incident.logLines.join('\n');

        input.addEventListener('keydown', (event) => {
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

        const result = this.incident.check(raw);
        print(result.message);

        if (result.status === 'success') {
            this.time.delayedCall(1200, () => {
                this.incident = new Incident();
                this.closeTerminal();
            });
        }
    }

    closeTerminal() {
        if (!this.terminalOpen) return;
        this.terminalDom.destroy();
        this.terminalOpen = false;
        this.input.keyboard.enabled = true;
        this.input.keyboard.resetKeys();
    }
}