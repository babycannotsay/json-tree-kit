/* Paste validation helpers and the shared paste dialog. */
import React from 'react';
import { C } from './constants.js';
import { parseDocument, parseJsonl, isValidJsonc } from '../models/tree-model.js';
import { isStructuredYaml, parseYaml } from '../models/yaml-model.js';

const h = React.createElement;

export const PASTE_FORMATS = ['json', 'jsonc', 'json5', 'jsonl', 'yaml'];

/* When the currently selected format cannot parse the text, try the other
   formats in this order and return the first one that parses. A selected
   format that already parses is kept, so manual choices are not overridden. */
const PASTE_FORMAT_ORDER = ['json', 'jsonl', 'jsonc', 'json5', 'yaml'];

function parsesAsFormat(text, format) {
  if (format === 'jsonl') return !!parseJsonl(text, false).ok;
  if (format === 'jsonc') return isValidJsonc(text);
  /* Plain text is also a valid YAML scalar. Only treat YAML as an
     auto-detected structured document; choosing YAML manually still allows
     scalar documents. */
  if (format === 'yaml') return isStructuredYaml(text);
  const checked = parseDocument(text, format === 'json5');
  return !!(checked && checked.ok);
}

export function detectPasteFormat(text, preferred) {
  if (typeof text !== 'string' || !text.trim()) return null;
  const first = PASTE_FORMATS.includes(preferred) ? preferred : null;
  const candidates = first ? [first, ...PASTE_FORMAT_ORDER.filter((format) => format !== first)] : PASTE_FORMAT_ORDER;
  for (const candidate of candidates) {
    if (parsesAsFormat(text, candidate)) return candidate;
  }
  return null;
}

export function pastePath(entry) {
  const format = entry && PASTE_FORMATS.includes(entry.format) ? entry.format : 'json';
  return 'pasted-' + entry.id + '.' + format;
}

export function createPastedEntry(text, format) {
  if (typeof text !== 'string' || !text.trim()) return { ok: false, message: '' };
  const selected = PASTE_FORMATS.includes(format) ? format : 'json';
  const checked =
    selected === 'jsonl'
      ? parseJsonl(text, false)
      : selected === 'yaml'
        ? parseYaml(text)
        : parseDocument(text, selected === 'jsonc' || selected === 'json5');
  if (!checked || !checked.ok) {
    return { ok: false, message: checked && checked.message ? checked.message : '' };
  }
  return {
    ok: true,
    entry: {
      id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
      text,
      format: selected,
    },
  };
}

export function renderPasteDialog(t, opts) {
  if (!opts || !opts.open) return null;
  return h(
    'div',
    {
      className: C + '-pasteoverlay',
      'data-paste-modal': 'true',
      role: 'dialog',
      'aria-modal': 'true',
      onClick: (event) => {
        if (event && event.target === event.currentTarget) opts.onClose();
      },
    },
    h(
      'div',
      { className: C + '-pastebox' },
      h(
        'div',
        { className: C + '-pastehead' },
        h('span', null, t('pasteTitle')),
        h(
          'button',
          {
            type: 'button',
            className: C + '-btn',
            'data-paste-close': 'true',
            onClick: opts.onClose,
          },
          t('pasteClose'),
        ),
      ),
      h('textarea', {
        className: C + '-pastetext',
        'data-paste-input': 'true',
        value: opts.text,
        placeholder: t('pastePlaceholder'),
        spellCheck: false,
        autoFocus: true,
        onChange: (event) => {
          const value = event && event.target ? String(event.target.value || '') : '';
          opts.onText(value);
          const current = PASTE_FORMATS.includes(opts.format) ? opts.format : 'json';
          const detected = detectPasteFormat(value, current);
          if (detected && detected !== current && typeof opts.onFormat === 'function') opts.onFormat(detected);
        },
        onKeyDown: (event) => {
          if (event && (event.ctrlKey || event.metaKey) && String(event.key || '').toLowerCase() === 'enter') {
            event.preventDefault();
            opts.onSubmit();
          }
        },
      }),
      h(
        'label',
        { className: C + '-pasteformat' },
        h('span', null, t('pasteFormat')),
        h(
          'select',
          {
            'data-paste-format': 'true',
            'aria-label': t('pasteFormat'),
            value: opts.format || 'json',
            onChange: (event) => opts.onFormat(event && event.target ? String(event.target.value || 'json') : 'json'),
          },
          [
            h('option', { key: 'json', value: 'json' }, 'JSON'),
            h('option', { key: 'jsonc', value: 'jsonc' }, 'JSONC'),
            h('option', { key: 'json5', value: 'json5' }, 'JSON5'),
            h('option', { key: 'jsonl', value: 'jsonl' }, 'JSONL / NDJSON'),
            h('option', { key: 'yaml', value: 'yaml' }, 'YAML'),
          ],
        ),
      ),
      opts.error ? h('div', { className: C + '-pasteerror', 'data-paste-error': 'true' }, opts.error) : null,
      h(
        'div',
        { className: C + '-pasteactions' },
        h(
          'button',
          {
            type: 'button',
            className: C + '-btn',
            'data-paste-clear': 'true',
            onClick: opts.onClear,
          },
          t('pasteClear'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: C + '-btn',
            'data-paste-submit': 'true',
            onClick: opts.onSubmit,
          },
          t('pasteView'),
        ),
      ),
    ),
  );
}
