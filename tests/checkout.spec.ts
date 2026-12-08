import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

const BACKPACK = 'Sauce Labs Backpack';

test('standard user buys a backpack', async ({ page }) => {
  const login = new LoginPage(page);
  const inventory = new InventoryPage(page);
  const cart = new CartPage(page);
  const checkout = new CheckoutPage(page);

  await login.open();
  await login.login('standard_user', 'secret_sauce');

  await inventory.expectLoaded();
  await inventory.addToCart(BACKPACK);
  await inventory.expectCartBadgeCount(1);
  await inventory.openCart();

  await cart.expectLoaded();
  await cart.expectItems([BACKPACK]);
  await cart.checkout();

  await checkout.expectInformationStep();
  await checkout.fillInformation({ firstName: 'Test', lastName: 'User', postalCode: '11000' });
  await checkout.continueToOverview();

  await checkout.expectOverviewStep();
  await checkout.expectTotalShown();
  await checkout.finish();

  await checkout.expectOrderPlaced();
});
