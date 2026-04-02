import { formatTemp, formatWind, formatRelativeTime } from '../utils/formatters.js';
import { getCondition } from '../models/weatherCodes.js';

/**
 * Renders a weather card for a single city.
 * @param {object} city - SavedCity
 * @param {object|null} conditions - CurrentConditions, or null for error state
 * @param {{ onRemove?: Function, onToggleForecast?: Function, isStale?: boolean }} options
 * @returns {HTMLElement}
 */
export function renderCityCard(city, conditions, { onRemove, onToggleForecast, isStale } = {}) {
  const card = document.createElement('article');
  card.className = 'city-card';
  card.dataset.cityId = city.id;
  card.setAttribute('aria-label', `Weather for ${city.name}`);

  if (conditions === null) {
    card.classList.add('city-card--error');
    card.innerHTML = `
      <div class="city-card__header">
        <h2 class="city-card__name">${escHtml(city.name)}</h2>
        <span class="city-card__region">${escHtml(city.region)}, ${escHtml(city.country)}</span>
      </div>
      <div class="city-card__error-body">
        <p class="city-card__error-msg">Weather data unavailable</p>
        <button class="city-card__retry" data-action="retry" aria-label="Retry loading weather for ${escHtml(city.name)}">
          Retry
        </button>
      </div>
      <button class="city-card__remove" data-action="remove" aria-label="Remove ${escHtml(city.name)} from dashboard">
        &times;
      </button>
    `;
  } else {
    const { label: conditionLabel, iconClass } = getCondition(conditions.conditionCode);
    const staleHtml = isStale
      ? `<span class="city-card__stale-badge" role="status">Updated ${formatRelativeTime(conditions.fetchedAt)}</span>`
      : '';

    card.innerHTML = `
      <div class="city-card__header">
        <h2 class="city-card__name">${escHtml(city.name)}</h2>
        <span class="city-card__region">${escHtml(city.region)}, ${escHtml(city.country)}</span>
        ${staleHtml}
      </div>
      <div class="city-card__body">
        <svg class="city-card__icon" aria-hidden="true" focusable="false" width="48" height="48">
          <use href="#${escHtml(iconClass)}"/>
        </svg>
        <div class="city-card__temp">${formatTemp(conditions.temperatureCelsius)}</div>
        <div class="city-card__condition">${escHtml(conditionLabel)}</div>
        <dl class="city-card__details">
          <dt>Humidity</dt><dd>${conditions.humidityPercent}%</dd>
          <dt>Wind</dt><dd>${formatWind(conditions.windSpeedKmh, conditions.windDirectionDeg)}</dd>
        </dl>
      </div>
      <div class="city-card__forecast-container" hidden></div>
      <div class="city-card__actions">
        <button class="city-card__forecast-toggle" data-action="toggle-forecast" aria-expanded="false"
          aria-label="Show forecast for ${escHtml(city.name)}">
          Forecast ▾
        </button>
        <button class="city-card__remove" data-action="remove"
          aria-label="Remove ${escHtml(city.name)} from dashboard">
          &times;
        </button>
      </div>
    `;
  }

  card.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'remove' && onRemove) onRemove(city.id);
    if (action === 'toggle-forecast' && onToggleForecast) onToggleForecast(city.id, card);
  });

  return card;
}

/**
 * Creates a loading skeleton card for a city while data is fetching.
 * @param {object} city
 * @returns {HTMLElement}
 */
export function renderCityCardSkeleton(city) {
  const card = document.createElement('article');
  card.className = 'city-card city-card--loading';
  card.dataset.cityId = city.id;
  card.setAttribute('aria-label', `Loading weather for ${city.name}`);
  card.setAttribute('aria-busy', 'true');

  card.innerHTML = `
    <div class="city-card__header">
      <h2 class="city-card__name">${escHtml(city.name)}</h2>
      <span class="city-card__region">${escHtml(city.region)}, ${escHtml(city.country)}</span>
    </div>
    <div class="city-card__skeleton" role="status" aria-label="Loading weather data">
      <div class="skeleton-line skeleton-line--temp"></div>
      <div class="skeleton-line skeleton-line--condition"></div>
      <div class="skeleton-line skeleton-line--details"></div>
    </div>
  `;

  return card;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
