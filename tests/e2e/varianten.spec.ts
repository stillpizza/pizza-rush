import { expect, test } from '@playwright/test';

// Nur auf diesem Wegwerf-Branch: Können die Browser die Klänge berechnen?
test('Klänge entstehen und das Spiel startet damit', async ({ page }) => {
  await page.goto('/varianten/index.html');
  const audio = await page.evaluate(() => typeof AudioContext !== 'undefined');
  console.log(`${test.info().project.name}: Ton ${audio ? 'vorhanden' : 'fehlt'}`);
  test.skip(!audio, 'Dieser Browser kann keinen Ton.');
  await page.waitForSelector('html[data-klang=bereit]', { timeout: 20_000 });
  const peaks = await page.evaluate(() => {
    type Sets = { players: { all: Map<string, AudioBuffer> }[] };
    return (window as unknown as Sets).players.flatMap(({ all }) =>
      [...all.values()].map((buffer) =>
        buffer.getChannelData(0).reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0),
      ),
    );
  });
  console.log(`${peaks.length} Klänge, Spitzen ${Math.min(...peaks)} bis ${Math.max(...peaks)}`);
  expect(peaks).toHaveLength(60);
  expect(Math.min(...peaks)).toBeGreaterThan(0.01);
  for (const variant of ['a', 'b', 'c']) {
    await page.goto(`/varianten/${variant}/index.html`);
    await page.waitForSelector('html[data-klang=bereit]', { timeout: 20_000 });
  }
});
