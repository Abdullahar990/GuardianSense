// Pictures of every screen and state, for a person to look at. Runs only when TOUR names a folder.
import { WIDTHS } from '../checks.mjs';
import { admin, expect, portal, sheet, test } from './fixtures.mjs';

const OUT = process.env.TOUR;
const HEIGHTS = [640, 844, 1024, 768, 900, 1080];
test.skip(!OUT, 'set TOUR to a folder');
test.skip(({ viewport }) => viewport.width < 700, 'sets its own widths');
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] }, allow: /./ });
test.describe.configure({ timeout: 300_000 });

/** `after` scrolls or checks once the size is set. */
async function shots(page, state, after) {
  await page.evaluate(() => document.fonts.ready);
  for (const [i, width] of WIDTHS.entries()) {
    await page.setViewportSize({ width, height: HEIGHTS[i] });
    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await after?.();
      await page.waitForTimeout(120);
      await page.screenshot({ path: `${OUT}/${state}__${width}-${theme}.png` });
    }
  }
}
const to = (page, where) => () => page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), where);
const sheetTo = (page, where) => () => page.evaluate((y) => (document.querySelector('.sheet-scroll').scrollTop = y), where);
const name = (path) => path.replace(/^\/(dashboard\/)?/, '').replace('/', '-') || 'home';

async function enter(page, path = '/dashboard') {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/login');
  await page.getByRole('button', { name: 'Use the demo login' }).click();
  await expect(page).toHaveURL('/dashboard');
  if (path !== '/dashboard') await page.goto(path);
  await page.waitForLoadState('networkidle');
}
async function visit(page, path) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}
async function all(page, state) {
  await shots(page, state, to(page, 0));
  await shots(page, `${state}-mid`, to(page, 160));
  await shots(page, `${state}-end`, to(page, 99999));
}
async function opened(page, state) {
  await expect(sheet(page)).toBeVisible();
  await shots(page, state, sheetTo(page, 0));
  await shots(page, `${state}-end`, sheetTo(page, 99999));
}

test('public pages', async ({ page }) => {
  for (const path of portal.public) {
    await visit(page, path);
    await all(page, name(path));
  }
  await visit(page, '/login?ended=1');
  await shots(page, 'login-ended');
  await page.getByLabel('Email').fill(portal.email);
  await page.getByLabel('Password', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: 'Show password' }).click();
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.locator('.login-card .alert')).toBeVisible();
  await shots(page, 'login-wrong');
  await shots(page, 'login-wrong-end', to(page, 99999));
  await visit(page, '/no-such-page');
  await shots(page, 'not-found');
});

test('signed in pages', async ({ page }) => {
  await enter(page);
  for (const path of portal.private) {
    await visit(page, path);
    await all(page, name(path));
  }
  await visit(page, '/dashboard');
  await page.getByRole('button', { name: /^Account:/ }).click();
  await shots(page, 'menu');
});

test('sheets and filters', async ({ page }) => {
  if (admin) {
    await enter(page, '/dashboard/access?facility=H-1');
    await opened(page, 'sheet-deactivate');
    await visit(page, '/dashboard/access?facility=H-3');
    await opened(page, 'sheet-activate');
    await visit(page, '/dashboard/access');
    await page.getByRole('searchbox').fill('nothing like this');
    await shots(page, 'search-none');
    await visit(page, '/dashboard/reports');
    await page.getByLabel('From').fill('2099-01-01');
    await shots(page, 'reports-none');
    await visit(page, '/dashboard/access?facility=H-2');
    await sheet(page).getByRole('button', { name: 'Deactivate', exact: true }).click();
    await expect(page.locator('.toast')).not.toHaveText('');
    await page.evaluate(() => (window.__keep = true));
    await shots(page, 'toast');
    return;
  }
  await enter(page, '/dashboard?incident=4');
  await opened(page, 'sheet-unassigned');
  await sheet(page).getByRole('button', { name: 'Dispatch', exact: true }).click();
  await expect(sheet(page)).toContainText('was dispatched');
  await opened(page, 'sheet-pending');
  await sheet(page).getByRole('button', { name: 'Mark En Route' }).click();
  await expect(sheet(page).getByRole('button', { name: 'Resolve' })).toBeVisible();
  await opened(page, 'sheet-enroute');
  await sheet(page).getByRole('button', { name: 'Resolve' }).click();
  await expect(sheet(page).getByRole('button', { name: 'Resolve' })).toHaveCount(0);
  await opened(page, 'sheet-resolved');
  await visit(page, '/dashboard?incident=3');
  await opened(page, 'sheet-other');
  await visit(page, '/dashboard?manual=1');
  await opened(page, 'sheet-manual');
  await sheet(page).getByLabel('Incident ID').fill('99');
  await sheet(page).getByRole('button', { name: 'Dispatch', exact: true }).click();
  await expect(sheet(page).getByRole('alert')).toBeVisible();
  await opened(page, 'sheet-manual-error');
  await visit(page, '/dashboard?show=ours');
  await shots(page, 'filter-ours');
  await visit(page, portal.private[1]);
  await page.getByRole('searchbox').fill('nothing like this');
  await shots(page, 'search-none');
  await page.getByRole('searchbox').fill('');
  await page.getByRole('button', { name: /Open incident/ }).first().click();
  await opened(page, 'sheet-history');
  await visit(page, '/dashboard');
  await page.getByRole('button', { name: /^Dispatch: incident 1/ }).click();
  await expect(page.locator('.toast')).not.toHaveText('');
  await shots(page, 'toast');
});

test('empty, loading, error and asleep', async ({ page, api }) => {
  await enter(page);
  const data = /incidents|dispatches|admin\/(dashboard|hospitals|police|activity|reports)/;
  const pages = admin ? ['/dashboard', '/dashboard/access', '/dashboard/reports', '/dashboard/activity'] : ['/dashboard', portal.private[1]];
  api.fail(data, 503);
  for (const path of pages) {
    await visit(page, path);
    await shots(page, `asleep-${name(path)}`);
  }
  api.heal();
  await visit(page, '/dashboard');
  api.fail(data, 503);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByRole('alert').first()).toBeVisible();
  await shots(page, 'stale');
  api.heal();
  api.incidents.forEach((i) => (i.is_active = false));
  api.dispatches.forEach((d) => (d.dispatch_status = 'Resolved'));
  if (admin) {
    api.incidents.length = 0;
    api.dispatches.length = 0;
    api.hospitals.forEach((h) => (h.is_active = true));
    await visit(page, '/dashboard/activity');
    await shots(page, 'empty-activity');
    await visit(page, '/dashboard/reports');
    await shots(page, 'empty-reports');
  }
  await visit(page, '/dashboard');
  await shots(page, 'empty-home');
  if (!admin) {
    api.dispatches.length = 0;
    await visit(page, portal.private[1]);
    await shots(page, 'empty-history');
  }
  await page.route(/\/api\//, () => {});
  await page.goto(pages[1]);
  await expect(page.getByRole('status').filter({ hasText: /Loading|Counting/ }).first()).toBeVisible();
  await shots(page, 'loading');
});

test.describe('long names', () => {
  test.use({ apiOptions: { longName: true } });
  test('long names', async ({ page }) => {
    await enter(page);
    const pages = admin ? ['/dashboard/access', '/dashboard/settings'] : [portal.private.at(-1)];
    for (const path of pages) {
      await visit(page, path);
      await all(page, `long-${name(path)}`);
    }
    await page.getByRole('button', { name: /^Account:/ }).click();
    await shots(page, 'long-menu');
    if (admin) {
      await visit(page, '/dashboard/access?facility=H-1');
      await opened(page, 'long-sheet');
    }
  });
});
