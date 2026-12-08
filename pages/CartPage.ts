import { type Page, type Locator, expect } from '@playwright/test';

// Page Object for the cart page: knows the DOM, tests only call methods.
export class CartPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('cart-list').getByTestId('inventory-item');
    this.itemNames = this.items.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  // One cart row, scoped so nested locators stay unambiguous.
  item(product: string): Locator {
    return this.items.filter({ hasText: product });
  }

  async expectLoaded() {
    // Title first: the SPA router changes the URL before the cart view renders.
    await expect(this.title).toHaveText('Your Cart');
    await expect(this.page).toHaveURL(/cart\.html/);
  }

  // Exact contents in order: count and names in a single retrying assertion.
  async expectItems(products: string[]) {
    await expect(this.itemNames).toHaveText(products);
  }

  async expectEmpty() {
    await expect(this.items).toHaveCount(0);
  }

  async expectQuantity(product: string, quantity: number) {
    await expect(this.item(product).getByTestId('item-quantity')).toHaveText(String(quantity));
  }

  async removeItem(product: string) {
    await this.item(product).getByRole('button', { name: 'Remove' }).click();
  }

  async checkout() {
    await this.checkoutButton.click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }
}
