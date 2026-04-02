# Implementation Plan: Weather Dashboard

**Branch**: `001-weather-dashboard` | **Date**: 2026-04-02 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-weather-dashboard/spec.md`

## Summary

A standalone, client-side web dashboard displaying current weather and 5-day forecasts for user-saved cities. Built with vanilla JavaScript ES Modules, fetching data from the Open-Meteo API (free, no key, CORS-safe). City watchlist is persisted in browser localStorage. No server-side component required.

## Technical Context

**Language/Version**: HTML5, CSS3, JavaScript (ES2022 — native ES Modules, no transpilation)
**Primary Dependencies**: Vite 5 (dev server + build), Vitest (unit tests), Playwright (integration + e2e), ESLint, Prettier
**Storage**: Browser localStorage (watchlist + weather cache snapshot)
**Testing**: Vitest (unit, coverage via v8), Playwright (integration against real Open-Meteo API, e2e browser flows)
**Target Platform**: Modern browsers — Chrome, Firefox, Edge (current stable)
**Project Type**: Static web application (frontend only)
**Performance Goals**: Full dashboard load ≤ 2s (SC-001); city search results ≤ 1s (SC-006); Lighthouse score ≥ 90 (Constitution IV)
**Constraints**: No API key, no server, no framework runtime; WCAG 2.1 AA required; 80% unit test coverage gate
**Scale/Scope**: Single-user, single-page, up to 10 saved cities; no authentication

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Code Quality | PASS | ESLint + Prettier enforced; ES Module file-per-responsibility; no dead code policy |
| II. Testing Standards | PASS | Vitest units (80% gate); Playwright integration hits real Open-Meteo API (no mocks at boundary); TDD workflow specified |
| III. UX Consistency | PASS | Design tokens via CSS custom properties; standardised card/error/loading/empty components; WCAG 2.1 AA required |
| IV. Performance | PASS | Lighthouse ≥ 90 target; TTI ≤ 2s (stricter than constitution's 3s); asset minification via Vite build; cache headers |

**Re-check post-design**: All principles remain satisfied. Architecture adds no violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-weather-dashboard/
├── plan.md              # This file
├── research.md          # Phase 0 — API and stack decisions
├── data-model.md        # Phase 1 — entities and localStorage schema
├── quickstart.md        # Phase 1 — dev setup and commands
├── contracts/
│   ├── weather-service.md
│   ├── geocoding-service.md
│   └── watchlist-repository.md
└── tasks.md             # Phase 2 — created by /speckit.tasks
```

### Source Code (repository root)

```text
public/
└── index.html            # App entry point; loads src/main.js as ES Module

src/
├── main.js               # Bootstrap: initialise app, wire components
├── components/
│   ├── cityCard.js       # Current conditions card for one city
│   ├── forecastPanel.js  # 5-day forecast for one city
│   ├── citySearch.js     # Search input + results dropdown
│   └── emptyState.js     # Empty dashboard prompt
├── services/
│   ├── weatherService.js     # Open-Meteo fetch + response mapping
│   ├── geocodingService.js   # Open-Meteo geocoding fetch + mapping
│   └── watchlistRepository.js # localStorage read/write
├── models/
│   └── weatherCodes.js   # WMO code → label + icon class lookup table
└── utils/
    ├── formatters.js     # Temperature, wind direction, date display helpers
    └── cache.js          # In-memory TTL cache with localStorage snapshot

assets/
└── icons/
    └── weather-sprite.svg  # Inline SVG sprite — one symbol per condition group

tests/
├── unit/
│   ├── services/         # weatherService, geocodingService, watchlistRepository
│   ├── models/           # weatherCodes mapping
│   └── utils/            # formatters, cache
├── integration/          # Real Open-Meteo API calls — tagged @integration
└── e2e/                  # Playwright full-browser flows — tagged @e2e
```

**Structure Decision**: Single static web application. No backend directory. Dev tooling (Vite, Vitest, Playwright, ESLint) in `package.json` as devDependencies only — they are not shipped with the app.

## Phases

### Phase 0 ✅ — Research (complete)

See [research.md](./research.md).

All decisions resolved:
- Weather + geocoding: **Open-Meteo** (free, no key, CORS-safe)
- UI: **Vanilla JS ES Modules** (no framework)
- Build/dev: **Vite 5**
- Tests: **Vitest + Playwright**
- Icons: **WMO code → SVG sprite mapping**
- Cache: **localStorage (watchlist) + in-memory TTL (weather)**

### Phase 1 ✅ — Design & Contracts (complete)

- [data-model.md](./data-model.md) — all entities, localStorage schemas, state transitions
- [contracts/weather-service.md](./contracts/weather-service.md)
- [contracts/geocoding-service.md](./contracts/geocoding-service.md)
- [contracts/watchlist-repository.md](./contracts/watchlist-repository.md)
- [quickstart.md](./quickstart.md)

### Phase 2 — Tasks

Run `/speckit.tasks` to generate `tasks.md` with granular implementation tasks.

## Implementation Order

1. **Project scaffolding** — Vite project, ESLint/Prettier config, Vitest + Playwright setup
2. **Data layer** — `watchlistRepository.js` + unit tests; `weatherCodes.js` + unit tests; `cache.js` + unit tests
3. **Services** — `geocodingService.js` + unit + integration tests; `weatherService.js` + unit + integration tests
4. **Utils** — `formatters.js` + unit tests
5. **Components** — `emptyState`, `citySearch`, `cityCard`, `forecastPanel` + unit tests each
6. **App bootstrap** — `main.js` wiring all components; e2e tests
7. **Styling** — CSS custom properties (design tokens), responsive layout, WCAG 2.1 AA audit
8. **Performance pass** — SVG sprite, asset optimisation, Lighthouse audit (target ≥ 90)

## Complexity Tracking

*No constitution violations — table not required.*
