import { expectBlur, expectGlassContrast, expectNoticeClear, expectScrollbars, expectSheetKeyboard, withoutBackdropFilter } from '../checks.mjs';
import { accountMenu, admin, expect, portal, row, sheet, signIn, test } from './fixtures.mjs';

const opener = (page) => (admin ? page.getByRole('button', { name: 'Deactivate Demo General Hospital' }) : row(page, 4).locator('.row-open'));
const work = async (page) => {
  await signIn(page);
  if (admin) await page.goto('/dashboard/access');
};

for (const colorScheme of ['light', 'dark']) {
  test(`${colorScheme}: text keeps its contrast on the login card, bars, menu, sheet and toast`, async ({ page, viewport }) => {
    // Keep the toast up while it is measured.
    await page.addInitScript(() => { const later = window.setTimeout; window.setTimeout = (f, ms, ...a) => (ms === 3200 ? 0 : later(f, ms, ...a)); });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/login');
    await work(page);
    await expectGlassContrast(page, 'header.top');
    await expectGlassContrast(page, '.filter-bar .segmented');
    if (viewport.width < 700) await expectGlassContrast(page, 'nav.tabs');
    await accountMenu(page);
    await expectGlassContrast(page, '.menu');
    await page.keyboard.press('Escape');
    await opener(page).click();
    await expect(sheet(page)).toBeVisible();
    await expectGlassContrast(page, 'dialog.sheet');
    if (admin) await sheet(page).getByRole('button', { name: 'Deactivate', exact: true }).click();
    else {
      await page.keyboard.press('Escape');
      await row(page, 4).getByRole('button', { name: 'Dispatch: incident 4' }).click();
    }
    await expect(page.locator('.toast')).not.toHaveText('');
    await expectGlassContrast(page, '.toast');
  });
}

for (const colorScheme of ['light', 'dark']) {
  test(`${colorScheme}: the glass still blurs when the lens cannot draw`, async ({ page, viewport }) => {
    await page.addInitScript(() => { const later = window.setTimeout; window.setTimeout = (f, ms, ...a) => (ms === 3200 ? 0 : later(f, ms, ...a)); });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await work(page);
    await expectBlur(page, 'header.top');
    await expectBlur(page, '.filter-bar .segmented');
    if (viewport.width < 700) await expectBlur(page, 'nav.tabs');
    if (!admin) await expectBlur(page, '.filter-bar .manual');
    await accountMenu(page);
    await expectBlur(page, '.menu');
    await page.keyboard.press('Escape');
    for (const url of admin ? ['/dashboard/access?facility=H-1'] : ['/dashboard?incident=4', '/dashboard?manual=1']) {
      await page.goto(url);
      await expectBlur(page, 'dialog.sheet');
    }
    if (admin) await sheet(page).getByRole('button', { name: 'Deactivate', exact: true }).click();
    else {
      await page.goto('/dashboard');
      await row(page, 4).getByRole('button', { name: 'Dispatch: incident 4' }).click();
    }
    await expect(page.locator('.toast')).not.toHaveText('');
    await expectBlur(page, '.toast');
  });
}

test('no raw scrollbars, and no sheet covers the demo notice', async ({ page }) => {
  await work(page);
  for (const [width, height] of [[390, 844], [320, 640]]) {
    await page.setViewportSize({ width, height });
    for (const path of portal.private) {
      await page.goto(path);
      await expect(page.locator('main .queue, main table, main .panel').first()).toBeVisible();
      await expectScrollbars(page);
    }
    // The incident sheet after a dispatch is the tallest one.
    for (const url of admin ? ['/dashboard/access?facility=H-1'] : ['/dashboard?incident=2', '/dashboard?manual=1']) {
      await page.goto(url);
      await expect(sheet(page)).toBeVisible();
      await expectScrollbars(page);
      await expectNoticeClear(page);
    }
  }
});

test('keyboard: a sheet holds focus, Esc returns it', async ({ page }) => {
  await work(page);
  await expectSheetKeyboard(page, opener(page), sheet(page));
});

test('keyboard: the menu takes focus and Esc gives it back', async ({ page }) => {
  await work(page);
  const button = page.getByRole('button', { name: /^Account:/ });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.menu a')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await expect(page.locator('.menu')).toBeHidden();
});

test('the theme switch is remembered and applied before the page is drawn', async ({ page }) => {
  await page.addInitScript(() => {
    new MutationObserver((_, watcher) => {
      if (!document.body) return;
      window.themeAtFirstPaint = document.documentElement.dataset.theme;
      watcher.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await work(page);
  await accountMenu(page);
  await page.getByRole('switch', { name: 'Dark appearance' }).check();
  await page.reload();
  expect(await page.evaluate(() => window.themeAtFirstPaint)).toBe('dark');
});

// The main job, with a preference switched on.
async function use(page) {
  await work(page);
  await opener(page).click();
  await sheet(page).getByRole('button', { name: admin ? 'Deactivate' : 'Dispatch', exact: true }).click();
  // The admin's sheet closes with a toast; an incident sheet stays and shows the new state.
  await expect(admin ? page.locator('.toast') : sheet(page)).toContainText(admin ? 'Deactivated' : 'was dispatched');
}
const solid = (page) => page.getByRole('banner').evaluate((el) => {
  const s = getComputedStyle(el);
  return s.backdropFilter === 'none' || s.webkitBackdropFilter === 'none';
});

test('reduced motion works', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await use(page);
  expect(await page.getByRole('banner').evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(0.01);
});

test('more contrast: solid bars', async ({ page }) => {
  await page.emulateMedia({ contrast: 'more' });
  await use(page);
  expect(await solid(page)).toBe(true);
});

test('forced colours: controls are outlined', async ({ page, browserName }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await use(page);
  // WebKit has no forced-colours mode to switch on.
  if (browserName === 'webkit') return;
  expect(await page.getByRole('banner').evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('solid');
});

test('reduced transparency: solid bars, no lens', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can emulate this preference');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
  await use(page);
  expect(await solid(page)).toBe(true);
  await expect(page.locator('body > svg filter')).toHaveCount(0);
});

test('no backdrop-filter: solid bars', async ({ page }) => {
  await withoutBackdropFilter(page);
  await use(page);
  expect(await solid(page)).toBe(true);
});
