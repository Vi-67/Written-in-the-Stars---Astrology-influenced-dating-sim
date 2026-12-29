import { Link } from "react-router-dom";
export default function Home() {
  return (
    <section className="hero">
      <p className="eyebrow">UMA HISTÓRIA À TUA ESCOLHA</p>
      <h1>O título da tua Visual Novel</h1>
      <p>
        Coloca aqui uma pequena frase que apresente o universo e o ambiente da
        tua história.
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
