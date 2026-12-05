export default class Incident {
    constructor(type = 'block_ip') {
        this.type = type;
        this.ip = Incident.randomIp();
        this.logLines = this.buildLog();
    }

    static randomIp() {
        const n = Phaser.Math.Between;
        return `${n(11, 223)}.${n(0, 255)}.${n(0, 255)}.${n(2, 250)}`;
    }

    buildLog() {
        const entries = [];
        // O IP atacante aparece mais vezes para poder ser identificado nos registos.
        for (let i = 0; i < 4; i++) entries.push(Incident.randomIp());
        for (let i = 0; i < 9; i++) entries.push(this.ip);
        Phaser.Utils.Array.Shuffle(entries);

        const lines = [
            '[ALERTA] Tráfego suspeito detetado. A mostrar últimos registos:',
            '',
        ];
        entries.forEach((entry, index) => {
            const attacker = entry === this.ip;
            const port = attacker
                ? '22 (SSH)'
                : Phaser.Utils.Array.GetRandom(['80', '443', '53']);
            const result = attacker ? 'FALHOU' : 'OK';
            lines.push(
                `10:${String(10 + index).padStart(2, '0')}  ${entry.padEnd(16)} -> porta ${port.padEnd(9)} ${result}`
            );
        });
        lines.push('', 'Bloqueia o IP que gera os ataques.');
        return lines;
    }

    check(raw) {
        const command = raw.trim().replace(/\s+/g, ' ');
        const safeIp = this.ip.replace(/\./g, '\\.');
        // Aceita apenas a regra de bloqueio dirigida ao IP deste incidente.
        const valid = new RegExp(
            `^(sudo )?iptables -A INPUT -s ${safeIp}(/32)? -j (DROP|REJECT)$`
        );
        // Distingue uma regra completa com IP errado de sintaxe incompleta.
        const iptablesCommand =
            /^(sudo )?iptables -A INPUT -s [\d.]+(?:\/32)? -j (DROP|REJECT)$/;

        if (valid.test(command)) {
            return {
                status: 'success',
                message: `✔ Regra aplicada: ${this.ip} bloqueado. Incidente resolvido!`,
            };
        }
        if (iptablesCommand.test(command)) {
            return {
                status: 'wrong_ip',
                message: '✘ Regra aplicada, mas o IP não é o atacante.',
            };
        }
        return {
            status: 'invalid',
            message: '✘ Comando inválido ou incompleto. Consulta o manual.',
        };
    }
}
