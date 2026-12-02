import { useEffect } from 'react';
import App from '../../App';
import { audio } from '../../audio/AudioEngine';
import { loadSettings } from '../../utils/storage';
import type { GameScreenProps } from '../../platform/games';

/**
 * Fruit Catcher as a platform game. The game itself (App and everything it
 * uses) is unchanged; this wrapper only adds the way back to the game list
 * and stops Fruit Catcher's background music when the player leaves.
 */
export default function FruitCatcherGame({ onExit }: GameScreenProps) {
  useEffect(
    () => () => audio.configure({ soundEffects: loadSettings().soundEffects, music: false }),
    [],
  );
  return <App onBackToGames={onExit} />;
}
