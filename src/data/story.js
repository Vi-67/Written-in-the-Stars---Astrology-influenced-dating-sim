const PLACEHOLDER_TEXT =
  "isto é um dialogo placeholder! vou colocar aqui o meu dialogo";


const sceneDefinitions = [
  { id: 1, background: "bg-room.png", music: "mus-alonetime-main", time: "08:48" },
  { id: 2, background: "bg-classroom.png", music: "mus-alonetime-loop", time: "09:15" },
  { id: 3, background: "bg-outside.png", music: "mood", time: "10:30" },
  { id: 4, background: "bg-classroom.png", music: "mood", time: "10:45" },
  { id: 5, background: "bg-outside.png", music: "mus-alonetime-loop", time: "12:15" },
  { id: 6, background: "bg-cafe.png", music: "mood", time: "12:30" },
  { id: 7, background: "bg-classroom.png", music: "mus-alonetime-loop", time: "13:45" },
  { id: 8, background: "bg-classroom.png", music: "mood", time: "16:45" },
  { id: 9, background: "bg-finale.png", music: "mus-contemplative", time: "17:00" },
];


function createSceneEntries() {
  const entries = {};

  sceneDefinitions.forEach((scene) => {
    for (let dialogueNumber = 1; dialogueNumber <= 3; dialogueNumber += 1) {
      const currentId = `scene${scene.id}_dialogue${dialogueNumber}`;

      const nextId =
        dialogueNumber === 3
          ? scene.id === 9
            ? "ending"
            : `scene${scene.id + 1}_dialogue1`
          : `scene${scene.id}_dialogue${dialogueNumber + 1}`;

      entries[currentId] = {
        id: currentId,
        sceneNumber: scene.id,
        dialogueNumber,
        time: scene.time,
        speaker: "Narrador",
        text: PLACEHOLDER_TEXT,
        background: scene.background,
        music: scene.music,
        choices: [1, 2, 3].map((choiceNumber) => ({
          label: `escolha ${choiceNumber}`,
          next: nextId,
          points: 0,
        })),
      };
    }
  });

  return entries;
}

export const story = createSceneEntries();
export const initialSceneId = "scene1_dialogue1";
