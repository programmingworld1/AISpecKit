import { describe, it, expect, vi } from 'vitest';
import { renderCityCard } from '../../../src/components/cityCard.js';

const CITY = {
  id: '41.01,28.96',
  name: 'Istanbul',
  region: 'Istanbul Province',
  country: 'Turkey',
  countryCode: 'TR',
  latitude: 41.01,
  longitude: 28.96,
  displayOrder: 0,
  addedAt: '2026-04-02T10:00:00Z',
};

const CONDITIONS = {
  cityId: '41.01,28.96',
  temperatureCelsius: 18.4,
  conditionCode: 3,
  conditionLabel: 'Overcast',
  humidityPercent: 62,
  windSpeedKmh: 14.2,
  windDirectionDeg: 270,
  fetchedAt: new Date().toISOString(),
};

describe('renderCityCard', () => {
  describe('with valid conditions', () => {
    it('returns a DOM element', () => {
      const el = renderCityCard(CITY, CONDITIONS, {});
      expect(el instanceof HTMLElement).toBe(true);
    });

    it('displays the city name', () => {
      const el = renderCityCard(CITY, CONDITIONS, {});
      expect(el.textContent).toContain('Istanbul');
    });

    it('displays temperature in Celsius', () => {
      const el = renderCityCard(CITY, CONDITIONS, {});
      expect(el.textContent).toMatch(/18°C|19°C/);
    });

    it('displays condition label', () => {
      const el = renderCityCard(CITY, CONDITIONS, {});
      expect(el.textContent).toContain('Overcast');
    });

    it('displays humidity percentage', () => {
      const el = renderCityCard(CITY, CONDITIONS, {});
      expect(el.textContent).toMatch(/62/);
    });

    it('displays wind speed', () => {
      const el = renderCityCard(CITY, CONDITIONS, {});
      expect(el.textContent).toMatch(/14/);
    });

    it('has accessible aria-label including city name', () => {
      const el = renderCityCard(CITY, CONDITIONS, {});
      const label =
        el.getAttribute('aria-label') ||
        el.querySelector('[aria-label]')?.getAttribute('aria-label') ||
        '';
      expect(label.toLowerCase()).toContain('istanbul');
    });

    it('calls onRemove callback when remove button clicked', () => {
      const onRemove = vi.fn();
      const el = renderCityCard(CITY, CONDITIONS, { onRemove });
      const removeBtn = el.querySelector('[data-action="remove"], .city-card__remove');
      expect(removeBtn).toBeTruthy();
      removeBtn.click();
      expect(onRemove).toHaveBeenCalledWith(CITY.id);
    });
  });

  describe('with null conditions (error state)', () => {
    it('renders error state', () => {
      const el = renderCityCard(CITY, null, {});
      expect(el.textContent).toMatch(/error|unavailable|failed/i);
    });

    it('shows a retry button in error state', () => {
      const el = renderCityCard(CITY, null, {});
      expect(el.querySelector('[data-action="retry"], .city-card__retry')).toBeTruthy();
    });
  });

  describe('stale badge', () => {
    it('shows stale badge when isStale is true', () => {
      const el = renderCityCard(CITY, CONDITIONS, { isStale: true });
      expect(el.querySelector('.city-card__stale-badge')).toBeTruthy();
    });
  });
});
