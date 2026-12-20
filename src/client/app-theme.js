/* Per-instance theme controller: system media query tracking plus React hook. */
import React from 'react';

function normalizeTheme(value) {
  return value === 'dark' || value === 'light' ? value : 'auto';
}

export function createThemeController(initialTheme) {
  let theme = normalizeTheme(initialTheme);
  const listeners = new Set();
  const media =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;
  const notify = () => {
    for (const listener of Array.from(listeners)) {
      try {
        listener();
      } catch (ignored) {
        /* theme listeners are best effort */
      }
    }
  };
  const onMediaChange = () => notify();
  if (media) {
    if (typeof media.addEventListener === 'function') media.addEventListener('change', onMediaChange);
    else if (typeof media.addListener === 'function') media.addListener(onMediaChange);
  }
  const resolvedTheme = () => {
    if (theme === 'light' || theme === 'dark') return theme;
    return media && media.matches ? 'dark' : 'light';
  };
  function useResolvedTheme() {
    const [, force] = React.useState(0);
    React.useEffect(() => {
      const listener = () => force((value) => value + 1);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }, []);
    return resolvedTheme();
  }
  function setTheme(next) {
    const normalized = normalizeTheme(next);
    if (theme === normalized) return;
    theme = normalized;
    notify();
  }
  function dispose() {
    if (media) {
      if (typeof media.removeEventListener === 'function') media.removeEventListener('change', onMediaChange);
      else if (typeof media.removeListener === 'function') media.removeListener(onMediaChange);
    }
    listeners.clear();
  }
  return { useResolvedTheme, setTheme, dispose, resolvedTheme };
}
