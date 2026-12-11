import { expect, test } from '@playwright/test';

test('upgrade, updates, synchronous moves and remounts', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/tests/fixture.html');
  const button = page.getByRole('button', { name: 'before:0' });
  await expect(button).toHaveCSS('color', 'rgb(20, 75, 50)');
  const original = await button.elementHandle();
  await button.click();
  const counter = page.locator('kit-counter');
  const host = await counter.elementHandle();
  await host.evaluate((el) => {
    document.querySelector('aside').append(el);
    el.value = { name: 'after' };
  });
  await expect(page.getByRole('button')).toHaveText('after:1');
  expect(await original.evaluate((el) => el.isConnected)).toBe(true);
  await expect(counter).toHaveJSProperty('root', 'public property');
  expect(await counter.getAttribute('data-cleanups')).toBeNull();
  await host.evaluate((el) => el.remove());
  await expect.poll(() => host.evaluate((el) => el.dataset.cleanups)).toBe('1');
  expect(await original.evaluate((el) => el.isConnected || !!el.parentNode)).toBe(false);
  await host.evaluate((el) => {
    el.value = { name: 'detached' };
    document.body.append(el);
  });
  await expect(page.getByRole('button')).toHaveText('detached:0');
  expect(errors).toEqual([]);
});

test('manual projection uses the original light DOM child', async ({ page }) => {
  await page.goto('/tests/fixture.html');
  const slot = page.locator('kit-slot slot');
  await expect(slot).toHaveCount(1);
  expect(await slot.evaluate((s) => s.assignedNodes()[0] === s.getRootNode().host.lastElementChild)).toBe(true);
});
