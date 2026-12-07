export const LEVELS = [
    {
        id: 1,
        name: 'Turno diurno',
        lives: 3,
        patience: 120000,
        solveTime: 60000,
        spawnEvery: [8000, 14000],
        attackTypes: ['block_ip'],
        goal: { resolved: 1},
    },
    {
        id: 2,
        name: 'Turno de crise',
        lives: 3,
        patience: 120000,
        solveTime: 45000,
        spawnEvery: [5000, 9000],
        attackTypes: ['block_ip', 'block_port', 'nas_ransomware'],
        goal: null,
    },
];
