import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  formatTemp,
  formatWind,
  formatDate,
  formatRelativeTime,
} from '../../../src/utils/formatters.js';

describe('formatTemp', () => {
  it('formats integer temperature', () => {
    expect(formatTemp(18)).toBe('18°C');
  });

  it('rounds decimal temperature', () => {
    expect(formatTemp(18.6)).toBe('19°C');
    expect(formatTemp(18.4)).toBe('18°C');
  });

  it('handles negative temperature', () => {
    expect(formatTemp(-5)).toBe('-5°C');
  });

  it('handles zero', () => {
    expect(formatTemp(0)).toBe('0°C');
  });
});

describe('formatWind', () => {
  it('includes speed in km/h', () => {
    expect(formatWind(14.2, 270)).toMatch(/14/);
    expect(formatWind(14.2, 270)).toMatch(/km\/h/);
  });

  it('includes cardinal direction W for 270 degrees', () => {
    expect(formatWind(14.2, 270)).toMatch(/W/);
  });

  it('includes cardinal direction N for 0 degrees', () => {
    expect(formatWind(10, 0)).toMatch(/N/);
  });

  it('includes cardinal direction S for 180 degrees', () => {
    expect(formatWind(10, 180)).toMatch(/S/);
  });

  it('includes cardinal direction E for 90 degrees', () => {
    expect(formatWind(10, 90)).toMatch(/E/);
  });

  it('handles calm wind (0 km/h)', () => {
    const result = formatWind(0, 0);
    expect(result).toBeTruthy();
  });
});

describe('formatDate', () => {
  it('returns a non-empty string for a valid date', () => {
    const result = formatDate('2026-04-02');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns different labels for different dates', () => {
    expect(formatDate('2026-04-02')).not.toBe(formatDate('2026-04-05'));
  });
});

describe('formatRelativeTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-02T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns "Just now" for very recent time', () => {
    const recent = new Date('2026-04-02T11:59:30Z').toISOString();
    expect(formatRelativeTime(recent)).toMatch(/just now/i);
  });

  it('returns minutes ago for time within an hour', () => {
    const tenMinsAgo = new Date('2026-04-02T11:50:00Z').toISOString();
    expect(formatRelativeTime(tenMinsAgo)).toMatch(/10 min/i);
  });

  it('returns hours ago for time more than an hour ago', () => {
    const twoHoursAgo = new Date('2026-04-02T10:00:00Z').toISOString();
    expect(formatRelativeTime(twoHoursAgo)).toMatch(/2 hr/i);
  });
});
