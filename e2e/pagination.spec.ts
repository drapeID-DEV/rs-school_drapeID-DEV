import test, { expect } from '@playwright/test';
import { mockPaginationApi } from './helpers/mock-api';

test.describe('Pagination', () => {
  test.beforeEach(async ({ page }) => {
    await mockPaginationApi(page);
    await page.goto('characters?page=1');
  });

  test('navigates between pages and synchronizes the URL', async ({ page }) => {
    const previousButton = page.getByRole('button', {
      name: 'Previous',
    });

    const nextButton = page.getByRole('button', {
      name: 'Next',
    });

    await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();

    await expect(previousButton).toBeDisabled();
    await expect(nextButton).toBeEnabled();

    await expect(page.getByText('Page 1 of 2')).toBeVisible();

    await nextButton.click();

    await expect(page).toHaveURL(/\/characters\?page=2$/);

    await expect(page.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).not.toBeVisible();

    await expect(page.getByText('Page 2 of 2')).toBeVisible();
    await expect(previousButton).toBeEnabled();
    await expect(nextButton).toBeDisabled();

    await previousButton.click();

    await expect(page).toHaveURL(/\/characters\?page=1$/);

    await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();

    await expect(previousButton).toBeDisabled();
  });
});
