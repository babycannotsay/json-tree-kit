/* Shared React-free constants and error helpers for the plugin host and view session. */
export const DEFAULT_VERSION = '1.6.2';
export const DEFAULT_API_VERSION = 4;
export const PLUGIN_NAMES = Object.freeze([
  'toolbar',
  'rowActions',
  'footer',
  'panels',
  'viewModes',
  'modes',
  'keybindings',
  'styles',
  'treeTransforms',
  'results',
]);

export function errorMessage(error) {
  if (error && typeof error.message === 'string' && error.message) return error.message;
  return String(error == null ? 'Unknown error' : error);
}

/* Housekeeping failures (subscriber notifications, disposers, cleanup
   callbacks) have no error surface of their own; log them instead of
   swallowing them so a broken plugin leaves a trace in the console. */
export function warnHost(stage, error, logPrefix = '[json-tree-kit]') {
  try {
    if (typeof console !== 'undefined' && typeof console.warn === 'function') {
      console.warn(logPrefix + ' ' + stage + ':', error);
    }
  } catch (ignored) {
    /* reporting must never break teardown */
  }
}
