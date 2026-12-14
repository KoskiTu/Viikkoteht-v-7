import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  calculateOutDoorScore,
  fetchWeatherData,
  searchLocation,
} from './src/services/weatherServices';
import { GeoLocation, OutDoorScore, WeatherData } from './src/types/weather';

export default function App() {
  const [city, setCity] = useState('Oulu');
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [scoreData, setScoreData] = useState<OutDoorScore | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSearch = async () => {
    setLoading(true);
    setError(null);

    try {
      const loc = await searchLocation(city);
      const currentWeather = await fetchWeatherData(loc.latitude, loc.longitude);
      const score = await calculateOutDoorScore(
        loc.latitude,
        loc.longitude,
        currentWeather
      );

      setLocation(loc);
      setWeather(currentWeather);
      setScoreData(score);
    } catch (err) {
      setLocation(null);
      setWeather(null);
      setScoreData(null);
      setError(err instanceof Error ? err.message : 'Jokin meni pieleen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.box}>
        <Text style={styles.heading}>Sijaintisää</Text>

        <View style={styles.row}>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="Syötä paikkakunta"
            onSubmitEditing={onSearch}
          />
          <Pressable style={styles.btn} onPress={onSearch} disabled={loading}>
            <Text style={styles.btnText}>Hae</Text>
          </Pressable>
        </View>

        {loading && (
          <View style={styles.row}>
            <ActivityIndicator />
            <Text style={styles.text}>Haetaan tietoja...</Text>
          </View>
        )}

        {error && <Text style={styles.error}>{error}</Text>}

        {!loading && !error && location && weather && scoreData && (
          <View style={styles.card}>
            <Text style={styles.city}>
              {location.name} {location.country ? `(${location.country})` : ''}
            </Text>
            <Text style={styles.text}>Keli: {weather.description}</Text>
            <Text style={styles.text}>Lämpötila: {weather.temperature} °C</Text>
            <Text style={styles.text}>Kosteus: {weather.humidity} %</Text>
            <Text style={styles.text}>Tuuli: {weather.windSpeed} m/s</Text>

            <View style={styles.divider} />

            <Text style={styles.text}>Ilmanlaatu (AQI): {scoreData.airQuality}</Text>
            <Text style={styles.text}>UV-indeksi: {scoreData.uvIndex}</Text>
            <Text style={styles.text}>Siitepölyarvio: {scoreData.pollenCount} / 10</Text>
            <Text style={styles.reason}>{scoreData.reason}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#111827',
  },
  box: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#1F2937',
    color: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#374151',
  },
  btn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 8,
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  error: {
    color: '#F87171',
    fontSize: 14,
  },
  card: {
    backgroundColor: '#1F2937',
    borderRadius: 10,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#374151',
  },
  city: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  text: {
    color: '#E5E7EB',
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: '#374151',
    marginVertical: 6,
  },
  reason: {
    color: '#93C5FD',
    fontSize: 14,
    marginTop: 4,
  },
});