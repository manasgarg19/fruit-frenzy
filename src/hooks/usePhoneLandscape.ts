import { useSyncExternalStore } from 'react';

/** A phone held sideways: touch screen with a short landscape viewport. */
export const PHONE_LANDSCAPE_QUERY = '(orientation: landscape) and (max-height: 540px) and (pointer: coarse)';

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(PHONE_LANDSCAPE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const getSnapshot = (): boolean => window.matchMedia(PHONE_LANDSCAPE_QUERY).matches;

export function usePhoneLandscape(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot);
}
