// Conteúdo apresentado pelo livro; mantido separado da lógica visual da cena.
export const MANUAL = [
    {
        title: 'Firewall (iptables)',
        entries: [
            {
                cmd: 'iptables -A INPUT -s <IP> -j DROP',
                desc: 'Bloqueia todo o tráfego vindo de um IP. Usa-o no IP que aparece repetido nos registos.',
            },
            {
                cmd: 'iptables -A INPUT -p tcp --dport <PORTA> -j DROP',
                desc: 'Bloqueia uma porta. (Ainda não é validado: será usado em incidentes futuros.)',
            },
        ],
    },
    {
        title: 'Terminal',
        entries: [
            { cmd: 'clear', desc: 'Limpa o ecrã do terminal.' },
        ],
    },
    {
        title: 'Dicas',
        entries: [
            {
                cmd: '',
                desc: 'O atacante é o IP que se repete mais vezes e falha o acesso (FALHOU).',
            },
            {
                cmd: '',
                desc: 'Substitui <IP> pelo endereço real, sem os sinais < >.',
            },
        ],
    },
];
