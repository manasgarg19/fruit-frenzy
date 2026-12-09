import { useEffect, useEffectEvent, useRef, type PointerEvent } from 'react';
import type { Direction } from './types';

const KEY_DIRECTIONS: Readonly<Record<string, Direction>> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};

/** A swipe must travel this far (CSS px) along its main axis before it counts. */
const SWIPE_MIN_PX = 28;
/** The main axis must clearly dominate, so diagonal swipes don't pick a random direction. */
const SWIPE_AXIS_RATIO = 1.2;

/** True while the user is typing somewhere, so game keys must not steal the keystroke. */
function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function swipeDirection(dx: number, dy: number): Direction | null {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (Math.max(ax, ay) < SWIPE_MIN_PX) return null;
  if (ax >= ay * SWIPE_AXIS_RATIO) return dx > 0 ? 'right' : 'left';
  if (ay >= ax * SWIPE_AXIS_RATIO) return dy > 0 ? 'down' : 'up';
  return null;
}

export interface SwipeHandlers {
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: () => void;
  readonly onPointerCancel: () => void;
}

/**
 * Arrow keys / WASD anywhere on the page, plus swipes (touch, pen or mouse
 * drag) on the element the returned handlers are attached to.
 * `enabled` false (e.g. while a dialog is open) ignores input entirely, so
 * keys keep their normal browser behaviour.
 */
export function useMoveInput(onMove: (direction: Direction) => void, enabled: boolean): SwipeHandlers {
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (!enabled || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (isTypingTarget(event.target)) return;
    const direction = KEY_DIRECTIONS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (!direction) return;
    event.preventDefault(); // stop arrow keys scrolling the page
    onMove(direction);
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKey(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  /** Where the current gesture started; null when no gesture is being tracked. */
  const start = useRef<{ readonly id: number; readonly x: number; readonly y: number } | null>(null);

  return {
    onPointerDown: (event) => {
      if (!enabled || !event.isPrimary) return;
      start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      // Keep receiving the gesture even if the finger leaves the board.
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event) => {
      const origin = start.current;
      if (!origin || origin.id !== event.pointerId) return;
      const direction = swipeDirection(event.clientX - origin.x, event.clientY - origin.y);
      if (!direction) return;
      // Move as soon as the swipe is clear, not on release: feels immediate. One move per gesture.
      start.current = null;
      if (enabled) onMove(direction);
    },
    onPointerUp: () => {
      start.current = null;
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}
