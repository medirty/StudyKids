import { test, expect, type Page } from '@playwright/test';

// T8 (F-1.11): grade menu, toy list and every Math toy (grades 1-3, both modes) at phone, iPad and laptop widths.
// Checks: no sideways scroll, nothing sticking out of the screen, no clipped text.

const SIZES = [
  { name: 'phone 360', width: 360, height: 640 },
  { name: 'iPad portrait', width: 820, height: 1180 },
  { name: 'iPad landscape', width: 1180, height: 820 },
  { name: 'laptop', width: 1440, height: 900 },
];

async function problems(page: Page, width: number): Promise<string[]> {
  return page.evaluate((w) => {
    const out: string[] = [];
    if (document.documentElement.scrollWidth > w) out.push(`page scrolls sideways (${document.documentElement.scrollWidth} > ${w})`);
    const label = (e: Element) => `${e.tagName.toLowerCase()}[${e.getAttribute('data-role') ?? ''}] "${(e.textContent ?? '').trim().slice(0, 24)}"`;
    for (const e of Array.from(document.querySelectorAll('main *, header *'))) {
      const r = e.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
      if (r.right > w + 1 || r.left < -1) out.push(`sticks out: ${label(e)} (${Math.round(r.left)}..${Math.round(r.right)})`);
      const cs = getComputedStyle(e);
      if (e instanceof HTMLElement && /(hidden|clip)/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1 && (e.textContent ?? '').trim()) {
        out.push(`text clipped: ${label(e)}`);
      }
    }
    return out.slice(0, 6);
  }, width);
}

for (const size of SIZES) {
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height } });

    test('grade menu and toy list fit', async ({ page }) => {
      await page.goto('/#/');
      await expect(page.locator('[data-role="grade-card"]').first()).toBeVisible();
      expect(await problems(page, size.width)).toEqual([]);
      for (const g of [1, 2, 3]) {
        await page.goto(`/#/k/${g}/math`);
        await expect(page.locator('[data-role="toy-card"]').first()).toBeVisible();
        expect(await problems(page, size.width), `grade ${g} list`).toEqual([]);
      }
    });

    test('every Math toy fits (grades 1-3, explore and challenge)', async ({ page }) => {
      test.setTimeout(240_000);
      const bad: string[] = [];
      for (const g of [1, 2, 3]) {
        await page.goto(`/#/k/${g}/math`);
        await expect(page.locator('[data-role="toy-card"]').first()).toBeVisible();
        const ids = await page.locator('[data-role="toy-card"]').evaluateAll((els) =>
          els.map((e) => decodeURIComponent((e.getAttribute('href') ?? '').split('/')[4] ?? '')));
        expect(ids.length, `grade ${g} toy ids`).toBeGreaterThan(5);
        for (const id of ids) {
          for (const mode of ['explore', 'challenge']) {
            await page.goto(`/#/k/${g}/math/${id}/${mode}`);
            await expect(page.locator('[data-role="home"]')).toBeVisible();
            await page.waitForTimeout(350);
            const p = await problems(page, size.width);
            if (p.length) bad.push(`G${g} ${id} ${mode}: ${p.join(' | ')}`);
          }
        }
      }
      expect(bad).toEqual([]);
    });
  });
}

test.describe('selection highlight (F-1.13)', () => {
  test.use({ viewport: { width: 360, height: 640 } });

  for (const [g, id] of [[1, 'patterns'], [2, 'shapes'], [3, 'timeTrip']] as const) {
    test(`Grade ${g} ${id}: the chosen card stays highlighted`, async ({ page }) => {
      await page.goto(`/#/k/${g}/math/${id}/challenge`);
      const first = page.locator('[data-role="choice"]').first();
      await first.click();
      await expect(first).toHaveAttribute(id === 'shapes' ? 'data-selected' : 'aria-pressed', 'true');
    });
  }
});

// F-1.12: answer cards sit in two columns (left and right), on phone and on larger screens
test.describe('answer cards in two columns (F-1.12)', () => {
  for (const w of [360, 820, 1180]) {
    for (const [g, id] of [[1, 'treasureMap'], [2, 'shapes'], [3, 'timeTrip']] as const) {
      test(`${w}px Grade ${g} ${id}: choices use two columns`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: 900 });
        await page.goto(`/#/k/${g}/math/${id}/challenge`);
        const cards = page.locator('[data-role="choice"]');
        await expect(cards.first()).toBeVisible();
        const n = await cards.count();
        expect(n).toBeGreaterThanOrEqual(2);
        const lefts = await cards.evaluateAll((els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().left)))]);
        expect(lefts.length, `distinct left edges ${lefts}`).toBe(2);
      });
    }
  }
});
