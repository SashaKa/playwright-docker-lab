import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

const PRODUCT_COUNT = 6;

// '$29.99' -> 29.99
const toPrice = (text: string) => Number(text.replace('$', ''));

test.describe('Product sorting', () => {
  let inventory: InventoryPage;

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    inventory = new InventoryPage(page);

    await login.open();
    await login.login('standard_user', 'secret_sauce');
    await inventory.expectLoaded();
  });

  test('default order is name A to Z', async () => {
    const names = await inventory.itemNames.allTextContents();

    await expect(inventory.sortDropdown).toHaveValue('az');
    await expect(inventory.items).toHaveCount(PRODUCT_COUNT);
    await expect(inventory.itemNames).toHaveText([...names].sort());
  });

  test('name A to Z', async () => {
    // Expected order comes from the catalog, not from hardcoded names.
    const expected = [...(await inventory.itemNames.allTextContents())].sort();

    // Arrange: A to Z is the default order, so leave it first. Only the
    // dropdown value is checked here - the resulting order is the Z to A case.
    await inventory.sortBy('za');
    await expect(inventory.sortDropdown).toHaveValue('za');

    await inventory.sortBy('az');

    await expect(inventory.sortDropdown).toHaveValue('az');
    await expect(inventory.items).toHaveCount(PRODUCT_COUNT);
    await expect(inventory.itemNames).toHaveText(expected);
  });

  // Equivalence classes for sorting: both columns, both directions.
  for (const [title, option, by, direction] of [
    ['name Z to A', 'za', 'name', 'desc'],
    ['price low to high', 'lohi', 'price', 'asc'],
    ['price high to low', 'hilo', 'price', 'desc'],
  ] as const) {
    test(title, async () => {
      // Baselines are read in the default order, before sorting is applied.
      const names = [...(await inventory.itemNames.allTextContents())].sort();
      const prices = (await inventory.itemPrices.allTextContents()).map(toPrice).sort((a, b) => a - b);
      if (direction === 'desc') {
        names.reverse();
        prices.reverse();
      }

      await inventory.sortBy(option);

      await expect(inventory.sortDropdown).toHaveValue(option);
      await expect(inventory.items).toHaveCount(PRODUCT_COUNT);

      if (by === 'name') {
        await expect(inventory.itemNames).toHaveText(names);
      } else {
        // No matcher for "numbers are ordered", so poll the parsed values.
        await expect
          .poll(async () => (await inventory.itemPrices.allTextContents()).map(toPrice))
          .toEqual(prices);
      }
    });
  }
});
