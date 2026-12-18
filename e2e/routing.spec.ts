import { test, expect } from '@playwright/test';
import { mockPaginationApi } from './helpers/mock-api';

test.describe('Routing', () => {
  test('displays the 404 page and navigates back to the catalog', async ({ page }) => {
    await mockPaginationApi(page);

    await page.goto('unknown-page');

    await expect(
      page.getByRole('heading', {
        name: 'Page not found',
        level: 1,
      }),
    ).toBeVisible();

    const backLink = page.getByRole('link', {
      name: 'Back to characters',
    });

    await expect(backLink).toBeVisible();

    await backLink.click();

    await expect(page).toHaveURL(/\/characters\?page=1$/);

    await expect(
      page.getByRole('heading', {
        name: 'Characters',
        level: 1,
      }),
    ).toBeVisible();

    await expect(
      page.getByRole('heading', {
        name: 'Rick Sanchez',
      }),
    ).toBeVisible();

    await expect(
      page.getByRole('heading', {
        name: 'Page not found',
      }),
    ).not.toBeVisible();
  });
});
