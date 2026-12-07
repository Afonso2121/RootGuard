import gm from './GameManager.js';

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super('Menu');
    }

    create() {
        this.add.image(0, 0, 'main_room2').setOrigin(0).setDisplaySize(1435, 1096);
        this.add.rectangle(0, 0, 1435, 1096, 0x000000, 0.82).setOrigin(0);

        const base = { fontFamily: 'monospace', color: '#ffffff' };

        this.add
            .text(717, 150, 'ROOTGUARD', {
                ...base,
                fontSize: '110px',
                fontStyle: 'bold',
                color: '#00e5ff',
            })
            .setOrigin(0.5);
        this.add
            .text(717, 250, 'Cybersecurity Services', {
                ...base,
                fontSize: '34px',
                color: '#9a8f73',
            })
            .setOrigin(0.5);

        const instructions = [
            'OBJETIVO',
            'Atende os clientes da fila, resolve os incidentes de segurança',
            'e não deixes ninguém desistir. Sobrevive o máximo de tempo possível!',
            '',
            'CONTROLOS',
            'Setas ou WASD  mover o técnico',
            'E              atender o cliente / interagir',
            'Esc            fechar terminal, manual ou painel',
            '',
            'DICAS',
            '• Vira-te para o cliente e prime E para o atender',
            '• Computador: terminal de firewall   Livro: manual   NAS: ransomware',
            '• Três incidentes seguidos recuperam uma vida',
        ].join('\n');

        this.add
            .text(717, 560, instructions, {
                ...base,
                fontSize: '26px',
                lineSpacing: 10,
                align: 'left',
            })
            .setOrigin(0.5);

        const start = this.add
            .text(717, 920, 'Prime ENTER para jogar', {
                ...base,
                fontSize: '44px',
                color: '#00ff66',
            })
            .setOrigin(0.5);

        this.tweens.add({
            targets: start,
            alpha: 0.25,
            duration: 600,
            yoyo: true,
            repeat: -1,
        });

        this.input.keyboard.once('keydown-ENTER', () => {
            gm.reset();
            this.scene.start('Reception');
        });
    }
}
