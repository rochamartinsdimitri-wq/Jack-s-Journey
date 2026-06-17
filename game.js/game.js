// Referência para o VS Code entender os tipos do Phaser e habilitar o autocompletar
/// <reference path="https://raw.githubusercontent.com/photonstorm/phaser/master/types/phaser.d.ts" />

// ============================================================================
// CONFIGURAÇÃO CENTRAL DO JOGO (game.js)
// ============================================================================

// Importa todas as cenas (classes) que compõem o jogo de seus arquivos individuais
import { BootScene } from "./scenes/bootscene.js";
import { MenuScene } from "./scenes/menu.js";
import { L1Scene } from "./scenes/L1.js";
import { L2Scene } from "./scenes/L2.js";
import { BossScene } from "./scenes/bossScene.js";
import { PvpScene } from "./scenes/PvpScene.js"; // Importa a cena de duelo 1v1
import { GameOverScene } from "./scenes/gameOver.js";
import { TutorialScene } from "./scenes/tutorial.js";
import { ModoSoloScene } from "./scenes/modoHS.js";

// 🔥 CRUCIAL: Cria o objeto "window.gameState" que persiste dados entre cenas diferentes
// Como está em "window", qualquer cena consegue ler ou alterar essas informações
window.gameState = {
  cartasRecolhidas: [], // Armazena as cartas coletadas durante as fases
  nivelAtual: 1, // Rastreia em qual fase o jogador está
  pontuacaoBoss: 10, // Dificuldade ou meta do Boss
  pontuacaoUltimaPartida: 0,
  moedas: 0, // Saldo de moedas para a loja

  // Configuração dos itens disponíveis na loja
  loja: {
    cartaExtra: { nome: "Carta Extra", custo: 3, id: "carta" },
    multiplicador: { nome: "Dobro de Pontos", custo: 5, id: "multiplicador" },
    cura: { nome: "Recuperar Tempo", custo: 2, id: "tempo" },
  },

  // Estado específico para gerenciar a lógica do modo PVP (Jogador vs Jogador)
  pvp: {
    maoP1: [], // Cartas atuais do Jogador 1
    maoP2: [], // Cartas atuais do Jogador 2
    vitoriasP1: 0, // Placar de vitórias do P1
    vitoriasP2: 0, // Placar de vitórias do P2
    rodadaAtual: 1, // Contador de rodadas (até 7)
    turnoDoPlayer: 1, // Indica de quem é a vez (se necessário)
    pontosP1NestaRodada: 0, // Pontuação obtida na rodada atual
    pontosP2NestaRodada: 0,
  },
};

// Objeto de configuração principal que o motor Phaser usa para iniciar o jogo
const config = {
  type: Phaser.AUTO, // Escolhe automaticamente entre WebGL ou Canvas para renderizar
  width: 1024, // Largura do palco do jogo em pixels
  height: 768, // Altura do palco do jogo em pixels
  backgroundColor: "#111111", // Cor de fundo caso a cena não carregue nada
  parent: "game-container", // ID da div no HTML onde o jogo será injetado
  physics: {
    default: "arcade", // Sistema de física simples e performático
    arcade: {
      gravity: { y: 600 }, // Gravidade padrão para objetos (se aplicável)
      debug: false, // Define como "true" para ver caixas de colisão
    },
  },
  // Lista todas as cenas disponíveis. A primeira da lista é a que inicia primeiro
  scene: [
    BootScene,
    MenuScene,
    L1Scene,
    L2Scene,
    BossScene,
    PvpScene,
    GameOverScene,
    TutorialScene,
    ModoSoloScene,
  ],
};

// Instancia o objeto do jogo com as configurações acima, iniciando a execução
const game = new Phaser.Game(config);
