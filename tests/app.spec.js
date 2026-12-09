const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('las pestañas cambian de vista', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Secciones' });
  for (const name of ['Chuleta', 'Preguntas', 'Ejercicios', 'Plan']) {
    await nav.getByRole('button', { name }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(name === 'Plan' ? 'Plan de 7 días' : name);
  }
});

test('marcar una tarea persiste tras recargar', async ({ page }) => {
  const box = page.getByRole('checkbox').first();
  await box.check();
  await page.reload();
  await page.locator('details[data-day="d1"]').evaluate(d => { d.open = true; });
  await expect(page.getByRole('checkbox').first()).toBeChecked();
});

test('la pestaña activa se conserva tras recargar', async ({ page }) => {
  await page.getByRole('navigation', { name: 'Secciones' }).getByRole('button', { name: 'Chuleta' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Chuleta');
});

test('a 360px el documento no desborda en horizontal', async ({ page }) => {
  for (const name of ['Plan', 'Chuleta', 'Preguntas', 'Ejercicios']) {
    await page.getByRole('navigation', { name: 'Secciones' }).getByRole('button', { name }).click();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, name).toBeLessThanOrEqual(0);
  }
});

test('funciona aunque localStorage falle', async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } });
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Plan de 7 días');
  await page.getByRole('checkbox').first().check();
  await expect(page.getByRole('checkbox').first()).toBeChecked();
  expect(errors).toEqual([]);
  await context.close();
});
