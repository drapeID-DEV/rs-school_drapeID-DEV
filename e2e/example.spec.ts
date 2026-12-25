import { test, expect } from '@playwright/test';

test('app loads and displays the products page', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Products', level: 1 })).toBeVisible();

  await expect(page.getByRole('banner')).toBeVisible();
});
