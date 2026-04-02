import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.removeItem('weather_dashboard_watchlist'));
  await page.reload();
});

test('shows empty state on first load', async ({ page }) => {
  await expect(page.locator('.empty-state')).toBeVisible();
});

test('searching for a city shows results', async ({ page }) => {
  const input = page.locator('#city-search-input');
  await input.fill('London');
  await expect(page.locator('#city-search-results li')).toHaveCount(
    { minimum: 1 },
    { timeout: 3000 }
  );
});

test('adding a city removes empty state and shows weather card', async ({ page }) => {
  const input = page.locator('#city-search-input');
  await input.fill('London');

  const firstResult = page.locator('#city-search-results li').first();
  await expect(firstResult).toBeVisible({ timeout: 3000 });
  await firstResult.click();

  await expect(page.locator('.empty-state')).toBeHidden({ timeout: 1000 });
  await expect(page.locator('[data-city-id]')).toHaveCount(1, { timeout: 5000 });
});

test('added city persists after page reload', async ({ page }) => {
  const input = page.locator('#city-search-input');
  await input.fill('Istanbul');

  const firstResult = page.locator('#city-search-results li').first();
  await expect(firstResult).toBeVisible({ timeout: 3000 });
  await firstResult.click();
  await expect(page.locator('[data-city-id]')).toHaveCount(1, { timeout: 5000 });

  await page.reload();
  await expect(page.locator('[data-city-id]')).toHaveCount(1, { timeout: 5000 });
});

test('removing a city removes the card', async ({ page }) => {
  // Seed a city first
  await page.evaluate(() => {
    localStorage.setItem(
      'weather_dashboard_watchlist',
      JSON.stringify({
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
      })
    );
  });
  await page.reload();
  await expect(page.locator('[data-city-id]')).toHaveCount(1, { timeout: 5000 });

  await page.locator('.city-card__remove').first().click();
  await expect(page.locator('[data-city-id]')).toHaveCount(0, { timeout: 2000 });
  await expect(page.locator('.empty-state')).toBeVisible();
});

test('attempting to add duplicate city shows "already saved" indicator', async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem(
      'weather_dashboard_watchlist',
      JSON.stringify({
        version: 1,
        cities: [
          {
            id: '51.50853,-0.12574',
            name: 'London',
            region: 'England',
            country: 'United Kingdom',
            countryCode: 'GB',
            latitude: 51.50853,
            longitude: -0.12574,
            displayOrder: 0,
            addedAt: '2026-04-02T10:00:00Z',
          },
        ],
        lastModified: '2026-04-02T10:00:00Z',
      })
    );
  });
  await page.reload();

  const input = page.locator('#city-search-input');
  await input.fill('London');
  await expect(page.locator('#city-search-results li').first()).toBeVisible({ timeout: 3000 });
  await expect(page.locator('#city-search-results')).toContainText(/already saved/i);
});
