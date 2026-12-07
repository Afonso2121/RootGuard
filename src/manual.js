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
                desc: 'Bloqueia uma porta. Usa-a quando vários IPs atacam a mesma porta; substitui <PORTA> pelo número indicado nos registos.',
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
    {
        title: 'NAS (ransomware)',
        entries: [
            {
                cmd: '',
                desc: 'Ordem correta: 1) Isolar a partilha da rede; 2) Bloquear as contas com acesso comprometido; 3) Ativar proteção (cópias só de leitura).',
            },
            {
                cmd: '',
                desc: 'Nunca reiniciar a NAS, pagar o resgate ou apagar os ficheiros cifrados.',
            },
        ],
    },
];

export const NAS_FEEDBACK = {
    reboot: 'Reiniciar não pára o ransomware e perde provas.',
    pay: 'Pagar não garante a recuperação e incentiva novos ataques.',
    delete: 'Apagar destrói dados que ainda se podem recuperar.',
};
