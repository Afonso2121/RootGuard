import gm from './GameManager.js';

export default class GameOverScene extends Phaser.Scene {
    constructor() {
        super('GameOver');
    }

    create() {
        this.add.rectangle(0, 0, 1435, 1096, 0x000000).setOrigin(0);

        const style = { fontFamily: 'monospace', color: '#ffffff', align: 'center' };
        this.add
            .text(717, 400, 'GAME OVER', {
                ...style,
                fontSize: '96px',
                color: '#ff5555',
            })
            .setOrigin(0.5);
        this.add
            .text(717, 550, `Pontuação: ${gm.score}`, { ...style, fontSize: '48px' })
            .setOrigin(0.5);
        const mins = Math.floor(gm.clock / 60000);
        const secs = String(Math.floor(gm.clock / 1000) % 60).padStart(2, '0');
        this.add
            .text(
                717,
                620,
                `Nível ${gm.level.id}   Tempo: ${mins}:${secs}   Resolvidos: ${gm.resolved}`,
                { ...style, fontSize: '30px', color: '#cccccc' }
            )
            .setOrigin(0.5);
        this.add
            .text(717, 700, 'Prime ENTER para jogar de novo', {
                ...style,
                fontSize: '32px',
                color: '#00ff66',
            })
            .setOrigin(0.5);

        this.input.keyboard.once('keydown-ENTER', () => {
            gm.reset();
            this.scene.start('Reception');
        });
    }
}
