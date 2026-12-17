import { test, expect } from "./fixtures";

test(
  "сторінка каталогу відповідає еталонному знімку",
  { tag: "@visual" },
  async ({ inventoryPage, page }) => {
    await inventoryPage.product("Sauce Labs Backpack").addToCart();

    await expect(inventoryPage.header.cartBadge).toHaveText("1");

    await expect(page).toHaveScreenshot("inventory.png", {
      fullPage: true,
      animations: "disabled",
      mask: [inventoryPage.header.cartBadge],
      maxDiffPixelRatio: 0.01,
    });
  },
);
