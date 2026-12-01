import { ITEM_IMAGES } from '../game/config/assets';
import type { FallingItemKind } from '../game/types';

interface FruitSpriteProps {
  readonly kind: FallingItemKind;
  readonly className?: string | undefined;
}

/** Decorative fruit or bomb illustration (the same art Phaser uses in-game). */
export function FruitSprite({ kind, className }: FruitSpriteProps) {
  return <img src={ITEM_IMAGES[kind]} alt="" className={className} draggable={false} decoding="async" />;
}
