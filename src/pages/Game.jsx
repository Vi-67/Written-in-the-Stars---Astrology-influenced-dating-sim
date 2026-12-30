import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import CameraSetup from "../components/CameraSetup";
import { useGame } from "../context/GameContext";
import { story } from "../data/story";
import { getAstrologyData } from "../services/astrologyApi";

export default function Game() {
  const { controlMode, setControlMode, score, setScore } = useGame();

  const [sceneId, setSceneId] = useState("start");
  const [astrology, setAstrology] = useState(null);
  const [finished, setFinished] = useState(false);

  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState(0);
  const [handPosition, setHandPosition] = useState(null);
  const [toggleButtonSelected, setToggleButtonSelected] = useState(false);

  const choiceRefs = useRef([]);
  const toggleButtonRef = useRef(null);

  const selectedIndexRef = useRef(0);
  const smoothedHandRef = useRef(null);
  const lastHandSeenRef = useRef(0);
  const toggleButtonHoveredRef = useRef(false);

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
    selectedIndexRef.current = -1;
    setSelectedChoiceIndex(-1);
    setHandPosition(null);
    setToggleButtonSelected(false);
    toggleButtonHoveredRef.current = false;
    choiceRefs.current = [];
  }, [sceneId]);

  // Escolher uma opção narrativa.
  function choose(choice) {
    if (!choice || finished) return;

    setScore((value) => value + (choice.points || 0));

    if (choice.next === "ending") {
      setFinished(true);
    }

    setSceneId(choice.next);
  }

  // Detetar a posição da mão e verificar os elementos.
  function handleHandMove(position) {
    if (!position) {
      const timeSinceLastDetection = Date.now() - lastHandSeenRef.current;

      if (timeSinceLastDetection > 350) {
        smoothedHandRef.current = null;
        setHandPosition(null);

        selectedIndexRef.current = -1;
        setSelectedChoiceIndex(-1);

        toggleButtonHoveredRef.current = false;
        setToggleButtonSelected(false);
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

      if (distance > 0.12) smoothing = 0.65;
      else if (distance < 0.015) smoothing = 0.12;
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

    // Primeiro: verificar o botão de alternar controlos.
    const toggleButton = toggleButtonRef.current;

    if (toggleButton) {
      const rect = toggleButton.getBoundingClientRect();

      const isOverToggle =
        cursorX >= rect.left - tolerance &&
        cursorX <= rect.right + tolerance &&
        cursorY >= rect.top - tolerance &&
        cursorY <= rect.bottom + tolerance;

      if (isOverToggle) {
        toggleButtonHoveredRef.current = true;
        setToggleButtonSelected(true);

        selectedIndexRef.current = -1;
        setSelectedChoiceIndex(-1);

        return;
      }
    }

    // Se não estiver sobre o botão, retirar o destaque.
    toggleButtonHoveredRef.current = false;
    setToggleButtonSelected(false);

    // Segundo: verificar as escolhas narrativas.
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

    selectedIndexRef.current = foundIndex;
    setSelectedChoiceIndex(foundIndex);
  }

  // Alternar entre câmara e rato/teclado.
  function toggleControlMode() {
    toggleButtonHoveredRef.current = false;
    setToggleButtonSelected(false);

    smoothedHandRef.current = null;
    lastHandSeenRef.current = 0;

    selectedIndexRef.current = -1;

    setHandPosition(null);
    setSelectedChoiceIndex(-1);

    setControlMode((currentMode) =>
      currentMode === "camera" ? "mouse" : "camera",
    );
  }

  // Confirmar com a boca.
  function handleConfirm() {
    // Se a mão estiver sobre o botão de controlos.
    if (toggleButtonHoveredRef.current) {
      toggleControlMode();
      return;
    }

    // Caso contrário, confirmar uma escolha narrativa.
    if (finished || choices.length === 0) return;

    const selectedChoice = choices[selectedIndexRef.current];

    if (selectedChoice) {
      choose(selectedChoice);
    }
  }

  // Reiniciar o jogo.
  function restart() {
    setSceneId("start");
    setScore(0);
    setFinished(false);

    selectedIndexRef.current = -1;

    setSelectedChoiceIndex(-1);
    setHandPosition(null);
    setToggleButtonSelected(false);

    toggleButtonHoveredRef.current = false;
    smoothedHandRef.current = null;
    lastHandSeenRef.current = 0;
  }

  return (
    <main className="vn-screen">
      {/* Fundo */}
      <div className="vn-background" />

      {/* HUD superior */}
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

      {/* Caixa de diálogo */}
      <section className="vn-dialogue-area">
        {finished ? (
          <div className="vn-dialogue-box">
            <div className="vn-dialogue-header">
              <span className="vn-character-name">Written in the Stars</span>
              <span className="vn-chapter">FINAL</span>
            </div>

            <div className="vn-dialogue-text">
              <p>As estrelas guardam tudo aquilo que vivemos.</p>
              <p>Pontuação final: {score}</p>
            </div>

            <div className="vn-actions">
              <button onClick={restart}>Jogar novamente</button>

              <Link to="/ranking">Ver ranking</Link>
            </div>
          </div>
        ) : (
          <div className="vn-dialogue-box">
            <div className="vn-dialogue-header">
              <span className="vn-character-name">
                {scene?.speaker || "Narrador"}
              </span>

              <span className="vn-chapter">WRITTEN IN THE STARS</span>
            </div>

            <div className="vn-dialogue-text">
              <p>{scene?.text || ""}</p>
            </div>

            <div className="vn-choices">
              {choices.map((choice, index) => (
                <button
                  key={index}
                  ref={(element) => {
                    choiceRefs.current[index] = element;
                  }}
                  className={
                    selectedChoiceIndex === index
                      ? "vn-choice is-selected"
                      : "vn-choice"
                  }
                  onClick={() => choose(choice)}
                >
                  {choice.text}
                </button>
              ))}
            </div>

            <div className="vn-dialogue-hint">✦ ESCOLHE O TEU DESTINO ✦</div>
          </div>
        )}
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

      {/* Câmara */}
      {controlMode === "camera" && (
        <aside className="vn-camera-widget">
          <CameraSetup onHandMove={handleHandMove} onConfirm={handleConfirm} />
        </aside>
      )}

      {/* Botão para alternar os controlos */}
      <button
        ref={toggleButtonRef}
        type="button"
        className={`vn-camera-toggle ${toggleButtonSelected ? "selected" : ""}`}
        onClick={toggleControlMode}
        title={
          controlMode === "camera"
            ? "Mudar para rato e teclado"
            : "Mudar para câmara"
        }
        aria-label={
          controlMode === "camera"
            ? "Mudar para rato e teclado"
            : "Mudar para câmara"
        }
      >
        {controlMode === "camera" ? (
          // Câmara ativa: mostrar câmara cortada.
          <svg
            viewBox="0 0 24 24"
            width="23"
            height="23"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="6" width="13" height="12" rx="2" />
            <path d="m16 10 5-3v10l-5-3" />
            <path d="M3 3 21 21" />
          </svg>
        ) : (
          // Câmara desligada: mostrar câmara normal.
          <svg
            viewBox="0 0 24 24"
            width="23"
            height="23"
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
        )}
      </button>

      {/* Crédito da API */}
      <div className="vn-api-credit">
        Powered by{" "}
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
