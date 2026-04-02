const STORAGE_KEY = 'weather_dashboard_cache';
const FRESH_MS = 30 * 60 * 1000; // 30 minutes
const EXPIRE_MS = 60 * 60 * 1000; // 60 minutes

/**
 * In-memory TTL cache for weather data with optional localStorage snapshot.
 */
export class WeatherCache {
  constructor() {
    /** @type {Map<string, { data: object, storedAt: number }>} */
    this._store = new Map();
  }

  /**
   * Store weather data for a city.
   * @param {string} cityId
   * @param {object} data
   */
  set(cityId, data) {
    this._store.set(cityId, { data, storedAt: Date.now() });
  }

  /**
   * Retrieve weather data for a city.
   * @param {string} cityId
   * @returns {object|null}
   */
  get(cityId) {
    return this._store.get(cityId)?.data ?? null;
  }

  /**
   * True if data was fetched within the last 30 minutes.
   * @param {string} cityId
   */
  isFresh(cityId) {
    const entry = this._store.get(cityId);
    if (!entry) return false;
    return Date.now() - entry.storedAt < FRESH_MS;
  }

  /**
   * True if data is 30–60 minutes old.
   * @param {string} cityId
   */
  isStale(cityId) {
    const entry = this._store.get(cityId);
    if (!entry) return false;
    const age = Date.now() - entry.storedAt;
    return age >= FRESH_MS && age < EXPIRE_MS;
  }

  /**
   * True if data is older than 60 minutes or not present.
   * @param {string} cityId
   */
  isExpired(cityId) {
    const entry = this._store.get(cityId);
    if (!entry) return true;
    return Date.now() - entry.storedAt >= EXPIRE_MS;
  }

  /**
   * Persist current cache state to localStorage.
   */
  snapshotToStorage() {
    try {
      const serializable = {};
      for (const [cityId, entry] of this._store.entries()) {
        serializable[cityId] = entry;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // localStorage unavailable or quota exceeded — silently skip
    }
  }

  /**
   * Restore cache from localStorage snapshot.
   */
  restoreFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      for (const [cityId, entry] of Object.entries(parsed)) {
        if (entry?.data && typeof entry.storedAt === 'number') {
          this._store.set(cityId, entry);
        }
      }
    } catch {
      // Corrupted data — silently discard
    }
  }
}
