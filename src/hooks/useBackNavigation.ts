import { useEffect, useRef } from 'react';

/**
 * One "back" action shared by the Escape key and the phone's back button
 * (browser history now, Capacitor's hardware button later).
 *
 * Handlers form a stack: only the most recently mounted one runs, so a dialog
 * closes before the screen underneath goes back. A handler returns `true` when
 * it acted in place (e.g. paused the game) rather than leaving the screen.
 *
 * To catch the phone's back button on the web, we keep one extra "guard"
 * history entry while any handler is active. Pressing back consumes the guard
 * (instead of leaving the site) and we run the top handler.
 */
/** Return `true` to signal "handled in place"; any other return means the screen is leaving. */
type BackHandler = () => unknown;

const handlerStack: Array<{ current: BackHandler }> = [];
let guardActive = false;
/** Set when we remove our own guard entry, so its popstate is not treated as a back press. */
let ignoreNextPop = false;
let listenersInstalled = false;

function pushGuard(): void {
  if (guardActive) return;
  try {
    window.history.pushState({ fruitFrenzyBack: true }, '');
    guardActive = true;
  } catch {
    // History unavailable (sandboxed iframe); Escape still works.
  }
}

/** Runs the top-most handler. Returns null when there is none, else whether it stayed in place. */
export function triggerBack(): boolean | null {
  const top = handlerStack.at(-1);
  if (!top) return null;
  return top.current() === true;
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && triggerBack() !== null) event.preventDefault();
}

/** Once no screen needs it, remove the guard so Home's first back press leaves normally. */
function releaseGuardIfUnused(): void {
  // Deferred: when one screen replaces another, the new one registers in the same commit.
  window.setTimeout(() => {
    if (handlerStack.length > 0 || !guardActive) return;
    guardActive = false;
    ignoreNextPop = true;
    window.history.back();
  }, 0);
}

function onPopState(): void {
  if (ignoreNextPop) {
    ignoreNextPop = false;
    return;
  }
  guardActive = false;
  // Still on the same screen (e.g. paused): re-arm so the next press is caught too.
  if (triggerBack() === true) pushGuard();
}

export function useBackNavigation(onBack: BackHandler): void {
  // Keep the latest callback without re-registering on every render.
  const handlerRef = useRef(onBack);
  useEffect(() => {
    handlerRef.current = onBack;
  });

  useEffect(() => {
    // Installed once for the app's lifetime; both listeners do nothing while the stack is empty.
    if (!listenersInstalled) {
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('popstate', onPopState);
      listenersInstalled = true;
    }
    handlerStack.push(handlerRef);
    pushGuard();
    return () => {
      const index = handlerStack.lastIndexOf(handlerRef);
      if (index !== -1) handlerStack.splice(index, 1);
      if (handlerStack.length === 0) {
        releaseGuardIfUnused();
      } else {
        // A dialog closed but its screen remains: keep catching the back button.
        pushGuard();
      }
    };
  }, []);
}
