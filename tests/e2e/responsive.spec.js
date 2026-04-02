import { test, expect } from '@playwright/test';

const SEED = JSON.stringify({
  version: 1,
  cities: [
    {
      id: '41.01384,28.94966',
      name: 'Istanbul',
      region: 'Istanbul Province',
      country: 'Turkey',
      countryCode: 'TR',
      latitude: 41.01384,
      longitude: 28.94966,
      displayOrder: 0,
      addedAt: '2026-04-02T10:00:00Z',
    },
    {
      id: '51.50853,-0.12574',
      name: 'London',
      region: 'England',
      country: 'United Kingdom',
      countryCode: 'GB',
      latitude: 51.50853,
      longitude: -0.12574,
      displayOrder: 1,
      addedAt: '2026-04-02T10:01:00Z',
    },
  ],
  lastModified: '2026-04-02T10:01:00Z',
});

const VIEWPORTS = [
  { width: 375, height: 667, name: 'Mobile (375px)' },
  { width: 768, height: 1024, name: 'Tablet (768px)' },
  { width: 1280, height: 800, name: 'Desktop (1280px)' },
  { width: 1920, height: 1080, name: 'Wide (1920px)' },
];

for (const viewport of VIEWPORTS) {
  test(`no horizontal scroll at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    await page.evaluate((data) => localStorage.setItem('weather_dashboard_watchlist', data), SEED);
    await page.reload();

    await expect(page.locator('[data-city-id]')).toHaveCount(2, { timeout: 5000 });

    const hasHScroll = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHScroll).toBe(false);
  });

  test(`city cards are visible at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    await page.evaluate((data) => localStorage.setItem('weather_dashboard_watchlist', data), SEED);
    await page.reload();

    const cards = page.locator('[data-city-id]');
    await expect(cards).toHaveCount(2, { timeout: 5000 });
    for (const card of await cards.all()) {
      await expect(card).toBeVisible();
    }
  });
}

test('search input is visible and usable on mobile (375px)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await expect(page.locator('#city-search-input')).toBeVisible();
  await page.locator('#city-search-input').click();
  await page.locator('#city-search-input').fill('London');
  await expect(page.locator('#city-search-input')).toHaveValue('London');
});
