import styles from './SkyBackground.module.css';

function Cloud({ className }: { readonly className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 90" aria-hidden="true">
      <path
        d="M40 80h124a26 26 0 0 0 2-52 34 34 0 0 0-64-10 26 26 0 0 0-42 18 22 22 0 0 0-20 44z"
        fill="#fff"
      />
      <path d="M40 80h124a26 26 0 0 0 20-10H24a22 22 0 0 0 16 10z" fill="#dff4ff" />
    </svg>
  );
}

/**
 * Animated sky shared by all menu screens: sun, drifting clouds and hills.
 * Only transform/opacity animate, so the browser keeps it on the GPU.
 */
export function SkyBackground() {
  return (
    <div className={styles.sky} aria-hidden="true">
      <div className={styles.sun}>
        <div className={styles.sunRays} />
        <div className={styles.sunCore} />
      </div>

      <Cloud className={`${styles.cloud} ${styles.cloudA}`} />
      <Cloud className={`${styles.cloud} ${styles.cloudB}`} />
      <Cloud className={`${styles.cloud} ${styles.cloudC}`} />

      <span className={`${styles.sparkle} ${styles.sparkleA}`} />
      <span className={`${styles.sparkle} ${styles.sparkleB}`} />
      <span className={`${styles.sparkle} ${styles.sparkleC}`} />

      <svg className={styles.hills} viewBox="0 0 400 120" preserveAspectRatio="none">
        <path d="M0 60 C60 20 120 30 180 55 S320 20 400 45 V120 H0z" fill="#8fdc6e" />
        <path d="M0 85 C80 55 150 70 220 85 S340 60 400 75 V120 H0z" fill="#5cbf4a" />
      </svg>
    </div>
  );
}
