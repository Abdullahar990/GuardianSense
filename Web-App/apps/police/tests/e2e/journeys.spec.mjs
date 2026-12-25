import { admin, BANNER, expect, accountMenu, nav, portal, row, sheet, signIn, test } from './fixtures.mjs';

if (!admin) {
  test('demo login, dispatch, En Route, Resolved, sign out', async ({ page }) => {
    await signIn(page);
    await expect(page.locator('.totals')).toContainText('waiting for a');
    await expect(row(page, 4)).toContainText('Unassigned');
    await row(page, 4).getByRole('button', { name: 'Dispatch: incident 4' }).click();
    await expect(row(page, 4)).toContainText('Pending');
    await expect(page.locator('.toast')).toHaveText('Dispatched to incident #4');
    await row(page, 4).getByRole('button', { name: /Mark En Route/ }).click();
    await expect(row(page, 4)).toContainText('En Route');
    await row(page, 4).getByRole('button', { name: /Resolve/ }).click();
    await expect(row(page, 4)).toHaveCount(0);
    await nav(page, portal.history).click();
    await expect(page.getByRole('row').filter({ hasText: '#4' })).toContainText('Resolved');
    await accountMenu(page);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/login');
  });

  test('needs action first, then newest; the order is said and kept; the filter is in the URL', async ({ page }) => {
    await signIn(page);
    await expect(page.getByText('Needing action first, then newest.')).toBeVisible();
    await expect(page.locator('.queue li strong')).toHaveText(portal.order);
    // Open one, act on it and refresh: the sheet stays on it and no row moves.
    await row(page, 4).locator('.row-open').click();
    await sheet(page).getByRole('button', { name: 'Dispatch', exact: true }).click();
    await expect(sheet(page)).toContainText('was dispatched');
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(sheet(page).getByRole('heading', { level: 2 })).toHaveText('Incident #4');
    await expect(page.locator('.queue li strong')).toHaveText(portal.order);
    await page.reload();
    await page.getByRole('button', { name: 'Close' }).click();
    await page.getByRole('button', { name: 'Unassigned', exact: true }).click();
    await expect(page).toHaveURL('/dashboard?show=unassigned');
    await expect(page.locator('.queue li')).toHaveCount(portal.unassigned - 1); // one was just dispatched
    await page.getByRole('button', { name: 'Ours' }).click();
    await expect(page.locator('.queue li')).toHaveCount(2);
  });

  test('the incident sheet acts, copies and closes with Back', async ({ page, context, browserName }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await signIn(page);
    await row(page, 4).locator('.row-open').click();
    await expect(page).toHaveURL('/dashboard?incident=4');
    await expect(sheet(page)).toContainText('31.6000, 74.4000');
    await expect(sheet(page).getByRole('img')).toBeVisible();
    if (browserName === 'chromium') {
      await sheet(page).getByRole('button', { name: 'Copy coordinates' }).click();
      await expect(sheet(page).getByRole('button', { name: 'Copied' })).toBeVisible();
    }
    await sheet(page).getByRole('button', { name: 'Dispatch', exact: true }).click();
    await expect(sheet(page)).toContainText('was dispatched');
    await page.goBack();
    await expect(sheet(page)).toBeHidden();
    await expect(page).toHaveURL('/dashboard');
  });

  test.describe('refused id', () => {
    test.use({ allow: /^404 http|Failed to load resource/ });
    test('manual dispatch by id', async ({ page }) => {
      await signIn(page);
      await page.getByRole('button', { name: 'Manual dispatch' }).click();
      await sheet(page).getByLabel('Incident ID').fill('99');
      await sheet(page).getByRole('button', { name: 'Dispatch', exact: true }).click();
      await expect(sheet(page).getByRole('alert')).toHaveText('Incident not found');
      await sheet(page).getByLabel('Incident ID').fill('4');
      await sheet(page).getByRole('button', { name: 'Dispatch', exact: true }).click();
      await expect(sheet(page)).toBeHidden();
      await expect(row(page, 4)).toContainText('Pending');
    });
  });

  test('keyboard: arrows move through the queue and Enter opens', async ({ page }) => {
    await signIn(page);
    const rows = page.locator('.row-open');
    await rows.first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(rows.nth(1)).toBeFocused();
    await page.keyboard.press('End');
    await expect(rows.last()).toBeFocused();
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    await expect(sheet(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(rows.first()).toBeFocused();
  });

  test('history: search and filter', async ({ page }) => {
    await signIn(page);
    await nav(page, portal.history).click();
    await expect(page.locator('tbody tr').first()).toBeVisible();
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await page.getByRole('searchbox').fill('#5');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await page.getByRole('searchbox').fill('nothing like this');
    await expect(page.getByText('No dispatches match.')).toBeVisible();
  });
} else {
  test('demo login, overview, deactivate and activate with a confirmation, sign out', async ({ page }) => {
    await signIn(page);
    await expect(page.locator('.columns')).toContainText('Demo Northern Hospital');
    await nav(page, 'Facilities').click();
    await page.getByRole('button', { name: 'Deactivate Demo Canal Station' }).click();
    await expect(sheet(page).getByRole('button', { name: 'Keep active' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(sheet(page)).toBeHidden();
    await page.getByRole('button', { name: 'Deactivate Demo Canal Station' }).click();
    await sheet(page).getByRole('button', { name: 'Deactivate', exact: true }).click();
    await expect(sheet(page)).toBeHidden();
    const canal = page.getByRole('row').filter({ hasText: 'Demo Canal Station' });
    await expect(canal).toContainText('Inactive');
    await page.getByRole('button', { name: 'Activate Demo Canal Station' }).click();
    await sheet(page).getByRole('button', { name: 'Activate', exact: true }).click();
    await expect(canal.getByRole('button', { name: /^Deactivate/ })).toBeVisible();
    await accountMenu(page);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/login');
  });

  test('old URLs open the matching facility filter', async ({ page }) => {
    await signIn(page);
    for (const [path, name, count] of [['hospital', 'Hospitals', 3], ['police', 'Stations', 3], ['access', 'All', 6]]) {
      await page.goto(`/dashboard/${path}`);
      await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('tbody tr')).toHaveCount(count);
    }
    await page.getByRole('searchbox').fill('islamabad');
    await expect(page.locator('tbody tr')).toHaveCount(2);
  });

  test('incidents filter by date and department; activity is listed', async ({ page }) => {
    await signIn(page);
    await nav(page, 'Incidents').click();
    await expect(page.locator('tbody tr')).toHaveCount(6);
    await page.getByRole('button', { name: 'Police', exact: true }).click();
    await expect(page.locator('tbody tr')).toHaveCount(2);
    await page.getByLabel('From').fill('2099-01-01');
    await expect(page.getByText('No incidents match these filters.')).toBeVisible();
    await nav(page, 'Activity').click();
    await expect(page.locator('.timeline li')).toHaveCount(6);
  });
}

test('the demo banner is on every page', async ({ page }) => {
  for (const path of portal.public) {
    await page.goto(path);
    await expect(page.getByText(BANNER)).toBeVisible();
  }
  await signIn(page);
  for (const path of portal.private) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText(BANNER)).toBeVisible();
  }
});

test('a selection that ends outside the sheet does not close it, a press outside does', async ({ page }) => {
  test.skip(admin, 'the admin portal has no sheet with a field');
  await signIn(page);
  await page.getByRole('button', { name: 'Manual dispatch' }).click();
  const input = sheet(page).getByRole('spinbutton').or(sheet(page).getByRole('textbox')).first();
  await input.fill('4');
  const field = await input.boundingBox();
  await page.mouse.move(field.x + 20, field.y + field.height / 2);
  await page.mouse.down();
  await page.mouse.move(3, 3, { steps: 6 }); // the corner is outside every sheet
  await page.mouse.up();
  await expect(input).toHaveValue('4');
  await page.mouse.click(3, 3);
  await expect(sheet(page)).toHaveCount(0);
});
