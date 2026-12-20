import test from 'node:test';
import assert from 'node:assert/strict';
import { validateJsonSchema } from '../src/models/schema-model.js';

test('schema validates nested properties, required keys and error paths', () => {
  const schema = {
    type: 'object',
    required: ['id', 'items'],
    additionalProperties: false,
    properties: {
      id: { type: 'string', pattern: '^[a-z]+$' },
      items: {
        type: 'array',
        minItems: 1,
        items: {
          type: 'object',
          required: ['price'],
          properties: {
            price: { type: 'number', minimum: 0 },
            tag: { enum: ['a', 'b'] },
          },
        },
      },
    },
  };
  const ok = validateJsonSchema({ id: 'abc', items: [{ price: 1, tag: 'a' }] }, schema);
  assert.equal(ok.valid, true);
  assert.equal(ok.errors.length, 0);

  const bad = validateJsonSchema(
    {
      id: 'BAD',
      extra: true,
      items: [{ price: -1, tag: 'c' }],
    },
    schema,
  );
  assert.equal(bad.valid, false);
  const keywords = bad.errors.map((error) => error.keyword);
  assert.ok(keywords.includes('pattern'));
  assert.ok(keywords.includes('additionalProperties'));
  assert.ok(keywords.includes('minimum'));
  assert.ok(keywords.includes('enum'));
  assert.ok(bad.errors.some((error) => error.path.endsWith('.price')));
});

test('schema resolves local $ref and reports missing required properties', () => {
  const schema = {
    $defs: { name: { type: 'string', minLength: 2 } },
    type: 'object',
    properties: { name: { $ref: '#/$defs/name' } },
    required: ['name', 'email'],
  };
  const result = validateJsonSchema({ name: 'x' }, schema);
  assert.equal(result.valid, false);
  assert.deepEqual(result.errors.map((error) => error.keyword).sort(), ['minLength', 'required']);
  assert.ok(result.errors.every((error) => typeof error.path === 'string' && error.path.startsWith('$')));
});

test('invalid schema definitions are rejected instead of silently passing', () => {
  for (const schema of [[], 'string', 4, null, { type: 'strng' }, { properties: [] }]) {
    const result = validateJsonSchema({ a: 1 }, schema);
    assert.equal(result.valid, false);
    assert.equal(result.schemaValid, false);
    assert.ok(result.errors.length >= 1);
    assert.equal(result.errors[0].keyword, 'schema');
  }
});

test('schemas with no validation constraints or unsupported keywords surface warnings', () => {
  const empty = validateJsonSchema({ anything: true }, { title: 'Info', description: 'No rules' });
  assert.equal(empty.valid, true);
  assert.equal(empty.schemaValid, true);
  assert.ok(empty.warnings.some((warning) => warning.code === 'no-constraints'));

  const annotation = validateJsonSchema(1, { properties: { a: { description: 'still not constrained' } } });
  assert.ok(annotation.warnings.some((warning) => warning.code === 'no-constraints'));

  const unsupported = validateJsonSchema(
    { a: 1 },
    {
      type: 'object',
      unevaluatedProperties: false,
      $dynamicRef: '#meta',
    },
  );
  assert.equal(unsupported.valid, true);
  const keywords = unsupported.warnings
    .filter((warning) => warning.code === 'unsupported')
    .map((warning) => warning.keyword);
  assert.ok(keywords.includes('unevaluatedProperties'));
  assert.ok(keywords.includes('$dynamicRef'));

  // Supported constraints keep the schema warning-free.
  const clean = validateJsonSchema(
    { a: 'x' },
    { type: 'object', required: ['a'], properties: { a: { type: 'string' } } },
  );
  assert.deepEqual(clean.warnings, []);
});

test('dependencies and dependentSchemas constraints are enforced', () => {
  const draft7 = {
    type: 'object',
    dependencies: {
      creditCard: ['billingAddress'],
      coupon: { properties: { discount: { type: 'number' } }, required: ['discount'] },
    },
  };
  const missing = validateJsonSchema({ creditCard: 1 }, draft7);
  assert.equal(missing.valid, false);
  assert.equal(missing.errors[0].keyword, 'dependencies');
  const badCoupon = validateJsonSchema({ coupon: true, discount: 'x' }, draft7);
  assert.equal(badCoupon.valid, false);
  assert.equal(badCoupon.errors[0].keyword, 'type');
  assert.equal(validateJsonSchema({ creditCard: 1, billingAddress: 'addr' }, draft7).valid, true);

  const modern = {
    type: 'object',
    dependentSchemas: { a: { required: ['b'] } },
  };
  assert.equal(validateJsonSchema({ a: 1 }, modern).valid, false);
  assert.equal(validateJsonSchema({ a: 1, b: 2 }, modern).valid, true);
});
