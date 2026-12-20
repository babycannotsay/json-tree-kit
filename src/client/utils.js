/* Browser-safe helpers: glyphs, per-document UI state, clipboard and error text. */
import React from 'react';
import { decodeStoredExpansion, encodeStoredExpansion } from '../models/tree-model.js';

const h = React.createElement;

function chevron() {
  return h(
    'svg',
    { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
    h('path', {
      d: 'M4.5 2.5 8 6l-3.5 3.5',
      stroke: 'currentColor',
      strokeWidth: 1.4,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    }),
  );
}

function expandGlyph() {
  return h(
    'svg',
    { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
    h('path', {
      d: 'M2 4.5 6 8l4-3.5',
      stroke: 'currentColor',
      strokeWidth: 1.4,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    }),
  );
}

function collapseGlyph() {
  return h(
    'svg',
    { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
    h('path', {
      d: 'M2 7.5 6 4l4 3.5',
      stroke: 'currentColor',
      strokeWidth: 1.4,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    }),
  );
}

/* ------------------------------------------------------------------- rows */

export const STORE_PREFIX = 'json-tree-kit:';
const TREE_STATE = new Map();

function readTreeState(key) {
  try {
    return TREE_STATE.get(key) || null;
  } catch (error) {
    return null;
  }
}

function writeTreeState(key, patch) {
  if (!key) return;
  const previous = TREE_STATE.get(key) || {};
  TREE_STATE.set(key, Object.assign({}, previous, patch));
  while (TREE_STATE.size > 64) {
    const first = TREE_STATE.keys().next().value;
    TREE_STATE.delete(first);
  }
}

function readStored(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return decodeStoredExpansion(raw);
  } catch (error) {
    return null;
  }
}

function writeStored(key, openIds) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, encodeStoredExpansion(openIds, 5000));
  } catch (error) {
    /* a full or blocked store must not break the viewer */
  }
}

function copyText(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    /* fall through to the legacy path */
  }
  try {
    if (typeof document === 'undefined' || !document.body) return false;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', 'readonly');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch (error) {
    return false;
  }
}

export function errorMessage(error) {
  if (error && typeof error.message === 'string' && error.message) return error.message;
  return String(error == null ? 'Unknown error' : error);
}

export { chevron, expandGlyph, collapseGlyph, readTreeState, writeTreeState, readStored, writeStored, copyText };
