import { createContext, useContext, useEffect, useState } from "react";

const GameContext = createContext(null);

const RANKING_KEY = "visual-novel-ranking";
const SETTINGS_KEY = "visual-novel-settings";

const INITIAL_AFFINITY = 25;

function loadRanking() {
  try {
    const savedRanking = JSON.parse(localStorage.getItem(RANKING_KEY));
    return Array.isArray(savedRanking) ? savedRanking : [];
  } catch {
    return [];
  }
}

function loadSettings() {
  const defaultSettings = {
    playerName: "Jogador",
    controlMode: "mouse",
    soundEnabled: true,
  };

  try {
    const savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY));

    return {
      playerName:
        typeof savedSettings?.playerName === "string"
          ? savedSettings.playerName
          : defaultSettings.playerName,

      controlMode:
        savedSettings?.controlMode === "camera" ||
        savedSettings?.controlMode === "mouse"
          ? savedSettings.controlMode
          : defaultSettings.controlMode,

      soundEnabled:
        typeof savedSettings?.soundEnabled === "boolean"
          ? savedSettings.soundEnabled
          : defaultSettings.soundEnabled,
    };
  } catch {
    return defaultSettings;
  }
}

export function GameProvider({ children }) {
  const [settings] = useState(loadSettings);

  const [playerName, setPlayerName] = useState(settings.playerName);
  const [controlMode, setControlMode] = useState(settings.controlMode);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled);

  // Afinidade atual com a Love Interest.
  const [affinity, setAffinity] = useState(INITIAL_AFFINITY);

  const [ranking, setRanking] = useState(loadRanking);

  // Guardar as definições do jogador.
  useEffect(() => {
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          playerName,
          controlMode,
          soundEnabled,
        }),
      );
    } catch (error) {
      console.warn("Não foi possível guardar as definições:", error);
    }
  }, [playerName, controlMode, soundEnabled]);

  // Guardar o ranking.
  useEffect(() => {
    try {
      localStorage.setItem(RANKING_KEY, JSON.stringify(ranking));
    } catch (error) {
      console.warn("Não foi possível guardar o ranking:", error);
    }
  }, [ranking]);

  // Registar o resultado final da partida.
  function saveScore(finalAffinity) {
    const entry = {
      name: playerName.trim() || "Jogador",
      score: Number(finalAffinity) || 0,
      date: new Date().toLocaleDateString("pt-PT"),
    };

    setRanking((current) =>
      [...current, entry].sort((a, b) => b.score - a.score).slice(0, 10),
    );
  }

  return (
    <GameContext.Provider
      value={{
        playerName,
        setPlayerName,
        controlMode,
        setControlMode,
        soundEnabled,
        setSoundEnabled,

        affinity,
        setAffinity,

        // Compatibilidade temporária com o Game.jsx atual.
        score: affinity,
        setScore: setAffinity,

        ranking,
        saveScore,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error("useGame tem de ser usado dentro de GameProvider");
  }

  return context;
}
