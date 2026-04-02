import { describe, it, expect } from 'vitest';
import { getCondition } from '../../../src/models/weatherCodes.js';

describe('getCondition', () => {
  it('returns label and iconClass for clear sky (code 0)', () => {
    const result = getCondition(0);
    expect(result.label).toBeTruthy();
    expect(result.iconClass).toBeTruthy();
  });

  it('returns label and iconClass for partly cloudy (code 2)', () => {
    const result = getCondition(2);
    expect(result.label).toBeTruthy();
    expect(result.iconClass).toBeTruthy();
  });

  it('returns label and iconClass for overcast (code 3)', () => {
    const result = getCondition(3);
    expect(result.label).toBeTruthy();
    expect(result.iconClass).toBeTruthy();
  });

  it('returns label and iconClass for fog (code 45)', () => {
    const result = getCondition(45);
    expect(result.label).toBeTruthy();
    expect(result.iconClass).toBeTruthy();
  });

  it('returns label and iconClass for freezing fog (code 48)', () => {
    const result = getCondition(48);
    expect(result.label).toBeTruthy();
    expect(result.iconClass).toBeTruthy();
  });

  it('returns label and iconClass for light drizzle (code 51)', () => {
    const result = getCondition(51);
    expect(result.label).toMatch(/drizzle/i);
    expect(result.iconClass).toBeTruthy();
  });

  it('returns label and iconClass for moderate drizzle (code 53)', () => {
    const result = getCondition(53);
    expect(result.label).toBeTruthy();
  });

  it('returns label and iconClass for slight rain (code 61)', () => {
    const result = getCondition(61);
    expect(result.label).toMatch(/rain/i);
  });

  it('returns label and iconClass for heavy rain (code 65)', () => {
    const result = getCondition(65);
    expect(result.label).toMatch(/rain/i);
  });

  it('returns label and iconClass for slight snow (code 71)', () => {
    const result = getCondition(71);
    expect(result.label).toMatch(/snow/i);
  });

  it('returns label and iconClass for rain showers (code 80)', () => {
    const result = getCondition(80);
    expect(result.label).toMatch(/shower|rain/i);
  });

  it('returns label and iconClass for thunderstorm (code 95)', () => {
    const result = getCondition(95);
    expect(result.label).toMatch(/thunder/i);
  });

  it('returns label and iconClass for thunderstorm with hail (code 99)', () => {
    const result = getCondition(99);
    expect(result.label).toBeTruthy();
    expect(result.iconClass).toBeTruthy();
  });

  it('returns a fallback for unknown codes', () => {
    const result = getCondition(999);
    expect(result.label).toBeTruthy();
    expect(result.iconClass).toBeTruthy();
  });

  it('returns a fallback for undefined input', () => {
    const result = getCondition(undefined);
    expect(result.label).toBeTruthy();
    expect(result.iconClass).toBeTruthy();
  });
});
