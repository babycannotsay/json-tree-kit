/* Internal bridge between a view plugin and sibling panels (for example the
   table view exposing its current filtered/sorted rows to the export bar).
   Providers are keyed by the live tree model, so separate viewers never mix. */
const providers = new WeakMap();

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
  return () => {
    const current = providers.get(tree);
    if (!current || current.get(viewId) !== provider) return;
    current.delete(viewId);
    if (current.size === 0) providers.delete(tree);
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
