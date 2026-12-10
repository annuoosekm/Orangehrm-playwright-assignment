import { test, expect } from '../../fixtures/test-fixtures';
import { LoginPage } from '../../pages/LoginPage';

test('admin sees administration and employee-management navigation @smoke @access', async ({
  loginPage, dashboardPage
}) => {
  await loginPage.goto();
  await loginPage.login(
    process.env.ADMIN_USERNAME || 'Admin',
    process.env.ADMIN_PASSWORD || 'admin123'
  );
  await dashboardPage.expectLoaded();
  await expect(dashboardPage.adminMenu).toBeVisible();
  await expect(dashboardPage.pimMenu).toBeVisible();
});

test('restricted account has only its configured permissions @regression @access', async ({ page }) => {
  const username = process.env.RESTRICTED_USERNAME;
  const password = process.env.RESTRICTED_PASSWORD;
  test.skip(!username || !password, 'Set RESTRICTED_USERNAME and RESTRICTED_PASSWORD to validate a real restricted role.');
  const login = new LoginPage(page);
  await login.goto();
  await login.login(username!, password!);
  await expect(page).not.toHaveURL(/auth\/login/, { timeout: 10_000 });

  // This is a configurable baseline, not a universal OrangeHRM permission rule.
  // Adapt expected visible/hidden modules to the role assigned to the supplied account.
  const adminLink = page.getByRole('link', { name: 'Admin' });
  await expect(adminLink).toBeHidden();
});
