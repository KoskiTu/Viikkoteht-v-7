type GeoLocation = {
  name: string,
  country?: string,
  latitude: number,
  longitude: number
}

type WeatherData = {
  temperature: number,
  humidity: number,
  windSpeed: number,
  description: string
}

type OutDoorScore = {
  airQuality: number,
  uvIndex: number,
  pollenCount: number,
  reason: string
}

export type { GeoLocation, WeatherData, OutDoorScore }