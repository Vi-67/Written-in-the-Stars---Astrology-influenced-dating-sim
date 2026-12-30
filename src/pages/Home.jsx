import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section className="hero">
      <p className="eyebrow">UMA HISTÓRIA ESCRITA NAS ESTRELAS</p>

      <h1>Written in the Stars</h1>

      <p>
        E se a posição dos astros pudesse influenciar os encontros, as emoções e
        as escolhas que fazemos? Descobre uma história onde cada decisão pode
        aproximar-te de alguém especial.
      </p>

      <div className="actions">
        <Link className="button primary" to="/jogo">
          Começar jogo
        </Link>

        <Link className="button" to="/como-jogar">
          Como jogar
        </Link>
      </div>
    </section>
  );
}
