import { test, expect } from '../../fixtures/test-fixtures';

const username = process.env.ADMIN_USERNAME || 'Admin';
const password = process.env.ADMIN_PASSWORD || 'admin123';

test('admin can authenticate and log out @smoke @regression', async ({ loginPage, dashboardPage, page }) => {
  await loginPage.goto();
  await loginPage.login(username, password);
  await dashboardPage.expectLoaded();
  await dashboardPage.logout();
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});

test('invalid credentials show an authentication error @smoke @auth', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.login('invalid-user-assessment', 'incorrect-password');
  await expect(loginPage.errorMessage).toBeVisible();
});
