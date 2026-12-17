import { test, expect } from "@playwright/test";
import { LoginPage } from "./pages/login.page";

// Починаємо тест без попередньо збереженої авторизації.
test.use({
  storageState: {
    cookies: [],
    origins: [],
  },
});

test("seed: вхід стандартного користувача в SauceDemo", async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.open();
  await loginPage.loginAs("standard_user", "secret_sauce");

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.locator(".inventory_list")).toBeVisible();
});
