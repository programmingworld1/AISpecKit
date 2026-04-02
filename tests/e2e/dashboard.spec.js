import { test, expect } from '@playwright/test';

const SEED_CITIES = JSON.stringify({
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

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate((data) => {
    localStorage.setItem('weather_dashboard_watchlist', data);
  }, SEED_CITIES);
  await page.reload();
});

test('dashboard loads and displays city cards for saved cities', async ({ page }) => {
  await expect(page.locator('[data-city-id]')).toHaveCount(2, { timeout: 5000 });
});

test('each city card shows temperature in Celsius', async ({ page }) => {
  const cards = page.locator('[data-city-id]');
  await expect(cards).toHaveCount(2, { timeout: 5000 });

  for (const card of await cards.all()) {
    await expect(card).toContainText(/\d+°C/, { timeout: 5000 });
  }
});

test('each city card shows humidity percentage', async ({ page }) => {
  const cards = page.locator('[data-city-id]');
  await expect(cards).toHaveCount(2, { timeout: 5000 });

  for (const card of await cards.all()) {
    await expect(card).toContainText(/%/, { timeout: 5000 });
  }
});

test('each city card shows wind speed', async ({ page }) => {
  const cards = page.locator('[data-city-id]');
  await expect(cards).toHaveCount(2, { timeout: 5000 });

  for (const card of await cards.all()) {
    await expect(card).toContainText(/km\/h/, { timeout: 5000 });
  }
});

test('dashboard loads within 2 seconds', async ({ page }) => {
  const start = Date.now();
  await expect(page.locator('[data-city-id]')).toHaveCount(2, { timeout: 2000 });
  expect(Date.now() - start).toBeLessThan(2000);
});

test('shows empty state when no cities are saved', async ({ page }) => {
  await page.evaluate(() => localStorage.removeItem('weather_dashboard_watchlist'));
  await page.reload();
  await expect(page.locator('.empty-state')).toBeVisible();
  await expect(page.locator('.empty-state')).toContainText(/city|search|add/i);
});

test('no horizontal scroll at 1280px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator('[data-city-id]')).toHaveCount(2, { timeout: 5000 });

  const hasHScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(hasHScroll).toBe(false);
});
