import { searchCities } from '../services/geocodingService.js';

const DEBOUNCE_MS = 300;

/**
 * Renders the city search widget.
 * @param {{ onCityAdd: Function, getSavedCityIds: Function }} options
 * @returns {HTMLElement} with ._renderResults(results) exposed for testing
 */
export function renderCitySearch({ onCityAdd, getSavedCityIds }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'city-search';

  wrapper.innerHTML = `
    <label class="city-search__label" for="city-search-input">Search cities</label>
    <div class="city-search__input-row">
      <input
        id="city-search-input"
        class="city-search__input"
        type="search"
        placeholder="Search for a city…"
        aria-label="Search for a city to add"
        aria-autocomplete="list"
        aria-controls="city-search-results"
        autocomplete="off"
      />
    </div>
    <ul
      id="city-search-results"
      class="city-search__results"
      role="listbox"
      aria-label="City search results"
      aria-live="polite"
      hidden
    ></ul>
  `;

  const input = wrapper.querySelector('#city-search-input');
  const resultsList = wrapper.querySelector('#city-search-results');
  let debounceTimer = null;

  function renderResults(results) {
    resultsList.innerHTML = '';

    if (results.length === 0) {
      const item = document.createElement('li');
      item.className = 'city-search__no-results';
      item.textContent = 'No cities found';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-disabled', 'true');
      resultsList.appendChild(item);
      resultsList.hidden = false;
      return;
    }

    const savedIds = getSavedCityIds();

    results.forEach((city) => {
      const isSaved = savedIds.includes(city.id);
      const li = document.createElement('li');
      li.className = `city-search__result${isSaved ? ' city-search__result--saved' : ''}`;
      li.setAttribute('role', 'option');
      li.dataset.cityId = city.id;

      const label = `${city.name}, ${city.region ? city.region + ', ' : ''}${city.country}`;
      li.innerHTML = `
        <span class="city-search__result-name">${escHtml(label)}</span>
        ${isSaved ? '<span class="city-search__already-saved">Already saved</span>' : ''}
      `;

      if (!isSaved) {
        li.setAttribute('tabindex', '0');
        li.addEventListener('click', () => {
          onCityAdd(city);
          input.value = '';
          resultsList.hidden = true;
          resultsList.innerHTML = '';
        });
        li.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            li.click();
          }
        });
      }

      resultsList.appendChild(li);
    });

    resultsList.hidden = false;
  }

  // Expose for testing
  wrapper._renderResults = renderResults;

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const query = input.value.trim();

    if (query.length < 2) {
      resultsList.hidden = true;
      resultsList.innerHTML = '';
      return;
    }

    debounceTimer = setTimeout(async () => {
      try {
        const results = await searchCities(query);
        renderResults(results);
      } catch {
        resultsList.innerHTML = '';
        const item = document.createElement('li');
        item.className = 'city-search__error';
        item.textContent = 'Search unavailable. Please try again.';
        item.setAttribute('role', 'option');
        resultsList.appendChild(item);
        resultsList.hidden = false;
      }
    }, DEBOUNCE_MS);
  });

  // Close results on outside click
  document.addEventListener('click', (e) => {
    if (!wrapper.contains(e.target)) {
      resultsList.hidden = true;
    }
  });

  return wrapper;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
