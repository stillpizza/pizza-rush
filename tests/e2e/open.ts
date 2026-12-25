import { expect, type Page } from '@playwright/test';

const scene = (page: Page) => page.locator('html').getAttribute('data-scene');

/** Lädt das Spiel, oder lädt es neu, und öffnet es bis zum Startbildschirm. */
export async function openGame(page: Page, load = () => page.goto('./')): Promise<void> {
  await load();
  await expect(page.locator('html')).toHaveAttribute('data-scene', /closed|start/);
  if ((await scene(page)) === 'closed') await page.keyboard.press('Space');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'start');
}
