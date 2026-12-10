
import { expect, Locator, Page } from '@playwright/test';

export class EmployeeListPage {
  readonly addButton: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly employeeNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly table: Locator;
  readonly tableBody: Locator;

  constructor(private readonly page: Page) {
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });

    this.employeeNameInput = page
      .getByRole('textbox', { name: 'Type for hints...' })
      .nth(0);

    this.employeeIdInput = page.locator('form input').nth(1);

    this.table = page.locator('.oxd-table');
    this.tableBody = page.locator('.oxd-table-body');
  }

  async goto(): Promise<void> {
    await this.page.getByRole('link', { name: 'PIM' }).click();

    await expect(
      this.page.getByRole('heading', {
        name: 'Employee Information'
      })
    ).toBeVisible();
  }

  async searchById(id: string): Promise<void> {
    if (!id.trim()) {
      throw new Error(
        'Employee ID is empty. Cannot search for the employee.'
      );
    }

    await this.resetButton.click();
    await this.employeeIdInput.fill(id.trim());
    await this.searchButton.click();

    await expect(this.tableBody).toBeVisible();
  }

  async searchByName(fullName: string): Promise<void> {
    await this.resetButton.click();

    await this.employeeNameInput.fill(fullName.trim());

    const suggestion = this.page
      .locator('.oxd-autocomplete-option')
      .filter({ hasText: fullName.trim() })
      .first();

    await expect(suggestion).toBeVisible({ timeout: 10000 });
    await suggestion.click();

    await this.searchButton.click();
    await expect(this.tableBody).toBeVisible();
  }

  rowForName(fullName: string): Locator {
    const parts = fullName.trim().split(/\s+/);
    const firstName = parts[0];
    const lastName = parts[parts.length - 1];

    return this.table
      .locator('.oxd-table-card')
      .filter({ hasText: firstName })
      .filter({ hasText: lastName })
      .first();
  }

  rowForId(id: string): Locator {
    return this.table
      .locator('.oxd-table-card')
      .filter({ hasText: id })
      .first();
  }

  async expectEmployeePresentById(id: string): Promise<void> {
    await expect(this.rowForId(id)).toBeVisible({
      timeout: 15000
    });
  }

  async expectEmployeeAbsentById(id: string): Promise<void> {
    await expect(this.rowForId(id)).toHaveCount(0, {
      timeout: 15000
    });
  }
}
