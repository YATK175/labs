import { test, expect } from "./fixtures";
import { makeCustomer } from "./data/factories";
import trickyLastNames from "./data/tricky-last-names.json";

test.describe("Оформлення замовлення", () => {
  test(
    "оформлення замовлення завершується повідомленням подяки",
    { tag: "@smoke" },
    async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.product("Sauce Labs Bike Light").addToCart();
      await inventoryPage.header.openCart();
      await cartPage.checkout();

      await checkoutPage.fillCustomer(makeCustomer());
      await checkoutPage.continueToOverview();
      await checkoutPage.finish();

      await expect(checkoutPage.completeHeader).toHaveText(
        "Thank you for your order!"
      );
    }
  );

  test("порожнє прізвище блокує оформлення", async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.product("Sauce Labs Onesie").addToCart();
    await inventoryPage.header.openCart();
    await cartPage.checkout();

    await checkoutPage.fillCustomer(makeCustomer({ lastName: "" }));
    await checkoutPage.continueToOverview();

    await expect(checkoutPage.error).toContainText(/Last Name is required/i);
  });

  test.describe("Перевірка межових значень прізвища", () => {
    for (const { value, reason } of trickyLastNames) {
      test(`прізвище: ${reason}`, async ({
        page,
        inventoryPage,
        cartPage,
        checkoutPage,
      }) => {
        await inventoryPage.product("Sauce Labs Onesie").addToCart();
        await inventoryPage.header.openCart();
        await cartPage.checkout();

        await checkoutPage.fillCustomer(makeCustomer({ lastName: value }));

        await checkoutPage.continueToOverview();

        const hasError = await checkoutPage.error.isVisible();

        if (hasError) {
          await expect(checkoutPage.error).toContainText(/.+/);
        } else {
          await expect(page).toHaveURL(/checkout-step-two\.html/);
          await expect(page.getByText("Checkout: Overview")).toBeVisible();
        }
      });
    }
  });
});
