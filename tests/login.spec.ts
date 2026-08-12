import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:5173';
const API_URL = 'http://localhost:8000';

// Test user — created once via API before the suite runs
const TEST_USER = {
  email: 'playwright_login@test.com',
  username: 'pw_login_user',
  password: 'TestPass123!',
};

test.beforeAll(async ({ request }) => {
  // Register the user (ignore 400 if already exists from a previous run)
  const res = await request.post(`${API_URL}/auth/register`, { data: TEST_USER });
  if (!res.ok() && res.status() !== 400) {
    throw new Error(`Setup failed: could not create test user (${res.status()})`);
  }
});

test.describe('Login page', () => {
  test('muestra el formulario de login', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await expect(page.getByRole('heading', { name: 'ProjectFlow' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Contraseña')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible();
  });

  test('login exitoso redirige a la página principal', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.getByLabel('Email').fill(TEST_USER.email);
    await page.getByLabel('Contraseña').fill(TEST_USER.password);
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();

    await expect(page).toHaveURL(`${BASE_URL}/`);
  });

  test('guarda el token en localStorage tras login exitoso', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.getByLabel('Email').fill(TEST_USER.email);
    await page.getByLabel('Contraseña').fill(TEST_USER.password);
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();

    await expect(page).toHaveURL(`${BASE_URL}/`);

    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeTruthy();
    expect(token!.split('.').length).toBe(3); // formato JWT: header.payload.signature
  });

  test('muestra error con credenciales incorrectas', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.getByLabel('Email').fill(TEST_USER.email);
    await page.getByLabel('Contraseña').fill('contraseña_incorrecta');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();

    await expect(page.getByText('Invalid credentials')).toBeVisible();
  });

  test('muestra error con email no registrado', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.getByLabel('Email').fill('noexiste@test.com');
    await page.getByLabel('Contraseña').fill('cualquiercosa');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();

    await expect(page.getByText('Invalid credentials')).toBeVisible();
  });

  test('el botón muestra "Cargando..." mientras se procesa', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.getByLabel('Email').fill(TEST_USER.email);
    await page.getByLabel('Contraseña').fill(TEST_USER.password);

    // Interceptar la petición para que tarde más
    await page.route(`${API_URL}/auth/login`, async (route) => {
      await new Promise((r) => setTimeout(r, 500));
      await route.continue();
    });

    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page.getByRole('button', { name: 'Cargando...' })).toBeVisible();
  });

  test('el link "Regístrate" navega a /register', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);

    await page.getByRole('link', { name: 'Regístrate' }).click();

    await expect(page).toHaveURL(`${BASE_URL}/register`);
  });

  test('redirige a /login si accede a / sin token', async ({ page }) => {
    // Navegar sin token en localStorage
    await page.goto(`${BASE_URL}/`);

    await expect(page).toHaveURL(/\/login/);
  });
});
