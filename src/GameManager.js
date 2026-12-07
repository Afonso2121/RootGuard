import Incident from './Incident.js';
import { LEVELS } from './levels.js';

export const MAX_QUEUE = 6;
export const STREAK_FOR_LIFE = 3;

class GameManager {
    constructor() {
        this.sfx = null;
        this.reset();
    }

    get level() {
        return LEVELS[this.levelIndex];
    }

    get gameOver() {
        return this.lives <= 0;
    }

    get levelComplete() {
        return !!this.level.goal && this.resolved >= this.level.goal.resolved;
    }

    reset() {
        this.score = 0;
        this.startLevel(0);
    }

    startLevel(index) {
        this.levelIndex = index;
        this.lives = this.level.lives;
        this.resolved = 0;
        this.streak = 0;
        this.clock = 0;
        this.queue = [];
        this.current = null;
        this.nextId = 1;
        this.nextSpawn = 2000;
        this.message = '';
    }

    spawnClient() {
        const used = this.queue.map((client) => client.chair);
        const free = Array.from({ length: MAX_QUEUE }, (_, index) => index)
            .filter((index) => !used.includes(index));
        if (free.length === 0) return;

        const type = Phaser.Utils.Array.GetRandom(this.level.attackTypes);
        this.queue.push({
            id: this.nextId++,
            chair: Phaser.Utils.Array.GetRandom(free),
            frame: Phaser.Math.Between(0, 11),
            incident: new Incident(type),
            arrivedAt: this.clock,
            patience: this.level.patience,
            solveTime: this.level.solveTime,
            attending: false,
            deadline: this.clock + this.level.patience,
        });
        this.sfx?.('alert');
    }

    startAttending(client) {
        this.current = client;
        if (!client.attending) {
            client.attending = true;
            client.deadline = this.clock + client.solveTime;
        }
    }

    penalty(ms) {
        this.sfx?.('fail');
        if (this.current) this.current.deadline -= ms;
    }

    timeLeft(client = this.current) {
        return client ? client.deadline - this.clock : 0;
    }

    tick(delta) {
        this.clock += delta;

        if (this.clock >= this.nextSpawn) {
            this.spawnClient();
            const speedUp = Math.max(0.4, 1 - this.clock / 240000);
            this.nextSpawn =
                this.clock + Phaser.Math.Between(...this.level.spawnEvery) * speedUp;
        }

        const left = this.queue.filter((client) => client.deadline <= this.clock);
        if (left.length) {
            this.queue = this.queue.filter((client) => !left.includes(client));
            this.lives -= left.length;
            this.streak = 0;
            this.sfx?.('fail');
        }
        return left;
    }

    solve() {
        this.sfx?.('success');
        this.score += 100;
        this.resolved++;
        this.streak++;
        if (this.streak % STREAK_FOR_LIFE === 0 && this.lives < this.level.lives) {
            this.lives++;
            this.message = `${STREAK_FOR_LIFE} seguidos! +1 vida`;
        }
        this.queue = this.queue.filter((client) => client !== this.current);
        this.current = null;
    }

    giveUp() {
        this.sfx?.('fail');
        this.lives--;
        this.streak = 0;
        this.queue = this.queue.filter((client) => client !== this.current);
        this.current = null;
    }
}

export default new GameManager();
