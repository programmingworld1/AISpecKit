# Contract: WatchlistRepository

**Module**: `src/services/watchlistRepository.js`
**Responsibility**: Persist and retrieve the user's saved city list from browser localStorage.

---

## Interface

### `getAll(): SavedCity[]`

Returns the current watchlist in display order. Returns `[]` if nothing is saved.
Never throws — if localStorage is corrupted or unavailable, returns `[]` and logs a warning.

---

### `add(city: CitySearchResult): SavedCity`

Adds a city to the watchlist.

**Input**: A `CitySearchResult` from `GeocodingService.searchCities()`
**Output**: The newly created `SavedCity` (with `addedAt` and `displayOrder` set)

**Error behaviour**:
- Throws `DuplicateCityError` if a city with the same `id` already exists
- Throws `WatchlistStorageError` if localStorage write fails

---

### `remove(cityId: string): void`

Removes the city with the given `id` from the watchlist.

**Error behaviour**:
- Throws `CityNotFoundError` if no city with that `id` exists
- Throws `WatchlistStorageError` if localStorage write fails

---

### `clear(): void`

Removes all cities from the watchlist. Does not throw.

---

## Error Types

```js
class DuplicateCityError extends Error {
  cityId: string
}

class CityNotFoundError extends Error {
  cityId: string
}

class WatchlistStorageError extends Error {
  operation: 'read' | 'write'
  cause: Error
}
```

---

## localStorage Schema

Key: `weather_dashboard_watchlist`

```json
{
  "version": 1,
  "cities": [ /* SavedCity[] */ ],
  "lastModified": "2026-04-02T10:00:00Z"
}
```

**Schema versioning**: If `version` is missing or unrecognised, the repository discards the stored data and starts fresh (no crash).
