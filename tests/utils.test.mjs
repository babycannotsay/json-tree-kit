import test from 'node:test';
import assert from 'node:assert/strict';
import { setupUi } from './ui-setup.mjs';

await setupUi();
const {
  STORE_PREFIX,
  chevron,
  expandGlyph,
  collapseGlyph,
  readTreeState,
  writeTreeState,
  readStored,
  writeStored,
  copyText,
  errorMessage,
} = await import('../src/client/utils.js');

test('glyphs render accessible inline SVGs and error messages are normalized', () => {
  for (const render of [chevron, expandGlyph, collapseGlyph]) {
    const node = render();
    assert.equal(node.type, 'svg');
    assert.equal(node.props['aria-hidden'], true);
    assert.equal(node.props.width, 12);
    assert.ok(node.props.children);
  }
  assert.equal(STORE_PREFIX, 'json-tree-kit:');
  assert.equal(errorMessage(new Error('boom')), 'boom');
  assert.equal(errorMessage({ message: '' }), '[object Object]');
  assert.equal(errorMessage(null), 'Unknown error');
  assert.equal(errorMessage(undefined), 'Unknown error');
});

test('tree UI state is kept per document in memory and capped at 64 documents', () => {
  assert.equal(readTreeState('memory:none'), null);
  writeTreeState('memory:a', { selectedPath: '$.a', scrollTop: 10 });
  assert.deepEqual(readTreeState('memory:a'), { selectedPath: '$.a', scrollTop: 10 });
  writeTreeState('memory:a', { scrollTop: 20 });
  assert.deepEqual(readTreeState('memory:a'), { selectedPath: '$.a', scrollTop: 20 });
  writeTreeState('', { ignored: true });
  assert.equal(readTreeState(''), null);

  for (let i = 0; i < 70; i++) writeTreeState('evict:' + i, { index: i });
  assert.equal(readTreeState('evict:0'), null);
  assert.equal(readTreeState('evict:5'), null);
  assert.deepEqual(readTreeState('evict:6'), { index: 6 });
  assert.deepEqual(readTreeState('evict:69'), { index: 69 });
});

test('writeStored persists compact expansion state that readStored restores', () => {
  window.localStorage.clear();
  writeStored('persist:one', new Set([4, 2, 8]));
  const raw = window.localStorage.getItem('persist:one');
  assert.deepEqual(JSON.parse(raw), { version: 2, expanded: [4, 2, 8], truncated: false });
  assert.deepEqual(
    [...readStored('persist:one')].sort((a, b) => a - b),
    [2, 4, 8],
  );

  window.localStorage.setItem('persist:legacy', JSON.stringify([3, 'bad', 5, null]));
  assert.deepEqual(
    [...readStored('persist:legacy')].sort((a, b) => a - b),
    [3, 5],
  );
  window.localStorage.setItem('persist:broken', '{not json');
  assert.equal(readStored('persist:broken'), null);
  assert.equal(readStored('persist:missing'), null);
  assert.equal(readStored('persist:broken'), null);

  const many = new Set();
  for (let i = 0; i < 5002; i++) many.add(i);
  writeStored('persist:many', many);
  const stored = JSON.parse(window.localStorage.getItem('persist:many'));
  assert.equal(stored.expanded.length, 5000);
  assert.equal(stored.truncated, true);
});

test('stored helpers tolerate a missing or throwing localStorage', () => {
  const savedWindow = globalThis.window;
  try {
    Object.defineProperty(globalThis, 'window', { value: undefined, configurable: true });
    assert.equal(readStored('any'), null);
    assert.doesNotThrow(() => writeStored('any', new Set([1])));
  } finally {
    Object.defineProperty(globalThis, 'window', { value: savedWindow, configurable: true });
  }
  const originalSetItem = savedWindow.localStorage.setItem;
  savedWindow.localStorage.setItem = () => {
    throw new Error('quota exceeded');
  };
  try {
    assert.doesNotThrow(() => writeStored('quota', new Set([1])));
  } finally {
    savedWindow.localStorage.setItem = originalSetItem;
  }
});

test('copyText prefers the async clipboard and falls back to a selected textarea', () => {
  let copied = null;
  Object.defineProperty(globalThis.navigator, 'clipboard', {
    value: {
      writeText(text) {
        copied = text;
        return Promise.resolve();
      },
    },
    configurable: true,
  });
  assert.equal(copyText('async value'), true);
  assert.equal(copied, 'async value');

  Object.defineProperty(globalThis.navigator, 'clipboard', { value: undefined, configurable: true });
  const originalExec = document.execCommand;
  let selected = '';
  document.execCommand = (command) => {
    assert.equal(command, 'copy');
    const area = document.querySelector('textarea');
    selected = area ? area.value : '';
    return true;
  };
  try {
    assert.equal(copyText('legacy value'), true);
    assert.equal(selected, 'legacy value');
    assert.equal(document.querySelectorAll('textarea').length, 0);
    document.execCommand = () => false;
    assert.equal(copyText('denied'), false);
    assert.equal(document.querySelectorAll('textarea').length, 0);
  } finally {
    document.execCommand = originalExec;
  }
});
