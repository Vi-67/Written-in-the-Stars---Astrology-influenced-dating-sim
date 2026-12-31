
import { useEffect } from "react";
import { useGame } from "../context/GameContext";

export default function SoundManager() {
  const { soundEnabled } = useGame();

  useEffect(() => {
    if (!soundEnabled) return;

    const hoverAudio = new Audio("/audio/button-hover.wav");
    const clickAudio = new Audio("/audio/button-click.wav");

    hoverAudio.volume = 0.25;
    clickAudio.volume = 0.4;

    function isInteractive(element) {
      return element?.closest(
        "button, a, [role='button'], input[type='button'], input[type='submit']"
      );
    }

    function handlePointerOver(event) {
      const target = isInteractive(event.target);
      if (!target) return;

      // Evita repetir o som ao passar por elementos dentro do botão.
      if (
        event.relatedTarget &&
        target.contains(event.relatedTarget)
      ) {
        return;
      }

      hoverAudio.currentTime = 0;
      hoverAudio.play().catch(() => {});
    }

    function handleClick(event) {
      if (!isInteractive(event.target)) return;

      clickAudio.currentTime = 0;
      clickAudio.play().catch(() => {});
    }

    document.addEventListener("pointerover", handlePointerOver);
    document.addEventListener("click", handleClick);

    return () => {
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("click", handleClick);

      hoverAudio.pause();
      clickAudio.pause();
    };
  }, [soundEnabled]);

  return null;
}
