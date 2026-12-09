const { test, expect } = require('@playwright/test');

const nav = page => page.getByRole('navigation', { name: 'Secciones' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('una tarjeta muestra la respuesta al pulsar', async ({ page }) => {
  await nav(page).getByRole('button', { name: 'Preguntas' }).click();
  const card = page.locator('.qcard').first();
  await expect(card.locator('.a')).toBeHidden();
  await card.getByRole('button', { name: 'Ver respuesta' }).click();
  await expect(card.locator('.a')).toBeVisible();
});

test('“La sé” y “Repasar” persisten tras recargar', async ({ page }) => {
  await nav(page).getByRole('button', { name: 'Preguntas' }).click();
  const cards = page.locator('.qcard');
  await cards.nth(0).getByRole('button', { name: 'Ver respuesta' }).click();
  await cards.nth(0).getByRole('button', { name: 'La sé' }).click();
  await cards.nth(1).getByRole('button', { name: 'Ver respuesta' }).click();
  await cards.nth(1).getByRole('button', { name: 'Repasar' }).click();
  await page.reload();
  await expect(cards.nth(0).locator('.status')).toHaveText('La sé');
  await expect(cards.nth(1).locator('.status')).toHaveText('Para repasar');
});

test('filtro “Solo para repasar” oculta las que ya sé', async ({ page }) => {
  await nav(page).getByRole('button', { name: 'Preguntas' }).click();
  const total = await page.locator('.qcard').count();
  const first = page.locator('.qcard').first();
  const q = await first.locator('.q').textContent();
  await first.getByRole('button', { name: 'Ver respuesta' }).click();
  await first.getByRole('button', { name: 'La sé' }).click();
  await page.getByRole('button', { name: 'Solo para repasar' }).click();
  await expect(page.locator('.qcard')).toHaveCount(total - 1);
  await expect(page.locator('.qcard .q').filter({ hasText: q })).toHaveCount(0);
});

test('filtrar por tema', async ({ page }) => {
  await nav(page).getByRole('button', { name: 'Preguntas' }).click();
  await page.locator('.chips').getByRole('button', { name: 'Localizadores', exact: true }).click();
  const topics = await page.locator('.qcard .topic').allTextContents();
  expect(topics.length).toBeGreaterThan(0);
  expect(new Set(topics)).toEqual(new Set(['Localizadores']));
});

test('un ejercicio muestra la solución al pulsar', async ({ page }) => {
  await nav(page).getByRole('button', { name: 'Ejercicios' }).click();
  const ex = page.locator('.exercise').first();
  await expect(ex.locator('pre')).toBeHidden();
  await ex.getByRole('button', { name: 'Ver solución' }).click();
  await expect(ex.locator('pre')).toBeVisible();
});

test('los genéricos de Java se ven literales', async ({ page }) => {
  await nav(page).getByRole('button', { name: 'Chuleta' }).click();
  await page.locator('details.card').evaluateAll(ds => ds.forEach(d => { d.open = true; }));
  await expect(page.locator('pre').filter({ hasText: 'List<String> textos' })).toHaveCount(1);
});

test('“Reiniciar progreso” limpia tareas y tarjetas', async ({ page }) => {
  await page.getByRole('checkbox').first().check();
  await nav(page).getByRole('button', { name: 'Preguntas' }).click();
  const first = page.locator('.qcard').first();
  await first.getByRole('button', { name: 'Ver respuesta' }).click();
  await first.getByRole('button', { name: 'La sé' }).click();
  await nav(page).getByRole('button', { name: 'Plan' }).click();
  page.once('dialog', d => d.accept());
  await page.getByRole('button', { name: 'Reiniciar progreso' }).click();
  await expect(page.getByRole('checkbox').first()).not.toBeChecked();
  await nav(page).getByRole('button', { name: 'Preguntas' }).click();
  await expect(page.locator('.qcard .status.know')).toHaveCount(0);
});

test('review: el foco se mantiene en la casilla tras marcarla', async ({ page }) => {
  const box = page.getByRole('checkbox').first();
  await box.focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('checkbox').first()).toBeFocused();
});

test('review: el foco se mantiene en “La sé” tras pulsarlo', async ({ page }) => {
  await nav(page).getByRole('button', { name: 'Preguntas' }).click();
  const card = page.locator('.qcard').first();
  await card.getByRole('button', { name: 'Ver respuesta' }).click();
  await card.getByRole('button', { name: 'La sé' }).focus();
  await page.keyboard.press('Enter');
  await expect(card.getByRole('button', { name: 'La sé' })).toBeFocused();
});

test('review: varios días abiertos siguen abiertos al marcar una tarea', async ({ page }) => {
  await page.locator('details[data-day="d2"] > summary').click();
  await page.locator('details[data-day="d1"] input[type=checkbox]').first().check();
  await expect(page.locator('details[data-day="d1"]')).toHaveAttribute('open', '');
  await expect(page.locator('details[data-day="d2"]')).toHaveAttribute('open', '');
});

test('review: en modo oscuro los botones activos tienen texto oscuro', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'dark', viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  await page.goto('/');
  await nav(page).getByRole('button', { name: 'Preguntas' }).click();
  const color = await page.locator('.chips button[aria-pressed="true"]').evaluate(e => getComputedStyle(e).color);
  expect(color).toBe('rgb(4, 32, 29)');
  await ctx.close();
});
