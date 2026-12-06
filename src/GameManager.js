import Incident from './Incident.js';

const INCIDENT_DURATION = 45000;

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
        this.message = '';
        this._timeLeft = 0;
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

    // Desistir: o cliente vai-se embora e perdes uma vida.
    giveUp() {
        this.lives--;
        this.client = null;
        this.current = null;
    }

    startTimer() {
        this._timeLeft = INCIDENT_DURATION;
    }

    tick(delta) {
        this._timeLeft = Math.max(0, this._timeLeft - delta);
        return this._timeLeft === 0;
    }

    timeLeft() {
        return this._timeLeft;
    }
}

export default new GameManager();
