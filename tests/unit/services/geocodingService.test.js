import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { searchCities, GeocodingFetchError } from '../../../src/services/geocodingService.js';

const VALID_RESPONSE = {
  results: [
    {
      id: 745044,
      name: 'Istanbul',
      latitude: 41.01384,
      longitude: 28.94966,
      country_code: 'TR',
      country: 'Turkey',
      admin1: 'Istanbul Province',
    },
  ],
};

describe('searchCities', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('valid query', () => {
    it('returns mapped CitySearchResult array', async () => {
      fetch.mockResolvedValue({ ok: true, json: async () => VALID_RESPONSE });
      const results = await searchCities('Istanbul');
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Istanbul');
      expect(results[0].country).toBe('Turkey');
      expect(results[0].countryCode).toBe('TR');
      expect(results[0].region).toBe('Istanbul Province');
      expect(typeof results[0].latitude).toBe('number');
      expect(typeof results[0].longitude).toBe('number');
      expect(results[0].id).toBe(`${41.01384},${28.94966}`);
    });
  });

  describe('empty results', () => {
    it('returns empty array when API returns no results key', async () => {
      fetch.mockResolvedValue({ ok: true, json: async () => ({ generationtime_ms: 0.1 }) });
      const results = await searchCities('xyznonexistent');
      expect(results).toEqual([]);
    });

    it('returns empty array when results array is empty', async () => {
      fetch.mockResolvedValue({ ok: true, json: async () => ({ results: [] }) });
      const results = await searchCities('abc');
      expect(results).toEqual([]);
    });
  });

  describe('short query guard', () => {
    it('returns empty array without calling fetch for 1-character query', async () => {
      const results = await searchCities('a');
      expect(results).toEqual([]);
      expect(fetch).not.toHaveBeenCalled();
    });

    it('returns empty array without calling fetch for empty string', async () => {
      const results = await searchCities('');
      expect(results).toEqual([]);
      expect(fetch).not.toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('throws GeocodingFetchError on HTTP 500', async () => {
      fetch.mockResolvedValue({ ok: false, status: 500 });
      await expect(searchCities('Istanbul')).rejects.toThrow(GeocodingFetchError);
    });

    it('throws GeocodingFetchError on network failure', async () => {
      fetch.mockRejectedValue(new TypeError('Failed to fetch'));
      await expect(searchCities('Istanbul')).rejects.toThrow(GeocodingFetchError);
    });
  });
});
