/**
 * Formatting helpers for temperature, wind, dates, and relative time.
 */

/**
 * Formats a Celsius temperature for display.
 * @param {number} celsius
 * @returns {string}
 */
export function formatTemp(celsius) {
  return `${Math.round(celsius)}°C`;
}

const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

/**
 * Formats wind speed and direction.
 * @param {number} speedKmh
 * @param {number} directionDeg - degrees 0–360
 * @returns {string}
 */
export function formatWind(speedKmh, directionDeg) {
  const index = Math.round((((directionDeg % 360) + 360) % 360) / 45) % 8;
  const cardinal = DIRECTIONS[index];
  return `${Math.round(speedKmh)} km/h ${cardinal}`;
}

/**
 * Formats an ISO date string to a short weekday label.
 * Today → "Today", tomorrow → "Tomorrow", otherwise the weekday name.
 * @param {string} isoDate - YYYY-MM-DD
 * @returns {string}
 */
export function formatDate(isoDate) {
  const date = new Date(`${isoDate}T12:00:00Z`);
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const tomorrowDate = new Date(today);
  tomorrowDate.setUTCDate(tomorrowDate.getUTCDate() + 1);
  const tomorrowStr = tomorrowDate.toISOString().slice(0, 10);

  if (isoDate === todayStr) return 'Today';
  if (isoDate === tomorrowStr) return 'Tomorrow';

  return date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

/**
 * Formats an ISO datetime string as a relative time label.
 * @param {string} isoDatetime
 * @returns {string}
 */
export function formatRelativeTime(isoDatetime) {
  const diffMs = Date.now() - new Date(isoDatetime).getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  return `${diffHr} hr ago`;
}
