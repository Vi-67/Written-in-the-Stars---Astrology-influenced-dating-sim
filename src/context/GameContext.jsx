import { createContext, useContext, useEffect, useState } from 'react';

const GameContext = createContext(null);
const RANKING_KEY = 'visual-novel-ranking';

export function GameProvider({ children }) {
  const [playerName, setPlayerName] = useState('Jogador');
  const [controlMode, setControlMode] = useState('mouse');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [score, setScore] = useState(0);
  const [ranking, setRanking] = useState(() => {
    try { return JSON.parse(localStorage.getItem(RANKING_KEY)) || []; }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(RANKING_KEY, JSON.stringify(ranking));
  }, [ranking]);

  function saveScore(finalScore) {
    const entry = {
      name: playerName.trim() || 'Jogador',
      score: Number(finalScore) || 0,
      date: new Date().toLocaleDateString('pt-PT')
    };
    setRanking(current => [...current, entry].sort((a, b) => b.score - a.score).slice(0, 10));
  }

  return (
    <GameContext.Provider value={{
      playerName, setPlayerName, controlMode, setControlMode,
      soundEnabled, setSoundEnabled, score, setScore, ranking, saveScore
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame tem de ser usado dentro de GameProvider');
  return context;
}
