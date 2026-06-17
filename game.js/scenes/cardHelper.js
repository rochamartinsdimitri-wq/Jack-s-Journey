export class CardHelper { // Início da definição da classe CardHelper
    static distribuirCartasIniciais(quantidadeMinima = 3) { // Método estático para distribuir cartas iniciais com parâmetro padrão
        // Se o array não existir, cria um novo
        if (!window.gameState.cartasRecolhidas) { // Verifica se a propriedade cartasRecolhidas existe no gameState
            window.gameState.cartasRecolhidas = []; // Inicializa o array se não existir
        } // Fim da verificação

        // Se o jogador tiver menos que o mínimo, adicionamos novas até chegar no mínimo
        while (window.gameState.cartasRecolhidas.length < quantidadeMinima) { // Loop enquanto a quantidade for menor que a mínima
            const naipes = ["clubs", "diamonds", "hearts", "spades"]; // Array contendo os naipes disponíveis
            const valores = ["02", "03", "04", "05", "06", "07", "08", "09", "10", "J", "Q", "K", "A"]; // Array contendo os valores das cartas
            
            const novaChave = `${naipes[Math.floor(Math.random() * naipes.length)]}_${valores[Math.floor(Math.random() * valores.length)]}`; // Gera uma chave de carta aleatória combinando naipe e valor
            window.gameState.cartasRecolhidas.push(novaChave); // Adiciona a nova chave gerada ao array do estado do jogo
        } // Fim do loop
        // Se o jogador já tiver 8 cartas, o loop não roda e ele mantém as 8.
    } // Fim do método
} // Fim da classe