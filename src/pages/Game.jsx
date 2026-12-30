import { useEffect, useState } from "react";
import { useGame } from "../context/GameContext";
import { story } from "../data/story";
import { getAstrologyData } from "../services/astrologyApi";

import GameHUD from "../components/GameHUD.jsx";
import CharacterStage from "../components/CharacterStage.jsx";
import DialogueBox from "../components/DialogueBox.jsx";
import ChoicesPanel from "../components/ChoicesPanel.jsx";
import GameEnding from "../components/GameEnding.jsx";
import CameraWidget from "../components/CameraWidget.jsx";

import { useCameraControls } from "../hooks/useCameraControls.js";

export default function Game() {
  // CONTEXTO E ESTADOS

  const { controlMode, setControlMode, score, setScore, saveScore } = useGame();

  const [sceneId, setSceneId] = useState("start");
  const [astrology, setAstrology] = useState(null);
  const [finished, setFinished] = useState(false);

  // DADOS DA CENA ATUAL

  const scene = story[sceneId];
  const choices = scene?.choices || [];

  // CARREGAR DADOS ASTROLÓGICOS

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

  // ESCOLHER UMA OPÇÃO NARRATIVA

  function choose(choice) {
    if (!choice || finished) return;

    const finalScore = score + (choice.points || 0);

    setScore(finalScore);

    if (choice.next === "ending") {
      setFinished(true);
      saveScore(finalScore);
    }

    setSceneId(choice.next);
  }

  // CONTROLAR A CÂMARA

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
    controlMode,
    setControlMode,
    choices,
    finished,
    onChoose: choose,
    sceneId,
  });

  // REINICIAR O JOGO

  function restart() {
    setSceneId("start");
    setScore(0);
    setFinished(false);

    resetHandSelection();
  }

  // INTERFACE DO JOGO

  return (
    <main className="vn-screen">
      <CharacterStage />

      <GameHUD score={score} astrology={astrology} />

      <section className="vn-dialogue-area">
        {finished ? (
          <GameEnding score={score} onRestart={restart} />
        ) : (
          <DialogueBox scene={scene} />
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
