
import { test, expect } from '../../fixtures/test-fixtures';
import { uniqueEmployeeData } from '../../utils/test-data';

const username = process.env.ADMIN_USERNAME || 'Admin';
const password = process.env.ADMIN_PASSWORD || 'admin123';

test(
  'create, search, update and delete an employee @regression @employee',
  async ({
    loginPage,
    dashboardPage,
    employeeListPage,
    employeeDetailsPage,
    page
  }) => {
    const employee = uniqueEmployeeData();

    const updatedFirstName = `${employee.firstName}Edit`;

    // =====================================
    // 1. LOGIN
    // =====================================

    await loginPage.goto();

    await loginPage.login(username, password);

    await dashboardPage.expectLoaded();

    // =====================================
    // 2. CREATE EMPLOYEE
    // =====================================

    await employeeListPage.goto();

    await employeeListPage.addButton.click();

    await expect(
      page.getByRole('heading', {
        name: 'Add Employee'
      })
    ).toBeVisible();

    const employeeId = await employeeDetailsPage.create(employee);

    console.log('Created Employee ID:', employeeId);
    console.log('Created Employee Name:', employee.firstName);

    // =====================================
    // 3. VERIFY CREATED EMPLOYEE
    // =====================================

    await employeeListPage.goto();

    await employeeListPage.searchById(employeeId);

    await employeeListPage.expectEmployeePresentById(employeeId);

    await expect(
      employeeListPage.rowForId(employeeId)
    ).toContainText(employee.firstName);

    console.log('Employee creation verified.');

    // =====================================
    // 4. OPEN EMPLOYEE DETAILS
    // =====================================

    await employeeListPage
      .rowForId(employeeId)
      .getByRole('button')
      .first()
      .click();

    await expect(
      page.getByRole('heading', {
        name: /Personal Details/i
      })
    ).toBeVisible();

    // =====================================
    // 5. UPDATE EMPLOYEE
    // =====================================

    await employeeDetailsPage.updateFirstName(
      updatedFirstName
    );

    // =====================================
    // 6. VERIFY UPDATED EMPLOYEE
    // =====================================

    await employeeListPage.goto();

    await employeeListPage.searchById(employeeId);

    await employeeListPage.expectEmployeePresentById(employeeId);

    const updatedEmployeeRow =
      employeeListPage.rowForId(employeeId);

    console.log(
      'Employee record after update:',
      await updatedEmployeeRow.innerText()
    );

    await expect(updatedEmployeeRow).toContainText(
      updatedFirstName,
      {
        timeout: 15000
      }
    );

    console.log('Employee update verified.');

    // =====================================
    // 7. REOPEN AND VERIFY SAVED VALUE
    // =====================================

    await updatedEmployeeRow
      .getByRole('button')
      .first()
      .click();

    await expect(
      page.getByRole('heading', {
        name: /Personal Details/i
      })
    ).toBeVisible();

    await expect(
      employeeDetailsPage.firstName
    ).toHaveValue(updatedFirstName);

    console.log('Updated first name persisted.');

    // =====================================
    // 8. DELETE EMPLOYEE
    // =====================================

    await employeeListPage.goto();

    await employeeListPage.searchById(employeeId);

    const employeeRow =
      employeeListPage.rowForId(employeeId);

    await expect(employeeRow).toBeVisible();

    await employeeRow
      .getByRole('button')
      .last()
      .click();

    const confirmDelete = page.getByRole('button', {
      name: 'Yes, Delete'
    });

    await expect(confirmDelete).toBeVisible();

    await confirmDelete.click();

    await expect(
      page.getByText(/Successfully Deleted/i)
    ).toBeVisible({
      timeout: 15000
    });

    console.log('Employee deleted.');

    // =====================================
    // 9. VERIFY DELETION
    // =====================================

    await employeeListPage.goto();

    await employeeListPage.searchById(employeeId);

    await employeeListPage.expectEmployeeAbsentById(employeeId);

    console.log('Employee deletion verified.');

    // =====================================
    // 10. LOGOUT
    // =====================================

    await dashboardPage.logout();

    console.log('Test completed successfully.');
  }
);
