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

    function playHover() {
      hoverAudio.currentTime = 0;
      hoverAudio.play().catch(() => {});
    }

    function isInteractive(element) {
      return element?.closest(
        "button, a, [role='button'], input[type='button'], input[type='submit']",
      );
    }

    function handlePointerOver(event) {
      const target = isInteractive(event.target);
      if (!target) return;

      if (event.relatedTarget && target.contains(event.relatedTarget)) {
        return;
      }

      playHover();
    }

    function handlePointerOut(event) {
      const target = isInteractive(event.target);
      if (!target) return;

      if (event.relatedTarget && target.contains(event.relatedTarget)) {
        return;
      }

      playHover();
    }

    function handleClick(event) {
      if (!isInteractive(event.target)) return;

      clickAudio.currentTime = 0;
      clickAudio.play().catch(() => {});
    }

    // Som de seleção e desseleção através da câmara.
    function handleCameraSelection() {
      playHover();
    }

    document.addEventListener("pointerover", handlePointerOver);
    document.addEventListener("pointerout", handlePointerOut);
    document.addEventListener("click", handleClick);
    document.addEventListener("camera-selection-change", handleCameraSelection);

    return () => {
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      document.removeEventListener("click", handleClick);
      document.removeEventListener("camera-selection-change",handleCameraSelection,
      );

      hoverAudio.pause();
      clickAudio.pause();
    };
  }, [soundEnabled]);

  return null;
}
