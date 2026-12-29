import { NavLink, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import HowToPlay from "./pages/HowToPlay";
import Game from "./pages/Game";
import Ranking from "./pages/Ranking";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/">
          A MINHA VISUAL NOVEL
        </NavLink>
        <nav>
          <NavLink to="/">Início</NavLink>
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
        </Routes>
      </main>
      <footer>Projeto académico · Visual Novel</footer>
    </div>
  );
}
