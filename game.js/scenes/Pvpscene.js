// Define a classe PvpScene que estende a classe Scene do framework Phaser
export class PvpScene extends Phaser.Scene {
  // Construtor da classe
  constructor() {
    // Define o nome da cena como "PvpScene"
    super("PvpScene");
  }

  // Método chamado antes da criação para carregar assets
  preload() {
    // Carrega a imagem do tapete verde para a memória
    this.load.image("tapeteVerde", "assets/images/tapetecartasverde.png");
    // Carrega a imagem do tapete azul para a memória
    this.load.image("tapeteAzul", "assets/images/tapetecartasazul.png");
    // Carrega a imagem do verso da carta para a memória
    this.load.image("carta_verso", "assets/images/card_back.png");
  }

  // Método chamado quando a cena é criada
  create() {
    // Armazena a largura da escala da tela em uma variável L
    const L = this.scale.width;
    // Armazena a altura da escala da tela em uma variável A
    const A = this.scale.height;

    // Abre um prompt no navegador para obter o nome do Jogador 1, ou usa "P1" como padrão
    this.nomeP1 = prompt("Digite o nome do Jogador 1 (Esquerda):", "P1") || "P1";
    // Abre um prompt no navegador para obter o nome do Jogador 2, ou usa "P2" como padrão
    this.nomeP2 = prompt("Digite o nome do Jogador 2 (Direita):", "P2") || "P2";

    // Verifica se o nome do P1 tem mais de 10 caracteres e corta se necessário
    if (this.nomeP1.length > 10) this.nomeP1 = this.nomeP1.substring(0, 10);
    // Verifica se o nome do P2 tem mais de 10 caracteres e corta se necessário
    if (this.nomeP2.length > 10) this.nomeP2 = this.nomeP2.substring(0, 10);

    // Adiciona a imagem de fundo, posicionada no centro da tela
    this.add
      .image(L / 2, A / 2, "background1v1")
      // Ajusta o tamanho da imagem para preencher toda a tela
      .setDisplaySize(L, A)
      // Define a profundidade (camada) para -100, mantendo-a atrás de tudo
      .setDepth(-100);

    // Inicializa o objeto de estado do jogo dentro da variável global window.gameState
    window.gameState.pvp = {
      // Gera uma mão inicial de 10 cartas para o jogador 1
      maoP1: this.gerarCartasAleatorias(10),
      // Gera uma mão inicial de 10 cartas para o jogador 2
      maoP2: this.gerarCartasAleatorias(10),
      // Define o contador de vitórias do P1 como zero
      vitoriasP1: 0,
      // Define o contador de vitórias do P2 como zero
      vitoriasP2: 0,
      // Inicia na rodada 1
      rodadaAtual: 1,
      // Define o estado da pontuação desta rodada como -1 (aguardando)
      pontosP1NestaRodada: -1,
      // Define o estado da pontuação desta rodada como -1 (aguardando)
      pontosP2NestaRodada: -1,
    };

    // Inicializa o array de cartas selecionadas pelo jogador 1
    this.cartasSelecionadasP1 = [];
    // Inicializa o array de cartas selecionadas pelo jogador 2
    this.cartasSelecionadasP2 = [];
    // Define o índice de foco inicial do teclado para P1
    this.indiceFocoP1 = 0;
    // Define o índice de foco inicial do teclado para P2
    this.indiceFocoP2 = 0;

    // Cria o objeto de texto do título
    this.txtTitulo = this.add
      .text(L / 2, A * 0.05, `MODO 1v1 - RODADA 1 / 7`, {
        // Define a fonte Impact
        fontFamily: "Impact, sans-serif",
        // Define o tamanho da fonte em 32px
        fontSize: "32px",
        // Define a cor amarela
        fill: "#ffcc00",
        // Alinha o texto ao centro
        align: "center",
        // Configura a sombra com blur e cores neon
        shadow: {
          offsetX: 3,
          offsetY: 3,
          color: "#ff00ff",
          blur: 12,
          stroke: true,
          fill: true,
        },
      })
      // Define a origem do texto no seu centro
      .setOrigin(0.5);

    // Cria o objeto de texto do placar geral
    this.txtPlacarGeral = this.add
      .text(L / 2, A * 0.12, ` ${this.nomeP1}: 0  |   ${this.nomeP2}: 0`, {
        fontFamily: "Impact, sans-serif",
        fontSize: "24px",
        fill: "#ffd6ff",
        // Adiciona borda ao texto
        stroke: "#8a00ff",
        strokeThickness: 4,
        shadow: {
          offsetX: 0,
          offsetY: 0,
          color: "#ff00ff",
          blur: 16,
          fill: true,
        },
      })
      .setOrigin(0.5);
    // Cria um retângulo de fundo para o placar
    const fundoPlacar = this.add
      .rectangle(
        this.txtPlacarGeral.x,
        this.txtPlacarGeral.y,
        this.txtPlacarGeral.width + 40,
        this.txtPlacarGeral.height + 10,
        0x000000,
        0.45,
      )
      .setOrigin(0.5);

    // Ajusta a profundidade do fundo do placar
    fundoPlacar.setDepth(this.txtPlacarGeral.depth - 1);

    // Adiciona o tapete do jogador 1
    this.tapeteP1 = this.add
      .image(L * 0.25, A * 0.3, "tapeteVerde")
      // Define o tamanho fixo do tapete
      .setDisplaySize(420, 220);
    // Adiciona o tapete do jogador 2
    this.tapeteP2 = this.add
      .image(L * 0.75, A * 0.3, "tapeteAzul")
      .setDisplaySize(420, 220);

    // Cria o texto de status do jogador 1
    this.txtStatusP1 = this.add
      .text(L * 0.24, A * 0.44, "A ESCOLHER...", {
        fontFamily: '"Trebuchet MS", sans-serif',
        fontSize: "16px",
        fontWeight: "bold",
        fill: "#00ff00",
        shadow: {
          offsetX: 0,
          offsetY: 0,
          color: "#00ff00",
          blur: 6,
          fill: true,
        },
      })
      .setOrigin(0.5);

    // Cria o texto de status do jogador 2
    this.txtStatusP2 = this.add
      .text(L * 0.76, A * 0.44, "A ESCOLHER...", {
        fontFamily: '"Trebuchet MS", sans-serif',
        fontSize: "16px",
        fontWeight: "bold",
        fill: "#00ffff",
        shadow: {
          offsetX: 0,
          offsetY: 0,
          color: "#00ffff",
          blur: 6,
          fill: true,
        },
      })
      .setOrigin(0.5);

    // Cria um objeto gráfico para o botão do P1
    let gfxBtn1 = this.add.graphics();
    // Define cor de preenchimento e borda
    gfxBtn1.fillStyle(0x006600, 1).lineStyle(2, 0x00ff00, 1);
    // Desenha o retângulo arredondado do botão
    gfxBtn1
      .fillRoundedRect(L * 0.24 - 85, A * 0.51 - 18, 170, 36, 8)
      .strokeRoundedRect(L * 0.24 - 85, A * 0.51 - 18, 170, 36, 8);

    // Cria o texto dentro do botão do P1
    this.btnProntoP1 = this.add
      .text(L * 0.24, A * 0.51, `PRONTO ${this.nomeP1.toUpperCase()}`, {
        fontFamily: "Impact, sans-serif",
        fontSize: "16px",
        fill: "#ffffff",
        letterSpacing: 1,
      })
      .setOrigin(0.5)
      // Torna o texto clicável
      .setInteractive({ useHandCursor: true });

    // Repete a lógica do botão para o jogador 2
    let gfxBtn2 = this.add.graphics();
    gfxBtn2.fillStyle(0x005566, 1).lineStyle(2, 0x00ffff, 1);
    gfxBtn2
      .fillRoundedRect(L * 0.76 - 85, A * 0.51 - 18, 170, 36, 8)
      .strokeRoundedRect(L * 0.76 - 85, A * 0.51 - 18, 170, 36, 8);

    this.btnProntoP2 = this.add
      .text(L * 0.76, A * 0.51, `PRONTO ${this.nomeP2.toUpperCase()}`, {
        fontFamily: "Impact, sans-serif",
        fontSize: "16px",
        fill: "#ffffff",
        letterSpacing: 1,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    // Adiciona efeito visual ao passar o mouse sobre o botão P1
    this.btnProntoP1.on("pointerover", () => this.btnProntoP1.setScale(1.1));
    // Remove o efeito ao tirar o mouse
    this.btnProntoP1.on("pointerout", () => this.btnProntoP1.setScale(1.0));
    // Adiciona efeito ao passar o mouse sobre o botão P2
    this.btnProntoP2.on("pointerover", () => this.btnProntoP2.setScale(1.1));
    // Remove o efeito ao tirar o mouse
    this.btnProntoP2.on("pointerout", () => this.btnProntoP2.setScale(1.0));

    // Adiciona evento de clique no botão do P1 para chamar submeterJogada
    this.btnProntoP1.on("pointerdown", () => this.submeterJogada(1));
    // Adiciona evento de clique no botão do P2 para chamar submeterJogada
    this.btnProntoP2.on("pointerdown", () => this.submeterJogada(2));

    // Define a posição vertical Y do bolo de cartas central
    const Y_BOLO = A * 0.62;

    // Cria gráfico de divisórias
    let divisorias = this.add.graphics();
    divisorias.lineStyle(2, 0x333344);

    // Cria sombra para o bolo de cartas
    let sombraBolo = this.add.graphics();
    sombraBolo.fillStyle(0x000000, 0.4);
    sombraBolo.fillRect(L / 2 - 20, Y_BOLO - 30, 46, 68);
    // Envia a sombra para a camada de trás
    this.children.sendToBack(sombraBolo);

    // Cria o objeto de imagem para o bolo de cartas
    this.boloCartas = this.add.image(L / 2, Y_BOLO, "carta").setScale(0.55);
    // Adiciona uma animação de tween (tweening) de flutuação
    this.tweens.add({
      targets: this.boloCartas,
      scale: 0.6,
      duration: 1200,
      yoyo: true, // Faz a animação ir e voltar
      repeat: -1, // Repete infinitamente
      ease: "Sine.easeInOut",
    });
    // Torna o bolo de cartas clicável
    this.boloCartas.setInteractive({ useHandCursor: true });

    // Cria um texto de dica para o bolo
    let txtDicaBolo = this.add
      .text(L / 2, Y_BOLO - 52, "VER MÃOS", {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: "12px",
        fontWeight: "bold",
        fill: "#00ffcc",
        shadow: {
          offsetX: 0,
          offsetY: 0,
          color: "#00ffcc",
          blur: 4,
          fill: true,
        },
      })
      .setOrigin(0.5)
      // Começa invisível
      .setVisible(false);

    // Mostra o texto e aumenta o tamanho ao passar o mouse no bolo
    this.boloCartas.on("pointerover", () => {
      this.boloCartas.setScale(1.3);
      this.boloCartas.setTint(0x00ffcc);
      txtDicaBolo.setVisible(true);
    });

    // Esconde o texto e reseta o tamanho ao sair do bolo
    this.boloCartas.on("pointerout", () => {
      this.boloCartas.setScale(1.2);
      this.boloCartas.clearTint();
      txtDicaBolo.setVisible(false);
    });

    // Chama abrirPainelVerMaos ao clicar no bolo
    this.boloCartas.on("pointerdown", () => this.abrirPainelVerMaos());

    // Cria gráfico de seta para o P1
    this.setaP1 = this.add.graphics();
    this.setaP1.fillStyle(0x00ff00, 1).lineStyle(2, 0xffffff, 1);
    this.setaP1
      .fillTriangle(-10, -15, 10, -15, 0, 0)
      .strokeTriangle(-10, -15, 10, -15, 0, 0);

    // Cria gráfico de seta para o P2
    this.setaP2 = this.add.graphics();
    this.setaP2.fillStyle(0x00ffff, 1).lineStyle(2, 0xffffff, 1);
    this.setaP2
      .fillTriangle(-10, -15, 10, -15, 0, 0)
      .strokeTriangle(-10, -15, 10, -15, 0, 0);

    // Anima as setas com um movimento de "bounce"
    this.tweens.add({
      targets: [this.setaP1, this.setaP2],
      y: "-=8",
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // Define os mapeamentos de teclas para o teclado
    this.teclado = this.input.keyboard.addKeys({
      p1Esquerda: Phaser.Input.Keyboard.KeyCodes.A,
      p1Direita: Phaser.Input.Keyboard.KeyCodes.D,
      p1Selecionar: Phaser.Input.Keyboard.KeyCodes.G,
      p2Esquerda: Phaser.Input.Keyboard.KeyCodes.LEFT,
      p2Direita: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      p2Selecionar: Phaser.Input.Keyboard.KeyCodes.L,
    });

    // Inicializa arrays de containers de cartas
    this.containersP1 = [];
    this.containersP2 = [];

    // Desenha as mãos iniciais
    this.desenharMaosSimultaneas();

    // Cria o botão de sair
    let botaoSair = this.add
      .text(20, 740, "← Sair", {
        fontFamily: "Arial",
        fontSize: "13px",
        fill: "#ff99ff",
        backgroundColor: "#ff0000",
        padding: { x: 10, y: 5 },
      })
      .setInteractive({ useHandCursor: true })
      // Mantém o botão parado na tela, ignorando câmeras
      .setScrollFactor(0);

    // Volta para a cena de menu ao clicar em Sair
    botaoSair.on("pointerdown", () => this.scene.start("MenuScene"));
  }

  // Função que gera um Array de nomes de arquivos de cartas
  gerarCartasAleatorias(quantidade) {
    const naipes = ["clubs", "diamonds", "hearts", "spades"];
    const valores = ["02", "03", "04", "05", "06", "07", "08", "09", "10", "J", "Q", "K", "A"];
    let novasCartas = [];
    // Loop para preencher o array
    for (let i = 0; i < quantidade; i++) {
      novasCartas.push(
        `${naipes[Phaser.Math.Between(0, 3)]}_${valores[Phaser.Math.Between(0, 12)]}`,
      );
    }
    return novasCartas;
  }

  // Desenha os objetos visuais das mãos
  desenharMaosSimultaneas() {
    const pvpData = window.gameState.pvp;
    const L = this.scale.width;
    const A = this.scale.height;

    // Destrói os containers anteriores para limpar a tela
    this.containersP1.forEach((c) => c.destroy());
    this.containersP2.forEach((c) => c.destroy());
    this.containersP1 = [];
    this.containersP2 = [];

    // Lógica de posicionamento das cartas do P1
    let espacamentoP1 = 40;
    let startXP1 = L * 0.25 - ((pvpData.maoP1.length - 1) * espacamentoP1) / 2;
    pvpData.maoP1.forEach((chave, index) => {
      let x = startXP1 + index * espacamentoP1;
      let y = A * 0.82;
      let img = this.add.image(0, 0, chave).setScale(1.2);
      let borda = this.add
        .rectangle(0, 0, 46, 68, 0xffffff, 0)
        .setStrokeStyle(2, 0x00ff00);
      let container = this.add.container(x, y, [img, borda]);
      // Armazena dados dentro do container
      container.setData({
        valor: chave,
        selecionada: false,
        idxOriginal: index,
      });
      this.containersP1.push(container);
    });

    // Lógica de posicionamento das cartas do P2
    let espacamentoP2 = 40;
    let startXP2 = L * 0.75 - ((pvpData.maoP2.length - 1) * espacamentoP2) / 2;
    pvpData.maoP2.forEach((chave, index) => {
      let x = startXP2 + index * espacamentoP2;
      let y = A * 0.82;
      let img = this.add.image(0, 0, chave).setScale(1.2);
      let borda = this.add
        .rectangle(0, 0, 46, 68, 0xffffff, 0)//cor da borda
        .setStrokeStyle(2, 0x00ffff);
      let container = this.add.container(x, y, [img, borda]);
      container.setData({
        valor: chave,
        selecionada: false,//mantem cartas nao selecionadas
        idxOriginal: index,
      });
      this.containersP2.push(container);
    });

    // Atualiza os destaques de foco
    this.atualizarDestaqueFoco();
  }

  // Atualiza as cores e setas de indicação de foco
  atualizarDestaqueFoco() {
    this.containersP1.forEach((c, idx) => {
      let borda = c.getAt(1);
      // Se selecionada, borda amarela
      if (c.getData("selecionada")) {
        borda.setStrokeStyle(4, 0xffff00);
      } else if (idx === this.indiceFocoP1) {
        // Se em foco, borda branca
        borda.setStrokeStyle(3, 0xffffff);
      } else {
        // Padrão verde
        borda.setStrokeStyle(2, 0x00ff00);
      }
    });

    // Move a seta do P1 para o container em foco
    if (this.containersP1.length > 0 && this.containersP1[this.indiceFocoP1]) {
      let cardFocoP1 = this.containersP1[this.indiceFocoP1];
      this.setaP1.setVisible(true);
      this.setaP1.x = cardFocoP1.x;
      this.setaP1.y = cardFocoP1.y - 45;
    } else {
      this.setaP1.setVisible(false);
    }

    // Lógica de bordas e seta para o P2
    this.containersP2.forEach((c, idx) => {
      let borda = c.getAt(1);
      if (c.getData("selecionada")) {
        borda.setStrokeStyle(4, 0xffff00);
      } else if (idx === this.indiceFocoP2) {
        borda.setStrokeStyle(3, 0xffffff);
      } else {
        borda.setStrokeStyle(2, 0x00ffff);
      }
    });

    if (this.containersP2.length > 0 && this.containersP2[this.indiceFocoP2]) {
      let cardFocoP2 = this.containersP2[this.indiceFocoP2];
      this.setaP2.setVisible(true);
      this.setaP2.x = cardFocoP2.x;
      this.setaP2.y = cardFocoP2.y - 45;
    } else {
      this.setaP2.setVisible(false);
    }
  }

  // Loop de atualização do Phaser
  update() {
    const pvpData = window.gameState.pvp;

    // Lógica de inputs do P1
    if (pvpData.pontosP1NestaRodada === -1 && this.containersP1.length > 0) {
      // Input para mover foco para a esquerda
      if (Phaser.Input.Keyboard.JustDown(this.teclado.p1Esquerda)) {
        this.indiceFocoP1 = (this.indiceFocoP1 - 1 + this.containersP1.length) % this.containersP1.length;
        this.atualizarDestaqueFoco();
      }
      // Input para mover foco para a direita
      if (Phaser.Input.Keyboard.JustDown(this.teclado.p1Direita)) {
        this.indiceFocoP1 = (this.indiceFocoP1 + 1) % this.containersP1.length;
        this.atualizarDestaqueFoco();
      }
      // Input para selecionar carta
      if (Phaser.Input.Keyboard.JustDown(this.teclado.p1Selecionar)) {
        this.toggleSelecaoTeclado(1, this.indiceFocoP1);
      }
    }

    // Lógica de inputs do P2
    if (pvpData.pontosP2NestaRodada === -1 && this.containersP2.length > 0) {
      if (Phaser.Input.Keyboard.JustDown(this.teclado.p2Esquerda)) {//mover para esquerda
        this.indiceFocoP2 = (this.indiceFocoP2 - 1 + this.containersP2.length) % this.containersP2.length;
        this.atualizarDestaqueFoco();//muda o foco
      }
      if (Phaser.Input.Keyboard.JustDown(this.teclado.p2Direita)) {//mover para direita
        this.indiceFocoP2 = (this.indiceFocoP2 + 1) % this.containersP2.length;
        this.atualizarDestaqueFoco();
      }
      if (Phaser.Input.Keyboard.JustDown(this.teclado.p2Selecionar)) {//selecionar as cartas 
        this.toggleSelecaoTeclado(2, this.indiceFocoP2);
      }
    }
  }

 // Alterna a seleção de uma carta (seleciona se não estiver, desseleciona se já estiver)
toggleSelecaoTeclado(playerNum, indice) {
    // Armazena a altura da tela para usar nos cálculos de posição (Tween)
    const A = this.scale.height;
    
    // Verifica se é o Jogador 1 que está interagindo
    if (playerNum === 1) {
      // Obtém o objeto container da carta baseado no índice atual
      let container = this.containersP1[indice];
      // Verifica no dado interno se a carta está selecionada
      let sel = container.getData("selecionada");
      
      // Caso a carta NÃO esteja selecionada
      if (!sel) {
        // Bloqueia a seleção se o jogador já tiver selecionado 5 cartas
        if (this.cartasSelecionadasP1.length >= 5) return;
        // Marca o dado interno como true (selecionada)
        container.setData("selecionada", true);
        // Adiciona o container ao array de cartas escolhidas
        this.cartasSelecionadasP1.push(container);
        // Anima o movimento da carta para cima (posição Y = 30% da altura da tela)
        this.tweens.add({
          targets: container,
          y: A * 0.3,
          duration: 250,
          ease: "Back.Out", // Efeito de movimento "elástico" suave
        });
      } else {
        // Caso a carta JÁ esteja selecionada (deseleção)
        container.setData("selecionada", false);
        // Remove a carta do array de selecionadas usando o filter
        this.cartasSelecionadasP1 = this.cartasSelecionadasP1.filter((c) => c !== container);
        // Anima o retorno da carta para a posição original na mão (Y = 82% da altura)
        this.tweens.add({
          targets: container,
          y: A * 0.82,
          duration: 250,
          ease: "Back.Out",
        });
      }
    } else {
      // Lógica idêntica, mas aplicada aos containers e arrays do Jogador 2
      let container = this.containersP2[indice];
      let sel = container.getData("selecionada");
      if (!sel) {
        if (this.cartasSelecionadasP2.length >= 5) return;
        container.setData("selecionada", true);
        this.cartasSelecionadasP2.push(container);
        this.tweens.add({ targets: container, y: A * 0.3, duration: 250, ease: "Back.Out" });
      } else {
        container.setData("selecionada", false);
        this.cartasSelecionadasP2 = this.cartasSelecionadasP2.filter((c) => c !== container);
        this.tweens.add({ targets: container, y: A * 0.82, duration: 250, ease: "Back.Out" });
      }
    }
    // Atualiza visualmente os destaques e setas de foco
    this.atualizarDestaqueFoco();
}

// Submete a jogada para cálculo após o clique no botão "Pronto"
submeterJogada(playerNum) {
    // Acessa o objeto global de estado do jogo
    const pvpData = window.gameState.pvp;

    // Se for Jogador 1 e ele ainda não tiver pontuado nesta rodada (-1 indica aguardando)
    if (playerNum === 1 && pvpData.pontosP1NestaRodada === -1) {
      // Impede a submissão se nenhuma carta foi escolhida
      if (this.cartasSelecionadasP1.length === 0) return alert(`${this.nomeP1} precisa de selecionar cartas!`);
      // Calcula a pontuação usando as cartas selecionadas
      pvpData.pontosP1NestaRodada = this.calcularPontosBalatro(this.cartasSelecionadasP1, 1);
      // Atualiza o texto visual para confirmar que a jogada foi enviada
      this.txtStatusP1.setText("✅ JOGADA PRONTA!").setFill("#00ff00");
    } 
    // Repete a lógica se for Jogador 2
    else if (playerNum === 2 && pvpData.pontosP2NestaRodada === -1) {
      if (this.cartasSelecionadasP2.length === 0) return alert(`${this.nomeP2} precisa de selecionar cartas!`);
      pvpData.pontosP2NestaRodada = this.calcularPontosBalatro(this.cartasSelecionadasP2, 2);
      this.txtStatusP2.setText("✅ JOGADA PRONTA!").setFill("#00ffff");
    }

    // Verifica se AMBOS os jogadores já terminaram de jogar (se ambos são diferentes de -1)
    if (pvpData.pontosP1NestaRodada !== -1 && pvpData.pontosP2NestaRodada !== -1) {
      // Se sim, chama a função que resolve o vencedor da rodada
      this.processarFimDeRodadaSimultaneo();
    }
}
// Define a função que calcula a pontuação baseada na mão de cartas jogada
calcularPontosBalatro(listaContainers, playerNum) {
    // Acessa o objeto global de dados do PVP
    const pvpData = window.gameState.pvp;
    // Define um mapa para converter os nomes das cartas em valores numéricos para cálculo
    const valoresMap = {
      "02": 2, "03": 3, "04": 4, "05": 5, "06": 6, "07": 7, "08": 8, "09": 9, 10: 10,
      J: 11, Q: 12, K: 13, A: 14,
    };
    // Inicializa lista para armazenar os valores numéricos das cartas selecionadas
    let listaValores = [];
    // Inicializa lista para armazenar os naipes das cartas selecionadas
    let listaNaipes = [];
    // Inicializa a variável que somará o valor nominal de cada carta
    let somaValoresCartas = 0;

    // Inicia um loop para percorrer cada container de carta selecionada
    listaContainers.forEach((container) => {
      // Divide a string de valor da carta (ex: "hearts_02") para separar naipe e valor
      const parts = container.getData("valor").split("_");
      // Extrai o naipe (a primeira parte da string)
      const naipe = parts[0];
      // Extrai o valor textual da carta (a segunda parte)
      const valorTexto = parts[1];
      // Converte o texto para número usando o mapa definido acima
      const valorNumerico = valoresMap[valorTexto] || 0;
      // Adiciona o valor numérico à lista de valores
      listaValores.push(valorNumerico);
      // Adiciona o naipe à lista de naipes
      listaNaipes.push(naipe);
      // Soma o valor da carta ao total da mão
      somaValoresCartas += valorNumerico;
    });

    // Ordena os valores das cartas do menor para o maior
    listaValores.sort((a, b) => a - b);
    // Cria um objeto para contar quantas vezes cada valor aparece (frequência)
    let contagemValores = {};
    // Preenche o objeto com a contagem de cada carta
    listaValores.forEach((v) => (contagemValores[v] = (contagemValores[v] || 0) + 1));
    // Cria um array com as quantidades de repetição e ordena do maior para o menor
    let qtdeRepeticoes = Object.values(contagemValores).sort((a, b) => b - a);

    // Verifica se as 5 cartas formam uma sequência numérica (ex: 2,3,4,5,6)
    let ehSequencia = listaValores.length === 5 && listaValores.every((val, idx) => idx === 0 || val === listaValores[idx - 1] + 1);
    // Verifica se todas as 5 cartas possuem o mesmo naipe
    let ehFlush = listaValores.length === 5 && listaNaipes.every((n) => n === listaNaipes[0]);

    // Define os valores iniciais de fichas e multiplicadores (a pontuação base)
    let fichasBase = 5;
    let multBase = 1;
    // Se for um Straight Flush (sequência + flush), aplica o bônus máximo
    if (ehSequencia && ehFlush) { fichasBase = 100; multBase = 8; }
    // Se houver uma quadra (4 cartas iguais), aplica bônus
    else if (qtdeRepeticoes[0] === 4) { fichasBase = 60; multBase = 7; }
    // Se for um Full House (trinca + par), aplica bônus
    else if (qtdeRepeticoes[0] === 3 && qtdeRepeticoes[1] === 2) { fichasBase = 40; multBase = 4; }
    // Se for apenas uma sequência, aplica bônus
    else if (ehSequencia) { fichasBase = 30; multBase = 4; }
    // Se for uma trinca, aplica bônus
    else if (qtdeRepeticoes[0] === 3) { fichasBase = 30; multBase = 3; }
    // Se forem dois pares, aplica bônus
    else if (qtdeRepeticoes[0] === 2 && qtdeRepeticoes[1] === 2) { fichasBase = 20; multBase = 2; }
    // Se for um par, aplica bônus
    else if (qtdeRepeticoes[0] === 2) { fichasBase = 10; multBase = 2; }

    // Identifica qual mão do jogador global deve ser atualizada
    let maoGlobal = playerNum === 1 ? pvpData.maoP1 : pvpData.maoP2;
    // Loop para remover as cartas usadas da mão global do jogador
    listaContainers.forEach((c) => {
      // Encontra o índice da carta na mão atual
      let index = maoGlobal.indexOf(c.getData("valor"));
      // Se encontrada (index > -1), remove a carta da mão permanentemente
      if (index > -1) maoGlobal.splice(index, 1);
    });

    // Retorna o cálculo final da pontuação: (Fichas base + soma das cartas) x Multiplicador
    return (fichasBase + somaValoresCartas) * multBase;
  }

  // Alerta com a tabela de mãos
  abrirPainelVerMaos() {
    const listaMaos = "🃏 TABELA DE MÃOS 🃏\n\n" +//titulo
      "• Straight Flush: 5 cartas em sequência e do mesmo naipe.\n" +
      "• Four of a Kind: 4 cartas com o mesmo valor.\n" +
      "• Full House: Um trio (3) e um par (2) de valores iguais.\n" +
      "• Flush: 5 cartas do mesmo naipe.\n" +
      "• Straight: 5 cartas em sequência numérica.\n" +
      "• Three of a Kind: 3 cartas com o mesmo valor.\n" +
      "• Two Pair: Dois pares de valores diferentes.\n" +
      "• Pair: 2 cartas com o mesmo valor.\n" +
      "• High Card: A carta de maior valor na tua combinação.";
    alert(listaMaos);
  }

  // Resolve o resultado final da rodada
  processarFimDeRodadaSimultaneo() {
    const pvpData = window.gameState.pvp;
    let msg = `💥 CONFRONTO DA RODADA ${pvpData.rodadaAtual} RESOLVIDO!\n\n`;
    msg += `Pontuação ${this.nomeP1}: ${pvpData.pontosP1NestaRodada} pts\n`;
    msg += `Pontuação ${this.nomeP2}: ${pvpData.pontosP2NestaRodada} pts\n\n`;

    // Verifica vencedor da rodada
    if (pvpData.pontosP1NestaRodada > pvpData.pontosP2NestaRodada) {
      pvpData.vitoriasP1++;
      msg += `🏆 ${this.nomeP1.toUpperCase()} GANHOU A RODADA!`;////Se o P1 fez mais pontos, ele incrementa vitoriasP1 e adiciona o nome dele à mensagem de aviso.
    } else if (pvpData.pontosP2NestaRodada > pvpData.pontosP1NestaRodada) {
      pvpData.vitoriasP2++;
      msg += `🏆 ${this.nomeP2.toUpperCase()} GANHOU A RODADA!`;
    } else {//Caso as pontuações sejam iguais, ele define que houve um "EMPATE TÁTICO".
      msg += "🤝 EMPATE TÁTICO! Ninguém pontuou.";
    }

    alert(msg);//Exibe o resultado final daquela rodada em uma caixa de diálogo para os jogadores.

    // Checagem de fim de jogo
    if (pvpData.vitoriasP1 >= 5 || pvpData.vitoriasP2 >= 5 || pvpData.rodadaAtual >= 7) {//Se o limite máximo de 7 rodadas foi atingido.
      let vencedorFinal = "EMPATE COMPLETO";
      if (pvpData.vitoriasP1 > pvpData.vitoriasP2) vencedorFinal = this.nomeP1;//Se o P1 atingiu 5 vitórias
      if (pvpData.vitoriasP2 > pvpData.vitoriasP1) vencedorFinal = this.nomeP2;

      window.gameState.statusDoJogo = `FIM PVP: VITÓRIA DE ${vencedorFinal.toUpperCase()}`;
      this.exibirTelaVitoria(vencedorFinal);
    } else {
      // Repõe as mãos para a próxima rodada
      let cartasAComprarP1 = 10 - pvpData.maoP1.length;//Ele calcula quantas cartas foram usadas na rodada anterior (já que você removeu as usadas anteriormente).
      if (cartasAComprarP1 > 0) pvpData.maoP1 = pvpData.maoP1.concat(this.gerarCartasAleatorias(cartasAComprarP1));//Se o jogador ficou com menos de 10 cartas, ele chama a função gerarCartasAleatorias e usa o .concat() para "comprar" novas cartas, completando a mão de volta para 10. Isso garante que os jogadores sempre tenham cartas para jogar na rodada seguinte
      let cartasAComprarP2 = 10 - pvpData.maoP2.length;
      if (cartasAComprarP2 > 0) pvpData.maoP2 = pvpData.maoP2.concat(this.gerarCartasAleatorias(cartasAComprarP2));

      // Reseta variáveis para rodada nova
      pvpData.rodadaAtual++;//adiciona rodada
      pvpData.pontosP1NestaRodada = -1;// adiciona ponto 
      pvpData.pontosP2NestaRodada = -1;
      this.cartasSelecionadasP1 = [];//Cria um novo array vazio para o Jogador 1. Isso "limpa" qualquer carta que ele tivesse escolhido na rodada anterior, permitindo que ele faça uma nova seleção do zero.
      this.cartasSelecionadasP2 = [];
      this.indiceFocoP1 = 0;//Define o índice de foco do Jogador 1 como 0. Isso significa que, assim que a rodada começa, a seleção visual (o destaque/seta) voltará automaticamente para a primeira carta da mão dele.
      this.indiceFocoP2 = 0;

      // Atualiza interface
      this.txtStatusP1.setText("A ESCOLHER...").setFill("#00ff00");//Botao Escolher
      this.txtStatusP2.setText("A ESCOLHER...").setFill("#00ffff");
      this.txtTitulo.setText(`MODO 1v1  - RODADA ${pvpData.rodadaAtual} / 7`);//Titulo
      this.txtPlacarGeral.setText(`VITÓRIAS ➔ ${this.nomeP1}: ${pvpData.vitoriasP1}  |  ${this.nomeP2}: ${pvpData.vitoriasP2}`);//Texto
      this.desenharMaosSimultaneas();
    }
  }

  // Mostra tela de vitória final
  exibirTelaVitoria(vencedor) {
    const L = this.scale.width;
    const A = this.scale.height;

    // Bloqueia jogadas
    window.gameState.pvp.pontosP1NestaRodada = 999;
    window.gameState.pvp.pontosP2NestaRodada = 999;

    // Desenha cortina escura
    let cortinaEscura = this.add.graphics();
    cortinaEscura.fillStyle(0x000000, 0.85);//Cor 
    cortinaEscura.fillRect(0, 0, L, A);
    cortinaEscura.setDepth(100);//Profundidade dela

    let stringVitoria = vencedor === "EMPATE COMPLETO" ? "FIM DE JOGO\nEMPATE COMPLETO!" : `VITÓRIA DE\n${vencedor.toUpperCase()}`;// Tipo de final 

    // Cria texto e aplica animação "Juicy"
    let txtVitoriaFinal = this.add.text(L / 2, A / 2, stringVitoria, {
        fontFamily: "Impact, sans-serif", fontSize: "56px", fill: "#ffcc00", align: "center",//Alinhamento
        stroke: "#ff0055", strokeThickness: 6,//Cor
        shadow: { offsetX: 4, offsetY: 4, color: "#000000", blur: 10, fill: true },//Sombra
      })
      .setOrigin(0.5).setDepth(101).setScale(0);

    // Tweens de animação da tela de vitória
    this.tweens.add({
      targets: txtVitoriaFinal, scale: 1, duration: 1000, ease: "Bounce.easeOut",
      onComplete: () => {
        this.tweens.add({ targets: txtVitoriaFinal, scale: 1.06, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });//texto de Vitoria
      },
    });

    // Sai da cena após 4 segundos
    this.time.delayedCall(4000, () => {
      this.scene.start("GameOverScene");//Da gameover 
    });
  }
}