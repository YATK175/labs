import { type Locator, type Page } from '@playwright/test';
import { Header } from '../components/header.component';

/** Page Object кошика. */
export class CartPage {
  readonly items: Locator;
  readonly header: Header;
  private readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.items = page.locator('.cart_item');
    this.header = new Header(page.locator('.primary_header'));
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }

  async removeProduct(name: string): Promise<void> {
    const item = this.items.filter({ hasText: name });
    await item.getByRole('button', { name: 'Remove' }).click();
  }

  async continueShopping(): Promise<void> {
    await this.page.getByRole('button', { name: 'Continue Shopping' }).click();
  }
}
