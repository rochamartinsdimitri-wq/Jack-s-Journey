// BOOT SCENE - Responsável por carregar os assets e criar as animações básicas dos inimigos antes de iniciar o menu
export class BootScene extends Phaser.Scene {
  // Início da definição da classe BootScene
  constructor() {
    // Construtor da classe
    super("BootScene"); // Define a chave da cena
  } // Fim do construtor

  preload() {
    // Início do método preload para carregar assets
    // --- BACKGROUNDS --- // Comentário de seção
    this.load.image("background_fase", "assets/background/Background2.png"); // Carrega a imagem do background 2
    this.load.image("background_fase2", "assets/background/Background.png"); // Background da fase
    this.load.image("background1v1", "assets/background/Background1v1.png"); // Background da fase
    this.load.image("backgroundsolo", "assets/background/Backgroundsolo.png"); // Background da fase

    // --- PLATAFORMAS --- // Comentário de seção
    this.load.image("chao", "assets/images/chao.png"); // Carrega a imagem do chão
    this.load.image("plataforma", "assets/images/plataforma.png"); // Carrega a imagem da plataforma
    this.load.image("espinho", "assets/images/espinho.png"); // Carrega a imagem do espinho
    this.load.image("escada", "assets/images/escada.png"); // Carrega a imagem da escada
    this.load.image("caixa", "assets/images/caixa.png"); // Carrega a imagem da caixa

    // --- BOSS --- // Comentário de seção
    this.load.image("BossRei", "assets/boss/BossRei.png"); // Carrega a imagem do Boss Rei
    this.load.image("BossJack", "assets/boss/bossJack.png"); // Carrega a imagem do Boss Jack

    // --- BOTÕES --- // Comentário de seção
    this.load.image("btn_loja", "assets/Botoes/Loja.png"); // Carrega imagem botão loja
    this.load.image("btn_jogar", "assets/Botoes/jogarmao.png"); // Carrega imagem botão jogar
    this.load.image("btn_ajuda", "assets/Botoes/vermaos.png"); // Carrega imagem botão ajuda
    this.load.image("moedas", "assets/Botoes/moedas.png"); // Carrega imagem moedas

    // --- JOGADOR 1: BIKER --- // Comentário de seção
    this.load.spritesheet(
      "biker_idle",
      "assets/images/PLAYERS/1_Biker/Biker_idle.png",
      { frameWidth: 48, frameHeight: 48 },
    ); // Correção: Configuração de frames para as animações do jogador
    this.load.spritesheet(
      "biker_run",
      "assets/images/PLAYERS/1_Biker/Biker_run.png",
      { frameWidth: 48, frameHeight: 48 },
    ); // Correção: Configuração de frames para as animações do jogador
    this.load.spritesheet(
      "biker_climb",
      "assets/images/PLAYERS/1_Biker/Biker_climb.png",
      { frameWidth: 48, frameHeight: 48 },
    ); // Correção: Configuração de frames para as animações do jogador
    this.load.spritesheet(
      "biker_doublejump",
      "assets/images/PLAYERS/1_Biker/Biker_doublejump.png",
      { frameWidth: 48, frameHeight: 48 },
    ); // Correção: Configuração de frames para as animações do jogador
    this.load.spritesheet(
      "biker_death",
      "assets/images/PLAYERS/1_Biker/Biker_death.png",
      { frameWidth: 48, frameHeight: 48 },
    ); // Correção: Configuração de frames para as animações do jogador

    // --- TAPETES DE CARTAS --- // Comentário de seção
    this.load.image("tapeteVerde", "assets/images/tapeteverde.png"); // Tapete verde para cartas
    this.load.image("tapeteAzul", "assets/images/tapeteazul.png"); // Tapete azul para cartas

    // --- CARTAS --- // Comentário de seção
    this.load.image("carta", "assets/images/carta.png"); // Verso da carta
    // --- CORREÇÃO: CONFIGURAÇÃO DE FRAMES DOS ANIMAIS PARA 32x32 --- // Comentário de seção
    const animalFrameConfig = { frameWidth: 32, frameHeight: 32 }; // Configuração de frames para as animações dos animais

    // --- 1. DOG --- // Comentário de seção
    this.load.spritesheet(
      "dog1_attack",
      "assets/images/ANIMALS/1 Dog/Attack.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "dog1_death",
      "assets/images/ANIMALS/1 Dog/Death.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "dog1_hurt",
      "assets/images/ANIMALS/1 Dog/Hurt.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "dog1_idle",
      "assets/images/ANIMALS/1 Dog/Idle.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "dog1_walk",
      "assets/images/ANIMALS/1 Dog/Walk.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais

    // --- 2. DOG 2 --- // Comentário de seção
    this.load.spritesheet(
      "dog2_attack",
      "assets/images/ANIMALS/2 Dog 2/Attack.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "dog2_death",
      "assets/images/ANIMALS/2 Dog 2/Death.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "dog2_hurt",
      "assets/images/ANIMALS/2 Dog 2/Hurt.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "dog2_idle",
      "assets/images/ANIMALS/2 Dog 2/Idle.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "dog2_walk",
      "assets/images/ANIMALS/2 Dog 2/Walk.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais

    // --- 3. CAT --- // Comentário de seção
    this.load.spritesheet(
      "cat1_attack",
      "assets/images/ANIMALS/3 Cat/Attack.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "cat1_death",
      "assets/images/ANIMALS/3 Cat/Death.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "cat1_hurt",
      "assets/images/ANIMALS/3 Cat/Hurt.png",
      animalFrameConfig,
    ); // Correção: Configuração de frames para as animações dos animais
    this.load.spritesheet(
      "cat1_idle",
      "assets/images/ANIMALS/3 Cat/Idle.png",
      animalFrameConfig,
    ); // Carrega sprite idle gato 1
    this.load.spritesheet(
      "cat1_walk",
      "assets/images/ANIMALS/3 Cat/Walk.png",
      animalFrameConfig,
    ); // Carrega sprite walk gato 1

    // --- 4. CAT 2 --- // Comentário de seção
    this.load.spritesheet(
      "cat2_attack",
      "assets/images/ANIMALS/4 Cat 2/Attack.png",
      animalFrameConfig,
    ); // Carrega sprite ataque gato 2
    this.load.spritesheet(
      "cat2_death",
      "assets/images/ANIMALS/4 Cat 2/Death.png",
      animalFrameConfig,
    ); // Carrega sprite morte gato 2
    this.load.spritesheet(
      "cat2_hurt",
      "assets/images/ANIMALS/4 Cat 2/Hurt.png",
      animalFrameConfig,
    ); // Carrega sprite dano gato 2
    this.load.spritesheet(
      "cat2_idle",
      "assets/images/ANIMALS/4 Cat 2/Idle.png",
      animalFrameConfig,
    ); // Carrega sprite idle gato 2
    this.load.spritesheet(
      "cat2_walk",
      "assets/images/ANIMALS/4 Cat 2/Walk.png",
      animalFrameConfig,
    ); // Carrega sprite walk gato 2

    // --- 5. RAT --- // Comentário de seção
    this.load.spritesheet(
      "rat_death",
      "assets/images/ANIMALS/5 Rat/Death.png",
      animalFrameConfig,
    ); // Carrega sprite morte rato
    this.load.spritesheet(
      "rat_hurt",
      "assets/images/ANIMALS/5 Rat/Hurt.png",
      animalFrameConfig,
    ); // Carrega sprite dano rato
    this.load.spritesheet(
      "rat_idle",
      "assets/images/ANIMALS/5 Rat/Idle.png",
      animalFrameConfig,
    ); // Carrega sprite idle rato
    this.load.spritesheet(
      "rat_walk",
      "assets/images/ANIMALS/5 Rat/Walk.png",
      animalFrameConfig,
    ); // Carrega sprite walk rato

    // --- MOEDA --- // Comentário de seção
    this.load.spritesheet(
      "moeda",
      "assets/images/CoinsV2_outline_18x18res.png",
      { frameWidth: 18, frameHeight: 18 },
    ); // Correção: Configuração de frames para a animação da moeda

    // --- CAMINHO DAS CARTAS --- // Comentário de seção
    const path = "assets/images/cartas/"; // Caminho para as imagens das cartas

    // ♣️ NAIPE: PAUS // Comentário de seção
    this.load.image("clubs_02", path + "card_clubs_02.png"); // circulando o caminho para as imagens das cartas de paus
    this.load.image("clubs_03", path + "card_clubs_03.png"); // Imagem 3 de paus
    this.load.image("clubs_04", path + "card_clubs_04.png"); // Imagem 4 de paus
    this.load.image("clubs_05", path + "card_clubs_05.png"); // Imagem 5 de paus
    this.load.image("clubs_06", path + "card_clubs_06.png"); // Imagem 6 de paus
    this.load.image("clubs_07", path + "card_clubs_07.png"); // Imagem 7 de paus
    this.load.image("clubs_08", path + "card_clubs_08.png"); // Imagem 8 de paus
    this.load.image("clubs_09", path + "card_clubs_09.png"); // Imagem 9 de paus
    this.load.image("clubs_10", path + "card_clubs_10.png"); // Imagem 10 de paus
    this.load.image("clubs_J", path + "card_clubs_J.png"); // Imagem J de paus
    this.load.image("clubs_Q", path + "card_clubs_Q.png"); // Imagem Q de paus
    this.load.image("clubs_K", path + "card_clubs_K.png"); // Imagem K de paus
    this.load.image("clubs_A", path + "card_clubs_A.png"); // Imagem A de paus

    // ♦️ NAIPE: OUROS // Comentário de seção
    this.load.image("diamonds_02", path + "card_diamonds_02.png"); // circulando o caminho para as imagens das cartas de ouros
    this.load.image("diamonds_03", path + "card_diamonds_03.png"); // Imagem 3 de ouros
    this.load.image("diamonds_04", path + "card_diamonds_04.png"); // Imagem 4 de ouros
    this.load.image("diamonds_05", path + "card_diamonds_05.png"); // Imagem 5 de ouros
    this.load.image("diamonds_06", path + "card_diamonds_06.png"); // Imagem 6 de ouros
    this.load.image("diamonds_07", path + "card_diamonds_07.png"); // Imagem 7 de ouros
    this.load.image("diamonds_08", path + "card_diamonds_08.png"); // Imagem 8 de ouros
    this.load.image("diamonds_09", path + "card_diamonds_09.png"); // Imagem 9 de ouros
    this.load.image("diamonds_10", path + "card_diamonds_10.png"); // Imagem 10 de ouros
    this.load.image("diamonds_J", path + "card_diamonds_J.png"); // Imagem J de ouros
    this.load.image("diamonds_Q", path + "card_diamonds_Q.png"); // Imagem Q de ouros
    this.load.image("diamonds_K", path + "card_diamonds_K.png"); // Imagem K de ouros
    this.load.image("diamonds_A", path + "card_diamonds_A.png"); // Imagem A de ouros

    // ♥️ NAIPE: COPAS // Comentário de seção
    this.load.image("hearts_02", path + "card_hearts_02.png"); // circulando o caminho para as imagens das cartas de copas
    this.load.image("hearts_03", path + "card_hearts_03.png"); // Imagem 3 de copas
    this.load.image("hearts_04", path + "card_hearts_04.png"); // Imagem 4 de copas
    this.load.image("hearts_05", path + "card_hearts_05.png"); // Imagem 5 de copas
    this.load.image("hearts_06", path + "card_hearts_06.png"); // Imagem 6 de copas
    this.load.image("hearts_07", path + "card_hearts_07.png"); // Imagem 7 de copas
    this.load.image("hearts_08", path + "card_hearts_08.png"); // Imagem 8 de copas
    this.load.image("hearts_09", path + "card_hearts_09.png"); // Imagem 9 de copas
    this.load.image("hearts_10", path + "card_hearts_10.png"); // Imagem 10 de copas
    this.load.image("hearts_J", path + "card_hearts_J.png"); // Imagem J de copas
    this.load.image("hearts_Q", path + "card_hearts_Q.png"); // Imagem Q de copas
    this.load.image("hearts_K", path + "card_hearts_K.png"); // Imagem K de copas
    this.load.image("hearts_A", path + "card_hearts_A.png"); // Imagem A de copas

    // ♠️ NAIPE: ESPADAS // Comentário de seção
    this.load.image("spades_02", path + "card_spades_02.png"); // circulando o caminho para as imagens das cartas de espadas
    this.load.image("spades_03", path + "card_spades_03.png"); // Imagem 3 de espadas
    this.load.image("spades_04", path + "card_spades_04.png"); // Imagem 4 de espadas
    this.load.image("spades_05", path + "card_spades_05.png"); // Imagem 5 de espadas
    this.load.image("spades_06", path + "card_spades_06.png"); // Imagem 6 de espadas
    this.load.image("spades_07", path + "card_spades_07.png"); // Imagem 7 de espadas
    this.load.image("spades_08", path + "card_spades_08.png"); // Imagem 8 de espadas
    this.load.image("spades_09", path + "card_spades_09.png"); // Imagem 9 de espadas
    this.load.image("spades_10", path + "card_spades_10.png"); // Imagem 10 de espadas
    this.load.image("spades_J", path + "card_spades_J.png"); // Imagem J de espadas
    this.load.image("spades_Q", path + "card_spades_Q.png"); // Imagem Q de espadas
    this.load.image("spades_K", path + "card_spades_K.png"); // Imagem K de espadas
    this.load.image("spades_A", path + "card_spades_A.png"); // Imagem A de espadas

    // Verso da carta // Comentário de seção
    this.load.image("carta_verso", path + "card_back.png"); // circulando o caminho para a imagem do verso da carta
  } // Fim do método preload

  create() {
    // Criação das animações dos inimigos
    const animais = [
      // Lista de animais com prefixos e informações sobre ataque
      { prefixo: "dog1", temAttack: true }, // Lista de animais com prefixos e informações sobre ataque
      { prefixo: "dog2", temAttack: true }, // Lista de animais com prefixos e informações sobre ataque
      { prefixo: "cat1", temAttack: true }, // Animal cat1
      { prefixo: "cat2", temAttack: true }, // Animal cat2
      { prefixo: "rat", temAttack: false }, // Animal rat
    ]; // Fim array animais

    animais.forEach((animal) => {
      // Itera sobre cada animal para criar suas animações
      const texturaIdle = this.textures.get(`${animal.prefixo}_idle`); // Obtém a textura da animação idle do animal

      // Se a folha de sprites foi fatiada com sucesso em pedaços de 32x32
      if (texturaIdle && texturaIdle.frameTotal > 1) {
        // Verifica se a textura existe e possui mais de um frame

        this.anims.create({
          // Cria a animação idle do animal
          key: `${animal.prefixo}_anim_idle`, // Define chave da animação
          frames: this.anims.generateFrameNumbers(`${animal.prefixo}_idle`), // Gera frames
          frameRate: 6, // Define a taxa de quadros da animação idle
          repeat: -1, // Loop infinito para a animação idle
        }); // Fim criação animação

        this.anims.create({
          // Cria a animação walk do animal
          key: `${animal.prefixo}_anim_walk`, // Define chave animação walk
          frames: this.anims.generateFrameNumbers(`${animal.prefixo}_walk`), // Gera os frames da animação walk do animal
          frameRate: 8, // Define a taxa de quadros da animação walk
          repeat: -1, // Loop infinito para a animação walk
        }); // Fim criação animação

        this.anims.create({
          // Cria animação hurt
          key: `${animal.prefixo}_anim_hurt`, // Define chave animação hurt
          frames: this.anims.generateFrameNumbers(`${animal.prefixo}_hurt`), // Gera frames
          frameRate: 10, // Frame rate
          repeat: 0, // Não repete
        }); // Fim criação animação

        this.anims.create({
          // Cria animação death
          key: `${animal.prefixo}_anim_death`, // Define chave animação death
          frames: this.anims.generateFrameNumbers(`${animal.prefixo}_death`), // Gera frames
          frameRate: 10, // Frame rate
          repeat: 0, // Não repete
        }); // Fim criação animação

        if (animal.temAttack) {
          // Se animal tem ataque
          this.anims.create({
            // Cria animação attack
            key: `${animal.prefixo}_anim_attack`, // Define chave animação attack
            frames: this.anims.generateFrameNumbers(`${animal.prefixo}_attack`), // Gera frames
            frameRate: 12, // Frame rate
            repeat: 0, // Não repete
          }); // Fim criação animação
        } // Fim if
      } else {
        // Caso contrário (falha na textura)
        // Fallback caso a folha de sprites de alguma pasta falhe
        this.anims.create({
          // Cria fallback animação idle
          key: `${animal.prefixo}_anim_idle`, // Define chave
          frames: [{ key: `${animal.prefixo}_idle`, frame: "__BASE" }], // Frames base
          repeat: -1, // Loop
        }); // Fim criação
        this.anims.create({
          // Cria fallback animação walk
          key: `${animal.prefixo}_anim_walk`, // Define chave
          frames: [{ key: `${animal.prefixo}_walk`, frame: "__BASE" }], // Frames base
          repeat: -1, // Loop
        }); // Fim criação
        this.anims.create({
          // Cria fallback animação death
          key: `${animal.prefixo}_anim_death`, // Define chave
          frames: [{ key: `${animal.prefixo}_death`, frame: "__BASE" }], // Frames base
          repeat: 0, // Não repete
        }); // Fim criação
      } // Fim else
    }); // Fim foreach

    this.scene.start("MenuScene"); // Inicia cena do Menu
  } // Fim método create
} // Fim da classe
