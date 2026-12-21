/* Internal bridge between a view plugin and sibling panels (for example the
   table view exposing its current filtered/sorted rows to the export bar and
   the active table node to the JSONPath query panel). Providers are keyed by
   the live tree model, so separate viewers never mix. */
const providers = new WeakMap();
const listeners = new Set();

function notify() {
  for (const listener of Array.from(listeners)) {
    try {
      listener();
    } catch (error) {
      /* a listener must never break a view plugin's registration */
    }
  }
}

/* Subscribers are told whenever a view registers, replaces or removes its
   data, so panels that depend on the active view can refresh (for example
   the JSONPath root when a table drills into a subtable). */
export function subscribeViewData(listener) {
  if (typeof listener !== 'function') return () => {};
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function registerViewData(tree, viewId, provider) {
  if (!tree || typeof tree !== 'object' || typeof viewId !== 'string' || !viewId || typeof provider !== 'function') {
    return () => {};
  }
  let byView = providers.get(tree);
  if (!byView) {
    byView = new Map();
    providers.set(tree, byView);
  }
  byView.set(viewId, provider);
  notify();
  return () => {
    const current = providers.get(tree);
    if (!current || current.get(viewId) !== provider) return;
    current.delete(viewId);
    if (current.size === 0) providers.delete(tree);
    notify();
  };
}

export function readViewData(tree, viewId) {
  const byView = tree && typeof tree === 'object' ? providers.get(tree) : null;
  const provider = byView && byView.get(viewId);
  if (typeof provider !== 'function') return null;
  try {
    return provider();
  } catch (error) {
    return null;
  }
}
