import { expect, test, type Page } from '@playwright/test';

/** Legt die Spalte fest (0 bis 2). Die Werte bleiben zufällig, weil Phaser daraus Schlüssel erzeugt. */
async function open(page: Page, column = 1): Promise<void> {
  await page.addInitScript((value) => {
    const random = Math.random;
    Math.random = () => (value + random()) / 3;
  }, column);
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'start');
}

async function start(page: Page, column = 1): Promise<void> {
  await open(page, column);
  await page.keyboard.press('Space');
  await expectState(page, 'scene', 'play');
}

const expectState = (page: Page, name: string, value: string, timeout = 15_000) =>
  expect(page.locator('html')).toHaveAttribute(`data-${name}`, value, { timeout });

/** Der Finger trifft wegen gerundeter Pixel nicht auf das Hundertstel genau. */
const expectBaseNear = (page: Page, position: number) =>
  expect
    .poll(async () => Number(await page.locator('html').getAttribute('data-base')))
    .toBeCloseTo(position, 1);

/** Bildschirmposition zu einer Spalte, auch zwischen zwei Spalten. */
async function columnX(page: Page, column: number): Promise<number> {
  const box = (await page.locator('canvas').boundingBox())!;
  return box.x + ((75 + column * 120) / 390) * box.width;
}

test('startet per Tippen in der Mitte mit leerem Boden', async ({ page }) => {
  await open(page);
  await page.mouse.click(await columnX(page, 1), 300);
  await expectState(page, 'scene', 'play');
  await expectState(page, 'base', '1.00');
  await expectState(page, 'toppings', '0');
});

test('startet per Leertaste in der Mitte mit leerem Boden', async ({ page }) => {
  await start(page);
  await expectState(page, 'base', '1.00');
  await expectState(page, 'toppings', '0');
});

test('Boden folgt dem Finger auf jeder Höhe und rastet beim Loslassen ein', async ({ page }) => {
  await start(page);
  await page.mouse.move(await columnX(page, 1), 200);
  await page.mouse.down();
  await page.mouse.move(await columnX(page, 2), 200, { steps: 4 });
  await expectBaseNear(page, 2);
  await page.mouse.move(await columnX(page, 0.7), 500, { steps: 4 });
  await expectBaseNear(page, 0.7);
  await page.mouse.up();
  await expectState(page, 'base', '1.00');
  await page.mouse.move(await columnX(page, 2), 500);
  await expectState(page, 'base', '1.00');
});

test('Boden bleibt am Rand, wenn der Finger weiter zieht', async ({ page }) => {
  await start(page);
  await page.mouse.move(await columnX(page, 1), 400);
  await page.mouse.down();
  await page.mouse.move(page.viewportSize()!.width - 2, 400);
  await expectState(page, 'base', '2.00');
  await page.mouse.move(2, 400);
  await expectState(page, 'base', '0.00');
});

test('Steuerung geht weiter, wenn das Loslassen verloren geht', async ({ page }) => {
  await start(page);
  const send = (type: string, x: number, pointerId: number, buttons: number) =>
    page.evaluate(
      ([type, clientX, pointerId, buttons]) =>
        window.dispatchEvent(
          new PointerEvent(type, { clientX, clientY: 400, pointerId, buttons, isPrimary: true }),
        ),
      [type, x, pointerId, buttons] as const,
    );
  await send('pointerdown', await columnX(page, 2), 5, 1);
  await expectBaseNear(page, 2);
  // Finger 5 meldet nie ein Loslassen, danach kommt ein neuer Finger.
  await send('pointerdown', await columnX(page, 0.4), 6, 1);
  await expectBaseNear(page, 0.4);
  // Auch dessen Loslassen fehlt, die nächste Bewegung kommt ohne Druck.
  await send('pointermove', await columnX(page, 2), 6, 0);
  await expectState(page, 'base', '0.00');
});

test('Pfeiltasten bewegen um eine Spalte und nicht über den Rand', async ({ page }) => {
  await start(page);
  await page.keyboard.press('ArrowRight');
  await expectState(page, 'base', '2.00');
  await page.keyboard.press('ArrowRight');
  await expectState(page, 'base', '2.00');
  await page.keyboard.press('ArrowLeft');
  await expectState(page, 'base', '1.00');
});

test('Zutaten landen von selbst, bis die Pizza überladen ist, dann kommt ein neuer Boden', async ({
  page,
}, info) => {
  test.slow();
  await start(page);
  await expectState(page, 'toppings', '1');
  await expectState(page, 'toppings', '3');
  await page.screenshot({ path: info.outputPath('belegt.png') });
  await expectState(page, 'overloaded', 'true');
  await page.waitForTimeout(250);
  await page.screenshot({ path: info.outputPath('ueberladen.png') });
  await expectState(page, 'overloaded', 'false');
  await expectState(page, 'toppings', '0');
  await expectState(page, 'toppings', '1');
});

test('Zutaten brauchen auch bei 30 Bildern pro Sekunde 2,6 Sekunden', async ({ page }) => {
  await page.addInitScript(() => {
    // Wie ein iPhone im Stromsparmodus: höchstens 30 Bilder pro Sekunde.
    const request = window.requestAnimationFrame.bind(window);
    let last = 0;
    window.requestAnimationFrame = (callback) => {
      const wait = (now: number): number => {
        if (now - last < 32) return request(wait);
        last = now;
        callback(now);
        return 0;
      };
      return request(wait);
    };
    const times: Record<string, number> = {};
    Object.assign(window, { times });
    new MutationObserver(() => {
      const { scene, toppings } = document.documentElement.dataset;
      if (scene === 'play') times.start ??= performance.now();
      if (toppings === '1') times.landed ??= performance.now();
    }).observe(document, { attributes: true, subtree: true });
  });
  await start(page);
  await expectState(page, 'toppings', '1');
  const times = await page.evaluate(
    () => (window as unknown as { times: { start: number; landed: number } }).times,
  );
  expect(times.landed - times.start).toBeGreaterThan(2500);
  expect(times.landed - times.start).toBeLessThan(3300);
});

test('Zutaten in einer anderen Spalte fallen vorbei', async ({ page }) => {
  await start(page, 0);
  await page.waitForTimeout(3500);
  await expectState(page, 'toppings', '0');
  await page.keyboard.press('ArrowLeft');
  await expectState(page, 'toppings', '1');
});
