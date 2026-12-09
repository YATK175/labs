import { test as base, expect } from "@playwright/test";
import { faker } from "@faker-js/faker";

import { LoginPage } from "../pages/login.page";
import { InventoryPage } from "../pages/inventory.page";
import { CartPage } from "../pages/cart.page";
import { CheckoutPage } from "../pages/checkout.page";

type AppFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  seedFaker: void;
};

// Формуємо стабільне числове значення для Faker.
function hash(value: string): number {
  let result = 0;

  for (const character of value) {
    result = (result * 31 + character.charCodeAt(0)) | 0;
  }

  return result >>> 0;
}

export const test = base.extend<AppFixtures>({
  // Фікстура сторінки авторизації.
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  // Фікстура каталогу з автоматичним відкриттям сторінки.
  inventoryPage: async ({ page }, use) => {
    const inventory = new InventoryPage(page);

    await inventory.open();
    await use(inventory);
  },

  // Фікстура кошика.
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  // Фікстура оформлення замовлення.
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  // Автоматична фікстура: окремий відтворюваний seed для кожного тесту.
  seedFaker: [
    async (fixtures, use, testInfo) => {
      // Перший аргумент не використовується, тому явно позначаємо це.
      void fixtures;

      faker.seed(hash(testInfo.titlePath.join(" > ")));

      await use();
    },
    { auto: true },
  ],
});

export { expect };
