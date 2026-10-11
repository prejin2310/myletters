import { test, expect } from '@playwright/test';
const templates = ['golden-bloom', 'watercolor-bloom', 'botanical-monogram', 'heritage-doorway', 'lotus-sacred'];
async function prepare(page, template = 'golden-bloom') {
  await page.route('**/api/invitations/drafts**', route => route.fulfill({ json: route.request().method() === 'GET' ? { editorSettings: {} } : { saved: true } }));
  await page.route('**/api/audio?**', route => route.fulfill({ json: { tracks: [], defaultTrackId: '' } }));
  await page.goto(`/editor-v4-test?template=${template}`);
  const skipGuide = page.getByRole('button', { name: 'Skip', exact: true });
  await skipGuide.waitFor({ state: 'visible', timeout: 1000 }).then(() => skipGuide.click()).catch(() => {});
  await expect(page.getByRole('button', { name: 'Text', exact: true }).filter({ visible: true })).toBeEnabled();
}
for (const width of [360, 390, 430, 1440]) test(`editor interactions at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); await prepare(page);
  const stage = page.locator('[data-editor-stage]');
  expect((await stage.boundingBox()).width).toBeLessThanOrEqual(430);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.getByRole('button', { name: 'Next scene', exact: true }).click();
  await expect(page.getByText('Scene 2 /')).toBeVisible();
  await page.locator('[data-direct-edit][data-preview-target="couple-names"]').first().click();
  const region = width < 1024 ? page.getByRole('dialog') : page.locator('aside');
  await region.getByLabel('First name', { exact: true }).fill('Edited groom');
  await region.getByLabel('First name', { exact: true }).press('ArrowRight');
  await expect(page.getByText('Scene 2 /')).toBeVisible();
  if (width < 1024) await page.getByRole('button', { name: 'Close editor' }).click();
  let writes = 0; page.on('request', request => { if (request.method() === 'PATCH') writes++; });
  await page.waitForTimeout(300); expect(writes).toBe(0);
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click(); await expect.poll(() => writes).toBe(1);
  await page.getByRole('button', { name: 'Preview invitation' }).click();
  await expect(page.locator('[data-direct-edit]')).toHaveCount(0);
  await page.screenshot({ path: `test-results/editor-${width}.png`, fullPage: true });
});
for (const template of templates) test(`${template}: dynamic events and scene preservation`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 }); await prepare(page, template);
  await page.getByRole('button', { name: 'Add', exact: true }).filter({ visible: true }).click();
  await page.getByRole('button', { name: '+ Add event', exact: true }).click();
  await page.getByRole('dialog').getByLabel('name', { exact: true }).fill('Haldi');
  await page.getByRole('button', { name: 'Close editor' }).click();
  const count = Number((await page.locator('nav[aria-label="Scene navigation"]').innerText()).match(/\/\s*(\d+)/)[1]);
  for (let index = 1; index < count - 1; index++) await page.getByRole('button', { name: 'Next scene', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Haldi', exact: true })).toBeVisible();
});
