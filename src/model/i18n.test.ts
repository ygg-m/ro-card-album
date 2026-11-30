import { describe, expect, it } from 'vitest';
import en from '../data/locales/en.json';
import monsters from '../data/monsters.json';
import { KEYWORDS } from './album';
import { CARD_CLASSES, SOCKET_POSITIONS } from './schema';
import { LOCALES, UI_STRINGS, format, resolveLocale, translate } from './i18n';

describe('resolveLocale', () => {
  it('prefers ?lang, then the stored choice, ignoring case', () => {
    expect(resolveLocale('pt-br', 'en', ['en-US'])).toBe('pt-BR');
    expect(resolveLocale(null, 'pt-BR', ['en-US'])).toBe('pt-BR');
    expect(resolveLocale('xx', 'en', ['pt-BR'])).toBe('en');
  });

  it('falls back to the browser language, then English', () => {
    expect(resolveLocale(null, null, ['fr', 'pt-PT'])).toBe('pt-BR');
    expect(resolveLocale(null, null, ['de'])).toBe('en');
    expect(resolveLocale(null, null, [])).toBe('en');
  });
});

describe('UI strings', () => {
  it('has the same keys in every Locale', () => {
    const keys = (l: (typeof LOCALES)[number]) => Object.keys(UI_STRINGS[l]).sort();
    for (const locale of LOCALES) expect(keys(locale)).toEqual(keys('en'));
  });

  it('has no empty strings', () => {
    for (const locale of LOCALES) {
      for (const [key, value] of Object.entries(UI_STRINGS[locale])) {
        expect(value, `${locale} ${key}`).not.toBe('');
      }
    }
  });

  it('keeps the same {placeholders} as English', () => {
    const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const [key, value] of Object.entries(UI_STRINGS.en)) {
      const other = (UI_STRINGS['pt-BR'] as Record<string, string>)[key] ?? '';
      expect(slots(other), key).toEqual(slots(value));
    }
  });

  it('labels every Card Class, Socket Position, keyword and monster element', () => {
    const have = new Set(Object.keys(UI_STRINGS.en));
    for (const c of CARD_CLASSES) expect(have.has(`class.${c}`), c).toBe(true);
    for (const p of SOCKET_POSITIONS) expect(have.has(`socket.${p}`), p).toBe(true);
    for (const k of KEYWORDS) expect(have.has(`keyword.${k.id}`), k.id).toBe(true);
    const elements = new Set(
      (monsters as { element?: { name: string } }[]).flatMap((m) =>
        m.element ? [m.element.name] : [],
      ),
    );
    for (const e of elements) expect(have.has(`element.${e}`), e).toBe(true);
    expect(Object.keys(en.cards).length).toBeGreaterThan(0);
  });
});

describe('translate', () => {
  it('fills placeholders and falls back to the key', () => {
    expect(format('{a} of {b}', { a: 1, b: 2 })).toBe('1 of 2');
    expect(format('{a} {missing}', { a: 1 })).toBe('1 {missing}');
    expect(translate('pt-BR', 'album.count', { shown: 3, total: 9 })).toBe('3 de 9 cartas');
    expect(translate('en', 'no.such.key')).toBe('no.such.key');
  });
});
