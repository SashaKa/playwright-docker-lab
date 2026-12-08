import { type Page, type Locator, expect } from '@playwright/test';

export type CheckoutInfo = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

// Page Object for the three checkout steps: information, overview, complete.
export class CheckoutPage {
  readonly title: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly completeHeader: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.completeHeader = page.getByTestId('complete-header');
  }

  async expectInformationStep() {
    await expect(this.title).toHaveText('Checkout: Your Information');
  }

  async fillInformation(info: CheckoutInfo) {
    await this.firstName.fill(info.firstName);
    await this.lastName.fill(info.lastName);
    await this.postalCode.fill(info.postalCode);
  }

  async continueToOverview() {
    await this.continueButton.click();
  }

  async expectOverviewStep() {
    await expect(this.title).toHaveText('Checkout: Overview');
  }

  async expectTotalShown() {
    await expect(this.total).toContainText('$');
  }

  async finish() {
    await this.finishButton.click();
  }

  async expectOrderPlaced() {
    await expect(this.title).toHaveText('Checkout: Complete!');
    await expect(this.completeHeader).toHaveText('Thank you for your order!');
  }
}
