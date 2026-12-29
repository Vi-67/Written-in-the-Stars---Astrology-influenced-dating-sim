// Substitui estes exemplos pela tua história.
// Cada cena tem um id, personagem, texto e opções que levam a outra cena.
export const story = {
  start: {
    character: 'Narrador',
    text: 'A tua história começa aqui. Substitui este texto pelo primeiro momento da tua Visual Novel.',
    choices: [
      { label: 'Continuar', next: 'scene2', points: 10 },
      { label: 'Investigar o cenário', next: 'scene2', points: 5 }
    ]
  },
  scene2: {
    character: 'Personagem',
    text: 'Esta é uma segunda cena de exemplo. Podes criar quantas cenas quiseres.',
    choices: [
      { label: 'Avançar', next: 'ending', points: 10 }
    ]
  },
  ending: {
    character: 'Narrador',
    text: 'Fim deste pequeno exemplo. Acrescenta mais cenas e finais.',
    choices: []
  }
};
