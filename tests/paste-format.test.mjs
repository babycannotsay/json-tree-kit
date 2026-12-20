import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.__JSON_TREE_KIT_VERSION__ = 'test';
const { detectPasteFormat } = await import('../src/client/app-paste.js');

test('detectPasteFormat chooses the first parseable format and keeps a valid selection', () => {
  assert.equal(detectPasteFormat(null, 'json'), null);
  assert.equal(detectPasteFormat('  \n', 'json'), null);
  assert.equal(detectPasteFormat('{bad', 'json'), null);

  assert.equal(detectPasteFormat('{"a":1}', 'json'), 'json');
  assert.equal(detectPasteFormat('{"a":1, /* note */}', 'json'), 'jsonc');
  assert.equal(detectPasteFormat('// note\n{"a":1}', 'json'), 'jsonc');
  assert.equal(detectPasteFormat('{a: 1,}', 'json'), 'json5');
  assert.equal(detectPasteFormat("{'a': 1}", 'json'), 'json5');
  assert.equal(detectPasteFormat('{"a":1}\n{"a":2}\n', 'json'), 'jsonl');
  assert.equal(detectPasteFormat('{"a":1}\n{"a":2}\n', 'jsonc'), 'jsonl');

  // A selection that can already parse is preserved, including manual choices.
  assert.equal(detectPasteFormat('{"a":1}', 'jsonc'), 'jsonc');
  assert.equal(detectPasteFormat('{"a":1}', 'json5'), 'json5');
  assert.equal(detectPasteFormat('{"a":1}', 'jsonl'), 'jsonl');
  assert.equal(detectPasteFormat('{"a":1}', 'unknown'), 'json');
  // The selected tolerant format is narrower than the parser used for submission,
  // so JSON5-only text still switches from JSONC to JSON5.
  assert.equal(detectPasteFormat('{a: 1}', 'jsonc'), 'json5');
});
