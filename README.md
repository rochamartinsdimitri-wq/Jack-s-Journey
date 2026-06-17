# Jack's Jorney

## Declaração de Intenção
O Jack's Journey é um jogo de plataforma 2D desenvolvido com Phaser.js que funde a agilidade dos jogos de ação com a vertente estratégica de um jogo de cartas. O jogador controla o "Jack" num confronto final contra bosses imponentes.

A mecânica central baseia-se num sistema de combate por turnos/mãos, onde o jogador deve recolher cartas espalhadas pelo cenário (dentro de caixas colecionáveis) e utilizá-las para montar combinações de "poker" (pares, trincas, sequências). Cada combinação realizada causa dano direto à vida do boss, que possui comportamentos e sprites aleatórios, tornando cada confronto uma experiência única. O jogo foca-se na gestão de recursos (moedas) e na tomada de decisão estratégica sob pressão, com um ambiente atmosférico inspirado no género roguelike.

## Funcionalidades e Interação
O Jack's Journey apresenta um sistema de interface imersiva, desenhado para manter o jogador no fluxo do combate.
**HUD de Combate Dinâmico**: Monitorização em tempo real da vida do Boss e saldo de moedas através de um painel estilizado.
**Motor de Efeito Neon**: Utilização de blendMode: 'ADD' e shaders personalizados para simular o brilho orgânico dos elementos do mundo.
**Modo "Focus"**: Ao selecionar cartas, o sistema aplica um filtro de persistência visual que destaca as escolhas do jogador.
**Sistema de Loja**: Painel reativo que permite a transação de recursos (cartas, multiplicadores) sem necessidade de transição de cena.

### Controlos de Teclado:
*Modo Normal:*
**SETAS:**Movimentação e pulo do Jack.
*BossFigth:*
**Clique:** Use o Mouse para selecionar.
*Modo Multiplayer*
**A|D:**Mudar cartas do Player 1.
**G(Select):**Seleciona cartas do Player 1.
**Setas(esquerda|direita):**Mudar cartas do Player 2.
**L(Select):**Seleciona cartas do Player 2.
*Modo Solo*
**SETAS:** Move qual carta esta selecionada.
**SPACEBAR:**Seleciona a carta.
**ENTER**Confirma a carta selecionada.

## Detalhes Técnicos e UI/UX
O motor do jogo utiliza o sistema de física do Phaser 3 para gerir as interações espaciais. A arquitetura de colisões foi desenhada para separar elementos sólidos de objetos de trigger:
**Physical Colliders:** Utilizados para o movimento do jogador em relação às plataformas, garantindo o comportamento sólido (o jogador não atravessa o chão).
**Overlap Triggers:** O coração da mecânica de cartas. Utiliza this.physics.add.overlap para detetar o contacto do jogador com as caixas de cartas. Ao contrário dos colliders, esta função permite que o jogador passe por cima da caixa enquanto desencadeia a lógica de recolha de cartas (revelarCarta).
**Boss Interaction Engine:** Na BossScene, a colisão é processada através de um sistema de verificação de proximidade que converte o dano das mãos de cartas em redução da variável bossVida, desencadeando tweens de feedback visual quando o Boss é atingido.
**State Management:** As colisões atualizam o window.gameState em tempo real, permitindo que o estado das cartas e a vida do Boss sejam preservados mesmo com transições de cena.

## Tecnologias Utilizadas
1-Phaser.js
2-JavaScript (ES6+)
3-Outras ferramentas, para criaçao de sprites
4-itch.io

## Como Executar o Projeto
1.Certifica-te de que tens um servidor local instalado (ex: Live Server no VS Code).
2.Abre o projeto na tua IDE.
3.Executa o ficheiro index.html através do servidor local

## Reflexão
O desenvolvimento deste projeto foi um desafio intenso de integração de mecânicas distintas. A maior dificuldade técnica surgiu ao conciliar o motor de física do Phaser com a lógica de jogo baseada em cartas, especificamente na gestão do estado das cartas na mão e na correta aplicação de dano ao boss. O tratamento de erros, como o TypeError de manipulação de bodies de física, obrigou-me a uma compreensão mais profunda do ciclo de vida dos objetos na cena.

Aprendi que a estruturação de cenas e a persistência de estados (window.gameState) são fundamentais para um fluxo de jogo coeso, especialmente ao transitar entre a exploração e a batalha. O maior ganho de aprendizagem foi, sem dúvida, a aplicação prática de tweens para feedback visual (como o efeito de dano e desaparecimento de caixas) e a gestão de recursos gráficos. Este projeto consolidou a minha capacidade de planear uma arquitetura que equilibra a lógica de jogo com uma experiência visual fluida, reforçando a importância de testar e debugar o código de forma incremental.

## Créditos e Assets
Assets de terceiros:
3 Cyberpunk Sprites Pixel Art- https://free-game-assets.itch.io/free-3-cyberpunk-sprites-pixel-art 
Street Animal Pixel Art- https://free-game-assets.itch.io/free-street-animal-pixel-art-asset-pack
Cartas- https://kenney.nl/assets/playing-cards-pack
IA Generativa:
A ferramenta Gemini e GPT foi utilizada para auxiliar na estruturação da lógica da BossScene e na resolução de erros de colisão física (TypeError de body), e criaçao de imagens e sprites.
---
**Autor:** Dimitri Martins Nº29684