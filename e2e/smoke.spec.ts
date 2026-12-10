import { expect, test, type Page } from '@playwright/test';

const BEATS = ['random', 'gaps', 'wind', 'champion', 'growth', 'spin', 'explore'];

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

async function waitUntilReady(page: Page, query = ''): Promise<void> {
  await page.goto(`/${query}`);
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
}

test('sieves the primes and opens on the first beat', async ({ page }) => {
  const errors = collectErrors(page);
  await waitUntilReady(page);
  await expect(page.locator('#loading')).toBeHidden();
  await expect(page.locator('[data-caption="random"]')).toHaveAttribute('aria-hidden', 'false');
  expect(errors).toEqual([]);
});

test('every beat is reachable by scrolling, without console errors', async ({ page }) => {
  const errors = collectErrors(page);
  await waitUntilReady(page);
  const seen = new Set<string>();
  for (let step = 0; step <= 40; step++) {
    await page.evaluate((f) => window.scrollTo(0, f * (document.documentElement.scrollHeight - innerHeight)), step / 40);
    await page.waitForTimeout(60);
    seen.add((await page.locator('body').getAttribute('data-beat')) ?? '');
  }
  expect([...seen]).toEqual(BEATS);
  expect(errors).toEqual([]);
});

test('captions quote computed numbers', async ({ page }) => {
  await waitUntilReady(page);
  await expect(page.locator('[data-caption="champion"] p')).toContainText('from 947 onward');
  await expect(page.locator('[data-caption="growth"] p')).toContainText('664,579 primes');
});

test('explore controls switch views and the readout reports a prime', async ({ page }) => {
  const errors = collectErrors(page);
  await waitUntilReady(page);
  await page.click('#skip');
  await expect(page.locator('body')).toHaveClass(/exploring/, { timeout: 15_000 });
  await page.click('[data-setting="view"][data-value="helix"]');
  await expect(page.locator('#explore')).toHaveAttribute('data-view', 'helix');
  await page.click('[data-setting="modulus"][data-value="30"]');
  await expect(page.locator('[data-setting="modulus"][data-value="30"]')).toHaveAttribute('aria-pressed', 'true');
  await page.click('[data-setting="view"][data-value="skyline"]');
  await page.waitForTimeout(1800);
  await page.mouse.move(400, 400);
  for (let x = 60; x < 1200 && !(await page.locator('#readout').isVisible()); x += 12) await page.mouse.move(x, 520);
  await expect(page.locator('#readout')).toContainText('p = ');
  expect(errors).toEqual([]);
});

test('back to story leaves explore mode', async ({ page }) => {
  await waitUntilReady(page);
  await page.click('#skip');
  await expect(page.locator('body')).toHaveClass(/exploring/, { timeout: 15_000 });
  await page.click('#back-to-story');
  await expect(page.locator('body')).not.toHaveClass(/exploring/, { timeout: 15_000 });
});

test.describe('reduced tier', () => {
  test('stops at 10^6 and says so', async ({ page }) => {
    await waitUntilReady(page, '?tier=reduced');
    await expect(page.locator('body')).toHaveAttribute('data-tier', 'reduced');
    await expect(page.locator('[data-caption="growth"] p')).toContainText('78,498 primes below 10⁶');
    await expect(page.locator('[data-caption="spin-710"] p')).toContainText('we stop at 10⁶');
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('still walks every beat without errors', async ({ page }) => {
    const errors = collectErrors(page);
    await waitUntilReady(page);
    for (const fraction of [0.2, 0.5, 0.8, 1]) {
      await page.evaluate((f) => window.scrollTo(0, f * (document.documentElement.scrollHeight - innerHeight)), fraction);
      await page.waitForTimeout(150);
    }
    await expect(page.locator('body')).toHaveAttribute('data-beat', 'explore');
    expect(errors).toEqual([]);
  });
});

/** Dev-only hook (see main.ts) to read the scene's state in tests. */
async function barState(page: Page, index: number): Promise<{ radius: number; lineEnd: number; barEnd: number }> {
  return page.evaluate((i) => {
    const { world } = (window as unknown as { __between: { world: any } }).__between;
    const geometry = world.bars.object.geometry;
    const from = geometry.getAttribute('aFrom').array;
    const to = geometry.getAttribute('aTo').array;
    const morph = world.bars.object.material.uniforms.uMorph.value;
    const line = world.line.object.geometry.getAttribute('position');
    const last = geometry.instanceCount - 1;
    return {
      radius: from[i * 4 + 2] + (to[i * 4 + 2] - from[i * 4 + 2]) * morph,
      lineEnd: line.array[line.count - 1],
      barEnd: to[last * 4],
    };
  }, index);
}

test.describe('explore transitions', () => {
  test.beforeEach(async ({ page }) => {
    await waitUntilReady(page);
    await page.click('#skip');
    await expect(page.locator('body')).toHaveClass(/exploring/, { timeout: 15_000 });
    await page.click('[data-setting="view"][data-value="skyline"]');
    await page.waitForTimeout(1700);
  });

  test('an interrupted view change continues from where the bars are, not from the start', async ({ page }) => {
    await page.click('[data-setting="view"][data-value="helix"]');
    await page.waitForTimeout(600);
    const before = await barState(page, 40);
    await page.click('[data-setting="view"][data-value="skyline"]');
    const after = await barState(page, 40);
    expect(before.radius).toBeGreaterThan(0.1);
    expect(after.radius).toBeLessThan(3 - 0.5);
  });

  test('the number line runs under the whole bar window, even near 10^7', async ({ page }) => {
    await page.evaluate(() => {
      const slider = document.querySelector<HTMLInputElement>('#window-start')!;
      slider.value = slider.max;
      slider.dispatchEvent(new Event('change'));
    });
    await page.waitForTimeout(300);
    const { lineEnd, barEnd } = await barState(page, 0);
    expect(lineEnd).toBeGreaterThanOrEqual(barEnd);
  });
});
