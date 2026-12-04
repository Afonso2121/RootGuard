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

04/12/2026


