/* Pure JSON Schema validator (pragmatic subset of draft-07 / 2020-12).
   No dependencies; used by the bundled schema-validation plugin and tests.
   Returns errors with viewer-style paths (e.g. `$.users[0].name`) so the UI
   can jump straight to the offending node. */

function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return false;
  if (typeof a !== 'object') return Number.isNaN(a) && Number.isNaN(b);
  const aArray = Array.isArray(a);
  const bArray = Array.isArray(b);
  if (aArray !== bArray) return false;
  if (aArray) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i])) return false;
    return true;
  }
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  for (let i = 0; i < aKeys.length; i++) {
    const key = aKeys[i];
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!deepEqual(a[key], b[key])) return false;
  }
  return true;
}

function matchesType(value, type) {
  const types = Array.isArray(type) ? type : [type];
  for (let i = 0; i < types.length; i++) {
    switch (types[i]) {
      case 'null':
        if (value === null) return true;
        break;
      case 'boolean':
        if (typeof value === 'boolean') return true;
        break;
      case 'string':
        if (typeof value === 'string') return true;
        break;
      case 'number':
        if (typeof value === 'number' && Number.isFinite(value)) return true;
        break;
      case 'integer':
        if (typeof value === 'number' && Number.isInteger(value)) return true;
        break;
      case 'array':
        if (Array.isArray(value)) return true;
        break;
      case 'object':
        if (value !== null && typeof value === 'object' && !Array.isArray(value)) return true;
        break;
      default:
        return true;
    }
  }
  return false;
}

function formatChildPath(base, key, inArray) {
  if (inArray) return base + '[' + key + ']';
  const text = String(key);
  if (/^[A-Za-z_$][\w$]*$/.test(text)) return base + '.' + text;
  return base + '[' + JSON.stringify(text) + ']';
}

function describeValue(value) {
  let text;
  try {
    text = JSON.stringify(value);
  } catch (error) {
    text = String(value);
  }
  if (text === undefined) text = String(value);
  return text.length > 60 ? text.slice(0, 57) + '…' : text;
}

function validFormat(value, format) {
  switch (format) {
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    case 'uri':
      return /^[A-Za-z][A-Za-z0-9+.-]*:/.test(value);
    case 'uuid':
      return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(value);
    case 'date':
      return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
    case 'date-time':
      return /^\d{4}-\d{2}-\d{2}[Tt ]\d{2}:\d{2}:\d{2}/.test(value) && !Number.isNaN(Date.parse(value));
    case 'time':
      return /^\d{2}:\d{2}:\d{2}/.test(value);
    case 'ipv4':
      return (
        /^(?:\d{1,3}\.){3}\d{1,3}$/.test(value) &&
        value.split('.').every((part) => Number(part) >= 0 && Number(part) <= 255)
      );
    case 'hostname':
      return /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$/.test(
        value,
      );
    case 'json-pointer':
      return value === '' || /^(?:\/(?:[^~/]|~[01])*)+$/.test(value);
    default:
      return true;
  }
}

const ALLOWED_TYPES = new Set(['null', 'boolean', 'string', 'number', 'integer', 'array', 'object']);
const KNOWN_KEYWORDS = new Set([
  '$ref',
  '$schema',
  '$id',
  '$comment',
  '$defs',
  'definitions',
  '$anchor',
  '$vocabulary',
  'title',
  'description',
  'default',
  'examples',
  'readOnly',
  'writeOnly',
  'deprecated',
  'type',
  'const',
  'enum',
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
  'minLength',
  'maxLength',
  'pattern',
  'format',
  'minItems',
  'maxItems',
  'uniqueItems',
  'prefixItems',
  'items',
  'additionalItems',
  'contains',
  'minContains',
  'maxContains',
  'minProperties',
  'maxProperties',
  'required',
  'propertyNames',
  'properties',
  'patternProperties',
  'additionalProperties',
  'dependentRequired',
  'dependencies',
  'dependentSchemas',
  'allOf',
  'anyOf',
  'oneOf',
  'not',
  'if',
  'then',
  'else',
]);
const CONSTRAINT_KEYWORDS = new Set([
  'type',
  'const',
  'enum',
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
  'minLength',
  'maxLength',
  'pattern',
  'format',
  'minItems',
  'maxItems',
  'uniqueItems',
  'prefixItems',
  'items',
  'additionalItems',
  'contains',
  'minContains',
  'maxContains',
  'minProperties',
  'maxProperties',
  'required',
  'propertyNames',
  'dependencies',
  'dependentRequired',
  'dependentSchemas',
]);
const SINGLE_SCHEMA_KEYWORDS = [
  'additionalProperties',
  'additionalItems',
  'contains',
  'propertyNames',
  'not',
  'if',
  'then',
  'else',
];
const ARRAY_SCHEMA_KEYWORDS = ['allOf', 'anyOf', 'oneOf', 'prefixItems'];
const MAP_SCHEMA_KEYWORDS = ['properties', 'patternProperties', '$defs', 'definitions', 'dependentSchemas'];

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function inspectJsonSchema(rootSchema) {
  const errors = [];
  const warnings = [];
  const unsupported = [];
  const seen = new WeakSet();
  const seenWarnings = new Set();
  let constrained = false;

  const addError = (path, message) => {
    if (errors.length < 100) errors.push({ path, keyword: 'schema', message });
  };
  const addUnsupported = (keyword, path) => {
    const key = keyword + '@' + path;
    if (seenWarnings.has(key)) return;
    seenWarnings.add(key);
    if (unsupported.length < 50) unsupported.push({ keyword, path });
  };

  function walk(rawSchema, schemaPath) {
    if (rawSchema === true) return;
    if (rawSchema === false) {
      constrained = true;
      return;
    }
    if (!isPlainObject(rawSchema)) {
      addError(schemaPath, 'schema must be an object or boolean');
      return;
    }
    if (seen.has(rawSchema)) return;
    seen.add(rawSchema);
    const schema = rawSchema;
    for (const key of Object.keys(schema)) {
      if (!KNOWN_KEYWORDS.has(key)) addUnsupported(key, schemaPath);
    }
    if (typeof schema.$ref === 'string') constrained = true;
    for (const keyword of CONSTRAINT_KEYWORDS) {
      if (!Object.prototype.hasOwnProperty.call(schema, keyword)) continue;
      if (keyword === 'required' && Array.isArray(schema.required) && schema.required.length === 0) continue;
      if (keyword === 'dependencies' && isPlainObject(schema.dependencies)) continue;
      if (keyword === 'dependentSchemas' && isPlainObject(schema.dependentSchemas)) continue;
      constrained = true;
    }
    if (schema.additionalProperties === false) constrained = true;

    if (schema.type !== undefined) {
      const types = Array.isArray(schema.type) ? schema.type : [schema.type];
      if (!types.length) addError(schemaPath, '"type" must not be empty');
      for (const type of types) {
        if (typeof type !== 'string' || !ALLOWED_TYPES.has(type)) {
          addError(schemaPath, 'unknown type ' + JSON.stringify(type));
        }
      }
    }
    if (Object.prototype.hasOwnProperty.call(schema, 'required')) {
      const required = schema.required;
      if (!Array.isArray(required) || required.some((key) => typeof key !== 'string')) {
        addError(schemaPath, '"required" must be an array of property names');
      }
    }

    for (const keyword of SINGLE_SCHEMA_KEYWORDS) {
      if (Object.prototype.hasOwnProperty.call(schema, keyword)) {
        const child = schema[keyword];
        const childPath = formatChildPath(schemaPath, keyword, false);
        if (typeof child === 'boolean') {
          if (child === false) constrained = true;
        } else if (!isPlainObject(child)) {
          addError(childPath, '"' + keyword + '" must be a schema object or boolean');
        } else {
          walk(child, childPath);
        }
      }
    }
    if (Object.prototype.hasOwnProperty.call(schema, 'items')) {
      const items = schema.items;
      const itemsPath = formatChildPath(schemaPath, 'items', false);
      if (Array.isArray(items)) {
        items.forEach((child, index) => walk(child, formatChildPath(itemsPath, index, true)));
      } else {
        walk(items, itemsPath);
      }
    }
    for (const keyword of ARRAY_SCHEMA_KEYWORDS) {
      if (!Object.prototype.hasOwnProperty.call(schema, keyword)) continue;
      const list = schema[keyword];
      const listPath = formatChildPath(schemaPath, keyword, false);
      if (!Array.isArray(list)) {
        addError(listPath, '"' + keyword + '" must be an array of schemas');
        continue;
      }
      list.forEach((child, index) => walk(child, formatChildPath(listPath, index, true)));
    }
    for (const keyword of MAP_SCHEMA_KEYWORDS) {
      if (!Object.prototype.hasOwnProperty.call(schema, keyword)) continue;
      const map = schema[keyword];
      const mapPath = formatChildPath(schemaPath, keyword, false);
      if (!isPlainObject(map)) {
        addError(mapPath, '"' + keyword + '" must be an object mapping names to schemas');
        continue;
      }
      for (const name of Object.keys(map)) {
        walk(map[name], formatChildPath(formatChildPath(mapPath, name, false), 'schema', false));
      }
    }
    if (Object.prototype.hasOwnProperty.call(schema, 'dependencies')) {
      const deps = schema.dependencies;
      const depsPath = formatChildPath(schemaPath, 'dependencies', false);
      if (!isPlainObject(deps)) {
        addError(depsPath, '"dependencies" must be an object');
      } else {
        for (const name of Object.keys(deps)) {
          const value = deps[name];
          if (Array.isArray(value)) {
            constrained = true;
            if (value.some((item) => typeof item !== 'string')) {
              addError(formatChildPath(depsPath, name, false), '"dependencies" array must contain property names');
            }
          } else {
            walk(value, formatChildPath(depsPath, name, false));
          }
        }
      }
    }
  }

  if (rootSchema !== true && rootSchema !== false && !isPlainObject(rootSchema)) {
    addError('$', 'a JSON Schema must be an object or boolean');
  } else {
    walk(rootSchema, '$');
  }
  if (errors.length === 0 && !constrained) {
    warnings.push({
      code: 'no-constraints',
      keyword: '',
      path: '$',
      message: 'schema declares no validation constraints; every JSON document will pass',
    });
  }
  for (const item of unsupported) {
    warnings.push({
      code: 'unsupported',
      keyword: item.keyword,
      path: item.path,
      message:
        'unsupported keyword "' + item.keyword + '" at ' + item.path + ' is ignored; validation may be incomplete',
    });
  }
  return {
    valid: errors.length === 0,
    errors,
    warnings,
    unsupported,
    constrained,
  };
}

export { inspectJsonSchema };

export function resolveLocalRef(rootSchema, ref) {
  if (typeof ref !== 'string') return { found: false };
  if (ref === '#') return { found: true, schema: rootSchema };
  if (!ref.startsWith('#/')) return { found: false };
  let current = rootSchema;
  const parts = ref.slice(2).split('/');
  for (let i = 0; i < parts.length; i++) {
    let key = parts[i];
    try {
      key = decodeURIComponent(key);
    } catch (error) {
      /* keep raw token */
    }
    key = key.replace(/~1/g, '/').replace(/~0/g, '~');
    if (current == null || typeof current !== 'object' || !Object.prototype.hasOwnProperty.call(current, key)) {
      return { found: false };
    }
    current = current[key];
  }
  return { found: true, schema: current };
}

export function validateJsonSchema(value, schema, options) {
  const inspection = inspectJsonSchema(schema);
  if (!inspection.valid) {
    return {
      valid: false,
      schemaValid: false,
      errors: inspection.errors,
      warnings: inspection.warnings,
    };
  }
  const errors = [];
  const maxErrors = options && Number.isInteger(options.maxErrors) && options.maxErrors > 0 ? options.maxErrors : 200;
  const rootSchema = schema;
  let sink = errors;

  const add = (path, keyword, message) => {
    if (sink.length >= maxErrors) return;
    sink.push({ path, keyword, message });
  };
  const stopped = () => errors.length >= maxErrors;

  function check(value, rawSchema, path, depth, refChain) {
    if (stopped()) return;
    if (rawSchema === true || rawSchema === undefined || rawSchema === null) return;
    if (rawSchema === false) {
      add(path, 'false', 'no value is allowed here');
      return;
    }
    if (typeof rawSchema !== 'object' || Array.isArray(rawSchema)) return;
    if (depth > 80) {
      add(path, '$ref', 'schema nesting is too deep');
      return;
    }
    const schema = rawSchema;
    if (typeof schema.$ref === 'string') {
      const resolved = resolveLocalRef(rootSchema, schema.$ref);
      if (!resolved.found) {
        add(path, '$ref', 'cannot resolve reference ' + schema.$ref);
        return;
      }
      const chain = new Set(refChain || []);
      if (!chain.has(schema.$ref)) {
        chain.add(schema.$ref);
        check(value, resolved.schema, path, depth + 1, chain);
        if (stopped()) return;
      }
      const hasSiblings = Object.keys(schema).some(
        (key) =>
          key !== '$ref' &&
          key !== '$schema' &&
          key !== '$id' &&
          key !== '$defs' &&
          key !== 'definitions' &&
          key !== 'title' &&
          key !== 'description' &&
          key !== 'default' &&
          key !== 'examples' &&
          key !== 'readOnly' &&
          key !== 'writeOnly' &&
          key !== '$comment',
      );
      if (!hasSiblings) return;
    }

    if (schema.type !== undefined && !matchesType(value, schema.type)) {
      const expected = Array.isArray(schema.type) ? schema.type.join(' | ') : String(schema.type);
      add(path, 'type', 'must be of type ' + expected);
      return;
    }
    if (Object.prototype.hasOwnProperty.call(schema, 'const') && !deepEqual(value, schema.const)) {
      add(path, 'const', 'must equal ' + describeValue(schema.const));
    }
    if (Array.isArray(schema.enum) && !schema.enum.some((item) => deepEqual(value, item))) {
      add(path, 'enum', 'must be one of ' + schema.enum.map(describeValue).join(', '));
    }

    if (typeof value === 'number') {
      if (typeof schema.minimum === 'number') {
        if (schema.exclusiveMinimum === true) {
          if (!(value > schema.minimum)) add(path, 'exclusiveMinimum', 'must be > ' + schema.minimum);
        } else if (value < schema.minimum) {
          add(path, 'minimum', 'must be >= ' + schema.minimum);
        }
      }
      if (typeof schema.exclusiveMinimum === 'number' && !(value > schema.exclusiveMinimum)) {
        add(path, 'exclusiveMinimum', 'must be > ' + schema.exclusiveMinimum);
      }
      if (typeof schema.maximum === 'number') {
        if (schema.exclusiveMaximum === true) {
          if (!(value < schema.maximum)) add(path, 'exclusiveMaximum', 'must be < ' + schema.maximum);
        } else if (value > schema.maximum) {
          add(path, 'maximum', 'must be <= ' + schema.maximum);
        }
      }
      if (typeof schema.exclusiveMaximum === 'number' && !(value < schema.exclusiveMaximum)) {
        add(path, 'exclusiveMaximum', 'must be < ' + schema.exclusiveMaximum);
      }
      if (typeof schema.multipleOf === 'number' && schema.multipleOf > 0) {
        const quotient = value / schema.multipleOf;
        if (Math.abs(quotient - Math.round(quotient)) > 1e-9) {
          add(path, 'multipleOf', 'must be a multiple of ' + schema.multipleOf);
        }
      }
    }

    if (typeof value === 'string') {
      const length = Array.from(value).length;
      if (Number.isInteger(schema.minLength) && length < schema.minLength) {
        add(path, 'minLength', 'must be at least ' + schema.minLength + ' characters');
      }
      if (Number.isInteger(schema.maxLength) && length > schema.maxLength) {
        add(path, 'maxLength', 'must be at most ' + schema.maxLength + ' characters');
      }
      if (typeof schema.pattern === 'string') {
        try {
          if (!new RegExp(schema.pattern, 'u').test(value)) {
            add(path, 'pattern', 'must match pattern ' + schema.pattern);
          }
        } catch (error) {
          /* invalid schema pattern is ignored */
        }
      }
      if (typeof schema.format === 'string' && !validFormat(value, schema.format)) {
        add(path, 'format', 'must match format ' + schema.format);
      }
    }

    if (Array.isArray(value)) {
      if (Number.isInteger(schema.minItems) && value.length < schema.minItems) {
        add(path, 'minItems', 'must contain at least ' + schema.minItems + ' items');
      }
      if (Number.isInteger(schema.maxItems) && value.length > schema.maxItems) {
        add(path, 'maxItems', 'must contain at most ' + schema.maxItems + ' items');
      }
      if (schema.uniqueItems === true) {
        let duplicate = false;
        for (let i = 0; i < value.length && !duplicate; i++) {
          for (let j = i + 1; j < value.length; j++) {
            if (deepEqual(value[i], value[j])) {
              add(path, 'uniqueItems', 'items must be unique (indices ' + i + ' and ' + j + ' are equal)');
              duplicate = true;
              break;
            }
          }
        }
      }
      const prefix = Array.isArray(schema.prefixItems) ? schema.prefixItems : null;
      const tuple = Array.isArray(schema.items) ? schema.items : null;
      if (prefix) {
        for (let i = 0; i < Math.min(value.length, prefix.length); i++) {
          check(value[i], prefix[i], formatChildPath(path, i, true), depth + 1, new Set());
        }
      }
      if (tuple) {
        for (let i = 0; i < Math.min(value.length, tuple.length); i++) {
          check(value[i], tuple[i], formatChildPath(path, i, true), depth + 1, new Set());
        }
        if (schema.additionalItems !== undefined) {
          for (let i = tuple.length; i < value.length; i++) {
            check(value[i], schema.additionalItems, formatChildPath(path, i, true), depth + 1, new Set());
          }
        }
      } else if (schema.items !== undefined) {
        const start = prefix ? prefix.length : 0;
        for (let i = start; i < value.length; i++) {
          check(value[i], schema.items, formatChildPath(path, i, true), depth + 1, new Set());
        }
      }
      if (schema.contains !== undefined) {
        let matched = 0;
        for (let i = 0; i < value.length; i++) {
          if (probe(value[i], schema.contains, formatChildPath(path, i, true), depth + 1)) matched++;
        }
        const minContains = Number.isInteger(schema.minContains) ? schema.minContains : 1;
        if (matched < minContains) {
          add(path, 'contains', 'must contain at least ' + minContains + ' matching item(s)');
        }
        if (Number.isInteger(schema.maxContains) && matched > schema.maxContains) {
          add(path, 'maxContains', 'must contain at most ' + schema.maxContains + ' matching item(s)');
        }
      }
    }

    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const keys = Object.keys(value);
      if (Number.isInteger(schema.minProperties) && keys.length < schema.minProperties) {
        add(path, 'minProperties', 'must have at least ' + schema.minProperties + ' properties');
      }
      if (Number.isInteger(schema.maxProperties) && keys.length > schema.maxProperties) {
        add(path, 'maxProperties', 'must have at most ' + schema.maxProperties + ' properties');
      }
      if (Array.isArray(schema.required)) {
        for (let i = 0; i < schema.required.length; i++) {
          const key = schema.required[i];
          if (!Object.prototype.hasOwnProperty.call(value, key)) {
            add(path, 'required', 'missing required property "' + key + '"');
          }
        }
      }
      if (schema.propertyNames !== undefined) {
        for (let i = 0; i < keys.length; i++) {
          if (!probe(keys[i], schema.propertyNames, path, depth + 1)) {
            add(path, 'propertyNames', 'property name "' + keys[i] + '" is not allowed');
          }
        }
      }
      const properties = schema.properties && typeof schema.properties === 'object' ? schema.properties : null;
      const patternProperties =
        schema.patternProperties && typeof schema.patternProperties === 'object' ? schema.patternProperties : null;
      const additional = schema.additionalProperties;
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const childPath = formatChildPath(path, key, false);
        let matched = false;
        if (properties && Object.prototype.hasOwnProperty.call(properties, key)) {
          matched = true;
          check(value[key], properties[key], childPath, depth + 1, new Set());
        }
        if (patternProperties) {
          const patterns = Object.keys(patternProperties);
          for (let p = 0; p < patterns.length; p++) {
            try {
              if (new RegExp(patterns[p], 'u').test(key)) {
                matched = true;
                check(value[key], patternProperties[patterns[p]], childPath, depth + 1, new Set());
              }
            } catch (error) {
              /* invalid schema pattern is ignored */
            }
          }
        }
        if (!matched && additional !== undefined) {
          if (additional === false) {
            add(childPath, 'additionalProperties', 'additional property "' + key + '" is not allowed');
          } else {
            check(value[key], additional, childPath, depth + 1, new Set());
          }
        }
      }
      if (schema.dependentRequired && typeof schema.dependentRequired === 'object') {
        const triggers = Object.keys(schema.dependentRequired);
        for (let i = 0; i < triggers.length; i++) {
          const key = triggers[i];
          if (!Object.prototype.hasOwnProperty.call(value, key)) continue;
          const deps = schema.dependentRequired[key];
          if (!Array.isArray(deps)) continue;
          for (let d = 0; d < deps.length; d++) {
            if (!Object.prototype.hasOwnProperty.call(value, deps[d])) {
              add(path, 'dependentRequired', 'property "' + deps[d] + '" is required when "' + key + '" is present');
            }
          }
        }
      }
      if (schema.dependentSchemas && typeof schema.dependentSchemas === 'object') {
        const triggers = Object.keys(schema.dependentSchemas);
        for (let i = 0; i < triggers.length; i++) {
          const key = triggers[i];
          if (!Object.prototype.hasOwnProperty.call(value, key)) continue;
          check(value, schema.dependentSchemas[key], path, depth + 1, new Set());
        }
      }
      if (schema.dependencies && typeof schema.dependencies === 'object') {
        const triggers = Object.keys(schema.dependencies);
        for (let i = 0; i < triggers.length; i++) {
          const key = triggers[i];
          if (!Object.prototype.hasOwnProperty.call(value, key)) continue;
          const dep = schema.dependencies[key];
          if (Array.isArray(dep)) {
            for (let d = 0; d < dep.length; d++) {
              if (!Object.prototype.hasOwnProperty.call(value, dep[d])) {
                add(path, 'dependencies', 'property "' + dep[d] + '" is required when "' + key + '" is present');
              }
            }
          } else if (dep && typeof dep === 'object') {
            check(value, dep, path, depth + 1, new Set());
          }
        }
      }
    }

    if (Array.isArray(schema.allOf)) {
      const chain = new Set(refChain || []);
      for (let i = 0; i < schema.allOf.length; i++) check(value, schema.allOf[i], path, depth + 1, new Set(chain));
    }
    if (Array.isArray(schema.anyOf)) {
      let any = false;
      for (let i = 0; i < schema.anyOf.length; i++) {
        if (probe(value, schema.anyOf[i], path, depth + 1)) {
          any = true;
          break;
        }
      }
      if (!any) add(path, 'anyOf', 'must match at least one schema in anyOf');
    }
    if (Array.isArray(schema.oneOf)) {
      let count = 0;
      for (let i = 0; i < schema.oneOf.length; i++) {
        if (probe(value, schema.oneOf[i], path, depth + 1)) count++;
      }
      if (count !== 1) add(path, 'oneOf', 'must match exactly one schema in oneOf (matched ' + count + ')');
    }
    if (schema.not !== undefined && probe(value, schema.not, path, depth + 1)) {
      add(path, 'not', 'must not match the schema in not');
    }
    if (schema.if !== undefined) {
      if (probe(value, schema.if, path, depth + 1)) {
        if (schema.then !== undefined) check(value, schema.then, path, depth + 1, new Set());
      } else if (schema.else !== undefined) {
        check(value, schema.else, path, depth + 1, new Set());
      }
    }
  }

  function probe(value, schema, path, depth) {
    const saved = sink;
    const temp = [];
    sink = temp;
    try {
      check(value, schema, path, depth, new Set());
    } finally {
      sink = saved;
    }
    return temp.length === 0;
  }

  check(value, schema, '$', 0, new Set());
  return { valid: errors.length === 0, schemaValid: true, errors, warnings: inspection.warnings };
}
