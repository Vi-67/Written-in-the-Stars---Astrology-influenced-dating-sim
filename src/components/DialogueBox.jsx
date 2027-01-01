
import { useEffect, useState } from "react";

export default function DialogueBox({ scene, paused = false }) {
  const text = scene?.text || "";

  const [visibleCharacters, setVisibleCharacters] = useState(0);

  // Reiniciar a animação quando o texto muda.
  useEffect(() => {
    setVisibleCharacters(0);
  }, [text]);

  // Efeito de escrita otimizado.
  useEffect(() => {
    if (paused || visibleCharacters >= text.length) return;

    const timer = setTimeout(() => {
      setVisibleCharacters((current) =>
        Math.min(current + 2, text.length)
      );
    }, 60);

    return () => clearTimeout(timer);
  }, [visibleCharacters, text, paused]);

  function showFullText() {
    if (paused) return;
    setVisibleCharacters(text.length);
  }

  // Permitir completar o texto com Espaço.
  useEffect(() => {
    function handleKeyDown(event) {
      if (
        event.code !== "Space" ||
        event.repeat ||
        paused ||
        event.target.closest?.(
          "button, a, input, textarea, select"
        )
      ) {
        return;
      }

      if (visibleCharacters < text.length) {
        event.preventDefault();
        showFullText();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visibleCharacters, text, paused]);

  return (
    <div
      className="vn-dialogue-box"
      onClick={showFullText}
    >
      <div className="vn-dialogue-header">
        <span className="vn-character-name">
          {scene?.speaker || "Narrador"}
        </span>

        <span className="vn-chapter">
          WRITTEN IN THE STARS
        </span>
      </div>

      <div className="vn-dialogue-text">
        <p>
          {text.slice(0, visibleCharacters)}
          {visibleCharacters < text.length && !paused && (
            <span className="vn-typing-cursor">▌</span>
          )}
        </p>
      </div>
    </div>
  );
}
