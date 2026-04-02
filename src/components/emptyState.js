/**
 * Renders the empty dashboard state shown when no cities are saved.
 * @returns {HTMLElement}
 */
export function renderEmptyState() {
  const el = document.createElement('div');
  el.className = 'empty-state';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-label', 'No cities added yet');

  el.innerHTML = `
    <div class="empty-state__icon" aria-hidden="true">🌤</div>
    <h2 class="empty-state__heading">No cities yet</h2>
    <p class="empty-state__message">Search for a city above to get started.</p>
  `;

  return el;
}
