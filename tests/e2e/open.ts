import { expect, type Page } from '@playwright/test';

/** Tut so, als wäre das Spiel verdeckt oder wieder zu sehen. */
export const setHidden = (page: Page, hidden: boolean) =>
  page.evaluate((hidden) => {
    Object.defineProperty(document, 'hidden', { value: hidden, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);

/** Lädt das Spiel, oder lädt es neu, und öffnet es bis zum Startbildschirm. */
export async function openGame(page: Page, load = () => page.goto('./')): Promise<void> {
  await load();
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-scene', /closed|start/);
  // Prüfen und Öffnen in einem Schritt: Dazwischen könnte sich das Spiel von selbst öffnen,
  // weil Auslesen für den Browser als Berührung zählt, und die Taste würde schon den Arbeitstag starten.
  await page.evaluate(() => {
    if (document.documentElement.dataset.scene !== 'closed') return;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
  });
  await expect(html).toHaveAttribute('data-scene', 'start');
}
