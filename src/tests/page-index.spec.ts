import { expect, test } from '@playwright/test';

test('desktop page index remains clickable while scrolling', async ({ page }) => {
  await page.goto('/');

  const pageIndex = page.getByRole('navigation', { name: 'Site pages' });
  const colorParticlesLink = pageIndex.getByRole('link', { name: 'Color Particles' });

  await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight * 0.55, behavior: 'instant' });
  });
  await expect(colorParticlesLink).toBeInViewport();
  await colorParticlesLink.click();

  await expect(page).toHaveURL(/\/color-particles\/?$/);
  await expect(page.locator('.color-particles')).toBeVisible();
});

test('mobile page index remains clickable while scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const pageIndex = page.getByRole('navigation', { name: 'Site pages' });
  const scrollMorphLink = pageIndex.getByRole('link', { name: 'Scroll Morph' });

  await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight * 0.55, behavior: 'instant' });
  });
  await expect(scrollMorphLink).toBeInViewport();
  await scrollMorphLink.click();

  await expect(page).toHaveURL(/\/scroll-morph\/?$/);
  await expect(page.locator('.scroll-morph')).toBeVisible();
});

test('mobile menu uses English accessible labels', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const openMenu = page.getByRole('button', { name: 'Open menu' });
  await openMenu.click();

  const closeMenu = page.getByRole('button', { name: 'Close menu' });
  await expect(closeMenu).toHaveAttribute('aria-expanded', 'true');
  await closeMenu.click();
  await expect(openMenu).toHaveAttribute('aria-expanded', 'false');
});
