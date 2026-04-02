# Research: Weather Dashboard

**Branch**: `001-weather-dashboard` | **Phase**: 0 | **Date**: 2026-04-02

## Decision 1 — Weather Data API

**Decision**: Open-Meteo (`api.open-meteo.com`)

**Rationale**:
- Completely free with no API key, no account, no rate-limit tier
- CORS headers enabled — browser can call it directly with no proxy or server
- Provides both current conditions and multi-day forecast from a single endpoint (`/v1/forecast`)
- WMO weather interpretation codes map cleanly to condition labels and icons
- Open-source project with high availability SLA track record

**Alternatives considered**:
- **OpenWeatherMap free tier**: Requires API key (key would be exposed client-side), limited calls/month on free tier — rejected
- **WeatherAPI.com free tier**: Same key-exposure problem; rejected
- **Weatherbit.io**: Free tier too restrictive; rejected

**Key endpoints**:
- Current + forecast: `https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=5&timezone=auto`
- Returns temperature in Celsius by default (matches FR-013)

---

## Decision 2 — City Search / Geocoding

**Decision**: Open-Meteo Geocoding API (`geocoding-api.open-meteo.com`)

**Rationale**:
- Same provider as weather API — no second API key or CORS policy to manage
- Returns city name, region, country, and precise latitude/longitude needed for weather lookups
- Free, no key required, browser-callable
- Results include disambiguation fields (admin1/region, country_code) satisfying FR-004

**Key endpoint**:
- `https://geocoding-api.open-meteo.com/v1/search?name={query}&count=10&language=en&format=json`

**Alternatives considered**:
- **Nominatim (OpenStreetMap)**: Free and no key, but usage policy discourages high-frequency autocomplete calls; rejected for search-as-you-type
- **Mapbox Geocoding**: Requires API key; rejected

---

## Decision 3 — UI Architecture

**Decision**: Vanilla JavaScript (ES Modules, no framework)

**Rationale**:
- Spec constraint: "standalone web page" that can run from a static host without a build step
- ES Modules are natively supported in all target browsers (Chrome, Firefox, Edge current stable)
- No framework runtime overhead; simpler dependency surface
- Sufficient for a single-page dashboard with limited interactivity
- Satisfies Constitution I (minimal dependencies, no unjustified abstractions)

**Alternatives considered**:
- **Vue 3 (CDN)**: Could work without a build step via CDN import; added complexity without proportionate benefit for this scope — rejected
- **React**: Requires build tooling in practice; rejected
- **Lit (Web Components)**: Interesting for component encapsulation but adds unfamiliar patterns for a small project — rejected

**Tooling** (dev-only, not required to run the app):
- **Vite**: Lightweight dev server with native ES Module support; provides `vite build` for asset optimisation (cache headers, minification, icon bundling) and integrates with Vitest
- **ESLint + Prettier**: Linting and formatting (Constitution I compliance)

---

## Decision 4 — Testing Stack

**Decision**: Vitest (unit) + Playwright (integration / end-to-end)

**Rationale**:
- **Vitest**: Native ES Module support, fast, integrates with Vite; coverage via v8 provider satisfies 80% gate
- **Playwright**: Multi-browser (Chromium = Chrome, Firefox, WebKit ≈ Edge); headless by default; tests real DOM interactions
- Constitution II mandates integration tests hit real dependencies — Playwright tests will call the live Open-Meteo API with no mocking at that boundary
- Integration tests are tagged `@integration` and can be excluded from fast unit runs

**Test layout**:
```
tests/
├── unit/         # Pure function and service unit tests (Vitest)
├── integration/  # Live API calls via Playwright or Vitest fetch (real Open-Meteo)
└── e2e/          # Full browser flows via Playwright
```

**Alternatives considered**:
- **Jest**: Requires ESM configuration overhead; rejected in favour of Vitest
- **Cypress**: Heavier, Electron-based; Playwright is lighter and more multi-browser — rejected

---

## Decision 5 — Offline / Caching Strategy

**Decision**: localStorage for watchlist persistence + in-memory cache with TTL for weather data

**Rationale**:
- Watchlist (city list) must survive browser restarts (FR-006) → localStorage is the simplest durable client-side store
- Weather data has a natural staleness window (FR-015: max 60 minutes) → cache in-memory during session; re-fetch on page load if >30 min old
- No Service Worker required for v1; offline display of last cached data can be implemented via localStorage weather snapshot
- Keeps architecture simple (no IndexedDB, no SW registration)

**Weather cache TTL**: 30 minutes for auto-use; display stale warning at 60 minutes; hard-refresh prompt after 60 minutes (FR-015)

---

## Decision 6 — Weather Icons

**Decision**: WMO code → CSS class mapping, icons served as inline SVG sprite

**Rationale**:
- Open-Meteo returns standard WMO Weather Interpretation Codes (0–99)
- A static lookup table maps codes to condition label + icon class — no external icon CDN dependency
- SVG sprites are CORS-safe, cacheable, and accessible (title/aria attributes satisfy WCAG 2.1 AA)

**Alternatives considered**:
- **Font Awesome weather icons**: External CDN dependency, mixed license for weather specifics — rejected
- **OpenWeatherMap icon URL**: Ties us to a third-party CDN; rejected

---

## Summary of Resolved Unknowns

| Unknown | Resolved As |
|---------|-------------|
| Weather API | Open-Meteo (free, no key, CORS-safe) |
| Geocoding | Open-Meteo Geocoding API |
| UI architecture | Vanilla JS ES Modules |
| Build tooling | Vite (dev + build) |
| Testing | Vitest + Playwright |
| Caching | localStorage (watchlist) + in-memory TTL (weather) |
| Icons | WMO code lookup → inline SVG sprite |
