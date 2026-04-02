import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  fetchWeather,
  WeatherFetchError,
  WeatherParseError,
} from '../../../src/services/weatherService.js';

const CITY = {
  id: '41.01,28.96',
  name: 'Istanbul',
  region: 'Istanbul Province',
  country: 'Turkey',
  countryCode: 'TR',
  latitude: 41.01384,
  longitude: 28.94966,
};

const VALID_RESPONSE = {
  current: {
    temperature_2m: 18.4,
    relative_humidity_2m: 62,
    wind_speed_10m: 14.2,
    wind_direction_10m: 270,
    weather_code: 3,
  },
  daily: {
    time: ['2026-04-02', '2026-04-03', '2026-04-04', '2026-04-05', '2026-04-06'],
    temperature_2m_max: [20.1, 22.3, 19.8, 17.5, 16.2],
    temperature_2m_min: [12.3, 14.1, 11.9, 10.2, 9.8],
    weather_code: [3, 61, 80, 3, 1],
  },
};

describe('fetchWeather', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('successful response', () => {
    beforeEach(() => {
      fetch.mockResolvedValue({
        ok: true,
        json: async () => VALID_RESPONSE,
      });
    });

    it('returns a current conditions object with mapped fields', async () => {
      const result = await fetchWeather(CITY);
      expect(result.current.temperatureCelsius).toBe(18.4);
      expect(result.current.humidityPercent).toBe(62);
      expect(result.current.windSpeedKmh).toBe(14.2);
      expect(result.current.windDirectionDeg).toBe(270);
      expect(result.current.conditionCode).toBe(3);
      expect(result.current.conditionLabel).toBeTruthy();
      expect(result.current.cityId).toBe(CITY.id);
    });

    it('returns a fetchedAt ISO timestamp', async () => {
      const result = await fetchWeather(CITY);
      expect(result.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('returns exactly 5 forecast entries', async () => {
      const result = await fetchWeather(CITY);
      expect(result.forecast).toHaveLength(5);
    });

    it('maps forecast entries with all required fields', async () => {
      const result = await fetchWeather(CITY);
      const day = result.forecast[0];
      expect(day.date).toBe('2026-04-02');
      expect(day.highTempCelsius).toBe(20.1);
      expect(day.lowTempCelsius).toBe(12.3);
      expect(day.conditionCode).toBe(3);
      expect(day.conditionLabel).toBeTruthy();
      expect(day.cityId).toBe(CITY.id);
    });
  });

  describe('error handling', () => {
    it('throws WeatherFetchError on HTTP 404', async () => {
      fetch.mockResolvedValue({ ok: false, status: 404 });
      await expect(fetchWeather(CITY)).rejects.toThrow(WeatherFetchError);
    });

    it('throws WeatherFetchError on HTTP 500', async () => {
      fetch.mockResolvedValue({ ok: false, status: 500 });
      await expect(fetchWeather(CITY)).rejects.toThrow(WeatherFetchError);
    });

    it('throws WeatherFetchError on network failure', async () => {
      fetch.mockRejectedValue(new TypeError('Failed to fetch'));
      await expect(fetchWeather(CITY)).rejects.toThrow(WeatherFetchError);
    });

    it('throws WeatherParseError on malformed response', async () => {
      fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ unexpected: true }),
      });
      await expect(fetchWeather(CITY)).rejects.toThrow(WeatherParseError);
    });

    it('WeatherFetchError includes cityId', async () => {
      fetch.mockResolvedValue({ ok: false, status: 500 });
      try {
        await fetchWeather(CITY);
      } catch (err) {
        expect(err.cityId).toBe(CITY.id);
      }
    });
  });
});
