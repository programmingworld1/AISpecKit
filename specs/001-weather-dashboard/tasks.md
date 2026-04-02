# Tasks: Weather Dashboard

**Input**: Design documents from `/specs/001-weather-dashboard/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅ quickstart.md ✅

**Tests**: Included — constitution mandates test-first (TDD) as non-negotiable. All test tasks precede their corresponding implementation tasks within each phase.

**Organization**: Tasks grouped by user story (US1–US4 from spec.md) to enable independent implementation, testing, and delivery of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Maps task to user story (US1–US4)
- **Tests come before implementation** within each story (TDD: Red → Green → Refactor)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize project tooling, configuration, and directory structure. No user-story work starts here.

- [x] T001 Initialize Vite 5 project: create `package.json` with devDependencies (vite, vitest, @vitest/coverage-v8, playwright, @playwright/test, eslint, prettier, eslint-config-prettier)
- [x] T002 [P] Configure ESLint for browser + ES Modules in `eslint.config.js` (no-unused-vars, no-console in prod, prefer-const)
- [x] T003 [P] Configure Prettier in `.prettierrc` (singleQuote: true, semi: true, printWidth: 100)
- [x] T004 Configure Vitest with v8 coverage provider and 80% threshold in `vite.config.js` (include: src/**; exclude: tests/e2e/)
- [x] T005 [P] Initialize Playwright and configure Chromium + Firefox projects in `playwright.config.js` (baseURL: http://localhost:5173)
- [x] T006 Create full directory structure: `public/`, `src/components/`, `src/services/`, `src/models/`, `src/utils/`, `src/styles/`, `assets/icons/`, `tests/unit/services/`, `tests/unit/components/`, `tests/unit/models/`, `tests/unit/utils/`, `tests/integration/`, `tests/e2e/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Data layer, utilities, and design tokens that every user story depends on. MUST be complete before any user story begins.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T007 Create `public/index.html` HTML shell with semantic structure: `<header>` (search region), `<main id="dashboard">` (city cards target), `<footer>`; link to `src/styles/tokens.css`, `src/styles/layout.css`; load `src/main.js` as `type="module"`
- [x] T008 [P] Create `src/styles/tokens.css` defining all CSS custom properties: color palette (background, surface, text, accent, error, warning), spacing scale (4px base), typography (font-family, size scale), border-radius, motion (transition-duration, easing)
- [x] T009 [P] Write unit tests for `src/models/weatherCodes.js` in `tests/unit/models/weatherCodes.test.js`: assert every WMO code (0, 1–3, 45, 48, 51, 53, 55, 61, 63, 65, 71–75, 77, 80–82, 85–86, 95, 96, 99) returns a non-empty `label` string and a non-empty `iconClass` string; assert unknown codes return a fallback
- [x] T010 [P] Create `src/models/weatherCodes.js`: export `getCondition(code)` returning `{ label: string, iconClass: string }` for all WMO codes 0–99 with a fallback for unmapped codes
- [x] T011 [P] Write unit tests for `src/utils/formatters.js` in `tests/unit/utils/formatters.test.js`: `formatTemp(18.4)` → `"18°C"`; `formatWind(14.2, 270)` → includes speed and "W"; `formatDate("2026-04-02")` → weekday label; `formatRelativeTime` → "just now", "X min ago", "X hr ago"
- [x] T012 [P] Create `src/utils/formatters.js`: export `formatTemp(celsius)`, `formatWind(speedKmh, directionDeg)`, `formatDate(isoDate)`, `formatRelativeTime(isoDatetime)`
- [x] T013 Write unit tests for `src/utils/cache.js` in `tests/unit/utils/cache.test.js`: `isFresh()` returns true within 30 min; `isStale()` returns true between 30–60 min; `isExpired()` returns true after 60 min; `set/get` round-trips correctly; expired entries not returned by `get()`
- [x] T014 Create `src/utils/cache.js`: export `WeatherCache` class with `set(cityId, data)`, `get(cityId)`, `isFresh(cityId)`, `isStale(cityId)`, `isExpired(cityId)`, `snapshotToStorage()`, `restoreFromStorage()` using `localStorage` key `weather_dashboard_cache`
- [x] T015 Write unit tests for `src/services/watchlistRepository.js` in `tests/unit/services/watchlistRepository.test.js`: `getAll()` returns empty array when storage is empty; `add()` persists city and returns SavedCity; `add()` throws `DuplicateCityError` for same id; `remove()` deletes city; `remove()` throws `CityNotFoundError` for unknown id; `getAll()` returns empty array on corrupted storage; schema version mismatch discards data gracefully
- [x] T016 Create `src/services/watchlistRepository.js` implementing the WatchlistRepository contract: `getAll()`, `add(citySearchResult)`, `remove(cityId)`, `clear()`; export `DuplicateCityError`, `CityNotFoundError`, `WatchlistStorageError`; persist to `localStorage` key `weather_dashboard_watchlist` with schema version 1

**Checkpoint**: Run `npm test` — all 4 foundational modules must pass. Foundation ready.

---

## Phase 3: User Story 1 — View Weather Dashboard (Priority: P1) 🎯 MVP

**Goal**: User opens the dashboard and immediately sees current weather for all saved cities (temperature, condition, humidity, wind, icon). Empty state shown when no cities are saved.

**Independent Test**: Seed `localStorage` with 2 cities, open the dashboard, verify both city cards render with real weather data within 2 seconds.

### Tests for User Story 1 ⚠️ Write FIRST — must FAIL before T019/T022/T023/T024

- [x] T017 [P] [US1] Write unit tests for `src/services/weatherService.js` in `tests/unit/services/weatherService.test.js`: mock `fetch` to return valid Open-Meteo JSON → assert `fetchWeather()` returns `{ current: CurrentConditions, forecast: DailyForecast[5], fetchedAt }` with correct field mapping; mock 404 → assert `WeatherFetchError` thrown; mock malformed JSON → assert `WeatherParseError` thrown
- [x] T018 [P] [US1] Write integration test in `tests/integration/weatherService.test.js` (tagged `@integration`): call real `fetchWeather({ latitude: 41.01, longitude: 28.96, ... })` against Open-Meteo API; assert response has `current.temperatureCelsius` as a number, `current.humidityPercent` 0–100, `forecast` array of exactly 5 entries each with `date`, `highTempCelsius`, `lowTempCelsius`, `conditionCode`
- [x] T020 [P] [US1] Write unit tests for `src/components/emptyState.js` in `tests/unit/components/emptyState.test.js`: `renderEmptyState()` returns a DOM element containing a heading and a call-to-action prompt; element has `role="status"` for screen readers
- [x] T021 [P] [US1] Write unit tests for `src/components/cityCard.js` in `tests/unit/components/cityCard.test.js`: `renderCityCard(city, conditions)` renders city name, temperature in °C, condition label, humidity %, wind speed; `renderCityCard(city, null)` renders error state with retry button; `renderCityCard(city, staleConditions)` renders stale badge; card has accessible `aria-label` including city name

### Implementation for User Story 1

- [x] T019 [US1] Create `src/services/weatherService.js`: implement `fetchWeather(city)` calling Open-Meteo `/v1/forecast` with `current` and `daily` params; map response to `{ current: CurrentConditions, forecast: DailyForecast[], fetchedAt }`; export `WeatherFetchError` and `WeatherParseError`
- [x] T022 [US1] Create `src/components/emptyState.js`: export `renderEmptyState()` returning a DOM node with heading "No cities yet" and a prompt "Search for a city to get started"; add `role="status"` and `aria-live="polite"`
- [x] T023 [US1] Create `src/components/cityCard.js`: export `renderCityCard(city, conditions, { onRemove, onToggleForecast })` returning a card DOM node; display name, region, temperature (°C via `formatTemp`), condition label + icon class, humidity, wind (via `formatWind`); handle `null` conditions as error state; handle stale/expired via `cache.isStale/isExpired` badge; remove button calls `onRemove`; accessible `aria-label`
- [x] T024 [US1] Create `src/main.js` bootstrap: on `DOMContentLoaded`, call `watchlistRepository.getAll()`; if empty, render `emptyState` into `#dashboard`; for each city, fetch weather via `weatherService.fetchWeather()` using `WeatherCache` (skip fetch if fresh), then render `cityCard` into `#dashboard`; show per-card loading skeleton during fetch; show per-card error state on failure
- [x] T025 [US1] Write e2e test in `tests/e2e/dashboard.spec.js`: before test, seed `localStorage` with 2 cities (Istanbul + London); open `http://localhost:5173`; assert both city cards visible within 2000ms; assert each card contains temperature text matching `/\d+°C/`, condition label, humidity `/%/`, and wind text; assert no horizontal scroll at 1280px viewport
- [x] T026 [US1] Run `npm run test:coverage`; verify line coverage ≥80% for all files added in Phases 1–3; fix any gaps

**Checkpoint**: `npm test` + `npm run test:integration` pass. E2E dashboard test passes. User Story 1 independently functional.

---

## Phase 4: User Story 2 — Manage City Watchlist (Priority: P2)

**Goal**: User can search for cities by name, add one to their watchlist, remove one, and see the watchlist persisted after a page reload.

**Independent Test**: Starting from empty watchlist, search "London", add it, verify card appears; remove it, verify it disappears; reload and verify watchlist is empty.

### Tests for User Story 2 ⚠️ Write FIRST — must FAIL before T029/T031/T032

- [x] T027 [P] [US2] Write unit tests for `src/services/geocodingService.js` in `tests/unit/services/geocodingService.test.js`: mock `fetch` with valid Open-Meteo geocoding JSON → assert `searchCities("Istanbul")` returns array with `{ id, name, region, country, countryCode, latitude, longitude }`; mock empty results → assert `[]` returned; query shorter than 2 chars → assert `[]` without fetch; mock 500 → assert `GeocodingFetchError` thrown
- [x] T028 [P] [US2] Write integration test in `tests/integration/geocodingService.test.js` (tagged `@integration`): call real `searchCities("Istanbul")` against Open-Meteo geocoding API; assert at least one result with `name` containing "Istanbul", valid `latitude` and `longitude` numbers, non-empty `country`
- [x] T030 [P] [US2] Write unit tests for `src/components/citySearch.js` in `tests/unit/components/citySearch.test.js`: renders `<input>` with accessible `aria-label`; typing triggers `onSearch` callback after debounce; `renderResults([...])` displays list of city options with name+region+country; clicking option fires `onCitySelect` event; `renderResults([])` displays "No cities found" message; passing `alreadySaved: true` for a result shows "Already saved" indicator without firing select

### Implementation for User Story 2

- [x] T029 [US2] Create `src/services/geocodingService.js`: implement `searchCities(query)` calling Open-Meteo geocoding `/v1/search`; map results to `CitySearchResult[]`; return `[]` for queries <2 chars or empty API results; export `GeocodingFetchError`
- [x] T031 [US2] Create `src/components/citySearch.js`: export `renderCitySearch({ onCityAdd })` returning a search widget DOM node; input debounced at 300ms calls `geocodingService.searchCities`; results rendered as a listbox with `aria-live="polite"`; selecting a result calls `onCityAdd(citySearchResult)`; "Already saved" indicator for cities already in watchlist; "No cities found" empty state
- [x] T032 [US2] Update `src/main.js`: instantiate `citySearch` and render into `<header>`; listen for `onCityAdd` → call `watchlistRepository.add()` (catch `DuplicateCityError` and surface "Already saved" to search widget) → fetch weather for new city → append `cityCard` to `#dashboard` → remove `emptyState` if present; add `onRemove` handler to each `cityCard` → call `watchlistRepository.remove()` → remove card from DOM → show `emptyState` if watchlist is now empty
- [x] T033 [US2] Write e2e test in `tests/e2e/watchlist.spec.js`: open page (empty watchlist); assert empty state visible; type "London" in search; wait for dropdown; click first result; assert London card appears in dashboard; assert empty state gone; click remove on London card; assert card removed; assert empty state visible again; reload; assert watchlist still empty (persistence check)

**Checkpoint**: `npm test` passes. E2E watchlist test passes. User Story 2 independently functional.

---

## Phase 5: User Story 3 — View 5-Day Forecast (Priority: P3)

**Goal**: User can expand a city card to see a 5-day forecast with date, high/low temperatures, and condition for each day.

**Independent Test**: With a saved city, click the city card to expand it; verify 5 forecast rows appear each showing a date, high temp, low temp, and condition label.

### Tests for User Story 3 ⚠️ Write FIRST — must FAIL before T035/T036

- [x] T034 [P] [US3] Write unit tests for `src/components/forecastPanel.js` in `tests/unit/components/forecastPanel.test.js`: `renderForecastPanel(forecastArray)` returns DOM node with exactly 5 rows; each row contains a date label, high temp in °C, low temp in °C, and a condition label; first row is labelled "Today"; passing empty array or null renders a "Forecast unavailable" fallback

### Implementation for User Story 3

- [x] T035 [US3] Create `src/components/forecastPanel.js`: export `renderForecastPanel(forecast)` rendering 5 `DailyForecast` entries as accessible list/table rows; use `formatDate` for day labels; use `formatTemp` for high/low; include condition icon class; "Forecast unavailable" fallback for missing data; `aria-label` on the panel including city name
- [x] T036 [US3] Update `src/components/cityCard.js`: add expand/collapse toggle button; on expand, render `forecastPanel` inside the card using the forecast data already available from `weatherService` response (no extra fetch); toggle `aria-expanded` on button; animate expand/collapse using CSS transition (uses `--transition-duration` token from `tokens.css`)
- [x] T037 [US3] Write e2e test in `tests/e2e/forecast.spec.js`: seed localStorage with 1 city; open page; wait for city card; click expand button; assert `forecastPanel` visible; assert exactly 5 rows; first row contains "Today"; each row contains text matching `/\d+°C/` for high and low

**Checkpoint**: `npm test` passes. E2E forecast test passes. User Story 3 independently functional.

---

## Phase 6: User Story 4 — Mobile Responsive (Priority: P4)

**Goal**: Dashboard is fully usable on mobile viewports (375px+) — no horizontal scroll, readable cards, tappable interactions.

**Independent Test**: Open dashboard at 375px viewport with 2 saved cities; verify all cards stack vertically, all text is readable, search input is accessible, no horizontal scrollbar.

### Tests for User Story 4 ⚠️ Write FIRST — must FAIL before T038/T039

- [x] T039 [US4] Write Playwright viewport tests in `tests/e2e/responsive.spec.js`: for each viewport `[{ width: 375, height: 667 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }, { width: 1920, height: 1080 }]`: open page with 2 saved cities; assert `document.body.scrollWidth <= viewport.width` (no horizontal scroll); assert city cards all visible; assert search input visible and not clipped

### Implementation for User Story 4

- [x] T038 [US4] Create `src/styles/layout.css`: mobile-first responsive layout using CSS Grid/Flexbox; single-column stack at <768px; 2-column grid at 768px–1279px; 3–4 column grid at ≥1280px; all interactive elements min 44×44px touch target; import tokens from `tokens.css`; import in `public/index.html`
- [x] T040 [US4] Audit touch targets in `src/components/citySearch.js` and `src/components/cityCard.js`: verify remove button, expand button, and search result items all have `min-height: 44px` and `min-width: 44px`; add `padding` if needed to meet WCAG 2.5.5 without changing visual size at desktop

**Checkpoint**: `npm run test -- --project=chromium` at 375px viewport passes. User Story 4 independently functional.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Finalize assets, accessibility, performance, and quality gates across all stories.

- [x] T041 [P] Create `assets/icons/weather-sprite.svg`: SVG `<symbol>` elements for each WMO condition group (clear-day, clear-night, partly-cloudy, overcast, fog, drizzle, rain, snow, thunderstorm, unknown); each symbol has `<title>` and `aria-labelledby`; update `src/models/weatherCodes.js` `iconClass` values to reference symbol IDs
- [x] T042 [P] Full WCAG 2.1 AA audit across all components: add `aria-live="polite"` to `#dashboard` for dynamic updates; add `role="status"` to loading skeletons; verify all images/icons have `aria-hidden="true"` (decorative) or `aria-label` (informative); verify colour contrast ≥ 4.5:1 for text tokens; add axe-core assertion to `tests/e2e/dashboard.spec.js`
- [x] T043 Run `npm run build`; serve `dist/` and run Lighthouse CLI or `tests/e2e/performance.spec.js` via Playwright; assert Performance score ≥ 90 and TTI ≤ 2000ms; fix any asset or cache issues blocking the score
- [x] T044 [P] Add `src/styles/base.css`: CSS reset, `box-sizing: border-box`, focus-visible ring using accent token; import in `public/index.html` before `tokens.css`
- [x] T045 Run full test suite: `npm test` (unit, 80% coverage gate) + `npm run test:integration` (real API) + `npx playwright test` (e2e); document any integration test network requirements in `quickstart.md` under "Test prerequisites"
- [x] T046 [P] Final linting pass: `npm run lint` — zero ESLint warnings; `npm run format -- --check` — zero Prettier diff; fix all violations

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 ⚠️ BLOCKS all user stories
- **Phase 3 (US1)**: Depends on Phase 2 — no dependency on US2/US3/US4
- **Phase 4 (US2)**: Depends on Phase 2 — no dependency on US1/US3/US4
- **Phase 5 (US3)**: Depends on Phase 3 (US1) — forecastPanel extends cityCard
- **Phase 6 (US4)**: Depends on Phase 3 (US1) — responsive wraps existing components
- **Phase 7 (Polish)**: Depends on all user story phases complete

### User Story Dependencies

- **US1 (P1)**: Start after Phase 2 — no story dependencies
- **US2 (P2)**: Start after Phase 2 — independent from US1 (watchlistRepository and geocodingService are separate)
- **US3 (P3)**: Start after US1 — forecastPanel is added to cityCard
- **US4 (P4)**: Start after US1 — responsive layout wraps cityCard and citySearch

### Within Each User Story

1. Write tests (marked above) → run → confirm FAIL
2. Implement model/service
3. Implement component
4. Wire into main.js
5. Write e2e test → run → confirm PASS
6. Check coverage gate

---

## Parallel Opportunities

### Phase 2 (within Foundational)

```
Parallel group A: T008, T009, T011, T013
Parallel group B (after A tests pass): T010, T012, T014
Sequential: T015, T016 (depend on localStorage env)
```

### Phase 3 (within US1)

```
Parallel: T017, T018 (unit + integration tests for weatherService)
Parallel: T020, T021 (unit tests for emptyState + cityCard)
Then: T019 (implement weatherService)
Then: T022, T023 (implement emptyState + cityCard — parallel)
Then: T024 (main.js wires them together)
Then: T025 (e2e after main.js complete)
```

### Phase 4 (within US2)

```
Parallel: T027, T028 (unit + integration tests for geocodingService)
Parallel: T030 (unit tests for citySearch)
Then: T029 (implement geocodingService)
Then: T031 (implement citySearch)
Then: T032 (wire into main.js)
Then: T033 (e2e)
```

---

## Parallel Example: User Story 1

```
# Write tests in parallel (all different files):
Task T017: tests/unit/services/weatherService.test.js
Task T018: tests/integration/weatherService.test.js
Task T020: tests/unit/components/emptyState.test.js
Task T021: tests/unit/components/cityCard.test.js

# Implement in parallel after tests written:
Task T019: src/services/weatherService.js
Task T022: src/components/emptyState.js
Task T023: src/components/cityCard.js  ← depends on T019 for types

# Wire together (sequential):
Task T024: src/main.js  ← depends on T019, T022, T023
Task T025: tests/e2e/dashboard.spec.js  ← depends on T024
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational ⚠️ CRITICAL
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: `npm test` + e2e dashboard test
5. Deploy to static host — working dashboard visible

### Incremental Delivery

1. Setup + Foundational → `npm test` passes ✅
2. US1: View Dashboard → users see weather cards (MVP)
3. US2: Manage Watchlist → users can add/remove cities
4. US3: 5-Day Forecast → users see forecast per city
5. US4: Mobile → users can use on phone
6. Polish → production-quality, Lighthouse ≥ 90

### Parallel Team Strategy

With two developers after Phase 2:
- **Dev A**: US1 (weatherService + cityCard + main.js bootstrap)
- **Dev B**: US2 (geocodingService + citySearch — watchlistRepository already done in Phase 2)

---

## Notes

- `[P]` = different files, no shared in-progress dependencies — safe to run in parallel
- `[Story]` label maps each task to its user story for traceability
- Integration tests (T018, T028) require internet access to reach Open-Meteo API — run separately with `npm run test:integration`
- Constitution mandates test-first: every test task must fail before its implementation task begins
- Commit after each phase checkpoint at minimum
- Coverage gate (≥80%) is a merge blocker per constitution — verify at T026 and again at T045
