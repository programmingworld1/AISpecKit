import { describe, it, expect } from 'vitest';
import { renderForecastPanel } from '../../../src/components/forecastPanel.js';

const MOCK_FORECAST = [
  {
    cityId: 'x',
    date: '2026-04-02',
    highTempCelsius: 20,
    lowTempCelsius: 12,
    conditionCode: 3,
    conditionLabel: 'Overcast',
  },
  {
    cityId: 'x',
    date: '2026-04-03',
    highTempCelsius: 22,
    lowTempCelsius: 14,
    conditionCode: 61,
    conditionLabel: 'Slight rain',
  },
  {
    cityId: 'x',
    date: '2026-04-04',
    highTempCelsius: 19,
    lowTempCelsius: 11,
    conditionCode: 80,
    conditionLabel: 'Slight rain showers',
  },
  {
    cityId: 'x',
    date: '2026-04-05',
    highTempCelsius: 17,
    lowTempCelsius: 10,
    conditionCode: 3,
    conditionLabel: 'Overcast',
  },
  {
    cityId: 'x',
    date: '2026-04-06',
    highTempCelsius: 16,
    lowTempCelsius: 9,
    conditionCode: 1,
    conditionLabel: 'Mainly clear',
  },
];

describe('renderForecastPanel', () => {
  it('returns a DOM element', () => {
    const el = renderForecastPanel(MOCK_FORECAST);
    expect(el instanceof HTMLElement).toBe(true);
  });

  it('renders exactly 5 day entries', () => {
    const el = renderForecastPanel(MOCK_FORECAST);
    const rows = el.querySelectorAll('[data-forecast-day]');
    expect(rows.length).toBe(5);
  });

  it('each day shows high and low temperatures in °C', () => {
    const el = renderForecastPanel(MOCK_FORECAST);
    const firstRow = el.querySelectorAll('[data-forecast-day]')[0];
    expect(firstRow.textContent).toMatch(/20°C/);
    expect(firstRow.textContent).toMatch(/12°C/);
  });

  it('each day shows a condition label', () => {
    const el = renderForecastPanel(MOCK_FORECAST);
    const firstRow = el.querySelectorAll('[data-forecast-day]')[0];
    expect(firstRow.textContent).toContain('Overcast');
  });

  it('renders a "Forecast unavailable" fallback for null input', () => {
    const el = renderForecastPanel(null);
    expect(el.textContent).toMatch(/unavailable/i);
  });

  it('renders a "Forecast unavailable" fallback for empty array', () => {
    const el = renderForecastPanel([]);
    expect(el.textContent).toMatch(/unavailable/i);
  });
});
