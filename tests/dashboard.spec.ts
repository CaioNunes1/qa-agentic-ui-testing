import { test, expect } from '@playwright/test';
import { login, VALID_USER } from './helpers';

test.describe('Dashboard - telemetria', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, VALID_USER.username, VALID_USER.password);
    await expect(page.getByRole('heading', { name: 'System Overview' })).toBeVisible();
  });

  test('exibe os três cards de telemetria', async ({ page }) => {
    for (const title of ['Active Threats', 'System Uptime', 'Network Throughput']) {
      await expect(page.getByRole('heading', { level: 3, name: title })).toBeVisible();
    }
  });

  test('cards mostram valores e status esperados', async ({ page }) => {
    await expect(page.getByText('Perimeter Secure')).toBeVisible();
    await expect(page.getByText('99.9%')).toBeVisible();
    await expect(page.getByText('Peak Efficiency')).toBeVisible();
    // Throughput é aleatório entre 1.00 e 1.40 Gbps, atualizado a cada segundo.
    await expect(page.getByText(/^1\.[0-4]\d\s*Gbps$/)).toBeVisible();
  });
});
