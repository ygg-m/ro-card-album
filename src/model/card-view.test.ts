import { describe, expect, it } from 'vitest';
import { cardFrame, isCardSize, parseEffect, socketLabel } from './card-view';
import { CARD_CLASSES, SOCKET_POSITIONS } from './schema';

describe('cardFrame', () => {
  it('gives every Card Class a frame', () => {
    for (const c of CARD_CLASSES) expect(cardFrame(c).frame).toBeTruthy();
  });

  it('frames book and old Cards as normal, with a badge', () => {
    expect(cardFrame('book')).toMatchObject({ frame: 'normal', badge: 'book' });
    expect(cardFrame('old')).toMatchObject({ frame: 'normal', badge: 'old' });
    expect(cardFrame('normal').badge).toBeUndefined();
  });

  it('uses a banner and no mask for essence and morocc', () => {
    for (const c of ['essence', 'morocc'] as const) {
      expect(cardFrame(c)).toMatchObject({ titleLayout: 'banner', masked: false });
    }
    expect(cardFrame('mvp')).toMatchObject({ titleLayout: 'bar', masked: true });
  });
});

describe('socketLabel', () => {
  it('labels every Socket Position', () => {
    for (const p of SOCKET_POSITIONS) expect(socketLabel(p)).toBeTruthy();
  });
});

describe('isCardSize', () => {
  it('accepts only known sizes', () => {
    expect(isCardSize('lg')).toBe(true);
    expect(isCardSize('xl')).toBe(false);
    expect(isCardSize(null)).toBe(false);
  });
});

describe('parseEffect', () => {
  it('returns plain text as one segment', () => {
    expect(parseEffect('Luk +2\nHit +1')).toEqual([{ text: 'Luk +2\nHit +1' }]);
  });

  it('colours text between codes and resets on ^000000', () => {
    expect(parseEffect('^FF0000Account Bound^000000\nHit + 100')).toEqual([
      { text: 'Account Bound', color: '#ff0000' },
      { text: '\nHit + 100' },
    ]);
  });

  it('handles a colour that runs to the end and empty input', () => {
    expect(parseEffect('Set ^008080Bonus')).toEqual([
      { text: 'Set ' },
      { text: 'Bonus', color: '#008080' },
    ]);
    expect(parseEffect('')).toEqual([]);
  });
});
