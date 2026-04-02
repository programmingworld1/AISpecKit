/**
 * Maps WMO Weather Interpretation Codes to human-readable labels and icon class names.
 * WMO code reference: https://open-meteo.com/en/docs#weathervariables
 */

const CODE_MAP = {
  0: { label: 'Clear sky', iconClass: 'icon-clear' },
  1: { label: 'Mainly clear', iconClass: 'icon-mainly-clear' },
  2: { label: 'Partly cloudy', iconClass: 'icon-partly-cloudy' },
  3: { label: 'Overcast', iconClass: 'icon-overcast' },
  45: { label: 'Fog', iconClass: 'icon-fog' },
  48: { label: 'Icy fog', iconClass: 'icon-fog' },
  51: { label: 'Light drizzle', iconClass: 'icon-drizzle' },
  53: { label: 'Moderate drizzle', iconClass: 'icon-drizzle' },
  55: { label: 'Dense drizzle', iconClass: 'icon-drizzle' },
  56: { label: 'Light freezing drizzle', iconClass: 'icon-drizzle' },
  57: { label: 'Heavy freezing drizzle', iconClass: 'icon-drizzle' },
  61: { label: 'Slight rain', iconClass: 'icon-rain' },
  63: { label: 'Moderate rain', iconClass: 'icon-rain' },
  65: { label: 'Heavy rain', iconClass: 'icon-rain' },
  66: { label: 'Light freezing rain', iconClass: 'icon-rain' },
  67: { label: 'Heavy freezing rain', iconClass: 'icon-rain' },
  71: { label: 'Slight snowfall', iconClass: 'icon-snow' },
  73: { label: 'Moderate snowfall', iconClass: 'icon-snow' },
  75: { label: 'Heavy snowfall', iconClass: 'icon-snow' },
  77: { label: 'Snow grains', iconClass: 'icon-snow' },
  80: { label: 'Slight rain showers', iconClass: 'icon-showers' },
  81: { label: 'Moderate rain showers', iconClass: 'icon-showers' },
  82: { label: 'Violent rain showers', iconClass: 'icon-showers' },
  85: { label: 'Slight snow showers', iconClass: 'icon-snow' },
  86: { label: 'Heavy snow showers', iconClass: 'icon-snow' },
  95: { label: 'Thunderstorm', iconClass: 'icon-thunderstorm' },
  96: { label: 'Thunderstorm with hail', iconClass: 'icon-thunderstorm' },
  99: { label: 'Thunderstorm with heavy hail', iconClass: 'icon-thunderstorm' },
};

const FALLBACK = { label: 'Unknown', iconClass: 'icon-unknown' };

/**
 * Returns the condition label and icon class for a given WMO weather code.
 * @param {number} code - WMO weather interpretation code
 * @returns {{ label: string, iconClass: string }}
 */
export function getCondition(code) {
  return CODE_MAP[code] ?? FALLBACK;
}
