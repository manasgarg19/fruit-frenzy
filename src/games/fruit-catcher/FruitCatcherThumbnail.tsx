import { FruitSprite } from '../../components/FruitSprite';
import { BASKET_IMAGES } from '../../game/config/assets';
import styles from './FruitCatcherThumbnail.module.css';

/** Card art built from the game's own artwork: fruit tumbling into the basket under a sunny sky. */
export function FruitCatcherThumbnail() {
  return (
    <div className={styles.art} aria-hidden="true">
      <div className={styles.sun} />
      <div className={styles.hill} />
      <FruitSprite kind="watermelon" className={`${styles.item} ${styles.watermelon}`} />
      <FruitSprite kind="orange" className={`${styles.item} ${styles.orange}`} />
      <FruitSprite kind="bomb" className={`${styles.item} ${styles.bomb}`} />
      <FruitSprite kind="banana" className={`${styles.item} ${styles.banana}`} />
      <FruitSprite kind="apple" className={`${styles.item} ${styles.apple}`} />
      <img src={BASKET_IMAGES.body} alt="" className={styles.basket} draggable={false} decoding="async" />
    </div>
  );
}
