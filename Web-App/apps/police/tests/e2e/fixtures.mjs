import { expect, test as base } from '@playwright/test';
import { watch } from '../checks.mjs';
import { fakeApi } from './fake-api.mjs';
import { portal } from './portal.mjs';

export { expect, portal };
export const admin = portal.kind === 'admin';
export const BANNER = 'Demo. Not connected to real emergency services. Sample data resets every 15 minutes.';

// Every test gets the fake API, so none can reach a real one, and fails on console errors.
export const test = base.extend({
  apiOptions: [{}, { option: true }],
  allow: [null, { option: true }], // one pattern for console errors a test causes on purpose
  api: [async ({ page, apiOptions }, provide) => {
    const api = fakeApi(apiOptions);
    await api.install(page);
    await provide(api);
  }, { auto: true }],
  healthy: [async ({ page, allow }, provide) => {
    const check = watch(page, { allow: allow ? [allow] : [] });
    await provide();
    check();
  }, { auto: true }],
});

// Checks that set their own window size run once, in the desktop project.
export const once = () => test.skip(({ viewport }) => viewport.width < 700, 'sets its own widths');

export const sheet = (page) => page.locator('dialog.sheet');
export const row = (page, id) => page.locator('.queue li').filter({ has: page.locator('strong', { hasText: new RegExp(`^#${id}$`) }) });
export const nav = (page, name) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true }).filter({ visible: true });

export async function signIn(page) {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Use the demo login' }).click();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.locator(admin ? '.columns' : '.queue')).toBeVisible();
}

export const accountMenu = async (page) => {
  await page.getByRole('button', { name: /^Account:/ }).click();
  await expect(page.locator('.menu')).toBeVisible();
};
