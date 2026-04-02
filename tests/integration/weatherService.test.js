/**
 * Integration tests — hits the real Open-Meteo API.
 * Requires internet access. Tagged @integration.
 * Run with: npm run test:integration
 */
import { describe, it, expect } from 'vitest';
import { fetchWeather } from '../../src/services/weatherService.js';

const ISTANBUL = {
  id: '41.01,28.96',
  name: 'Istanbul',
  region: 'Istanbul Province',
  country: 'Turkey',
  countryCode: 'TR',
  latitude: 41.01384,
  longitude: 28.94966,
};

describe('@integration fetchWeather — real Open-Meteo API', () => {
  it('returns current conditions with required numeric fields', async () => {
    const result = await fetchWeather(ISTANBUL);

    expect(typeof result.current.temperatureCelsius).toBe('number');
    expect(result.current.humidityPercent).toBeGreaterThanOrEqual(0);
    expect(result.current.humidityPercent).toBeLessThanOrEqual(100);
    expect(typeof result.current.windSpeedKmh).toBe('number');
    expect(typeof result.current.conditionCode).toBe('number');
    expect(result.current.conditionLabel).toBeTruthy();
    expect(result.current.cityId).toBe(ISTANBUL.id);
  });

  it('returns exactly 5 forecast entries', async () => {
    const result = await fetchWeather(ISTANBUL);
    expect(result.forecast).toHaveLength(5);
  });

  it('each forecast entry has date, high, low, condition', async () => {
    const result = await fetchWeather(ISTANBUL);
    for (const day of result.forecast) {
      expect(day.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(typeof day.highTempCelsius).toBe('number');
      expect(typeof day.lowTempCelsius).toBe('number');
      expect(typeof day.conditionCode).toBe('number');
      expect(day.conditionLabel).toBeTruthy();
    }
  });

  it('returns a valid fetchedAt ISO timestamp', async () => {
    const result = await fetchWeather(ISTANBUL);
    expect(result.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });
}, 15000);
