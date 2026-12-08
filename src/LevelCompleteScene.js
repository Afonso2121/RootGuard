import gm from './GameManager.js';
import { LEVELS } from './levels.js';

export default class LevelCompleteScene extends Phaser.Scene {
    constructor() {
        super('LevelComplete');
    }

    create() {
        const isLast = gm.levelIndex >= LEVELS.length - 1;
        const next = isLast ? null : LEVELS[gm.levelIndex + 1];
        const tips = next?.tips ?? [];
        const style = { fontFamily: 'monospace', color: '#ffffff', align: 'center' };

        this.add.rectangle(0, 0, 1435, 1096, 0x000000).setOrigin(0);

        // Sem dicas, o painel mantém a disposição centrada original.
        const top = tips.length ? 170 : 380;

        const title = isLast ? 'JOGO CONCLUÍDO!' : `NÍVEL ${gm.level.id} CONCLUÍDO`;
        this.add
            .text(717, top, title, { ...style, fontSize: '80px', color: '#00ff66' })
            .setOrigin(0.5);
        this.add
            .text(717, top + 110, gm.level.name, { ...style, fontSize: '36px', color: '#ffd23f' })
            .setOrigin(0.5);
        this.add
            .text(717, top + 190, `Pontuação: ${gm.score}`, { ...style, fontSize: '48px' })
            .setOrigin(0.5);

        if (tips.length) {
            const panel = [
                `A SEGUIR: NÍVEL ${next.id} — ${next.name.toUpperCase()}`,
                '',
                ...tips.map((tip) => (tip.startsWith(' ') ? tip : `• ${tip}`)),
            ].join('\n');

            this.add.rectangle(717, 650, 1300, 400, 0x111a11).setStrokeStyle(3, 0x00ff66);
            this.add
                .text(717, 650, panel, {
                    ...style,
                    fontSize: '24px',
                    lineSpacing: 10,
                    align: 'left',
                    color: '#d8d2c0',
                })
                .setOrigin(0.5);
        }

        const hint = isLast ? 'Prime ENTER para jogar de novo' : 'Prime ENTER para o próximo nível';
        this.add
            .text(717, tips.length ? 940 : 780, hint, { ...style, fontSize: '32px', color: '#00ff66' })
            .setOrigin(0.5);

        this.input.keyboard.once('keydown-ENTER', () => {
            if (isLast) gm.reset();
            else gm.startLevel(gm.levelIndex + 1);
            this.scene.start('Reception');
        });
    }
}
