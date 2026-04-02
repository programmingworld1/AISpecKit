import { formatTemp, formatDate } from '../utils/formatters.js';
import { getCondition } from '../models/weatherCodes.js';

/**
 * Renders a 5-day forecast panel for a city.
 * @param {object[]|null} forecast - DailyForecast[]
 * @returns {HTMLElement}
 */
export function renderForecastPanel(forecast) {
  const panel = document.createElement('div');
  panel.className = 'forecast-panel';
  panel.setAttribute('aria-label', '5-day weather forecast');

  if (!forecast || forecast.length === 0) {
    panel.innerHTML = `<p class="forecast-panel__unavailable">Forecast unavailable</p>`;
    return panel;
  }

  const days = forecast.slice(0, 5);
  const list = document.createElement('ul');
  list.className = 'forecast-panel__list';

  days.forEach((day, index) => {
    const { iconClass } = getCondition(day.conditionCode);
    const dateLabel = index === 0 ? 'Today' : formatDate(day.date);

    const li = document.createElement('li');
    li.className = 'forecast-panel__day';
    li.dataset.forecastDay = day.date;

    li.innerHTML = `
      <span class="forecast-panel__date">${escHtml(dateLabel)}</span>
      <svg class="forecast-panel__icon" aria-hidden="true" focusable="false" width="20" height="20">
        <use href="#${escHtml(iconClass)}"/>
      </svg>
      <span class="forecast-panel__condition">${escHtml(day.conditionLabel)}</span>
      <span class="forecast-panel__temps">
        <span class="forecast-panel__high" aria-label="High">${formatTemp(day.highTempCelsius)}</span>
        <span class="forecast-panel__separator" aria-hidden="true">/</span>
        <span class="forecast-panel__low" aria-label="Low">${formatTemp(day.lowTempCelsius)}</span>
      </span>
    `;

    list.appendChild(li);
  });

  panel.appendChild(list);
  return panel;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
