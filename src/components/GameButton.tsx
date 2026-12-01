import type { ComponentPropsWithoutRef, MouseEvent, ReactNode } from 'react';
import { audio } from '../audio/AudioEngine';
import styles from './GameButton.module.css';

type Variant = 'play' | 'primary' | 'secondary' | 'danger' | 'neutral';
type Size = 'lg' | 'md' | 'sm';

interface GameButtonProps extends ComponentPropsWithoutRef<'button'> {
  readonly variant?: Variant;
  readonly size?: Size;
  readonly icon?: ReactNode;
}

/** Wraps a click handler so every button gives the same audible feedback. */
function withClickSound(onClick: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined) {
  return (event: MouseEvent<HTMLButtonElement>) => {
    audio.play('click');
    onClick?.(event);
  };
}

/** Chunky 3D game button that presses down when tapped. */
export function GameButton({
  variant = 'primary',
  size = 'md',
  icon,
  className,
  children,
  type = 'button',
  onClick,
  ...rest
}: GameButtonProps) {
  const classes = [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ');
  return (
    <button type={type} className={classes} onClick={withClickSound(onClick)} {...rest}>
      {icon !== undefined && <span className={styles.icon}>{icon}</span>}
      <span className={styles.label}>{children}</span>
    </button>
  );
}

interface IconButtonProps extends ComponentPropsWithoutRef<'button'> {
  /** Required: icon-only buttons need a spoken label. */
  readonly 'aria-label': string;
  readonly variant?: Variant;
}

/** Round icon-only variant, used for top-bar controls. */
export function IconButton({ variant = 'neutral', className, children, type = 'button', onClick, ...rest }: IconButtonProps) {
  const classes = [styles.button, styles.round, styles[variant], className].filter(Boolean).join(' ');
  return (
    <button type={type} className={classes} onClick={withClickSound(onClick)} {...rest}>
      {children}
    </button>
  );
}
