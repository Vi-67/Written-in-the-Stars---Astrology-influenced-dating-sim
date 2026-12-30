import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import CameraSetup from "../components/CameraSetup";
import { useGame } from "../context/GameContext";
import { story } from "../data/story";
import { getAstrologyData } from "../services/astrologyApi";

export default function Game() {
  // =====================================
  // CONTEXTO E ESTADOS
  // =====================================

  const { controlMode, setControlMode, score, setScore } = useGame();

  const [sceneId, setSceneId] = useState("start");
  const [astrology, setAstrology] = useState(null);
  const [finished, setFinished] = useState(false);

  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState(-1);
  const [handPosition, setHandPosition] = useState(null);
  const [toggleButtonSelected, setToggleButtonSelected] = useState(false);

  // =====================================
  // REFERÊNCIAS
  // =====================================

  const choiceRefs = useRef([]);
  const toggleButtonRef = useRef(null);

  const selectedIndexRef = useRef(-1);
  const smoothedHandRef = useRef(null);
  const lastHandSeenRef = useRef(0);
  const toggleButtonHoveredRef = useRef(false);

  // =====================================
  // DADOS DA CENA ATUAL
  // =====================================

  const scene = story[sceneId];
  const choices = scene?.choices || [];

  // =====================================
  // EFEITOS
  // =====================================

  // Carregar os dados astrológicos.
  useEffect(() => {
    let active = true;

    getAstrologyData().then((data) => {
      if (active) {
        setAstrology(data);
      }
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

  // =====================================
  // FUNÇÕES AUXILIARES
  // =====================================

  // Limpar a posição e a seleção da mão.
  function resetHandSelection() {
    smoothedHandRef.current = null;
    lastHandSeenRef.current = 0;

    selectedIndexRef.current = -1;
    toggleButtonHoveredRef.current = false;

    setHandPosition(null);
    setSelectedChoiceIndex(-1);
    setToggleButtonSelected(false);
  }

  // Escolher uma opção narrativa.
  function choose(choice) {
    if (!choice || finished) return;

    setScore((value) => value + (choice.points || 0));

    if (choice.next === "ending") {
      setFinished(true);
    }

    setSceneId(choice.next);
  }

  // =====================================
  // CONTROLO DA MÃO
  // =====================================

  function handleHandMove(position) {
    // Verificar se a mão deixou de ser detetada.
    if (!position) {
      const timeSinceLastDetection = Date.now() - lastHandSeenRef.current;

      if (timeSinceLastDetection > 350) {
        resetHandSelection();
      }

      return;
    }

    // Suavizar o movimento da mão.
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

    // Zona central da câmara usada para controlar o jogo
    const minX = 0.18;
    const maxX = 0.82;
    const minY = 0.15;
    const maxY = 0.85;

    // Converter a posição da mão para o ecrã inteiro
    const controlX = Math.max(
      0,
      Math.min(1, (smoothPosition.x - minX) / (maxX - minX)),
    );

    const controlY = Math.max(
      0,
      Math.min(1, (smoothPosition.y - minY) / (maxY - minY)),
    );

    // Atualizar a posição visual do cursor
    setHandPosition({ x: controlX, y: controlY });

    const cursorX = controlX * window.innerWidth;
    const cursorY = controlY * window.innerHeight;

    const tolerance = 18;

    // Primeiro, verificar o botão de alternar controlos.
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

    // Se a mão sair do botão, retirar o destaque.
    toggleButtonHoveredRef.current = false;
    setToggleButtonSelected(false);

    // Verificar as opções narrativas.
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

  // =====================================
  // ALTERNAR OS CONTROLos
  // =====================================

  function toggleControlMode() {
    resetHandSelection();

    setControlMode((currentMode) =>
      currentMode === "camera" ? "mouse" : "camera",
    );
  }

  // =====================================
  // CONFIRMAR UMA ESCOLHA
  // =====================================

  function handleConfirm() {
    // Se a mão estiver sobre o botão de controlos.
    if (toggleButtonHoveredRef.current) {
      toggleControlMode();
      return;
    }

    // Não confirmar se o jogo já terminou.
    if (finished || choices.length === 0) return;

    const selectedChoice = choices[selectedIndexRef.current];

    if (selectedChoice) {
      choose(selectedChoice);
    }
  }

  // =====================================
  // REINICIAR O JOGO
  // =====================================

  function restart() {
    setSceneId("start");
    setScore(0);
    setFinished(false);

    resetHandSelection();
  }

  // =====================================
  // INTERFACE DO JOGO
  // =====================================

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
      <section className="vn-dialogue-area">
        {finished ? (
          // Ecrã final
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
          // Diálogo e escolhas narrativas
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
            {/* opçoes antiga */}
            {/* <div className="vn-choices">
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
            </div> */}

            {/* <div className="vn-dialogue-hint">✦ ESCOLHE O TEU DESTINO ✦</div> */}
          </div>
        )}
      </section>
      {!finished && (
        <aside className="vn-choices-panel">
          <div className="vn-choices-title">✦ ESCOLHE O TEU DESTINO ✦</div>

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
        </aside>
      )}

      {/* Cursor controlado pela mão */}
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

      {/* Câmara e deteção */}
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
          // Câmara ativa: ícone de câmara cortada.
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
          // Câmara desligada: ícone de câmara normal.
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
