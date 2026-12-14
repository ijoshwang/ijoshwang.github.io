import { useSyncExternalStore, useLayoutEffect, useEffectEvent } from "react";

export function ease(time: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function motionPreference() {
  return matchMedia("(prefers-reduced-motion: reduce)");
}

function watchMotion(change: () => void) {
  const preference = motionPreference();
  preference.addEventListener("change", change);
  return () => preference.removeEventListener("change", change);
}

// Stop any transient playback when the preference changes or React hides a visited exhibit.
export function useReducedMotion(reset?: () => void) {
  const stop = useEffectEvent(() => reset?.());
  const canReset = !!reset;
  useLayoutEffect(() => {
    if (!canReset) return undefined;
    const clear = () => stop();
    const unsubscribe = watchMotion(clear);
    return () => {
      unsubscribe();
      clear();
    };
  }, [canReset]);

  return useSyncExternalStore(
    watchMotion,
    () => motionPreference().matches,
    () => true,
  );
}
