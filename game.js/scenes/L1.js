// L1 SCENE - Responsável por toda a lógica, física, inimigos, HUD e mecânicas do primeiro nível do jogo
export class L1Scene extends Phaser.Scene {
  // Definição da classe L1Scene estendendo Phaser.Scene
  constructor() {
    // Construtor da classe
    super("L1Scene"); // Define a chave identificadora da cena
  } // Fim do construtor

  preload() {
    // Início do método de pré-carregamento
    // Mantido vazio de propósito!
    // Todos os sprites vêm carregados do cache global da BootScene.
  } // Fim do preload

  create() {
    // Início do método que cria os elementos da cena

    this.background = this.add
      .image(0, 0, "background_fase") // Adiciona a imagem de fundo
      .setOrigin(0, 0) // Define a origem no canto superior esquerdo
      .setDisplaySize(this.scale.width, this.scale.height) // Ajusta o tamanho do fundo para a tela
      .setScrollFactor(0) // <--- O SEGREDO ESTÁ AQUI (Fundo fixo)
      .setDepth(-1); // Fica atrás de tudo
    // Opcional: Se quiser que ele fique sempre atrás de tudo, garanta que ele é o primeiro elemento
    this.background.setDepth(-1); // Reitera a profundidade para trás

    this.comprimentoFase = 4000; // Define comprimento total do nível
    this.alturaFase = 600; // Define altura total do nível
    this.tempoRestante = 90; // Inicializa o contador de tempo do nível

    // Inicialização do Sistema de Vidas Globais (se não existirem)
    if (window.gameState.playerVidas === undefined) {
      // Verifica se o estado de vidas está definido
      window.gameState.playerVidas = 3; // Define valor padrão inicial
    } // Fim da verificação

    // Variável para evitar tomar dano consecutivo sem parar (Invencibilidade Temporária)
    this.isInvincible = false; // Inicializa estado de invencibilidade

    // Variável de controle para a Escalada
    this.isClimbing = false; // Inicializa estado de escalada

    // Timer do nível
    this.timerEvent = this.time.addEvent({
      // Cria um evento de tempo
      delay: 1000, // Intervalo de 1 segundo
      callback: this.atualizarTimer, // Função chamada a cada intervalo
      callbackScope: this, // Define o contexto como a cena atual
      loop: true, // Define que deve repetir indefinidamente
    }); // Fim do evento de timer

    // Criando animações de forma segura (evita o erro "key already exists")
    this.criarAnimacoesBiker(); // Chama método de criação de animações do jogador
    this.criarAnimacoesMoeda(); // Chama método de criação de animações das moedas

    // Setup do Jogador
    this.player = this.physics.add.sprite(100, 450, "biker_idle", 0); // Cria o sprite do jogador
    this.player.body.setCollideWorldBounds(true); // Impede que o jogador saia dos limites

    // AJUSTE FÍSICO: Define o tamanho real do corpo do Biker dentro do quadrado de 48x48
    this.player.body.setSize(20, 32); // Define largura e altura do corpo físico
    this.player.body.setOffset(14, 16); // Define o deslocamento do corpo físico

    // Grupos da Física
    this.platforms = this.physics.add.staticGroup(); // Cria grupo estático de plataformas
    this.caixas = this.physics.add.staticGroup(); // Cria grupo estático de caixas
    this.espinhos = this.physics.add.staticGroup(); // Cria grupo estático de espinhos
    this.ladders = this.physics.add.staticGroup(); // Grupo das Escadas

    this.moedas = this.physics.add.group({
      // Cria grupo dinâmico de moedas
      allowGravity: false, // Desativa gravidade para moedas
      immovable: true, // Torna moedas imóveis
    }); // Fim configuração grupo moedas

    // Grupo dinâmico para os Inimigos (Ratos)
    this.inimigos = this.physics.add.group({
      // Cria grupo de inimigos
      allowGravity: true, // Habilita gravidade
      collideWorldBounds: true, // Colide com limites da tela
    }); // Fim configuração grupo inimigos

    // Geração do cenário
    this.gerarChaoComBuracos(); // Chama gerador de chão
    this.gerarElementosDoNivel(); // Chama gerador de objetos e inimigos

    // Colisões e Overlaps
    this.physics.add.collider(this.player, this.platforms, () => {
      // Colisão jogador-plataformas
      if (this.player.body.touching.down) {
        // Verifica se toca o chão
        this.isClimbing = false; // Desativa escalada ao tocar chão
        this.player.body.allowGravity = true; // Reativa gravidade
      } // Fim verificação
    }); // Fim collider

    // Colisão dos Inimigos com o chão e plataformas
    this.physics.add.collider(this.inimigos, this.platforms); // Colisão inimigos-plataformas

    this.physics.add.overlap(
      this.player,
      this.espinhos,
      () => this.receberDano(1),
      null,
      this,
    ); // Dano por espinhos
    this.physics.add.overlap(
      this.player,
      this.caixas,
      this.revelarCarta,
      null,
      this,
    ); // Coleta de cartas
    this.physics.add.overlap(
      this.player,
      this.moedas,
      this.coletarMoeda,
      null,
      this,
    ); // Coleta de moedas

    // Colisão do Jogador com o Rato
    this.physics.add.collider(
      this.player,
      this.inimigos,
      this.colisaoJogadorInimigo,
      null,
      this,
    ); // Interação jogador-inimigo

    // Configuração dos Controlos
    this.cursors = this.input.keyboard.createCursorKeys(); // Inicializa teclas de seta

    // Inicialização do Estado Global de Moedas (se não existir)
    window.gameState.moedas = window.gameState.moedas || 0;

    // Criação do HUD
    this.hudTexto = this.add
      .text(
        20,
        20, // Cria texto de interface
        `Cartas: ${window.gameState.cartasRecolhidas.length}/10 | Moedas: ${window.gameState.moedas} | Nível: ${window.gameState.nivelAtual} | Tempo: ${this.tempoRestante}s`,
        { font: "18px Arial", fill: "#fff", backgroundColor: "#00000088" },
      )
      .setScrollFactor(0)
      .setDepth(10); // Fixa HUD na tela e define camada

    // Desenhar os Corações das Vidas no ecrã
    this.desenharCoracoesVidas(); // Chama renderização de vidas

    // Configuração da Câmara
    this.cameras.main.setBounds(0, 0, this.comprimentoFase, this.alturaFase); // Define limites da câmera
    this.physics.world.setBounds(
      0,
      0,
      this.comprimentoFase,
      this.alturaFase + 200,
    ); // Define limites físicos
    this.cameras.main.startFollow(this.player, true, 0.05, 0.05); // Câmera segue o jogador

    let botaoSair = this.add.text(20, 740, "← Sair", {
      // Cria botão de sair
      fontFamily: "Arial",
      fontSize: "13px",
      fill: "#ffffff",
      backgroundColor: "#ff0000",
      padding: { x: 10, y: 5 },
    }); // Fim criação texto botão

    // Torna o texto interativo
    botaoSair.setInteractive({ useHandCursor: true }); // Define como clicável

    // Garante que o botão não sai do sítio quando o Biker corre pelo mapa
    botaoSair.setScrollFactor(0); // Fixa na tela

    // Evento de clique
    botaoSair.on("pointerdown", () => {
      // Evento de clique no botão
      this.scene.start("MenuScene"); // Troca para cena do menu
    }); // Fim evento clique
  } // Fim do método create

  update() {
    // Método de atualização lógica
    if (!this.player || !this.player.body) return; // Segurança contra objetos nulos

    // Atualiza a patrulha e IA de cada rato em cena
    this.atualizarInimigos(); // Chama IA dos inimigos

    // 1. Verificação de queda livre
    if (this.player.y > this.alturaFase + 50) {
      // Verifica se caiu do mapa
      this.receberDano(window.gameState.playerVidas); // Mata o jogador
      return; // Interrompe update
    } // Fim verificação queda

    // 2. Detecção de proximidade com a escada
    const emCimaDaEscada = this.physics.overlap(this.player, this.ladders); // Verifica sobreposição com escada

    // --- ESTADO: ESCALANDO ---
    if (this.isClimbing) {
      // Se está subindo
      if (!emCimaDaEscada) {
        // Se saiu da área da escada
        this.isClimbing = false; // Sai do modo de escala
        this.player.body.allowGravity = true; // Reativa gravidade

        if (this.cursors.up.isDown) {
          // Se estiver subindo
          this.player.y -= 25; // Move jogador para cima

          let maisProxima = null; // Encontra plataforma próxima
          let menorDist = Infinity; // Inicializa distância
          this.platforms.getChildren().forEach((p) => {
            // Percorre plataformas
            let dist = Phaser.Math.Distance.Between(
              this.player.x,
              this.player.y,
              p.x,
              p.y,
            ); // Calcula distância
            if (dist < menorDist) {
              // Se for a mais próxima
              menorDist = dist; // Atualiza menor distância
              maisProxima = p; // Atualiza plataforma mais próxima
            } // Fim if
          }); // Fim forEach

          if (maisProxima) {
            // Se encontrou plataforma
            if (this.player.x < maisProxima.x) {
              // Ajuste horizontal
              this.player.x += 25;
            } else {
              // Ajuste horizontal
              this.player.x -= 25;
            } // Fim if
          } // Fim if
          this.player.anims.play("biker_idle", true); // Animação de parado
        } // Fim if
        return; // Interrompe update
      } // Fim if

      this.player.body.setVelocityX(0); // Para movimento horizontal

      if (this.cursors.up.isDown) {
        // Se tecla cima pressionada
        this.player.body.setVelocityY(-150); // Move para cima
        this.player.anims.play("biker_climb", true); // Animação escala
      } else if (this.cursors.down.isDown) {
        // Se tecla baixo pressionada
        this.player.body.setVelocityY(150); // Move para baixo
        this.player.anims.play("biker_climb", true); // Animação escala
      } else {
        // Parado
        this.player.body.setVelocityY(0); // Para movimento vertical
        this.player.anims.stop(); // Para animação
      } // Fim if
      return; // Interrompe update
    } // Fim if escalando

    if (
      emCimaDaEscada &&
      (this.cursors.up.isDown || this.cursors.down.isDown)
    ) {
      // Entra modo escala
      this.isClimbing = true; // Ativa flag de escala
      this.player.body.allowGravity = false; // Desativa gravidade
      this.player.body.setVelocityY(0); // Para movimento
      return; // Interrompe update
    } // Fim if

    // --- ESTADO: MOVIMENTAÇÃO NORMAL ---
    if (this.player.body.touching.down) {
      // Verifica chão
      if (this.cursors.left.isDown) {
        // Tecla esquerda
        this.player.body.setVelocityX(-180); // Move esquerda
        this.player.flipX = true; // Inverte sprite
        this.player.anims.play("biker_run", true); // Animação corrida
      } else if (this.cursors.right.isDown) {
        // Tecla direita
        this.player.body.setVelocityX(180); // Move direita
        this.player.flipX = false; // Desinverte sprite
        this.player.anims.play("biker_run", true); // Animação corrida
      } else {
        // Parado
        this.player.body.setVelocityX(0); // Para movimento
        this.player.anims.play("biker_idle", true); // Animação parado
      } // Fim if
    } else {
      // No ar
      if (this.cursors.left.isDown) {
        // Tecla esquerda
        this.player.body.setVelocityX(-180); // Move esquerda
        this.player.flipX = true; // Inverte sprite
      } else if (this.cursors.right.isDown) {
        // Tecla direita
        this.player.body.setVelocityX(180); // Move direita
        this.player.flipX = false; // Desinverte sprite
      } else {
        // Sem movimento lateral
        this.player.body.setVelocityX(0); // Para movimento
      } // Fim if
    } // Fim if

    // Pulo Físico
    if (
      Phaser.Input.Keyboard.JustDown(this.cursors.up) &&
      this.player.body.touching.down
    ) {
      // Verifica pulo
      this.player.body.setVelocityY(-450); // Aplica força de pulo
      this.player.anims.play("biker_doublejump", true); // Animação pulo
    } // Fim if pulo

    // Transição bem-sucedida para o Boss
    if (this.player.x > this.comprimentoFase - 200) {
      // Chegada ao final
      if (this.timerEvent) this.timerEvent.destroy(); // Destrói timer
      this.scene.start("BossScene"); // Troca cena
    } // Fim if
  } // Fim do método update

  // LÓGICA DO INIMIGO (RATO) E SISTEMA DE VIDA
  desenharCoracoesVidas() {
    // Renderiza ícones de vida
    if (this.grupoCoracoes) this.grupoCoracoes.destroy(true); // Remove corações antigos
    this.grupoCoracoes = this.add.group(); // Cria novo grupo

    const startX = this.scale.width - 120; // Posição X inicial
    for (let i = 0; i < 3; i++) {
      // Loop para 3 vidas
      let coracao = this.add.graphics(); // Desenha gráfico
      coracao.setScrollFactor(0).setDepth(10); // Fixa na tela

      if (i < window.gameState.playerVidas) {
        // Se vida ativa
        coracao.fillStyle(0xff0044, 1); // Cor vermelho
      } else {
        // Se vida gasta
        coracao.fillStyle(0x444444, 1); // Cor cinza
      } // Fim if

      coracao.fillRoundedRect(startX + i * 32, 20, 15, 15, 3); // Desenha parte 1 coração
      coracao.fillRoundedRect(startX + 8 + i * 32, 20, 15, 15, 3); // Desenha parte 2 coração

      this.grupoCoracoes.add(coracao); // Adiciona ao grupo
    } // Fim for
  } // Fim desenhar vidas

  colisaoJogadorInimigo(player, inimigo) {
    // Lógica jogador-inimigo
    if (player.body.touching.down && inimigo.body.touching.up) {
      // Pulo sobre inimigo
      player.setVelocityY(-300); // Impulso para cima
      inimigo.body.enable = false; // Desabilita inimigo
      inimigo.play("rat_anim_death"); // Animação morte
      inimigo.setVelocity(0, 0); // Para inimigo

      this.time.delayedCall(500, () => {
        // Tempo para animação
        inimigo.destroy(); // Remove inimigo
      }); // Fim delayedCall
    } else {
      // Se não pulou por cima
      this.receberDano(1); // Recebe dano
    } // Fim if
  } // Fim colisao

  receberDano(quantidade) {
    // Gerencia dano recebido
    if (this.isInvincible) return; // Se imune, ignora

    window.gameState.playerVidas -= quantidade; // Reduz vidas
    this.desenharCoracoesVidas(); // Redesenha interface

    this.cameras.main.shake(200, 0.02); // Efeito tremor tela

    if (window.gameState.playerVidas <= 0) {
      // Morte
      this.chamarGameOver(); // Chama fim de jogo
    } else {
      // Dano sem morrer
      this.isInvincible = true; // Ativa invencibilidade

      this.tweens.add({
        // Animação piscar
        targets: this.player,
        alpha: { from: 1, to: 0.3 },
        duration: 150,
        yoyo: true,
        repeat: 4,
        onComplete: () => {
          this.player.alpha = 1; // Reseta transparência
          this.isInvincible = false; // Desativa invencibilidade
        }, // Fim onComplete
      }); // Fim tween

      this.player.setVelocityY(-200); // Impulso para trás
      this.player.setVelocityX(this.player.flipX ? 200 : -200); // Empurrão lateral
    } // Fim if
  } // Fim receberDano

  atualizarInimigos() {
    // Lógica dos inimigos
    this.inimigos.getChildren().forEach((rat) => {
      // Percorre inimigos
      if (!rat.body || !rat.body.enable) return; // Ignora se morto

      if (rat.body.blocked.left || rat.body.blocked.right) {
        // Se bate em parede
        rat.velocidadePatrulha *= -1; // Inverte direção
      } // Fim if

      rat.setVelocityX(rat.velocidadePatrulha); // Aplica velocidade

      rat.flipX = rat.velocidadePatrulha < 0; // Vira sprite conforme direção

      rat.play("rat_anim_walk", true); // Animação andando
    }); // Fim forEach
  } // Fim atualizarInimigos

  criarAnimacoesBiker() {
    // Cria animações do jogador
    if (!this.anims.exists("biker_idle")) {
      // Se não existir
      this.anims.create({
        key: "biker_idle",
        frames: this.anims.generateFrameNumbers("biker_idle", {
          start: 0,
          end: 3,
        }),
        frameRate: 8,
        repeat: -1,
      }); // Animação parado
    } // Fim if
    if (!this.anims.exists("biker_run")) {
      // Se não existir
      this.anims.create({
        key: "biker_run",
        frames: this.anims.generateFrameNumbers("biker_run", {
          start: 0,
          end: 5,
        }),
        frameRate: 12,
        repeat: -1,
      }); // Animação corrida
    } // Fim if
    if (!this.anims.exists("biker_climb")) {
      // Se não existir
      this.anims.create({
        key: "biker_climb",
        frames: this.anims.generateFrameNumbers("biker_climb", {
          start: 0,
          end: 3,
        }),
        frameRate: 10,
        repeat: -1,
      }); // Animação escala
    } // Fim if
    if (!this.anims.exists("biker_doublejump")) {
      // Se não existir
      this.anims.create({
        key: "biker_doublejump",
        frames: this.anims.generateFrameNumbers("biker_doublejump", {
          start: 0,
          end: 5,
        }),
        frameRate: 10,
        repeat: 0,
      }); // Animação pulo
    } // Fim if
    if (!this.anims.exists("biker_death")) {
      // Se não existir
      this.anims.create({
        key: "biker_death",
        frames: this.anims.generateFrameNumbers("biker_death", {
          start: 0,
          end: 5,
        }),
        frameRate: 10,
        repeat: 0,
      }); // Animação morte
    } // Fim if
  } // Fim criarAnimacoesBiker

  criarAnimacoesMoeda() {
    // Cria animação moeda
    if (!this.anims.exists("girar_moeda")) {
      // Se não existir
      this.anims.create({
        key: "girar_moeda",
        frames: this.anims.generateFrameNumbers("moeda", { start: 0, end: 6 }),
        frameRate: 10,
        repeat: -1,
      }); // Animação giro
    } // Fim if
  } // Fim criarAnimacoesMoeda

  gerarChaoComBuracos() {
    // Gera solo
    let xChao = 0; // Posição X
    const larguraTexturaChao = 300; // Largura do bloco
    let totalBlocos = Math.floor(this.comprimentoFase / larguraTexturaChao); // Total blocos

    for (let i = 0; i < totalBlocos; i++) {
      // Loop geração
      let xPos = i * larguraTexturaChao + larguraTexturaChao / 2; // Calcula posição

      let ehInicioOuFim = i === 0 || i === totalBlocos - 1; // Força começo e fim
      let temChao = ehInicioOuFim ? true : Phaser.Math.FloatBetween(0, 1) > 0.2; // Probabilidade chão

      if (temChao) {
        // Se tiver chão
        let chao = this.platforms.create(xPos, 580, "chao"); // Cria plataforma chão
        chao.setDisplaySize(300, 40); // Ajuste visual
        chao.body.setSize(300, 40); // Ajuste físico
        chao.refreshBody(); // Atualiza físico
      } // Fim if
    } // Fim for
  } // Fim gerarChao

  gerarElementosDoNivel() {
    // Gera objetos
    let xAtual = 350; // Início
    let totalCaixasGeradas = 0; // Contador caixas

    let posicoesPlataformas = []; // Array posições
    while (xAtual < this.comprimentoFase - 300) {
      // Gera posições plataformas
      posicoesPlataformas.push(xAtual); // Adiciona ao array
      xAtual += Phaser.Math.Between(200, 280); // Incremento aleatório
    } // Fim while

    posicoesPlataformas.forEach((x, index) => {
      // Percorre posições
      let yPlat = Phaser.Math.Between(280, 450); // Y aleatório

      let plat = this.platforms.create(x, yPlat, "plataforma"); // Cria plataforma
      plat.setDisplaySize(150, 20); // Ajuste
      plat.body.setSize(150, 20); // Ajuste físico
      plat.refreshBody(); // Atualiza físico

      let plataformasRestantes = posicoesPlataformas.length - index; // Calcula restantes
      let caixasQueFaltam = 7 - totalCaixasGeradas; // Caixas faltantes
      let colocarCaixa =
        (caixasQueFaltam > 0 && plataformasRestantes <= caixasQueFaltam) ||
        Phaser.Math.FloatBetween(0, 1) < 0.25; // Decisão caixa

      if (colocarCaixa) {
        // Se caixa
        let caixa = this.caixas.create(x, yPlat - 25, "caixa"); // Cria caixa
        caixa.setDisplaySize(110, 100); // Ajuste
        caixa.body.setSize(70, 70); // Ajuste físico
        caixa.refreshBody(); // Atualiza
        totalCaixasGeradas++; // Incrementa contador
      } else {
        // Se não caixa
        let random = Phaser.Math.FloatBetween(0, 1); // Sorteio

        if (random < 0.25) {
          // Espinho
          let espinho = this.espinhos.create(x, yPlat - 10, "espinho"); // Cria espinho
          espinho.setDisplaySize(30, 30); // Ajuste
          espinho.body.setSize(30, 30); // Ajuste físico
          espinho.refreshBody(); // Atualiza
        } else if (random < 0.5) {
          // Moeda
          let moeda = this.moedas.create(x, yPlat - 30, "moeda"); // Cria moeda
          moeda.play("girar_moeda"); // Anima
          moeda.setScale(1.5); // Ajuste
        } else if (random < 0.75) {
          // Rato
          let rato = this.inimigos.create(x, yPlat - 30, "rat_idle"); // Cria rato
          rato.body.setSize(32, 32); // Ajuste físico
          rato.body.setBounce(0.1); // Bounce
          rato.velocidadePatrulha = Phaser.Math.Between(0, 1) === 0 ? 80 : -80; // Direção
          rato.play("rat_anim_idle"); // Anima
        } else {
          // Escada
          let naPontaEsquerda = Phaser.Math.Between(0, 1) === 0; // Lado
          let larguraPlat = 150; // Largura
          let xEscada = naPontaEsquerda
            ? x - larguraPlat / 2 - 10
            : x + larguraPlat / 2 + 10; // X escada

          let escada = this.ladders.create(xEscada, yPlat + 35, "escada"); // Cria escada
          escada.setDepth(-1); // Fundo
          escada.setDisplaySize(30, 110); // Ajuste
          escada.body.setSize(30, 110); // Ajuste físico
          escada.refreshBody(); // Atualiza
        } // Fim if
      } // Fim else
    }); // Fim forEach
  } // Fim gerarElementos

  revelarCarta(player, caixa) {
    // Coleta carta
    if (caixa.active) {
      // Se ativa
      caixa.destroy(); // Remove caixa
      const txt = this.add
        .text(caixa.x, caixa.y - 40, "🃏 Carta Obtida!", {
          font: "bold 14px Arial",
          fill: "#00ff66",
        })
        .setOrigin(0.5); // Mostra texto
      this.time.delayedCall(1200, () => txt.destroy()); // Destrói texto
      if (window.gameState.cartasRecolhidas.length < 10) {
        // Se limite cartas não atingido
        const naipes = ["clubs", "diamonds", "hearts", "spades"]; // Naipes
        const naipeAleatorio =
          naipes[Phaser.Math.Between(0, naipes.length - 1)]; // Naipe aleatório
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
        ]; // Valores
        const valorAleatorio =
          valores[Phaser.Math.Between(0, valores.length - 1)]; // Valor aleatório
        const chaveCarta = `${naipeAleatorio}_${valorAleatorio}`; // Chave
        window.gameState.cartasRecolhidas.push(chaveCarta); // Salva carta
        this.atualizarHUD(); // Atualiza HUD
      } // Fim if
    } // Fim if
  } // Fim revelarCarta

  coletarMoeda(jogador, moeda) {
    // Coleta moeda
    moeda.disableBody(true, true); // Desabilita moeda
    const txtMoeda = this.add
      .text(moeda.x, moeda.y - 20, "+1", {
        font: "bold 14px Arial",
        fill: "#ffd700",
      })
      .setOrigin(0.5); // Mostra texto
    this.time.delayedCall(800, () => txtMoeda.destroy()); // Destrói texto
    window.gameState.moedas += 1; // Adiciona moeda
    this.atualizarHUD(); // Atualiza HUD
  } // Fim coletarMoeda

  atualizarHUD() {
    // Atualiza HUD
    this.hudTexto.setText(
      `Cartas: ${window.gameState.cartasRecolhidas.length}/10 | Moedas: ${window.gameState.moedas} | Nível: ${window.gameState.nivelAtual} | Tempo: ${this.tempoRestante}s`,
    ); // Formata texto
  } // Fim atualizarHUD

  atualizarTimer() {
    // Timer
    this.tempoRestante--; // Decrementa tempo
    this.atualizarHUD(); // Atualiza HUD
    if (this.tempoRestante <= 0) this.chamarGameOver(); // Verifica derrota
  } // Fim atualizarTimer

  chamarGameOver() {
    // Fim de jogo
    if (this.timerEvent) this.timerEvent.destroy(); // Destrói timer
    window.gameState.statusDoJogo = "FIM DE JOGO"; // Seta status
    this.scene.start("GameOverScene"); // Inicia tela fim de jogo
  } // Fim chamarGameOver

  shutdown() {
    // Shutdown
    if (this.timerEvent) this.timerEvent.destroy(); // Destrói timer
  } // Fim shutdown
} // Fim da classe
