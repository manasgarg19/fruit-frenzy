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
];

export function findGame(slug: string | undefined): GameEntry | undefined {
  return GAMES.find((game) => game.slug === slug);
}

export const PLATFORM_NAME = 'Fruit Frenzy Games';
