import { useGame } from "../context/GameContext";
export default function Ranking() {
  const { ranking } = useGame();
  return (
    <section className="panel">
      <p className="eyebrow">MELHORES RESULTADOS</p>
      <h1>Ranking</h1>
      {ranking.length === 0 ? (
        <p>Ainda não existem pontuações guardadas.</p>
      ) : (
        <ol className="ranking-list">
          {ranking.map((entry, index) => (
            <li key={`${entry.name}-${entry.date}-${index}`}>
              <strong>{entry.name}</strong>
              <span>{entry.score} pontos</span>
              <small>{entry.date}</small>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
