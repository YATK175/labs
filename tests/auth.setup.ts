import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { LoginPage } from './pages/login.page';

const authDirectory = path.resolve(process.cwd(), '.auth');
const standardAuthFile = path.join(authDirectory, 'standard.json');
const problemAuthFile = path.join(authDirectory, 'problem.json');

async function saveUserState(
  page: import('@playwright/test').Page,
  username: string,
  authFile: string,
): Promise<void> {
  const login = new LoginPage(page);
  await login.open();
  await login.loginAs(username, 'secret_sauce');
  await expect(page).toHaveURL(/inventory\.html/);
  await fs.mkdir(authDirectory, { recursive: true });
  await page.context().storageState({ path: authFile });
}

setup('зберегти стан стандартного користувача', async ({ page }) => {
  await saveUserState(page, 'standard_user', standardAuthFile);
});

setup('зберегти стан problem_user для варіанта №4', async ({ page }) => {
  await saveUserState(page, 'problem_user', problemAuthFile);
});
