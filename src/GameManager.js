import Incident from './Incident.js';

class GameManager {
    constructor() {
        this.reset();
    }

    reset() {
        this.lives = 3;
        this.score = 0;
        this.client = null;
        this.current = null;
        this.clientDelayPending = false;
    }

    newClient() {
        this.client = {
            frame: Phaser.Utils.Array.GetRandom([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
            incident: new Incident(),
        };
        return this.client;
    }

    solve() {
        this.score += 100;
        this.client = null;
        this.current = null;
        this.clientDelayPending = true;
    }
}

export default new GameManager();
