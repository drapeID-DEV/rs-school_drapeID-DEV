import { test, expect } from '@playwright/test';
import { mockPaginationApi, mockCharacterDetailsApi } from './helpers/mock-api';

test.describe('Character details', () => {
  test.beforeEach(async ({ page }) => {
    await mockPaginationApi(page);
    await mockCharacterDetailsApi(page);

    await page.goto('characters?page=2&search=i');
  });

  test('opens and closes character details while preserving URL parameters', async ({ page }) => {
    const detailsPanel = page.getByRole('region', {
      name: 'Character details',
    });

    await expect(
      page.getByRole('heading', {
        name: 'Morty Smith',
        level: 2,
      }),
    ).toBeVisible();

    await expect(detailsPanel.getByText('Select a character')).toBeVisible();

    await page
      .getByRole('link', {
        name: 'View details',
      })
      .click();

    await expect(page).toHaveURL(/\/characters\/2\?page=2&search=i$/);

    await expect(
      detailsPanel.getByRole('heading', {
        name: 'Morty Smith',
      }),
    ).toBeVisible();

    await expect(
      detailsPanel.getByRole('img', {
        name: 'Morty Smith',
      }),
    ).toBeVisible();

    await detailsPanel
      .getByRole('link', {
        name: 'Close character details',
      })
      .click();

    await expect(page).toHaveURL(/\/characters\?page=2&search=i$/);

    await expect(detailsPanel.getByText('Select a character')).toBeVisible();

    await expect(page.getByText('Page 2 of 2')).toBeVisible();

    await expect(
      page.getByRole('searchbox', {
        name: 'Search characters',
      }),
    ).toHaveValue('i');

    await expect(
      page.getByRole('heading', {
        name: 'Morty Smith',
        level: 2,
      }),
    ).toBeVisible();
  });
});
