export default function GameHUD({ score, astrology }) {
  return (
    <header className="vn-hud">
      <span>✦ Written in the Stars</span>

      <div className="vn-hud-info">
        <span>Pontuação: {score}</span>

        <span>
          {astrology ? `Mood: ${astrology.mood}` : "A consultar as estrelas..."}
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
  );
}
