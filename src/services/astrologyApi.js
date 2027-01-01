const API_URL = "https://freehoroscopeapi.com/api/v1/planetary-positions";

// Dados locais utilizados caso a API não esteja disponível.
function getFallbackData() {
  const bodies = {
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
  };

  return {
    datetime: new Date().toISOString(),
    zodiac: "tropical",
    bodies,
    ...determineMood(bodies),
    source: "fallback",
  };
}

// Interpretar as posições astrológicas como estados emocionais.
function determineMood(bodies) {
  const moonSign =
    typeof bodies?.moon?.sign === "string"
      ? bodies.moon.sign.toLowerCase()
      : "";

  const venusSign =
    typeof bodies?.venus?.sign === "string"
      ? bodies.venus.sign.toLowerCase()
      : "";

  const marsSign =
    typeof bodies?.mars?.sign === "string"
      ? bodies.mars.sign.toLowerCase()
      : "";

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

// Obter dados astrológicos da API externa.
export async function getAstrologyData() {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 10000);

  try {
    const response = await fetch(`${API_URL}?zodiac=tropical`, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Erro na API: ${response.status}`);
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
    if (error.name === "AbortError") {
      console.warn(
        "O pedido astrológico excedeu o limite de 10 segundos. A utilizar dados locais.",
      );
    } else {
      console.warn(
        "Não foi possível obter dados da API astrológica. A utilizar dados locais:",
        error,
      );
    }

    return getFallbackData();
  } finally {
    clearTimeout(timeout);
  }
}
