import { expect, type Page } from '@playwright/test';

/** Lädt das Spiel, oder lädt es neu, und öffnet es bis zum Startbildschirm. */
export async function openGame(page: Page, load = () => page.goto('./')): Promise<void> {
  await load();
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-scene', /closed|start/);
  // Prüfen und Öffnen in einem Schritt: Dazwischen könnte sich das Spiel von selbst öffnen,
  // weil Auslesen für den Browser als Berührung zählt, und die Taste würde es schon starten.
  await page.evaluate(() => {
    if (document.documentElement.dataset.scene !== 'closed') return;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
  });
  await expect(html).toHaveAttribute('data-scene', 'start');
}
