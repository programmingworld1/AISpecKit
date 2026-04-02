import { WatchlistRepository, DuplicateCityError } from './services/watchlistRepository.js';
import { fetchWeather } from './services/weatherService.js';
import { WeatherCache } from './utils/cache.js';
import { renderCityCard, renderCityCardSkeleton } from './components/cityCard.js';
import { renderEmptyState } from './components/emptyState.js';
import { renderCitySearch } from './components/citySearch.js';
import { renderForecastPanel } from './components/forecastPanel.js';

const repo = new WatchlistRepository();
const cache = new WeatherCache();
cache.restoreFromStorage();

const dashboard = document.getElementById('dashboard');
const searchRegion = document.getElementById('search-region');

function showEmptyState() {
  if (!dashboard.querySelector('.empty-state')) {
    dashboard.appendChild(renderEmptyState());
  }
}

function hideEmptyState() {
  dashboard.querySelector('.empty-state')?.remove();
}

async function loadCityWeather(city) {
  // Replace or add skeleton
  const existing = dashboard.querySelector(`[data-city-id="${city.id}"]`);
  const skeleton = renderCityCardSkeleton(city);

  if (existing) {
    existing.replaceWith(skeleton);
  } else {
    dashboard.appendChild(skeleton);
  }

  try {
    let weatherData;
    if (cache.isFresh(city.id)) {
      weatherData = { current: cache.get(city.id).current, forecast: cache.get(city.id).forecast };
    } else {
      weatherData = await fetchWeather(city);
      cache.set(city.id, weatherData);
      cache.snapshotToStorage();
    }

    const isStale = cache.isStale(city.id);
    const card = renderCityCard(city, weatherData.current, {
      isStale,
      onRemove: handleRemoveCity,
      onToggleForecast: (cityId, cardEl) =>
        handleToggleForecast(cityId, cardEl, weatherData.forecast),
    });

    skeleton.replaceWith(card);
  } catch {
    const errorCard = renderCityCard(city, null, { onRemove: handleRemoveCity });
    skeleton.replaceWith(errorCard);
  }
}

function handleRemoveCity(cityId) {
  try {
    repo.remove(cityId);
  } catch {
    // City not found — still remove from DOM
  }
  dashboard.querySelector(`[data-city-id="${cityId}"]`)?.remove();

  if (repo.getAll().length === 0) showEmptyState();
}

function handleToggleForecast(cityId, cardEl, forecast) {
  const container = cardEl.querySelector('.city-card__forecast-container');
  const toggleBtn = cardEl.querySelector('[data-action="toggle-forecast"]');
  if (!container) return;

  const isOpen = !container.hidden;
  if (isOpen) {
    container.hidden = true;
    container.innerHTML = '';
    toggleBtn?.setAttribute('aria-expanded', 'false');
    if (toggleBtn) toggleBtn.textContent = 'Forecast ▾';
  } else {
    const panel = renderForecastPanel(forecast);
    container.appendChild(panel);
    container.hidden = false;
    toggleBtn?.setAttribute('aria-expanded', 'true');
    if (toggleBtn) toggleBtn.textContent = 'Forecast ▴';
  }
}

async function handleAddCity(citySearchResult) {
  try {
    repo.add(citySearchResult);
  } catch (err) {
    if (err instanceof DuplicateCityError) return;
    throw err;
  }

  hideEmptyState();
  await loadCityWeather(citySearchResult);
}

async function init() {
  // Mount city search
  const searchWidget = renderCitySearch({
    onCityAdd: handleAddCity,
    getSavedCityIds: () => repo.getAll().map((c) => c.id),
  });
  searchRegion.appendChild(searchWidget);

  // Load watchlist
  const cities = repo.getAll();
  if (cities.length === 0) {
    showEmptyState();
    return;
  }

  await Promise.all(cities.map(loadCityWeather));
}

document.addEventListener('DOMContentLoaded', () => {
  init();
});
