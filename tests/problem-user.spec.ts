import { test, expect } from './fixtures';

/** Виконується лише проєктом problem-user з .auth/problem.json. */
test('problem_user відкриває каталог із власним збереженим станом', async ({ page, inventoryPage }) => {
  await expect(page).toHaveURL(/inventory\.html/);
  await expect(inventoryPage.cards).toHaveCount(6);
});
