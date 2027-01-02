
import { useEffect, useRef, useState } from "react";

export default function DialogueBox({
  scene,
  paused = false,
  onTypingComplete,
  onAdvance,
}) {
  const text = scene?.text || "";
  const dialogueId = scene?.id;

  const hasChoices =
    Array.isArray(scene?.choices) && scene.choices.length > 0;

  const textRef = useRef(null);
  const positionRef = useRef(0);

  const [isTyping, setIsTyping] = useState(true);

  // Reiniciar a animação quando muda o diálogo.
  useEffect(() => {
    positionRef.current = 0;

    if (textRef.current) {
      textRef.current.textContent = "";
    }

    setIsTyping(text.length > 0);

    if (text.length === 0) {
      onTypingComplete?.();
    }
  }, [dialogueId, text]);

  // Escrever o texto gradualmente.
  useEffect(() => {
    if (paused || positionRef.current >= text.length) return;

    const timer = setInterval(() => {
      if (!textRef.current) return;

      positionRef.current = Math.min(
        positionRef.current + 1,
        text.length
      );

      textRef.current.textContent = text.slice(
        0,
        positionRef.current
      );

      if (positionRef.current >= text.length) {
        clearInterval(timer);
        setIsTyping(false);
        onTypingComplete?.();
      }
    }, 30);

    return () => clearInterval(timer);
  }, [dialogueId, text, paused]);

  // Mostrar imediatamente o texto completo.
  function showFullText() {
    if (
      paused ||
      !textRef.current ||
      positionRef.current >= text.length
    ) {
      return;
    }

    positionRef.current = text.length;
    textRef.current.textContent = text;

    setIsTyping(false);
    onTypingComplete?.();
  }

  // Permitir passar o texto à frente com Espaço.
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

      if (positionRef.current < text.length) {
        event.preventDefault();
        showFullText();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dialogueId, text, paused]);

  return (
    <div
      className="vn-dialogue-box"
      onClick={showFullText}
    >
      <div className="vn-dialogue-header">
        <span className="vn-character-name">
          {scene?.speaker || "Narrador"}
        </span>

        <span className="vn-chapter"></span>
      </div>

      <div className="vn-dialogue-text">
        <p>
          <span ref={textRef} />

          {isTyping && !paused && (
            <span className="vn-typing-cursor">▌</span>
          )}
        </p>
      </div>

      {isTyping && !paused && (
        <button
          type="button"
          className="vn-skip-text"
          onClick={(event) => {
            event.stopPropagation();
            showFullText();
          }}
        >
          Passar à frente <span>»</span>
        </button>
      )}

      {!isTyping && !paused && !hasChoices && (
        <button
          type="button"
          className="vn-skip-text"
          onClick={(event) => {
            event.stopPropagation();
            onAdvance?.();
          }}
        >
          Continuar <span>»</span>
        </button>
      )}
    </div>
  );
}
