import { accountMenu, admin, expect, portal, sheet, signIn, test } from './fixtures.mjs';

// Fixed day and fixed data, so only a change to the interface changes a picture.
const NOW = new Date('2027-01-15T12:00:00Z');
test.use({ apiOptions: { now: NOW.getTime() }, timezoneId: 'UTC' });

async function shot(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot(`${name}.png`);
}

for (const colorScheme of ['light', 'dark']) {
  test.describe(`@screens ${colorScheme}`, () => {
    test.use({ colorScheme });
    test.beforeEach(async ({ page }) => {
      await page.clock.setFixedTime(NOW);
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme });
    });

    test('login, main screens, menu and sheet', async ({ page }) => {
      await page.goto('/login');
      await shot(page, `login-${colorScheme}`);
      await signIn(page);
      await shot(page, `main-${colorScheme}`);
      for (const path of portal.private.slice(1)) {
        await page.goto(path);
        await expect(page.locator('main .queue, main table, main .panel').first()).toBeVisible();
        await shot(page, `${path.split('/').at(-1)}-${colorScheme}`);
      }
      await page.goto('/dashboard');
      await expect(page.locator(admin ? '.columns' : '.queue')).toBeVisible();
      await accountMenu(page);
      await shot(page, `menu-${colorScheme}`);
      await page.goto(admin ? '/dashboard/access?facility=H-1' : '/dashboard?incident=2');
      await expect(sheet(page)).toBeVisible();
      await shot(page, `sheet-${colorScheme}`);
    });
  });
}
