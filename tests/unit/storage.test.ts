import { afterEach, beforeEach, expect, test, vi } from 'vitest';

let stored: string | null = null;

/** Öffnet das Spiel in einem neuen Tab. */
async function openTab() {
  vi.resetModules();
  const [MONDAY, TUESDAY] = (await import('../../src/core/story')).DAYS;
  return { ...(await import('../../src/story')), MONDAY, TUESDAY };
}

beforeEach(() => {
  stored = null;
  vi.stubGlobal('localStorage', {
    getItem: () => stored,
    setItem: (_: string, value: string) => (stored = value),
  });
});
afterEach(() => vi.unstubAllGlobals());

test('Sterne und Hinweise zweier Tabs kommen zusammen', async () => {
  const [first, second] = [await openTab(), await openTab()];
  first.recordDay(first.MONDAY, 2);
  first.markSeen('cutting');
  second.recordDay(second.MONDAY, 1);
  second.markSeen('mold');
  const { progress } = await openTab();
  expect(progress.total).toBe(2);
  expect([...progress.seen].sort()).toEqual(['cutting', 'firstSteps', 'mold']);
});

test('ein Tag aus dem alten Spiel zählt nach einem neuen Spiel nicht mehr', async () => {
  const old = await openTab();
  old.recordDay(old.MONDAY, 3);
  old.recordDay(old.TUESDAY, 1);
  expect(old.progress.total).toBe(4);
  const fresh = await openTab();
  fresh.startNewGame();
  old.recordDay(old.MONDAY, 3);
  old.recordDay(old.TUESDAY, 3);
  expect((await openTab()).progress.total).toBe(0);
});

test('ein neues Spiel gilt auch ohne Speicher', async () => {
  const fail = () => {
    throw new Error('gesperrt');
  };
  vi.stubGlobal('localStorage', { getItem: fail, setItem: fail });
  const { progress, recordDay, startNewGame, MONDAY } = await openTab();
  recordDay(MONDAY, 2);
  expect(progress.total).toBe(2);
  startNewGame();
  expect(progress.total).toBe(0);
  recordDay(MONDAY, 1);
  expect(progress.total).toBe(1);
});

test('zurückgesetzte Hinweise bringt ein anderer Tab nicht wieder', async () => {
  const [first, second] = [await openTab(), await openTab()];
  first.markSeen('cutting');
  second.markSeen('mold');
  first.resetTutorials();
  second.recordDay(second.MONDAY, 2);
  const { progress } = await openTab();
  expect([...progress.seen]).toEqual([]);
  expect(progress.total).toBe(2);
});
