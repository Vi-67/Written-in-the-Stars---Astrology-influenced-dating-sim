import { useGame } from "../context/GameContext";
export default function Settings() {
  const {
    playerName,
    setPlayerName,
    controlMode,
    setControlMode,
    soundEnabled,
    setSoundEnabled,
  } = useGame();
  return (
    <section className="panel settings">
      <p className="eyebrow">PERSONALIZAÇÃO</p>
      <h1>Definições</h1>
      <label>
        Nome do jogador
        <input
          value={playerName}
          onChange={(event) => setPlayerName(event.target.value)}
          maxLength={24}
        />
      </label>
      <label>
        Modo de controlo
        <select
          value={controlMode}
          onChange={(event) => setControlMode(event.target.value)}
        >
          <option value="mouse">Rato / teclado</option>
          <option value="camera">Câmara (mãos e rosto)</option>
        </select>
      </label>
      <label className="inline-label">
        <input
          type="checkbox"
          checked={soundEnabled}
          onChange={(event) => setSoundEnabled(event.target.checked)}
        />
        Som ativado
      </label>
    </section>
  );
}
