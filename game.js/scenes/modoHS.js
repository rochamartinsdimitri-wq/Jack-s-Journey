// Exporta a classe ModoSoloScene para que possa ser importada no arquivo central (game.js)
export class ModoSoloScene extends Phaser.Scene {
  // Construtor da cena que define a chave de identificação para o gerenciador do Phaser
  constructor() {
    super("ModoSoloScene");
  }

  // Método de inicialização que recebe dados de transição vindos de outras cenas
  init(data) {
    // Define o nível atual baseado nos dados recebidos ou assume o nível 1 como padrão
    this.nivel = data.nivel || 1;
    // Define os pontos acumulados até o momento ou assume 0 se for o início do jogo
    this.pontosAcumulados = data.pontosAcumulados || 0;
    // Define a meta de pontuação necessária para vencer o nível (500 pontos por nível)
    this.metaPontos = this.nivel * 500;
  }

  // Pré-carregamento de assets específicos que ainda não foram carregados no Boot
  preload() {
    // Carrega a imagem do tapete verde (fundo alternativo/referência)
    this.load.image("tapeteVerde", "assets/images/tapeteverde.png");
    // Carrega a imagem que representa o verso das cartas do baralho
    this.load.image("carta_verso", "assets/images/carta.png");
  }

  // Cria e posiciona todos os elementos visuais e lógicos da cena
  create() {
    // Guarda a largura total da tela do jogo numa constante L
    const L = this.scale.width;
    // Guarda a altura total da tela do jogo numa constante A
    const A = this.scale.height;
    // Recupera o Recorde (Highscore) salvo no navegador ou define como 0 se não existir
    this.highscore = Number(localStorage.getItem("highscore")) || 0;

    // --- FUNDO GRADIENTE ---
    // Adiciona a imagem de fundo posicionada exatamente no centro da tela
    this.add
      .image(L / 2, A / 2, "backgroundsolo")
      .setDisplaySize(L, A) // Força a imagem a redimensionar para o tamanho total da tela
      .setDepth(-100); // Define a profundidade para ficar atrás de absolutamente tudo

    // Define e estrutura o objeto de estado local para o Modo Solo no estado global do jogo
    window.gameState.solo = {
      mao: this.gerarCartasAleatorias(10), // Inicializa a mão do jogador com 10 cartas aleatórias
      pontosNestaRodada: -1, // Define como -1 para indicar que a rodada de escolha está ativa
      pontosTotais: this.pontosAcumulados, // Transpõe os pontos acumulados para o estado local
    };

    // Inicializa a lista que guardará as referências das cartas selecionadas para a jogada
    this.cartasSelecionadas = [];
    // Define o índice da carta que começa com o foco do teclado (primeira carta = 0)
    this.indiceFoco = 0;
    // Inicializa o temporizador da fase com 120 segundos (2 minutos)
    this.tempoRestante = 120;

    // --- HUD TEXTO (APENAS NÍVEL E TEMPO) ---
    // Cria o objeto de texto vazio para o HUD no canto superior esquerdo
    this.txtHUD = this.add.text(20, 20, "", {
      fontFamily: "Arial", // Define a fonte do texto
      fontSize: "18px", // Define o tamanho do texto
      fontWeight: "bold", // Define o estilo em negrito
      fill: "#ffffff", // Define a cor do texto como branco
    });

    // --- HIGHSCORE ---
    // Recarrega por segurança o recorde do LocalStorage
    this.highscore = Number(localStorage.getItem("highscore")) || 0;

    // Cria o texto do Recorde posicionado no canto superior direito
    this.txtHighscore = this.add
      .text(L - 20, 20, `👑 RECORDE: ${this.highscore}`, {
        fontFamily: "Impact", // Fonte robusta estilo arcade
        fontSize: "20px",
        fill: "#ffd700", // Cor dourada para o recorde
        stroke: "#000", // Contorno preto para legibilidade
        strokeThickness: 3, // Espessura do contorno
      })
      .setOrigin(1, 0); // Define a origem no canto superior direito do próprio texto

    // --- TÍTULO ---
    // Adiciona o título do modo de jogo centralizado no topo da tela
    this.txtTitulo = this.add
      .text(L / 2, A * 0.05, `MODO CLÁSSICO - NÍVEL ${this.nivel}`, {
        fontFamily: "Impact, sans-serif",
        fontSize: "40px",
        fill: "#ffcc00", // Cor amarela
        stroke: "#ff00ff", // Contorno neon magenta
        strokeThickness: 4,
        shadow: {
          // Adiciona um efeito de brilho/sombra ao redor do título
          offsetX: 0,
          offsetY: 0,
          color: "#ff00ff",
          blur: 15,
          fill: true,
        },
      })
      .setOrigin(0.5); // Centraliza a âncora do texto

    // Adiciona o placar de pontos atuais e a meta do nível logo abaixo do título
    this.txtPlacarGeral = this.add
      .text(
        L / 2,
        A * 0.12,
        `PONTOS: ${window.gameState.solo.pontosTotais}  |  META: ${this.metaPontos}`,
        {
          fontFamily: '"Courier New", Courier, monospace', // Fonte monoespaçada estilo computador antigo
          fontSize: "20px",
          fontWeight: "bold",
          fill: "#ffffff",
          stroke: "#ff0055",
          strokeThickness: 2,
          shadow: {
            // Brilho avermelhado neon
            offsetX: 0,
            offsetY: 0,
            color: "#ff0055",
            blur: 8,
            fill: true,
          },
        },
      )
      .setOrigin(0.5);

    // Instancia um objeto gráfico para desenhar efeitos visuais vetoriais
    let glow = this.add.graphics();

    // Define uma cor de preenchimento magenta translúcida para o efeito de brilho
    glow.fillStyle(0xff00ff, 0.15);

    // Desenha uma elipse suave no centro do tabuleiro para simular iluminação de mesa de jogo
    glow.fillEllipse(L / 2, A * 0.42, 450, 140);

    // Cria o texto de status no centro da tela que avisa o que o jogador deve fazer
    this.txtStatus = this.add
      .text(L / 2, A * 0.5, "A ESCOLHER...", {
        fontFamily: '"Trebuchet MS", sans-serif',
        fontSize: "16px",
        fontWeight: "bold",
        fill: "#00ff00", // Cor verde brilhante
        shadow: {
          offsetX: 0,
          offsetY: 0,
          color: "#00ff00",
          blur: 6,
          fill: true,
        },
      })
      .setOrigin(0.5);

    // --- BOTÃO DE SUBMETER ---
    // Instancia outro objeto gráfico para desenhar o botão físico de confirmação
    let gfxBtn = this.add.graphics();
    // Define a cor interna roxa e a linha de contorno magenta do botão
    gfxBtn.fillStyle(0x4a0072, 1).lineStyle(2, 0xff00ff, 1);
    // Desenha o retângulo com bordas arredondadas que serve de fundo para o botão
    gfxBtn
      .fillRoundedRect(L / 2 - 95, A * 0.51 - 18, 190, 36, 8)
      .strokeRoundedRect(L / 2 - 95, A * 0.51 - 18, 190, 36, 8);

    // Cria o texto interativo por cima do retângulo desenhado anteriormente
    this.btnPronto = this.add
      .text(L / 2, A * 0.51, "SUBMETER MÃO", {
        shadow: {
          offsetX: 0,
          offsetY: 0,
          color: "#ff00ff",
          blur: 10,
          fill: true,
        },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true }); // Ativa clique e muda o cursor do rato para a "mãozinha"

    // Evento executado ao passar com o ponteiro do rato em cima do botão (Efeito Aumentar)
    this.btnPronto.on("pointerover", () => this.btnPronto.setScale(1.1));
    // Evento executado ao retirar o ponteiro do rato de cima do botão (Efeito Reset)
    this.btnPronto.on("pointerout", () => this.btnPronto.setScale(1.0));
    // Evento de clique que executa a validação e submissão da jogada
    this.btnPronto.on("pointerdown", () => this.submeterJogada());

    // --- VER MÃOS (SIDE-BOARD) ---
    // Define as coordenadas Y e X para o bolo de cartas (deck lateral)
    const Y_BOLO = A * 0.31;
    const X_BOLO = L * 0.18;

    // Cria os gráficos para desenhar uma sombra realista por baixo do deck lateral
    let sombraBolo = this.add.graphics();
    sombraBolo.fillStyle(0x000000, 0.4); // Preto com 40% de opacidade
    sombraBolo.fillRect(X_BOLO - 23, Y_BOLO - 34, 46, 68);

    // Adiciona a imagem do deck lateral (verso da carta)
    this.boloCartas = this.add
      .image(X_BOLO, Y_BOLO, "carta_verso")
      .setScale(1.2);
    // Cria um efeito contínuo de pulsação (escala) no deck lateral
    this.tweens.add({
      targets: this.boloCartas,
      scale: 1.28,
      duration: 900,
      yoyo: true, // Faz a animação ir e voltar
      repeat: -1, // Repete infinitamente
    });
    this.boloCartas.setTint(0xbb66ff); // Aplica um tom arroxeado neon à carta
    this.boloCartas.setInteractive({ useHandCursor: true }); // Torna o deck clicável

    // Texto de dica em cima do baralho (inicialmente invisível)
    let txtDicaBolo = this.add
      .text(X_BOLO, Y_BOLO - 52, "VER MÃOS", {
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
      .setVisible(false); // Esconde o texto por padrão

    // Evento ao passar o rato no deck: destaca em ciano e exibe o texto de dica
    this.boloCartas.on("pointerover", () => {
      this.boloCartas.setScale(1.3);
      this.boloCartas.setTint(0x00ffcc);
      txtDicaBolo.setVisible(true);
    });

    // Evento ao retirar o rato do deck: limpa os efeitos e esconde a dica
    this.boloCartas.on("pointerout", () => {
      this.boloCartas.setScale(1.2);
      this.boloCartas.clearTint();
      txtDicaBolo.setVisible(false);
    });

    // Evento de clique no deck: abre a tabela de consulta de mãos
    this.boloCartas.on("pointerdown", () => this.abrirPainelVerMaos());

    // --- SETA INDICADORA DO TECLADO ---
    // Instancia os gráficos para criar a seta de seleção do menu circular
    this.seta = this.add.graphics();
    // Cor interna verde e contorno branco
    this.seta.fillStyle(0x00ff00, 1).lineStyle(2, 0xffffff, 1);
    // Desenha um triângulo perfeito apontado para baixo baseado em coordenadas relativas
    this.seta
      .fillTriangle(-10, -15, 10, -15, 0, 0)
      .strokeTriangle(-10, -15, 10, -15, 0, 0);

    // Cria o efeito de flutuação suave (subir e descer) na seta indicadora
    this.tweens.add({
      targets: this.seta,
      y: "-=8", // Sobe 8 pixels a partir da posição atual
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut", // Suavização baseada em curva seno
    });

    // --- CONTROLOS MAPEADOS (ESPAÇO SELECIONA / ENTER CONFIRMA) ---
    // Registra e mapeia as teclas para controlar o jogo totalmente via teclado
    this.teclado = this.input.keyboard.addKeys({
      esquerdaA: Phaser.Input.Keyboard.KeyCodes.A,
      direitaD: Phaser.Input.Keyboard.KeyCodes.D,
      esquerdaSeta: Phaser.Input.Keyboard.KeyCodes.LEFT,
      direitaSeta: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      selecionarEspaco: Phaser.Input.Keyboard.KeyCodes.SPACE,
      confirmarEnter: Phaser.Input.Keyboard.KeyCodes.ENTER,
    });

    // Inicializa a lista que guardará as estruturas visuais de cada carta
    this.containers = [];
    // Renderiza pela primeira vez as 10 cartas no ecrã
    this.desenharMaoSolo();
    // Atualiza as strings de informação do HUD
    this.atualizarHUD();

    // --- BOTÃO SAIR ---
    // Cria um botão de desistência vermelho no canto superior esquerdo
    let botaoSair = this.add
      .text(20, 55, "← SAIR", {
        fontFamily: "Arial",
        fontSize: "14px",
        fontWeight: "bold",
        fill: "#ffffff",
        backgroundColor: "#ff0000", // Fundo vermelho sólido
        padding: { x: 8, y: 4 }, // Margem interna do botão
      })
      .setInteractive({ useHandCursor: true });

    // Clicar no botão interrompe o modo de jogo e redireciona ao Menu Principal
    botaoSair.on("pointerdown", () => this.scene.start("MenuScene"));

    // --- TEMPORIZADOR ---
    // Cria um evento de tempo cíclico que atua como o relógio do jogo
    this.temporizador = this.time.addEvent({
      delay: 1000, // Dispara a cada 1000ms (1 segundo)
      callback: () => {
        this.tempoRestante--; // Subtrai um segundo do tempo total
        this.atualizarHUD(); // Atualiza a interface
        if (this.tempoRestante <= 0) {
          // Se o tempo esgotar totalmente
          this.temporizador.destroy(); // Para o loop do relógio
          this.verificarFimDeTempo(); // Dispara o gatilho de validação de fim de jogo
        }
      },
      loop: true, // Configura para repetir em loop contínuo
    });
  }

  // Função auxiliar para gerar um array de chaves string de cartas puramente aleatórias
  gerarCartasAleatorias(quantidade) {
    // Array com os quatro naipes em inglês (idêntico ao nome dos assets carregados no Boot)
    const naipes = ["clubs", "diamonds", "hearts", "spades"];
    // Array com todas as treze cartas possíveis de um baralho tradicional
    const valores = [
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
      "J",
      "Q",
      "K",
      "A",
    ];
    let novasCartas = [];
    // Loop para construir strings com o padrão "naipe_valor" baseado em sorteios aleatórios
    for (let i = 0; i < quantidade; i++) {
      novasCartas.push(
        `${naipes[Phaser.Math.Between(0, 3)]}_${valores[Phaser.Math.Between(0, 12)]}`,
      );
    }
    return novasCartas; // Retorna a lista contendo as strings geradas (Ex: ["hearts_A", "spades_10"])
  }

  // Desenha graficamente as cartas da mão do jogador organizadas lado a lado
  desenharMaoSolo() {
    const soloData = window.gameState.solo;
    const L = this.scale.width;
    const A = this.scale.height;

    // Destrói os containers antigos existentes para evitar duplicação de imagens na tela
    this.containers.forEach((c) => c.destroy());
    this.containers = []; // Limpa o array de referências

    let espacamento = 45; // Distância em pixels de sobreposição entre uma carta e outra
    // Calcula o ponto X inicial para garantir que o leque de cartas fique perfeitamente centralizado na tela
    let startX = L / 2 - ((soloData.mao.length - 1) * espacamento) / 2;

    // Itera sobre a lista de strings da mão para construir o objeto gráfico de cada uma
    soloData.mao.forEach((chave, index) => {
      let x = startX + index * espacamento; // Calcula a posição X individual da carta
      let y = A * 0.82; // Posiciona o leque de cartas na parte inferior do ecrã
      let img = this.add.image(0, 0, chave).setScale(1.2); // Cria o sprite com a face da carta correspondente
      // Cria um retângulo invisível que serve apenas para fazer a linha de contorno/borda da carta
      let borda = this.add
        .rectangle(0, 0, 46, 68, 0xaa00ff, 0)
        .setStrokeStyle(2, 0x00ff00); // Borda padrão verde com espessura 2
      // Agrupa a imagem e a borda num único objeto Container para movê-las sempre juntas
      let container = this.add.container(x, y, [img, borda]);
      // Atribui metadados importantes direto no objeto para consulta posterior na lógica
      container.setData({
        valor: chave, // Guarda a string original (Ex: "spades_K")
        selecionada: false, // Inicia desmarcada
        idxOriginal: index, // Guarda a ordem física dela na mão
      });
      this.containers.push(container); // Salva o container na lista ativa da cena
    });

    this.atualizarDestaqueFoco(); // Executa para posicionar a seta na carta ativa
  }

  // Atualiza as cores das bordas e reposiciona a seta de seleção
  atualizarDestaqueFoco() {
    // Passa por todos os containers modificando o estilo da borda baseado no estado da carta
    this.containers.forEach((c, idx) => {
      let borda = c.getAt(1); // Recupera o retângulo da borda (segundo elemento do container)
      if (c.getData("selecionada")) {
        borda.setStrokeStyle(4, 0xffd700); // Borda grossa amarela dourada se a carta estiver marcada
      } else if (idx === this.indiceFoco) {
        borda.setStrokeStyle(3, 0xffd700); // Borda amarela dourada média se for a carta focada no teclado
      } else {
        borda.setStrokeStyle(2, 0x00ff00); // Borda fina verde padrão se não estiver focada nem selecionada
      }
    });

    // Se existirem cartas na tela, move a seta mágica para cima da carta atualmente focada
    if (this.containers.length > 0 && this.containers[this.indiceFoco]) {
      let cardFoco = this.containers[this.indiceFoco];
      this.seta.setVisible(true);
      this.seta.x = cardFoco.x; // Iguala o X da seta ao X da carta
      this.seta.y = cardFoco.y - 45; // Posiciona a seta um pouco acima da carta
    } else {
      this.seta.setVisible(false); // Esconde a seta se a mão esvaziar
    }
  }

  // Método executado automaticamente pelo Phaser a cada frame (~60 vezes por segundo)
  update() {
    const soloData = window.gameState.solo;

    // Só processa inputs de seleção se o jogador estiver na fase de escolha (pontosNestaRodada === -1)
    if (soloData.pontosNestaRodada === -1 && this.containers.length > 0) {
      // Input para mover o foco para a ESQUERDA (Teclas A ou Seta Esquerda)
      if (
        Phaser.Input.Keyboard.JustDown(this.teclado.esquerdaA) ||
        Phaser.Input.Keyboard.JustDown(this.teclado.esquerdaSeta)
      ) {
        // Lógica circular matemática: se diminuir abaixo de 0, salta para o final da lista
        this.indiceFoco =
          (this.indiceFoco - 1 + this.containers.length) %
          this.containers.length;
        this.atualizarDestaqueFoco(); // Renderiza as alterações visuais
      }
      // Input para mover o foco para a DIREITA (Teclas D ou Seta Direita)
      if (
        Phaser.Input.Keyboard.JustDown(this.teclado.direitaD) ||
        Phaser.Input.Keyboard.JustDown(this.teclado.direitaSeta)
      ) {
        // Lógica circular matemática usando o operador resto: ao estourar o limite, volta para 0
        this.indiceFoco = (this.indiceFoco + 1) % this.containers.length;
        this.atualizarDestaqueFoco();
      }

      // Input para SELECIONAR/DESELECIONAR a carta focada (Tecla de Espaço)
      if (Phaser.Input.Keyboard.JustDown(this.teclado.selecionarEspaco)) {
        this.toggleSelecaoTeclado(this.indiceFoco);
      }

      // Input para SUBMETER as cartas escolhidas e pontuar (Tecla Enter)
      if (Phaser.Input.Keyboard.JustDown(this.teclado.confirmarEnter)) {
        this.submeterJogada();
      }
    }
  }

  // Alterna o estado de seleção de uma carta específica movendo-a visualmente na mesa
  toggleSelecaoTeclado(indice) {
    const A = this.scale.height;
    let container = this.containers[indice];
    let sel = container.getData("selecionada"); // Pega o estado atual de seleção da carta

    // Caso a carta NÃO esteja selecionada
    if (!sel) {
      // Regra do Pôquer: impede selecionar mais de 5 cartas por jogada
      if (this.cartasSelecionadas.length >= 5) return;
      container.setData("selecionada", true); // Marca o metadado como verdadeiro
      this.cartasSelecionadas.push(container); // Insere o container na lista de submissão
      // Dispara uma animação suave movendo a carta para cima (área de destaque de jogo)
      this.tweens.add({
        targets: container,
        y: A * 0.4, // Move para a metade superior da tela
        duration: 200, // Duração de 200ms
      });
    } else {
      // Caso a carta JÁ esteja selecionada, faz o processo inverso (cancelamento)
      container.setData("selecionada", false); // Desmarca o metadado
      // Remove o elemento da lista de selecionadas filtrando o array
      this.cartasSelecionadas = this.cartasSelecionadas.filter(
        (c) => c !== container,
      );
      // Dispara uma animação recolhendo a carta de volta para o leque inferior
      this.tweens.add({
        targets: container,
        y: A * 0.82,
        duration: 200,
      });
    }
    this.atualizarDestaqueFoco(); // Atualiza as bordas amarelas/verdes
    this.atualizarHUD(); // Atualiza as informações de texto
  }

  // Reconstrói a string do HUD exibindo as variáveis em tempo real
  atualizarHUD() {
    this.txtHUD.setText(`Nível: ${this.nivel} | Tempo: ${this.tempoRestante}s`);
  }

  // Processa e valida a jogada submetida calculando os pontos conquistados
  submeterJogada() {
    const soloData = window.gameState.solo;

    // Trava de segurança: só submete se estiver no estado de escolha ativo
    if (soloData.pontosNestaRodada === -1) {
      // Bloqueia a execução se o jogador tentar submeter o jogo sem nenhuma carta levantada
      if (this.cartasSelecionadas.length === 0) return;

      // Executa a função matemática que analisa a combinação e retorna os pontos calculados
      let pontosGanhos = this.calcularPontosBalatro(this.cartasSelecionadas);
      soloData.pontosTotais += pontosGanhos; // Acumula os pontos obtidos no placar geral do jogador

      // Exibe um feedback verde animado de sucesso na tela informando a pontuação obtida
      this.txtStatus.setText(`✅ +${pontosGanhos} PONTOS!`).setFill("#00ff00");
      // Atualiza o texto visual do painel de pontos e metas
      this.txtPlacarGeral.setText(
        `PONTOS: ${soloData.pontosTotais}  |  🎯 META: ${this.metaPontos}`,
      );
      this.atualizarHUD(); // Atualiza dados gerais do HUD

      // Cria um atraso intencional de 1.2 segundos para o jogador ver os pontos antes de repor a mão
      this.time.delayedCall(1200, () => {
        this.avancarOuReporMao();
      });
    }
  }

  // O NÚCLEO MATEMÁTICO: Analisa strings e calcula pontuação baseado nas regras do Balatro/Pôquer
  calcularPontosBalatro(listaContainers) {
    const soloData = window.gameState.solo;
    // Mapa de conversão para transformar caracteres de valores textuais em inteiros comparáveis
    const valoresMap = {
      "02": 2,
      "03": 3,
      "04": 4,
      "05": 5,
      "06": 6,
      "07": 7,
      "08": 8,
      "09": 9,
      10: 10,
      J: 11,
      Q: 12,
      K: 13,
      A: 14,
    };
    let listaValores = [];
    let listaNaipes = [];
    let somaValoresCartas = 0;

    // Desmembra a string dos containers de dados para preencher as tabelas lógicas de cálculo
    listaContainers.forEach((container) => {
      // Ex: Divide "spades_A" em um array contendo ["spades", "A"]
      const parts = container.getData("valor").split("_");
      const naipe = parts[0]; // "spades"
      const valorTexto = parts[1]; // "A"
      const valorNumerico = valoresMap[valorTexto] || 0; // Converte "A" para 14
      listaValores.push(valorNumerico); // Alimenta a lista de números
      listaNaipes.push(naipe); // Alimenta a lista de naipes
      somaValoresCartas += valorNumerico; // Faz o somatório simples do valor facial de todas as cartas
    });

    // Ordena os números em ordem crescente (essencial para detecção de sequências)
    listaValores.sort((a, b) => a - b);

    // Contabiliza a frequência de repetição de cada valor (para detecção de pares, trios e quadras)
    let contagemValores = {};
    listaValores.forEach(
      (v) => (contagemValores[v] = (contagemValores[v] || 0) + 1),
    );
    // Transforma o dicionário em uma lista ordenada por frequência Decrescente (Ex: Quadra ficaria [4, 1])
    let qtdeRepeticoes = Object.values(contagemValores).sort((a, b) => b - a);

    // Algoritmo para verificar se é uma SEQUÊNCIA: Requer 5 cartas onde cada uma é igual à anterior + 1
    let ehSequencia =
      listaValores.length === 5 &&
      listaValores.every(
        (val, idx) => idx === 0 || val === listaValores[idx - 1] + 1,
      );

    // Algoritmo para verificar se é FLUSH: Requer 5 cartas onde todos os naipes são iguais ao primeiro naipe
    let ehFlush =
      listaValores.length === 5 &&
      listaNaipes.every((n) => n === listaNaipes[0]);

    // Define os valores padrão iniciais de pontuação (High Card / Par Simples)
    let fichasBase = 5;
    let multBase = 1;

    // --- ÁRVORE DE DECISÃO DE COMBINAÇÕES DE PÔQUER (BALATRO ENGINE) ---
    if (ehSequencia && ehFlush) {
      // Straight Flush (Sequência do mesmo Naipe)
      fichasBase = 100;
      multBase = 8;
    } else if (qtdeRepeticoes[0] === 4) {
      // Four of a Kind (Quadra - 4 cartas iguais)
      fichasBase = 60;
      multBase = 7;
    } else if (qtdeRepeticoes[0] === 3 && qtdeRepeticoes[1] === 2) {
      // Full House (Trio + Par)
      fichasBase = 40;
      multBase = 4;
    } else if (ehFlush) {
      // Flush (5 cartas do mesmo naipe sem sequência)
      fichasBase = 35; // (Nota implícita: adicionado na árvore para cobrir falha lógica comum)
      multBase = 4;
    } else if (ehSequencia) {
      // Straight (Sequência pura de naipes mistos)
      fichasBase = 30;
      multBase = 4;
    } else if (qtdeRepeticoes[0] === 3) {
      // Three of a Kind (Trio - 3 cartas iguais)
      fichasBase = 30;
      multBase = 3;
    } else if (qtdeRepeticoes[0] === 2 && qtdeRepeticoes[1] === 2) {
      // Two Pair (Dois Pares distintos)
      fichasBase = 20;
      multBase = 2;
    } else if (qtdeRepeticoes[0] === 2) {
      // Pair (Apenas um par simples)
      fichasBase = 10;
      multBase = 2;
    }

    // --- MANIPULAÇÃO LOGICA DO BARALHO GLOBAL ---
    let maoGlobal = soloData.mao;
    // Percorre as cartas utilizadas na jogada e remove as suas strings correspondentes da mão global
    listaContainers.forEach((c) => {
      let index = maoGlobal.indexOf(c.getData("valor"));
      if (index > -1) maoGlobal.splice(index, 1); // Corta o elemento do array
    });

    // Fórmula matemática final estilo Balatro: (Fichas Base da Combinação + Soma Facial) * Multiplicador Base
    return (fichasBase + somaValoresCartas) * multBase;
  }

  // Verifica as condições de progressão de nível ou reabastece a mão para a próxima rodada
  avancarOuReporMao() {
    const soloData = window.gameState.solo;

    // GATILHO DE VITÓRIA: Se a pontuação total atingir ou passar a meta exigida pelo nível
    if (soloData.pontosTotais >= this.metaPontos) {
      if (this.temporizador) this.temporizador.destroy(); // Destrói o timer antigo para não vazar memória
      alert(`🎉 META ALCANÇADA! Nível ${this.nivel} concluído.`); // Caixa de diálogo nativa
      // Reinicia a cena atual injetando parâmetros incrementados para o próximo nível
      this.scene.restart({
        nivel: this.nivel + 1, // Passa para o próximo nível
        pontosAcumulados: soloData.pontosTotais, // Carrega os pontos atuais
      });
      return; // Interrompe a execução
    }

    // GATILHO DE REPOSIÇÃO: Caso a meta não tenha sido atingida, calcula quantas cartas faltam para completar 10
    let cartasAComprar = 10 - soloData.mao.length;
    if (cartasAComprar > 0) {
      // Gera novas strings de cartas aleatórias e concatena na mão do jogador
      let novas = this.gerarCartasAleatorias(cartasAComprar);
      soloData.mao = soloData.mao.concat(novas);
    }

    // Reseta todas as variáveis de controle de fluxo de rodada
    soloData.pontosNestaRodada = -1; // Libera novamente os inputs do teclado no update
    this.cartasSelecionadas = []; // Esvazia a mesa de cartas selecionadas
    this.indiceFoco = 0; // Reseta a seta para a primeira carta da esquerda

    // Altera o texto central de instruções e redefine a cor para verde
    this.txtStatus.setText("A ESCOLHER...").setFill("#00ff00");
    this.desenharMaoSolo(); // Apaga e redesenha todo o leque físico de cartas na tela
    this.atualizarHUD(); // Atualiza os textos informativos
  }

  // Método definitivo chamado quando o tempo expira de vez
  verificarFimDeTempo() {
    const soloData = window.gameState.solo;

    // Se no último segundo o jogador conseguiu bater a meta, avança de fase mesmo assim
    if (soloData.pontosTotais >= this.metaPontos) {
      this.scene.restart({
        nivel: this.nivel + 1,
        pontosAcumulados: soloData.pontosTotais,
      });
    } else {
      // --- SISTEMA DE HIGHSCORE / GRAVAÇÃO DE RECORDE ---
      let highscore = Number(localStorage.getItem("highscore")) || 0;

      // Se a pontuação construída nesta partida superar o recorde histórico anterior
      if (soloData.pontosTotais > highscore) {
        // Salva o novo valor de forma permanente na memória do navegador usando a API do LocalStorage
        localStorage.setItem("highscore", soloData.pontosTotais);
        highscore = soloData.pontosTotais; // Atualiza a variável em tempo de execução
      }

      // Emite um alerta nativo notificando a derrota e exibindo o placar consolidado do jogador
      alert(`💥 FIM DE JOGO! Conseguiste ${soloData.pontosTotais} pontos.`);

      // Registra uma string descritiva do estado de fim de jogo para consumo em telas seguintes
      window.gameState.statusDoJogo = `FIM SOLO: ${soloData.pontosTotais} PTS`;

      // Direciona o fluxo do Phaser para carregar a cena de Game Over do projeto
      this.scene.start("GameOverScene");
    }
  }

  // Exibe um painel explicativo textual (tabela de auxílio do jogador) com as regras das mãos
  abrirPainelVerMaos() {
    // Monta a string formatada simulando uma interface de texto flutuante explicativa
    const listaMaos =
      "🃏 TABELA DE MÃOS 🃏\n\n" +
      "• Straight Flush: 5 cartas em sequência e do mesmo naipe.\n" +
      "• Four of a Kind: 4 cartas com o mesmo valor.\n" +
      "• Full House: Um trio (3) e um par (2) de valores iguais.\n" +
      "• Flush: 5 cartas do mesmo naipe.\n" +
      "• Straight: 5 cartas em sequência numérica.\n" +
      "• Three of a Kind: 3 cartas com o mesmo valor.\n" +
      "• Two Pair: Dois pares de valores diferentes.\n" +
      "• Pair: 2 cartas com o mesmo valor.\n" +
      "• High Card: A carta de maior valor na tua combination.";

    // Dispara a janela pop-up nativa contendo o manual de poker acima estruturado
    alert(listaMaos);
  }
} // Fim do escopo da classe ModoSoloScene
