export default class Client {
    constructor({ id, chair, frame, incident, arrivedAt, patience, solveTime }) {
        this.id = id;
        this.chair = chair;
        this.frame = frame;
        this.incident = incident;
        this.arrivedAt = arrivedAt;
        this.patience = patience;
        this.solveTime = solveTime;
        this.attending = false;
        this.deadline = arrivedAt + patience;
    }

    timeLeft(clock) {
        return this.deadline - clock;
    }

    startAttending(clock) {
        if (this.attending) return;
        this.attending = true;
        this.deadline = clock + this.solveTime;
    }

    isExpired(clock) {
        return this.deadline <= clock;
    }

    penalize(ms) {
        this.deadline -= ms;
    }
}
