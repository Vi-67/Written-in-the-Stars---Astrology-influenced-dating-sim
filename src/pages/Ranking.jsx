import { useGame } from "../context/GameContext";

export default function Ranking() {
  const { ranking } = useGame();

  const orderedRanking = [...ranking].sort((a, b) => b.score - a.score);

  return (
    <section className="panel">
      <p className="eyebrow">MELHORES RESULTADOS</p>
      <h1>Ranking</h1>

      {orderedRanking.length === 0 ? (
        <p>Ainda não existem pontuações guardadas.</p>
      ) : (
        <ol className="ranking-list">
          {orderedRanking.map((entry, index) => (
            <li key={`${entry.name}-${entry.date}-${index}`}>
              <strong>
                {index + 1}. {entry.name}
              </strong>

              <span>{entry.score} pontos</span>
              <small>{entry.date}</small>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
