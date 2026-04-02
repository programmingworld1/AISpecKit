import { getCondition } from '../models/weatherCodes.js';

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';

export class WeatherFetchError extends Error {
  constructor(message, { cityId, statusCode, cause } = {}) {
    super(message);
    this.name = 'WeatherFetchError';
    this.cityId = cityId ?? null;
    this.statusCode = statusCode ?? null;
    if (cause) this.cause = cause;
  }
}

export class WeatherParseError extends Error {
  constructor(message, { cityId } = {}) {
    super(message);
    this.name = 'WeatherParseError';
    this.cityId = cityId ?? null;
  }
}

/**
 * Fetches current conditions and 5-day forecast for a city from Open-Meteo.
 * @param {object} city - SavedCity or CitySearchResult with latitude/longitude/id
 * @returns {Promise<{ current: object, forecast: object[], fetchedAt: string }>}
 */
export async function fetchWeather(city) {
  const params = new URLSearchParams({
    latitude: city.latitude,
    longitude: city.longitude,
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code',
    daily: 'temperature_2m_max,temperature_2m_min,weather_code',
    forecast_days: '5',
    timezone: 'auto',
  });

  const url = `${BASE_URL}?${params}`;
  let response;

  try {
    response = await fetch(url);
  } catch (err) {
    throw new WeatherFetchError(`Network error fetching weather for city ${city.id}`, {
      cityId: city.id,
      cause: err,
    });
  }

  if (!response.ok) {
    throw new WeatherFetchError(
      `Weather API returned HTTP ${response.status} for city ${city.id}`,
      { cityId: city.id, statusCode: response.status }
    );
  }

  let data;
  try {
    data = await response.json();
  } catch (_err) {
    throw new WeatherParseError(`Failed to parse weather response for city ${city.id}`, {
      cityId: city.id,
    });
  }

  try {
    return mapResponse(city.id, data);
  } catch (err) {
    throw new WeatherParseError(
      `Unexpected weather response shape for city ${city.id}: ${err.message}`,
      { cityId: city.id }
    );
  }
}

function mapResponse(cityId, data) {
  const c = data.current;
  const d = data.daily;

  if (!c || !d || !Array.isArray(d.time)) {
    throw new Error('Missing expected fields');
  }

  const conditionCode = c.weather_code;
  const { label: conditionLabel } = getCondition(conditionCode);

  const current = {
    cityId,
    temperatureCelsius: c.temperature_2m,
    conditionCode,
    conditionLabel,
    humidityPercent: c.relative_humidity_2m,
    windSpeedKmh: c.wind_speed_10m,
    windDirectionDeg: c.wind_direction_10m,
    fetchedAt: new Date().toISOString(),
  };

  const forecast = d.time.map((date, i) => {
    const code = d.weather_code[i];
    return {
      cityId,
      date,
      highTempCelsius: d.temperature_2m_max[i],
      lowTempCelsius: d.temperature_2m_min[i],
      conditionCode: code,
      conditionLabel: getCondition(code).label,
    };
  });

  return { current, forecast, fetchedAt: current.fetchedAt };
}
