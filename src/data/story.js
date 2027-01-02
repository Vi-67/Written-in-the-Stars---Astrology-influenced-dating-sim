import { dialogues } from "./dialogues";

const sceneDefinitions = [
  {
    id: 1,
    background: "bg-room.png",
    music: "mus-alonetime-main",
    time: "08:48",
  },
  {
    id: 2,
    background: "bg-classroom.png",
    music: "mus-alonetime-loop",
    time: "09:15",
  },
  { id: 3, background: "bg-outside.png", music: "mood", time: "10:30" },
  { id: 4, background: "bg-classroom.png", music: "mood", time: "10:45" },
  {
    id: 5,
    background: "bg-outside.png",
    music: "mus-alonetime-loop",
    time: "12:15",
  },
  { id: 6, background: "bg-cafe.png", music: "mood", time: "12:30" },
  {
    id: 7,
    background: "bg-classroom.png",
    music: "mus-alonetime-loop",
    time: "13:45",
  },
  { id: 8, background: "bg-classroom.png", music: "mood", time: "16:45" },
  {
    id: 9,
    background: "bg-finale.png",
    music: "mus-contemplative",
    time: "17:00",
  },
];

// Associar cada diálogo aos dados da respetiva cena.
function createSceneEntries() {
  const entries = {};

  Object.entries(dialogues).forEach(([dialogueId, dialogue]) => {
    const sceneDefinition = sceneDefinitions.find(
      (scene) => scene.id === dialogue.scene,
    );

    if (!sceneDefinition) {
      console.error(`Cena não encontrada para o diálogo: ${dialogueId}`);
      return;
    }

    entries[dialogueId] = {
      id: dialogueId,
      ...sceneDefinition,
      ...dialogue,
    };
  });

  entries[dialogueId] = {
    ...sceneDefinition,
    ...dialogue,
    id: dialogueId,
    sceneNumber: sceneDefinition.id,
  };
  return entries;
}

export const story = createSceneEntries();
export const initialSceneId = "scene1_dialogue1";
