# Contract: WeatherService

**Module**: `src/services/weatherService.js`
**Responsibility**: Fetch current conditions and 5-day forecast for a city from the weather data provider.

---

## Interface

### `fetchWeather(city: SavedCity): Promise<WeatherResult>`

Fetches current conditions and 5-day forecast for the given city in a single API call.

**Input**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `city` | SavedCity | yes | Must have valid `latitude` and `longitude` |

**Output** (`WeatherResult`):
```js
{
  current: CurrentConditions,   // live snapshot
  forecast: DailyForecast[],    // exactly 5 entries, sorted ascending by date
  fetchedAt: string             // ISO 8601 datetime
}
```

**Error behaviour**:
- Throws `WeatherFetchError` if the API is unreachable or returns a non-2xx status
- Throws `WeatherParseError` if the response shape is unexpected
- Callers must catch and display an error state; errors must not propagate silently

**Constraints**:
- Must not be called with cached data — caching is the caller's responsibility
- Must not mock the API in integration tests (Constitution II)

---

### `WeatherFetchError`

```js
class WeatherFetchError extends Error {
  constructor(message, { cityId, statusCode, cause } = {}) { ... }
  cityId: string
  statusCode: number | null
}
```

### `WeatherParseError`

```js
class WeatherParseError extends Error {
  constructor(message, { cityId, rawResponse } = {}) { ... }
  cityId: string
}
```

---

## Open-Meteo API Shape (expected response)

```json
{
  "current": {
    "temperature_2m": 18.4,
    "relative_humidity_2m": 62,
    "wind_speed_10m": 14.2,
    "wind_direction_10m": 270,
    "weather_code": 3
  },
  "daily": {
    "time": ["2026-04-02", "2026-04-03", "2026-04-04", "2026-04-05", "2026-04-06"],
    "temperature_2m_max": [20.1, 22.3, 19.8, 17.5, 16.2],
    "temperature_2m_min": [12.3, 14.1, 11.9, 10.2, 9.8],
    "weather_code": [3, 61, 80, 3, 1]
  }
}
```

Mapping responsibility lives in `weatherService.js`; no raw API shapes leak into other modules.
