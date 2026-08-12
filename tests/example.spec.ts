import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:5173';

test.describe('Smoke tests', () => {
  test('la página de login carga correctamente', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await expect(page).toHaveTitle(/ProjectFlow/i);
    await expect(page.getByRole('heading', { name: 'ProjectFlow' })).toBeVisible();
  });

  test('la página de registro carga correctamente', async ({ page }) => {
    await page.goto(`${BASE_URL}/register`);

    await expect(page.getByRole('heading', { name: 'ProjectFlow' })).toBeVisible();
    await expect(page.getByLabel('Nombre de usuario')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
  });

  test('redirige a /login cuando no hay sesión activa', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);

    await expect(page).toHaveURL(/\/login/);
  });
});
