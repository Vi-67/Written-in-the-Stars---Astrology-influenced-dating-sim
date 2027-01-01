import { useEffect, useRef } from "react";

const MUSIC_FILES = {
  sensível: "/audio/mus-sensitive.wav",
  romântica: "/audio/mus-romantic.wav",
  confiante: "/audio/mus-confident.wav",
  contemplativa: "/audio/mus-contemplative.wav",
};

const PAUSE_MUSIC = "/audio/mus-pause.wav";

export function useGameMusic(
  mood,
  soundEnabled,
  paused = false,
  sceneMusic = "mood",
) {
  const gameAudioRef = useRef(null);
  const pauseAudioRef = useRef(null);

  // Uma cena pode usar uma faixa fixa ou a faixa correspondente ao mood.
  const musicPath =
    sceneMusic === "mood" ? MUSIC_FILES[mood] : `/audio/${sceneMusic}.wav`;

  useEffect(() => {
    if (!soundEnabled || !musicPath) {
      gameAudioRef.current = null;
      pauseAudioRef.current = null;
      return;
    }

    const gameAudio = new Audio(musicPath);
    gameAudio.loop = true;
    gameAudio.volume = 0.35;

    const pauseAudio = new Audio(PAUSE_MUSIC);
    pauseAudio.loop = true;
    pauseAudio.volume = 0.35;

    gameAudioRef.current = gameAudio;
    pauseAudioRef.current = pauseAudio;

    return () => {
      gameAudio.pause();
      gameAudio.currentTime = 0;

      pauseAudio.pause();
      pauseAudio.currentTime = 0;

      if (gameAudioRef.current === gameAudio) {
        gameAudioRef.current = null;
      }

      if (pauseAudioRef.current === pauseAudio) {
        pauseAudioRef.current = null;
      }
    };
  }, [musicPath, soundEnabled]);

  useEffect(() => {
    const gameAudio = gameAudioRef.current;
    const pauseAudio = pauseAudioRef.current;

    if (!soundEnabled || !gameAudio || !pauseAudio) return;

    const activeAudio = paused ? pauseAudio : gameAudio;

    if (paused) {
      gameAudio.pause();
      pauseAudio.currentTime = 0;
    } else {
      pauseAudio.pause();
      pauseAudio.currentTime = 0;
    }

    let started = false;

    function startMusic() {
      if (started) return;

      activeAudio
        .play()
        .then(() => {
          started = true;
          document.removeEventListener("pointerdown", startMusic);
          document.removeEventListener("keydown", startMusic);
        })
        .catch(() => {});
    }

    startMusic();

    document.addEventListener("pointerdown", startMusic);
    document.addEventListener("keydown", startMusic);

    return () => {
      document.removeEventListener("pointerdown", startMusic);
      document.removeEventListener("keydown", startMusic);
    };
  }, [paused, soundEnabled, musicPath]);
}
