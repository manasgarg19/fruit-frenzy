import { Link } from 'react-router';
import { GAMES, PLATFORM_NAME, type GameEntry } from './games';
import styles from './HomePage.module.css';

function GameCard({ game }: { readonly game: GameEntry }) {
  const { Thumbnail } = game;
  return (
    <li>
      <Link to={`/games/${game.slug}`} className={styles.card} aria-label={`Play ${game.title}`}>
        <div className={styles.thumb}>
          <Thumbnail />
          <span className={styles.category}>{game.category}</span>
        </div>
        <div className={styles.body}>
          <h2 className={styles.cardTitle}>{game.title}</h2>
          <p className={styles.tagline}>{game.tagline}</p>
          <p className={styles.description}>{game.description}</p>
          <span className={styles.play} aria-hidden="true">
            Play
            <svg viewBox="0 0 24 24" className={styles.playIcon}>
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" />
            </svg>
          </span>
        </div>
      </Link>
    </li>
  );
}

/** The game list: pick a game to play. */
export function HomePage() {
  return (
    <div className={styles.page}>
      <title>{`${PLATFORM_NAME} – Free games for all ages`}</title>
      <header className={styles.header}>
        <p className={styles.brand}>{PLATFORM_NAME}</p>
        <h1 className={styles.headline}>Pick a game and play</h1>
        <p className={styles.subhead}>Free to play in your browser. No sign-up, no downloads.</p>
      </header>

      <main>
        <ul className={styles.grid} aria-label="Games">
          {GAMES.map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </ul>
      </main>

      <footer className={styles.footer}>More games are on the way.</footer>
    </div>
  );
}
