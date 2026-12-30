import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import CameraSetup from "../components/CameraSetup";
import { useGame } from "../context/GameContext";
import { story } from "../data/story";
import { getAstrologyData } from "../services/astrologyApi";

export default function Game() {
  const { controlMode, setControlMode, score, setScore, saveScore } = useGame();

  const [sceneId, setSceneId] = useState("start");
  const [astrology, setAstrology] = useState(null);
  const [finished, setFinished] = useState(false);

  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState(0);
  const [handPosition, setHandPosition] = useState(null);

  const choiceRefs = useRef([]);
  const selectedIndexRef = useRef(0);
  const smoothedHandRef = useRef(null);
  const lastHandSeenRef = useRef(0);

  const scene = story[sceneId];
  const choices = scene?.choices || [];

  // Carregar dados astrológicos.
  useEffect(() => {
    let active = true;

    getAstrologyData().then((data) => {
      if (active) setAstrology(data);
    });

    return () => {
      active = false;
    };
  }, []);

  // Reiniciar a seleção quando muda a cena.
  useEffect(() => {
    selectedIndexRef.current = 0;
    setSelectedChoiceIndex(0);
    setHandPosition(null);
    choiceRefs.current = [];
  }, [sceneId]);

  function choose(choice) {
    if (!choice || finished) return;

    setScore((value) => value + (choice.points || 0));

    if (choice.next === "ending") {
      setFinished(true);
    }

    setSceneId(choice.next);
  }

  function handleHandMove(position) {
    if (!position) {
      const timeSinceLastDetection = Date.now() - lastHandSeenRef.current;

      if (timeSinceLastDetection > 350) {
        smoothedHandRef.current = null;
        setHandPosition(null);

        selectedIndexRef.current = -1;
        setSelectedChoiceIndex(-1);
      }

      return;
    }

    const previous = smoothedHandRef.current;

    const timeSinceLastDetection = Date.now() - lastHandSeenRef.current;

    const handJustReturned = !previous || timeSinceLastDetection > 350;

    lastHandSeenRef.current = Date.now();

    let smoothing = 0.25;

    if (handJustReturned) {
      smoothing = 0.15;
    } else if (previous) {
      const dx = position.x - previous.x;
      const dy = position.y - previous.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > 0.12) {
        smoothing = 0.65;
      } else if (distance < 0.015) {
        smoothing = 0.12;
      }
    }

    const smoothPosition = previous
      ? {
          x: previous.x + (position.x - previous.x) * smoothing,
          y: previous.y + (position.y - previous.y) * smoothing,
        }
      : position;

    smoothedHandRef.current = smoothPosition;
    setHandPosition(smoothPosition);

    const cursorX = smoothPosition.x * window.innerWidth;
    const cursorY = smoothPosition.y * window.innerHeight;

    const tolerance = 18;
    let foundIndex = -1;

    choiceRefs.current.forEach((button, index) => {
      if (!button) return;

      const rect = button.getBoundingClientRect();

      const isInside =
        cursorX >= rect.left - tolerance &&
        cursorX <= rect.right + tolerance &&
        cursorY >= rect.top - tolerance &&
        cursorY <= rect.bottom + tolerance;

      if (isInside) {
        foundIndex = index;
      }
    });

    if (foundIndex !== -1) {
      selectedIndexRef.current = foundIndex;
      setSelectedChoiceIndex(foundIndex);
    } else {
      selectedIndexRef.current = -1;
      setSelectedChoiceIndex(-1);
    }
  }

  // Alternar entre câmara e rato/teclado
  function toggleControlMode() {
    setControlMode((currentMode) =>
      currentMode === "camera" ? "mouse" : "camera",
    );

    smoothedHandRef.current = null;
    lastHandSeenRef.current = 0;
    selectedIndexRef.current = -1;

    setHandPosition(null);
    setSelectedChoiceIndex(-1);
  }

  function handleConfirm() {
    if (finished || choices.length === 0) return;

    const selectedChoice = choices[selectedIndexRef.current];

    if (selectedChoice) {
      choose(selectedChoice);
    }
  }

  function restart() {
    setSceneId("start");
    setScore(0);
    setFinished(false);
    setSelectedChoiceIndex(0);
    selectedIndexRef.current = 0;
    setHandPosition(null);
  }

  return (
    <main className="vn-screen">
      {/* Background */}
      <div className="vn-background" />

      {/* HUD */}
      <header className="vn-hud">
        <span>✦ Written in the Stars</span>

        <div className="vn-hud-info">
          <span>Pontuação: {score}</span>

          <span>
            {astrology
              ? `Mood: ${astrology.mood}`
              : "A consultar as estrelas..."}
          </span>

          {astrology && (
            <span className="vn-api-source">
              {astrology.source === "api"
                ? "✦ Dados astrológicos em tempo real"
                : "✦ Dados astrológicos locais"}
            </span>
          )}

          {/* Botão de alternância */}
          <button
            type="button"
            className="vn-camera-toggle"
            onClick={toggleControlMode}
            title={
              controlMode === "camera" ? "Desligar câmara" : "Ativar câmara"
            }
            aria-label={
              controlMode === "camera" ? "Desligar câmara" : "Ativar câmara"
            }
          >
            {controlMode === "camera" ? (
              <svg
                viewBox="0 0 24 24"
                width="21"
                height="21"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="6" width="13" height="12" rx="2" />
                <path d="m16 10 5-3v10l-5-3" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                width="21"
                height="21"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="6" width="13" height="12" rx="2" />
                <path d="m16 10 5-3v10l-5-3" />
                <path d="m3 3 18 18" />
              </svg>
            )}
          </button>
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

      {/* Diálogo */}
      <section className="vn-dialogue-area">
        <div className="vn-dialogue-box">
          <div className="vn-dialogue-header">
            <span className="vn-character-name">{scene.character}</span>

            <span className="vn-chapter">✦ CAPÍTULO 01</span>
          </div>

          <div className="vn-dialogue-text">
            <p>{scene.text}</p>
          </div>

          {finished || choices.length === 0 ? (
            <div className="vn-actions">
              <button onClick={restart}>Jogar novamente</button>

              <button onClick={() => saveScore(score)}>
                Guardar pontuação
              </button>

              <Link to="/ranking">Ver ranking</Link>
            </div>
          ) : (
            <div className="vn-choices">
              {choices.map((choice, index) => (
                <button
                  ref={(element) => {
                    choiceRefs.current[index] = element;
                  }}
                  className={`vn-choice ${
                    selectedChoiceIndex === index ? "is-selected" : ""
                  }`}
                  key={`${sceneId}-${index}`}
                  onMouseEnter={() => {
                    selectedIndexRef.current = index;
                    setSelectedChoiceIndex(index);
                  }}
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
          {controlMode === "camera"
            ? "APONTA PARA ESCOLHER · ABRE A BOCA PARA CONFIRMAR"
            : "RATO / TECLADO"}
        </div>
      </section>

      {/* Cursor da mão */}
      {controlMode === "camera" && handPosition && (
        <div
          className="vn-hand-cursor"
          style={{
            left: `${handPosition.x * 100}%`,
            top: `${handPosition.y * 100}%`,
          }}
        >
          ✦
        </div>
      )}

      {/* Câmara: só existe no modo camera */}
      {controlMode === "camera" && (
        <aside className="vn-camera-widget">
          <CameraSetup onHandMove={handleHandMove} onConfirm={handleConfirm} />
        </aside>
      )}

      {/* Atribuição da API */}
      <div className="vn-api-credit">
        ✦ Powered by{" "}
        <a
          href="https://freehoroscopeapi.com/free-astrology-api"
          target="_blank"
          rel="noreferrer"
        >
          FreeHoroscopeAPI
        </a>
      </div>
    </main>
  );
}
