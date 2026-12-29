
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CameraSetup from '../components/CameraSetup';
import { useGame } from '../context/GameContext';
import { story } from '../data/story';
import { getWeather } from '../services/weatherApi';

export default function Game() {
  const { controlMode, score, setScore, saveScore } = useGame();

  const [sceneId, setSceneId] = useState('start');
  const [weather, setWeather] = useState(null);
  const [finished, setFinished] = useState(false);

  const scene = story[sceneId];

  useEffect(() => {
    let active = true;

    getWeather().then(data => {
      if (active) setWeather(data);
    });

    return () => {
      active = false;
    };
  }, []);

  function choose(choice) {
    setScore(value => value + (choice.points || 0));
    setSceneId(choice.next);

    if (choice.next === 'ending') {
      setFinished(true);
    }
  }

  function restart() {
    setSceneId('start');
    setScore(0);
    setFinished(false);
  }

  return (
    <main className="vn-screen">

      {/* Background do cenário */}
      <div className="vn-background" />

      {/* Informações do jogo */}
      <header className="vn-hud">
        <span>✦ Written in the Stars</span>

        <div className="vn-hud-info">
          <span>Pontuação: {score}</span>

          <span>
            {weather
              ? `${weather.temperature_2m}°C`
              : 'A carregar...'}
          </span>
        </div>
      </header>

      {/* Personagem */}
      <div className="vn-character-area">
      <img
       className="vn-character-sprite"
       src="/images/main-character.png"
       alt="Personagem principal"
      />
</div>

      {/* Caixa de diálogo */}
      <section className="vn-dialogue-area">
        <div className="vn-dialogue-box">

          <div className="vn-dialogue-header">
            <span className="vn-character-name">
              {scene.character}
            </span>

            <span className="vn-chapter">
              ✦ CAPÍTULO 01
            </span>
          </div>

          <div className="vn-dialogue-text">
            <p>{scene.text}</p>
          </div>

          {finished || scene.choices.length === 0 ? (
            <div className="vn-actions">
              <button onClick={restart}>
                Jogar novamente
              </button>

              <button onClick={() => saveScore(score)}>
                Guardar pontuação
              </button>

              <Link to="/ranking">
                Ver ranking
              </Link>
            </div>
          ) : (
            <div className="vn-choices">
              {scene.choices.map((choice, index) => (
                <button
                  className="vn-choice"
                  key={`${sceneId}-${index}`}
                  onClick={() => choose(choice)}
                >
                  {choice.label}
                  <span>→</span>
                </button>
              ))}
            </div>
          )}

        </div>

        <div className="vn-dialogue-hint">
          {controlMode === 'camera'
            ? 'CONTROLO POR CÂMARA'
            : 'RATO / TECLADO'}
        </div>
      </section>

      {/* Controlos da câmara */}
      {controlMode === 'camera' && (
        <aside className="vn-camera-widget">
          <CameraSetup />
        </aside>
      )}

    </main>
  );
}
