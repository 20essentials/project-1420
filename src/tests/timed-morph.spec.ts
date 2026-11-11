import { expect, test } from '@playwright/test';

test('timed morph page advances through its colored models', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Site pages' }).getByRole('link', {
    name: 'Timed Morph'
  }).click();

  await expect(page).toHaveURL(/\/timed-morph\/?$/);
  await expect(page.getByRole('heading', { name: 'Form, in flux.' })).toBeVisible();
  await expect(page.locator('.timed-morph__active')).toHaveText('Sphere');
  await expect(page.locator('.timed-morph__sequence li[aria-current="step"]')).toHaveText(
    'Sphere'
  );

  await expect(page.locator('.timed-morph__active')).toHaveText('Torus', {
    timeout: 7000
  });
  await expect(page.locator('.timed-morph__sequence li[aria-current="step"]')).toHaveText(
    'Torus'
  );

  const documentHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const viewportHeight = await page.evaluate(() => window.innerHeight);
  expect(documentHeight).toBe(viewportHeight);
});
