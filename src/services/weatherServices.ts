import { GeoLocation, OutDoorScore, WeatherData } from '../types/weather';

function mapWeatherCodeToDescription(code: number): string {
  if (code === 0) return 'Selkeää';
  if (code >= 1 && code <= 3) return 'Puolipilvistä tai pilvistä';
  if (code === 45 || code === 48) return 'Sumua';
  if (code >= 51 && code <= 67) return 'Sadetta tai tihkua';
  if (code >= 71 && code <= 77) return 'Lumisadetta';
  if (code >= 80 && code <= 82) return 'Sadekuuroja';
  if (code >= 95) return 'Ukkosta';
  return 'Vaihteleva keli';
}

export async function searchLocation(city: string): Promise<GeoLocation> {
  const query = city.trim();
  if (!query) {
    throw new Error('Kirjoita ensin paikkakunnan nimi.');
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query
  )}&count=1&language=fi`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Paikkakunnan haku epäonnistui.');
  }

  const data = await res.json();
  const item = data?.results?.[0];

  if (!item) {
    throw new Error(`Paikkakuntaa "${query}" ei löytynyt.`);
  }

  return {
    name: item.name,
    country: item.country ?? '',
    latitude: item.latitude,
    longitude: item.longitude,
  };
}

export async function fetchWeatherData(
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Säätietojen haku epäonnistui.');
  }

  const data = await res.json();
  const current = data?.current;

  if (!current) {
    throw new Error('Säädataa ei saatu.');
  }

  return {
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    windSpeed: Number((current.wind_speed_10m / 3.6).toFixed(1)),
    description: mapWeatherCodeToDescription(current.weather_code),
  };
}

export async function calculateOutDoorScore(
  latitude: number,
  longitude: number,
  weather: WeatherData
): Promise<OutDoorScore> {
  let airQuality = 25;
  let uvIndex = 1;

  try {
    const airUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}` +
      `&current=european_aqi,uv_index`;

    const airRes = await fetch(airUrl);
    if (airRes.ok) {
      const airData = await airRes.json();
      if (typeof airData?.current?.european_aqi === 'number') {
        airQuality = Math.round(airData.current.european_aqi);
      }
      if (typeof airData?.current?.uv_index === 'number') {
        uvIndex = Number(airData.current.uv_index.toFixed(1));
      }
    }
  } catch {
    // Jos ilmanlaatu-API ei vastaa, jatketaan oletusarvoilla
  }

  // Arvioitu siitepölyindeksi (0-10) lämpötilan ja kosteuden mukaan
  let pollenCount = 2;
  if (weather.temperature > 12 && weather.humidity < 75) {
    pollenCount = 6;
  } else if (weather.temperature > 5) {
    pollenCount = 3;
  } else {
    pollenCount = 0;
  }

  const notes: string[] = [];
  if (weather.windSpeed >= 10) {
    notes.push(`kova tuuli (${weather.windSpeed} m/s)`);
  }
  if (weather.temperature < -10) {
    notes.push(`pakkanen (${weather.temperature} °C)`);
  } else if (weather.temperature > 26) {
    notes.push(`lämmin (${weather.temperature} °C)`);
  }
  if (airQuality > 50) {
    notes.push(`heikompi ilmanlaatu (AQI ${airQuality})`);
  }
  if (uvIndex >= 4) {
    notes.push(`korkeampi UV (${uvIndex})`);
  }

  const reason =
    notes.length > 0
      ? `Huomioitavaa: ${notes.join(', ')}.`
      : `Keli on pääosin kohdallaan (${weather.description.toLowerCase()}, ${weather.temperature} °C).`;

  return {
    airQuality,
    uvIndex,
    pollenCount,
    reason,
  };
}