import { expect, test } from 'vitest';
import de from '../../src/texts/de.json';
import { t } from '../../src/texts';

test('liefert den Text zum Schlüssel', () => {
  expect(t('title')).toBe('Pizza Rush');
});

test('kein Text ist leer', () => {
  for (const [key, text] of Object.entries(de)) expect(text.trim(), key).not.toBe('');
});
