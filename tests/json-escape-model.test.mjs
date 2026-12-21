import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeJsonString, unescapeJsonString } from '../src/models/json-escape-model.js';

const SAMPLE = 'alpha "quoted" \\ path\n\t\b\f\r\u0000/你好😀\u2028\u2029';

test('escaping produces a JSON string literal or only its content', () => {
  assert.equal(escapeJsonString(SAMPLE), JSON.stringify(SAMPLE));
  assert.equal(escapeJsonString(SAMPLE, { quotes: false }), JSON.stringify(SAMPLE).slice(1, -1));
  assert.equal(escapeJsonString('a"b\\c\n', { quotes: false }), 'a\\"b\\\\c\\n');
  assert.equal(escapeJsonString('你好/😀\u2028', { quotes: false }), '你好/😀\u2028');
  assert.equal(escapeJsonString(''), '""');
  assert.equal(escapeJsonString('', { quotes: false }), '');
  assert.throws(() => escapeJsonString(42), { name: 'TypeError' });
  assert.throws(() => escapeJsonString(null), { name: 'TypeError' });
});

test('escaping and unescaping round-trip exact text with both quote settings', () => {
  const samples = [SAMPLE, '', '中文 "引号" \\ 与换行\n', '😀 e\u0301', 'x\uD800y', 'a\\nb'];
  for (const text of samples) {
    for (const quotes of [true, false]) {
      assert.equal(unescapeJsonString(escapeJsonString(text, { quotes }), { quotes }), text);
    }
  }
});

test('unescaping with quotes requires one complete JSON string literal', () => {
  assert.equal(unescapeJsonString(JSON.stringify(SAMPLE)), SAMPLE);
  assert.equal(unescapeJsonString(String.raw`"\u4f60\u597d\ud83d\ude00"`), '你好😀');
  assert.equal(unescapeJsonString(String.raw`"a\/b"`), 'a/b');
  assert.equal(unescapeJsonString('""'), '');
  for (const input of [
    'plain',
    '"unterminated',
    'unopened"',
    ' "leading"',
    '"trailing" ',
    '"a" "b"',
    '"line\nbreak"',
  ]) {
    assert.throws(
      () => unescapeJsonString(input),
      (error) => error.code === 'missing-quotes' || error.code === 'invalid-json-string',
    );
  }
  for (const input of [String.raw`"\x41"`, String.raw`"\u12"`, String.raw`"\q"`, '"a" x', '123', 'true', '{}']) {
    assert.throws(
      () => unescapeJsonString(input),
      (error) => error.code === 'missing-quotes' || error.code === 'invalid-json-string',
    );
  }
});

test('unescaping content rejects raw quotes, newlines and malformed escapes', () => {
  assert.equal(unescapeJsonString(String.raw`line\nnext`, { quotes: false }), 'line\nnext');
  assert.equal(unescapeJsonString(String.raw`\u4f60\u597d\ud83d\ude00`, { quotes: false }), '你好😀');
  assert.equal(unescapeJsonString('', { quotes: false }), '');
  assert.equal(unescapeJsonString('  spaces  ', { quotes: false }), '  spaces  ');
  for (const input of ['a"b', 'line\nbreak', String.raw`\x41`, 'abc\\', String.raw`\u12`]) {
    assert.throws(
      () => unescapeJsonString(input, { quotes: false }),
      (error) => error.code === 'invalid-string-content',
    );
  }
});

test('unescaping removes exactly one layer and preserves nested JSON text', () => {
  const text = 'a\\nb';
  const once = JSON.stringify(text);
  assert.equal(once, String.raw`"a\\nb"`);
  assert.equal(unescapeJsonString(once), text);
  assert.equal(unescapeJsonString(once.slice(1, -1), { quotes: false }), 'a\\nb');
  assert.equal(unescapeJsonString('"' + text + '"'), 'a\nb');

  const doc = { orderId: 'A"1', note: '第一行\n第二行', slash: 'C:\\tmp', emoji: '😀' };
  const raw = JSON.stringify(doc);
  assert.equal(unescapeJsonString(escapeJsonString(raw)), raw);
  assert.deepEqual(JSON.parse(unescapeJsonString(escapeJsonString(raw))), doc);
  assert.equal(unescapeJsonString(escapeJsonString(raw, { quotes: false }), { quotes: false }), raw);
});
