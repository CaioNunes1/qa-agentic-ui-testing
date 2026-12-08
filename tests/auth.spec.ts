import { test, expect } from '@playwright/test';
import { login, VALID_USER } from './helpers';

test.describe('Autenticação', () => {
  test('login com sucesso abre o dashboard', async ({ page }) => {
    await login(page, VALID_USER.username, VALID_USER.password);

    await expect(page.getByRole('heading', { name: 'System Overview' })).toBeVisible();
    await expect(page.getByText(`Operator: ${VALID_USER.username}`)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Initialize Connection' })).toBeHidden();
  });

  test('login com senha errada mostra erro e continua na tela de login', async ({ page }) => {
    await login(page, VALID_USER.username, 'senha-errada');

    await expect(page.getByText('Invalid telemetry credentials.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Initialize Connection' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'System Overview' })).toBeHidden();
  });

  test('logout volta para a tela de login', async ({ page }) => {
    await login(page, VALID_USER.username, VALID_USER.password);
    await expect(page.getByRole('heading', { name: 'System Overview' })).toBeVisible();

    await page.getByRole('button', { name: 'Exit Gateway' }).click();

    await expect(page.getByRole('button', { name: 'Initialize Connection' })).toBeVisible();
    await expect(page.getByLabel('Operator Identification')).toBeEmpty();
    await expect(page.getByRole('heading', { name: 'System Overview' })).toBeHidden();
  });
});
