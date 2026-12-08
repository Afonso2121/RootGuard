# RootGuard

## Sessão 1 – 26 de novembro de 2026

**Objetivo:** Criação do cenário e da spritesheet.

**Atividades realizadas:**
- Desenhei o cenário inicial da Receção.
- Criei a spritesheet do técnico.

**Problemas:**
1. As cadeiras do cenário estavam demasiado próximas, o que poderia dificultar a interação com os clientes.
2. A spritesheet não podia ser dividida em frames com dimensões inteiras.

**Solução:**
1. Ajustei o cenário para afastar as cadeiras.
2. Criei uma spritesheet com uma resolução divisível em frames inteiros.

## Sessão 2 – 3 de dezembro de 2026

**Objetivo:** Carregamento do jogo e movimento do técnico.

**Atividades realizadas:**
- Configurei o canvas com as dimensões do fundo e a escala automática (`Phaser.Scale.FIT`) para o jogo caber na janela.
- Criei animações de caminhada para as quatro direções principais; a direção é mantida na pose parada e, no movimento diagonal, a direção vertical tem prioridade.
- Defini uma caixa de colisão menor, posicionada nos pés do técnico, a pensar nas colisões com a mobília.

**Problemas:**
1. Os caminhos dos scripts estavam incorretos porque o `index.html` está dentro da pasta `src/`; o browser devolvia erros 404 e o jogo não arrancava.
2. O código procurava `technician.png`, mas o ficheiro chama-se `Technician.png`; em servidores que distinguem maiúsculas de minúsculas, a imagem não era encontrada.
3. Só era visível uma parte do fundo, porque o canvas estava limitado a 800×600 px e a imagem da sala tem 1435×1096 px.
4. A spritesheet tinha 1254×1254 px em 4×4 frames, o que dava frames de 313,5 px, dimensão não suportada pelo Phaser. O técnico também aparecia demasiado grande.
5. Alguns frames laterais eram inconsistentes e tornavam o movimento estranho.
6. Depois dos ajustes iniciais, o técnico ficou pequeno e lento.

**Solução:**
1. Corrigi os caminhos para corresponderem à localização dos ficheiros.
2. Corrigi o nome no código para corresponder ao nome do ficheiro.
3. Ajustei o canvas às dimensões do fundo, com escala automática.
4. Recortei a imagem para 1252×1252 px (frames de 313×313 px) e reduzi a escala para 0,5.
5. Os ciclos laterais passaram a repetir os frames mais consistentes, a 6 FPS.
6. Aumentei a escala para 0,6 e a velocidade de 140 para 155.

## Sessão 3 – 4 de dezembro de 2026

**Objetivo:** Colisões, interações, terminal e manual na Sala de Servidores.

**Atividades realizadas:**
- Adicionei blocos de colisão estáticos para as paredes e a mobília.
- Criei zonas de interação à frente dos objetos, com a indicação da tecla **E**.
- Criei a classe `Incident` (`src/Incident.js`), que gera o IP atacante e os registos uma única vez e valida a regra de firewall introduzida.
- Criei o terminal: mostra os registos do incidente e aceita `iptables -A INPUT -s IP_SUSPEITO -j DROP`; **Esc** fecha-o e `clear` limpa os registos. O terminal apenas simula a validação; não executa `iptables` nem altera a firewall do computador.
- Criei o manual de segurança no livro, com exemplos de comandos `iptables`, instruções para limpar o terminal e dicas para identificar o IP que aparece repetidamente como `FALHOU`. Fecha com **E** ou **Esc**.

**Problemas:**
1. O técnico podia aparecer dentro da zona limitada por colisão e mover-se dentro dela.
2. O técnico atravessava paredes e objetos do cenário.
3. As hitboxes das mesas bloqueavam o técnico nos cantos, mesmo quando visualmente havia espaço.
4. As zonas de interação eram demasiado grandes e permitiam interagir sem chegar perto dos objetos.
5. A lógica dos incidentes ficava misturada com a lógica visual da cena.
6. Comandos incompletos podiam ser confundidos com comandos bem formados com o IP errado.
7. O terminal HTML não aparecia porque os elementos DOM não estavam ativados no Phaser.
8. Com o terminal aberto, as teclas de escrita também moviam o técnico.
9. O jogador não tinha uma referência para consultar a sintaxe do comando nem dicas para identificar o atacante.

**Solução:**
1. Coloquei o spawn no corredor, por baixo da porta, em `(717, 1000)`, com o técnico virado para cima.
2. O jogador passou a colidir com o grupo de blocos estáticos.
3. Recuei as hitboxes das mesas 8 px em cada lado.
4. Reduzi as zonas e posicionei-as em faixas curtas à frente dos objetos.
5. Separei essa lógica na classe `Incident`.
6. A validação distingue a sintaxe: regras completas para outro IP mostram o erro de IP; comandos incompletos ou inválidos mostram um erro de sintaxe.
7. Ativei a opção `dom.createContainer`.
8. O movimento é interrompido e os controlos do jogo são desativados enquanto o terminal está aberto.
9. Criei o manual de segurança.

## Sessão 4 – 5 e 6 de dezembro de 2026

**Objetivo:** Receção, fila de clientes, níveis e fim de jogo.

**Atividades realizadas:**
- Separei o carregamento de recursos em `BootScene` e o movimento e as animações do técnico em `Player`.
- Criei a cena `Reception`, com o fundo `main_room2`, colisões e posições para as seis cadeiras. Os clientes usam `images/clients.png` (12 frames de 200×300 px), ancorada pela base e espelhada nas cadeiras do lado direito.
- O `GameManager` passou a gerir uma fila partilhada de até seis clientes, o relógio e a pontuação. Os níveis estão configurados em `src/levels.js`.
- A Receção mostra a fila, o alerta e uma barra de tempo por cliente; **E** atende o cliente mais próximo.
- Resolver um incidente remove o cliente da fila e soma 100 pontos.
- Criei `GameOverScene` (pontuação, nível alcançado, tempo sobrevivido e incidentes resolvidos; **Enter** recomeça) e `LevelCompleteScene` (o nível 1 termina após 4 incidentes; **Enter** inicia o nível 2 mantendo a pontuação).
- O nível 2 é de sobrevivência: escolhe aleatoriamente entre incidentes de firewall e `nas_ransomware`, e os intervalos entre chegadas diminuem até 40% do valor configurado após quatro minutos.
- `reset()` inicia um jogo novo no nível 1 e zera a pontuação; `startLevel()` reinicia vidas, relógio e fila, preservando a pontuação.

**Problemas:**
1. O modelo de um único cliente não permitia ocupar as seis cadeiras nem representar chegadas e abandonos enquanto o jogador estava noutra cena.
2. O estado do cliente, o relógio e a pontuação podiam divergir entre a Receção e a Sala de Servidores.
3. A expiração de um cliente podia descontar duas vidas.
4. Os caracteres `<` e `>` do manual eram interpretados como HTML e partes como `<IP>` não apareciam.
5. A perda de todas as vidas não tinha uma cena final.

**Solução:**
1. Criei a fila partilhada no `GameManager`.
2. O relógio e a fila são geridos centralmente; o tempo continua a avançar na Sala de Servidores, mesmo com o terminal ou o manual abertos.
3. A expiração é contabilizada só pelo `GameManager`; a cena não desconta outra vida ao expulsar o cliente. Na porta da Sala de Servidores, o primeiro **E** pede confirmação para desistir e o segundo abandona o cliente e desconta uma vida; sair da zona cancela.
4. Os textos vindos de `manual.js` são escapados antes de montar o HTML.
5. Quando as vidas chegam a zero, abre-se `GameOverScene`; o HUD limita as vidas a zero.

## Sessão 5 – 7 de dezembro de 2026

**Objetivo:** Correções de estado das cenas, novos incidentes, áudio e menu inicial.

**Atividades realizadas:**
- Adicionei incidentes de ransomware na NAS: um painel com seis opções (teclas **1–6**), em que as três ações corretas têm de ser feitas pela ordem do manual. Opções erradas retiram 5 segundos ao prazo. O alerta destes clientes é laranja. O painel fecha com **E** ou **Esc**, ao expirar o prazo ou com Game Over.
- Adicionei incidentes `block_port` no nível 2: vários IPs atacam a mesma porta (FTP, Telnet, SMB ou RDP) e o jogador bloqueia-a com `iptables -A INPUT -p tcp --dport <PORTA> -j DROP` (também aceita `sudo` e `REJECT`). Uma porta errada retira 5 segundos.
- Criei uma série de incidentes resolvidos: 3 seguidos dão +1 vida, até ao máximo do nível. A série aparece no HUD e reinicia quando um cliente abandona ou o jogador desiste.
- Criei o menu inicial sobre o fundo escurecido da Receção, com objetivo, controlos e dicas; **Enter** inicia uma nova partida.
- Adicionei efeitos sonoros em `assets/audio/` (`alert.wav`, `key.wav`, `success.wav`, `fail.wav`), pedidos pelo `GameManager` através de uma função registada pela `BootScene`.
- Adicionei música: `melancholic_walk.mp3` no menu e no nível 1, `run_as_fast_as_you_can.mp3` no nível 2, definidas no campo `music` de `src/levels.js`. `gm.playMusic(key)` toca em ciclo com volume 0,35 e não reinicia uma faixa que já esteja a tocar. Por regra do browser, só começa depois da primeira interação.
- Reuni os dados e o ciclo de vida de cada cliente na classe `Client` (`src/Client.js`).
- Criei a classe `Terminal` (`src/Terminal.js`), que interpreta `clear` e valida comandos através de `Incident`. Com o campo vazio, **A** preenche o comando de bloqueio de IP e **P** o de porta; **Tab** abre um manual lateral, percorrido com **↑/↓**.
- A `LevelCompleteScene` mostra as dicas do nível seguinte (lista `tips` em `src/levels.js`).

**Problemas:**
1. Ao reutilizar a Sala de Servidores, o teclado podia continuar desativado ou as flags `terminalOpen`, `manualOpen` e `leaving` vinham da visita anterior, impedindo o movimento.
2. Ao voltar à Receção, a mensagem não aparecia porque `showMessage()` reutilizava um objeto de texto já destruído.
3. A interação circular permitia atender clientes ao lado ou atrás do técnico.
4. O prazo de espera continuava a contar durante o atendimento, deixando pouco tempo para resolver o incidente.
5. Atingir o objetivo de incidentes não terminava o nível.
6. A flag `ending` da Receção persistia quando a cena era reutilizada.
7. O nível 2 incluía `nas_ransomware`, mas os clientes recebiam sempre incidentes de firewall.
8. Não era evidente se uma escolha na NAS tinha sido aceite.
9. Ao passar para o nível 2, o jogador não sabia que surgiam novos ataques nem como resolvê-los.
10. O menu inicial não mostrava todos os controlos e indicava apenas **Esc** para fechar o manual e a NAS.

**Solução:**
1. No início de `ServerRoomScene.create()`, o teclado, as teclas e as flags são repostos; ao resolver um incidente, o terminal é fechado antes de mudar de cena.
2. `ReceptionScene.create()` cria sempre um novo `messageText` e repõe `msgTimer` a `null`.
3. A Receção passou a usar uma caixa retangular de 140×110 px à frente do técnico, orientada pela direção atual.
4. Cada cliente guarda separadamente `patience` e `solveTime`; ao ser atendido, passa a contar o tempo de resolução.
5. O `GameManager` deteta a conclusão e abre `LevelCompleteScene`.
6. A flag é reposta em cada `create()`; o Game Over é verificado antes da conclusão de nível.
7. O `GameManager` escolhe um tipo da lista do nível para cada cliente; comandos de firewall num incidente NAS são rejeitados com indicação para usar a NAS.
8. Uma escolha errada mostra a mensagem maior e a vermelho e o contorno do painel pisca a vermelho durante 300 ms.
9. Criei o painel de dicas `A SEGUIR: NÍVEL X — NOME` na `LevelCompleteScene`.
10. Dividi as instruções em duas colunas (controlos à esquerda, dicas à direita) e desci a indicação **Prime ENTER para jogar** para `y = 970`.

## Sessão 6 – 8 de dezembro de 2026

**Objetivo:** Manual na NAS e ajuste de dificuldade do nível 2.

**Atividades realizadas:**
- Ao abrir a NAS, o painel ocupa a metade esquerda do ecrã (700 px) e o manual lateral abre-se à direita, na secção **NAS (ransomware)**. **Tab** fecha ou reabre o manual e **↑/↓** percorrem-no.
- Criei o método `scrollSideManualTo(texto)` na `ServerRoomScene`, que salta para a secção cujo título contém o texto indicado.
- Reduzi a paciência (`patience`) dos clientes do nível 2 em `src/levels.js`.

**Problemas:**
1. Durante um ransomware, o jogador tinha de sair da NAS e ir ao livro para consultar a ordem dos passos, perdendo tempo.
2. O nível 2 usava o mesmo tempo de espera na Receção que o nível 1 (120 segundos), por isso a pressão não aumentava o suficiente.

**Solução:**
1. O manual lateral abre-se junto com o painel da NAS e fecha-se com ele, incluindo quando o jogador é expulso da sala ou perde o jogo.
2. A paciência do nível 2 passou de 120 para 100 segundos; o tempo para resolver (`solveTime`) mantém-se nos 45 segundos.
