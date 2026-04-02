const BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export class GeocodingFetchError extends Error {
  constructor(message, { query, statusCode, cause } = {}) {
    super(message);
    this.name = 'GeocodingFetchError';
    this.query = query ?? '';
    this.statusCode = statusCode ?? null;
    if (cause) this.cause = cause;
  }
}

/**
 * Searches for cities by name and returns up to 10 candidates.
 * @param {string} query
 * @returns {Promise<object[]>} CitySearchResult[]
 */
export async function searchCities(query) {
  const trimmed = query?.trim() ?? '';
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: '10',
    language: 'en',
    format: 'json',
  });

  const url = `${BASE_URL}?${params}`;
  let response;

  try {
    response = await fetch(url);
  } catch (err) {
    throw new GeocodingFetchError(`Network error searching for "${trimmed}"`, {
      query: trimmed,
      cause: err,
    });
  }

  if (!response.ok) {
    throw new GeocodingFetchError(`Geocoding API returned HTTP ${response.status}`, {
      query: trimmed,
      statusCode: response.status,
    });
  }

  const data = await response.json();
  if (!Array.isArray(data.results) || data.results.length === 0) return [];

  return data.results.map(mapResult);
}

function mapResult(r) {
  return {
    id: `${r.latitude},${r.longitude}`,
    name: r.name,
    region: r.admin1 ?? '',
    country: r.country ?? '',
    countryCode: r.country_code ?? '',
    latitude: r.latitude,
    longitude: r.longitude,
  };
}
