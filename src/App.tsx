import { lazy, Suspense, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { audio } from './audio/AudioEngine';
import { SkyBackground } from './components/SkyBackground';
import { LoadingScreen } from './components/LoadingScreen';
import { useSettings } from './hooks/useSettings';
import { HomeScreen } from './screens/HomeScreen';
import { HowToPlayScreen } from './screens/HowToPlayScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { prefersReducedMotion } from './utils/motion';
import { loadBestScore, resetBestScore, saveBestScore } from './utils/storage';
import styles from './App.module.css';

// Phaser is large, so the game loads only when the player first presses Play.
const GameScreen = lazy(() => import('./screens/GameScreen'));

type Screen = 'home' | 'howToPlay' | 'settings' | 'game';

/** Animated screen changes via the View Transitions API, where supported and wanted. */
function canAnimateScreenChange(): boolean {
  return 'startViewTransition' in document && !prefersReducedMotion();
}

interface AppProps {
  /** Leave Fruit Catcher for the platform's game list. */
  readonly onBackToGames: () => void;
}

export default function App({ onBackToGames }: AppProps) {
  const [screen, setScreen] = useState<Screen>('home');
  const [bestScore, setBestScore] = useState(loadBestScore);
  const { settings, updateSettings } = useSettings();

  // Keep the audio engine in step with the player's settings.
  useEffect(() => {
    audio.configure({ soundEffects: settings.soundEffects, music: settings.music });
  }, [settings.soundEffects, settings.music]);

  const navigate = (next: Screen) => {
    if (canAnimateScreenChange()) {
      document.startViewTransition(() => flushSync(() => setScreen(next)));
    } else {
      setScreen(next);
    }
  };
  const goHome = () => navigate('home');
  const startGame = () => navigate('game');
  const soundOn = settings.soundEffects || settings.music;

  const recordScore = (score: number): boolean => {
    const isNewBest = score > bestScore;
    if (isNewBest) {
      saveBestScore(score);
      setBestScore(score);
    }
    return isNewBest;
  };

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return (
          <HomeScreen
            bestScore={bestScore}
            soundOn={soundOn}
            onToggleSound={() => updateSettings({ soundEffects: !soundOn, music: !soundOn })}
            onPlay={startGame}
            onHowToPlay={() => navigate('howToPlay')}
            onSettings={() => navigate('settings')}
            onBackToGames={onBackToGames}
          />
        );
      case 'howToPlay':
        return <HowToPlayScreen onBack={goHome} onPlay={startGame} />;
      case 'settings':
        return (
          <SettingsScreen
            settings={settings}
            bestScore={bestScore}
            onChange={updateSettings}
            onResetBestScore={() => {
              resetBestScore();
              setBestScore(0);
            }}
            onBack={goHome}
          />
        );
      case 'game':
        return (
          <Suspense fallback={<LoadingScreen />}>
            <GameScreen
              bestScore={bestScore}
              vibrationEnabled={settings.vibration}
              onRoundComplete={recordScore}
              onExit={goHome}
            />
          </Suspense>
        );
    }
  };

  return (
    <main className={styles.app}>
      <SkyBackground />
      {/* Keyed by screen so each screen mounts fresh (and animates in without View Transitions) */}
      <div key={screen} className={styles.screen}>
        {renderScreen()}
      </div>
    </main>
  );
}
