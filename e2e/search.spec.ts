import { test, expect } from '@playwright/test';
import { mockPaginationApi } from './helpers/mock-api';

test.describe('Search', () => {
  test.beforeEach(async ({ page }) => {
    await mockPaginationApi(page);
    await page.goto('characters?page=2');
  });

  test('filters characters on submission and resets pagination', async ({ page }) => {
    const searchInput = page.getByRole('searchbox', {
      name: 'Search characters',
    });

    const searchButton = page.getByRole('button', {
      name: 'Search',
    });

    const rickHeading = page.getByRole('heading', {
      name: 'Rick Sanchez',
    });

    const mortyHeading = page.getByRole('heading', {
      name: 'Morty Smith',
    });

    await expect(mortyHeading).toBeVisible();
    await expect(page.getByText('Page 2 of 2')).toBeVisible();

    await searchInput.fill('Rick');

    await expect(page).toHaveURL(/\/characters\?page=2$/);
    await expect(mortyHeading).toBeVisible();
    await expect(rickHeading).not.toBeVisible();

    await searchButton.click();

    await expect(page).toHaveURL(/\/characters\?page=1&search=Rick$/);

    await expect(rickHeading).toBeVisible();
    await expect(mortyHeading).not.toBeVisible();
    await expect(searchInput).toHaveValue('Rick');

    await expect(page.getByRole('navigation', { name: 'Pagination' })).not.toBeVisible();

    await searchInput.clear();
    await searchButton.click();

    await expect(page).toHaveURL(/\/characters\?page=1$/);

    await expect(rickHeading).toBeVisible();
    await expect(searchInput).toHaveValue('');
    await expect(page.getByText('Page 1 of 2')).toBeVisible();
  });
});
