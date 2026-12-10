
import { expect, Locator, Page } from '@playwright/test';

export class DashboardPage {
  readonly heading: Locator;
  readonly pimMenu: Locator;
  readonly adminMenu: Locator;
  readonly userDropdown: Locator;
  readonly logoutLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', {
      name: 'Dashboard'
    });

    this.pimMenu = page.getByRole('link', {
      name: 'PIM'
    });

    this.adminMenu = page.getByRole('link', {
      name: 'Admin'
    });

    this.userDropdown = page.locator('.oxd-userdropdown-tab');

    this.logoutLink = page.getByText('Logout', {
      exact: true
    });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/dashboard/);
    await expect(this.heading).toBeVisible();
  }

  async logout(): Promise<void> {
    await this.userDropdown.click();

    await expect(this.logoutLink).toBeVisible({
      timeout: 10000
    });

    await this.logoutLink.click();

    await expect(this.page).toHaveURL(/auth\/login/, {
      timeout: 15000
    });
  }
}
