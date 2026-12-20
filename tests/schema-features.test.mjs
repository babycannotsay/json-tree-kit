import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectJsonSchema, resolveLocalRef, validateJsonSchema } from '../src/models/schema-model.js';

const keywordsOf = (result) => result.errors.map((error) => error.keyword);

test('type, const and enum constraints cover unions, deep equality and NaN', () => {
  assert.equal(validateJsonSchema(1, { type: 'integer' }).valid, true);
  assert.equal(validateJsonSchema(1.5, { type: 'integer' }).valid, false);
  assert.equal(validateJsonSchema(Number.NaN, { type: 'number' }).valid, false);
  assert.equal(validateJsonSchema('x', { type: ['number', 'string'] }).valid, true);
  assert.equal(validateJsonSchema(null, { type: ['null', 'boolean'] }).valid, true);
  assert.equal(validateJsonSchema(true, { type: 'string' }).valid, false);
  assert.match(validateJsonSchema(1, { type: ['string', 'boolean'] }).errors[0].message, /string \| boolean/);
  assert.equal(validateJsonSchema({ a: [1, 2] }, { const: { a: [1, 2] } }).valid, true);
  assert.equal(validateJsonSchema({ a: [1, 3] }, { const: { a: [1, 2] } }).valid, false);
  assert.equal(validateJsonSchema(Number.NaN, { const: Number.NaN }).valid, true);
  assert.equal(validateJsonSchema({ k: 'b' }, { enum: [{ k: 'a' }, { k: 'b' }] }).valid, true);
  assert.equal(validateJsonSchema('c', { enum: ['a', 'b'] }).valid, false);
  assert.deepEqual(keywordsOf(validateJsonSchema('c', { enum: ['a'] })), ['enum']);
});

test('numeric and string constraints report each failing keyword', () => {
  const numeric = { type: 'number', minimum: 5, maximum: 10, multipleOf: 2 };
  assert.equal(validateJsonSchema(6, numeric).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema(4, numeric)), ['minimum']);
  assert.deepEqual(keywordsOf(validateJsonSchema(12, numeric)), ['maximum']);
  assert.deepEqual(keywordsOf(validateJsonSchema(5, numeric)), ['multipleOf']);

  const draft7 = { minimum: 5, exclusiveMinimum: true, maximum: 10, exclusiveMaximum: true };
  assert.deepEqual(keywordsOf(validateJsonSchema(5, draft7)), ['exclusiveMinimum']);
  assert.deepEqual(keywordsOf(validateJsonSchema(10, draft7)), ['exclusiveMaximum']);
  assert.equal(validateJsonSchema(6, draft7).valid, true);

  const modern = { exclusiveMinimum: 5, exclusiveMaximum: 7 };
  assert.deepEqual(keywordsOf(validateJsonSchema(5, modern)), ['exclusiveMinimum']);
  assert.deepEqual(keywordsOf(validateJsonSchema(7, modern)), ['exclusiveMaximum']);
  assert.equal(validateJsonSchema(6, modern).valid, true);
  assert.equal(validateJsonSchema(3, { multipleOf: 0 }).valid, true);

  assert.deepEqual(keywordsOf(validateJsonSchema('😀', { minLength: 2 })), ['minLength']);
  assert.deepEqual(keywordsOf(validateJsonSchema('abc', { maxLength: 2 })), ['maxLength']);
  assert.equal(validateJsonSchema('😀😀', { minLength: 2, maxLength: 2 }).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema('bbb', { pattern: '^a+$' })), ['pattern']);
  assert.equal(validateJsonSchema('anything', { pattern: '[' }).valid, true, 'invalid patterns are ignored');
});

test('built-in format validators accept valid values and reject malformed ones', () => {
  const cases = [
    ['email', 'a@b.co', 'not-an-email'],
    ['uri', 'https://example.com/x', 'not a uri'],
    ['uuid', '123e4567-e89b-12d3-a456-426614174000', '1234'],
    ['date', '2024-02-29', 'not-a-date'],
    ['date-time', '2024-02-29T12:30:00Z', '2024-02-29'],
    ['time', '12:30:00', '12:30'],
    ['ipv4', '192.168.0.1', '999.1.2.3'],
    ['ipv4', '0.0.0.0', '1.2.3'],
    ['hostname', 'api.example.com', '-bad.example'],
    ['json-pointer', '/a~1b/0', 'a/b'],
    ['json-pointer', '', 'not/a/pointer'],
    ['unknown-format', 'anything', null],
  ];
  for (const [format, good, bad] of cases) {
    assert.equal(validateJsonSchema(good, { format }).valid, true, format + ' should accept ' + good);
    if (bad !== null) {
      assert.deepEqual(keywordsOf(validateJsonSchema(bad, { format })), ['format'], format + ' should reject ' + bad);
    }
  }
});

test('array constraints cover length, uniqueness, prefixes, tuples and contains', () => {
  assert.deepEqual(keywordsOf(validateJsonSchema([], { minItems: 1 })), ['minItems']);
  assert.deepEqual(keywordsOf(validateJsonSchema([1, 2], { maxItems: 1 })), ['maxItems']);
  assert.equal(validateJsonSchema([{ a: 1 }, { a: 1 }], { uniqueItems: true }).valid, false);
  assert.equal(validateJsonSchema([{ a: 1 }, { a: 2 }], { uniqueItems: true }).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema([1, 1], { uniqueItems: true })), ['uniqueItems']);

  const prefix = { prefixItems: [{ type: 'string' }], items: { type: 'number' } };
  assert.equal(validateJsonSchema(['a', 1, 2], prefix).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema(['a', 'b'], prefix)), ['type']);
  assert.deepEqual(keywordsOf(validateJsonSchema([1, 2], prefix)), ['type']);
  assert.equal(validateJsonSchema([], prefix).valid, true);

  const tuple = { items: [{ type: 'string' }, { type: 'number' }], additionalItems: false };
  assert.equal(validateJsonSchema(['a', 1], tuple).valid, true);
  const extra = validateJsonSchema(['a', 1, true], tuple);
  assert.equal(extra.valid, false);
  assert.deepEqual(keywordsOf(extra), ['false']);
  assert.equal(extra.errors[0].path, '$[2]');
  const tupleSchema = { items: [{ type: 'string' }, { type: 'number' }], additionalItems: { type: 'string' } };
  assert.equal(validateJsonSchema(['a', 1, 'x'], tupleSchema).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema(['a', 1, 2], tupleSchema)), ['type']);

  const contains = { contains: { type: 'number' }, minContains: 2, maxContains: 2 };
  assert.equal(validateJsonSchema([1, 'a', 2], contains).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema([1, 'a'], contains)), ['contains']);
  assert.deepEqual(keywordsOf(validateJsonSchema([1, 2, 3], contains)), ['maxContains']);
  assert.deepEqual(keywordsOf(validateJsonSchema([], { contains: { type: 'number' } })), ['contains']);
});

test('object constraints cover property counts, names, patterns and dependencies', () => {
  assert.deepEqual(keywordsOf(validateJsonSchema({}, { minProperties: 1 })), ['minProperties']);
  assert.deepEqual(keywordsOf(validateJsonSchema({ a: 1, b: 2 }, { maxProperties: 1 })), ['maxProperties']);
  assert.equal(validateJsonSchema({ abc: 1 }, { propertyNames: { pattern: '^[a-z]+$' } }).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema({ Bad: 1 }, { propertyNames: { pattern: '^[a-z]+$' } })), [
    'propertyNames',
  ]);

  const patterns = {
    patternProperties: { '^x-': { type: 'number' } },
    additionalProperties: false,
  };
  assert.equal(validateJsonSchema({ 'x-a': 1 }, patterns).valid, true);
  const wrongType = validateJsonSchema({ 'x-a': 's' }, patterns);
  assert.deepEqual(keywordsOf(wrongType), ['type']);
  assert.equal(wrongType.errors[0].path, '$["x-a"]');
  const extra = validateJsonSchema({ other: 1 }, patterns);
  assert.deepEqual(keywordsOf(extra), ['additionalProperties']);
  assert.equal(extra.errors[0].path, '$.other');
  const typedExtra = validateJsonSchema({ other: 1 }, { additionalProperties: { type: 'string' } });
  assert.deepEqual(keywordsOf(typedExtra), ['type']);

  const depRequired = { dependentRequired: { a: ['b'] } };
  assert.deepEqual(keywordsOf(validateJsonSchema({ a: 1 }, depRequired)), ['dependentRequired']);
  assert.equal(validateJsonSchema({ a: 1, b: 2 }, depRequired).valid, true);
  const depSchemas = { dependentSchemas: { a: { required: ['c'] } } };
  assert.deepEqual(keywordsOf(validateJsonSchema({ a: 1 }, depSchemas)), ['required']);
  assert.equal(validateJsonSchema({ a: 1, c: 2 }, depSchemas).valid, true);
  assert.equal(validateJsonSchema({ b: 1 }, depSchemas).valid, true);
});

test('combinators and conditionals validate against the right subschemas', () => {
  assert.deepEqual(keywordsOf(validateJsonSchema(2, { allOf: [{ type: 'number' }, { minimum: 3 }] })), ['minimum']);
  assert.equal(validateJsonSchema(4, { allOf: [{ type: 'number' }, { minimum: 3 }] }).valid, true);
  const anyOf = { anyOf: [{ type: 'string' }, { type: 'number' }] };
  assert.equal(validateJsonSchema('a', anyOf).valid, true);
  assert.equal(validateJsonSchema(1, anyOf).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema(true, anyOf)), ['anyOf']);

  const oneOf = { oneOf: [{ type: 'number' }, { minimum: 0 }] };
  assert.equal(validateJsonSchema(-1, oneOf).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema(1, oneOf)), ['oneOf']);
  assert.deepEqual(keywordsOf(validateJsonSchema(true, { oneOf: [{ type: 'number' }, { type: 'string' }] })), [
    'oneOf',
  ]);
  assert.match(validateJsonSchema(1, oneOf).errors[0].message, /matched 2/);

  assert.deepEqual(keywordsOf(validateJsonSchema('x', { not: { type: 'string' } })), ['not']);
  assert.equal(validateJsonSchema(1, { not: { type: 'string' } }).valid, true);

  const conditional = {
    if: { properties: { kind: { const: 'a' } }, required: ['kind'] },
    then: { required: ['a'] },
    else: { required: ['b'] },
  };
  assert.deepEqual(keywordsOf(validateJsonSchema({ kind: 'a' }, conditional)), ['required']);
  assert.equal(validateJsonSchema({ kind: 'a', a: 1 }, conditional).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema({ kind: 'b' }, conditional)), ['required']);
  assert.equal(validateJsonSchema({ kind: 'b', b: 1 }, conditional).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema({}, conditional)), ['required']);
});

test('local refs, boolean schemas and schema inspection edge cases are handled', () => {
  assert.equal(validateJsonSchema({ any: 'thing' }, { $ref: '#' }).valid, true);
  assert.equal(validateJsonSchema({ a: 1 }, true).valid, true);
  assert.deepEqual(keywordsOf(validateJsonSchema({ a: 1 }, false)), ['false']);
  assert.deepEqual(keywordsOf(validateJsonSchema({ a: 1 }, { properties: { a: false } })), ['false']);

  const defs = { $defs: { 'a/b': { type: 'string' }, 'c~d': { type: 'number' } } };
  assert.deepEqual(keywordsOf(validateJsonSchema(1, { ...defs, $ref: '#/$defs/a~1b' })), ['type']);
  assert.deepEqual(keywordsOf(validateJsonSchema(1, { ...defs, $ref: '#/$defs/a%2Fb' })), ['type']);
  assert.deepEqual(keywordsOf(validateJsonSchema('x', { ...defs, $ref: '#/$defs/c~0d' })), ['type']);
  assert.deepEqual(keywordsOf(validateJsonSchema('x', { $ref: '#/$defs/missing' })), ['$ref']);
  assert.deepEqual(keywordsOf(validateJsonSchema('x', { $ref: 'https://example.com/schema' })), ['$ref']);
  assert.deepEqual(
    keywordsOf(validateJsonSchema('x', { $defs: { s: { type: 'string' } }, $ref: '#/$defs/s', minLength: 2 })),
    ['minLength'],
  );
  assert.deepEqual(resolveLocalRef({ a: { b: 1 } }, '#/a/b'), { found: true, schema: 1 });
  assert.deepEqual(resolveLocalRef({}, '#'), { found: true, schema: {} });
  assert.equal(resolveLocalRef({}, 3).found, false);
  assert.equal(resolveLocalRef({}, '#/missing').found, false);

  for (const [schema, hint] of [
    [{ type: 'nope' }, 'unknown type'],
    [{ type: [] }, 'must not be empty'],
    [{ required: [1] }, 'array of property names'],
    [{ properties: [] }, 'must be an object mapping'],
    [{ allOf: {} }, 'must be an array of schemas'],
    [{ items: 3 }, 'schema must be an object or boolean'],
    [{ not: 3 }, 'must be a schema object or boolean'],
    [{ dependencies: [] }, 'must be an object'],
    [{ dependencies: { a: [1] } }, 'must contain property names'],
    [{ prefixItems: {} }, 'must be an array of schemas'],
  ]) {
    const inspected = inspectJsonSchema(schema);
    assert.equal(inspected.valid, false, hint);
    assert.ok(
      inspected.errors.some((error) => error.message.includes(hint)),
      'expected hint: ' + hint,
    );
  }
});

test('validation respects a custom maxErrors cap', () => {
  const result = validateJsonSchema(
    { a: 1, b: 2, c: 3, d: 4 },
    {
      type: 'object',
      properties: {
        a: { type: 'string' },
        b: { type: 'string' },
        c: { type: 'string' },
        d: { type: 'string' },
      },
    },
    { maxErrors: 2 },
  );
  assert.equal(result.valid, false);
  assert.equal(result.errors.length, 2);
  assert.equal(result.errors[0].path, '$.a');
  assert.equal(result.errors[1].path, '$.b');
});
