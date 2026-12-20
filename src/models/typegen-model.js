/* Pure type inference and TypeScript / JSON Schema generation for JSON values. */

const SCHEMA_DIALECT = 'https://json-schema.org/draft/2020-12/schema';
const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const ORDER = { string: 0, number: 1, boolean: 2, array: 3, object: 4, null: 5 };

/** Infer a structural type from one JSON-compatible value. */
export function inferType(value) {
  if (value === null) return { kind: 'null' };
  if (Array.isArray(value)) {
    const element = value.reduce((acc, item) => mergeTypes(acc, inferType(item)), null);
    return { kind: 'array', element: element || { kind: 'unknown' } };
  }
  const kind = typeof value;
  if (kind === 'string' || kind === 'number' || kind === 'boolean') return { kind };
  if (kind !== 'object') return { kind: 'unknown' };
  return {
    kind: 'object',
    fields: Object.keys(value).map((key) => ({ key, optional: false, type: inferType(value[key]) })),
  };
}

function mergeObjects(left, right) {
  const remaining = new Map(right.fields.map((field) => [field.key, field]));
  const fields = left.fields.map((field) => {
    const other = remaining.get(field.key);
    remaining.delete(field.key);
    if (!other) return { ...field, optional: true };
    return {
      key: field.key,
      optional: field.optional || other.optional,
      type: mergeTypes(field.type, other.type),
    };
  });
  for (const field of right.fields) {
    if (remaining.has(field.key)) fields.push({ ...field, optional: true });
  }
  return { kind: 'object', fields };
}

/**
 * Merge two inferred types. Object shapes are unioned field by field; a field is
 * required only when it was required in every merged object. Arrays merge their
 * element types. Unknown only stands for an absent sample, never for null.
 */
export function mergeTypes(left, right) {
  if (left == null) return right || { kind: 'unknown' };
  if (right == null) return left;
  const variants = [];
  const collect = (type) => {
    if (type.kind === 'union') variants.push(...type.variants);
    else variants.push(type);
  };
  collect(left);
  collect(right);

  const scalars = new Map();
  let array = null;
  let object = null;
  for (const variant of variants) {
    if (variant.kind === 'unknown') continue;
    if (variant.kind === 'array') {
      array = array ? { kind: 'array', element: mergeTypes(array.element, variant.element) } : variant;
    } else if (variant.kind === 'object') {
      object = object ? mergeObjects(object, variant) : variant;
    } else {
      scalars.set(variant.kind, variant);
    }
  }

  const merged = [...scalars.values()];
  if (array) merged.push(array);
  if (object) merged.push(object);
  if (merged.length === 0) return { kind: 'unknown' };
  merged.sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
  return merged.length === 1 ? merged[0] : { kind: 'union', variants: merged };
}

function words(raw) {
  return String(raw)
    .replace(/[^A-Za-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/** Convert arbitrary text into a safe PascalCase TypeScript identifier stem. */
export function toTypeName(raw, fallback = 'Root') {
  let name = words(raw)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join('');
  if (!name) name = fallback;
  if (/^[0-9]/.test(name)) name = 'T' + name;
  return name;
}

function planTypes(rootType, rawName) {
  const rootName = toTypeName(rawName == null ? 'Root' : rawName);
  const used = new Set([rootName]);
  const names = new WeakMap();
  const definitions = [];

  function unique(suggested) {
    const base = toTypeName(suggested, 'Item');
    let name = base;
    for (let n = 2; used.has(name); n += 1) name = base + n;
    used.add(name);
    return name;
  }

  function visit(type, suggested) {
    if (type.kind === 'object') {
      const name = unique(suggested);
      names.set(type, name);
      definitions.push({ name, node: type });
      for (const field of type.fields) {
        const part =
          words(field.key)
            .map((word) => word[0].toUpperCase() + word.slice(1))
            .join('') || 'Field';
        visit(field.type, name + part);
      }
    } else if (type.kind === 'array') {
      visit(type.element, suggested + 'Item');
    } else if (type.kind === 'union') {
      for (const variant of type.variants) visit(variant, suggested);
    }
  }

  const rootIsObject = rootType.kind === 'object';
  if (rootIsObject) {
    names.set(rootType, rootName);
    definitions.push({ name: rootName, node: rootType });
    for (const field of rootType.fields) {
      const part =
        words(field.key)
          .map((word) => word[0].toUpperCase() + word.slice(1))
          .join('') || 'Field';
      visit(field.type, rootName + part);
    }
  } else {
    visit(rootType, rootName);
  }
  return { rootName, rootIsObject, names, definitions };
}

function propertyKey(key) {
  return IDENTIFIER.test(key) ? key : JSON.stringify(key);
}

function tsType(type, plan) {
  switch (type.kind) {
    case 'array':
      return 'Array<' + tsType(type.element, plan) + '>';
    case 'object':
      return plan.names.get(type);
    case 'union':
      return type.variants.map((variant) => tsType(variant, plan)).join(' | ');
    default:
      return type.kind;
  }
}

/** Generate exported TypeScript interfaces plus a root alias for non-objects. */
export function generateTypeScript(value, options = {}) {
  const rootType = inferType(value);
  const plan = planTypes(rootType, options && options.name);
  const parts = [];

  for (const { name, node } of plan.definitions) {
    const lines = [];
    for (const field of node.fields) {
      lines.push('  ' + propertyKey(field.key) + (field.optional ? '?' : '') + ': ' + tsType(field.type, plan) + ';');
    }
    if (lines.length === 0) lines.push('  [key: string]: unknown;');
    parts.push('export interface ' + name + ' {\n' + lines.join('\n') + '\n}');
  }
  if (!plan.rootIsObject) {
    parts.unshift('export type ' + plan.rootName + ' = ' + tsType(rootType, plan) + ';');
  }
  return parts.join('\n\n') + '\n';
}

function schemaType(type, plan, inline) {
  switch (type.kind) {
    case 'object': {
      if (!inline) return { $ref: '#/$defs/' + plan.names.get(type) };
      const properties = Object.create(null);
      const required = [];
      for (const field of type.fields) {
        properties[field.key] = schemaType(field.type, plan, false);
        if (!field.optional) required.push(field.key);
      }
      const schema = { type: 'object' };
      if (type.fields.length > 0) {
        schema.properties = properties;
        if (required.length > 0) schema.required = required;
      }
      return schema;
    }
    case 'array':
      return { type: 'array', items: schemaType(type.element, plan, false) };
    case 'union': {
      const primitive = type.variants.every((variant) =>
        ['string', 'number', 'boolean', 'null'].includes(variant.kind),
      );
      if (primitive) return { type: type.variants.map((variant) => variant.kind) };
      return { anyOf: type.variants.map((variant) => schemaType(variant, plan, false)) };
    }
    case 'unknown':
      return {};
    default:
      return { type: type.kind };
  }
}

/** Generate a JSON Schema 2020-12 document with named $defs for nested objects. */
export function generateJsonSchema(value, options = {}) {
  const rootType = inferType(value);
  const plan = planTypes(rootType, options && options.name);
  const body = schemaType(rootType, plan, plan.rootIsObject);
  const schema = { $schema: SCHEMA_DIALECT, title: plan.rootName, ...body };
  const defs = Object.create(null);
  for (const { name, node } of plan.definitions) {
    if (node === rootType && plan.rootIsObject) continue;
    defs[name] = schemaType(node, plan, true);
  }
  if (Object.keys(defs).length > 0) schema.$defs = defs;
  return JSON.stringify(schema, null, 2) + '\n';
}
