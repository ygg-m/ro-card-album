import { describe, expect, it } from 'vitest';
import { cardFrame, isCardSize, parseEffect, upscaledArtPath, webArtPath } from './card-view';
import { CARD_CLASSES } from './schema';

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

describe('webArtPath', () => {
  it('points at the WebP made from the BMP', () => {
    expect(webArtPath('card/original/4001.bmp')).toBe('card/webp/4001.webp');
    expect(webArtPath('card/original/101522.BMP')).toBe('card/webp/101522.webp');
  });

  it('points at the upscaled WebP', () => {
    expect(upscaledArtPath('card/original/4001.bmp')).toBe('card/webp-2x/4001.webp');
  });
});

describe('isCardSize', () => {
  it('accepts only known sizes', () => {
    expect(isCardSize('lg')).toBe(true);
    expect(isCardSize('xs')).toBe(true);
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
