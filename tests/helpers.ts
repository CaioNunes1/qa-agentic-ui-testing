import type { Page } from '@playwright/test';

export const VALID_USER = { username: 'admin', password: 'password' };

export async function login(page: Page, username: string, password: string) {
  await page.goto('/');
  await page.getByLabel('Operator Identification').fill(username);
  await page.getByLabel('Security Protocol (Password)').fill(password);
  await page.getByRole('button', { name: 'Initialize Connection' }).click();
}
