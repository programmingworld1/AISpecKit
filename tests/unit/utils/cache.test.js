import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { WeatherCache } from '../../../src/utils/cache.js';

const CITY_ID = '41.01,28.96';
const MOCK_DATA = {
  current: { temperatureCelsius: 18, conditionCode: 0 },
  forecast: [],
  fetchedAt: new Date().toISOString(),
};

describe('WeatherCache', () => {
  let cache;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-02T12:00:00Z'));
    // Clear localStorage before each test
    localStorage.clear();
    cache = new WeatherCache();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  describe('set and get', () => {
    it('returns stored data immediately after set', () => {
      cache.set(CITY_ID, MOCK_DATA);
      expect(cache.get(CITY_ID)).toEqual(MOCK_DATA);
    });

    it('returns null for unknown cityId', () => {
      expect(cache.get('unknown')).toBeNull();
    });
  });

  describe('freshness states', () => {
    it('isFresh returns true within 30 minutes', () => {
      cache.set(CITY_ID, MOCK_DATA);
      vi.setSystemTime(new Date('2026-04-02T12:29:00Z'));
      expect(cache.isFresh(CITY_ID)).toBe(true);
    });

    it('isFresh returns false after 30 minutes', () => {
      cache.set(CITY_ID, MOCK_DATA);
      vi.setSystemTime(new Date('2026-04-02T12:31:00Z'));
      expect(cache.isFresh(CITY_ID)).toBe(false);
    });

    it('isStale returns true between 30 and 60 minutes', () => {
      cache.set(CITY_ID, MOCK_DATA);
      vi.setSystemTime(new Date('2026-04-02T12:45:00Z'));
      expect(cache.isStale(CITY_ID)).toBe(true);
    });

    it('isExpired returns true after 60 minutes', () => {
      cache.set(CITY_ID, MOCK_DATA);
      vi.setSystemTime(new Date('2026-04-02T13:01:00Z'));
      expect(cache.isExpired(CITY_ID)).toBe(true);
    });

    it('isExpired returns false within 60 minutes', () => {
      cache.set(CITY_ID, MOCK_DATA);
      vi.setSystemTime(new Date('2026-04-02T12:59:00Z'));
      expect(cache.isExpired(CITY_ID)).toBe(false);
    });
  });

  describe('isFresh/isStale/isExpired for unknown cityId', () => {
    it('isFresh returns false for unknown cityId', () => {
      expect(cache.isFresh('unknown')).toBe(false);
    });

    it('isStale returns false for unknown cityId', () => {
      expect(cache.isStale('unknown')).toBe(false);
    });

    it('isExpired returns true for unknown cityId', () => {
      expect(cache.isExpired('unknown')).toBe(true);
    });
  });

  describe('localStorage snapshot', () => {
    it('restores data from localStorage', () => {
      cache.set(CITY_ID, MOCK_DATA);
      cache.snapshotToStorage();

      const cache2 = new WeatherCache();
      cache2.restoreFromStorage();
      expect(cache2.get(CITY_ID)).toEqual(MOCK_DATA);
    });

    it('handles corrupted localStorage gracefully', () => {
      localStorage.setItem('weather_dashboard_cache', 'not-json');
      const cache2 = new WeatherCache();
      expect(() => cache2.restoreFromStorage()).not.toThrow();
    });
  });
});
