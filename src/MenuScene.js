import gm from './GameManager.js';

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super('Menu');
    }

    create() {
        gm.playMusic('melancholic');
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

        const objective = [
            'OBJETIVO',
            'Atende os clientes da fila, resolve os incidentes de segurança',
            'e não deixes ninguém desistir. Sobrevive o máximo de tempo possível!',
        ].join('\n');

        const controls = [
            'CONTROLOS',
            'Setas / WASD  mover o técnico',
            'E             atender / interagir',
            'E, E (porta)  desistir do cliente',
            'E ou Esc      fechar manual ou NAS',
            '',
            'NO TERMINAL',
            'Enter         executar o comando',
            'A             regra para bloquear IP',
            'P             regra para bloquear porta',
            'Tab           mostrar/esconder manual',
            '↑ ↓           percorrer o manual',
            'clear         limpar o ecrã',
            'Esc           sair do terminal',
            '',
            'NA NAS',
            '1 a 6         escolher uma ação',
        ].join('\n');

        const tips = [
            'DICAS',
            '• Vira-te para o cliente e prime E',
            '  para o levar à sala dos servidores.',
            '• Computador: terminal de firewall',
            '  Livro: manual   NAS: ransomware',
            '• O atacante é o IP que se repete',
            '  nos registos com FALHOU.',
            '• A e P só funcionam com a linha',
            '  vazia: escreve depois o IP/porta.',
            '• IP ou porta errados custam 5 s.',
            '• O tempo do cliente não pára na',
            '  sala dos servidores.',
            '• Desistir ou deixar um cliente',
            '  esgotar o tempo custa 1 vida.',
            '• 3 incidentes seguidos = +1 vida.',
        ].join('\n');

        const block = { ...base, fontSize: '20px', lineSpacing: 5, align: 'left' };

        this.add
            .text(717, 325, objective, { ...block, fontSize: '24px', align: 'center' })
            .setOrigin(0.5);
        this.add.text(150, 400, controls, block);
        this.add.text(770, 400, tips, block);

        const start = this.add
            .text(717, 970, 'Prime ENTER para jogar', {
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
