import { admin, expect, portal, row, signIn, test } from './fixtures.mjs';

// The browser logs every failed request; these tests make them on purpose.
test.use({ allow: /Failed to load resource|^(401|403|409|500|503) http|access control|NetworkError|ERR_FAILED|Cross-Origin Request Blocked/i });

const UNREACHABLE = 'The demo database is not answering. Please try again in a minute.';
const data = admin ? /\/admin\/(dashboard|hospitals|incidents|police)/ : /incidents\/active|dispatches/;

test('a wrong password is refused with a reason', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(portal.email);
  await page.getByLabel('Password', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Invalid email or password' })).toBeVisible();
  await expect(page).toHaveURL('/login');
});

test('a signed-out visitor is sent to the login page', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL('/login');
});

test('a sleeping database shows a message and Retry works', async ({ page, api }) => {
  api.fail(data, 503);
  await page.goto('/login');
  await page.getByRole('button', { name: 'Use the demo login' }).click();
  await expect(page.getByRole('alert').filter({ hasText: UNREACHABLE })).toBeVisible();
  api.heal();
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.locator(admin ? '.columns' : '.queue')).toBeVisible();
});

test('a session that ended goes back to the login page and says so', async ({ page, api }) => {
  await signIn(page);
  api.fail(data, 401);
  await page.goto('/dashboard');
  await expect(page).toHaveURL('/login?ended=1');
  await expect(page.getByText('Your session has ended')).toBeVisible();
});

if (!admin) {
  test('a refused dispatch shows the server message and keeps the session', async ({ page, api }) => {
    await signIn(page);
    api.dispatches.push({ dispatch_id: 50, incident_id: 4, responder_type: portal.responder, hospital_id: 2, station_id: 2, dispatch_status: 'Pending', dispatched_at: new Date().toISOString() });
    await row(page, 4).getByRole('button', { name: 'Dispatch: incident 4' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'already been dispatched' })).toBeVisible();
    await expect(row(page, 4)).toContainText('Assigned elsewhere');
    await expect(row(page, 4).getByRole('button', { name: /Dispatch/ })).toHaveCount(0);
  });

  test('an empty queue says all clear', async ({ page, api }) => {
    api.incidents.forEach((i) => (i.is_active = false));
    api.dispatches.forEach((d) => (d.dispatch_status = 'Resolved'));
    await page.goto('/login');
    await page.getByRole('button', { name: 'Use the demo login' }).click();
    await expect(page.getByText('All clear. There are no open incidents.')).toBeVisible();
  });

  test('registration and password change are off in the demo', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByText('Registration is off in this demo.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Submit registration' })).toBeDisabled();
    await signIn(page);
    await page.goto(portal.private.at(-1));
    await expect(page.getByRole('button', { name: 'Update password' })).toBeDisabled();
  });
}
