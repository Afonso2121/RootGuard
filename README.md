# RootGuard

## 26/11/2026

### Criação do cenário e da spritesheet

**Problema:** As cadeiras do cenário inicial estavam demasiado próximas, o que poderia dificultar a interação com os clientes.

**Solução:** O cenário foi ajustado para afastar as cadeiras.

**Problema:** A spritesheet não podia ser dividida em frames com dimensões inteiras.

**Solução:** Foi criada uma spritesheet com uma resolução divisível em frames inteiros.

## 03/12/2026

### Carregamento e apresentação do jogo

**Problema:** Os caminhos dos scripts estavam incorretos porque o `index.html` está dentro da pasta `src/`. O browser devolvia erros 404 e o jogo não arrancava.

**Solução:** Os caminhos foram corrigidos para corresponder à localização dos ficheiros.

**Problema:** O código procurava `technician.png`, mas o ficheiro se chama `Technician.png`. Em servidores que distinguem maiúsculas de minúsculas, a imagem não era encontrada.

**Solução:** O nome no código foi corrigido para corresponder ao nome do ficheiro.

**Problema:** Só era visível uma parte do fundo, porque o canvas estava limitado a 800×600 px e a imagem da sala tem 1435×1096 px.

**Solução:** O canvas foi ajustado às dimensões do fundo e foi configurada a escala automática (`Phaser.Scale.FIT`) para o jogo caber na janela.

### Técnico

**Problema:** A spritesheet original tinha 1254×1254 px divididos em 4×4 frames, resultando em frames de 313,5 px, dimensão não suportada pelo Phaser. O técnico também aparecia demasiado grande.

**Solução:** A imagem foi recortada para 1252×1252 px, permitindo frames de 313×313 px, e a escala foi inicialmente reduzida para 0,5.

**Problema:** O técnico não tinha animações de caminhada nem mantinha uma pose correspondente à direção quando parava.

**Solução:** Foram criadas animações de caminhada para as quatro direções principais, e a direção é mantida na pose parada. O técnico usa a spritesheet normal `Technician.png`. Durante o movimento diagonal, a animação e a pose priorizam a direção vertical.

**Problema:** Alguns frames laterais da spritesheet eram inconsistentes e tornavam o movimento estranho.

**Solução:** Os ciclos laterais passaram a repetir os frames mais consistentes e a correr a 6 FPS.

**Problema:** O técnico ficou pequeno e lento depois dos ajustes iniciais.

**Solução:** A escala foi aumentada de 0,5 para 0,6 e a velocidade passou de 140 para 155.

**Problema:** A caixa de colisão padrão do técnico não estava bem posicionada para futuras colisões com a mobília.

**Solução:** Foi definida uma caixa de colisão menor, posicionada nos pés do técnico.

## 04/12/2026

### Colisões e interações na sala do servidor

**Problema:** O técnico podia spawnar dentro da zona limitada por colisão e conseguia mover-se dentro dela até encontrar uma saída.

**Solução:** O ponto de spawn foi colocado no corredor, por baixo da porta da sala, em `(717, 1000)`, com o técnico virado para cima.

**Problema:** O técnico atravessava paredes e objetos do cenário.

**Solução:** Foram adicionados blocos de colisão estáticos para as paredes e a mobília, com o jogador a colidir com esse grupo.

**Problema:** As hitboxes das mesas bloqueavam o movimento do técnico nos cantos, mesmo quando visualmente parecia haver espaço para passar.

**Solução:** As hitboxes das mesas foram reduzidas ligeiramente, recuando 8 px em cada lado para facilitar a passagem sem remover a colisão.

**Problema:** As zonas de interação eram demasiado grandes e permitiam interagir sem chegar suficientemente perto dos objetos.

**Solução:** As zonas foram reduzidas e posicionadas em faixas curtas à frente dos objetos. Ao entrar numa zona, aparece a indicação da tecla **E**.

### Terminal e incidentes

**Problema:** A lógica de gerar incidentes, apresentar registos e validar comandos ficava misturada com a lógica visual da cena.

**Solução:** Foi criada a classe `Incident` em `src/Incident.js`. Cada incidente gera um IP atacante e os respetivos registos uma única vez; a classe também valida a regra de firewall introduzida pelo jogador.

**Problema:** Os comandos incompletos podiam ser confundidos com comandos bem formados que usavam um IP errado.

**Solução:** A validação passou a distinguir a sintaxe do comando: regras completas para outro IP mostram o erro de IP, enquanto comandos incompletos ou inválidos mostram uma mensagem de sintaxe.

**Problema:** O terminal HTML não podia ser apresentado porque os elementos DOM não estavam ativados na configuração do Phaser.

**Solução:** Foi ativada a opção `dom.createContainer`. Ao interagir com o computador, abre-se um terminal que mostra os registos do incidente; o jogador pode usar `iptables -A INPUT -s IP_SUSPEITO -j DROP`, substituindo `IP_SUSPEITO` pelo endereço que aparece repetidamente como `FALHOU`. A tecla **Esc** fecha o terminal e `clear` limpa os registos.

**Problema:** Enquanto o terminal está aberto, as teclas de escrita podiam também controlar o técnico.

**Solução:** O movimento é interrompido e os controlos de teclado do jogo são desativados enquanto o terminal está aberto, sendo reativados ao fechá-lo.

**Nota:** O terminal simula a validação do comando dentro do jogo; não executa `iptables` nem altera a firewall do computador.

**Validação:** A sintaxe JavaScript e os testes da geração de registos e validação dos comandos passaram. A validação visual no browser ficou pendente porque o Chromium necessário ao Playwright não estava instalado no ambiente.

### Manual de segurança

**Problema:** O jogador não tinha no jogo uma referência para consultar a sintaxe do comando de firewall nem dicas para identificar o IP atacante.

**Solução:** O livro abre um manual com exemplos de comandos `iptables`, instruções para limpar o terminal e dicas para identificar o IP que aparece repetidamente como `FALHOU`. O manual pode ser fechado com **E** ou **Esc**.

## 05-06/12/2026

### Estrutura das cenas e Receção

**Problema:** O técnico podia aparecer dentro de uma zona bloqueada e conseguia andar dentro dela.

**Solução:** O ponto de spawn na Sala de Servidores foi colocado no corredor, abaixo da porta, com o técnico virado para a sala. O motivo desta alteração ficou registado acima; o carregamento de recursos foi separado em `BootScene` e o movimento e as animações do técnico em `Player`.

**Problema:** A Receção precisava de colisões e posições consistentes para o jogador e os clientes.

**Solução:** Foi criada a cena `Reception`, com o fundo `main_room2`, colisões para paredes e mobília e posições definidas para as seis cadeiras. Os clientes usam a spritesheet `images/clients.png` (12 frames de 200×300 px), ancorada pela base e espelhada nas cadeiras do lado direito. A tentativa de usar um boneco sentado provisório foi retirada a pedido; posteriormente, os clientes passaram a usar a spritesheet.

### Fila de clientes e atendimento

**Problema:** O modelo de um único cliente não permitia ocupar as seis cadeiras nem representar chegadas e abandonos enquanto o jogador estava noutra cena.

**Solução:** O `GameManager` passou a manter uma fila partilhada com até seis clientes. A configuração dos níveis está em `src/levels.js`: o nível 1 começa a receber clientes após 2 segundos e depois em intervalos de 8 a 14 segundos, com 120 segundos para ser atendido e 60 segundos para resolver o incidente; o nível 2 define intervalos de 5 a 9 segundos, 40 segundos de espera e 45 segundos para resolver. A Receção mostra a fila, o alerta e uma barra de tempo por cliente. O jogador pode atender o cliente mais próximo com **E**.

**Problema:** O estado do cliente, o relógio e a pontuação podiam divergir entre a Receção e a Sala de Servidores.

**Solução:** O relógio e a fila são geridos centralmente. O tempo continua a avançar na Sala de Servidores, inclusive com o terminal ou o manual abertos. Resolver um incidente remove o cliente atual da fila e soma 100 pontos. A expiração é contabilizada pelo `GameManager`; a cena não deve descontar novamente uma vida ao expulsar o cliente, para evitar uma perda duplicada.

**Solução:** A porta da Sala de Servidores também permite desistir. O primeiro **E** pede confirmação e o segundo **E**, sem sair da zona, abandona o cliente e desconta uma vida. Sair da zona cancela a confirmação.

### Manual e fim de jogo

**Problema:** Os caracteres `<` e `>` dos comandos do manual eram interpretados como HTML e partes como `<IP>` não apareciam.

**Solução:** Os títulos, comandos e descrições vindos de `manual.js` são escapados antes de montar o HTML, mantendo os exemplos completos visíveis.

**Problema:** A perda de vidas não tinha uma cena final dedicada.

**Solução:** Quando as vidas chegam a zero, a Receção ou a Sala de Servidores abre `GameOverScene`, que mostra a pontuação. **Enter** reinicia o estado do jogo e regressa à Receção; o HUD da Receção limita a apresentação das vidas a zero.

**Funcionalidades de nível:** O nível 1 termina após 4 incidentes resolvidos e abre `LevelCompleteScene`; **Enter** inicia o nível 2 mantendo a pontuação. O nível 2 é de sobrevivência, sem objetivo de conclusão, e escolhe aleatoriamente entre incidentes de firewall e `nas_ransomware`. Os intervalos entre chegadas diminuem gradualmente com o tempo de jogo, até atingirem 40% do intervalo configurado após quatro minutos. O HUD mostra o progresso de resolução quando há um objetivo e apenas a contagem quando não há.

**Estado dos níveis:** `reset()` inicia um jogo novo no nível 1 e zera a pontuação; `startLevel()` reinicia vidas, relógio e fila para o nível indicado, preservando a pontuação.

**Fim de jogo:** `GameOverScene` mostra a pontuação, o nível alcançado, o tempo sobrevivido e os incidentes resolvidos.

**Validação:** A sintaxe JavaScript e `git diff --check` passaram. No browser, a fila foi observada a passar de `1/6` para `2/6`, sem erros de execução. Ainda falta validar de ponta a ponta a interação **E** até à Sala de Servidores e a sequência completa de Game Over e reinício.

## 07/12/2026

### Estado do teclado ao reutilizar a Sala de Servidores

**Problema:** Depois de resolver um incidente e atender outro, a cena podia ser reutilizada com o teclado ainda desativado pelo terminal ou com flags (`terminalOpen`, `manualOpen` ou `leaving`) herdadas da visita anterior. Isso podia impedir o movimento e as interações na nova visita.

**Solução:** No início de `ServerRoomScene.create()`, o estado anterior é registado na consola para diagnóstico e o teclado, as teclas e as flags da cena são repostos antes de qualquer saída antecipada. Ao resolver um incidente, o terminal é fechado — reativando o teclado — antes de mudar para a Receção.

**Validação:** A sintaxe de `serverRoomScene.js` e `git diff --check` passaram. O ciclo completo de resolver um incidente e iniciar outro ainda precisa de confirmação no browser.

### Mensagens ao reutilizar a Receção

**Problema:** Ao voltar à Receção, a mensagem podia não aparecer porque `showMessage()` tentava reutilizar o objeto de texto de uma execução anterior da cena, já destruído.

**Solução:** `ReceptionScene.create()` cria sempre um novo `messageText` antes de chamar `showMessage()` para apresentar uma mensagem pendente. `showMessage()` atualiza apenas o objeto criado nessa execução. `create()` também repõe `msgTimer` a `null`, para que cada execução da cena não fique com uma referência ao temporizador da execução anterior.

**Validação:** A sintaxe de `ReceptionScene.js` e `git diff --check` passaram. Mostrar a mensagem ao voltar à Receção ainda precisa de confirmação no browser.

### Alcance e prazos de interação

**Problema:** A interação circular por distância permitia atender clientes ao lado ou atrás do técnico e não correspondia à direção para onde ele estava virado.

**Solução:** A Receção passou a usar uma caixa retangular de interação à frente do técnico, orientada pela direção atual. A distância é medida a partir do centro da caixa de colisão do jogador. A caixa atual tem 140 px de comprimento por 110 px de largura; um contorno verde temporário permite afinar a sua posição e pode ser removido após o ajuste.

**Problema:** O prazo de espera do cliente continuava a contar durante o atendimento, deixando pouco ou nenhum tempo para resolver o incidente.

**Solução:** Cada cliente guarda separadamente `patience` e `solveTime`. Ao iniciar o atendimento, o prazo passa a contar o tempo de resolução configurado para o nível; a barra na Receção representa apenas a espera.

### Conclusão e progressão de níveis

**Problema:** Atingir o objetivo de incidentes resolvidos não terminava o nível nem oferecia uma forma de avançar.

**Solução:** O `GameManager` deteta a conclusão pelo objetivo configurado e a nova `LevelCompleteScene` apresenta o resultado. **Enter** avança para o próximo nível mantendo a pontuação; depois do último nível, inicia um jogo novo.

**Problema:** O estado `ending` da Receção podia persistir quando a cena era reutilizada.

**Solução:** A flag é reposta no início de cada `create()`. A verificação de Game Over ocorre antes da conclusão de nível para impedir que um jogador sem vidas avance mesmo que complete o objetivo no mesmo frame.

**Validação:** As alterações de hoje passaram na verificação de sintaxe JavaScript e em `git diff --check`. A validação visual completa do alcance e dos fluxos de conclusão ainda está pendente.

### Incidentes de ransomware na NAS

**Problema:** A configuração do nível 2 incluía `nas_ransomware`, mas os clientes ainda recebiam sempre incidentes de firewall e o terminal tentava validar qualquer comando como regra de firewall.

**Solução:** O `GameManager` escolhe um tipo da lista do nível ao criar cada cliente. `Incident` agora gera mensagens e uma partilha aleatória para ransomware na NAS, define a ordem correta das três etapas de resposta e embaralha as opções. Comandos enviados ao validador de firewall durante um incidente NAS são rejeitados com uma indicação para usar a NAS. O alerta do cliente NAS usa laranja, distinguindo-o visualmente do alerta de firewall.

**Solução:** Ao interagir com a unidade NAS durante um incidente de ransomware, abre-se um painel com seis opções selecionáveis pelas teclas **1–6**. As três ações corretas têm de ser feitas pela ordem indicada no manual; opções erradas mostram feedback específico ou uma indicação para consultar o manual e retiram 5 segundos ao prazo do cliente. Concluir a sequência resolve o incidente. Fora de um ataque NAS, a unidade informa que está a funcionar normalmente. O painel pode ser fechado com **E** ou **Esc** e é encerrado também ao expirar o prazo ou ocorrer Game Over.

**Problema:** O resultado de uma escolha podia não ser evidente, dificultando perceber se a tecla chegou ao painel e se a ação foi aceite.

**Solução:** Cada escolha escreve temporariamente na consola do browser o identificador da opção e o resultado (`ok`, `wrong` ou `done`). Quando a ação está errada, a mensagem de feedback aparece maior e a vermelho, e o contorno do painel pisca a vermelho durante 300 ms. A penalização de 5 segundos mantém-se.

**Validação:** As alterações do painel NAS passaram na verificação de sintaxe JavaScript e em `git diff --check`. A validação completa das escolhas no browser ainda está pendente.

### Série de incidentes resolvidos

**Funcionalidade:** O jogador é recompensado com 1 vida após resolver 3 incidentes seguidos, até ao máximo de vidas do nível. A série aparece no HUD e reinicia quando um cliente abandona ou o jogador desiste.

### Modo de sobrevivência e estatísticas

**Funcionalidade:** O nível 2 não tem objetivo de incidentes resolvidos; o desafio é sobreviver o máximo de tempo possível. As chegadas aceleram gradualmente até os intervalos chegarem a 40% do valor inicial após 4 minutos.

**Funcionalidade:** No Game Over, o ecrã apresenta pontuação, nível alcançado, tempo sobrevivido e total de incidentes resolvidos.

### Menu inicial

**Funcionalidade:** O jogo abre num menu sobre o fundo escurecido da Receção. Apresenta o objetivo, os controlos e dicas para terminal, manual e NAS; a indicação para começar pisca e **Enter** inicia uma nova partida, reiniciando o estado do `GameManager`.

### Incidentes de bloqueio de porta

**Funcionalidade:** O Nível 2 também pode gerar incidentes `block_port`. Os registos mostram vários IPs a atacar a mesma porta — FTP, Telnet, SMB ou RDP — e o jogador deve bloquear essa porta com `iptables -A INPUT -p tcp --dport <PORTA> -j DROP` (também aceita `sudo` e `REJECT`). Uma porta errada é identificada separadamente e retira 5 segundos ao prazo; o manual explica como escolher a porta indicada nos registos.

### Áudio

**Funcionalidade:** Os efeitos `alert.wav`, `key.wav`, `success.wav` e `fail.wav` estão em `assets/audio/`. O jogo toca um alerta quando chega um cliente, um som de tecla ao escrever no terminal, um som de sucesso ao resolver um incidente e um som de falha quando há uma resposta errada, uma penalização na NAS, uma desistência ou um cliente perdido. O `GameManager` pede os efeitos através de uma função registada pela `BootScene`, sem depender diretamente de uma cena.

### Refatoração do cliente

**Solução estrutural:** Os dados e o ciclo de vida de cada cliente foram reunidos na classe `Client`, em `src/Client.js`. A classe encapsula o início do atendimento, o cálculo do tempo restante, a verificação de expiração e a penalização do prazo. O `GameManager` cria instâncias de `Client` e delega-lhe essas operações, mantendo o relógio do jogo como referência para os cálculos.

### Refatoração do terminal

**Solução estrutural:** A classe `Terminal`, em `src/Terminal.js`, recebe o incidente, fornece os registos iniciais, interpreta `clear` e valida os comandos através de `Incident`. Devolve o estado e o texto da resposta; `ServerRoomScene` mantém a apresentação DOM, os eventos de teclado e a transição quando o incidente é resolvido. Com o campo vazio, **A** preenche o comando completo para bloquear um IP e deixa o cursor no endereço; **P** faz o mesmo para uma porta. Com **Tab** abre-se ou fecha-se um manual lateral, que pode ser percorrido com as setas **↑/↓**. Comandos válidos mas dirigidos ao IP ou à porta errados retiram 5 segundos ao prazo; outros erros tocam o som de falha. O manual lateral fecha-se automaticamente com o terminal.

### Dicas do nível seguinte

**Problema:** Ao concluir o nível 1, o jogador passava para o nível 2 sem saber que surgiam novos tipos de ataque (bloqueio de porta e ransomware na NAS) nem como resolvê-los.

**Solução:** Cada nível em `src/levels.js` pode ter uma lista `tips`. A `LevelCompleteScene` mostra, num painel, as dicas do nível seguinte com o título `A SEGUIR: NÍVEL X — NOME`. As dicas do nível 2 explicam o ritmo mais rápido e os 45 s para resolver, o comando para bloquear portas (e o atalho **P**), como reconhecer o ransomware pelo alerta laranja e resolvê-lo na NAS pela ordem do manual, a penalização de 5 s pelas ações erradas e o facto de o nível não ter fim. Se o nível seguinte não tiver dicas, ou se for o fim do jogo, o ecrã mantém a disposição original.

### Controlos e dicas do menu inicial

**Problema:** O menu inicial não mostrava todos os controlos: faltavam os atalhos do terminal (**Enter**, **A**, **P**, **Tab**, **↑/↓**, `clear`), as teclas **1–6** da NAS e a desistência na porta. Indicava também apenas **Esc** para fechar o manual e a NAS, que também fecham com **E**.

**Solução:** As instruções foram divididas em duas colunas para caberem no ecrã. A coluna da esquerda tem os controlos gerais, do terminal e da NAS; a da direita tem as dicas: como atender, para que serve cada equipamento, como identificar o IP atacante, que **A** e **P** só funcionam com a linha vazia, a penalização de 5 s por IP ou porta errados, que o tempo do cliente continua a contar na Sala de Servidores, que desistir ou deixar o tempo esgotar custa uma vida e que 3 incidentes seguidos dão +1 vida. A indicação **Prime ENTER para jogar** desceu para `y = 970`.

### Música

**Funcionalidade:** As músicas foram movidas de `images/` para `assets/audio/`, com nomes sem espaços: `melancholic_walk.mp3` e `run_as_fast_as_you_can.mp3`. A `BootScene` carrega-as e regista `gm.playMusic(key)`, que toca a faixa em ciclo com volume 0,35 e não a reinicia se já estiver a tocar. Cada nível define a sua faixa no campo `music` de `src/levels.js`: o menu inicial e o nível 1 usam *Melancholic Walk* e o nível 2 usa *Run As Fast As You Can*. A música continua entre a Receção, a Sala de Servidores e os ecrãs de fim de nível, mudando apenas quando a Receção do nível 2 começa ou quando o jogo volta ao nível 1. Por regra do browser, o som só começa depois da primeira interação do jogador com a página.

**Validação:** A sintaxe de `MenuScene.js`, `LevelCompleteScene.js`, `BootScene.js`, `ReceptionScene.js` e `levels.js` e `git diff --check` passaram. Ainda falta confirmar no browser que o texto do menu e do painel de dicas cabe no ecrã e que as músicas tocam e mudam no momento certo.

