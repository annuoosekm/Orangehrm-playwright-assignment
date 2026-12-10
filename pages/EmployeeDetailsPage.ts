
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

    this.saveButton = this.personalDetailsForm.getByRole('button', {
      name: 'Save'
    });

    this.personalDetailsHeading = page.getByRole('heading', {
      name: /Personal Details/i
    });
  }

  // Create a new employee
  async create(data: EmployeeData): Promise<string> {
    await expect(this.firstName).toBeVisible();

    await this.firstName.fill(data.firstName);
    await this.middleName.fill(data.middleName);
    await this.lastName.fill(data.lastName);

    const id = (await this.employeeId.inputValue()).trim();

    if (!id) {
      throw new Error('Employee ID is empty.');
    }

    await this.saveButton.click();

    await expect(
      this.page.getByText('Successfully Saved', { exact: true })
    ).toBeVisible({ timeout: 15000 }).catch(async () => {
      await expect(
        this.page.getByText(/Successfully/i)
      ).toBeVisible({ timeout: 5000 });
    });

    console.log('Employee created successfully. ID:', id);

    return id;
  }

  // Update employee first name
  async updateFirstName(newFirstName: string): Promise<void> {
    if (!newFirstName.trim()) {
      throw new Error('New first name cannot be empty.');
    }

    await expect(this.personalDetailsHeading).toBeVisible();
    await expect(this.firstName).toBeVisible();
    await expect(this.firstName).toBeEditable();

    const originalFirstName = await this.firstName.inputValue();

    console.log('Original first name:', originalFirstName);
    console.log('New first name:', newFirstName);

    // Clear the existing value
    await this.firstName.click();
    await this.firstName.fill('');

    // Enter the new value
    await this.firstName.fill(newFirstName);

    // Verify the value before saving
    await expect(this.firstName).toHaveValue(newFirstName, {
      timeout: 5000
    });

    console.log('First name entered successfully:', await this.firstName.inputValue());

    // Save the updated employee details
    await this.saveButton.click();

    // Verify the update notification
    await expect(
      this.page.getByText('Successfully Updated', { exact: true })
    ).toBeVisible({ timeout: 15000 });

    console.log('Employee update notification received.');
  }
}
