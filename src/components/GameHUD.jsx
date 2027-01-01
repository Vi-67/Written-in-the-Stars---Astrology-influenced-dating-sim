export default function GameHUD({ astrology, elapsedSeconds }) {
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;

  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(
    seconds,
  ).padStart(2, "0")}`;

  return (
    <>
      <header className="vn-hud">
        <div className="vn-hud-info">
          {astrology ? (
            <>
              <span>Mood: {astrology.mood}</span>

              <span className="vn-api-source">
                {astrology.source === "api"
                  ? "✦ Dados astrológicos da API"
                  : "✦ Dados astrológicos locais"}
              </span>
            </>
          ) : (
            <span>A consultar as estrelas...</span>
          )}
        </div>
      </header>

      <div
        className="vn-game-timer"
        aria-label={`Tempo de jogo: ${formattedTime}`}
      >
        {formattedTime}
      </div>
    </>
  );
}
