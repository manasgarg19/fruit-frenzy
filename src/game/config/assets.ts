/**
 * Image assets shared by React screens and Phaser.
 * Importing through Vite fingerprints the files, so they are cache-safe and
 * bundled locally, with no external URLs that could break.
 */
import appleUrl from '../../assets/images/apple.svg';
import orangeUrl from '../../assets/images/orange.svg';
import bananaUrl from '../../assets/images/banana.svg';
import watermelonUrl from '../../assets/images/watermelon.svg';
import bombUrl from '../../assets/images/bomb.svg';
import spikeUrl from '../../assets/images/spike.svg';
import dynamiteUrl from '../../assets/images/dynamite.svg';
import basketUrl from '../../assets/images/basket.svg';
import basketHandleUrl from '../../assets/images/basket-handle.svg';
import type { FallingItemKind } from '../types';

export const ITEM_IMAGES: Readonly<Record<FallingItemKind, string>> = {
  apple: appleUrl,
  orange: orangeUrl,
  banana: bananaUrl,
  watermelon: watermelonUrl,
  bomb: bombUrl,
  spike: spikeUrl,
  dynamite: dynamiteUrl,
};

/** The basket is two layers so caught fruit can sit between the handle (behind) and the body (in front). */
export const BASKET_IMAGES = {
  body: basketUrl,
  handle: basketHandleUrl,
} as const;

/** Phaser texture keys. Falling items use their kind as the key. */
export const TEXTURE_KEYS = {
  basketBody: 'basket-body',
  basketHandle: 'basket-handle',
} as const;
