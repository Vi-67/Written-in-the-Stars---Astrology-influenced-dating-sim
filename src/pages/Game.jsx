import { useEffect, useRef, useState } from "react";
import { useGame } from "../context/GameContext";
import { story, initialSceneId } from "../data/story";
import { getAstrologyData } from "../services/astrologyApi";
import {
  updateAffinity,
  INITIAL_AFFINITY,
  EMOTIONS,
} from "../services/affinitySystem";
import { useGameMusic } from "../hooks/useGameMusic.js";
import GameHUD from "../components/GameHUD.jsx";
import CharacterStage from "../components/CharacterStage.jsx";
import DialogueBox from "../components/DialogueBox.jsx";
import ChoicesPanel from "../components/ChoicesPanel.jsx";
import GameEnding from "../components/GameEnding.jsx";
import CameraWidget from "../components/CameraWidget.jsx";
import PauseMenu from "../components/PauseMenu.jsx";
import { useCameraControls } from "../hooks/useCameraControls.js";

// Normalizar os nomes dos estados emocionais recebidos pela API.
function normalizeEmotion(mood) {
  if (typeof mood !== "string") return undefined;

  const normalizedMood = mood
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const emotionMap = {
    romantica: EMOTIONS.ROMANTIC,
    romantic: EMOTIONS.ROMANTIC,

    confiante: EMOTIONS.CONFIDENT,
    confident: EMOTIONS.CONFIDENT,

    contemplativa: EMOTIONS.CONTEMPLATIVE,
    contemplative: EMOTIONS.CONTEMPLATIVE,

    sensivel: EMOTIONS.SENSITIVE,
    sensitive: EMOTIONS.SENSITIVE,
  };

  return emotionMap[normalizedMood];
}

export default function Game() {
  const {
    controlMode,
    setControlMode,
    affinity,
    setAffinity,
    saveScore,
    soundEnabled,
    setSoundEnabled,
  } = useGame();

  const [sceneId, setSceneId] = useState(initialSceneId);
  const [astrology, setAstrology] = useState(null);
  const [finished, setFinished] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dialogueComplete, setDialogueComplete] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const scoreSavedRef = useRef(false);

  const scene = story[sceneId];
  const choices = scene?.choices || [];

  useGameMusic(astrology?.mood, soundEnabled, paused, scene?.music);

  // Carregar os dados astrológicos uma vez por partida.
  // Carregar os dados astrológicos uma vez por partida.
  useEffect(() => {
    let active = true;

    getAstrologyData()
      .then((data) => {
        console.log("Dados astrológicos recebidos:", data);
        console.log("Estado emocional (mood):", data?.mood);

        if (active) {
          setAstrology(data);
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar dados astrológicos:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  // Temporizador: para durante a pausa e quando o jogo termina.
  useEffect(() => {
    if (paused || finished) return;

    const timer = setInterval(() => {
      setElapsedSeconds((current) => current + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [paused, finished]);

  // Pausar ou retomar com Escape.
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

  // avançar dialogo

  function advanceDialogue() {
    if (finished || paused) return;

    if (!scene?.next) {
      console.error(`O diálogo ${sceneId} não tem um destino definido.`);
      return;
    }

    const nextId = scene.next;

    if (nextId === "ending") {
      if (!scoreSavedRef.current) {
        scoreSavedRef.current = true;
        saveScore(affinity);
      }

      setFinished(true);
      return;
    }

    if (!story[nextId]) {
      console.error(`Diálogo seguinte não encontrado: ${nextId}`);
      return;
    }

    setDialogueComplete(false);
    setSceneId(nextId);
  }

  // Processar uma escolha e atualizar a afinidade.
  function choose(choice) {
    if (!choice || finished || paused) return;

    if (!choice.type) {
      console.error(
        `A escolha "${choice.label}" não tem um tipo de afinidade definido.`,
      );
      return;
    }

    const emotion = normalizeEmotion(astrology?.mood);

    const result = updateAffinity(affinity, choice.type, emotion);

    setAffinity(result.affinity);

    if (choice.next === "ending") {
      if (!scoreSavedRef.current) {
        scoreSavedRef.current = true;
        saveScore(result.affinity);
      }

      setFinished(true);
    }

    setDialogueComplete(false);
    setSceneId(choice.next);
  }

  const {
    selectedChoiceIndex,
    toggleButtonSelected,
    choiceRefs,
    toggleButtonRef,
    handCursorRef,
    handleHandMove,
    handleConfirm,
    toggleControlMode,
    resetHandSelection,
  } = useCameraControls({
    setControlMode,
    choices,
    finished: finished || paused,
    onChoose: choose,
    sceneId,
  });

  // Som de seleção quando se utiliza a câmara.
  useEffect(() => {
    if (controlMode !== "camera" || paused) return;

    document.dispatchEvent(new Event("camera-selection-change"));
  }, [selectedChoiceIndex, toggleButtonSelected, controlMode, paused]);

  // Reiniciar a partida e a afinidade.
  function restart() {
    scoreSavedRef.current = false;
    setSceneId(initialSceneId);
    setAffinity(INITIAL_AFFINITY);
    setElapsedSeconds(0);
    setFinished(false);
    setPaused(false);
    setDialogueComplete(false);
    resetHandSelection();
  }

  return (
    <main className="vn-screen">
      <CharacterStage background={scene?.background} />

      <GameHUD astrology={astrology} elapsedSeconds={elapsedSeconds} />

      {!finished && !paused && (
        <div className="vn-top-left-info">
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

          <span className="vn-story-time">{scene?.time}</span>
        </div>
      )}

      <section className="vn-dialogue-area">
        {finished ? (
          <GameEnding score={affinity} onRestart={restart} />
        ) : (
          <DialogueBox
            scene={scene}
            paused={paused}
            onTypingComplete={() => setDialogueComplete(true)}
            onAdvance={advanceDialogue}
          />
        )}
      </section>

      {!finished && !paused && dialogueComplete && (
        <ChoicesPanel
          choices={choices}
          selectedChoiceIndex={selectedChoiceIndex}
          choiceRefs={choiceRefs}
          onChoose={choose}
        />
      )}

      {controlMode === "camera" && (
        <div
          ref={handCursorRef}
          className="vn-hand-cursor"
          style={{ display: "none" }}
        />
      )}

      {controlMode === "camera" && (
        <CameraWidget
          onHandMove={paused ? undefined : handleHandMove}
          onConfirm={paused ? undefined : handleConfirm}
        />
      )}

      <div className="vn-bottom-controls">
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
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M19 5a10 10 0 0 1 0 14" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              <path d="m16 9 5 6" />
              <path d="m21 9-5 6" />
            </svg>
          )}
        </button>

        <button
          ref={toggleButtonRef}
          type="button"
          className={`vn-camera-toggle ${
            toggleButtonSelected ? "selected" : ""
          }`}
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

      {paused && !finished && (
        <PauseMenu onResume={() => setPaused(false)} onRestart={restart} />
      )}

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
