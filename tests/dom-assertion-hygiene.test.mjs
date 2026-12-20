import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

/*
 * Assertion failures stringify their actual/expected values. A jsdom element
 * carries React's enumerable fiber/props expando properties, so serializing
 * one can expand into a huge object graph. Inside waitFor that happens on
 * every retry and can grow the test process by tens of gigabytes.
 *
 * Keep assertions on DOM nodes boolean: Boolean(node) or node === expected.
 * Properties such as node.hidden, node.textContent and getAttribute() are
 * primitives/strings and remain fine.
 */

const SELF = 'dom-assertion-hygiene.test.mjs';
const testsDir = new URL('.', import.meta.url);

const DOM_LOOKUP =
  /querySelector(?:All)?|query(?:All)?By\w*|get(?:All)?By\w*|find(?:All)?By\w*|activeElement|nextElementSibling|previousElementSibling|firstElementChild|lastElementChild|parentElement/;
const PRIMITIVE_RESULT =
  /\.(?:hidden|disabled|checked|textContent|innerHTML|value|tabIndex|length|tagName|nodeName|selected|open|id|className|type|name)\b|(?:getAttribute|hasAttribute|contains|includes|match|startsWith|endsWith)\(/;
const LITERAL = /^(?:'[^']*'|"[^"]*"|`[^`]*`|true|false|null|undefined|-?\d[\d.]*)$/;

function assertCalls(source) {
  const calls = [];
  const start = /assert\.(?:equal|strictEqual|notEqual|notStrictEqual|deepEqual|deepStrictEqual)\s*\(/g;
  let match;
  while ((match = start.exec(source))) {
    let index = start.lastIndex;
    let depth = 1;
    let quote = null;
    let escaped = false;
    while (index < source.length && depth > 0) {
      const char = source[index];
      if (quote) {
        if (escaped) escaped = false;
        else if (char === '\\') escaped = true;
        else if (char === quote) quote = null;
      } else if (char === "'" || char === '"' || char === '`') {
        quote = char;
      } else if (char === '(') {
        depth += 1;
      } else if (char === ')') {
        depth -= 1;
      }
      index += 1;
    }
    if (depth !== 0) continue;
    calls.push({ offset: match.index, text: source.slice(match.index, index) });
    start.lastIndex = index;
  }
  return calls;
}

function topLevelArgs(callText) {
  const open = callText.indexOf('(');
  const args = [];
  let current = '';
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (const char of callText.slice(open + 1, -1)) {
    if (quote) {
      current += char;
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') quote = char;
    else if ('([{'.includes(char)) depth += 1;
    else if (')]}'.includes(char)) depth -= 1;
    else if (char === ',' && depth === 0) {
      args.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  if (current.trim()) args.push(current.trim());
  return args;
}

test('DOM assertions compare booleans instead of serializing jsdom element trees', () => {
  const offenders = [];
  for (const name of readdirSync(testsDir)) {
    if (!name.endsWith('.test.mjs') || name === SELF) continue;
    const source = readFileSync(new URL(name, testsDir), 'utf8');
    for (const call of assertCalls(source)) {
      const [actual, expected] = topLevelArgs(call.text);
      if (!actual || !expected || !DOM_LOOKUP.test(actual)) continue;
      if (PRIMITIVE_RESULT.test(actual) || /^(?:Boolean|String|Number)\(/.test(actual) || /===|!==/.test(actual))
        continue;
      // A DOM lookup directly against null/undefined or another DOM value can
      // stringify a React-owned jsdom node when the assertion fails.
      if (/^(?:null|undefined)$/.test(expected) || !LITERAL.test(expected)) {
        const line = source.slice(0, call.offset).split('\n').length;
        offenders.push(`${name}:${line} ${call.text.replace(/\s+/g, ' ').slice(0, 160)}`);
      }
    }
  }
  assert.deepEqual(offenders, [], `DOM node assertions must be boolean:\n${offenders.join('\n')}`);
});
