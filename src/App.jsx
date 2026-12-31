import { NavLink, Route, Routes } from "react-router-dom";
import SoundManager from "./components/SoundManager.jsx";
import Home from "./pages/Home";
import HowToPlay from "./pages/HowToPlay";
import Game from "./pages/Game";
import Ranking from "./pages/Ranking";
import Settings from "./pages/Settings";

export default function App() {

  
  return (
    <div className="app-shell">
      <SoundManager />
      <header className="topbar">
        <NavLink className="brand" to="/" end>
          A MINHA VISUAL NOVEL
        </NavLink>

        <nav>
          <NavLink to="/" end>
            Início
          </NavLink>

          <NavLink to="/como-jogar">Como jogar</NavLink>

          <NavLink to="/definicoes">Definições</NavLink>

          <NavLink to="/ranking">Ranking</NavLink>
        </nav>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/como-jogar" element={<HowToPlay />} />
          <Route path="/jogo" element={<Game />} />
          <Route path="/ranking" element={<Ranking />} />
          <Route path="/definicoes" element={<Settings />} />

          <Route
            path="*"
            element={
              <section className="page-content">
                <h1>Página não encontrada</h1>
                <p>A página que procuras não existe.</p>
                <NavLink to="/">Voltar ao início</NavLink>
              </section>
            }
          />
        </Routes>
      </main>

      <footer>Projeto académico · Visual Novel</footer>
    </div>
  );
}
