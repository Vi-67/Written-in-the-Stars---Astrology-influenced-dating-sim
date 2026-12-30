
import { Link } from "react-router-dom";

export default function GameEnding({ score, onRestart }) {
  return (
    <div className="vn-dialogue-box">
      <div className="vn-dialogue-header">
        <span className="vn-character-name">
          Written in the Stars
        </span>

        <span className="vn-chapter">FINAL</span>
      </div>

      <div className="vn-dialogue-text">
        <p>As estrelas guardam tudo aquilo que vivemos.</p>

        <p>
          Pontuação final: <strong>{score} pontos</strong>
        </p>
      </div>

      <div className="vn-actions">
        <button type="button" onClick={onRestart}>
          Jogar novamente
        </button>

        <Link to="/ranking">
          Ver ranking
        </Link>
      </div>
    </div>
  );
}
