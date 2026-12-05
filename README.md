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

**Solução:** Foram criadas animações para as quatro direções, e a direção é mantida na pose parada. Nas diagonais, a animação prioriza a direção vertical.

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

**Solução:** O livro abre um manual com exemplos de comandos `iptables`, instruções para limpar o terminal e dicas para identificar o IP que aparece repetidamente como `FALHOU`. O manual pode ser fechado com **E** ou **Esc**. O comando para bloquear uma porta é apenas informativo e ainda não é validado pelo jogo.

