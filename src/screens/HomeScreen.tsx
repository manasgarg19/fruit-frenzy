import { FruitSprite } from '../components/FruitSprite';
import { GameButton, IconButton } from '../components/GameButton';
import { BackIcon, GearIcon, PlayIcon, QuestionIcon, SoundOffIcon, SoundOnIcon, TrophyIcon } from '../components/icons';
import { Logo } from '../components/Logo';
import { BASKET_IMAGES } from '../game/config/assets';
import styles from './HomeScreen.module.css';

interface HomeScreenProps {
  readonly bestScore: number;
  readonly soundOn: boolean;
  readonly onToggleSound: () => void;
  readonly onPlay: () => void;
  readonly onHowToPlay: () => void;
  readonly onSettings: () => void;
  readonly onBackToGames: () => void;
}

export function HomeScreen({ bestScore, soundOn, onToggleSound, onPlay, onHowToPlay, onSettings, onBackToGames }: HomeScreenProps) {
  return (
    <div className={styles.home}>
      <header className={styles.topBar}>
        <IconButton aria-label="Back to games" onClick={onBackToGames}>
          <BackIcon />
        </IconButton>
        <div className={styles.topActions}>
          <IconButton aria-label="Settings" onClick={onSettings}>
            <GearIcon />
          </IconButton>
          <IconButton aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'} aria-pressed={soundOn} onClick={onToggleSound}>
            {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
          </IconButton>
        </div>
      </header>

      <div className={styles.brand}>
        <Logo />
      </div>

      {/* Hero: fruit friends bouncing over a basket, with one fruit dropping in on a loop */}
      <div className={styles.hero} aria-hidden="true">
        <img src={BASKET_IMAGES.handle} alt="" className={styles.basket} draggable={false} />
        <FruitSprite kind="orange" className={`${styles.fruit} ${styles.orange}`} />
        <FruitSprite kind="banana" className={`${styles.fruit} ${styles.banana}`} />
        <FruitSprite kind="apple" className={`${styles.fruit} ${styles.dropping}`} />
        <FruitSprite kind="watermelon" className={`${styles.fruit} ${styles.watermelon}`} />
        <FruitSprite kind="apple" className={`${styles.fruit} ${styles.apple}`} />
        <img src={BASKET_IMAGES.body} alt="" className={`${styles.basket} ${styles.basketBody}`} draggable={false} />
      </div>

      <div className={styles.actions}>
        <p className={styles.best}>
          <TrophyIcon className={styles.trophy} />
          <span className={styles.bestLabel}>Best</span>
          <span className={styles.bestValue}>{bestScore.toLocaleString()}</span>
        </p>

        <GameButton variant="play" size="lg" icon={<PlayIcon />} onClick={onPlay} className={styles.playButton}>
          Play
        </GameButton>

        <GameButton variant="secondary" icon={<QuestionIcon />} onClick={onHowToPlay}>
          How to Play
        </GameButton>
      </div>
    </div>
  );
}
