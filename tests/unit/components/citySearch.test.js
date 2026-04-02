import { describe, it, expect, vi } from 'vitest';
import { renderCitySearch } from '../../../src/components/citySearch.js';

const MOCK_RESULT = {
  id: '51.51,-0.13',
  name: 'London',
  region: 'England',
  country: 'United Kingdom',
  countryCode: 'GB',
  latitude: 51.51,
  longitude: -0.13,
};

describe('renderCitySearch', () => {
  it('returns a DOM element', () => {
    const el = renderCitySearch({ onCityAdd: vi.fn(), getSavedCityIds: () => [] });
    expect(el instanceof HTMLElement).toBe(true);
  });

  it('contains a search input', () => {
    const el = renderCitySearch({ onCityAdd: vi.fn(), getSavedCityIds: () => [] });
    expect(el.querySelector('input[type="search"], input[type="text"]')).toBeTruthy();
  });

  it('input has an accessible aria-label', () => {
    const el = renderCitySearch({ onCityAdd: vi.fn(), getSavedCityIds: () => [] });
    const input = el.querySelector('input');
    const hasLabel =
      input?.getAttribute('aria-label') ||
      input?.getAttribute('aria-labelledby') ||
      el.querySelector('label');
    expect(hasLabel).toBeTruthy();
  });

  it('calls onCityAdd when a result is selected', () => {
    const onCityAdd = vi.fn();
    const el = renderCitySearch({ onCityAdd, getSavedCityIds: () => [] });
    // Simulate rendering results and clicking one
    el._renderResults([MOCK_RESULT]);
    const resultBtn = el.querySelector('[data-city-id]');
    expect(resultBtn).toBeTruthy();
    resultBtn.click();
    expect(onCityAdd).toHaveBeenCalledWith(MOCK_RESULT);
  });

  it('shows "No cities found" when results are empty', () => {
    const el = renderCitySearch({ onCityAdd: vi.fn(), getSavedCityIds: () => [] });
    el._renderResults([]);
    expect(el.textContent).toMatch(/no cities found/i);
  });

  it('shows "Already saved" for cities in the saved list', () => {
    const onCityAdd = vi.fn();
    const el = renderCitySearch({
      onCityAdd,
      getSavedCityIds: () => [MOCK_RESULT.id],
    });
    el._renderResults([MOCK_RESULT]);
    expect(el.textContent).toMatch(/already saved/i);
  });

  it('does not call onCityAdd when clicking an already-saved result', () => {
    const onCityAdd = vi.fn();
    const el = renderCitySearch({
      onCityAdd,
      getSavedCityIds: () => [MOCK_RESULT.id],
    });
    el._renderResults([MOCK_RESULT]);
    const resultBtn = el.querySelector('[data-city-id]');
    resultBtn?.click();
    expect(onCityAdd).not.toHaveBeenCalled();
  });
});
