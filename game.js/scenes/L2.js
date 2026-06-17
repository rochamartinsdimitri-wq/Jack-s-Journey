// L2 SCENE - Responsável por toda a lógica, física, inimigos, HUD e mecânicas do segundo nível do jogo
// Exporta a classe L2Scene para que possa ser reconhecida e importada no gerenciador central do Phaser
export class L2Scene extends Phaser.Scene {
  // Define a classe da cena L2 estendendo a Scene base do Phaser
  constructor() {
    // Construtor da classe que inicializa o ciclo de vida do objeto
    super("L2Scene"); // Define o identificador único desta cena como "L2Scene"
  }

  preload() {
    // Método de pré-carregamento de assets
    // Mantido vazio de propósito!
    // Todos os sprites vêm previamente carregados do cache global da BootScene para economizar memória.
  }

  create() {
    // Método executado automaticamente pelo motor assim que a cena é instanciada e iniciada

    this.background = this.add
      .image(0, 0, "background_fase2") // Cria e posiciona a imagem do cenário de fundo nas coordenadas (0,0)
      .setOrigin(0, 0) // Define o ponto de ancoragem (pivô) no canto superior esquerdo da imagem
      .setDisplaySize(this.scale.width, this.scale.height) // Força o redimensionamento da imagem para cobrir a largura e altura totais da tela
      .setScrollFactor(0) // Trava o Scroll Factor em 0 para que o fundo permaneça fixo, ignorando o movimento da câmera (efeito estático)
      .setDepth(-1); // Coloca o fundo na camada -1, garantindo que fique visualmente atrás de todos os elementos dinâmicos
    this.background.setDepth(-1); // Linha redundante que reforça a segurança do posicionamento do fundo na camada mais baixa

    this.comprimentoFase = 4000; // Define a largura total de rolagem horizontal da fase (4000 pixels de extensão)
    this.alturaFase = 600; // Define a altura total vertical do cenário (600 pixels)
    this.tempoRestante = 45; // Inicializa o cronômetro regressivo da fase com 45 segundos
    window.gameState.nivelAtual = 2; // Atualiza o indicador do nível ativo dentro do objeto global de estado do jogo

    if (window.gameState.playerVidas === undefined) {
      // Verifica se a variável global de vidas do jogador ainda não foi inicializada por outra cena
      window.gameState.playerVidas = 3; // Define o valor padrão de 3 vidas iniciais caso o estado esteja vazio
    }

    this.isInvincible = false; // Inicializa a flag booleana que controla o estado de invulnerabilidade temporária do jogador
    this.isClimbing = false; // Inicializa a flag que monitora se o personagem está ativamente subindo ou descendo uma escada

    this.timerEvent = this.time.addEvent({
      // Instancia um evento nativo de tempo para atuar como o relógio interno do jogo
      delay: 1000, // Configura o intervalo do gatilho para disparar a cada 1000 milissegundos (1 segundo)
      callback: this.atualizarTimer, // Aponta qual função da classe será executada a cada disparo do cronômetro
      callbackScope: this, // Define o contexto de execução (this) para manter o escopo apontando para a própria cena
      loop: true, // Determina que o evento deve rodar continuamente em loop infinito até ser destruído
    });

    this.criarAnimacoesBiker(); // Invoca o método interno que registra as sequências de frames do personagem (correr, pular, etc)
    this.criarAnimacoesMoeda(); // Invoca o método interno que registra a animação de rotação tridimensional das moedas

    this.player = this.physics.add.sprite(100, 450, "biker_idle", 0); // Instancia o sprite físico do jogador na posição (100, 450) usando a animação de repouso
    this.player.body.setCollideWorldBounds(true); // Ativa a física para impedir que o jogador ultrapasse as bordas do mundo mapeado

    this.player.body.setSize(20, 32); // Reduz a caixa de colisão útil (Hitbox) do jogador para 20px de largura e 32px de altura
    this.player.body.setOffset(14, 16); // Ajusta o recuo (offset) em X e Y para alinhar perfeitamente a hitbox ao centro do sprite do personagem

    this.platforms = this.physics.add.staticGroup(); // Inicializa um grupo físico estático para gerenciar todas as plataformas e o chão rígido
    this.caixas = this.physics.add.staticGroup(); // Inicializa um grupo estático para as caixas de itens que escondem as cartas colecionáveis
    this.espinhos = this.physics.add.staticGroup(); // Inicializa um grupo estático para armazenar os obstáculos pontiagudos que causam dano
    this.ladders = this.physics.add.staticGroup(); // Inicializa um grupo estático para gerenciar as áreas de escada interativas

    this.moedas = this.physics.add.group({
      // Inicializa um grupo físico dinâmico personalizado para gerenciar as moedas coletáveis
      allowGravity: false, // Desativa a força da gravidade especificamente nas moedas para que fiquem flutuando no ar
      immovable: true, // Define as moedas como imóveis para que não sejam empurradas ou deslocadas quando o jogador tocá-las
    });

    this.inimigos = this.physics.add.group({
      // Inicializa um grupo físico dinâmico para gerenciar os monstros/ratos do nível
      allowGravity: true, // Habilita a ação da gravidade sobre os inimigos para que eles caminhem sobre as plataformas
      collideWorldBounds: true, // Força os inimigos a colidirem e ficarem confinados dentro dos limites físicos do mundo do jogo
    });

    this.gerarChaoComBuracos(); // Dispara o algoritmo procedural que constrói os blocos de chão e cria abismos ao longo do mapa
    this.gerarElementosDoNivel(); // Dispara a função que distribui aleatoriamente as plataformas aéreas, caixas, moedas e inimigos

    this.physics.add.collider(this.player, this.platforms, () => {
      // Cria uma regra de colisão rígida entre o corpo do jogador e o grupo de plataformas estáticas
      if (this.player.body.touching.down) {
        // Verifica se o contato físico ocorreu especificamente com os pés do jogador apoiados no chão
        this.isClimbing = false; // Desliga o estado de escalada imediatamente ao pisar em solo firme
        this.player.body.allowGravity = true; // Garante que a influência da gravidade global continue ativa no corpo do jogador
      }
    });

    this.physics.add.collider(this.inimigos, this.platforms); // Aplica a regra de colisão rígida para fazer os inimigos andarem por cima do chão e das plataformas

    this.physics.add.overlap(
      this.player,
      this.espinhos,
      () => this.receberDano(1),
      null,
      this,
    ); // Registra um sensor de sobreposição: se o jogador tocar nos espinhos, executa a função de dano perdendo 1 vida
    this.physics.add.overlap(
      this.player,
      this.caixas,
      this.revelarCarta,
      null,
      this,
    ); // Configura o sensor que detecta quando o jogador encosta numa caixa, chamando a lógica de coletar cartas
    this.physics.add.overlap(
      this.player,
      this.moedas,
      this.coletarMoeda,
      null,
      this,
    ); // Configura o sensor de toque nas moedas para disparar o método de contagem e pontuação

    this.physics.add.collider(
      this.player,
      this.inimigos,
      this.colisaoJogadorInimigo,
      null,
      this,
    ); // Configura a colisão física bilateral entre o jogador e os inimigos, gerenciando o combate pela função indicada

    this.cursors = this.input.keyboard.createCursorKeys(); // Instancia o gerenciador de inputs mapeando as setas direcionais do teclado, espaço e shift

    window.gameState.moedas = window.gameState.moedas || 0; // Faz uma validação lógica para garantir que o contador global de moedas não seja nulo

    this.hudTexto = this.add
      .text(
        20,
        20, // Instancia o elemento visual de texto para o HUD posicionado no canto superior esquerdo (20,20)
        `Cartas: ${window.gameState.cartasRecolhidas.length}/10 | Moedas: ${window.gameState.moedas} | Nível: ${window.gameState.nivelAtual} | Tempo: ${this.tempoRestante}s`,
        { font: "18px Arial", fill: "#fff", backgroundColor: "#00000088" }, // Define fonte Arial 18px branca com fundo preto semitransparente (RGBA hex)
      )
      .setScrollFactor(0) // Bloqueia a movimentação do texto junto com o cenário, mantendo o HUD fixado permanentemente no ecrã
      .setDepth(10); // Define uma alta prioridade de profundidade (camada 10) para o texto renderizar acima de sprites e mapas

    this.desenharCoracoesVidas(); // Chama o método responsável por desenhar graficamente os blocos indicadores de vidas na interface

    this.cameras.main.setBounds(0, 0, this.comprimentoFase, this.alturaFase); // Restringe a área de movimentação visual da câmera aos limites exatos da fase (4000x600)
    this.physics.world.setBounds(
      0,
      0,
      this.comprimentoFase,
      this.alturaFase + 200,
    ); // Configura as fronteiras do motor de física, dando uma margem extra de 200px para baixo (detecção do abismo)
    this.cameras.main.startFollow(this.player, true, 0.05, 0.05); // Configura a câmera para seguir o sprite do jogador com uma interpolação suave de amortecimento (0.05)

    let botaoSair = this.add.text(20, 740, "← Sair", {
      // Adiciona um botão textual interativo na parte inferior esquerda da tela
      fontFamily: "Arial",
      fontSize: "13px",
      fill: "#ffffff",
      backgroundColor: "#ff0000", // Cor de fundo sólida vermelha para indicar cancelamento/saída
      padding: { x: 10, y: 5 }, // Define espaçamento interno (margens) para aumentar a área clicável do texto
    });

    botaoSair.setInteractive({ useHandCursor: true }); // Habilita a detecção de cliques no texto e força o cursor do rato a virar a "mãozinha" de link

    botaoSair.setScrollFactor(0); // Fixa o botão de saída na tela para que ele acompanhe a movimentação da interface do HUD

    botaoSair.on("pointerdown", () => {
      // Registra o evento de escuta para quando o ponteiro do rato clicar sobre o botão
      this.scene.start("MenuScene"); // Interrompe imediatamente a gameplay e redireciona o fluxo para a cena do Menu Principal
    });
  }

  update() {
    // Método de atualização lógica executado em loop contínuo a cada ciclo de renderização (aproximadamente 60 FPS)
    if (!this.player || !this.player.body) return; // Trava de segurança: impede a execução de códigos se o jogador foi destruído ou removido da memória

    this.atualizarInimigos(); // Itera e atualiza a Inteligência Artificial e a velocidade de patrulha de todos os ratos ativos

    if (this.player.y > this.alturaFase + 50) {
      // Condição de queda: se a posição vertical do jogador ultrapassar a altura máxima da fase (entrou no abismo)
      this.receberDano(window.gameState.playerVidas); // Aplica dano fulminante equivalente a todas as vidas restantes para matar o personagem
      return; // Interrompe o processamento do resto do loop neste frame
    }

    const emCimaDaEscada = this.physics.overlap(this.player, this.ladders); // Executa um teste rápido e booleano de intersecção geométrica entre o jogador e as escadas

    if (this.isClimbing) {
      // Bloco condicional ativado se o jogador estiver atualmente agarrado executando a mecânica de escalada
      if (!emCimaDaEscada) {
        // Se a intersecção com a escada deixou de ser verdadeira (o jogador subiu além do topo ou desceu além da base)
        this.isClimbing = false; // Desativa imediatamente a flag de escalada
        this.player.body.allowGravity = true; // Restaura a ação normal da gravidade sobre o corpo físico do jogador

        if (this.cursors.up.isDown) {
          // Lógica de finalização de subida: se ele saiu da escada pressionando para CIMA (subiu no topo da plataforma)
          this.player.y -= 25; // Projeta o corpo do personagem levemente para cima para tirá-lo de dentro do bloco
          let maisProxima = null; // Inicializa uma variável para rastrear a plataforma de apoio mais próxima
          let menorDist = Infinity; // Define uma distância padrão infinita para fins de comparação matemática de menor valor
          this.platforms.getChildren().forEach((p) => {
            // Itera através de todas as plataformas presentes no cenário
            let dist = Phaser.Math.Distance.Between(
              this.player.x,
              this.player.y,
              p.x,
              p.y,
            ); // Calcula a distância euclidiana exata entre o jogador e o centro da plataforma atual
            if (dist < menorDist) {
              // Se a distância calculada for menor que o recorde anterior registrado
              menorDist = dist; // Atualiza o novo recorde de menor distância encontrada
              maisProxima = p; // Armazena a referência desta plataforma como a mais próxima do jogador
            }
          });

          if (maisProxima) {
            // Se encontrou uma plataforma de ancoragem válida próxima
            // Ajuste fino de posicionamento lateral para evitar que o personagem fique preso no canto da quina do bloco
            if (this.player.x < maisProxima.x) {
              this.player.x += 25; // Desloca 25 pixels para a direita se o jogador estiver à esquerda do eixo central
            } else {
              this.player.x -= 25; // Desloca 25 pixels para a esquerda se o jogador estiver à direita do eixo central
            }
          }
          this.player.anims.play("biker_idle", true); // Força a execução da animação de repouso ao estabilizar no chão da plataforma
        }
        return; // Sai do update para evitar conflito com os outros blocos de controle de movimento lateral
      }

      this.player.body.setVelocityX(0); // Zera completamente a velocidade horizontal para travar o movimento lateral do boneco enquanto escala

      if (this.cursors.up.isDown) {
        // Se a tecla direcional para CIMA estiver pressionada na escada
        this.player.body.setVelocityY(-150); // Aplica uma velocidade vertical negativa constante para fazê-lo subir
        this.player.anims.play("biker_climb", true); // Executa os frames da animação de escalada
      } else if (this.cursors.down.isDown) {
        // Se a tecla direcional para BAIXO estiver pressionada na escada
        this.player.body.setVelocityY(150); // Aplica uma velocidade vertical positiva constante para fazê-lo descer
        this.player.anims.play("biker_climb", true); // Executa os frames da animação de escalada
      } else {
        // Caso o jogador esteja agarrado na escada mas sem pressionar nenhum botão de direção
        this.player.body.setVelocityY(0); // Zera a velocidade vertical para mantê-lo estático e suspenso no ar
        this.player.anims.stop(); // Pausa a reprodução dos frames da animação no quadro atual
      }
      return; // Interrompe a execução do restante do código de física do update frame
    }

    if (
      emCimaDaEscada &&
      (this.cursors.up.isDown || this.cursors.down.isDown)
    ) {
      // Gatilho de início de escalada: se estiver sobreposto a uma escada e apertar para cima ou para baixo
      this.isClimbing = true; // Ativa a flag de controle de escalada
      this.player.body.allowGravity = false; // Desativa temporariamente a gravidade para o boneco não escorregar ou cair
      this.player.body.setVelocityY(0); // Zera os vetores de velocidade verticais residuais
      return; // Sai do método update
    }

    if (this.player.body.touching.down) {
      // BLOCO DE MOVIMENTAÇÃO PADRÃO: Executado apenas quando o jogador está firmemente apoiado sobre uma superfície (chão)
      if (this.cursors.left.isDown) {
        // Se a seta direcionadora ESQUERDA estiver pressionada
        this.player.body.setVelocityX(-180); // Aplica uma velocidade linear negativa de 180 pixels/segundo no eixo X
        this.player.flipX = true; // Inverte horizontalmente o sprite (espelhamento) para fazer o personagem olhar para a esquerda
        this.player.anims.play("biker_run", true); // Toca a animação de corrida (o parâmetro true evita reiniciar a animação se já estiver tocando)
      } else if (this.cursors.right.isDown) {
        // Se a seta direcionadora DIREITA estiver pressionada
        this.player.body.setVelocityX(180); // Aplica uma velocidade linear positiva de 180 pixels/segundo no eixo X
        this.player.flipX = false; // Cancela o espelhamento do sprite para fazer o personagem olhar para a direita (padrão)
        this.player.anims.play("biker_run", true); // Executa os frames da animação de corrida contínua
      } else {
        // Condição de repouso: se nenhuma tecla de direção horizontal estiver acionada
        this.player.body.setVelocityX(0); // Aplica atrito absoluto zerando instantaneamente a velocidade horizontal do corpo físico
        this.player.anims.play("biker_idle", true); // Aciona a animação cíclica do personagem parado em espera
      }
    } else {
      // CONTROLE NO AR: Lógica executada enquanto o personagem está executando a trajetória de um pulo ou queda
      if (this.cursors.left.isDown) {
        this.player.body.setVelocityX(-180); // Permite ao jogador manter ou ajustar o controle de velocidade aérea para a esquerda
        this.player.flipX = true; // Mantém o sprite espelhado olhando para a esquerda durante o salto
      } else if (this.cursors.right.isDown) {
        this.player.body.setVelocityX(180); // Permite ao jogador manter ou ajustar o controle de velocidade aérea para a direita
        this.player.flipX = false; // Mantém o sprite em orientação padrão olhando para a direita durante o salto
      } else {
        this.player.body.setVelocityX(0); // Cancela a inércia horizontal caso o jogador solte os comandos de direção no ar
      }
    }

    if (
      Phaser.Input.Keyboard.JustDown(this.cursors.up) &&
      this.player.body.touching.down
    ) {
      // Mecânica de Salto: Verifica se a tecla para CIMA foi recém-pressionada (JustDown impede repetição contínua por segurar o botão) E se o boneco está no chão
      this.player.body.setVelocityY(-450); // Aplica um forte impulso vetorial negativo instantâneo para projetar o corpo do jogador para o alto
      this.player.anims.play("biker_doublejump", true); // Substitui a animação ativa pela sequência de rotação/salto no ar
    }

    if (this.player.x > this.comprimentoFase - 200) {
      // GATILHO DE VITÓRIA / FIM DA FASE: Se o ponto X do jogador passar da marca limite de 3800 pixels (próximo ao final da fase de 4000px)
      if (this.timerEvent) this.timerEvent.destroy(); // Destrói o relógio regressivo em execução para evitar vazamento de chamadas assíncronas
      this.scene.start("BossScene"); // Transiciona o motor do Phaser redirecionando o fluxo de execução para a cena da Arena do Chefão Final
    }
  }

  desenharCoracoesVidas() {
    // Método especializado em renderizar vetorialmente os corações indicadores de vida no HUD do jogo
    if (this.grupoCoracoes) this.grupoCoracoes.destroy(true); // Se já existir um grupo antigo renderizado na tela, limpa e deleta as formas gráficas
    this.grupoCoracoes = this.add.group(); // Cria um novo container de grupo limpo para armazenar os novos objetos gráficos

    const startX = this.scale.width - 120; // Define o ponto horizontal inicial no canto superior direito para renderizar os corações alinhados
    for (let i = 0; i < 3; i++) {
      // Loop fixo de 3 iterações para construir as 3 caixas de vidas máximas do jogo
      let coracao = this.add.graphics(); // Instancia um elemento de desenho vetorial do Phaser
      coracao.setScrollFactor(0).setDepth(10); // Fixa a arte geométrica na interface (Scroll 0) e joga para a camada visual superior

      if (i < window.gameState.playerVidas) {
        // Se o índice atual for menor que a quantidade de vidas que o jogador efetivamente possui
        coracao.fillStyle(0xff0044, 1); // Configura o preenchimento vetorial com a cor vermelha viva (Opacidade 100%)
      } else {
        // Caso o índice aponte para uma vida que já foi perdida/subtraída anteriormente
        coracao.fillStyle(0x444444, 1); // Configura o preenchimento com uma cor cinza escuro opaca, indicando "coração vazio"
      }

      coracao.fillRoundedRect(startX + i * 32, 20, 15, 15, 3); // Desenha um retângulo arredondado que forma o lobo esquerdo do coração com raio de canto 3
      coracao.fillRoundedRect(startX + 8 + i * 32, 20, 15, 15, 3); // Desenha um segundo retângulo sobreposto deslocado em 8px para formar o lobo direito do coração

      this.grupoCoracoes.add(coracao); // Adiciona o objeto gráfico criado ao grupo gerenciador de corações
    }
  }

  colisaoJogadorInimigo(player, inimigo) {
    // Método que resolve a lógica de combate no estilo plataforma arcade ao ocorrer colisão com inimigos
    if (player.body.touching.down && inimigo.body.touching.up) {
      // Condição de Ataque por Cima: Se os pés do jogador colidirem contra o topo da caixa de colisão do monstro
      player.setVelocityY(-300); // Concede um impulso vertical negativo para fazer o jogador quicar alto no ar após esmagar o monstro
      inimigo.body.enable = false; // Desativa imediatamente o motor de física do inimigo para ignorar novas colisões ou movimentos
      inimigo.play("rat_anim_death"); // Inicia a reprodução dos frames da animação de morte do rato
      inimigo.setVelocity(0, 0); // Trava completamente quaisquer vetores de velocidade residuais do corpo do monstro moribundo

      this.time.delayedCall(500, () => {
        // Registra um temporizador de gatilho único para aguardar 500ms (tempo exato do término da animação de morte)
        inimigo.destroy(); // Remove definitivamente o objeto do inimigo da árvore de renderização do jogo para liberar memória
      });
    } else {
      // Condição de Dano Lateral/Inferior: Se o jogador trombar de frente, por trás ou por baixo contra o inimigo em patrulha
      this.receberDano(1); // Força o jogador a perder 1 ponto de vida chamando a rotina de recebimento de dano
    }
  }

  receberDano(quantidade) {
    // Gerencia o fluxo de perdas de pontos de vida, efeitos especiais de ferimento e telas de fim de jogo
    if (this.isInvincible) return; // Se a flag de imunidade estiver ativa (recém-atingido), ignora completamente o processamento da função

    window.gameState.playerVidas -= quantidade; // Reduz a quantidade de vidas no estado persistente global baseado no dano do obstáculo
    this.desenharCoracoesVidas(); // Redesenha os ícones geométricos de corações no canto da tela para refletir a nova vida atualizada

    this.cameras.main.shake(200, 0.02); // Executa um efeito de tremor (shake) na câmera principal durando 200ms com intensidade de 2% para dar impacto visual

    if (window.gameState.playerVidas <= 0) {
      // Condição de Derrota Absoluta: Se as vidas acumuladas do jogador chegarem a zero ou menos
      this.chamarGameOver(); // Invoca imediatamente o encerramento do nível e chama a tela de Game Over
    } else {
      // Caso o jogador sofra o dano mas ainda possua corações restantes para continuar a jogar
      this.isInvincible = true; // Ativa a imunidade temporária para impedir que ele morra por múltiplos ticks consecutivos do mesmo espinho/monstro

      this.tweens.add({
        // Cria uma animação de interpolação temporal (Tween) para simular o efeito visual de dano piscando
        targets: this.player, // Aponta o sprite do jogador como o alvo que sofrerá as alterações de propriedade
        alpha: { from: 1, to: 0.3 }, // Faz a opacidade (Alpha) oscilar entre 100% visível e 30% semitransparente
        duration: 150, // Define o tempo de cada oscilação/piscada em 150 milissegundos
        yoyo: true, // Configura o efeito bumerangue (vai de 1 a 0.3 e retorna automaticamente para 1)
        repeat: 4, // Repete o ciclo de piscar por 4 vezes consecutivas
        onComplete: () => {
          // Função engatilhada automaticamente assim que a animação inteira de piscar se encerrar
          this.player.alpha = 1; // Restaura a opacidade padrão em 100% sólida para o sprite do jogador
          this.isInvincible = false; // Desliga a flag de imunidade, permitindo que o jogador sofra novos danos normalmente
        },
      });

      this.player.setVelocityY(-200); // Efeito de Repulsão/Knockback Vertical: joga o corpo do boneco levemente para cima
      this.player.setVelocityX(this.player.flipX ? 200 : -200); // Knockback Horizontal: empurra o boneco para trás baseado na direção para onde ele estava olhando
    }
  }

  atualizarInimigos() {
    // Método que gerencia a rotina contínua de patrulha automatizada (Inteligência Artificial básica de pingue-pongue) dos ratos
    this.inimigos.getChildren().forEach((rat) => {
      // Itera individualmente através de cada instância de rato viva contida dentro do grupo dinâmico
      if (!rat.body || !rat.body.enable) return; // Pula o processamento se o rato não tiver corpo físico ativo ou se estiver na animação de morte

      if (rat.body.blocked.left || rat.body.blocked.right) {
        // Sensor de Parede: se o motor de física detectar que o corpo geométrico do rato colidiu lateralmente contra uma parede ou obstáculo rígido
        rat.velocidadePatrulha *= -1; // Multiplica a velocidade por -1 para inverter a direção vetorial de deslocamento (se ia para a direita, vai para a esquerda)
      }

      rat.setVelocityX(rat.velocidadePatrulha); // Aplica a velocidade linear corrigida diretamente no vetor X do corpo físico do rato
      rat.flipX = rat.velocidadePatrulha < 0; // Controla o espelhamento do sprite: se a velocidade for negativa (indo para a esquerda), ativa o espelhamento
      rat.play("rat_anim_walk", true); // Executa a animação de passos contínuos do monstro
    });
  }

  criarAnimacoesBiker() {
    // Método centralizado para construir o dicionário global de animações atreladas às spritesheets do jogador
    if (!this.anims.exists("biker_idle")) {
      // Verifica se a animação estática de repouso ainda não existe no catálogo de memórias do Phaser
      this.anims.create({
        key: "biker_idle", // Define a string identificadora para chamadas futuras
        frames: this.anims.generateFrameNumbers("biker_idle", {
          start: 0,
          end: 3,
        }), // Mapeia os quadros de animação sequenciais do frame 0 ao frame 3 da textura
        frameRate: 8, // Configura a taxa de atualização para rodar a 8 quadros por segundo
        repeat: -1, // Configura o parâmetro de repetição infinita (-1 = loop cíclico)
      });
    }
    if (!this.anims.exists("biker_run")) {
      // Cria a animação de corrida rápida caso ela não esteja previamente mapeada no sistema
      this.anims.create({
        key: "biker_run",
        frames: this.anims.generateFrameNumbers("biker_run", {
          start: 0,
          end: 5,
        }), // Seleciona do quadro 0 ao 5 da respectiva spritesheet de corrida
        frameRate: 12, // Configura para rodar mais rápida, a 12 frames por segundo para dar dinamismo aos passos
        repeat: -1, // Repetição contínua em loop enquanto o botão de corrida estiver pressionado
      });
    }
    if (!this.anims.exists("biker_climb")) {
      // Registra a animação específica para movimentação vertical sobre as escadas do nível
      this.anims.create({
        key: "biker_climb",
        frames: this.anims.generateFrameNumbers("biker_climb", {
          start: 0,
          end: 3,
        }),
        frameRate: 10, // Define a taxa de velocidade da animação em 10 quadros por segundo
        repeat: -1, // Loop contínuo ativo durante o ato de subida ou descida
      });
    }
    if (!this.anims.exists("biker_doublejump")) {
      // Registra a animação acrobática ativada nos instantes em que o jogador salta no ar
      this.anims.create({
        key: "biker_doublejump",
        frames: this.anims.generateFrameNumbers("biker_doublejump", {
          start: 0,
          end: 5,
        }),
        frameRate: 10,
        repeat: 0, // Configura repeat em 0 para que o giro completo seja executado exatamente uma única vez por pulo
      });
    }
    if (!this.anims.exists("biker_death")) {
      // Cria a animação trágica do personagem caindo sem forças ao esgotar todos os pontos de vida
      this.anims.create({
        key: "biker_death",
        frames: this.anims.generateFrameNumbers("biker_death", {
          start: 0,
          end: 5,
        }),
        frameRate: 10,
        repeat: 0, // Executa uma única vez, travando no último frame do personagem caído
      });
    }
  }

  criarAnimacoesMoeda() {
    // Método encarregado de registrar o comportamento dinâmico de rotação dos itens coletáveis
    if (!this.anims.exists("girar_moeda")) {
      // Se a animação do brilho/giro das moedas de ouro ainda não estiver ativa no barramento central
      this.anims.create({
        key: "girar_moeda",
        frames: this.anims.generateFrameNumbers("moeda", { start: 0, end: 6 }), // Segmenta todos os 7 quadros (0 a 6) da spritesheet da moeda redonda
        frameRate: 10, // Define a velocidade do giro a 10 quadros por segundo
        repeat: -1, // Faz a moeda brilhar girando em loop eterno na tela enquanto flutua
      });
    }
  }

  gerarChaoComBuracos() {
    // Algoritmo matemático procedural encarregado de fatiar e pavimentar o piso da fase criando vácuos/abismos ocultos
    let xChao = 0; // Inicializa a variável auxiliar que monitora a marcação horizontal do terreno
    const larguraTexturaChao = 300; // Define o tamanho fixo da largura da imagem do bloco de chão quadrado (300px)
    let totalBlocos = Math.floor(this.comprimentoFase / larguraTexturaChao); // Divide o comprimento total da fase (4000) por 300 e arredonda para baixo para saber quantos blocos cabem no mapa (~13 blocos)

    for (let i = 0; i < totalBlocos; i++) {
      // Loop estruturado para processar individualmente cada ponto de ancoragem do piso
      let xPos = i * larguraTexturaChao + larguraTexturaChao / 2; // Calcula a coordenada X central onde o bloco estático deve ser inserido para não encavalar

      let ehInicioOuFim = i === 0 || i === totalBlocos - 1; // Cria zonas de salvaguarda booleanas: o primeiríssimo bloco (nascimento) e o último bloco (saída) nunca podem ser buracos
      let temChao = ehInicioOuFim ? true : Phaser.Math.FloatBetween(0, 1) > 0.2; // Sorteia um número decimal de 0 a 1; se for menor ou igual a 0.20, ativa uma chance de 20% de criar um abismo (sem chão)

      if (temChao) {
        // Se a validação aleatória determinar a criação de solo sólido para este segmento
        let chao = this.platforms.create(xPos, 580, "chao"); // Cria a plataforma física do chão rente à base inferior vertical da tela (Y=580)
        chao.setDisplaySize(300, 40); // Força as dimensões visuais da imagem para 300px de largura e 40px de altura
        chao.body.setSize(300, 40); // Ajusta o tamanho geométrico interno da hitbox física do bloco para bater com o tamanho visual
        chao.refreshBody(); // Sincroniza e atualiza o estado estático do motor de física após as mudanças de tamanho aplicadas
      }
    }
  }

  gerarElementosDoNivel() {
    // Rotina procedural responsável por povoar o espaço aéreo do cenário distribuindo obstáculos, escadas, moedas e itens
    let xAtual = 350; // Inicializa a coordenada horizontal inicial de início da distribuição (ignora os primeiros 350px para dar respiro ao nascimento do jogador)
    let totalCaixasGeradas = 0; // Cria um contador interno para rastrear rigorosamente quantas caixas de cartas já foram introduzidas

    let posicoesPlataformas = []; // Inicializa um array temporário vazia para organizar as coordenadas das plataformas suspensas
    while (xAtual < this.comprimentoFase - 300) {
      // Laço contínuo executado enquanto a coordenada X atual não atingir a reta final da fase (3700px)
      posicoesPlataformas.push(xAtual); // Adiciona a coordenada X validada no array de distribuição de plataformas
      xAtual += Phaser.Math.Between(200, 280); // Incrementa o cursor X saltando uma distância aleatória entre 200px e 280px para garantir que os pulos sejam alcançáveis
    }

    posicoesPlataformas.forEach((x, index) => {
      // Varre sequencialmente cada coordenada X mapeada pelo loop while para implantar os elementos de jogo
      let yPlat = Phaser.Math.Between(280, 450); // Sorteia uma altura randômica vertical entre 280px e 450px para criar variações de relevo nas plataformas aéreas

      let plat = this.platforms.create(x, yPlat, "plataforma"); // Cria o objeto físico rígido da plataforma suspensa na posição calculada
      plat.setDisplaySize(150, 20); // Redimensiona a imagem da plataforma para 150px de largura e 20px de espessura
      plat.body.setSize(150, 20); // Iguala o tamanho da hitbox física interna à geometria visual da plataforma
      plat.refreshBody(); // Notifica o motor estático do Phaser para recalcular e assentar a nova plataforma na malha física

      let plataformasRestantes = posicoesPlataformas.length - index; // Calcula de forma regressiva quantas plataformas ainda restam ser criadas até o fim do loop
      let caixasQueFaltam = 7 - totalCaixasGeradas; // Subtrai a meta obrigatória de caixas (7) pelas caixas que já foram criadas na fase até o momento
      let colocarCaixa =
        (caixasQueFaltam > 0 && plataformasRestantes <= caixasQueFaltam) ||
        Phaser.Math.FloatBetween(0, 1) < 0.25; // Equação de Controle: Se o número de plataformas restantes for menor ou igual ao número de caixas que faltam, força a criação para não quebrar a meta; caso contrário, joga com uma probabilidade padrão de 25%

      if (colocarCaixa) {
        // Bloco executado caso os critérios escolham colocar uma caixa de cartas colecionável sobre esta plataforma
        let caixa = this.caixas.create(x, yPlat - 25, "caixa"); // Posiciona o item estático exatamente centralizado acima da plataforma (Y deduzido em 25px para assentar sobre o topo)
        caixa.setDisplaySize(110, 100); // Define o tamanho visual expandido do baú/caixa de madeira
        caixa.body.setSize(70, 70); // Configura uma hitbox ligeiramente menor e centralizada para facilitar o toque e evitar colisões injustas
        caixa.refreshBody(); // Sincroniza a malha física da caixa estática recém-criada
        totalCaixasGeradas++; // Incrementa a contagem de controle do ecossistema de cartas
      } else {
        // Bloco alternativo ativado caso a plataforma atual não tenha sido escolhida para abrigar uma caixa de cartas
        let random = Phaser.Math.FloatBetween(0, 1); // Sorteia uma fração aleatória decimal pura entre 0.0 e 1.0 para subdividir os outros elementos

        if (random < 0.25) {
          // Faixa de 0% a 25% (25% de chance): Cria um Obstáculo de Espinho Perigoso
          let espinho = this.espinhos.create(x, yPlat - 10, "espinho"); // Instancia o espinho assentado sobre a plataforma correspondente
          espinho.setDisplaySize(30, 30); // Define o tamanho visual quadrado do espinho metálico como 30x30px
          espinho.body.setSize(30, 30); // Modifica a hitbox para cobrir perfeitamente as dimensões do triângulo do espinho
          espinho.refreshBody(); // Atualiza a física estrutural do espinho
        } else if (random < 0.5) {
          // Faixa de 25% a 50% (25% de chance): Adiciona uma Moeda de Ouro Coletável
          let moeda = this.moedas.create(x, yPlat - 30, "moeda"); // Cria o objeto dinâmico da moeda flutuando um pouco mais acima da plataforma (Y-30)
          moeda.play("girar_moeda"); // Força a moeda a iniciar imediatamente sua animação cíclica de rotação brilhante
          moeda.setScale(1.5); // Aumenta a escala visual do sprite em 50% para torná-lo mais visível ao jogador
        } else if (random < 0.75) {
          // Faixa de 50% a 75% (25% de chance): Faz o Spawn de um Inimigo Rato de Patrulha
          let rato = this.inimigos.create(x, yPlat - 30, "rat_idle"); // Instancia o monstro sobre a plataforma móvel com gravidade ativa
          rato.body.setSize(32, 32); // Define a caixa física quadrática do corpo do rato como 32x32px
          rato.body.setBounce(0.1); // Aplica uma taxa mínima de restituição/quique (10%) para o rato pousar suavemente sem tremer
          rato.velocidadePatrulha = Phaser.Math.Between(0, 1) === 0 ? 80 : -80; // Sorteia o vetor de direção inicial da patrulha: 50% de chance de começar indo para a direita (80px/s) ou esquerda (-80px/s)
          rato.play("rat_anim_idle"); // Inicia os frames do monstro respirando em estado de alerta
        } else {
          // Faixa de 75% a 100% (25% de chance): Constrói uma Escada de Interconexão Vertical
          let naPontaEsquerda = Phaser.Math.Between(0, 1) === 0; // Sorteia de forma booleana se a escada ficará ancorada no lado esquerdo ou direito da plataforma aérea
          let larguraPlat = 150; // Resgata o valor de referência da largura da plataforma suspensa (150px)
          let xEscada = naPontaEsquerda
            ? x - larguraPlat / 2 - 10
            : x + larguraPlat / 2 + 10; // Equação de Deslocamento: Se for na ponta esquerda, subtrai metade da largura da plataforma; se for na direita, soma, adicionando um recuo de 10px para ficar rente ao lado de fora do bloco

          let escada = this.ladders.create(xEscada, yPlat + 35, "escada"); // Instancia a escada estática cruzando verticalmente da plataforma em direção ao solo (Y descolado para baixo em 35px)
          escada.setDepth(-1); // Define a profundidade para -1 para que o sprite da escada seja renderizado atrás da plataforma e do jogador (camada de fundo)
          escada.setDisplaySize(30, 110); // Redimensiona a escada para ser fina (30px de largura) e longa (110px de altura vertical)
          escada.body.setSize(30, 110); // Enquadra os limites físicos da área interativa de escalada exatamente ao tamanho visual da escada
          escada.refreshBody(); // Consolida as alterações físicas do objeto de escada estático no motor do jogo
        }
      }
    });
  }

  revelarCarta(player, caixa) {
    // Método engatilhado quando o jogador colide e quebra uma caixa de item secreta
    if (caixa.active) {
      // Garante que a caixa está ativa na árvore lógica para impedir problemas de duplo acionamento simultâneo
      caixa.destroy(); // Remove e deleta imediatamente o sprite da caixa quebrada do ecrã do jogo

      const txt = this.add
        .text(caixa.x, caixa.y - 40, "🃏 Carta Obtida!", {
          font: "bold 14px Arial",
          fill: "#00ff66",
        })
        .setOrigin(0.5); // Cria um texto flutuante verde neon posicionado ligeiramente acima de onde a caixa explodiu, centralizando sua âncora
      this.time.delayedCall(1200, () => txt.destroy()); // Cria um evento assíncrono para apagar e limpar o texto flutuante após decorridos 1.2 segundos

      if (window.gameState.cartasRecolhidas.length < 10) {
        // Regra de Inventário: Só processa o sorteio da nova carta se a mão do jogador tiver menos do que 10 cartas coletadas
        const naipes = ["clubs", "diamonds", "hearts", "spades"]; // Vetor contendo as chaves string textuais dos 4 naipes em inglês
        const naipeAleatorio =
          naipes[Phaser.Math.Between(0, naipes.length - 1)]; // Sorteia de forma equiprovável um índice entre 0 e 3 para extrair o naipe da nova carta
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
        ]; // Array com todas as treze cartas possíveis de um baralho tradicional
        const valorAleatorio =
          valores[Phaser.Math.Between(0, valores.length - 1)]; // Sorteia aleatoriamente um índice do array de strings para extrair o valor/número da carta
        const chaveCarta = `${naipeAleatorio}_${valorAleatorio}`; // Concatena as strings gerando a chave padrão de inventário (Exemplo: "hearts_A")

        window.gameState.cartasRecolhidas.push(chaveCarta); // Empurra a nova string construída para dentro da lista de inventário global do jogador
        this.atualizarHUD(); // Invoca a atualização textual do HUD para atualizar imediatamente a contagem de cartas na tela
      }
    }
  }

  coletarMoeda(jogador, moeda) {
    // Método chamado quando o jogador entra em contato e recolhe uma moeda de ouro flutuante
    moeda.disableBody(true, true); // Executa um comando combinado do Phaser que desativa o corpo físico da moeda (1º parâmetro) e oculta seu sprite visual (2º parâmetro)

    const txtMoeda = this.add
      .text(moeda.x, moeda.y - 20, "+1", {
        font: "bold 14px Arial",
        fill: "#ffd700",
      })
      .setOrigin(0.5); // Cria um indicador flutuante dourado escrito "+1" posicionado exatamente onde a moeda estava suspensa
    this.time.delayedCall(800, () => txtMoeda.destroy()); // Agenda a remoção e destruição do texto indicador dourado para sumir após 800 milissegundos

    window.gameState.moedas += 1; // Incrementa em mais 1 unidade o totalizador persistente de moedas do save game global
    this.atualizarHUD(); // Recarrega os dados do texto do HUD para mostrar o saldo financeiro atualizado na interface
  }

  atualizarHUD() {
    // Método utilitário responsável por concatenar dados de variáveis dinâmicas e transcrevê-las na string do HUD de texto
    this.hudTexto.setText(
      `Cartas: ${window.gameState.cartasRecolhidas.length}/10 | Moedas: ${window.gameState.moedas} | Nível: ${window.gameState.nivelAtual} | Tempo: ${this.tempoRestante}s`,
    ); // Reescreve o bloco de texto unificado atualizando os valores em tempo de execução
  }

  atualizarTimer() {
    // Função disparada ciclicamente a cada 1 segundo pelo timerEvent do Phaser
    this.tempoRestante--; // Deduz de forma regressiva 1 segundo do contador de tempo total do nível
    this.atualizarHUD(); // Reatualiza os caracteres textuais do painel superior para exibir os segundos restantes corretos
    if (this.tempoRestante <= 0) this.chamarGameOver(); // Condição de Derrota por Tempo: se o relógio zerar totalmente, interrompe o jogo e dispara a rotina de Game Over
  }

  chamarGameOver() {
    // Método centralizado acionado para encerrar a partida em cenários de morte ou estouro de cronômetro
    if (this.timerEvent) this.timerEvent.destroy(); // Exclui o relógio cíclico da memória para paralisar a contagem regressiva em segundo plano
    window.gameState.statusDoJogo = "FIM DE JOGO"; // Registra a tag descritiva do estado de derrota no objeto global de estado para consulta posterior
    this.scene.start("GameOverScene"); // Ordena ao motor gráfico fechar esta cena e carregar a tela preta com o menu de Game Over do projeto
  }

  shutdown() {
    // Método nativo do Phaser de gerenciamento e coleta de lixo (Garbage Collection) ativado ao descarregar a cena atual
    if (this.timerEvent) this.timerEvent.destroy(); // Garante a destruição final do timer para bloquear vazamentos de desempenho ou bugs assíncronos em cenas futuras
  }
} // Fim do escopo estrutural da classe L2Scene
