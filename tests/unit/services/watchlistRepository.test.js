import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  WatchlistRepository,
  DuplicateCityError,
  CityNotFoundError,
} from '../../../src/services/watchlistRepository.js';

const ISTANBUL = {
  id: '41.01,28.96',
  name: 'Istanbul',
  region: 'Istanbul Province',
  country: 'Turkey',
  countryCode: 'TR',
  latitude: 41.01,
  longitude: 28.96,
};

const LONDON = {
  id: '51.51,-0.13',
  name: 'London',
  region: 'England',
  country: 'United Kingdom',
  countryCode: 'GB',
  latitude: 51.51,
  longitude: -0.13,
};

describe('WatchlistRepository', () => {
  let repo;

  beforeEach(() => {
    localStorage.clear();
    repo = new WatchlistRepository();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('getAll', () => {
    it('returns empty array when storage is empty', () => {
      expect(repo.getAll()).toEqual([]);
    });

    it('returns saved cities after add', () => {
      repo.add(ISTANBUL);
      expect(repo.getAll()).toHaveLength(1);
      expect(repo.getAll()[0].name).toBe('Istanbul');
    });

    it('returns empty array when localStorage contains corrupted JSON', () => {
      localStorage.setItem('weather_dashboard_watchlist', 'invalid-json');
      const repo2 = new WatchlistRepository();
      expect(repo2.getAll()).toEqual([]);
    });

    it('returns empty array when schema version is unrecognised', () => {
      localStorage.setItem(
        'weather_dashboard_watchlist',
        JSON.stringify({ version: 99, cities: [ISTANBUL] })
      );
      const repo2 = new WatchlistRepository();
      expect(repo2.getAll()).toEqual([]);
    });
  });

  describe('add', () => {
    it('persists city and returns a SavedCity with addedAt and displayOrder', () => {
      const saved = repo.add(ISTANBUL);
      expect(saved.id).toBe(ISTANBUL.id);
      expect(saved.name).toBe('Istanbul');
      expect(saved.addedAt).toBeTruthy();
      expect(typeof saved.displayOrder).toBe('number');
    });

    it('assigns incrementing displayOrder', () => {
      const c1 = repo.add(ISTANBUL);
      const c2 = repo.add(LONDON);
      expect(c2.displayOrder).toBeGreaterThan(c1.displayOrder);
    });

    it('throws DuplicateCityError when same id added twice', () => {
      repo.add(ISTANBUL);
      expect(() => repo.add(ISTANBUL)).toThrow(DuplicateCityError);
    });

    it('persists to localStorage so a new instance sees the city', () => {
      repo.add(ISTANBUL);
      const repo2 = new WatchlistRepository();
      expect(repo2.getAll()).toHaveLength(1);
    });
  });

  describe('remove', () => {
    it('removes a saved city by id', () => {
      repo.add(ISTANBUL);
      repo.remove(ISTANBUL.id);
      expect(repo.getAll()).toEqual([]);
    });

    it('throws CityNotFoundError for unknown id', () => {
      expect(() => repo.remove('unknown-id')).toThrow(CityNotFoundError);
    });

    it('does not affect other cities when one is removed', () => {
      repo.add(ISTANBUL);
      repo.add(LONDON);
      repo.remove(ISTANBUL.id);
      expect(repo.getAll()).toHaveLength(1);
      expect(repo.getAll()[0].name).toBe('London');
    });
  });

  describe('clear', () => {
    it('removes all cities', () => {
      repo.add(ISTANBUL);
      repo.add(LONDON);
      repo.clear();
      expect(repo.getAll()).toEqual([]);
    });

    it('does not throw when watchlist is already empty', () => {
      expect(() => repo.clear()).not.toThrow();
    });
  });
});
