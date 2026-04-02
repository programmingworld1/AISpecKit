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
  ],
  lastModified: '2026-04-02T10:00:00Z',
});

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate((data) => {
    localStorage.setItem('weather_dashboard_watchlist', data);
  }, SEED);
  await page.reload();
  await expect(page.locator('[data-city-id]')).toHaveCount(1, { timeout: 5000 });
});

test('clicking forecast toggle reveals forecast panel', async ({ page }) => {
  await page.locator('[data-action="toggle-forecast"]').first().click();
  await expect(page.locator('.forecast-panel')).toBeVisible({ timeout: 2000 });
});

test('forecast panel shows exactly 5 days', async ({ page }) => {
  await page.locator('[data-action="toggle-forecast"]').first().click();
  await expect(page.locator('[data-forecast-day]')).toHaveCount(5, { timeout: 2000 });
});

test('first forecast day is labelled "Today"', async ({ page }) => {
  await page.locator('[data-action="toggle-forecast"]').first().click();
  const firstDay = page.locator('[data-forecast-day]').first();
  await expect(firstDay).toContainText('Today', { timeout: 2000 });
});

test('each forecast day shows high and low temperatures in °C', async ({ page }) => {
  await page.locator('[data-action="toggle-forecast"]').first().click();
  const days = page.locator('[data-forecast-day]');
  await expect(days).toHaveCount(5, { timeout: 2000 });

  for (const day of await days.all()) {
    await expect(day).toContainText(/\d+°C/);
  }
});

test('clicking toggle again collapses forecast panel', async ({ page }) => {
  const toggle = page.locator('[data-action="toggle-forecast"]').first();
  await toggle.click();
  await expect(page.locator('.forecast-panel')).toBeVisible({ timeout: 2000 });
  await toggle.click();
  await expect(page.locator('.city-card__forecast-container')).toBeHidden({ timeout: 1000 });
});
