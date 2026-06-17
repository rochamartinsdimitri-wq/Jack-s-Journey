// Exporta a classe GameOverScene para que ela possa ser importada e adicionada ao ecossistema global do Phaser
export class GameOverScene extends Phaser.Scene {
  constructor() {
    // Construtor da classe que inicializa o ciclo de vida desta cena específica
    super("GameOverScene"); // Define a string única de identificação (chave) da cena como "GameOverScene"
  }

  create() {
    // Método de inicialização executado automaticamente pelo Phaser assim que a cena é carregada na tela
    const L = this.scale.width; // Captura a largura total atual da tela de jogo (viewport) e armazena na constante L
    const A = this.scale.height; // Captura a altura total atual da tela de jogo e armazena na constante A

    // 1. LÊ O STATUS ATUAL: Se não houver nada definido no estado global, o padrão será "FIM DE JOGO"
    this.status = window.gameState.statusDoJogo || "FIM DE JOGO";

    // Define a cor de exibição: Verde puro se o status contiver a palavra "VITÓRIA", caso contrário, Vermelho puro para derrota
    const corTexto = this.status.includes("VITÓRIA") ? "#00ff00" : "#ff0000";

    // Adiciona o texto principal de status (Vitória ou Fim de Jogo) centralizado horizontalmente e a 30% da altura da tela
    this.add
      .text(L / 2, A * 0.3, this.status, { font: "40px Arial", fill: corTexto })
      .setOrigin(0.5);

    // Recupera a quantidade total de moedas acumuladas no objeto global do jogo; se for nulo, adota 0 como padrão
    const pontos = window.gameState.moedas || 0;

    // Adiciona o texto de pontuação exibindo a quantidade de moedas coletadas, posicionado a 40% da altura vertical da tela
    this.add
      .text(L / 2, A * 0.4, `Moedas Coletadas: ${pontos}`, {
        font: "24px Arial",
        fill: "#fff",
      })
      .setOrigin(0.5);

    // INSTÂNCIA DO BOTÃO REINICIAR: Adiciona um texto interativo estilizado a 60% da altura da tela
    let btnReiniciar = this.add
      .text(L / 2, A * 0.6, "🔄 REINICIAR", {
        font: "20px Arial",
        backgroundColor: "#333",
        padding: { x: 10, y: 5 },
      })
      .setOrigin(0.5) // Alinha o pivô no centro exato do botão de texto para um posicionamento perfeito
      .setInteractive() // Transforma o objeto de texto em um elemento interativo capaz de escutar cliques e toques
      .on("pointerdown", () => {
        // Registra a função de callback (ouvinte) para quando o utilizador clicar com o rato ou tocar no ecrã

        // LIMPEZA DE DADOS (RESET): Esvazia o array global de cartas recolhidas para a nova tentativa
        window.gameState.cartasRecolhidas = [];
        window.gameState.moedas = 0; // Zera por completo o saldo de moedas do jogador
        window.gameState.statusDoJogo = "FIM DE JOGO"; // Define por segurança o status inicial como a string padrão de derrota

        this.scene.start("L1Scene"); // Encerra a cena atual e inicializa imediatamente a gameplay pelo Nível 1 ("L1Scene")
      });

    // INSTÂNCIA DO BOTÃO MENU: Adiciona um texto interativo posicionado mais abaixo, a 70% da altura da tela
    let btnMenu = this.add
      .text(L / 2, A * 0.7, "🏠 VOLTAR AO MENU", {
        font: "20px Arial",
        backgroundColor: "#333",
        padding: { x: 10, y: 5 },
      })
      .setOrigin(0.5) // Define a ancoragem de renderização no centro geométrico do texto
      .setInteractive() // Habilita a recepção de inputs físicos (rato/toque) para este elemento gráfico
      .on("pointerdown", () => {
        // Registra a escuta para o clique/toque de confirmação do utilizador

        // LIMPEZA DE DADOS (RESET): Garante que os dados da partida antiga sejam destruídos antes de sair da gameplay
        window.gameState.cartasRecolhidas = [];
        window.gameState.moedas = 0; // Apaga o progresso financeiro acumulado na sessão
        window.gameState.statusDoJogo = "FIM DE JOGO"; // Reseta a flag de monitoramento de status para o valor base

        this.scene.start("MenuScene"); // Alterna o fluxo de telas do motor, carregando e iniciando a cena do Menu Principal do jogo
      });
  }
} // Fim do escopo da classe GameOverScene
