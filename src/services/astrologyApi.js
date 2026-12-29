const API_URL = "https://freehoroscopeapi.com/api/v1/planetary-positions";

const FALLBACK_DATA = {
  datetime: new Date().toISOString(),
  zodiac: "tropical",
  bodies: {
    moon: {
      sign: "Cancer",
      degrees_in_sign: 12,
      retrograde: false,
    },
    venus: {
      sign: "Pisces",
      degrees_in_sign: 8,
      retrograde: false,
    },
    mars: {
      sign: "Leo",
      degrees_in_sign: 20,
      retrograde: false,
    },
  },
};

// Interpreta as posições astrológicas como estados emocionais
// para utilização narrativa no jogo.
function determineMood(bodies) {
  const moonSign = bodies?.moon?.sign?.toLowerCase();
  const venusSign = bodies?.venus?.sign?.toLowerCase();
  const marsSign = bodies?.mars?.sign?.toLowerCase();

  if (["cancer", "pisces", "scorpio"].includes(moonSign)) {
    return {
      mood: "sensível",
      description: "A personagem está mais emotiva e vulnerável.",
      intensity: "high",
    };
  }

  if (["libra", "taurus", "pisces"].includes(venusSign)) {
    return {
      mood: "romântica",
      description: "A personagem está mais aberta ao afeto e à proximidade.",
      intensity: "medium",
    };
  }

  if (["aries", "leo", "sagittarius"].includes(marsSign)) {
    return {
      mood: "confiante",
      description: "A personagem sente-se determinada e cheia de energia.",
      intensity: "high",
    };
  }

  return {
    mood: "contemplativa",
    description: "A personagem encontra-se num estado calmo e introspectivo.",
    intensity: "low",
  };
}

export async function getAstrologyData() {
  try {
    const response = await fetch(`${API_URL}?zodiac=tropical`);

    if (!response.ok) {
      throw new Error("A API de astrologia não respondeu.");
    }

    const data = await response.json();

    if (!data.bodies?.moon || !data.bodies?.venus || !data.bodies?.mars) {
      throw new Error("A resposta da API não contém os dados necessários.");
    }

    return {
      ...data,
      ...determineMood(data.bodies),
      source: "api",
    };
  } catch (error) {
    console.warn("A utilizar dados astrológicos locais:", error);

    return {
      ...FALLBACK_DATA,
      ...determineMood(FALLBACK_DATA.bodies),
      source: "fallback",
    };
  }
}
