import { useEffect, useRef } from "react";

const MUSIC_FILES = {
  sensível: "/audio/mus-sensitive.wav",
  romântica: "/audio/mus-romantic.wav",
  confiante: "/audio/mus-confident.wav",
  contemplativa: "/audio/mus-contemplative.wav",
};

export function useGameMusic(mood, soundEnabled) {
  const audioRef = useRef(null);

  useEffect(() => {
    if (!soundEnabled || !mood) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
      return;
    }

    const musicPath = MUSIC_FILES[mood];

    if (!musicPath) return;

    const audio = new Audio(musicPath);
    audio.loop = true;
    audio.volume = 0.35;
    audioRef.current = audio;

    let started = false;

    const startMusic = () => {
      if (started) return;

      audio
        .play()
        .then(() => {
          started = true;
          document.removeEventListener("pointerdown", startMusic);
          document.removeEventListener("keydown", startMusic);
        })
        .catch((error) => {
          console.warn("Não foi possível iniciar a música:", error);
        });
    };

    // Tenta iniciar. Se o navegador bloquear o autoplay,
    // aguarda a primeira interação do jogador.
    startMusic();

    document.addEventListener("pointerdown", startMusic);
    document.addEventListener("keydown", startMusic);

    return () => {
      document.removeEventListener("pointerdown", startMusic);
      document.removeEventListener("keydown", startMusic);

      audio.pause();
      audio.currentTime = 0;

      if (audioRef.current === audio) {
        audioRef.current = null;
      }
    };
  }, [mood, soundEnabled]);
}
