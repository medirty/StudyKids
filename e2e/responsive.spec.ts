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
            await expect(page.locator('[data-role="back"]')).toBeVisible();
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

// Mode main: in most grade 1-3 toys the pictures in the scene are the answers (no cards under it).
const PICTURES = '.mi-game [role="button"]';

test.describe('selection highlight (F-1.13)', () => {
  test.use({ viewport: { width: 360, height: 640 } });

  test('Grade 1 patterns: the chosen card stays highlighted', async ({ page }) => {
    await page.goto('/#/k/1/math/patterns/challenge');
    const first = page.locator('[data-role="choice"]').first();
    await first.click();
    await expect(first).toHaveAttribute('aria-pressed', 'true');
  });

  for (const [g, id] of [[2, 'shapes'], [3, 'timeTrip']] as const) {
    test(`Grade ${g} ${id}: the chosen picture stays highlighted`, async ({ page }) => {
      await page.goto(`/#/k/${g}/math/${id}/challenge`);
      const open = page.locator(`${PICTURES}[aria-pressed="false"]`);
      // Questions are random and some are answered by building or ordering, so draw until one is picked.
      for (let i = 0; i < 30; i++) {
        await expect(page.locator(PICTURES).first()).toBeVisible();
        if (await open.count()) break;
        await page.reload();
      }
      const label = (await open.first().getAttribute('aria-label'))!;
      await open.first().click({ force: true }); // the pictures bob, so they are never "stable"
      await expect(page.locator(`${PICTURES}[aria-label="${label}"]`).first()).toHaveAttribute('aria-pressed', 'true');
    });
  }
});

// F-1.12 asked for answer cards in two columns. Mode main replaced those cards with pictures in the
// scene, so what is checked now is that every one of them is on screen and big enough to tap.
test.describe('answer pictures (was: two columns, F-1.12)', () => {
  for (const w of [360, 820, 1180]) {
    for (const [g, id] of [[1, 'treasureMap'], [2, 'shapes'], [3, 'timeTrip']] as const) {
      test(`${w}px Grade ${g} ${id}: the answer pictures are on screen and big enough to tap`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: 900 });
        await page.goto(`/#/k/${g}/math/${id}/challenge`);
        const pictures = page.locator(PICTURES);
        await expect(pictures.first()).toBeVisible();
        await page.waitForTimeout(800); // the scene pops up
        const boxes = await pictures.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { name: e.getAttribute('aria-label'), left: r.left, right: r.right, w: r.width, h: r.height }; }));
        expect(boxes.length).toBeGreaterThanOrEqual(2);
        for (const b of boxes) {
          expect(b.left, `${b.name} left`).toBeGreaterThanOrEqual(0);
          expect(b.right, `${b.name} right`).toBeLessThanOrEqual(w);
          expect(Math.min(b.w, b.h), `${b.name} size`).toBeGreaterThanOrEqual(40);
        }
      });
    }
  }
});
