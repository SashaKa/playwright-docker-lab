import { type Page, type Locator, expect } from '@playwright/test';

// Values of the <option> elements in the sort dropdown.
export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

// Page Object for the products page: knows the DOM, tests only call methods.
export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;
  readonly sortDropdown: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-list').getByTestId('inventory-item');
    this.itemNames = this.items.getByTestId('inventory-item-name');
    this.itemPrices = this.items.getByTestId('inventory-item-price');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.sortDropdown = page.getByLabel('Sort products');
  }

  // One product card, scoped so nested locators stay unambiguous.
  item(product: string): Locator {
    return this.items.filter({ hasText: product });
  }

  async sortBy(option: SortOption) {
    await this.sortDropdown.selectOption(option);
  }

  async expectLoaded() {
    await expect(this.title).toHaveText('Products');
  }

  async addToCart(product: string) {
    await this.item(product).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart(product: string) {
    await this.item(product).getByRole('button', { name: 'Remove' }).click();
  }

  async openCart() {
    await this.cartLink.click();
  }

  async expectCartBadgeCount(count: number) {
    await expect(this.cartBadge).toHaveText(String(count));
  }
}
