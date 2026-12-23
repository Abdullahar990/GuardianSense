// @api: the real backend on a local Supabase (CI only, see shared-ui/ci/test-db.sh). Never the live API.
import { expect, test } from '@playwright/test';
import { portal } from './portal.mjs';

test('@api login, work, sign out against the real backend', async ({ page }) => {
  test.skip(process.env.API_E2E !== 'true' || !process.env.NEXT_PUBLIC_API_URL?.startsWith('http://localhost:'), 'needs the local backend');
  await page.goto('/login');
  await page.getByRole('button', { name: 'Use the demo login' }).click();
  await expect(page).toHaveURL('/dashboard');

  if (portal.kind === 'admin') {
    // The admin does not dispatch: it switches a facility off and on again.
    await page.goto('/dashboard/access');
    for (const verb of ['Deactivate', 'Activate']) {
      await page.getByRole('button', { name: `${verb} Demo Canal Station` }).click();
      await page.locator('dialog.sheet').getByRole('button', { name: verb, exact: true }).click();
      await expect(page.locator('dialog.sheet')).toBeHidden();
    }
  } else {
    // Incident 4 is unassigned after reset_demo(). The other portal's dispatch does not matter.
    const row = page.locator('.queue li').filter({ has: page.locator('strong', { hasText: /^#4$/ }) });
    await row.getByRole('button', { name: 'Dispatch: incident 4' }).click();
    await expect(row).toContainText('Pending');
    await row.getByRole('button', { name: /Mark En Route/ }).click();
    await expect(row).toContainText('En Route');
    await row.getByRole('button', { name: /Resolve/ }).click();
    await expect(row).toHaveCount(0);
  }

  await page.getByRole('button', { name: /^Account:/ }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/login');
});
