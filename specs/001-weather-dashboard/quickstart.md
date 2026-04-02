# Quickstart: Weather Dashboard

**Branch**: `001-weather-dashboard`

## Prerequisites

- Node.js 20+ (for dev tooling and tests only — not required to run the app)
- Modern browser: Chrome, Firefox, or Edge (current stable)

## Run (development)

```sh
npm install
npm run dev
# Opens at http://localhost:5173
```

## Run (production build)

```sh
npm run build
# Outputs to dist/ — serve with any static host
```

## Test

```sh
# Unit tests (fast, no network)
npm test

# Unit tests with coverage (must meet ≥80% gate)
npm run test:coverage

# Integration + E2E tests (requires internet — hits real Open-Meteo API)
npm run test:integration
```

## Lint & Format

```sh
npm run lint        # ESLint — zero warnings required
npm run format      # Prettier
```

## Project Layout

```
src/
├── components/         # UI components (city card, forecast panel, search)
├── services/           # weatherService.js, geocodingService.js, watchlistRepository.js
├── models/             # weatherCodes.js (WMO → label/icon mapping), type documentation
└── utils/              # formatting helpers (temperature, wind direction, date)

tests/
├── unit/               # Vitest — services, models, utils
├── integration/        # Vitest/Playwright — real Open-Meteo API calls
└── e2e/                # Playwright — full browser flows

public/
└── index.html          # App entry point

assets/
└── icons/              # SVG weather icon sprite
```

## Key architectural notes

- **No framework**: Plain ES Modules; components are functions that return/update DOM nodes
- **No API key**: Open-Meteo is used for both weather data and geocoding — no credentials required
- **Data flow**: page load → read watchlist from localStorage → fetch weather for each city → render cards
- **Cache TTL**: weather data cached in-memory for 30 min; stale badge shown 30–60 min; refresh prompt after 60 min
