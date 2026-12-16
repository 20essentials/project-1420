import { expect, test } from '@playwright/test';

test('desktop page directory links to other pages', async ({ page }) => {
  await page.goto('/');

  const pageIndex = page.getByRole('navigation', { name: 'Site pages' });
  const colorParticlesLink = pageIndex.getByRole('link', { name: 'Color Particles' });

  await colorParticlesLink.scrollIntoViewIfNeeded();
  await expect(colorParticlesLink).toBeInViewport();
  await colorParticlesLink.click();

  await expect(page).toHaveURL(/\/color-particles\/?$/);
  await expect(page.locator('.color-particles')).toBeVisible();
});

test('mobile page directory links to other pages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const pageIndex = page.getByRole('navigation', { name: 'Site pages' });
  const scrollMorphLink = pageIndex.getByRole('link', { name: 'Scroll Morph' });

  await scrollMorphLink.scrollIntoViewIfNeeded();
  await expect(scrollMorphLink).toBeInViewport();
  await scrollMorphLink.click();

  await expect(page).toHaveURL(/\/scroll-morph\/?$/);
  await expect(page.locator('.scroll-morph')).toBeVisible();
  const documentHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const viewportHeight = await page.evaluate(() => window.innerHeight);
  expect(documentHeight).toBeGreaterThan(viewportHeight);
});

test('mobile catalog stacks the cards in one column', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const pageIndex = page.getByRole('navigation', { name: 'Site pages' });
  const columnCount = await pageIndex.evaluate(
    (element) => getComputedStyle(element).gridTemplateColumns.split(' ').length
  );

  expect(columnCount).toBe(1);
  await expect(pageIndex.getByRole('link', { name: 'Color Particles', exact: true })).toBeVisible();
});
