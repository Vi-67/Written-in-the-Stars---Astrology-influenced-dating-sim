
import { Link } from "react-router-dom";

export default function PauseMenu({ onResume, onRestart }) {
  return (
    <div className="vn-pause-overlay">
      <section className="vn-pause-menu">
        <span className="vn-pause-eyebrow">WRITTEN IN THE STARS</span>

        <h2>Jogo em pausa</h2>

        <div className="vn-pause-actions">
          <button type="button" onClick={onResume}>
            Continuar jogo
          </button>

          <button type="button" onClick={onRestart}>
            Recomeçar
          </button>

          <Link to="/">
            Sair para o menu
          </Link>
        </div>
      </section>
    </div>
  );
}
