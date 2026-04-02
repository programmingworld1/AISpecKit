/**
 * Integration tests — hits the real Open-Meteo geocoding API.
 * Requires internet access. Tagged @integration.
 */
import { describe, it, expect } from 'vitest';
import { searchCities } from '../../src/services/geocodingService.js';

describe('@integration searchCities — real Open-Meteo geocoding API', () => {
  it('returns results for "Istanbul" with required fields', async () => {
    const results = await searchCities('Istanbul');
    expect(results.length).toBeGreaterThan(0);

    const istanbul = results[0];
    expect(istanbul.name).toMatch(/istanbul/i);
    expect(typeof istanbul.latitude).toBe('number');
    expect(typeof istanbul.longitude).toBe('number');
    expect(istanbul.country).toBeTruthy();
    expect(istanbul.id).toMatch(/\d+\.\d+,\d+\.\d+/);
  });

  it('returns empty array for nonsense query', async () => {
    const results = await searchCities('xyznonexistentcity12345');
    expect(results).toEqual([]);
  });

  it('includes region and country code for disambiguation', async () => {
    const results = await searchCities('London');
    expect(results.length).toBeGreaterThan(0);
    const london = results.find((r) => r.name.toLowerCase().includes('london'));
    expect(london?.countryCode).toBeTruthy();
    expect(london?.region).toBeTruthy();
  });
}, 15000);
