
export default function GameHUD({ score, astrology }) {
  return (
    <header className="vn-hud">
      <span>✦ Written in the Stars</span>

      <div className="vn-hud-info">
        <span>Pontuação: {score}</span>

        {astrology ? (
          <>
            <span>
              Mood: {astrology.mood}
            </span>

            <span className="vn-mood-description">
              {astrology.description}
            </span>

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
  );
}
