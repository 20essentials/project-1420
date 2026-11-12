import { expect, test } from '@playwright/test';

test('timed morph page advances through its colored models', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Site pages' }).getByRole('link', {
    name: 'Timed Morph',
    exact: true
  }).click();

  await expect(page).toHaveURL(/\/timed-morph\/?$/);
  await expect(page.getByRole('heading', { name: 'Form, in flux.' })).toBeVisible();
  await expect(page.locator('.timed-morph__active')).toHaveText('Sphere');
  await expect(page.locator('.timed-morph__sequence li[aria-current="step"]')).toHaveText(
    'Sphere'
  );

  await expect(page.locator('.timed-morph__sequence li')).toHaveText([
    'Sphere',
    'Torus',
    'Crystal',
    'Bloom',
    'Cone',
    'Cylinder',
    'Knot',
    'Heart',
    'Star'
  ]);
  await page.waitForTimeout(6200);
  await expect(page.locator('.timed-morph__active')).toHaveText('Sphere');
  await expect(page.locator('.timed-morph__active')).toHaveText('Torus', {
    timeout: 5000
  });
  await expect(page.locator('.timed-morph__sequence li[aria-current="step"]')).toHaveText(
    'Torus'
  );

  const documentHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const viewportHeight = await page.evaluate(() => window.innerHeight);
  expect(documentHeight).toBe(viewportHeight);
});

test('immersive timed morph page shows only vivid particles on black', async ({ page }) => {
  await page.goto('/timed-morph-particles');

  const scene = page.locator('.timed-morph--immersive');
  await expect(scene).toBeVisible();
  await expect(scene.locator('canvas')).toBeAttached();
  await expect(scene).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(scene).not.toContainText(/\S/);
  await expect(scene.locator('header, footer')).toHaveCount(0);
});
