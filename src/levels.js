export const LEVELS = [
    {
        id: 1,
        name: 'Turno diurno',
        lives: 3,
        patience: 120000,
        solveTime: 60000,
        spawnEvery: [8000, 14000],
        attackTypes: ['block_ip'],
        goal: { resolved: 3 },
        music: 'melancholic',
    },
    {
        id: 2,
        name: 'Turno de crise',
        lives: 3,
        patience: 100000,
        solveTime: 45000,
        spawnEvery: [5000, 9000],
        attackTypes: ['block_ip', 'block_port', 'nas_ransomware'],
        goal: null,
        music: 'run',
        // Mostradas no painel do nível anterior, antes de este começar.
        tips: [
            'Os clientes chegam mais depressa e só tens 45 s para resolver cada incidente.',
            'Vários IPs a atacar a mesma porta? Bloqueia a porta, não os IPs:',
            '   iptables -A INPUT -p tcp --dport <PORTA> -j DROP   (atalho P no terminal)',
            'Alerta laranja = ransomware na NAS. A firewall não resolve: vai à NAS',
            '   e segue a ordem do manual (isolar, bloquear contas, ativar proteção).',
            'Reiniciar, pagar o resgate ou apagar ficheiros custa 5 s.',
            'Este nível não tem fim: sobrevive o máximo de tempo possível!',
        ],
    },
];
