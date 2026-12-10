
import { expect, Locator, Page } from '@playwright/test';

export type EmployeeData = {
  firstName: string;
  middleName: string;
  lastName: string;
};

export class EmployeeDetailsPage {
  readonly firstName: Locator;
  readonly middleName: Locator;
  readonly lastName: Locator;
  readonly employeeId: Locator;
  readonly personalDetailsForm: Locator;
  readonly saveButton: Locator;
  readonly personalDetailsHeading: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.locator('input[name="firstName"]');
    this.middleName = page.locator('input[name="middleName"]');
    this.lastName = page.locator('input[name="lastName"]');

    this.employeeId = page
      .locator('.oxd-input-group')
      .filter({
        has: page.getByText('Employee Id', { exact: true })
      })
      .locator('input');

    this.personalDetailsForm = page
      .locator('form')
      .filter({ has: this.firstName })
      .first();

    this.saveButton = this.personalDetailsForm.locator(
      'button[type="submit"]'
    );

    this.personalDetailsHeading = page.getByRole('heading', {
      name: /Personal Details/i
    });
  }

  async create(data: EmployeeData): Promise<string> {
    await this.firstName.fill(data.firstName);
    await this.middleName.fill(data.middleName);
    await this.lastName.fill(data.lastName);

    const employeeId = (
      await this.employeeId.inputValue()
    ).trim();

    if (!employeeId) {
      throw new Error('Employee ID is empty.');
    }

    await this.saveButton.click();

    await expect(this.personalDetailsHeading).toBeVisible({
      timeout: 15000
    });

    return employeeId;
  }

  async updateFirstName(firstName: string): Promise<void> {
    await expect(this.personalDetailsHeading).toBeVisible();

    await this.firstName.fill(firstName);

    // Verify the new value before submitting.
    await expect(this.firstName).toHaveValue(firstName);

    await expect(this.saveButton).toBeVisible();
    await expect(this.saveButton).toBeEnabled();

    await this.saveButton.click();

    // Wait for the application response.
    await expect(
      this.page.getByText('Successfully Updated', {
        exact: true
      })
    ).toBeVisible({
      timeout: 15000
    });

    console.log('Update notification received for:', firstName);
    
    // Persistence will be verified after returning to Employee List.
  }
}
