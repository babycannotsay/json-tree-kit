import test from 'node:test';
import assert from 'node:assert/strict';
import {
  inferType,
  mergeTypes,
  toTypeName,
  generateTypeScript,
  generateJsonSchema,
} from '../src/models/typegen-model.js';

const DIALECT = 'https://json-schema.org/draft/2020-12/schema';

function schemaOf(value, options) {
  const schema = JSON.parse(generateJsonSchema(value, options));
  return schema;
}

function resolve(schema, ref) {
  assert.ok(ref.startsWith('#/'), ref);
  let current = schema;
  for (const raw of ref.slice(2).split('/')) {
    const key = raw.replace(/~1/g, '/').replace(/~0/g, '~');
    current = current[key];
  }
  assert.ok(current && typeof current === 'object', 'unresolved ref ' + ref);
  return current;
}

test('infers scalar, null, array and object shapes without guessing business semantics', () => {
  assert.deepEqual(inferType(null), { kind: 'null' });
  assert.deepEqual(inferType('x'), { kind: 'string' });
  assert.deepEqual(inferType(1), { kind: 'number' });
  assert.deepEqual(inferType(false), { kind: 'boolean' });
  assert.deepEqual(inferType(undefined), { kind: 'unknown' });
  assert.deepEqual(inferType([]), { kind: 'array', element: { kind: 'unknown' } });
  assert.deepEqual(inferType([1, 'x', null, 2]), {
    kind: 'array',
    element: {
      kind: 'union',
      variants: [{ kind: 'string' }, { kind: 'number' }, { kind: 'null' }],
    },
  });
  assert.deepEqual(inferType({ a: 1, b: null }), {
    kind: 'object',
    fields: [
      { key: 'a', optional: false, type: { kind: 'number' } },
      { key: 'b', optional: false, type: { kind: 'null' } },
    ],
  });
});

test('merges object fields across array samples and distinguishes missing from null', () => {
  const value = [
    { id: 1, note: null, profile: { name: 'Ada', plan: 'pro' }, tags: ['a'], optionalOnlyHere: null },
    { id: 2, profile: { name: 'Grace', seats: 3 }, tags: ['b', 2] },
    { id: 3, note: null, profile: { name: 'Linus', trial: true }, tags: [] },
  ];
  const ts = generateTypeScript(value);
  assert.match(ts, /^export type Root = Array<RootItem>;\n/);
  assert.match(
    ts,
    /export interface RootItem \{\n  id: number;\n  note\?: null;\n  profile: RootItemProfile;\n  tags: Array<string \| number>;\n  optionalOnlyHere\?: null;\n\}/,
  );
  assert.match(
    ts,
    /export interface RootItemProfile \{\n  name: string;\n  plan\?: string;\n  seats\?: number;\n  trial\?: boolean;\n\}/,
  );

  assert.match(generateTypeScript([{ value: null }, { value: null }]), /\n  value: null;\n/);
  assert.match(generateTypeScript([{ value: null }, {}]), /\n  value\?: null;\n/);
  assert.match(generateTypeScript([{ value: 'x' }, { value: null }]), /\n  value: string \| null;\n/);
  assert.match(generateTypeScript([{ value: 'x' }, {}]), /\n  value\?: string;\n/);
});

test('merges nested object arrays, nested objects and union variants deterministically', () => {
  const value = {
    orders: [
      { id: 1, billing: { plan: 'pro', seats: 2 }, lines: [{ sku: 'a', qty: 1 }] },
      {
        id: 2,
        billing: { plan: 'free', trial: true },
        lines: [
          { sku: 'b', qty: 2, note: null },
          { sku: 'c', qty: 3 },
        ],
      },
    ],
    mix: [1, 'x', true, null, { a: 1 }, { a: 'x', b: false }],
    matrix: [[1], [2, 'x']],
  };
  const ts = generateTypeScript(value);
  assert.match(ts, /\n  orders: Array<RootOrdersItem>;\n/);
  assert.match(ts, /\n  mix: Array<string \| number \| boolean \| RootMixItem \| null>;\n/);
  assert.match(ts, /\n  matrix: Array<Array<string \| number>>;\n/);
  assert.match(
    ts,
    /export interface RootOrdersItem \{\n  id: number;\n  billing: RootOrdersItemBilling;\n  lines: Array<RootOrdersItemLinesItem>;\n\}/,
  );
  assert.match(
    ts,
    /export interface RootOrdersItemBilling \{\n  plan: string;\n  seats\?: number;\n  trial\?: boolean;\n\}/,
  );
  assert.match(ts, /export interface RootOrdersItemLinesItem \{\n  sku: string;\n  qty: number;\n  note\?: null;\n\}/);
  assert.match(ts, /export interface RootMixItem \{\n  a: string \| number;\n  b\?: boolean;\n\}/);
  assert.equal(ts, generateTypeScript(value));
});

test('TypeScript output supports root primitives, empty containers, quoted keys and name collisions', () => {
  assert.equal(generateTypeScript(42), 'export type Root = number;\n');
  assert.equal(generateTypeScript(null), 'export type Root = null;\n');
  assert.equal(generateTypeScript(true, { name: 'flag' }), 'export type Flag = boolean;\n');
  assert.equal(generateTypeScript([]), 'export type Root = Array<unknown>;\n');
  assert.equal(generateTypeScript({}), 'export interface Root {\n  [key: string]: unknown;\n}\n');
  assert.match(
    generateTypeScript([{ a: 1 }], { name: 'items' }),
    /^export type Items = Array<ItemsItem>;\n\nexport interface ItemsItem \{/,
  );
  assert.match(generateTypeScript({ a: 1 }, { name: '123' }), /^export interface T123 \{/);
  const ts = generateTypeScript(
    {
      'first-name': 1,
      123: true,
      '': null,
      __proto__: { polluted: 1 },
      foo_bar: { a: 1 },
      fooBar: { b: 2 },
    },
    { name: 'api response' },
  );
  assert.match(ts, /^export interface ApiResponse \{/);
  assert.match(ts, /\n  "first-name": number;\n/);
  assert.match(ts, /\n  "123": boolean;\n/);
  assert.match(ts, /\n  "": null;\n/);
  assert.match(ts, /export interface ApiResponseFooBar \{\n  a: number;\n\}/);
  assert.match(ts, /export interface ApiResponseFooBar2 \{\n  b: number;\n\}/);
  assert.equal(toTypeName('__'), 'Root');
});

test('mergeTypes is order-stable and ignores unknown only when a concrete type exists', () => {
  const a = mergeTypes(inferType('x'), inferType(1));
  const b = mergeTypes(inferType(1), inferType('x'));
  assert.deepEqual(a, b);
  assert.deepEqual(a, { kind: 'union', variants: [{ kind: 'string' }, { kind: 'number' }] });
  assert.deepEqual(mergeTypes({ kind: 'unknown' }, a), a);
  assert.deepEqual(mergeTypes(null, undefined), { kind: 'unknown' });
  assert.deepEqual(inferType([undefined, 'x', 1, 'x']), {
    kind: 'array',
    element: { kind: 'union', variants: [{ kind: 'string' }, { kind: 'number' }] },
  });
  const nested = generateTypeScript([{ value: null }, { value: { a: 1, b: 'x' } }, { value: { a: 2, c: true } }]);
  assert.match(nested, /\n  value: RootItemValue \| null;\n/);
  assert.match(nested, /export interface RootItemValue \{\n  a: number;\n  b\?: string;\n  c\?: boolean;\n\}/);
});

test('JSON Schema uses draft 2020-12, required lists, $defs and nullable unions', () => {
  const value = {
    id: 1,
    note: null,
    tags: ['a', 1, null],
    rows: [
      { id: 1, value: null, nested: { a: 1, shared: 'x' } },
      { id: 2, nested: { b: true, shared: 'y' } },
    ],
    maybe: [{ kind: 'a', x: 1 }, null],
  };
  const schema = schemaOf(value);
  assert.equal(schema.$schema, DIALECT);
  assert.equal(schema.title, 'Root');
  assert.deepEqual(schema.required, ['id', 'note', 'tags', 'rows', 'maybe']);
  assert.deepEqual(schema.properties.note, { type: 'null' });
  assert.deepEqual(schema.properties.tags, {
    type: 'array',
    items: { type: ['string', 'number', 'null'] },
  });
  assert.deepEqual(schema.properties.rows, { type: 'array', items: { $ref: '#/$defs/RootRowsItem' } });
  assert.deepEqual(schema.$defs.RootRowsItem.required, ['id', 'nested']);
  assert.deepEqual(Object.keys(schema.$defs.RootRowsItem.properties), ['id', 'value', 'nested']);
  assert.deepEqual(schema.$defs.RootRowsItem.properties.value, { type: 'null' });
  assert.deepEqual(schema.$defs.RootRowsItemNested.required, ['shared']);
  assert.deepEqual(Object.keys(schema.$defs.RootRowsItemNested.properties), ['a', 'shared', 'b']);
  assert.deepEqual(schema.properties.maybe, {
    type: 'array',
    items: { anyOf: [{ $ref: '#/$defs/RootMaybeItem' }, { type: 'null' }] },
  });
  assert.ok(!Object.prototype.hasOwnProperty.call(schema, '$defs') || !('Root' in schema.$defs));
  for (const match of JSON.stringify(schema).matchAll(/"\$ref":"([^"]+)"/g)) resolve(schema, match[1]);
});

test('JSON Schema handles primitive roots, empty containers, unknown values and empty required', () => {
  assert.deepEqual(schemaOf(42), { $schema: DIALECT, title: 'Root', type: 'number' });
  assert.deepEqual(schemaOf(null, { name: 'nothing' }), { $schema: DIALECT, title: 'Nothing', type: 'null' });
  assert.deepEqual(schemaOf([]), { $schema: DIALECT, title: 'Root', type: 'array', items: {} });
  assert.deepEqual(schemaOf({}), { $schema: DIALECT, title: 'Root', type: 'object' });
  assert.deepEqual(schemaOf([{ a: 1 }]).$defs.RootItem.required, ['a']);
  assert.deepEqual(schemaOf([{ a: 1 }, {}]).$defs.RootItem, { type: 'object', properties: { a: { type: 'number' } } });
  assert.deepEqual(schemaOf({ value: { a: 1 } }).$defs, {
    RootValue: { type: 'object', properties: { a: { type: 'number' } }, required: ['a'] },
  });
  assert.deepEqual(schemaOf('x', { name: 'api response' }), { $schema: DIALECT, title: 'ApiResponse', type: 'string' });
  assert.ok(generateJsonSchema({}).endsWith('\n'));
});

test('JSON Schema handles prototype-looking property names without polluting prototypes', () => {
  const value = JSON.parse('{"__proto__":{"polluted":true},"constructor":1,"toString":"ok"}');
  const schema = JSON.parse(generateJsonSchema(value));
  assert.ok(Object.prototype.hasOwnProperty.call(schema.properties, '__proto__'));
  assert.deepEqual(schema.properties.__proto__, { $ref: '#/$defs/RootProto' });
  assert.equal(Object.prototype.polluted, undefined);
  assert.equal({}.polluted, undefined);
  assert.deepEqual(schema.required, ['__proto__', 'constructor', 'toString']);
  assert.deepEqual(schema.$defs.RootProto.required, ['polluted']);
  assert.equal(toTypeName('__proto__'), 'Proto');
});
