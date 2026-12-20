/* Expansion-state transitions: one immutable state object feeds the tree rows. */
import { isContainer } from './tree-model.js';

function createExpansionState(userExpanded) {
  const expanded =
    userExpanded instanceof Set
      ? new Set(userExpanded)
      : new Set(Array.isArray(userExpanded) ? userExpanded.filter((id) => typeof id === 'number') : []);
  return { userExpanded: expanded, filterAdded: new Set(), filterClosed: new Set() };
}

function resetFilterOverrides(state) {
  return { userExpanded: state.userExpanded, filterAdded: new Set(), filterClosed: new Set() };
}

function effectiveOpenSet(state, filterOpen) {
  if (!filterOpen) return state.userExpanded;
  const next = new Set(filterOpen);
  state.filterAdded.forEach((id) => {
    if (!state.filterClosed.has(id)) next.add(id);
  });
  state.filterClosed.forEach((id) => next.delete(id));
  return next;
}

function toggleExpansion(state, id, filterActive, wasOpen) {
  if (typeof id !== 'number') return state;
  if (!filterActive) {
    const next = new Set(state.userExpanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return { userExpanded: next, filterAdded: state.filterAdded, filterClosed: state.filterClosed };
  }
  const added = new Set(state.filterAdded);
  const closed = new Set(state.filterClosed);
  if (wasOpen) {
    added.delete(id);
    closed.add(id);
  } else {
    closed.delete(id);
    added.add(id);
  }
  return { userExpanded: state.userExpanded, filterAdded: added, filterClosed: closed };
}

function collectContainerIds(tree) {
  const ids = [];
  if (!tree || !tree.nodes) return ids;
  for (let i = 0; i < tree.nodes.length; i++) {
    const node = tree.nodes[i];
    if (isContainer(node)) ids.push(node.id);
  }
  return ids;
}

function expandAllExpansion(state, tree, filterActive) {
  const all = collectContainerIds(tree);
  if (filterActive) return { userExpanded: state.userExpanded, filterAdded: new Set(all), filterClosed: new Set() };
  return { userExpanded: new Set(all), filterAdded: state.filterAdded, filterClosed: state.filterClosed };
}

function collapseAllExpansion(state, tree, filterActive) {
  const all = collectContainerIds(tree);
  if (filterActive) return { userExpanded: state.userExpanded, filterAdded: new Set(), filterClosed: new Set(all) };
  return { userExpanded: new Set(), filterAdded: state.filterAdded, filterClosed: state.filterClosed };
}

function expandToLevelExpansion(state, tree, level, filterActive) {
  const low = [];
  const high = [];
  const containers = collectContainerIds(tree);
  if (tree && tree.nodes) {
    for (let i = 0; i < containers.length; i++) {
      const node = tree.nodes[containers[i]];
      if (node.depth < level) low.push(node.id);
      else high.push(node.id);
    }
  }
  if (filterActive) return { userExpanded: state.userExpanded, filterAdded: new Set(low), filterClosed: new Set(high) };
  return { userExpanded: new Set(low), filterAdded: state.filterAdded, filterClosed: state.filterClosed };
}

function revealExpansion(state, tree, id, filterActive, openSelf) {
  if (!tree || !tree.nodes || !tree.nodes[id]) return state;
  const target = tree.nodes[id];
  const openable = isContainer(target) && target.childCount > 0;
  if (!filterActive) {
    const next = new Set(state.userExpanded);
    let current = target;
    while (current && current.parentId >= 0) {
      next.add(current.parentId);
      current = tree.nodes[current.parentId];
    }
    if (openSelf && openable) next.add(id);
    return { userExpanded: next, filterAdded: state.filterAdded, filterClosed: state.filterClosed };
  }
  const added = new Set(state.filterAdded);
  const closed = new Set(state.filterClosed);
  let current = target;
  while (current && current.parentId >= 0) {
    closed.delete(current.parentId);
    current = tree.nodes[current.parentId];
  }
  if (openSelf && openable) {
    closed.delete(id);
    added.add(id);
  }
  return { userExpanded: state.userExpanded, filterAdded: added, filterClosed: closed };
}

export {
  createExpansionState,
  resetFilterOverrides,
  effectiveOpenSet,
  toggleExpansion,
  expandAllExpansion,
  collapseAllExpansion,
  expandToLevelExpansion,
  revealExpansion,
};
