import { CardHelper } from "./CardHelper.js"; // Importa o utilitário responsável por gerir e distribuir o baralho de cartas

export class BossScene extends Phaser.Scene {
  constructor() {
    // Inicializa a cena dando-lhe o identificador único "BossScene"
    super("BossScene");
  }

  create() {
    // --- INICIALIZAÇÃO DA PARTIDA ---
    // Distribui automaticamente 3 cartas iniciais ao jogador usando o método estático do CardHelper
    CardHelper.distribuirCartasIniciais(3);

    const L = this.scale.width; // Armazena a largura total do ecrã de jogo
    const A = this.scale.height; // Armazena a altura total do ecrã de jogo

    // Escolhe aleatoriamente um dos dois chefes disponíveis para este confronto usando o gerador do Phaser
    const bossEscolhido = Phaser.Math.RND.pick(["BossRei", "BossJack"]);

    // Renderiza a imagem do boss escolhido no centro horizontal e ligeiramente abaixo do centro vertical (51% da altura)
    this.add.image(L / 2, A * 0.51, bossEscolhido).setScale(0.75); // Reduz o tamanho da imagem do boss para 75% da escala original

    // Cria uma cópia local das cartas que o jogador recolheu ao longo do nível, extraídas do estado global
    this.maoJogador = [...window.gameState.cartasRecolhidas];
    this.cardsContainers = []; // Array para guardar as referências visuais (Containers) de cada carta no ecrã
    this.criarMaoVisual(L, A); // Invoca o método para renderizar as cartas graficamente
    this.cartasSelecionadas = []; // Array que controlará as cartas que o jogador marcou para a jogada atual
    this.pontosAtuais = 0; // Inicializa a pontuação do jogador nesta rodada com 0
    this.alvoBoss = window.gameState.pontuacaoBoss * 10; // Define o objetivo de pontos com base na dificuldade do boss multiplicada por 10

    // --- INTERFACE DE UTILIZADOR (UI) ---
    // Define o nome de exibição estilizado com base na string do boss que foi sorteado
    const nomeBoss = bossEscolhido === "BossRei" ? "👑 REI SOMBRIO" : "🎭 JACK";

    // Adiciona o nome do chefe no topo do ecrã (Y = 40)
    this.add
      .text(L / 2, 40, nomeBoss, {
        font: "32px Arial",
        fill: "#ff00ff", // Cor magenta para destacar o chefe
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 6, // Adiciona uma borda preta espessa ao texto para melhorar a leitura
      })
      .setOrigin(0.5);

    // Cria o placar que mostra os pontos atuais do jogador face ao objetivo do Boss
    this.placarTexto = this.add
      .text(L / 2, 95, `0 / ${this.alvoBoss}`, {
        font: "28px Arial",
        fill: "#00ffff", // Cor ciano
        backgroundColor: "#111111", // Fundo cinzento escuro para simular uma caixa de texto
        padding: { x: 18, y: 10 },
      })
      .setOrigin(0.5);

    // Cria a linha de texto de feedback para orientar as jogadas ou exibir os combos feitos
    this.feedbackComboTexto = this.add
      .text(L / 2, 145, "Selecione até 5 cartas para jogar", {
        font: "20px Arial",
        fill: "#ffd700", // Cor dourada
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    // --- INDICADOR VISUAL DE MOEDAS PERMANENTE ---
    // Adiciona o ícone visual do saco/moeda no canto superior esquerdo
    this.moedasPainel = this.add.image(110, 45, "moedas").setScale(0.15);

    // Cria o texto descritivo ao lado do ícone com a quantia de moedas atual guardada no estado global
    this.moedasTexto = this.add
      .text(140, 40, window.gameState.moedas, {
        font: "22px Arial",
        fill: "#ffd700",
        fontStyle: "bold",
      })
      .setOrigin(0.3);

    // --- BOTÃO DA LOJA ---
    // Instancia o botão para aceder à loja no canto inferior direito do ecrã
    this.btnLoja = this.add
      .image(L - 120, A - 50, "btn_loja")
      .setScale(0.18)
      .setInteractive({ useHandCursor: true }); // Transforma em botão clicável alterando o ponteiro para a "mãozinha"

    // Adiciona o evento de clique para suspender o jogo e abrir a interface de compras
    this.btnLoja.on("pointerdown", () => {
      this.abrirLoja();
    });

    // --- BOTÃO JOGAR ---
    // Instancia o botão centralizado na parte inferior para submeter o ataque/combinação de cartas
    this.btnJogar = this.add
      .image(L / 2, A - 60, "btn_jogar")
      .setScale(0.18)
      .setInteractive({ useHandCursor: true });

    // Evento de gatilho para computar os pontos quando clicado
    this.btnJogar.on("pointerdown", () => {
      this.processarJogadaBalatro();
    });

    // Método de segurança para restaurar a escala original caso o rato saia abruptamente do botão
    this.btnJogar.on("pointerout", () => {
      this.btnJogar.setScale(0.18);
    });

    // --- BOTÃO E PAINEL DE AJUDA ---
    // Inicializa a estrutura lógica interna da tabela de ajuda (ficará oculta por padrão)
    this.criarPainelAjudaVisual(L, A);

    // Adiciona o botão físico de ajuda no canto inferior esquerdo
    let btnAjuda = this.add
      .image(120, A - 50, "btn_ajuda")
      .setScale(0.18)
      .setInteractive({ useHandCursor: true });

    // Torna o painel de ajuda visível quando o botão for acionado
    btnAjuda.on("pointerdown", () => {
      this.painelAjuda.setVisible(true);
    });

    // --- FUNÇÃO AUXILIAR: EFEITO HOVER ---
    // Função local para criar uma animação suave de aumento de tamanho quando o rato passa por cima (feedbacks visuais)
    const efeitoHover = (botao, escalaNormal) => {
      botao.on("pointerover", () => {
        botao.setScale(escalaNormal * 1.08); // Aumenta em 8% o tamanho do botão
      });
      botao.on("pointerout", () => {
        botao.setScale(escalaNormal); // Restaura a escala padrão
      });
    };

    // Aplica o efeito hover em todos os três botões principais da interface
    efeitoHover(this.btnJogar, 0.18);
    efeitoHover(this.btnLoja, 0.18);
    efeitoHover(btnAjuda, 0.18);
  }

  // ==========================================================================
  // LÓGICA DA LOJA (PREÇOS E ATUALIZAÇÃO VISUAL)
  // ==========================================================================
  abrirLoja() {
    // Se a loja já estiver aberta no ecrã, interrompe a execução para evitar duplicações
    if (this.painelLoja) return;

    // Cria um container Phaser na camada superior (Depth 600) para agrupar todos os elementos da interface da loja
    this.painelLoja = this.add.container(0, 0).setDepth(600);
    const centroX = this.scale.width / 2;
    const centroY = this.scale.height / 2;

    // Desenha o fundo da loja: um retângulo cinzento-escuro com opacidade e uma borda amarela fina
    this.painelLoja.add(
      this.add
        .rectangle(centroX, centroY, 440, 320, 0x222222, 0.95)
        .setStrokeStyle(3, 0xffd700),
    );

    // Mostra as moedas disponíveis de forma clara dentro da janela da loja
    let txtSaldoLoja = this.add
      .text(
        centroX,
        centroY - 120,
        `A tua Carteira: 🪙 ${window.gameState.moedas}`,
        { font: "16px Arial", fill: "#ffd700", fontStyle: "bold" },
      )
      .setOrigin(0.5);
    this.painelLoja.add(txtSaldoLoja);

    // Botão de fechar (X) posicionado no canto superior direito do menu da loja
    let btnFecharLoja = this.add
      .text(centroX + 190, centroY - 130, "X", {
        font: "25px Arial",
        fill: "#f00",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => {
        this.painelLoja.destroy(); // Elimina o container e liberta memória
        this.painelLoja = null; // Reseta a referência
      });
    this.painelLoja.add(btnFecharLoja);

    // Dicionário contendo os itens disponíveis para venda, os seus nomes e custos em moedas
    const novosPrecos = {
      carta: { nome: "Carta Extra Random", custo: 3, id: "carta" },
      multiplicador: {
        nome: "Facilitar Alvo (Alvo / 2)",
        custo: 5,
        id: "multiplicador",
      },
      tempo: { nome: "+10s de Bónus", custo: 2, id: "tempo" },
    };

    let y = centroY - 40; // Coordenada vertical inicial para desenhar as linhas de itens
    // Percorre cada item da loja gerando um botão interativo de texto dinamicamente
    Object.values(novosPrecos).forEach((item) => {
      let btn = this.add
        .text(centroX, y, `${item.nome}\nCusto: 🪙 ${item.custo} moedas`, {
          font: "15px Arial",
          fill: "#fff",
          backgroundColor: "#444",
          align: "center",
          padding: { x: 12, y: 8 },
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      // Configura o evento de clique para processar a transação comercial do item específico
      btn.on("pointerdown", () => this.comprarItem(item));
      this.painelLoja.add(btn); // Adiciona o botão ao container da loja
      y += 75; // Incrementa a coordenada Y para criar um distanciamento regular entre os itens
    });
  }

  comprarItem(item) {
    // Verifica se o saldo do jogador é igual ou superior ao custo do artigo pretendido
    if (window.gameState.moedas >= item.custo) {
      window.gameState.moedas -= item.custo; // Deduz o valor do saldo global

      // Atualiza o indicador de moedas no plano de fundo principal do Boss de imediato
      this.moedasTexto.setText(`${window.gameState.moedas}`);

      this.aplicarEfeito(item); // Processa a mecânica de bónus concedida pelo item
      alert("Comprado com sucesso: " + item.nome);

      // Fecha a loja destruindo a interface após a transação
      this.painelLoja.destroy();
      this.painelLoja = null;
    } else {
      // Alerta nativo caso o saldo seja insuficiente
      alert("Moedas insuficientes para esta compra!");
    }
  }

  aplicarEfeito(item) {
    // Avalia o ID único do produto comprado e dispara a mecânica correspondente
    switch (item.id) {
      case "carta":
        this.adicionarCartaExtra(); // Sorteia e insere uma nova carta na mão ativa do jogador
        break;
      case "multiplicador":
        this.alvoBoss = Math.floor(this.alvoBoss / 2); // Corta a vida/alvo do chefe para metade
        this.placarTexto.setText(
          `Pontos: ${this.pontosAtuais} / ${this.alvoBoss}`,
        ); // Atualiza o texto do placar
        break;
      case "tempo":
        window.gameState.tempoRestante += 10; // Adiciona 10 segundos extra ao temporizador global do jogo
        break;
    }
  }

  // ==========================================================================
  // DETALHES VISUAIS DA TABELA DE AJUDA
  // ==========================================================================
  criarPainelAjudaVisual(L, A) {
    // Inicializa o container do painel de ajuda oculto por padrão (Depth 500)
    this.painelAjuda = this.add.container(0, 0).setVisible(false).setDepth(500);

    // Cria um retângulo preto translúcido (alfa 0.85) que cobre todo o ecrã para escurecer a batalha
    let sombra = this.add.rectangle(L / 2, A / 2, L, A, 0x000000, 0.85);
    // Cria o fundo rígido claro da cartilha de ajuda, com borda verde-água fosforescente
    let fundoCard = this.add
      .rectangle(L / 2, A / 2, L * 0.9, A * 0.9, 0xf5f5f5)
      .setStrokeStyle(4, 0x00ffcc);
    this.painelAjuda.add([sombra, fundoCard]);

    // Título do painel posicionado no topo
    let titulo = this.add
      .text(L / 2, A * 0.08, "TABELA DE COMBINAÇÕES (EXEMPLOS)", {
        font: "22px Arial",
        fill: "#111",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.painelAjuda.add(titulo);

    // Banco de dados simulando a tabela oficial de combinações e pontuações do Balatro com exemplos reais de sprites
    const dadosMaos = [
      {
        nome: "High Card",
        desc: "[5 Fichas x 1 Mult]",
        cartas: ["hearts_A", "spades_10", "diamonds_05"],
      },
      {
        nome: "Pair (Par)",
        desc: "[10 Fichas x 2 Mult]",
        cartas: ["hearts_A", "spades_A", "clubs_03"],
      },
      {
        nome: "Two Pair (Dois Pares)",
        desc: "[20 Fichas x 2 Mult]",
        cartas: ["hearts_K", "clubs_K", "diamonds_08", "spades_08"],
      },
      {
        nome: "Three of a Kind (Trinca)",
        desc: "[30 Fichas x 3 Mult]",
        cartas: ["diamonds_Q", "spades_Q", "clubs_Q"],
      },
      {
        nome: "Straight (Sequência)",
        desc: "[30 Fichas x 4 Mult]",
        cartas: [
          "hearts_02",
          "clubs_03",
          "diamonds_04",
          "spades_05",
          "hearts_06",
        ],
      },
      {
        nome: "Full House",
        desc: "[40 Fichas x 4 Mult]",
        cartas: ["spades_J", "hearts_J", "clubs_J", "diamonds_02", "spades_02"],
      },
      {
        nome: "Four of a Kind (Quadra)",
        desc: "[60 Fichas x 7 Mult]",
        cartas: ["hearts_10", "spades_10", "clubs_10", "diamonds_10"],
      },
    ];

    // Desenha cada linha da tabela de mãos permitidas
    dadosMaos.forEach((mao, idx) => {
      let xLinha = L * 0.08; // Alinhamento esquerdo do texto descritivo
      let yLinha = A * (0.15 + idx * 0.1); // Distribuição vertical progressiva baseada no índice

      let txtNome = this.add.text(xLinha, yLinha, mao.nome, {
        font: "15px Arial",
        fill: "#b30000",
        fontStyle: "bold",
      });
      let txtDesc = this.add.text(xLinha, yLinha + 18, mao.desc, {
        font: "12px Arial",
        fill: "#555",
      });
      this.painelAjuda.add([txtNome, txtDesc]);

      let xCartaStart = L * 0.42; // Coordenada X onde começará a exibição em miniatura das cartas de exemplo
      mao.cartas.forEach((chaveCarta, cIdx) => {
        let xCarta = xCartaStart + cIdx * 45; // Espaçamento horizontal entre as mini-cartas da sequência
        let yCarta = yLinha + 15;

        // Adiciona e encolhe o sprite correspondente ao exemplo da carta de poker
        let imgExemplo = this.add
          .image(xCarta, yCarta, chaveCarta)
          .setScale(0.9);
        // Cria uma fina borda retangular cinzenta em redor de cada exemplo para melhor enquadramento
        let bordaExemplo = this.add
          .rectangle(xCarta, yCarta, 35, 50, 0xffffff, 0)
          .setStrokeStyle(1, 0x999999);
        this.painelAjuda.add([imgExemplo, bordaExemplo]);
      });
    });

    // Adiciona o botão de fechar na base do painel de ajuda para retornar ao confronto direto com o chefe
    let btnFechar = this.add
      .text(L / 2, A * 0.91, "VOLTAR AO CONFRONTO", {
        font: "16px Arial",
        fill: "#fff",
        backgroundColor: "#111",
        padding: { x: 20, y: 8 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.painelAjuda.setVisible(false));
    this.painelAjuda.add(btnFechar);
  }

  // ==========================================================================
  // ENGINE BALATRO & CONTROLES COMPLEMENTARES
  // ==========================================================================
  processarJogadaBalatro() {
    // Bloqueia o processamento se o jogador tentar jogar com o campo de seleção vazio
    if (this.cartasSelecionadas.length === 0) {
      alert("Selecione pelo menos uma carta para atacar!");
      return;
    }

    // Mapa de conversão das strings de valores das cartas para números reais equivalentes do Poker tradicional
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
    let somaValoresCartas = 0; // Acumulador para guardar o valor bruto de face das cartas selecionadas

    // Extrai e descodifica as propriedades textuais inseridas nos Containers das cartas escolhidas
    this.cartasSelecionadas.forEach((container) => {
      const chaveCompleta = container.getData("valor"); // Exemplo: "hearts_A"
      const parts = chaveCompleta.split("_");
      const naipe = parts[0]; // Exemplo: "hearts"
      const valorTexto = parts[1]; // Exemplo: "A"

      const valorNumerico = valoresMap[valorTexto] || 0; // Converte para inteiro (Ex: 14)
      listaValores.push(valorNumerico);
      listaNaipes.push(naipe);
      somaValoresCartas += valorNumerico; // Soma os valores individuais para somar às fichas base
    });

    // Ordena os valores por ordem crescente (indispensável para detetar sequências numéricas)
    listaValores.sort((a, b) => a - b);

    // Conta a frequência com que cada número se repete na mão jogada para descobrir pares/trincas/quadras
    let contagemValores = {};
    listaValores.forEach(
      (v) => (contagemValores[v] = (contagemValores[v] || 0) + 1),
    );
    // Extrai as quantidades de repetições e ordena do maior grupo para o menor (Ex: [3, 2] significa Full House)
    let qtdeRepeticoes = Object.values(contagemValores).sort((a, b) => b - a);

    let ehSequencia = false;
    let ehFlush = false;

    // Se o jogador submeteu exatamente 5 cartas, valida se há padrões estruturais complexos (Sequências/Flush)
    if (listaValores.length === 5) {
      // Verifica se cada item à frente é igual ao anterior + 1 consecutivamente
      ehSequencia = listaValores.every(
        (val, index) => index === 0 || val === listaValores[index - 1] + 1,
      );
      // Verifica se todos os naipes da mão são idênticos ao primeiro naipe registrado
      ehFlush = listaNaipes.every((n) => n === listaNaipes[0]);
    }

    // Variáveis base de pontuação seguindo a fórmula matemática clássica: (Fichas Base + Soma das Faces) * Multiplicador
    let maoNome = "Carta Alta";
    let fichasBase = 5;
    let multBase = 1;

    // --- ALGORITMO DE DETEÇÃO DE COMBINAÇÕES DE POKER ---
    if (ehSequencia && ehFlush) {
      maoNome = "Straight Flush!";
      fichasBase = 100;
      multBase = 8;
    } else if (qtdeRepeticoes[0] === 4) {
      maoNome = "Quadra (Four of a Kind)!";
      fichasBase = 60;
      multBase = 7;
    } else if (qtdeRepeticoes[0] === 3 && qtdeRepeticoes[1] === 2) {
      maoNome = "Full House!";
      fichasBase = 40;
      multBase = 4;
    } else if (ehSequencia) {
      maoNome = "Sequência (Straight)!";
      fichasBase = 30;
      multBase = 4;
    } else if (qtdeRepeticoes[0] === 3) {
      maoNome = "Trinca (Three of a Kind)!";
      fichasBase = 30;
      multBase = 3;
    } else if (qtdeRepeticoes[0] === 2 && qtdeRepeticoes[1] === 2) {
      maoNome = "Dois Pares (Two Pair)!";
      fichasBase = 20;
      multBase = 2;
    } else if (qtdeRepeticoes[0] === 2) {
      maoNome = "Um Par (Pair)!";
      fichasBase = 10;
      multBase = 2;
    }

    // Aplicação da fórmula matemática e computação do resultado do ataque
    let pontosRodada = (fichasBase + somaValoresCartas) * multBase;
    this.pontosAtuais += pontosRodada; // Adiciona os pontos calculados ao total acumulado da rodada

    // Atualiza dinamicamente os textos da interface para dar o feedback matemático da jogada ao utilizador
    this.feedbackComboTexto.setText(
      `${maoNome} ➔ (${fichasBase} + ${somaValoresCartas}) × ${multBase} = +${pontosRodada} pts!`,
    );
    this.placarTexto.setText(`Pontos: ${this.pontosAtuais} / ${this.alvoBoss}`);

    // Remove do inventário real de cartas as cartas que foram usadas nesta jogada e destrói o seu container gráfico
    this.cartasSelecionadas.forEach((container) => {
      let index = this.maoJogador.indexOf(container.getData("valor"));
      if (index > -1) this.maoJogador.splice(index, 1); // Corta o item do array lógico
      container.destroy(); // Apaga a imagem e o container do ecrã do Phaser
    });

    this.cartasSelecionadas = []; // Limpa o array de seleção para a próxima rodada de ataques
    this.verificarStatusJogo(); // Avalia se o jogador ganhou ou perdeu com a pontuação desta última jogada

    // Se o jogo ainda não acabou e o jogador ainda tem cartas, redesenha o resto da mão visual realinhada
    if (this.pontosAtuais < this.alvoBoss && this.maoJogador.length > 0) {
      this.criarMaoVisual(this.scale.width, this.scale.height);
    }
  }

  adicionarCartaExtra() {
    // Listas auxiliares para gerar uma carta totalmente aleatória (Random Card Drop)
    const naipes = ["clubs", "diamonds", "hearts", "spades"];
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
    const novaChave = `${naipes[Phaser.Math.Between(0, 3)]}_${valores[Phaser.Math.Between(0, 12)]}`;

    // Insere a nova string gerada tanto no estado global persistente como na mão ativa desta cena
    window.gameState.cartasRecolhidas.push(novaChave);
    this.maoJogador.push(novaChave);

    // Atualiza a representação visual na tela para que a nova carta apareça imediatamente para o jogador
    this.criarMaoVisual(this.scale.width, this.scale.height);
  }

  criarMaoVisual(L, A) {
    // Destrói os containers das cartas existentes para evitar fugas de memória e sobreposição gráfica
    this.cardsContainers.forEach((c) => c.destroy());
    this.cardsContainers = [];

    // Adapta dinamicamente o espaçamento horizontal caso o jogador acumule muitas cartas (evita que saiam da tela)
    let espacamento = this.maoJogador.length > 5 ? 55 : 75;
    // Descobre o ponto X inicial de renderização centralizado geometricamente com base no total de cartas
    let startX = L / 2 - ((this.maoJogador.length - 1) * espacamento) / 2;

    // Loop que constrói e renderiza graficamente cada carta no ecrã
    this.maoJogador.forEach((chave, index) => {
      let x = startX + index * espacamento; // Distribui o posicionamento horizontal de cada carta lado a lado
      let y = A * 0.78; // Fixa a altura do baralho na porção inferior (78% da altura da tela)

      let imagemCarta = this.add.image(0, 0, chave).setScale(1.8); // Carrega o sprite da carta numa escala visível
      // Desenha um retângulo de contorno verde para servir como indicador padrão (não selecionada)
      let borda = this.add
        .rectangle(0, 0, 70, 100, 0xffffff, 0)
        .setStrokeStyle(2, 0x00ff00);

      // Envelopa a imagem e a borda dentro de um Container posicionado nas coordenadas dinâmicas calculadas
      let container = this.add.container(x, y, [imagemCarta, borda]);
      // Atribui metadados essenciais ao container para que possamos monitorizar e ler o estado da carta no motor de jogo
      container.setData({ valor: chave, selecionada: false, borda: borda });

      // Habilita uma área interativa de clique personalizada dimensionada exatamente no tamanho geométrico da carta
      container.setInteractive({
        hitArea: new Phaser.Geom.Rectangle(-35, -50, 70, 100),
        hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      });

      // Regista o ouvinte de clique que irá chamar a lógica de seleção/desmarcação da carta
      container.on("pointerdown", () => this.toggleSelecaoCarta(container, A));
      this.cardsContainers.push(container); // Armazena a referência no nosso array de rastreamento
    });
  }

  toggleSelecaoCarta(container, A) {
    // Lê o metadado atual para verificar se a carta já estava previamente selecionada
    let estaSelecionada = container.getData("selecionada") || false;

    if (!estaSelecionada) {
      // Aplica a restrição de regras do Poker: impede a marcação se o jogador já selecionou 5 cartas
      if (this.cartasSelecionadas.length >= 5) {
        alert("Limite de 5 cartas atingido!");
        return;
      }

      container.setData("selecionada", true); // Inverte o estado lógico para verdadeiro
      this.cartasSelecionadas.push(container); // Insere o container no array de ataque

      // Altera a cor e espessura da borda da carta para magenta e aplica uma tonalidade rosada para feedback visual de seleção
      container.getAt(1).setStrokeStyle(6, 0xff00ff);
      container.getAt(0).setTint(0xff99ff);
    } else {
      // Lógica de Desmarcação: Reverte o estado se o jogador clicar numa carta já selecionada
      container.setData("selecionada", false);
      const index = this.cartasSelecionadas.indexOf(container);
      if (index > -1) this.cartasSelecionadas.splice(index, 1); // Remove da lista de ataque

      // Restaura as configurações originais: borda verde fina e remove o efeito de coloração tint
      container.getAt(1).setStrokeStyle(2, 0x00ff00);
      container.getAt(0).clearTint();
    }
  }

  verificarStatusJogo() {
    // Condição de Vitória: Caso a pontuação atual alcance ou ultrapasse a meta estipulada pelo Chefe
    if (this.pontosAtuais >= this.alvoBoss) {
      this.finalizarJogo("VITÓRIA!");
      return;
    }
    // Condição de Derrota (Soft-Lock): Se o jogador gastar todas as cartas da mão sem alcançar a pontuação alvo
    if (this.maoJogador.length === 0) {
      this.finalizarJogo("FIM DE JOGO");
      return;
    }
  }

  finalizarJogo(resultado) {
    // Grava a pontuação obtida na sessão global antes de mudar de ecrã para fins de estatística
    window.gameState.pontuacaoUltimaPartida = this.pontosAtuais;

    if (resultado === "VITÓRIA!") {
      // Se o jogador venceu o Boss estando no Nível 1, processa a transição e a dificuldade dinâmica do jogo
      if (window.gameState.nivelAtual === 1) {
        window.gameState.nivelAtual = 2; // Sobe o nível do jogo para o Nível 2

        // DIFICULDADE DINÂMICA: Redefine o multiplicador base do Boss do Nível 2 para 25, tornando o próximo alvo muito maior (250 pontos)
        window.gameState.pontuacaoBoss = 25;

        alert(
          "🏆 Chefe do Nível 1 Derrotado! A preparar a transição para o Nível 2...",
        );
        this.scene.start("L2Scene"); // Finaliza a cena atual e inicia a cena do Nível 2
      } else {
        // Se já venceu o Boss no Nível 2, o jogador alcança a Vitória Total do jogo
        window.gameState.statusDoJogo = "VITÓRIA!"; // Altera a flag lida pela tela de GameOver
        this.scene.start("GameOverScene"); // Transita para o ecrã final, que exibirá o menu especial de parabéns
      }
    } else {
      // Se o resultado for derrota por falta de cartas, direciona imediatamente para o ecrã de fim de jogo com a flag padrão
      window.gameState.statusDoJogo = "FIM DE JOGO";
      this.scene.start("GameOverScene");
    }
  }
} // Fim do escopo da classe BossScene
