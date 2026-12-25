// What a person sees wrong that no journey notices.
import { WIDTHS } from '../checks.mjs';
import { admin, expect, once, portal, sheet, signIn, test } from './fixtures.mjs';

once();

/** Left edge, right edge and height of every field of a form, and the gap under its label, are the same. */
async function expectEvenFields(page, form) {
  const fields = await page.locator(`${form} input:not([type=checkbox])`).evaluateAll((inputs) => inputs.map((input) => {
    const r = input.getBoundingClientRect();
    const text = document.createRange();
    text.selectNodeContents([...input.labels[0].childNodes].find((n) => n.nodeType === 3));
    return [r.left, r.right, r.height, r.top - text.getBoundingClientRect().bottom].map(Math.round);
  }));
  expect(fields.length).toBeGreaterThan(1);
  for (const field of fields) expect(field, `${form} at ${page.viewportSize().width}px`).toEqual(fields[0]);
}

test('the fields of a form line up: sign-in, registration and password change', async ({ page }) => {
  const check = async (form) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await expectEvenFields(page, form);
    }
  };
  await page.goto('/login');
  await check('.login-card form');
  if (admin) return;
  await page.goto('/register');
  await check('main form');
  await signIn(page);
  await page.goto(portal.private.at(-1));
  await check('section[aria-labelledby="password-title"] form');
});

test('a toast stays on one line on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);
  if (admin) {
    await page.goto('/dashboard/access?facility=H-2');
    await sheet(page).getByRole('button', { name: 'Deactivate', exact: true }).click();
  } else {
    await page.getByRole('button', { name: 'Dispatch: incident 1' }).click();
  }
  const toast = page.locator('.toast');
  await expect(toast).not.toHaveText('');
  expect((await toast.boundingBox()).height).toBeLessThan(60);
});

test.describe('unknown address', () => {
  test.use({ allow: /404|Failed to load resource/ });
  test('offers the way back', async ({ page }) => {
    await page.goto('/no-such-page');
    await expect(page.getByRole('heading', { level: 1, name: 'This page does not exist.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Go to the portal' })).toHaveAttribute('href', '/dashboard');
  });
});

test('a list with nothing in it shows no empty table and says so once', async ({ page, api }) => {
  api.incidents.length = 0;
  api.dispatches.length = 0;
  await page.goto('/login');
  await page.getByRole('button', { name: 'Use the demo login' }).click();
  await expect(page).toHaveURL('/dashboard');
  if (admin) await page.goto('/dashboard/reports');
  else {
    await expect(page.getByText('All clear. There are no open incidents.')).toBeVisible();
    await expect(page.getByText('No open incidents.', { exact: true })).toHaveCount(0);
    await page.goto(portal.private[1]);
  }
  await expect(page.locator('.empty')).toBeVisible();
  const gap = await page.locator('.empty').evaluate((el) => el.getBoundingClientRect().top - document.querySelector('h1').getBoundingClientRect().bottom);
  expect(gap, 'space between the heading and the empty card').toBeGreaterThanOrEqual(12);
  await expect(page.locator('main table')).toHaveCount(0);
  if (admin) await expect(page.locator('.empty')).toHaveText('No incidents yet.'); // no filter is set
});

for (const longName of [false, true]) {
  test.describe(longName ? 'with long names' : 'with the sample names', () => {
    test.use({ apiOptions: { longName } });
    test('a table never breaks a word to fit', async ({ page }) => {
      test.skip(!admin, 'only the admin table has addresses');
      await signIn(page);
      await page.goto('/dashboard/access');
      await expect(page.locator('tbody tr').first()).toBeVisible();
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        // An email address on one line is one box; broken in the middle it is two.
        const broken = await page.locator('td small').evaluateAll((all) => all.filter((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return range.getClientRects().length > 1;
        }).length);
        expect(broken, `${width}px`).toBe(0);
      }
    });
  });
}

test('the smallest phone gets one row of controls above the queue', async ({ page }) => {
  test.skip(admin, 'the admin portal has no queue');
  await page.setViewportSize({ width: 320, height: 640 });
  await signIn(page);
  const show = await page.locator('.filter-bar .segmented').boundingBox();
  const add = await page.getByRole('button', { name: 'Manual dispatch' }).boundingBox();
  expect(Math.abs(show.y + show.height / 2 - (add.y + add.height / 2))).toBeLessThan(2);
});

test('the links under the sign-in card never leave one alone on a line', async ({ page }) => {
  await page.goto('/login');
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    const tops = await page.locator('.links a').evaluateAll((all) => all.map((a) => Math.round(a.getBoundingClientRect().top)));
    // All on one line, or one under another.
    expect([1, tops.length], `${width}px`).toContain(new Set(tops).size);
  }
});

test('a status stands on the same line as the words beside it', async ({ page }) => {
  test.skip(portal.kind !== 'police', 'only the police account puts words beside a status');
  await signIn(page);
  await page.goto('/dashboard/profile');
  const line = page.locator('p', { hasText: 'Station ID' });
  await expect(line).toBeVisible();
  // The bottom of the letters of each text; the two sizes differ by under a pixel.
  const bottoms = await line.evaluate((p) => [p.querySelector('.status').lastChild, p.lastElementChild.firstChild].map((node) => {
    const range = document.createRange();
    range.selectNodeContents(node.parentElement);
    range.setStart(node, 0);
    range.setEnd(node, node.length);
    return range.getBoundingClientRect().bottom;
  }));
  expect(Math.abs(bottoms[0] - bottoms[1])).toBeLessThan(2);
});
