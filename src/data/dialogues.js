
const PLACEHOLDER_TEXT =
  "Isto é um diálogo placeholder! Vou colocar aqui o meu diálogo.";

export const dialogues = {
  // CENA 1

  scene1_dialogue1: {
    scene: 1,
    speaker: "Narrador",
    text: PLACEHOLDER_TEXT,
    next: "scene1_dialogue2",
  },

  scene1_dialogue2: {
    scene: 1,
    speaker: "Love Interest",
    text: PLACEHOLDER_TEXT,

    choices: [
      {
        label: "Resposta positiva",
        type: "positive",
        next: "scene1_dialogue3",
      },
      {
        label: "Resposta neutra",
        type: "neutral",
        next: "scene1_dialogue3",
      },
      {
        label: "Resposta negativa",
        type: "negative",
        next: "scene1_dialogue3",
      },
    ],
  },

  scene1_dialogue3: {
    scene: 1,
    speaker: "Narrador",
    text: PLACEHOLDER_TEXT,
    next: "scene2_dialogue1",
  },

  // CENA 2

  scene2_dialogue1: {
    scene: 2,
    speaker: "Narrador",
    text: PLACEHOLDER_TEXT,
    next: "scene2_dialogue2",
  },

  scene2_dialogue2: {
    scene: 2,
    speaker: "Love Interest",
    text: PLACEHOLDER_TEXT,
    next: "scene2_dialogue3",
  },

  
  scene2_dialogue3: {
    scene: 2,
    speaker: "Narrador",
    text: PLACEHOLDER_TEXT,
    next: "scene3_dialogue1",
  },
};
