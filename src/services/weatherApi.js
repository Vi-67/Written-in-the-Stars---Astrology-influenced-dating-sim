// Exemplo com Open-Meteo (não exige chave).
// Altera estas coordenadas para a localização que fizer sentido para a tua história.
const LATITUDE = 38.65;
const LONGITUDE = -27.22;

export async function getWeather() {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}&current=temperature_2m,precipitation,weather_code`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('A API não respondeu');
    const data = await response.json();
    return { ...data.current, source: 'api' };
  } catch (error) {
    // Reserva local: o jogo continua se a API estiver indisponível.
    return { temperature_2m: 18, precipitation: 0, weather_code: 3, source: 'fallback' };
  }
}
