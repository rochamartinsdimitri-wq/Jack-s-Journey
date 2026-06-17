// ============================================================================
// TUTORIAL SCENE - COM OBSTÁCULOS, RECOMPENSAS E TRANSIÇÃO SUAVE (FADE)
// ============================================================================
// Define e exporta a classe TutorialScene herdando as funcionalidades da classe Scene do Phaser
export class TutorialScene extends Phaser.Scene {
  // Construtor da classe que define o nome de registo da cena no ecossistema Phaser
  constructor() {
    super("TutorialScene");
  }

  // Método chamado automaticamente pelo Phaser para configurar a cena e os seus objetos iniciais
  create() {
    // Adiciona a imagem de fundo, configurando a sua posição, ponto de origem e escala
    this.background = this.add
      .image(0, 0, "background_fase2")
      .setOrigin(0, 0) // Define a âncora no canto superior esquerdo (coordenadas 0,0)
      .setDisplaySize(this.scale.width, this.scale.height) // Força a imagem a redimensionar-se para cobrir toda a tela atual
      .setScrollFactor(0) // Define fator de rolagem como 0 para que o fundo fique fixo enquanto a câmara se move
      .setDepth(-1); // Garante que a profundidade z-index seja negativa, mantendo o fundo atrás de todos os elementos

    // Define o comprimento horizontal máximo em pixels que o mapa desta fase terá
    this.comprimentoFase = 1600;
    // Define a altura vertical útil da fase mapeada diretamente com base na altura da tela
    this.alturaFase = this.scale.height;
    // Inicializa o índice/ponteiro das falas do guião do tutorial em 0
    this.passoTutorial = 0;
    // Flag de controle lógico criada para impedir que múltiplas transições de cena ocorram ao mesmo tempo
    this.isTransitioning = false;

    // Inicia um efeito visual de Fade-In (a tela clareia gradualmente a partir do preto) com duração de 800ms
    this.cameras.main.fadeIn(800, 0, 0, 0);

    // Invoca o método auxiliar interno responsável por registar e configurar as spritesheets de animação
    this.criarAnimacoesDoTutorial();

    // 2. Cenário Base (Chão Seguro)
    // Inicializa um grupo estático da física arcade dedicado a agrupar todos os blocos de chão rígido
    this.platforms = this.physics.add.staticGroup();
    // Loop iterativo executado para distribuir os blocos de chão ao longo de toda a extensão horizontal da fase
    for (let x = 0; x < this.comprimentoFase + 200; x += 128) {
      // Se a textura gráfica do chão estiver devidamente carregada na memória do jogo, renderiza o asset
      if (this.textures.exists("chao")) {
        this.platforms
          .create(x, this.alturaFase - 32, "chao")
          .setOrigin(0, 0)
          .refreshBody(); // Notifica o motor físico da nova posição e tamanho do corpo estático
      } else {
        // Caso a textura falte, gera um retângulo geométrico cinzento sólido como alternativa de segurança (fallback)
        let bloco = this.add.rectangle(
          x + 64,
          this.alturaFase - 16,
          128,
          32,
          0x555555,
        );
        this.physics.add.existing(bloco, true); // Ativa e injeta propriedades físicas de corpo estático no retângulo
        this.platforms.add(bloco); // Insere o retângulo criado no grupo unificado de plataformas
      }
    }

    // 3. OBSTÁCULOS E ELEMENTOS ADICIONADOS
    // Cria um grupo estático para gerir a caixa interativa que libertará a carta de treino do tutorial
    this.caixaTutorial = this.physics.add.staticGroup();
    // Instancia o objeto da caixa nas coordenadas designadas e reduz a sua escala para 25% do tamanho padrão
    this.caixaTutorial
      .create(550, this.alturaFase - 160, "caixa")
      .setScale(0.25)
      .refreshBody(); // Ajusta a caixa de colisão física para coincidir perfeitamente com a nova escala visual

    // Cria e posiciona uma plataforma flutuante estática no ar para testar a mecânica de salto do jogador
    this.platforms
      .create(900, this.alturaFase - 160, "plataforma")
      .setScale(0.25)
      .refreshBody();

    // Configura e inicializa um grupo físico dinâmico modificado para gerir as moedas coletáveis do tutorial
    this.moedasTutorial = this.physics.add.group({
      allowGravity: false, // Desativa os efeitos de gravidade para que as moedas fiquem estáticas a flutuar no ar
      immovable: true, // Impede que as moedas sejam movidas do lugar caso o jogador colida lateralmente com elas
    });
    // Loop que distribui uma sequência de 3 moedas por cima da plataforma aérea com um intervalo horizontal de 60px
    for (let i = 0; i < 3; i++) {
      let moeda = this.moedasTutorial.create(
        840 + i * 60,
        this.alturaFase - 210,
        "moeda",
      );
      moeda.setScale(1.5); // Amplia o tamanho visual do asset da moeda para melhor visibilidade
      // Se a chave de animação correspondente ao giro da moeda existir, inicia a reprodução contínua
      if (this.anims.exists("girar_moeda")) moeda.play("girar_moeda");
    }

    // Cria um grupo físico estático dedicado para os perigos do mapa (espinhos de dano)
    this.espinhosTutorial = this.physics.add.staticGroup();
    // Posiciona um obstáculo de espinhos no solo para que o jogador aprenda a contornar ameaças
    this.espinhosTutorial
      .create(1250, this.alturaFase - 30, "espinho")
      .setScale(0.5)
      .refreshBody();

    // 4. Criar o Jogador
    // Instancia o sprite físico dinâmico do protagonista (biker) definindo as suas coordenadas de nascimento na fase
    this.player = this.physics.add.sprite(
      100,
      this.alturaFase - 150,
      "biker_idle",
    );
    // Configura o corpo físico do jogador para bloquear movimentos que tentem ultrapassar os cantos limites do ecrã
    this.player.body.setCollideWorldBounds(true);
    // Redimensiona o retângulo interno da caixa de colisão para tornar a jogabilidade mais precisa
    this.player.body.setSize(20, 32);
    // Move o ponto de origem interno (offset) da caixa de colisão para alinhá-la com os pés do sprite
    this.player.body.setOffset(14, 16);

    // --- CONFIGURAÇÃO DO GERENCIADOR DE COLISÕES (FÍSICA) ---
    this.physics.add.collider(this.player, this.platforms); // Estabelece colisão física rígida entre o jogador e o solo/plataformas
    this.physics.add.overlap(
      this.player,
      this.caixaTutorial,
      this.revelarCartaTutorial,
      null,
      this,
    ); // Regista o gatilho de sobreposição que executa a função de revelação ao tocar na caixa
    this.physics.add.overlap(
      this.player,
      this.moedasTutorial,
      this.recolherMoedaTutorial,
      null,
      this,
    ); // Regista o gatilho de sobreposição para a recolha de moedas
    this.physics.add.overlap(
      this.player,
      this.espinhosTutorial,
      this.tocarEspinhoTutorial,
      null,
      this,
    ); // Regista o gatilho de sobreposição de perigo para quando o jogador pisar os espinhos

    // 5. Câmara e Limites
    // Restringe os eixos máximos de movimento horizontal e vertical da câmara aos limites exatos da fase
    this.cameras.main.setBounds(0, 0, this.comprimentoFase, this.alturaFase);
    // Restringe as coordenadas operacionais onde a física do motor processará cálculos de colisões de objetos
    this.physics.world.setBounds(
      0,
      0,
      this.comprimentoFase + 100,
      this.alturaFase,
    );
    // Ordena à câmara que siga o jogador continuamente, aplicando uma interpolação linear suave (lerp) de 0.05
    this.cameras.main.startFollow(this.player, true, 0.05, 0.05);

    // Cria um mapeamento de atalhos em tempo real associado às quatro setas direcionais padrão do teclado
    this.cursors = this.input.keyboard.createCursorKeys();

    // 6. Caixa de Diálogo do Locutor
    // Desenha um retângulo na interface para servir de plano de fundo translúcido para as caixas de falas
    this.fundoLocutor = this.add
      .rectangle(
        this.scale.width / 2,
        85,
        this.scale.width - 100,
        90,
        0x12001f,
        0.92,
      )
      .setOrigin(0.5)
      .setScrollFactor(0) // Garante que a barra de diálogo fique travada no HUD da interface de utilizador sem rolar com o mapa
      .setStrokeStyle(3, 0xff00ff); // Adiciona um contorno neon cor-de-rosa na caixa de texto

    // Configura e inicia um efeito de interpolação (Tween) contínuo para fazer o painel "pulsar" alterando a sua opacidade
    this.tweens.add({
      targets: this.fundoLocutor,
      alpha: 0.75, // Diminui o canal alfa até 0.75
      duration: 1200, // Duração de 1.2 segundos para concluir cada ciclo
      yoyo: true, // Quando atinge o valor, faz o percurso inverso restaurando a opacidade
      repeat: -1, // Valor negativo indica repetição infinita em loop permanente
    });

    // Inicializa a instância do campo de texto dinâmico que irá renderizar as ordens do locutor
    this.textoLocutor = this.add
      .text(90, 55, "", {
        fontFamily: "Arial",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 4, // Aplica uma borda preta espessa ao texto para legibilidade sobre cenários claros
        wordWrap: { width: this.scale.width - 180 }, // Quebra linhas de texto automaticamente se o tamanho exceder o limite horizontal
      })
      .setScrollFactor(0); // Fixa o componente de texto permanentemente no ecrã do HUD

    // Cria o botão de texto interativo para os jogadores que preferirem ignorar o tutorial
    this.btnSaltar = this.add
      .text(this.scale.width - 110, this.alturaFase - 40, "Saltar [S] ➔", {
        font: "bold 14px Arial",
        fill: "#aaaaaa",
      })
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true }); // Modifica a área útil e altera o ponteiro para o ícone de clique

    // Adiciona o evento para despoletar a transição de saída da cena caso o botão seja clicado
    this.btnSaltar.on("pointerdown", () => this.finalizarTutorialComFade());
    // Mapeia fisicamente a tecla S do teclado para servir como atalho rápido de pulo
    this.teclaS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);

    // Dispara a rotina interna para processar e exibir a primeira linha de introdução narrativa do jogo
    this.proximaFala();

    // Instancia o botão de emergência rápida para permitir a saída imediata do jogo de volta ao menu principal
    let botaoSair = this.add.text(20, 740, "← Sair", {
      fontFamily: "Arial",
      fontSize: "13px",
      fill: "#ffffff",
      backgroundColor: "#ff0000",
      padding: { x: 10, y: 5 },
    });
    botaoSair.setInteractive({ useHandCursor: true });
    botaoSair.setScrollFactor(0); // Fixa o botão no HUD impedindo que saia da tela durante as corridas
    // Configura o evento de clique do botão "Sair" limpando a execução atual e chamando o Menu Principal
    botaoSair.on("pointerdown", () => {
      this.scene.start("MenuScene");
    });
  }

  // Método do ciclo de vida que o Phaser executa de forma contínua a cada novo frame gerado no jogo
  update() {
    // Interrompe o processamento se o objeto do jogador falte, se o corpo físico esteja ausente ou se já estiver em transição
    if (!this.player || !this.player.body || this.isTransitioning) return;

    // Monitoriza em tempo real se a tecla S foi pressionada neste frame para saltar a lição
    if (Phaser.Input.Keyboard.JustDown(this.teclaS)) {
      this.finalizarTutorialComFade();
    }

    // --- LÓGICA DE MOVIMENTAÇÃO LATERAL E COMPORTAMENTAL DO JOGADOR ---
    if (this.player.body.touching.down) {
      // Condicional acionada exclusivamente se o jogador estiver pisando firmemente sobre uma superfície sólida
      if (this.cursors.left.isDown) {
        this.player.body.setVelocityX(-180); // Move o corpo do personagem para a esquerda com velocidade negativa fixa
        this.player.flipX = true; // Inverte horizontalmente a orientação gráfica do sprite para olhar à esquerda
        this.player.anims.play("biker_run", true); // Dispara a animação cíclica de corrida contínua
        if (this.passoTutorial === 1) this.proximaFala(); // Atualiza a fala se o jogador tiver cumprido o comando inicial
      } else if (this.cursors.right.isDown) {
        this.player.body.setVelocityX(180); // Move o corpo do personagem para a direita com velocidade positiva estável
        this.player.flipX = false; // Restaura a orientação original do sprite (olhar para a direita)
        this.player.anims.play("biker_run", true);
        if (this.passoTutorial === 1) this.proximaFala();
      } else {
        this.player.body.setVelocityX(0); // Zera o vetor horizontal forçando a paragem mecânica total do movimento
        this.player.anims.play("biker_idle", true); // Toca a animação do personagem respirando parado em repouso
      }
    } else {
      // Estrutura acionada quando o jogador se encontra suspenso no ar (durante saltos ou quedas livres)
      if (this.cursors.left.isDown) {
        this.player.body.setVelocityX(-180); // Permite ao jogador ajustar e guiar ligeiramente a direção horizontal no ar
        this.player.flipX = true;
      } else if (this.cursors.right.isDown) {
        this.player.body.setVelocityX(180);
        this.player.flipX = false;
      }
    }

    // --- LÓGICA DE EXECUÇÃO DE SALTO ---
    if (
      Phaser.Input.Keyboard.JustDown(this.cursors.up) && // Verifica se a seta para CIMA recebeu um clique rápido no teclado
      this.player.body.touching.down // Bloqueia a ação caso o jogador já não esteja pisando no solo (impede saltos infinitos no ar)
    ) {
      this.player.body.setVelocityY(-430); // Aplica uma força instantânea para cima no vetor vertical (velocidade negativa sobe no Phaser)
      this.player.anims.play("biker_doublejump", true); // Executa o ciclo de animação gráfica do salto acrobático
    }

    // --- GATILHOS DINÂMICOS DE DIÁLOGO (BASEADOS NA COORDENADA X DO PLAYER) ---
    // Atualiza a caixa de falas de Jhonny quando o jogador ultrapassa a marca de 320 pixels horizontalmente
    if (this.player.x > 320 && this.passoTutorial === 2) this.proximaFala();
    // Atualiza o diálogo assim que o utilizador se aproxima e ultrapassa a coordenada X da plataforma suspensa (750px)
    if (this.player.x > 750 && this.passoTutorial === 4) this.proximaFala();
    // Dispara a última instrução preventiva de perigo quando o jogador atinge a vizinhança dos espinhos (1100px)
    if (this.player.x > 1100 && this.passoTutorial === 5) this.proximaFala();

    // --- CONDIÇÃO AUTOMÁTICA DE VITÓRIA / CONCLUSÃO ---
    // Dispara o término natural da fase assim que o jogador alcançar a meta final estipulada próxima da borda do ecrã
    if (this.player.x >= this.comprimentoFase - 60) {
      this.finalizarTutorialComFade();
    }
  }

  // Controla sequencialmente o avanço e injeção de strings textuais no painel do guião do tutorial
  proximaFala() {
    this.passoTutorial++; // Incrementa o ponteiro numérico interno registando a evolução das etapas instrucionais
    // Avalia o ID numérico atual do passo ativo e faz a substituição correspondente do texto na interface
    switch (this.passoTutorial) {
      case 1:
        this.textoLocutor.setText(
          "🎙️ JHONNY: 'Jack... o Rei do Cassino roubou o seu baralho lendário. Usa as SETAS para te moveres e começa a perseguição!'",
        );
        break;
      case 2:
        this.textoLocutor.setText(
          "🎙️ JHONNY: 'Boa! Estás a apanhar o jeito. Ali à frente existe uma Caixa de Recompensa. Salta por baixo dela para libertar uma carta.'",
        );
        break;
      case 3:
        this.textoLocutor.setText(
          "🎙️ JHONNY: 'Perfeito! Cada carta recolhida fortalece a tua mão para o confronto final contra o Boss.'",
        );
        break;
      case 4:
        this.textoLocutor.setText(
          "🎙️ JHONNY: 'Vês aquelas moedas? Recolhe-as! Poderás usá-las na Loja para obter vantagens antes da batalha.'",
        );
        break;
      case 5:
        this.textoLocutor.setText(
          "🎙️ JHONNY: 'Cuidado! Os espinhos não perdoam. Nas fases reais eles retiram vidas. Salta por cima deles!'",
        );
        break;
      case 6:
        this.textoLocutor.setText(
          "🎙️ JHONNY: 'Excelente trabalho, Jack. Estás pronto para entrar na Zona Industrial. O Rei está à tua espera, BOA SORTE...' ",
        );
        break;
    }
  }

  // Método acionado através de colisão física para processar o impacto com a caixa surpresa
  revelarCartaTutorial(player, caixa) {
    // Garante que o bloco está ativo e funcional na árvore de renderização para evitar execuções duplicadas
    if (caixa.active) {
      caixa.destroy(); // Remove o bloco de caixas permanentemente do motor de jogo e da renderização gráfica
      // Instancia um objeto de texto volátil e flutuante no exato ponto onde a caixa foi destruída
      const txt = this.add
        .text(caixa.x, caixa.y - 40, "🃏 Carta Obtida!", {
          font: "bold 14px Arial",
          fill: "#00ff66", // Cor de preenchimento verde fluorescente para destacar o bónus
        })
        .setOrigin(0.5);
      // Força o avanço do diálogo do tutorial para que Jhonny dê a explicação sobre as cartas coletadas
      if (this.passoTutorial === 3 || this.passoTutorial === 2)
        this.proximaFala();
      // Agenda um evento temporizado simples para apagar o aviso "Carta Obtida!" após 1.2 segundos da sua criação
      this.time.delayedCall(1200, () => txt.destroy());
    }
  }

  // Método chamado de forma assíncrona pela colisão física para processar a recolha de moedas
  recolherMoedaTutorial(player, moeda) {
    moeda.destroy(); // Exclui imediatamente o objeto da moeda recolhida da hierarquia da cena
    // Cria uma notificação numérica temporária para dar feedback instantâneo da pontuação ao utilizador
    const txtMoeda = this.add
      .text(moeda.x, moeda.y - 20, "+1", {
        font: "bold 14px Arial",
        fill: "#ffd700", // Preenchimento dourado correspondente ao metal da moeda
      })
      .setOrigin(0.5);
    // Destrói o aviso numérico após decorridos 800 milissegundos para manter o ecrã limpo
    this.time.delayedCall(800, () => txtMoeda.destroy());
  }

  // Método de callback acionado pela física ao verificar contacto entre o protagonista e o bloco de armadilhas
  tocarEspinhoTutorial(player, espinho) {
    player.setVelocityY(-250); // Empurra fisicamente o corpo dinâmico do jogador para cima para simular um repuxo de dor
    player.setVelocityX(-150); // Aplica um vetor contrário forçando o personagem para trás (coice de dano)
    this.cameras.main.shake(150, 0.015); // Faz tremer a câmara principal durante 150ms com intensidade de 1.5% para dar peso ao impacto
  }

  // Instancia e configura os quadros de animação (anims) caso o ecossistema seja reiniciado a partir desta cena
  criarAnimacoesDoTutorial() {
    // Registra a animação cíclica do protagonista respirando em posição estacionária caso não esteja guardada na cache global
    if (!this.anims.exists("biker_idle")) {
      this.anims.create({
        key: "biker_idle",
        frames: this.anims.generateFrameNumbers("biker_idle", {
          start: 0,
          end: 3,
        }),
        frameRate: 8, // Executa o ciclo de frames numa cadência de 8 atualizações por segundo
        repeat: -1, // Parâmetro -1 dita que a animação rodará infinitamente em loop contínuo
      });
    }
    // Registra o ciclo de animação contínuo das passadas de corrida do protagonista
    if (!this.anims.exists("biker_run")) {
      this.anims.create({
        key: "biker_run",
        frames: this.anims.generateFrameNumbers("biker_run", {
          start: 0,
          end: 5,
        }),
        frameRate: 12, // Ritmo de passadas ligeiramente mais veloz (12 frames por segundo) para transmitir velocidade
        repeat: -1,
      });
    }
    // Registra a animação mecânica do salto acrobático (cambalhota/double jump)
    if (!this.anims.exists("biker_doublejump")) {
      this.anims.create({
        key: "biker_doublejump",
        frames: this.anims.generateFrameNumbers("biker_doublejump", {
          start: 0,
          end: 5,
        }),
        frameRate: 10,
        repeat: 0, // Define repeat como 0 para que a cambalhota seja reproduzida apenas uma vez por ativação
      });
    }
  }

  // Método que executa a animação de escurecimento total e prepara a troca de nível de forma suave
  finalizarTutorialComFade() {
    // Interrompe imediatamente a execução caso a flag identifique uma rotina de encerramento já ativa em andamento
    if (this.isTransitioning) return;
    this.isTransitioning = true; // Tranca a flag de controle prevenindo erros por múltiplos cliques sucessivos

    this.player.body.setVelocity(0, 0); // Cancela todos os vetores de velocidade e forças físicas que agem sobre o jogador
    this.player.anims.play("biker_idle", true); // Força a exibição fixa do frame estacionário

    this.cameras.main.fadeOut(1000, 0, 0, 0); // Inicia o efeito visual progressivo de fade-out para ecrã preto com 1 segundo de duração

    // Configura um ouvinte de disparo único que aguarda o encerramento do efeito de fade para prosseguir com a troca lógica de cena
    this.cameras.main.once("camerafadeoutcomplete", () => {
      // Zera o inventário temporário global de cartas acumuladas para iniciar a jogada limpa no Nível 1
      window.gameState.cartasRecolhidas = [];
      window.gameState.moedas = 0; // Inicializa o caixa financeiro com zero moedas
      window.gameState.nivelAtual = 1; // Altera o ponteiro de progressão para o indicador do Nível 1
      window.gameState.playerVidas = 3; // Fornece o montante máximo de 3 vidas padrão ao utilizador

      this.scene.start("L1Scene"); // Encerra os recursos da cena de tutorial e executa o carregamento da Fase Principal do Jogo ("L1Scene")
    });
  }
} // Fim da declaração estrutural do escopo da classe TutorialScene
