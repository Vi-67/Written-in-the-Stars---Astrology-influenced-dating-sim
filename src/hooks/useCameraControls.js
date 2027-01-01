import { useEffect, useRef, useState } from "react";

export function useCameraControls({
  setControlMode,
  choices,
  finished,
  onChoose,
  sceneId,
}) {
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState(-1);
  const [toggleButtonSelected, setToggleButtonSelected] = useState(false);

  const choiceRefs = useRef([]);
  const toggleButtonRef = useRef(null);
  const handCursorRef = useRef(null);

  const selectedIndexRef = useRef(-1);
  const smoothedHandRef = useRef(null);
  const lastHandSeenRef = useRef(0);
  const toggleButtonHoveredRef = useRef(false);

  function resetHandSelection() {
    smoothedHandRef.current = null;
    lastHandSeenRef.current = 0;

    selectedIndexRef.current = -1;
    toggleButtonHoveredRef.current = false;

    if (handCursorRef.current) {
      handCursorRef.current.style.display = "none";
    }

    setSelectedChoiceIndex((current) => (current === -1 ? current : -1));

    setToggleButtonSelected((current) => (current ? false : current));
  }

  useEffect(() => {
    resetHandSelection();
    choiceRefs.current = [];
  }, [sceneId]);

  function handleHandMove(position) {
    if (!position) {
      const timeSinceLastDetection = Date.now() - lastHandSeenRef.current;

      if (timeSinceLastDetection > 350) {
        resetHandSelection();
      }

      return;
    }

    const previous = smoothedHandRef.current;

    const timeSinceLastDetection = Date.now() - lastHandSeenRef.current;

    const handJustReturned = !previous || timeSinceLastDetection > 350;

    lastHandSeenRef.current = Date.now();

    let smoothing = 0.25;

    if (handJustReturned) {
      smoothing = 0.15;
    } else if (previous) {
      const dx = position.x - previous.x;
      const dy = position.y - previous.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > 0.12) {
        smoothing = 0.65;
      } else if (distance < 0.015) {
        smoothing = 0.12;
      }
    }

    const smoothPosition = previous
      ? {
          x: previous.x + (position.x - previous.x) * smoothing,
          y: previous.y + (position.y - previous.y) * smoothing,
        }
      : position;

    smoothedHandRef.current = smoothPosition;

    // Converter a posição da mão para a zona de controlo.
    const minX = 0.18;
    const maxX = 0.82;
    const minY = 0.15;
    const maxY = 0.85;

    const controlX = Math.max(
      0,
      Math.min(1, (smoothPosition.x - minX) / (maxX - minX)),
    );

    const controlY = Math.max(
      0,
      Math.min(1, (smoothPosition.y - minY) / (maxY - minY)),
    );

    // Atualizar o cursor diretamente, sem renderizar novamente o Game.
    const cursor = handCursorRef.current;

    if (cursor) {
      cursor.style.display = "block";
      cursor.style.left = `${controlX * 100}%`;
      cursor.style.top = `${controlY * 100}%`;
    }

    const cursorX = controlX * window.innerWidth;
    const cursorY = controlY * window.innerHeight;
    const tolerance = 18;

    // Verificar o botão de alternância.
    const toggleButton = toggleButtonRef.current;

    if (toggleButton) {
      const rect = toggleButton.getBoundingClientRect();

      const isOverToggle =
        cursorX >= rect.left - tolerance &&
        cursorX <= rect.right + tolerance &&
        cursorY >= rect.top - tolerance &&
        cursorY <= rect.bottom + tolerance;

      if (isOverToggle) {
        toggleButtonHoveredRef.current = true;

        setToggleButtonSelected((current) => (current ? current : true));

        selectedIndexRef.current = -1;

        setSelectedChoiceIndex((current) => (current === -1 ? current : -1));

        return;
      }
    }

    toggleButtonHoveredRef.current = false;

    setToggleButtonSelected((current) => (current ? false : current));

    // Verificar as opções narrativas.
    let foundIndex = -1;

    choiceRefs.current.forEach((button, index) => {
      if (!button) return;

      const rect = button.getBoundingClientRect();

      const isInside =
        cursorX >= rect.left - tolerance &&
        cursorX <= rect.right + tolerance &&
        cursorY >= rect.top - tolerance &&
        cursorY <= rect.bottom + tolerance;

      if (isInside) {
        foundIndex = index;
      }
    });

    selectedIndexRef.current = foundIndex;

    setSelectedChoiceIndex((current) =>
      current === foundIndex ? current : foundIndex,
    );
  }

  function toggleControlMode() {
    resetHandSelection();

    setControlMode((currentMode) =>
      currentMode === "camera" ? "mouse" : "camera",
    );
  }

  function handleConfirm() {
    if (toggleButtonHoveredRef.current) {
      toggleControlMode();
      return;
    }

    if (finished || choices.length === 0) return;

    const selectedChoice = choices[selectedIndexRef.current];

    if (selectedChoice) {
      onChoose(selectedChoice);
    }
  }

  return {
    selectedChoiceIndex,
    toggleButtonSelected,
    choiceRefs,
    toggleButtonRef,
    handCursorRef,
    handleHandMove,
    handleConfirm,
    toggleControlMode,
    resetHandSelection,
  };
}
