import Incident from './Incident.js';

export const PATIENCE = 60000;
export const MAX_QUEUE = 6;
export const SPAWN_EVERY = [6000, 12000];

class GameManager {
    constructor() {
        this.reset();
    }

    reset() {
        this.lives = 3;
        this.score = 0;
        this.clock = 0;
        this.queue = [];
        this.current = null;
        this.nextId = 1;
        this.nextSpawn = 2000;
        this.message = '';
    }

    get gameOver() {
        return this.lives <= 0;
    }

    spawnClient() {
        const used = this.queue.map((client) => client.chair);
        const free = Array.from({ length: MAX_QUEUE }, (_, index) => index)
            .filter((index) => !used.includes(index));
        if (free.length === 0) return;

        this.queue.push({
            id: this.nextId++,
            chair: Phaser.Utils.Array.GetRandom(free),
            frame: Phaser.Math.Between(0, 11),
            incident: new Incident(),
            arrivedAt: this.clock,
            deadline: this.clock + PATIENCE,
        });
    }

    timeLeft(client = this.current) {
        return client ? client.deadline - this.clock : 0;
    }

    tick(delta) {
        this.clock += delta;

        if (this.clock >= this.nextSpawn) {
            this.spawnClient();
            this.nextSpawn = this.clock + Phaser.Math.Between(...SPAWN_EVERY);
        }

        const left = this.queue.filter((client) => client.deadline <= this.clock);
        if (left.length) {
            this.queue = this.queue.filter((client) => !left.includes(client));
            this.lives -= left.length;
        }
        return left;
    }

    solve() {
        this.score += 100;
        this.queue = this.queue.filter((client) => client !== this.current);
        this.current = null;
    }

    giveUp() {
        this.lives--;
        this.queue = this.queue.filter((client) => client !== this.current);
        this.current = null;
    }
}

export default new GameManager();
