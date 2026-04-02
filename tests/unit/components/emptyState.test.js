import { describe, it, expect } from 'vitest';
import { renderEmptyState } from '../../../src/components/emptyState.js';

describe('renderEmptyState', () => {
  it('returns a DOM element', () => {
    const el = renderEmptyState();
    expect(el instanceof HTMLElement).toBe(true);
  });

  it('contains a heading', () => {
    const el = renderEmptyState();
    expect(el.querySelector('h2, h3, [role="heading"]')).toBeTruthy();
  });

  it('contains a call-to-action prompt', () => {
    const el = renderEmptyState();
    expect(el.textContent).toMatch(/city|search|add/i);
  });

  it('has role="status" for screen reader announcement', () => {
    const el = renderEmptyState();
    const hasRole =
      el.getAttribute('role') === 'status' || el.querySelector('[role="status"]') !== null;
    expect(hasRole).toBe(true);
  });
});
