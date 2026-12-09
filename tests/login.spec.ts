import { test, expect } from "./fixtures";

// Сторінку входу потрібно тестувати без уже збереженої авторизованої сесії.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("Вхід до системи", () => {
  test(
    "стандартний користувач переходить до каталогу",
    { tag: "@smoke" },
    async ({ loginPage, page }) => {
      await loginPage.open();
      await loginPage.loginAs("standard_user", "secret_sauce");

      await expect(page).toHaveURL(/inventory\.html/);
    }
  );

  test("заблокований користувач отримує повідомлення про помилку", async ({
    loginPage,
    page,
  }) => {
    await loginPage.open();
    await loginPage.loginAs("locked_out_user", "secret_sauce");

    await expect(loginPage.error).toContainText(/locked out/i);
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test("порожні поля не дозволяють увійти", async ({ loginPage, page }) => {
    await loginPage.open();
    await loginPage.loginAs("", "");

    await expect(loginPage.error).toContainText(/Username is required/i);
    await expect(page).not.toHaveURL(/inventory\.html/);
  });
});
