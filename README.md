# RootGuard
DIA 26/11/26
Geração do fundo da tela principal com o chatgpt e spritesheet do boneco controlado pelo jogador. Criação da pasta images.
Problemas 
Formou primeiro uma tela base com cadeiras demasiado próximas então deduzi que daria problemas com a interação dos clientes, por isso pedi para as afastar.
A spritesheet não ficava bem dividida com a resolução que o chat escolheu (nao ficava com um numero de pixeis inteiro) logo tive de pedir para criar uma spritesheet com uma resolução divisivel.


DIA 03/12/2026
Caminhos incorretos. O index.html estava dentro da pasta src/, mas os caminhos dos scripts assumiam que estava na raiz do projeto. O browser devolvia erros 404 e o jogo não arrancava. Foi resolvido corrigindo os caminhos.
Maiúsculas no nome do ficheiro. O código carregava technician.png, mas o ficheiro chama-se Technician.png. Como o servidor distingue maiúsculas de minúsculas, a imagem não era encontrada. Foi corrigido o nome no código.
Fundo cortado. O canvas estava limitado a 800×600 px, enquanto o fundo tem 1435×1096 px, por isso só se via uma parte da sala. O canvas foi ajustado ao tamanho do fundo e foi configurada escala automática (Phaser.Scale.FIT) para o jogo caber na janela.
Técnico cortado e demasiado grande. A spritesheet original tinha 1254×1254 px em 4×4 frames, o que dá 313,5 px por frame, e o Phaser só aceita valores inteiros. A imagem foi recortada para 1252×1252 px, ficando com frames exatos de 313×313 px, e a escala do técnico foi reduzida para metade.
Técnico sem animação. Ainda não tinham sido criadas as animações, por isso ele só mostrava um frame e não se virava ao andar. Este ponto ainda está por implementar.
