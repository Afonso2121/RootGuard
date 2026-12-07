export default class Terminal {
    constructor(incident) {
        this.incident = incident;
    }

    getInitialText() {
        return this.incident.logLines.join('\n');
    }

    execute(raw) {
        if (raw.trim() === 'clear') {
            return { status: 'clear', text: '' };
        }

        const result = this.incident.check(raw);
        return {
            status: result.status,
            text: `root@server:~# ${raw}\n${result.message}`,
        };
    }
}
