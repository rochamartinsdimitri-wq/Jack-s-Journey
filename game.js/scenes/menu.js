export class MenuScene extends Phaser.Scene { // Tela de Menu Principal
  constructor() { // Construtor da classe
    super("MenuScene"); // Chave da cena
  }

  preload() {
    // Fundo
    this.load.image('titlescreen', 'assets/Menu/Titlescreen.png');// Carrega a imagem de fundo da tela de título
    
    // Botão Principal
    this.load.image('btn_start', 'assets/Botoes/botaostart.png');// Carrega a imagem do botão start
    
    // Botão Voltar
    this.load.image('btn_voltar', 'assets/Botoes/miniicons.png');// Carrega a imagem do botão voltar

    // Spritesheets (4 frames horizontais cada)
    this.load.spritesheet('btn_tutorial', 'assets/Botoes/Botoes de seleçao tutorial.png', { frameWidth: 419, frameHeight: 136 });// Carrega a spritesheet do botão tutorial
    this.load.spritesheet('btn_normal', 'assets/Botoes/Botoes de seleçao normal.png', { frameWidth: 419, frameHeight: 136 });// Carrega a spritesheet do botão normal
    this.load.spritesheet('btn_multiplayer', 'assets/Botoes/Botoes de seleçao multiplayer.png', { frameWidth: 419, frameHeight: 136 });
    this.load.spritesheet('btn_solo', 'assets/Botoes/Botoes de seleçao solo.png', { frameWidth: 419, frameHeight: 150 });
  }

  create() { // Criação da cena
    const L = this.scale.width; // Largura da tela
    const A = this.scale.height; // Altura da tela

    // 1. Fundo
    let fundo = this.add.image(L / 2, A / 2, 'titlescreen'); // Adiciona o fundo da tela
    fundo.setDisplaySize(L, A); // Ajusta o tamanho do fundo para preencher a tela

    // 2. Configuração Corte Botão Start
    const startTex = this.textures.get('btn_start'); // Obtém a textura do botão start
    startTex.add('normal', 0, 7, 0, 250, 61); // Adiciona o frame normal do botão start
    startTex.add('hover', 0, 275, 0, 250, 61); // Adiciona o frame hover do botão start
    startTex.add('pressed', 0, 530, 0, 250, 61); // Adiciona o frame pressed do botão start

    this.btnPlay = this.add.sprite(L / 2, A * 0.75, 'btn_start', 'normal') // Adiciona o botão start na tela
      .setOrigin(0.5) // Define a origem do botão start para o centro  
      .setInteractive({ useHandCursor: true }); // Define o botão start como interativo e muda o cursor para a mão ao passar por cima

    this.btnPlay.on('pointerover', () => this.btnPlay.setFrame('hover')); // Define o frame do botão start para hover ao passar o mouse por cima
    this.btnPlay.on('pointerout', () => this.btnPlay.setFrame('normal')); // Define o frame do botão start para normal ao tirar o mouse de cima
    this.btnPlay.on('pointerup', () => { // Define o frame do botão start para pressed ao clicar
      this.menuModos.setVisible(true); // Mostra o menu de modos
      this.btnPlay.setVisible(false); // Esconde o botão start
    });

    // 3. Container Menu de Modos
    this.menuModos = this.add.container(0, 0).setVisible(false); // Cria um container para o menu de modos e o esconde inicialmente
    this.menuModos.add(this.add.rectangle(L / 2, A / 2, L, A, 0x000000, 0.85)); // Adiciona um retângulo preto semi-transparente como fundo do menu de modos
    
    // Botão Voltar (X)
    let btnVoltar = this.add.image(L * 0.85, A * 0.15, 'btn_voltar') // Adiciona o botão voltar na tela
      .setDisplaySize(78, 71) // Define o tamanho do botão voltar
      .setInteractive({ useHandCursor: true });// Define o botão voltar como interativo e muda o cursor para a mão ao passar por cima

    btnVoltar.on('pointerover', () => btnVoltar.setAlpha(0.7)); // Efeito visual ao passar mouse no botão voltar
    btnVoltar.on('pointerout', () => btnVoltar.setAlpha(1.0)); // Restaura opacidade ao sair com o mouse
    btnVoltar.on('pointerup', () => { // Ação ao clicar no voltar
      this.menuModos.setVisible(false);// Esconde o menu de modos
      this.btnPlay.setVisible(true);// Mostra o botão start novamente
    });
    this.menuModos.add(btnVoltar);// Adiciona o botão voltar ao container do menu de modos

    // Título
    this.menuModos.add(this.add.text(L / 2, A * 0.15, "ESCOLHA O MODO", { //  Adiciona o texto do título do menu de modos
      font: "bold 32px Arial", fill: "#ff00a0" // Define a fonte, tamanho e cor do texto do título
    }).setOrigin(0.5)); // Texto do título centralizado

    // Lista de Modos
    const configs = [
      { nome: "TUTORIAL", chave: "btn_tutorial" },// Lista de modos com suas respectivas chaves de spritesheet
      { nome: "NORMAL", chave: "btn_normal" },// Lista de modos com suas respectivas chaves de spritesheet
      { nome: "MULTIPLAYER", chave: "btn_multiplayer" },// Lista de modos com suas respectivas chaves de spritesheet
      { nome: "SOLO (RECORDES)", chave: "btn_solo" }// Lista de modos com suas respectivas chaves de spritesheet
    ];

    configs.forEach((m, i) => { // Loop para criar os botões de cada modo
      let btn = this.add.sprite(L / 2, A * (0.30 + (i * 0.14)), m.chave, 0)// Adiciona o botão do modo na tela
        .setDisplaySize(250, 81)// Define o tamanho do botão
        .setInteractive({ useHandCursor: true });// Define o botão como interativo e muda o cursor para a mão ao passar por cima
        
      btn.on("pointerover", () => btn.setFrame(1)); // Hover frame
      btn.on("pointerout", () => btn.setFrame(0)); // Normal frame
      btn.on("pointerdown", () => btn.setFrame(2)); // Pressed frame
      btn.on("pointerup", () => this.iniciarJogo(m.nome)); // Executa função iniciarJogo
      this.menuModos.add(btn);
    });
  }

  iniciarJogo(modo) { // Função para iniciar o jogo com base no modo selecionado
    window.gameState = { cartasRecolhidas: [], nivelAtual: 1, pontuacaoBoss: 10, moedas: 0, statusDoJogo: "JOGANDO" };// Inicializa o estado do jogo
    
    if (modo === "NORMAL") this.scene.start("L1Scene");// Inicia a cena do modo normal
    else if (modo === "TUTORIAL") this.scene.start("TutorialScene");// Inicia a cena do tutorial
    else if (modo === "MULTIPLAYER") this.scene.start("PvpScene");// Inicia a cena do modo multiplayer
    else if (modo === "SOLO (RECORDES)") this.scene.start("ModoSoloScene", { rodada: 1, pontuacaoTotal: 0 });// Inicia a cena do modo solo
  }
}