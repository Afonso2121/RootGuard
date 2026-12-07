import gm from './GameManager.js';
import { LEVELS } from './levels.js';

export default class LevelCompleteScene extends Phaser.Scene {
    constructor() {
        super('LevelComplete');
    }

    create() {
        const isLast = gm.levelIndex >= LEVELS.length - 1;
        const style = { fontFamily: 'monospace', color: '#ffffff', align: 'center' };

        this.add.rectangle(0, 0, 1435, 1096, 0x000000).setOrigin(0);

        const title = isLast ? 'JOGO CONCLUÍDO!' : `NÍVEL ${gm.level.id} CONCLUÍDO`;
        this.add
            .text(717, 380, title, { ...style, fontSize: '80px', color: '#00ff66' })
            .setOrigin(0.5);
        this.add
            .text(717, 520, gm.level.name, { ...style, fontSize: '36px', color: '#ffd23f' })
            .setOrigin(0.5);
        this.add
            .text(717, 620, `Pontuação: ${gm.score}`, { ...style, fontSize: '48px' })
            .setOrigin(0.5);

        const hint = isLast ? 'Prime ENTER para jogar de novo' : 'Prime ENTER para o próximo nível';
        this.add
            .text(717, 780, hint, { ...style, fontSize: '32px', color: '#00ff66' })
            .setOrigin(0.5);

        this.input.keyboard.once('keydown-ENTER', () => {
            if (isLast) gm.reset();
            else gm.startLevel(gm.levelIndex + 1);
            this.scene.start('Reception');
        });
    }
}
