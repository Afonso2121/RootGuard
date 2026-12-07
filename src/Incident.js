export default class Incident {
    constructor(type = 'block_ip') {
        this.type = type;
        if (type === 'nas_ransomware') {
            this.setupNas();
            return;
        }
        if (type === 'block_port') {
            this.setupPort();
            return;
        }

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

    setupPort() {
        const services = { 21: 'FTP', 23: 'Telnet', 445: 'SMB', 3389: 'RDP' };
        this.port = Phaser.Utils.Array.GetRandom([21, 23, 445, 3389]);
        const portLabel = `${this.port} (${services[this.port]})`;
        const entries = [];

        for (let i = 0; i < 8; i++) {
            entries.push({ ip: Incident.randomIp(), port: portLabel, attacker: true });
        }
        for (let i = 0; i < 4; i++) {
            entries.push({
                ip: Incident.randomIp(),
                port: Phaser.Utils.Array.GetRandom(['80', '443', '53']),
                attacker: false,
            });
        }
        Phaser.Utils.Array.Shuffle(entries);

        this.logLines = [
            '[ALERTA] Tráfego suspeito detetado. A mostrar últimos registos:',
            '',
        ];
        entries.forEach((entry, index) => {
            this.logLines.push(
                `10:${String(10 + index).padStart(2, '0')}  ${entry.ip.padEnd(16)} -> porta ${String(entry.port).padEnd(12)} ${entry.attacker ? 'FALHOU' : 'OK'}`
            );
        });
        this.logLines.push(
            '',
            'Vários IPs atacam a mesma porta. Bloqueia a porta, não os IPs.'
        );
    }

    setupNas() {
        this.share = Phaser.Utils.Array.GetRandom([
            '/dados/financeiro',
            '/dados/clientes',
            '/dados/projetos',
        ]);
        this.logLines = [
            '[ALERTA] Sistema de monitorização',
            '',
            `A partilha ${this.share} na NAS está a ser cifrada (ransomware)!`,
            'Aparecem ficheiros novos com a extensão .locked a cada segundo.',
            '',
            'Este incidente não se resolve com a firewall.',
            'Dirige-te à unidade NAS e segue o procedimento do manual.',
        ];
        this.nasSteps = ['isolate', 'block', 'protect'];
        this.nasProgress = 0;
        this.nasOptions = Phaser.Utils.Array.Shuffle([
            { id: 'isolate', label: 'Isolar a partilha da rede' },
            { id: 'block', label: 'Bloquear as contas com acesso comprometido' },
            { id: 'protect', label: 'Ativar proteção: cópias só de leitura' },
            { id: 'reboot', label: 'Reiniciar a NAS' },
            { id: 'pay', label: 'Pagar o resgate' },
            { id: 'delete', label: 'Apagar os ficheiros cifrados' },
        ]);
    }

    nasPick(id) {
        if (id === this.nasSteps[this.nasProgress]) {
            this.nasProgress++;
            return { status: this.nasProgress >= this.nasSteps.length ? 'done' : 'ok' };
        }
        return { status: 'wrong' };
    }

    check(raw) {
        if (this.type === 'nas_ransomware') {
            return {
                status: 'invalid',
                message: '✘ Este incidente é na NAS. Usa o equipamento, não a firewall.',
            };
        }

        const command = raw.trim().replace(/\s+/g, ' ');
        if (this.type === 'block_port') return this.checkPort(command);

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

    checkPort(command) {
        const valid = new RegExp(
            `^(sudo )?iptables -A INPUT -p tcp --dport ${this.port} -j (DROP|REJECT)$`
        );
        const anyPort =
            /^(sudo )?iptables -A INPUT -p tcp --dport \d+ -j (DROP|REJECT)$/;

        if (valid.test(command)) {
            return {
                status: 'success',
                message: `✔ Regra aplicada: porta ${this.port} bloqueada. Incidente resolvido!`,
            };
        }
        if (anyPort.test(command)) {
            return {
                status: 'wrong_port',
                message: '✘ Regra aplicada, mas essa não é a porta atacada.',
            };
        }
        return {
            status: 'invalid',
            message: '✘ Comando inválido ou incompleto. Consulta o manual.',
        };
    }
}
