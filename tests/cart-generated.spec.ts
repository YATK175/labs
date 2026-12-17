import { test, expect } from "./fixtures";

test.describe("Кошик SauceDemo", () => {
  // Частково дублює inventory.spec.ts, але додатково перевіряє відкриття кошика.
  test("відкриття кошика з каталогу", async ({
    inventoryPage,
    cartPage,
    page,
  }) => {
    await inventoryPage.product("Sauce Labs Backpack").addToCart();
    await inventoryPage.header.openCart();

    await expect(page).toHaveURL(/cart\.html$/);
    await expect(page.getByText("Your Cart", { exact: true })).toBeVisible();
    await expect(cartPage.items).toHaveCount(1);

    const item = cartPage.items.first();

    await expect(item.locator(".inventory_item_name")).toHaveText(
      "Sauce Labs Backpack",
    );
    await expect(item.locator(".inventory_item_price")).toHaveText("$29.99");
    await expect(item.locator(".cart_quantity")).toHaveText("1");
    await expect(cartPage.header.cartBadge).toHaveText("1");
  });

  // Додатково перевіряє доступність кнопки видалення.
  test("відображення доданого товару в кошику", async ({
    inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.product("Sauce Labs Backpack").addToCart();
    await inventoryPage.header.openCart();

    await expect(cartPage.items).toHaveCount(1);

    const item = cartPage.items.first();

    await expect(item.locator(".cart_quantity")).toHaveText("1");
    await expect(item.locator(".inventory_item_name")).toHaveText(
      "Sauce Labs Backpack",
    );
    await expect(item.getByRole("button", { name: "Remove" })).toBeVisible();

    await expect(cartPage.header.cartBadge).toHaveText("1");
  });

  test("назва та ціна товару відповідають каталогу", async ({
    inventoryPage,
    cartPage,
  }) => {
    const backpack = inventoryPage.product("Sauce Labs Backpack");
    const catalogPrice = await backpack.price.innerText();

    await backpack.addToCart();
    await inventoryPage.header.openCart();

    await expect(cartPage.items).toHaveCount(1);

    const item = cartPage.items.first();

    await expect(item.locator(".inventory_item_name")).toHaveText(
      "Sauce Labs Backpack",
    );
    await expect(item.locator(".inventory_item_price")).toHaveText(
      catalogPrice,
    );
    await expect(item.locator(".cart_quantity")).toHaveText("1");

    expect(catalogPrice).toBe("$29.99");
  });

  // Розширює наявний тест видалення до двох товарів.
  test("видалення товарів із кошика оновлює рядки та лічильник", async ({
    inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.product("Sauce Labs Backpack").addToCart();
    await inventoryPage.product("Sauce Labs Bike Light").addToCart();
    await inventoryPage.header.openCart();

    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.header.cartBadge).toHaveText("2");

    await cartPage.removeProduct("Sauce Labs Backpack");

    await expect(cartPage.items).toHaveCount(1);

    const remainingItem = cartPage.items.first();

    await expect(remainingItem.locator(".inventory_item_name")).toHaveText(
      "Sauce Labs Bike Light",
    );
    await expect(remainingItem.locator(".inventory_item_price")).toHaveText(
      "$9.99",
    );
    await expect(remainingItem.locator(".cart_quantity")).toHaveText("1");
    await expect(cartPage.header.cartBadge).toHaveText("1");

    await cartPage.removeProduct("Sauce Labs Bike Light");

    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.header.cartBadge).toBeHidden();
  });

  test("Continue Shopping повертає до каталогу зі збереженим кошиком", async ({
    inventoryPage,
    cartPage,
    page,
  }) => {
    await inventoryPage.product("Sauce Labs Backpack").addToCart();
    await inventoryPage.header.openCart();
    await cartPage.continueShopping();

    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(inventoryPage.cards).toHaveCount(6);
    await expect(inventoryPage.header.cartBadge).toHaveText("1");

    await expect(inventoryPage.product("Sauce Labs Backpack").name).toHaveText(
      "Sauce Labs Backpack",
    );
  });

  // Частково перетинається з checkout.spec.ts.
  test("перехід із кошика до оформлення замовлення", async ({
    inventoryPage,
    cartPage,
    page,
  }) => {
    await inventoryPage.product("Sauce Labs Backpack").addToCart();
    await inventoryPage.header.openCart();
    await cartPage.checkout();

    await expect(page).toHaveURL(/checkout-step-one\.html$/);

    await expect(
      page.getByText("Checkout: Your Information", { exact: true }),
    ).toBeVisible();

    await expect(page.locator('[data-test="firstName"]')).toBeVisible();
    await expect(page.locator('[data-test="lastName"]')).toBeVisible();
    await expect(page.locator('[data-test="postalCode"]')).toBeVisible();

    await expect(page.getByRole("button", { name: "Cancel" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();
  });

  // Перевіряє поведінку checkout із порожнім кошиком.
  test("порожній кошик відображає доступні дії", async ({
    inventoryPage,
    cartPage,
    page,
  }) => {
    await inventoryPage.header.openCart();

    await expect(page).toHaveURL(/cart\.html$/);
    await expect(page.getByText("Your Cart", { exact: true })).toBeVisible();
    await expect(page.getByText("QTY", { exact: true })).toBeVisible();
    await expect(page.getByText("Description", { exact: true })).toBeVisible();

    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.header.cartBadge).toBeHidden();

    await expect(
      page.getByRole("button", { name: "Continue Shopping" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Checkout" })).toBeVisible();

    await cartPage.checkout();

    await expect(page).toHaveURL(/checkout-step-one\.html$/);
    await expect(
      page.getByText("Checkout: Your Information", { exact: true }),
    ).toBeVisible();
  });

  test("кошик із кількома товарами показує окремі назви, ціни та кількості", async ({
    inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.product("Sauce Labs Backpack").addToCart();
    await inventoryPage.product("Sauce Labs Bike Light").addToCart();
    await inventoryPage.header.openCart();

    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.header.cartBadge).toHaveText("2");

    const backpack = cartPage.items.filter({
      hasText: "Sauce Labs Backpack",
    });

    await expect(backpack).toHaveCount(1);
    await expect(backpack.locator(".inventory_item_name")).toHaveText(
      "Sauce Labs Backpack",
    );
    await expect(backpack.locator(".inventory_item_price")).toHaveText(
      "$29.99",
    );
    await expect(backpack.locator(".cart_quantity")).toHaveText("1");

    const bikeLight = cartPage.items.filter({
      hasText: "Sauce Labs Bike Light",
    });

    await expect(bikeLight).toHaveCount(1);
    await expect(bikeLight.locator(".inventory_item_name")).toHaveText(
      "Sauce Labs Bike Light",
    );
    await expect(bikeLight.locator(".inventory_item_price")).toHaveText(
      "$9.99",
    );
    await expect(bikeLight.locator(".cart_quantity")).toHaveText("1");

    await expect(
      backpack.getByRole("button", { name: "Remove" }),
    ).toBeVisible();
    await expect(
      bikeLight.getByRole("button", { name: "Remove" }),
    ).toBeVisible();
  });
});
