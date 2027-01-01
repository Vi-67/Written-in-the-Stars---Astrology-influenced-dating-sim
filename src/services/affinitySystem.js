export const AFFINITY_MIN = 0;
export const AFFINITY_MAX = 50;
export const INITIAL_AFFINITY = 25;

// Intervalos permitidos para cada tipo de escolha.
export const CHOICE_TYPES = {
  POSITIVE: "positive",
  NEUTRAL: "neutral",
  NEGATIVE: "negative",
};

// Estados emocionais da Love Interest.
export const EMOTIONS = {
  ROMANTIC: "romantica",
  CONFIDENT: "confiante",
  CONTEMPLATIVE: "contemplative",
  SENSITIVE: "sensivel",
};

// Gera um valor inteiro dentro de um intervalo.
function randomPoints(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Determina o valor base de uma escolha.
export function getChoicePoints(type, specifiedPoints) {
  const ranges = {
    positive: [5, 10],
    neutral: [0, 5],
    negative: [5, 10],
  };

  const range = ranges[type];

  if (!range) {
    throw new Error(`Tipo de escolha inválido: ${type}`);
  }

  const [min, max] = range;

  if (specifiedPoints !== undefined) {
    if (
      !Number.isInteger(specifiedPoints) ||
      specifiedPoints < min ||
      specifiedPoints > max
    ) {
      throw new Error(
        `A pontuação de uma escolha ${type} deve estar entre ${min} e ${max}.`,
      );
    }

    return specifiedPoints;
  }

  return randomPoints(min, max);
}

// Calcula a alteração de afinidade considerando o estado emocional.
export function calculateAffinityChange(type, emotion, specifiedPoints) {
  const points = getChoicePoints(type, specifiedPoints);

  let change = points;

  if (type === CHOICE_TYPES.NEGATIVE) {
    change = -points;

    switch (emotion) {
      case EMOTIONS.ROMANTIC:
        // Reduz a penalização em 1/3.
        change = Math.round(change * (2 / 3));
        break;

      case EMOTIONS.CONFIDENT:
        // Retira 5 pontos à penalização.
        change = Math.min(0, change + 5);
        break;

      case EMOTIONS.SENSITIVE:
        // Aumenta a penalização em 5 pontos.
        change -= 5;
        break;

      default:
        break;
    }
  }

  if (emotion === EMOTIONS.CONTEMPLATIVE) {
    change = Math.round(change * (4 / 3));
  }

  return change;
}

// Atualiza a afinidade sem ultrapassar os limites.
export function updateAffinity(
  currentAffinity,
  type,
  emotion,
  specifiedPoints,
) {
  const change = calculateAffinityChange(type, emotion, specifiedPoints);

  const newAffinity = Math.max(
    AFFINITY_MIN,
    Math.min(AFFINITY_MAX, currentAffinity + change),
  );

  return {
    previousAffinity: currentAffinity,
    change: newAffinity - currentAffinity,
    affinity: newAffinity,
    relationship: getAffinityLevel(newAffinity),
  };
}

// Interpreta o nível de afinidade.
export function getAffinityLevel(affinity) {
  if (affinity < 15) {
    return "negative";
  }

  if (affinity < 35) {
    return "neutral";
  }

  return "positive";
}
