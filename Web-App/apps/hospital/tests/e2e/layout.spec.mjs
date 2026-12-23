import { expectAccessible, expectLayout, expectLinks, expectTouchTargets, WIDTHS } from '../checks.mjs';
import { accountMenu, admin, expect, once, portal, sheet, signIn, test } from './fixtures.mjs';

once();
test.use({ apiOptions: { longName: true } });

const go = (path) => async (page) => {
  await signIn(page);
  await page.goto(path);
  await expect(page.locator('main .queue, main table, main .panel').first()).toBeVisible();
};
const withSheet = (path) => async (page) => {
  await signIn(page);
  await page.goto(path);
  await expect(sheet(page)).toBeVisible();
};

// Every screen and open sheet: how to get there.
const SCREENS = {
  ...Object.fromEntries(portal.public.map((path) => [path, async (page) => { await page.goto(path); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); }])),
  ...Object.fromEntries(portal.private.map((path) => [path, go(path)])),
  menu: async (page) => { await signIn(page); await accountMenu(page); },
  ...(admin ? { 'confirm sheet': withSheet('/dashboard/access?facility=H-1') } : { 'incident sheet': withSheet('/dashboard?incident=2'), 'manual sheet': withSheet('/dashboard?manual=1') }),
};

for (const [name, open] of Object.entries(SCREENS)) {
  test(`${name}: layout at every width and touch targets`, async ({ page }) => {
    await open(page);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
      // The preview behind the login card is decoration, cut by the window on purpose.
      await expectLayout(page, { ignore: '.preview' });
      if (name !== 'menu' || width === WIDTHS[0]) await expectTouchTargets(page);
    }
  });

  test(`${name}: axe in light and dark`, async ({ page }) => {
    await open(page);
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await expectAccessible(page);
    }
  });
}

test('links and images answer on every page', async ({ page, request }) => {
  await signIn(page);
  for (const path of portal.private) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expectLinks(page, request);
  }
});

test('the filter bar keeps a gap under the top bar when scrolled', async ({ page }) => {
  await signIn(page);
  await page.goto(portal.filtered);
  await expect(page.locator('.filter-bar')).toBeVisible();
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 420 });
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    const top = await page.getByRole('banner').boundingBox();
    const filter = await page.locator('.filter-bar .segmented').boundingBox();
    expect(filter.y - (top.y + top.height), `${width}px`).toBeGreaterThanOrEqual(10);
  }
});
