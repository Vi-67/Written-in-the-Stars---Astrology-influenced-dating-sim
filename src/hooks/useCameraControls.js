import { useEffect, useRef, useState } from "react";

export function useCameraControls({
  controlMode,
  setControlMode,
  choices,
  finished,
  onChoose,
  sceneId,
}) {
  // Estados visuais dos controlos.
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState(-1);
  const [handPosition, setHandPosition] = useState(null);
  const [toggleButtonSelected, setToggleButtonSelected] = useState(false);

  // Referências dos elementos e da deteção.
  const choiceRefs = useRef([]);
  const toggleButtonRef = useRef(null);

  const selectedIndexRef = useRef(-1);
  const smoothedHandRef = useRef(null);
  const lastHandSeenRef = useRef(0);
  const toggleButtonHoveredRef = useRef(false);

  // Limpar a seleção e a posição da mão.
  function resetHandSelection() {
    smoothedHandRef.current = null;
    lastHandSeenRef.current = 0;

    selectedIndexRef.current = -1;
    toggleButtonHoveredRef.current = false;

    setHandPosition(null);
    setSelectedChoiceIndex(-1);
    setToggleButtonSelected(false);
  }

  // Reiniciar a seleção quando muda a cena.
  useEffect(() => {
    resetHandSelection();
    choiceRefs.current = [];
  }, [sceneId]);

  // Processar o movimento da mão.
  function handleHandMove(position) {
    if (!position) {
      const timeSinceLastDetection =
        Date.now() - lastHandSeenRef.current;

      if (timeSinceLastDetection > 350) {
        resetHandSelection();
      }

      return;
    }

    // Suavizar o movimento.
    const previous = smoothedHandRef.current;

    const timeSinceLastDetection =
      Date.now() - lastHandSeenRef.current;

    const handJustReturned =
      !previous || timeSinceLastDetection > 350;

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

    // Zona central da câmara usada para controlar o jogo.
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

    setHandPosition({ x: controlX, y: controlY });

    const cursorX = controlX * window.innerWidth;
    const cursorY = controlY * window.innerHeight;

    const tolerance = 18;

    // Verificar primeiro o botão de alternância.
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
        setToggleButtonSelected(true);

        selectedIndexRef.current = -1;
        setSelectedChoiceIndex(-1);

        return;
      }
    }

    // A mão deixou de estar sobre o botão.
    toggleButtonHoveredRef.current = false;
    setToggleButtonSelected(false);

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
    setSelectedChoiceIndex(foundIndex);
  }

  // Alternar entre câmara e rato/teclado.
  function toggleControlMode() {
    resetHandSelection();

    setControlMode((currentMode) =>
      currentMode === "camera" ? "mouse" : "camera",
    );
  }

  // Confirmar a opção selecionada.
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
    handPosition,
    toggleButtonSelected,
    choiceRefs,
    toggleButtonRef,
    handleHandMove,
    handleConfirm,
    toggleControlMode,
    resetHandSelection,
  };
}