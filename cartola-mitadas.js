// cartola-mitadas.js

async function getTopMitadores() {
  const atletasRes = await fetch("https://api.cartola.globo.com/atletas/mercado");
  const atletasData = await atletasRes.json();

  const partidasRes = await fetch("https://api.cartola.globo.com/partidas/28"); 
  const partidasData = await partidasRes.json();

  const clubesRes = await fetch("https://api.cartola.globo.com/clubes");
  const clubesData = await clubesRes.json();

  const posicoesRes = await fetch("https://api.cartola.globo.com/posicoes");
  const posicoesData = await posicoesRes.json();

  // Mapeia confrontos (quem joga em casa/fora)
  const partidas = partidasData.partidas.reduce((acc, p) => {
    acc[p.clube_casa_id] = { adversario: p.clube_visitante_id, mandante: true };
    acc[p.clube_visitante_id] = { adversario: p.clube_casa_id, mandante: false };
    return acc;
  }, {});

  // Calcula score de chance de mitar
  const jogadores = atletasData.atletas
    .filter(a => a.status_id === 7) // só jogadores prováveis
    .map(a => {
      const confronto = partidas[a.clube_id];
      const adversario = confronto ? clubesData[confronto.adversario]?.nome_fantasia : "N/D";

      const score =
        (a.media_num * 0.5) + // média de pontos pesa mais
        (confronto?.mandante ? 0.8 : 0.3) + // leve bônus pra mandante
        (Math.random() * 0.5); // fator aleatório pra variar

      return {
        nome: a.apelido,
        posicao: posicoesData[a.posicao_id]?.nome,
        clube: clubesData[a.clube_id]?.nome_fantasia,
        adversario,
        media: a.media_num.toFixed(2),
        score: score.toFixed(2),
      };
    });

  // Agrupa por posição
  const melhoresPorPosicao = {};
  jogadores.forEach(j => {
    if (!melhoresPorPosicao[j.posicao]) {
      melhoresPorPosicao[j.posicao] = [];
    }
    melhoresPorPosicao[j.posicao].push(j);
  });

  // Ordena dentro de cada posição
  for (let pos in melhoresPorPosicao) {
    melhoresPorPosicao[pos] = melhoresPorPosicao[pos]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5); // pega os top 5 de cada posição
  }

  // Exibe resultados
  console.log("⚽ Melhores jogadores por posição (chance de mitar):\n");
  for (let pos in melhoresPorPosicao) {
    console.log(`\n📌 ${pos}:`);
    console.table(melhoresPorPosicao[pos]);
  }
}

getTopMitadores();
