import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDocument, parseJsonl, buildTree, findNodeByPath, nodePath } from '../src/models/tree-model.js';
import {
  absoluteQueryPath,
  createJsonPathFunctionRegistry,
  evaluateJsonPath,
  parseQueryAst,
  parseLooseDocument,
  rebaseQueryPath,
} from '../src/client/query-model.js';
import { toCsv, toTsv, toJsonl, toYaml, serializeForExport } from '../src/client/export-model.js';
import {
  analyzeLiteral,
  decodeBase64,
  decodeEscaped,
  decodeHex,
  decodeHtmlEntities,
  decodeUrl,
  parseDataUri,
  parseIsoDate,
  parseJwt,
  parseQuery,
  parseTimestamp,
} from '../src/client/strings-model.js';
import { diffJson, formatJsonLines, sortJsonKeys } from '../src/client/diff-model.js';

test('parseJsonl parses one value per non-empty line and reports real line numbers', () => {
  const result = parseJsonl('{"a":1}\r\n\r\n[1,2]\n"x"\n', false);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, [{ a: 1 }, [1, 2], 'x']);
  assert.equal(parseJsonl('', false).value.length, 0);
  const bad = parseJsonl('{"a":1}\n\n{bad}\n', false);
  assert.equal(bad.ok, false);
  assert.equal(bad.at.line, 3);
  assert.match(bad.message, /^Line 3: /);
  assert.ok(bad.position > 0);
  assert.equal(parseDocument('{bad}', false).ok, false);
  assert.ok(parseDocument('{bad}', false).message.length > 0);
});

test('parseDocument keeps JSON5 tolerant parsing separate from JSONL', () => {
  const json5 = parseDocument("{ a: 1, b: 'x', /* c */ }", true);
  assert.equal(json5.ok, true);
  assert.deepEqual(json5.value, { a: 1, b: 'x' });
  const lines = parseDocument('{"a":1}\n{"a":2}', false);
  assert.equal(lines.ok, false);
});

test('JSONPath evaluates properties, indexes, slices, unions and recursive descent', () => {
  const doc = {
    user: { name: 'Ada', tags: ['a', 'b', 'c', 'd'] },
    items: [
      { name: 'x', price: 5 },
      { name: 'y', price: 12 },
      { name: 'z', price: 12 },
    ],
    meta: { status: 'ok' },
  };
  const paths = (expr) => evaluateJsonPath(doc, expr).matches.map((m) => m.path);
  assert.deepEqual(paths('$.user.name'), ['$.user.name']);
  assert.deepEqual(paths('$.user.tags[1]'), ['$.user.tags[1]']);
  assert.deepEqual(paths('$.user.tags[-1]'), ['$.user.tags[3]']);
  assert.deepEqual(paths('$.user.tags[0:2]'), ['$.user.tags[0]', '$.user.tags[1]']);
  assert.deepEqual(paths('$.items[*].price'), ['$.items[0].price', '$.items[1].price', '$.items[2].price']);
  assert.deepEqual(paths("$.meta['status']"), ['$.meta.status']);
  assert.deepEqual(paths('$..name'), ['$.user.name', '$.items[0].name', '$.items[1].name', '$.items[2].name']);
  const values = evaluateJsonPath(doc, '$.items[?(@.price > 10)].name').matches.map((m) => m.value);
  assert.deepEqual(values, ['y', 'z']);
  assert.deepEqual(
    evaluateJsonPath(doc, '$.user.tags[0,2]').matches.map((m) => m.value),
    ['a', 'c'],
  );
  assert.deepEqual(evaluateJsonPath(doc, '$["user"]["name"]').matches[0].value, 'Ada');
  assert.equal(evaluateJsonPath(doc, '$.missing').matches.length, 0);
});

test('JSONPath filters support comparisons, boolean logic and existence checks', () => {
  const doc = {
    rows: [
      { n: 1, s: 'a', ok: true, meta: { id: 1 } },
      { n: 2, s: 'b', ok: false, meta: { id: 2 } },
      { n: 3, s: 'c', ok: true },
      { n: 4, s: 'd', ok: true, meta: { id: 4 } },
    ],
  };
  const names = (expr) => evaluateJsonPath(doc, expr).matches.map((m) => m.value);
  assert.deepEqual(names('$.rows[?(@.n >= 3)].n'), [3, 4]);
  assert.deepEqual(names('$.rows[?(@.n < 3)].n'), [1, 2]);
  assert.deepEqual(names('$.rows[?(@.ok == true && @.n > 1)].n'), [3, 4]);
  assert.deepEqual(names('$.rows[?(@.ok == true || @.s == "b")].n'), [1, 2, 3, 4]);
  assert.deepEqual(names('$.rows[?(@.ok && @.meta)].n'), [1, 4]);
  assert.deepEqual(names('$.rows[?(@.meta)].n'), [1, 2, 4]);
  assert.deepEqual(names('$.rows[?(!@.ok)].n'), [2]);
  assert.deepEqual(names('$.rows[?(@.meta.id == 4)].n'), [4]);
  assert.deepEqual(names('$.rows[?(@.s != "a" && (@.n == 2 || @.n == 3))].n'), [2, 3]);
});

test('JSONPath in operator matches literal arrays and document arrays with strict types', () => {
  const doc = {
    allowed: ['alpha', 'beta'],
    ids: [1, 3],
    sets: [[1, 2], [5]],
    rows: [
      { name: 'alpha', id: 1, flag: true, tags: [1, 2], sub: { x: 1 } },
      { name: 'beta', id: 2, flag: false, tags: [3], sub: { x: 2 } },
      { name: 'alpha', id: 3, tags: [1, 2], sub: { x: 3 } },
      { name: 'gamma', id: 4, sub: { x: 4 } },
      { name: null, id: 5 },
      { id: 6 },
    ],
  };
  const ids = (expr) => evaluateJsonPath(doc, expr).matches.map((m) => m.value.id);
  assert.deepEqual(ids('$.rows[?(@.name in ["alpha","beta"])]'), [1, 2, 3]);
  assert.deepEqual(ids('$.rows[?(@.name in $.allowed) && @.sub]'), [1, 2, 3]);
  assert.deepEqual(ids('$.rows[?(@.id in $.ids)]'), [1, 3]);
  assert.deepEqual(ids('$.rows[?(@.id in $.ids && @.name != "alpha")]'), []);
  assert.deepEqual(ids('$.rows[?(@.id in [1, 2.0, "4"])]'), [1, 2]);
  assert.deepEqual(ids('$.rows[?(@.flag in [true])]'), [1]);
  assert.deepEqual(ids('$.rows[?(@.name in [null])]'), [5]);
  assert.deepEqual(ids('$.rows[?(@.name in [])]'), []);
  assert.deepEqual(ids('$.rows[?(!(@.name in ["alpha"]))]'), [2, 4, 5, 6]);
  assert.deepEqual(ids('$.rows[?(@.missing in ["alpha"])]'), []);
  assert.deepEqual(ids('$.rows[?(@.tags in $.sets)]'), [1, 3]);
  assert.match(evaluateJsonPath(doc, '$.rows[?(@.name in "alpha")]').error, /needs an array on the right/);
  assert.match(evaluateJsonPath(doc, '$.rows[?(@.name in $.missing)]').error, /needs an array on the right/);
  assert.equal(evaluateJsonPath(doc, '$.rows[?(@.name in ["alpha",])]').ok, false);
  assert.equal(evaluateJsonPath(doc, '$.rows[?(@.name in [{"a":1}])]').ok, false);
});

test('JSONPath rejects malformed queries with readable errors', () => {
  const doc = { a: 1 };
  assert.equal(evaluateJsonPath(doc, '').ok, false);
  assert.match(evaluateJsonPath(doc, 'a.b').error, /\$ 开头/);
  assert.equal(evaluateJsonPath(doc, '$.a[?(@.x > 1)').ok, false);
  assert.equal(evaluateJsonPath(doc, '$.a[').ok, false);
  assert.equal(evaluateJsonPath(doc, '$.[]').ok, false);
  assert.equal(evaluateJsonPath(doc, '$.a[?(@.x == )]').ok, false);
  const ast = parseQueryAst('$.a.b[0]');
  assert.equal(ast.ok, true);
  assert.equal(ast.segments.length, 3);
});

test('JSONPath regex filters support =~, !~, literals, case flags and character classes', () => {
  const doc = {
    rows: [
      { title: 'Alpha', note: 'x,y', score: 5 },
      { title: 'beta', note: 'plain', score: 15 },
      { title: 'A/B (v2)', note: 'x{1,2}', score: 3 },
      { title: 'Gamma', score: 8 },
    ],
  };
  const titles = (expr) => evaluateJsonPath(doc, expr).matches.map((m) => m.value.title);
  assert.deepEqual(titles('$.rows[?(@.title =~ /^A/)]'), ['Alpha', 'A/B (v2)']);
  assert.deepEqual(titles('$.rows[?(@.title =~ /^alpha/i)]'), ['Alpha']);
  assert.deepEqual(titles('$.rows[?(@.title !~ /^[a-z]+$/)]'), ['Alpha', 'A/B (v2)', 'Gamma']);
  assert.deepEqual(titles('$.rows[?(@.title =~ /^A\\/B \\(v2\\)$/)]'), ['A/B (v2)']);
  assert.deepEqual(titles('$.rows[?(@.note =~ /[x,]+/)]'), ['Alpha', 'A/B (v2)']);
  assert.deepEqual(titles('$.rows[?(@.title =~ "^(Alpha|beta)$")]'), ['Alpha', 'beta']);
  assert.deepEqual(titles('$.rows[?(@.score =~ /^1/)]'), []);
  assert.deepEqual(titles('$.rows[?(@.missing !~ /x/)]'), ['Alpha', 'beta', 'A/B (v2)', 'Gamma']);
  assert.equal(evaluateJsonPath(doc, '$.rows[?(@.title =~ /a/g)]').ok, false);
  assert.match(evaluateJsonPath(doc, '$.rows[?(@.title =~ /a/g)]').error, /flag "g"/);
  const invalid = evaluateJsonPath(doc, '$.rows[?(@.title =~ /a(b/)]');
  assert.equal(invalid.ok, false);
  assert.match(invalid.error, /Invalid regular expression/);
  assert.equal(evaluateJsonPath(doc, '$.rows[?(@.title =~ 10)]').ok, false);
  const unterminated = evaluateJsonPath(doc, '$.rows[?(@.title =~ /abc)]');
  assert.equal(unterminated.ok, false);
  assert.match(unterminated.error, /Unterminated regular expression/);
});

test('JSONPath functions and method calls support length, standard count, match and search', () => {
  const doc = {
    tags: ['a', 'b'],
    rows: [
      { name: 'Ada', tags: ['x', 'y'], meta: { a: 1, b: 2 } },
      { name: 'Bob', tags: [], meta: {} },
      { name: 'Al', tags: ['z'] },
    ],
  };
  const names = (expr) => evaluateJsonPath(doc, expr).matches.map((m) => m.value.name);
  assert.deepEqual(names('$.rows[?(length(@.tags) > 0)]'), ['Ada', 'Al']);
  assert.deepEqual(names('$.rows[?(@.tags.length() == 2)]'), ['Ada']);
  assert.deepEqual(names('$.rows[?(count(@.tags[*]) == 0)]'), ['Bob']);
  assert.deepEqual(names('$.rows[?(@.name.length() == 3)]'), ['Ada', 'Bob']);
  assert.deepEqual(names('$.rows[?(count(@.meta.*) == 2)]'), ['Ada']);
  assert.deepEqual(names('$.rows[?(count(@.meta) == 1)]'), ['Ada', 'Bob']);
  assert.deepEqual(names('$.rows[?(count(@.tags) == 1)]'), ['Ada', 'Bob', 'Al']);
  assert.deepEqual(names('$.rows[?(count(@.missing) == 0)]'), ['Ada', 'Bob', 'Al']);
  assert.deepEqual(names('$.rows[?(count(@.tags[0,0]) == 2)]'), ['Ada', 'Al']);
  assert.deepEqual(names('$.rows[?(count($.tags[*]) == 2)]'), ['Ada', 'Bob', 'Al']);
  assert.deepEqual(names('$.rows[?(count($.rows[?(@.name == "Ada")]) == 1)]'), ['Ada', 'Bob', 'Al']);
  assert.deepEqual(names('$.rows[?(count(@..*) > 0)]'), ['Ada', 'Bob', 'Al']);
  assert.deepEqual(names('$.rows[?(length(@.missing) < 1)]'), []);
  assert.deepEqual(names('$.rows[?(match(@.name, /^A/))]'), []);
  assert.deepEqual(names('$.rows[?(match(@.name, /^A.*/))]'), ['Ada', 'Al']);
  assert.deepEqual(names('$.rows[?(search(@.name, /d/))]'), ['Ada']);
  assert.deepEqual(names('$.rows[?(@.name.match("B.."))]'), ['Bob']);
  assert.deepEqual(names('$.rows[?(@.name.search(/^B/))]'), ['Bob']);
  assert.deepEqual(names('$.rows[?(@.tags.match(/a/))]'), []);
  assert.deepEqual(names('$.rows[?(!@.name.match(/^A.*/))]'), ['Bob']);
  const failures = [
    ['$.rows[?(unknownFn(@.name))]', /Unknown function "unknownFn"/],
    ['$.rows[?(length())]', /expects 1 argument/],
    ['$.rows[?(length(@.name, @.tags))]', /expects 1 argument/],
    ['$.rows[?(size(@.tags) == 2)]', /Unknown function "size"/],
    ['$.rows[?(@.tags.size() == 0)]', /Unknown function "size"/],
    ['$.rows[?(@.tags.count() == 1)]', /needs a JSONPath query starting with @ or \$/],
    ['$.rows[?(count(@.tags[*], @.tags[0]) == 2)]', /expects 1 argument/],
    ['$.rows[?(count(1) == 1)]', /needs a JSONPath query starting with @ or \$/],
    ['$.rows[?(match(@.name, 1))]', /second argument/],
    ['$.rows[?(@.name.toLowerCase())]', /Unknown function "toLowerCase"/],
    ['$.rows[?(match(@.name, /a/g))]', /flag "g"/],
    ['$.rows[?(match(@.name, /(a/))]', /Invalid regular expression/],
  ];
  for (const [expr, pattern] of failures) {
    const result = evaluateJsonPath(doc, expr);
    assert.equal(result.ok, false, expr);
    assert.match(result.error, pattern, expr);
  }
});

test('JSONPath count counts query nodes beyond the display result cap', () => {
  const doc = [{ items: Array.from({ length: 2500 }, (_, index) => index) }, { items: [1, 2] }];
  const result = evaluateJsonPath(doc, '$[?(count(@.items[*]) == 2500)]');
  assert.equal(result.ok, true);
  assert.deepEqual(
    result.matches.map((match) => match.path),
    ['$[0]'],
  );
  assert.deepEqual(
    evaluateJsonPath(doc, '$[?(count(@.items[?(@ >= 0)]) == 2500)]').matches.map((match) => match.path),
    ['$[0]'],
  );
});

test('JSONPath value, aggregates and structural equality handle missing values and numeric arrays', () => {
  const doc = {
    expected: ['x', 'y'],
    matrix: [
      [1, 2],
      [3, 4],
    ],
    rows: [
      { id: 'a', tags: ['x', 'y'], scores: [10, 20], flag: true },
      { id: 'b', tags: ['x', 'y'], scores: [], flag: false },
      { id: 'c', tags: ['y', 'x'], scores: [5, 'x'], flag: true },
    ],
  };
  const ids = (expr, root = doc) =>
    evaluateJsonPath(root, expr, { functions: root.functions }).matches.map((m) => m.value.id);

  assert.deepEqual(
    evaluateJsonPath(doc, '$.rows[?(value(@.tags) == value($.expected))].id').matches.map((m) => m.value),
    ['a', 'b'],
  );
  assert.deepEqual(
    evaluateJsonPath(doc, '$.rows[?(@.tags != value($.expected))].id').matches.map((m) => m.value),
    ['c'],
  );
  assert.deepEqual(
    evaluateJsonPath(doc, '$.rows[?(@.tags.value() == $.expected)].id').matches.map((m) => m.value),
    ['a', 'b'],
  );
  assert.deepEqual(ids('$.rows[?(sum(@.scores) > 1)]'), ['a']);
  assert.deepEqual(ids('$.rows[?(sum(@.scores) == 0)]'), ['b']);
  assert.deepEqual(ids('$.rows[?(sum(@.scores[0], @.scores[1]) == 30)]'), ['a']);
  assert.deepEqual(ids('$.rows[?(sum(1, 2, 3) == 6)]'), ['a', 'b', 'c']);
  assert.deepEqual(ids('$.rows[?(sum($.matrix) == 10)]'), ['a', 'b', 'c']);
  assert.deepEqual(ids('$.rows[?(min(@.scores) >= 10)]'), ['a']);
  assert.deepEqual(ids('$.rows[?(max(@.scores) <= 20)]'), ['a']);
  assert.deepEqual(ids('$.rows[?(avg(@.scores) == 15)]'), ['a']);
  assert.deepEqual(ids('$.rows[?(min(@.scores[0], 15) == 10)]'), ['a']);
  assert.deepEqual(ids('$.rows[?(sum(@.scores) == @.missing)]'), []);
  assert.deepEqual(ids('$.rows[?(value(@.missing) == value(@.alsoMissing))]'), []);
  assert.deepEqual(ids('$.rows[?(value(@.missing) == null)]'), []);
  assert.deepEqual(ids('$.rows[?(value(@.missing) != null)]'), ['a', 'b', 'c']);
  assert.deepEqual(ids('$.rows[?(value(@.flag) && @.id == "a")]'), ['a']);

  const arity = evaluateJsonPath(doc, '$.rows[?(sum())]');
  assert.equal(arity.ok, false);
  assert.match(arity.error, /expects at least 1 argument/);
  const unknown = evaluateJsonPath(doc, '$.rows[?(value(1, 2))]');
  assert.equal(unknown.ok, false);
  assert.match(unknown.error, /expects 1 argument/);
});

test('JSONPath custom function registry validates, lists, evaluates and rolls back functions', () => {
  const calls = [];
  const registry = createJsonPathFunctionRegistry({
    startsWith: {
      fn: ([text, prefix], context) => {
        calls.push(context.root.label);
        return typeof text === 'string' && typeof prefix === 'string' && text.startsWith(prefix);
      },
      minArgs: 2,
      maxArgs: 2,
      description: { en: 'Prefix test', zh: '前缀测试' },
      example: 'startsWith(@.name, "A")',
    },
  });
  const doc = {
    label: 'doc',
    rows: [
      { name: 'Ada', score: 2 },
      { name: 'Bob', score: 3 },
    ],
  };
  const names = (expr, options = {}) => registry.evaluate(doc, expr, options).matches.map((match) => match.value);

  assert.deepEqual(names('$.rows[?(startsWith(@.name, "A"))].name'), ['Ada']);
  assert.deepEqual(names('$.rows[?(@.name.startsWith("B"))].name'), ['Bob']);
  assert.deepEqual(calls, ['doc', 'doc', 'doc', 'doc']);

  let notifications = 0;
  const unsubscribe = registry.subscribe(() => {
    notifications += 1;
  });
  const offDouble = registry.registerFunction('double', {
    fn: ([value]) => value * 2,
    minArgs: 1,
    maxArgs: 1,
    description: 'Double a number',
  });
  registry.registerFunction('total', {
    fn: ([...values]) => values.reduce((sum, value) => sum + value, 0),
    minArgs: 1,
    maxArgs: Infinity,
  });
  assert.equal(notifications, 2);
  assert.equal(registry.getRevision(), 2);
  assert.deepEqual(names('$.rows[?(double(@.score) == 4)].name'), ['Ada']);
  assert.deepEqual(names('$.rows[?(total(@.score, 1) > 3)].name'), ['Bob']);

  const listed = registry.listFunctions();
  const custom = listed.filter((fn) => !fn.builtin);
  assert.deepEqual(
    custom.map((fn) => [fn.name, fn.minArgs, fn.maxArgs]),
    [
      ['startsWith', 2, 2],
      ['double', 1, 1],
      ['total', 1, null],
    ],
  );
  custom[0].description.en = 'changed';
  assert.equal(registry.listFunctions().find((fn) => fn.name === 'startsWith').description.en, 'Prefix test');
  assert.deepEqual(registry.parse('$.rows[?(double(@.score) == 4)]').ok, true);

  offDouble();
  offDouble();
  assert.equal(registry.getRevision(), 3);
  assert.equal(registry.evaluate(doc, '$.rows[?(double(@.score) == 4)]').ok, false);
  registry.dispose();
  assert.equal(registry.listFunctions().filter((fn) => !fn.builtin).length, 0);
  unsubscribe();

  assert.throws(() => registry.registerFunction('length', () => 1), /built in/);
  assert.throws(() => registry.registerFunction('bad-name', () => 1), /Invalid JSONPath function name/);
  assert.throws(() => registry.registerFunction('badArgs', { fn: () => 1, minArgs: -1 }), /minArgs/);
  assert.throws(
    () => registry.registerFunction('badArgs', { fn: () => 1, minArgs: 2, maxArgs: 1 }),
    /at least|maxArgs/,
  );
  assert.throws(() => registry.registerFunction('badFn', { fn: 'nope' }), /needs a fn function/);
  assert.throws(() => createJsonPathFunctionRegistry({ wrong: { fn: () => 1, maxArgs: -1 } }), /maxArgs/);

  const errors = createJsonPathFunctionRegistry({
    boom: () => {
      throw new Error('boom');
    },
    asyncFn: async () => 1,
    nothing: () => undefined,
    always: { fn: () => 42, minArgs: 0, maxArgs: 0 },
  });
  assert.match(errors.evaluate(doc, '$.rows[?(boom())]').error, /Function "boom" failed: boom/);
  assert.match(errors.evaluate(doc, '$.rows[?(asyncFn())]').error, /synchronously/);
  assert.match(errors.evaluate(doc, '$.rows[?(always(1))]').error, /expects 0 argument/);
  const nothing = errors.evaluate(doc, '$.rows[?(nothing())]');
  assert.equal(nothing.ok, true);
  assert.equal(nothing.matches.length, 0);
});

test('JSONPath filters can read the document root with $', () => {
  const doc = {
    maxPrice: 10,
    enabled: true,
    config: { names: ['Ada', 'Bob'], 'max price': 6 },
    orders: [
      { id: 'a', price: 5, buyer: 'Ada' },
      { id: 'b', price: 12, buyer: 'Bob' },
      { id: 'c', price: 3, buyer: 'Ada' },
    ],
  };
  const ids = (expr, root = doc) => evaluateJsonPath(root, expr).matches.map((m) => m.value.id);
  assert.deepEqual(ids('$.orders[?(@.price < $.maxPrice)]'), ['a', 'c']);
  assert.deepEqual(ids('$.orders[?($.config["max price"] >= @.price)]'), ['a', 'c']);
  assert.deepEqual(ids('$.orders[?(@.buyer == $.config.names[0])]'), ['a', 'c']);
  assert.deepEqual(ids('$.orders[?($.enabled && @.price <= $.maxPrice)]'), ['a', 'c']);
  assert.deepEqual(ids('$.orders[?(!$.disabled && @.buyer == "Bob")]'), ['b']);
  assert.deepEqual(ids('$.orders[?(length($.config.names) > 1 && @.price < $.maxPrice)]'), ['a', 'c']);
  assert.deepEqual(ids('$.orders[?(@.buyer == $.missing)]'), []);
  assert.deepEqual(
    evaluateJsonPath([10, 20, 30, 5], '$[?(@ > $[0] && @ < $[2])]').matches.map((m) => m.value),
    [20],
  );
});

test('JSONPath recursive descent applies filters, indexes, slices and unions at every depth', () => {
  const doc = {
    max: 10,
    flag: true,
    tree: [
      {
        name: 'a',
        price: 5,
        tags: ['x', 'y'],
        kids: [
          [1, 2],
          [3, 4],
        ],
      },
      {
        name: 'b',
        price: 15,
        tags: [],
        kids: [
          [5, 6],
          [7, 8],
        ],
      },
    ],
  };
  const paths = (expr) => evaluateJsonPath(doc, expr).matches.map((m) => m.path);
  const values = (expr) => evaluateJsonPath(doc, expr).matches.map((m) => m.value);
  assert.deepEqual(paths('$..[?(@.price < 10)]'), ['$.tree[0]']);
  assert.deepEqual(paths('$..[?(@.price < $.max)]'), ['$.tree[0]']);
  assert.deepEqual(values('$..price'), [5, 15]);
  assert.deepEqual(paths('$..[0]'), [
    '$.tree[0]',
    '$.tree[0].tags[0]',
    '$.tree[0].kids[0]',
    '$.tree[0].kids[0][0]',
    '$.tree[0].kids[1][0]',
    '$.tree[1].kids[0]',
    '$.tree[1].kids[0][0]',
    '$.tree[1].kids[1][0]',
  ]);
  assert.deepEqual(values('$.tree[0].kids..[0:2]'), [[1, 2], [3, 4], 1, 2, 3, 4]);
  assert.deepEqual(values('$.tree[0].kids..[0,1]'), [[1, 2], [3, 4], 1, 2, 3, 4]);
  assert.deepEqual(values('$.tree[0].kids..[1]'), [[3, 4], 2, 4]);
  assert.deepEqual(values("$..['name','price']"), ['a', 5, 'b', 15]);
});

test('parseLooseDocument accepts JSON, JSONC, JSON5 and JSONL', () => {
  assert.deepEqual(parseLooseDocument('{"a":1}').value, { a: 1 });
  assert.deepEqual(parseLooseDocument('{ /* x */ "a": 1, }').value, { a: 1 });
  assert.deepEqual(parseLooseDocument("{a:'x'}").value, { a: 'x' });
  assert.deepEqual(parseLooseDocument('{"a":1}\n{"a":2}').value, [{ a: 1 }, { a: 2 }]);
  assert.equal(parseLooseDocument('').ok, false);
});

test('export converts values to CSV and YAML', () => {
  const rows = [
    { a: 1, b: 'x,y' },
    { a: 2, c: { d: 3 } },
  ];
  const csv = toCsv(rows);
  assert.equal(csv.ok, true);
  assert.deepEqual(csv.columns, ['a', 'b', 'c']);
  assert.equal(csv.csv, 'a,b,c\n1,"x,y",\n2,,"{""d"":3}"');
  assert.equal(toCsv([1, 2, 3]).csv, '1\n2\n3');
  assert.equal(
    toCsv([
      ['a', 'b'],
      [1, 2],
    ]).csv,
    'a,b\n1,2',
  );
  assert.equal(toCsv({ a: 'line1\nline2' }).csv, 'a\n"line1\nline2"');
  assert.equal(toCsv('scalar').ok, false);
  assert.equal(toCsv([]).csv, '');
  const yaml = toYaml({ a: 1, b: [{ c: 'x' }, { d: 2 }], e: [], f: {}, g: null });
  assert.equal(yaml, 'a: 1\nb:\n  - c: "x"\n  - d: 2\ne: []\nf: {}\ng: null\n');
  assert.equal(toYaml('a: "x"'), '"a: \\"x\\""\n');
});

test('serializeForExport returns text, extension and MIME per format', () => {
  const value = { b: 1, a: [1, 2] };
  const pretty = serializeForExport(value, 'json-pretty');
  const min = serializeForExport(value, 'json-min');
  const csv = serializeForExport([{ a: 1 }], 'csv');
  const yaml = serializeForExport(value, 'yaml');
  assert.equal(pretty.ok, true);
  assert.equal(pretty.text, JSON.stringify(value, null, 2));
  assert.equal(pretty.extension, 'json');
  assert.equal(min.text, JSON.stringify(value));
  assert.equal(csv.extension, 'csv');
  assert.equal(csv.mime, 'text/csv');
  assert.equal(yaml.extension, 'yaml');
  assert.equal(yaml.text, 'b: 1\na:\n  - 1\n  - 2\n');
  assert.equal(serializeForExport(undefined, 'json-pretty').ok, false);
  for (const removed of ['typescript', 'ts', 'js-module', 'module', 'javascript-module']) {
    assert.deepEqual(serializeForExport(value, removed), { ok: false, error: 'Unsupported export format' });
  }
});

test('JSONL and NDJSON write compact one-value-per-line output', () => {
  const rows = [{ a: 1, nested: { b: 'x' } }, [2, 3], 'text'];
  assert.equal(toJsonl(rows), '{"a":1,"nested":{"b":"x"}}\n[2,3]\n"text"');
  assert.equal(toJsonl({ a: 1 }), '{"a":1}');
  assert.equal(toJsonl([]), '');
  assert.equal(toJsonl([1, undefined]), '1\nnull');
  const jsonl = serializeForExport(rows, 'jsonl');
  const ndjson = serializeForExport(rows, 'ndjson');
  assert.equal(jsonl.ok, true);
  assert.equal(jsonl.text, '{"a":1,"nested":{"b":"x"}}\n[2,3]\n"text"');
  assert.equal(jsonl.extension, 'jsonl');
  assert.equal(ndjson.text, jsonl.text);
  assert.equal(ndjson.extension, 'ndjson');
  assert.equal(ndjson.mime, 'application/x-ndjson');
});

test('TSV preserves tabular rules and quotes tabs, quotes and newlines', () => {
  const value = [
    { a: 'x\ty', b: 'line\nnext', c: 'say "hi"' },
    { a: 1, b: null },
  ];
  const tsv = toTsv(value);
  assert.equal(tsv.ok, true);
  assert.deepEqual(tsv.columns, ['a', 'b', 'c']);
  assert.equal(tsv.csv, 'a\tb\tc\n"x\ty"\t"line\nnext"\t"say ""hi"""\n1\t\t');
  assert.equal(toTsv([[1, 2], [3]]).csv, '1\t2\n3\t');
  assert.equal(toTsv({ a: 1, b: 'x' }).csv, 'a\tb\n1\tx');
  assert.equal(toTsv('scalar').ok, false);
  const nested = toTsv([{ user: { name: 'Ada' }, id: 1 }], { flattenNested: true });
  assert.deepEqual(nested.columns, ['user.name', 'id']);
  assert.equal(nested.csv, 'user.name\tid\nAda\t1');
  const serialized = serializeForExport(value, 'tsv');
  assert.equal(serialized.extension, 'tsv');
  assert.equal(serialized.mime, 'text/tab-separated-values');
  assert.equal(serialized.text, tsv.csv);
});

test('CSV can flatten nested plain objects into dotted columns', () => {
  const rows = [
    { id: 1, user: { name: 'Ada', contact: { email: 'ada@example.com' } }, tags: ['x'] },
    { id: 2, user: { name: 'Bob' }, extra: null, empty: {} },
  ];
  const flat = toCsv(rows, { flattenNested: true });
  assert.equal(flat.ok, true);
  assert.deepEqual(flat.columns, ['id', 'user.name', 'user.contact.email', 'tags', 'extra', 'empty']);
  assert.equal(
    flat.csv,
    'id,user.name,user.contact.email,tags,extra,empty\n' + '1,Ada,ada@example.com,x,,\n' + '2,Bob,,,,{}',
  );
  assert.deepEqual(toCsv({ user: { name: 'Ada' }, id: 1 }, { flattenObjects: true }).columns, ['user.name', 'id']);
  assert.deepEqual(toCsv([{ a: { b: 1 } }]).columns, ['a']);
  const serialized = serializeForExport([{ a: { b: 1 } }], 'csv', { flattenNested: true });
  assert.equal(serialized.text, 'a.b\n1');
});

test('CSV flatten joins primitive arrays and expands arrays of records into rows', () => {
  const data = {
    project: 'json-tree-kit',
    version: '0.1.0',
    features: ['tree view', 'export'],
    nested: {
      deep: { level: 3, flags: [true, false, null], ratio: 0.75 },
      message: 'Hello, JSON Tree!',
      unicode: '中文 / 日本語 / 한국어',
    },
    users: [
      { id: 1, name: 'Alice', roles: ['admin', 'dev'], active: true },
      { id: 2, name: 'Bob', roles: ['viewer'], active: false },
    ],
  };
  const flat = toCsv(data, { flattenNested: true });
  assert.equal(flat.ok, true);
  assert.deepEqual(flat.columns, [
    'project',
    'version',
    'features',
    'nested.deep.level',
    'nested.deep.flags',
    'nested.deep.ratio',
    'nested.message',
    'nested.unicode',
    'users.id',
    'users.name',
    'users.roles',
    'users.active',
  ]);
  assert.equal(flat.columns.includes('users'), false);
  const lines = flat.csv.split('\n');
  assert.equal(lines.length, 3);
  assert.equal(lines[0], flat.columns.join(','));
  assert.equal(
    lines[1],
    'json-tree-kit,0.1.0,tree view | export,3,true | false | null,0.75,' +
      '"Hello, JSON Tree!",中文 / 日本語 / 한국어,' +
      '1,Alice,admin | dev,true',
  );
  assert.equal(
    lines[2],
    'json-tree-kit,0.1.0,tree view | export,3,true | false | null,0.75,' +
      '"Hello, JSON Tree!",中文 / 日本語 / 한국어,' +
      '2,Bob,viewer,false',
  );

  const rows = toCsv(
    [
      {
        id: 1,
        users: [
          { id: 10, roles: ['a'] },
          { id: 11, roles: [] },
        ],
      },
    ],
    { flattenNested: true },
  );
  assert.deepEqual(rows.columns, ['id', 'users.id', 'users.roles']);
  assert.equal(rows.csv, 'id,users.id,users.roles\n1,10,a\n1,11,');

  const combinations = toCsv(
    {
      tags: ['a', 'b'],
      users: [{ id: 1 }, { id: 2 }],
      empty: [],
    },
    { flattenNested: true },
  );
  assert.deepEqual(combinations.columns, ['tags', 'users.id', 'empty']);
  assert.equal(combinations.csv, 'tags,users.id,empty\na | b,1,\na | b,2,');

  const fallback = toCsv({ x: 1, mixed: [1, { a: 2 }] }, { flattenNested: true });
  assert.deepEqual(fallback.columns, ['x', 'mixed']);
  assert.equal(fallback.csv, 'x,mixed\n1,"[1,{""a"":2}]"');
});

test('string analysis detects Base64, URL, embedded JSON, ISO dates, timestamps and JWT', () => {
  assert.deepEqual(decodeBase64('5L2g5aW9'), '你好');
  assert.equal(decodeBase64('5L2g5aW9'.replace(/=+$/, '')), '你好');
  assert.equal(decodeBase64('not base64 at all'), null);
  assert.equal(decodeBase64('////'), null);
  assert.equal(decodeBase64('AA=='), null);
  assert.equal(decodeBase64('bad!'), null);
  assert.equal(decodeBase64('abc'), null);
  assert.equal(decodeUrl('a%20b%2Fc'), 'a b/c');
  assert.equal(decodeUrl('%E0%A4%A'), null);
  const ts = parseTimestamp(1700000000);
  assert.equal(ts.iso, '2023-11-14T22:13:20.000Z');
  assert.equal(parseTimestamp(1700000000000).seconds, 1700000000);
  assert.equal(parseTimestamp('1700000000').iso, '2023-11-14T22:13:20.000Z');
  assert.equal(parseTimestamp(12345), null);
  assert.equal(parseTimestamp('not-a-time'), null);
  const payload = Buffer.from(JSON.stringify({ sub: '123', exp: 9999999999 })).toString('base64url');
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const jwt = parseJwt(header + '.' + payload + '.sig');
  assert.equal(jwt.payload.sub, '123');
  assert.equal(jwt.expired, false);
  assert.equal(parseJwt('a.b'), null);
  assert.equal(parseJwt('a.b.c'), null);
  const expired = parseJwt(header + '.' + Buffer.from(JSON.stringify({ exp: 1 })).toString('base64url') + '.sig');
  assert.equal(expired.expired, true);
  const kinds = (value) => analyzeLiteral(value, 1700000000000).map((entry) => entry.kind);
  assert.deepEqual(kinds('5L2g5aW9'), ['base64']);
  assert.deepEqual(kinds('a%20b'), ['url']);
  assert.deepEqual(kinds('{"a":1}'), ['json']);
  const base64Json = Buffer.from('{"a":1}').toString('base64');
  const base64Entry = analyzeLiteral(base64Json, 1700000000000)[0];
  assert.equal(base64Entry.kind, 'base64');
  assert.deepEqual(base64Entry.json, { a: 1 });
  assert.deepEqual(kinds('2023-11-14T22:13:20Z'), ['isoDate']);
  assert.deepEqual(kinds(1700000000), ['timestamp']);
  assert.deepEqual(kinds(header + '.' + payload + '.sig'), ['jwt']);
  assert.deepEqual(kinds(42), []);
  assert.deepEqual(kinds('plain sentence'), []);
  const headerOnly = analyzeLiteral(header, 1700000000000);
  assert.ok(!headerOnly.some((entry) => entry.kind === 'jwt'));
});

test('string analysis recurses through escaped, URL-encoded and Base64-wrapped JSON', () => {
  const kinds = (value) => analyzeLiteral(value, 1700000000000).map((entry) => entry.kind);
  const embedded = JSON.stringify({ name: 'Alice', active: true });
  const escaped = analyzeLiteral(embedded.replace(/"/g, '\\"'), 1700000000000);
  assert.deepEqual(
    escaped.map((entry) => entry.kind),
    ['escaped', 'json'],
  );
  assert.equal(escaped[0].text, embedded);
  assert.deepEqual(escaped[1].value, { name: 'Alice', active: true });
  const quotedEscaped = analyzeLiteral(JSON.stringify(embedded), 1700000000000);
  assert.deepEqual(
    quotedEscaped.map((entry) => entry.kind),
    ['escaped', 'json'],
  );
  assert.deepEqual(quotedEscaped[1].value, { name: 'Alice', active: true });

  const urlJson = analyzeLiteral('%7B%22hello%22%3A%22world%22%7D', 1700000000000);
  assert.deepEqual(
    urlJson.map((entry) => entry.kind),
    ['url', 'json'],
  );
  assert.deepEqual(urlJson[1].value, { hello: 'world' });

  const chain = analyzeLiteral(Buffer.from('hello%20world').toString('base64'), 1700000000000);
  assert.deepEqual(
    chain.map((entry) => entry.kind),
    ['base64', 'url'],
  );
  assert.equal(chain[1].text, 'hello world');

  const hexJson = analyzeLiteral(Buffer.from('{"ok":true}').toString('hex'), 1700000000000);
  assert.deepEqual(
    hexJson.map((entry) => entry.kind),
    ['hex'],
  );
  assert.deepEqual(hexJson[0].json, { ok: true });

  assert.equal(decodeEscaped('\\u4f60\\u597d'), '你好');
  assert.deepEqual(
    analyzeLiteral('\\u4f60\\u597d', 1700000000000).map((entry) => [entry.kind, entry.text]),
    [['escaped', '你好']],
  );
  assert.equal(decodeEscaped('line1\\nline2\\t\\"x\\"'), 'line1\nline2\t"x"');
  assert.equal(decodeEscaped('C:\\temp\\new'), null);
  assert.deepEqual(kinds('C:\\temp\\new'), []);
  assert.deepEqual(kinds('{bad \\u12 escape'), []);

  // A complete JSON object/array is already structured: decoders must not run over its body.
  const plainJson = JSON.stringify({ quote: 'say "hi"', encoded: 'a%20b', html: '&amp;' });
  assert.deepEqual(kinds(plainJson), ['json']);

  const layers = ['a b'];
  for (let i = 0; i < 5; i++) layers.push(encodeURIComponent(layers[i]));
  const reached = analyzeLiteral(layers[4], 1700000000000);
  assert.deepEqual(
    reached.map((entry) => entry.kind),
    ['url', 'url', 'url', 'url'],
  );
  assert.equal(reached[reached.length - 1].text, layers[0]);
  const limited = analyzeLiteral(layers[5], 1700000000000);
  assert.deepEqual(
    limited.map((entry) => entry.kind),
    ['url', 'url', 'url', 'url'],
  );
  assert.equal(limited[limited.length - 1].text, layers[1]);
});

test('string analysis decodes Hex, HTML entities, query strings and Data URIs', () => {
  assert.equal(decodeHex('E4BDA0E5A5BD'), '你好');
  assert.equal(decodeHex('0x68656c6c6f'), 'hello');
  assert.equal(decodeHex('68 65 6c 6c 6f'), 'hello');
  assert.equal(decodeHex('68656c6c6f'), 'hello');
  assert.equal(decodeHex('abc'), null);
  assert.equal(decodeHex('zzzz'), null);
  assert.equal(decodeHex('fffe'), null);
  assert.deepEqual(
    analyzeLiteral('E4BDA0E5A5BD', 1700000000000).map((entry) => [entry.kind, entry.text]),
    [['hex', '你好']],
  );
  const hexJson = analyzeLiteral('7b226f6b223a747275657d', 1700000000000);
  assert.deepEqual(
    hexJson.map((entry) => entry.kind),
    ['hex'],
  );
  assert.deepEqual(hexJson[0].json, { ok: true });

  assert.equal(
    decodeHtmlEntities('&lt;p&gt;Tom &amp; Jerry&nbsp;&#33;&#x1F600;&lt;/p&gt;'),
    '<p>Tom & Jerry\u00A0!😀</p>',
  );
  assert.equal(decodeHtmlEntities('&amp;lt;b&amp;gt;'), '&lt;b&gt;');
  assert.equal(decodeHtmlEntities('plain & text &bogus;'), null);
  assert.equal(decodeHtmlEntities('&#0;'), null);
  const html = analyzeLiteral('&lt;b&gt;Tom &amp; Jerry&lt;/b&gt;', 1700000000000);
  assert.deepEqual(
    html.map((entry) => [entry.kind, entry.text]),
    [['html', '<b>Tom & Jerry</b>']],
  );
  const nestedHtml = analyzeLiteral('&amp;lt;b&amp;gt;', 1700000000000);
  assert.deepEqual(
    nestedHtml.map((entry) => entry.text),
    ['&lt;b&gt;', '<b>'],
  );

  assert.deepEqual(parseQuery('lang=zh-CN&q=json+tree&q=json%20view&empty=&city=%E5%8C%97%E4%BA%AC'), {
    kind: 'query',
    params: { lang: 'zh-CN', q: ['json tree', 'json view'], empty: '', city: '北京' },
  });
  assert.deepEqual(parseQuery('?debug&a=1+2'), { kind: 'query', params: { debug: '', a: '1 2' } });
  assert.equal(parseQuery('a=1'), null);
  assert.equal(parseQuery('not a query'), null);
  assert.equal(parseQuery('bad=%E0%A4%A'), null);
  assert.equal(parseQuery('https://example.com/path?'), null);
  const fullUrl = analyzeLiteral(
    'https://example.com/search?q=json%20tree&lang=zh-CN&city=%E5%8C%97%E4%BA%AC',
    1700000000000,
  );
  assert.deepEqual(
    fullUrl.map((entry) => entry.kind),
    ['url', 'query'],
  );
  assert.deepEqual(fullUrl[1].params, { q: 'json tree', lang: 'zh-CN', city: '北京' });

  const jsonData = parseDataUri('data:application/json;base64,' + Buffer.from('{"name":"张三"}').toString('base64'));
  assert.deepEqual(jsonData, {
    kind: 'dataUri',
    mime: 'application/json',
    base64: true,
    byteLength: Buffer.byteLength('{"name":"张三"}'),
    text: '{"name":"张三"}',
    json: { name: '张三' },
  });
  const textData = parseDataUri('data:text/plain;charset=utf-8,Hello%20World%21');
  assert.deepEqual(textData, {
    kind: 'dataUri',
    mime: 'text/plain',
    base64: false,
    byteLength: 12,
    text: 'Hello World!',
  });
  const pngUri =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  assert.deepEqual(parseDataUri(pngUri), { kind: 'dataUri', mime: 'image/png', base64: true, byteLength: 70 });
  assert.deepEqual(parseDataUri('data:text/plain;base64,////'), {
    kind: 'dataUri',
    mime: 'text/plain',
    base64: true,
    byteLength: 3,
  });
  assert.equal(parseDataUri('data:text/plain;base64,***'), null);
  assert.equal(parseDataUri('data:text/plain,'), null);
  assert.equal(parseDataUri('not a data uri'), null);
  const dataUri = analyzeLiteral('data:application/json;base64,eyJoZWxsbyI6IndvcmxkIn0=', 1700000000000);
  assert.deepEqual(
    dataUri.map((entry) => entry.kind),
    ['dataUri'],
  );
  assert.deepEqual(dataUri[0].json, { hello: 'world' });
  assert.deepEqual(
    analyzeLiteral(pngUri, 1700000000000).map((entry) => entry.kind),
    ['dataUri'],
  );
});

test('timestamp and ISO parsing cover microsecond, nanosecond and compact forms', () => {
  assert.equal(parseTimestamp('1700000000123456').iso, '2023-11-14T22:13:20.123Z');
  assert.equal(parseTimestamp('1700000000123456').seconds, 1700000000);
  assert.equal(parseTimestamp('1700000000000000').ms, 1700000000000);
  assert.equal(parseTimestamp('1700000000123456789').iso, '2023-11-14T22:13:20.123Z');
  assert.equal(parseTimestamp(1700000000123456).iso, '2023-11-14T22:13:20.123Z');
  assert.equal(parseTimestamp(Number('1700000000123456789')), null);
  assert.equal(parseTimestamp('17000000001234567890'), null);
  assert.equal(parseTimestamp('170000000012'), null);
  assert.equal(parseTimestamp('9999999999999999999'), null);
  assert.equal(parseTimestamp('1234567890').iso, '2009-02-13T23:31:30.000Z');
  assert.equal(parseTimestamp('1234567890123456789').iso, '2009-02-13T23:31:30.123Z');

  assert.equal(parseIsoDate('20261219T142000+0800').iso, '2026-12-19T06:20:00.000Z');
  assert.equal(parseIsoDate('20261219T142000.123Z').iso, '2026-12-19T14:20:00.123Z');
  assert.equal(parseIsoDate('2026-12-19t14:20:00z').iso, '2026-12-19T14:20:00.000Z');
  assert.equal(parseIsoDate('2024-02-29').iso, '2024-02-29T00:00:00.000Z');
  assert.equal(parseIsoDate('2023-02-29'), null);
  assert.equal(parseIsoDate('2026-12-19T24:00:00Z'), null);
  assert.equal(parseIsoDate('2026-12-19T14:20:00+25:00'), null);
  assert.equal(parseIsoDate('20261219T1420'), null);

  const kinds = (value) => analyzeLiteral(value, 1700000000000).map((entry) => entry.kind);
  assert.deepEqual(kinds('1700000000123456'), ['timestamp']);
  assert.deepEqual(kinds(1700000000123456), ['timestamp']);
  assert.deepEqual(kinds('20261219T142000+0800'), ['isoDate']);
  assert.deepEqual(kinds('2026-12-19t14:20:00z'), ['isoDate']);
});

test('JWT analysis reports issued-at and not-before times', () => {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({ sub: 'demo', iat: 1700000000, nbf: 1700000000, exp: 2000000000 }),
  ).toString('base64url');
  const [jwt] = analyzeLiteral(header + '.' + payload + '.signature', 1797744000000);
  assert.equal(jwt.kind, 'jwt');
  assert.equal(jwt.issuedAt, '2023-11-14T22:13:20.000Z');
  assert.equal(jwt.notBefore, '2023-11-14T22:13:20.000Z');
  assert.equal(jwt.expiresAt, '2033-05-18T03:33:20.000Z');
  assert.equal(jwt.expired, false);
});

test('diffJson reports added, removed and changed values with viewer paths', () => {
  const left = { a: 1, b: [1, 2], c: { d: 'x', e: true }, 'k.e y': 1 };
  const right = { a: 2, b: [1, 3, 4], c: { d: 'x', f: null }, 'k.e y': 2 };
  const result = diffJson(left, right);
  assert.equal(result.ok, true);
  assert.deepEqual(result.counts, { added: 2, removed: 1, changed: 3, total: 6 });
  const byPath = new Map(result.changes.map((change) => [change.path, change]));
  assert.deepEqual(byPath.get('$.a'), { path: '$.a', type: 'changed', left: 1, right: 2 });
  assert.deepEqual(byPath.get('$.b[1]'), { path: '$.b[1]', type: 'changed', left: 2, right: 3 });
  assert.deepEqual(byPath.get('$.b[2]'), { path: '$.b[2]', type: 'added', right: 4 });
  assert.deepEqual(byPath.get('$.c.e'), { path: '$.c.e', type: 'removed', left: true });
  assert.deepEqual(byPath.get('$.c.f'), { path: '$.c.f', type: 'added', right: null });
  assert.deepEqual(byPath.get('$["k.e y"]'), { path: '$["k.e y"]', type: 'changed', left: 1, right: 2 });
  const identical = diffJson({ a: [1, { b: null }] }, { a: [1, { b: null }] });
  assert.equal(identical.changes.length, 0);
  assert.equal(identical.counts.total, 0);
  const typeChange = diffJson({ a: { b: 1 } }, { a: [1] });
  assert.deepEqual(typeChange.changes, [{ path: '$.a', type: 'changed', left: { b: 1 }, right: [1] }]);
  const rootChange = diffJson(1, 2);
  assert.deepEqual(rootChange.changes, [{ path: '$', type: 'changed', left: 1, right: 2 }]);
  const limited = diffJson({ a: 1, b: 2, c: 3 }, { a: 9, b: 9, c: 9 }, { limit: 2 });
  assert.equal(limited.changes.length, 2);
  assert.equal(limited.truncated, true);
});

test('sortJsonKeys canonicalizes object key order recursively without reordering arrays', () => {
  const value = { z: 1, a: [{ d: 4, b: 2 }, 3], m: null };
  const sorted = sortJsonKeys(value);
  assert.deepEqual(Object.keys(sorted), ['a', 'm', 'z']);
  assert.deepEqual(Object.keys(sorted.a[0]), ['b', 'd']);
  assert.deepEqual(sorted.a[0], { b: 2, d: 4 });
  assert.equal(sorted.a[1], 3);
  assert.deepEqual(formatJsonLines(sorted), formatJsonLines({ a: [{ b: 2, d: 4 }, 3], m: null, z: 1 }));
  assert.notDeepEqual(formatJsonLines(sortJsonKeys({ b: 2, a: 1 })), formatJsonLines(sortJsonKeys({ a: 2, b: 1 })));
});

test('tree helpers used by query/diff navigation stay compatible', () => {
  const parsed = parseJsonl('{"user":{"name":"a"}}\n{"user":{"name":"b"}}\n', false);
  const tree = buildTree(parsed.value);
  const path = nodePath(tree, tree.nodes[tree.nodes[tree.rootId].childIds[1]]);
  assert.equal(path, '[1]');
  const found = findNodeByPath(tree, '[1].user.name');
  assert.ok(found);
  assert.equal(tree.nodes[found].value, 'b');
});

test('query result paths rebase from a table scope onto the document root', () => {
  assert.equal(absoluteQueryPath('$'), '$');
  assert.equal(absoluteQueryPath('items'), '$.items');
  assert.equal(absoluteQueryPath('[0].tags'), '$[0].tags');
  assert.equal(absoluteQueryPath('$.items[0]'), '$.items[0]');
  assert.equal(rebaseQueryPath('$', '$[0].label'), '$[0].label');
  assert.equal(rebaseQueryPath('$.items[0].tags', '$'), '$.items[0].tags');
  assert.equal(rebaseQueryPath('$.items[0].tags', '$[1].label'), '$.items[0].tags[1].label');
  assert.equal(rebaseQueryPath('$[0].tags', '$[0].label'), '$[0].tags[0].label');

  const table = [{ label: 'x' }, { label: 'y' }];
  const result = evaluateJsonPath(table, '$[*].label');
  assert.deepEqual(
    result.matches.map((match) => ({ path: rebaseQueryPath('$.items[0].tags', match.path), value: match.value })),
    [
      { path: '$.items[0].tags[0].label', value: 'x' },
      { path: '$.items[0].tags[1].label', value: 'y' },
    ],
  );
});
