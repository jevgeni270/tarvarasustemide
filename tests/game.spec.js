const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('Mäng avaneb korrektselt', async ({ page }) => {
  await expect(page.locator('.header')).toHaveText('2048 Game');
  await expect(page.locator('.grid div')).toHaveCount(16);
});

test('Mängu alguses on kaks numbrit ja skoor on null', async ({ page }) => {
  const cells = page.locator('.grid div');
  await expect(cells).toHaveCount(16);
  await expect(cells.filter({ hasText: /^2$/ })).toHaveCount(2);
  await expect(page.locator('#score')).toHaveText('0');
});

test('Numbrid liiguvad vasakule', async ({ page }) => {
  const cells = page.locator('.grid div');
  await expect(cells).toHaveCount(16);
  await cells.evaluateAll((elements) => {
    elements.forEach((cell) => { cell.textContent = '0'; });
    elements[1].textContent = '2';
  });
  await page.keyboard.press('ArrowLeft');
  await expect(cells.nth(0)).toHaveText('2');
});

test('Kahe numbri ühendamisel skoor suureneb', async ({ page }) => {
  const cells = page.locator('.grid div');
  await expect(cells).toHaveCount(16);
  await cells.evaluateAll((elements) => {
    elements.forEach((cell) => { cell.textContent = '0'; });
    elements[0].textContent = '2';
    elements[1].textContent = '2';
  });
  await page.keyboard.press('ArrowLeft');
  await expect(cells.nth(0)).toHaveText('4');
  await expect(page.locator('#score')).toHaveText('4');
});
