import { useEffect, useRef, useState } from "react";
import { useGame } from "../context/GameContext";
import { story } from "../data/story";
import { getAstrologyData } from "../services/astrologyApi";
import { useGameMusic } from "../hooks/useGameMusic.js";
import GameHUD from "../components/GameHUD.jsx";
import CharacterStage from "../components/CharacterStage.jsx";
import DialogueBox from "../components/DialogueBox.jsx";
import ChoicesPanel from "../components/ChoicesPanel.jsx";
import GameEnding from "../components/GameEnding.jsx";
import CameraWidget from "../components/CameraWidget.jsx";
import PauseMenu from "../components/PauseMenu.jsx";
import { useCameraControls } from "../hooks/useCameraControls.js";

export default function Game() {
  const {
    controlMode,
    setControlMode,
    score,
    setScore,
    saveScore,
    soundEnabled,
    setSoundEnabled,
  } = useGame();

  const [sceneId, setSceneId] = useState("start");
  const [astrology, setAstrology] = useState(null);
  const [finished, setFinished] = useState(false);
  const [paused, setPaused] = useState(false);

  useGameMusic(astrology?.mood, soundEnabled, paused);

  const scoreSavedRef = useRef(false);

  const scene = story[sceneId];
  const choices = scene?.choices || [];

  // Carregar dados astrológicos.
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
  // pausa
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !finished) {
        setPaused((current) => !current);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [finished]);

  // Escolher uma opção narrativa.
  function choose(choice) {
    if (!choice || finished || paused) return;

    const finalScore = score + (choice.points || 0);

    setScore(finalScore);

    if (choice.next === "ending") {
      if (!scoreSavedRef.current) {
        scoreSavedRef.current = true;
        saveScore(finalScore);
      }

      setFinished(true);
    }

    setSceneId(choice.next);
  }

  // Controlar a câmara.
  const {
    selectedChoiceIndex,
    handPosition,
    toggleButtonSelected,
    choiceRefs,
    toggleButtonRef,
    handleHandMove,
    handleConfirm,
    toggleControlMode,
    resetHandSelection,
  } = useCameraControls({
    setControlMode,
    choices,
    finished,
    onChoose: choose,
    sceneId,
  });
  //sons quando usando a câmara para selecionar e desselecionar
  useEffect(() => {
    if (controlMode !== "camera") return;

    document.dispatchEvent(new Event("camera-selection-change"));
  }, [selectedChoiceIndex, toggleButtonSelected, controlMode]);

  // Reiniciar o jogo.
  function restart() {
    scoreSavedRef.current = false;

    setSceneId("start");
    setScore(0);
    setFinished(false);
    setPaused(false);

    resetHandSelection();
  }

  return (
    <main className="vn-screen">
      <CharacterStage />

      <GameHUD score={score} astrology={astrology} />

      {!finished && (
        <button
          type="button"
          className="vn-pause-toggle"
          onClick={() => setPaused(true)}
          aria-label="Pausar jogo"
          title="Pausar jogo"
        >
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
            <path d="M9 5v14" />
            <path d="M15 5v14" />
          </svg>
        </button>
      )}

      <section className="vn-dialogue-area">
        {finished ? (
          <GameEnding score={score} onRestart={restart} />
        ) : (
          <DialogueBox scene={scene} paused={paused} />
        )}
      </section>

      {!finished && (
        <ChoicesPanel
          choices={choices}
          selectedChoiceIndex={selectedChoiceIndex}
          choiceRefs={choiceRefs}
          onChoose={choose}
        />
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
        <CameraWidget onHandMove={handleHandMove} onConfirm={handleConfirm} />
      )}

      {/* Botão para alternar os controlos */}
      <div className="vn-bottom-controls">
        {/* Mantém aqui o teu botão atual da câmara, sem alterar a sua lógica. */}

        <button
          type="button"
          className="vn-mute-toggle"
          onClick={() => setSoundEnabled((current) => !current)}
          aria-label={soundEnabled ? "Desativar som" : "Ativar som"}
          title={soundEnabled ? "Desativar som" : "Ativar som"}
        >
          {soundEnabled ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              <path d="m16 9 5 6" />
              <path d="m21 9-5 6" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M19 5a10 10 0 0 1 0 14" />
            </svg>
          )}
        </button>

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
      </div>
      {/* menu de pausa */}
      {paused && !finished && (
        <PauseMenu onResume={() => setPaused(false)} onRestart={restart} />
      )}
      {!finished && !paused && (
        <ChoicesPanel
          choices={choices}
          selectedChoiceIndex={selectedChoiceIndex}
          choiceRefs={choiceRefs}
          onChoose={choose}
        />
      )}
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
