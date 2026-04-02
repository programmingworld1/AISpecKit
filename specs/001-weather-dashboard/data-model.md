# Data Model: Weather Dashboard

**Branch**: `001-weather-dashboard` | **Phase**: 1 | **Date**: 2026-04-02

All data lives in the browser. No server-side persistence.

---

## Entities

### SavedCity

Represents a location on the user's watchlist.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | string | unique, required | Composite key: `"{latitude},{longitude}"` — stable identifier from Open-Meteo |
| `name` | string | required, non-empty | Display name (e.g., "Istanbul") |
| `region` | string | required, non-empty | Admin region / state (e.g., "Istanbul Province") |
| `country` | string | required, non-empty | Country name (e.g., "Turkey") |
| `countryCode` | string | 2 chars, uppercase | ISO 3166-1 alpha-2 (e.g., "TR") |
| `latitude` | number | -90 to 90 | Precise coordinate for API call |
| `longitude` | number | -180 to 180 | Precise coordinate for API call |
| `displayOrder` | number | integer ≥ 0 | User's custom sort order (insertion order by default) |
| `addedAt` | string | ISO 8601 datetime | When the city was added to watchlist |

**Validation rules**:
- Duplicate detection: two SavedCity entries with the same `id` are not allowed (FR-005 prevents duplicates)
- Maximum 10 cities are supported with an optimised layout; more may be stored but layout is not guaranteed

---

### CurrentConditions

The live weather snapshot for a city at a point in time.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `cityId` | string | references SavedCity.id | Foreign key |
| `temperatureCelsius` | number | -100 to 60 | Celsius (FR-013) |
| `conditionCode` | number | WMO code 0–99 | Maps to label and icon |
| `conditionLabel` | string | non-empty | Human-readable derived from conditionCode |
| `humidityPercent` | number | 0–100 | Relative humidity |
| `windSpeedKmh` | number | ≥ 0 | Wind speed in km/h |
| `windDirectionDeg` | number | 0–360 | Wind direction in degrees; 0 = N |
| `fetchedAt` | string | ISO 8601 datetime | Timestamp of API response |

**State rules**:
- Data is considered fresh if `fetchedAt` is within 30 minutes of now
- Data is considered stale if 30–60 minutes old (display stale badge)
- Data older than 60 minutes must trigger a refresh prompt (FR-015)

---

### DailyForecast

One day in a 5-day forecast sequence for a city.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `cityId` | string | references SavedCity.id | Foreign key |
| `date` | string | ISO 8601 date (YYYY-MM-DD) | Forecast date |
| `highTempCelsius` | number | -100 to 60 | Daily high in Celsius |
| `lowTempCelsius` | number | -100 to 60 | Daily low in Celsius |
| `conditionCode` | number | WMO code 0–99 | Dominant condition for the day |
| `conditionLabel` | string | non-empty | Human-readable |

**State rules**:
- Always 5 entries per city (today + 4 days)
- Sorted ascending by date; index 0 is today

---

### WatchlistStore (localStorage schema)

Persisted to `localStorage` under key `weather_dashboard_watchlist`.

```json
{
  "version": 1,
  "cities": [
    {
      "id": "41.01,28.96",
      "name": "Istanbul",
      "region": "Istanbul Province",
      "country": "Turkey",
      "countryCode": "TR",
      "latitude": 41.01,
      "longitude": 28.96,
      "displayOrder": 0,
      "addedAt": "2026-04-02T10:00:00Z"
    }
  ],
  "lastModified": "2026-04-02T10:00:00Z"
}
```

**Version field**: Supports future schema migration without breaking existing stored data.

---

### WeatherCache (in-memory, optional localStorage backup)

Stored in-memory during the session. Optionally snapshotted to `localStorage` under `weather_dashboard_cache` for offline fallback.

```json
{
  "version": 1,
  "entries": {
    "41.01,28.96": {
      "current": { /* CurrentConditions */ },
      "forecast": [ /* DailyForecast × 5 */ ],
      "fetchedAt": "2026-04-02T10:00:00Z"
    }
  }
}
```

---

## State Transitions

### City Watchlist

```
[Empty] --add first city--> [Has cities]
[Has cities] --remove all cities--> [Empty]
[Has cities] --add city (duplicate)--> [Has cities] (no change, user notified)
[Has cities] --add city (new)--> [Has cities + 1]
[Has cities] --remove city--> [Has cities - 1]
```

### Weather Data per City

```
[No data] --page load / manual refresh--> [Loading]
[Loading] --API success--> [Fresh] (fetchedAt now)
[Loading] --API error--> [Error] (show error card)
[Fresh] --30 min elapsed--> [Stale] (show stale badge)
[Stale] --60 min elapsed--> [Expired] (show refresh prompt)
[Stale | Expired] --manual refresh--> [Loading]
[Error] --manual refresh--> [Loading]
```

---

## WMO Code → Condition Label Mapping (representative subset)

| WMO Code | Label |
|----------|-------|
| 0 | Clear sky |
| 1, 2, 3 | Mainly clear / Partly cloudy / Overcast |
| 45, 48 | Fog |
| 51, 53, 55 | Drizzle (light / moderate / dense) |
| 61, 63, 65 | Rain (slight / moderate / heavy) |
| 71, 73, 75 | Snow fall (slight / moderate / heavy) |
| 80, 81, 82 | Rain showers (slight / moderate / violent) |
| 95 | Thunderstorm |
| 96, 99 | Thunderstorm with hail |

Full mapping defined in `src/models/weatherCodes.js`.
