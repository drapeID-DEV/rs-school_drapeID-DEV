import { test, expect } from '@playwright/test';

const API_URL = 'https://fakestoreapi.com/products';

const mockProducts = [
  {
    id: 1,
    title: 'Backpack',
    price: 50,
    description: 'Test backpack',
    category: 'accessories',
    image: 'backpack.png',
  },
  {
    id: 2,
    title: 'T-shirt',
    price: 20,
    description: 'Test T-shirt',
    category: 'clothing',
    image: 'tshirt.png',
  },
];

test.beforeEach(async ({ page }) => {
  await page.route(API_URL, async (route) => {
    await route.fulfill({
      status: 200,
      json: mockProducts,
    });
  });

  await page.goto('/');
});

test('adds, updates and removes a cart item', async ({ page }) => {
  const product = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'Backpack', exact: true }),
  });

  await product.getByRole('button', { name: /add to cart/i }).click();

  const cartButton = page.getByRole('button', { name: /^cart\b/i });

  await expect(cartButton).toContainText('1');
  await cartButton.click();

  const cart = page.getByRole('dialog');

  await expect(cart.getByText('Backpack', { exact: true })).toBeVisible();

  await cart
    .getByRole('button', {
      name: /increase quantity of backpack/i,
    })
    .click();

  await expect(cartButton).toContainText('2');
  await expect(cart.locator('.cart-summary')).toContainText('$100.00');

  await cart
    .getByRole('button', {
      name: /decrease quantity of backpack/i,
    })
    .click();

  await expect(cartButton).toContainText('1');
  await expect(cart.locator('.cart-summary')).toContainText('$50.00');

  await cart
    .getByRole('button', {
      name: /remove backpack/i,
    })
    .click();

  await expect(cart.getByText('Your cart is empty')).toBeVisible();
  await expect(cartButton).toContainText('0');
});

test('persists cart after page reload', async ({ page }) => {
  const product = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'Backpack', exact: true }),
  });

  await product.getByRole('button', { name: /add to cart/i }).click();

  await page.reload();

  const cartButton = page.getByRole('button', { name: /^cart\b/i });

  await expect(cartButton).toContainText('1');
  await cartButton.click();

  const cart = page.getByRole('dialog');

  await expect(cart.getByText('Backpack', { exact: true })).toBeVisible();
  await expect(cart.locator('.cart-summary')).toContainText('$50.00');
});

test('switches between light and dark themes', async ({ page }) => {
  const html = page.locator('html');

  await expect(html).toHaveAttribute('data-theme', 'light');

  await page
    .getByRole('button', {
      name: /switch to dark theme/i,
    })
    .click();

  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page
    .getByRole('button', {
      name: /switch to light theme/i,
    })
    .click();

  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('preserves saved cart when products fail to load', async ({ page }) => {
  const product = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'Backpack', exact: true }),
  });

  await product.getByRole('button', { name: /add to cart/i }).click();

  await page.unroute(API_URL);

  await page.route(API_URL, async (route) => {
    await route.fulfill({ status: 500 });
  });

  await page.reload();

  const cartButton = page.getByRole('button', { name: /^cart\b/i });

  await expect(cartButton).toContainText('1');
  await cartButton.click();

  const cart = page.getByRole('dialog');

  await expect(cart.getByRole('alert')).toBeVisible();
  await expect(cart.getByText('Your cart is empty')).not.toBeVisible();
  await expect(cart.locator('.cart-summary')).not.toBeVisible();
});
