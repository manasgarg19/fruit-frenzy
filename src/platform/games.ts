/**
 * The game catalogue: the single list the home page and router read.
 * Adding a game = one entry here plus its module under src/games/.
 *
 * Each game's code is lazy-loaded, so the home page never downloads Phaser
 * or any game until the player picks one.
 */
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { BubbleShooterThumbnail } from '../games/bubble-shooter/BubbleShooterThumbnail';
import { FruitCatcherThumbnail } from '../games/fruit-catcher/FruitCatcherThumbnail';
import { NumberMergeThumbnail } from '../games/number-merge/NumberMergeThumbnail';

/** Every game screen receives this from the platform. */
export interface GameScreenProps {
  /** Return to the game list. */
  readonly onExit: () => void;
}

export type GameCategory = 'Arcade' | 'Puzzle';

export interface GameEntry {
  /** URL segment: /games/<slug>. Never change once published (links and saved scores use it). */
  readonly slug: string;
  readonly title: string;
  readonly tagline: string;
  readonly description: string;
  readonly category: GameCategory;
  readonly Thumbnail: ComponentType;
  readonly Screen: LazyExoticComponent<ComponentType<GameScreenProps>>;
}

export const GAMES: readonly GameEntry[] = [
  {
    slug: 'fruit-catcher',
    title: 'Fruit Catcher',
    tagline: 'Catch the fruit, dodge the bombs',
    description: 'Slide the basket to catch falling fruit for 60 seconds. Bombs, spikes and dynamite cost lives, and everything speeds up as you go.',
    category: 'Arcade',
    Thumbnail: FruitCatcherThumbnail,
    Screen: lazy(() => import('../games/fruit-catcher/FruitCatcherGame')),
  },
  {
    slug: 'bubble-shooter',
    title: 'Bubble Shooter',
    tagline: 'Aim, bounce and pop',
    description: 'Match three or more bubbles to pop them and drop everything hanging below. Bank shots off the walls to clear every level.',
    category: 'Puzzle',
    Thumbnail: BubbleShooterThumbnail,
    Screen: lazy(() => import('../games/bubble-shooter/BubbleShooterScreen')),
  },
  // In development only until it is finished: production builds leave this entry (and its code) out.
  ...(import.meta.env.DEV
    ? [
        {
          slug: 'number-merge',
          title: 'Number Merge',
          tagline: 'Slide, merge, reach 2048',
          description: 'Slide the tiles and merge equal numbers into bigger ones. Plan ahead to reach 2048, then keep going for a high score.',
          category: 'Puzzle',
          Thumbnail: NumberMergeThumbnail,
          Screen: lazy(() => import('../games/number-merge/NumberMergeScreen')),
        } satisfies GameEntry,
      ]
    : []),
];

export function findGame(slug: string | undefined): GameEntry | undefined {
  return GAMES.find((game) => game.slug === slug);
}

export const PLATFORM_NAME = 'Fruit Frenzy Games';
