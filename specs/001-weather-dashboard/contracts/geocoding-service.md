# Contract: GeocodingService

**Module**: `src/services/geocodingService.js`
**Responsibility**: Search for cities by name and return candidates with disambiguation data.

---

## Interface

### `searchCities(query: string): Promise<CitySearchResult[]>`

Returns up to 10 city candidates matching the query string.

**Input**:
| Parameter | Type | Required | Constraints |
|-----------|------|----------|-------------|
| `query` | string | yes | Trimmed, non-empty; min 2 characters before calling API |

**Output** (`CitySearchResult[]`):
```js
[
  {
    id: string,           // "{latitude},{longitude}" — same format as SavedCity.id
    name: string,         // City display name
    region: string,       // Admin region / state
    country: string,      // Country name
    countryCode: string,  // ISO 3166-1 alpha-2
    latitude: number,
    longitude: number
  }
]
```

Returns an empty array (not an error) when no results are found.

**Error behaviour**:
- Throws `GeocodingFetchError` if the API is unreachable or returns non-2xx
- Empty query or query shorter than 2 characters must be rejected before API call (do not throw — return `[]`)

---

### `GeocodingFetchError`

```js
class GeocodingFetchError extends Error {
  constructor(message, { query, statusCode, cause } = {}) { ... }
  query: string
  statusCode: number | null
}
```

---

## Open-Meteo Geocoding API Shape (expected response)

```json
{
  "results": [
    {
      "id": 745044,
      "name": "Istanbul",
      "latitude": 41.01384,
      "longitude": 28.94966,
      "country_code": "TR",
      "country": "Turkey",
      "admin1": "Istanbul Province"
    }
  ]
}
```

When no results: `{ "generationtime_ms": 0.12 }` (no `results` key) — treat as empty array.
