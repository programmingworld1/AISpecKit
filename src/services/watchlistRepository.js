const STORAGE_KEY = 'weather_dashboard_watchlist';
const SCHEMA_VERSION = 1;

export class DuplicateCityError extends Error {
  constructor(cityId) {
    super(`City with id "${cityId}" is already in the watchlist`);
    this.name = 'DuplicateCityError';
    this.cityId = cityId;
  }
}

export class CityNotFoundError extends Error {
  constructor(cityId) {
    super(`City with id "${cityId}" not found in watchlist`);
    this.name = 'CityNotFoundError';
    this.cityId = cityId;
  }
}

export class WatchlistStorageError extends Error {
  constructor(operation, cause) {
    super(`WatchlistRepository storage error during ${operation}: ${cause?.message}`);
    this.name = 'WatchlistStorageError';
    this.operation = operation;
    this.cause = cause;
  }
}

/**
 * Persists and retrieves the user's saved city watchlist from localStorage.
 */
export class WatchlistRepository {
  constructor() {
    this._cities = this._load();
  }

  /**
   * Returns all saved cities in display order.
   * @returns {import('../models/types.js').SavedCity[]}
   */
  getAll() {
    return [...this._cities];
  }

  /**
   * Adds a city to the watchlist.
   * @param {object} citySearchResult
   * @returns {object} SavedCity
   * @throws {DuplicateCityError}
   */
  add(citySearchResult) {
    if (this._cities.some((c) => c.id === citySearchResult.id)) {
      throw new DuplicateCityError(citySearchResult.id);
    }

    const savedCity = {
      ...citySearchResult,
      displayOrder: this._cities.length,
      addedAt: new Date().toISOString(),
    };

    this._cities.push(savedCity);
    this._persist();
    return savedCity;
  }

  /**
   * Removes a city from the watchlist.
   * @param {string} cityId
   * @throws {CityNotFoundError}
   */
  remove(cityId) {
    const index = this._cities.findIndex((c) => c.id === cityId);
    if (index === -1) throw new CityNotFoundError(cityId);
    this._cities.splice(index, 1);
    this._persist();
  }

  /**
   * Removes all cities from the watchlist.
   */
  clear() {
    this._cities = [];
    this._persist();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (parsed?.version !== SCHEMA_VERSION) return [];
      return Array.isArray(parsed.cities) ? parsed.cities : [];
    } catch {
      return [];
    }
  }

  _persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: SCHEMA_VERSION,
          cities: this._cities,
          lastModified: new Date().toISOString(),
        })
      );
    } catch (err) {
      throw new WatchlistStorageError('write', err);
    }
  }
}
