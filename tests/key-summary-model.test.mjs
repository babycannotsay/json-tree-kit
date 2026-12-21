import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTree, parseDocument } from '../src/models/tree-model.js';
import { BUILTIN_TEMPLATES } from '../src/models/key-summary-templates.js';
import {
  KEY_SUMMARY_FORMAT,
  allTemplates,
  buildExportPayload,
  canonicalPath,
  compileRule,
  deleteTemplateFromStore,
  evaluateKeySummary,
  fileKeyFromStorageKey,
  fileMeta,
  importIntoStore,
  normalizeRule,
  normalizeStore,
  parseImportPayload,
  resolveFileConfig,
} from '../src/models/key-summary-model.js';

function treeOf(value) {
  return buildTree(parseDocument(JSON.stringify(value), false).value);
}

function nodeByPath(tree, path) {
  return tree.nodes.find((node) => node.parentId >= 0 && canonicalPath(tree, node) === path);
}

test('canonicalPath adds the $ root and handles special keys', () => {
  const tree = treeOf({ 'a b': [{ x: 1 }], items: [1] });
  assert.equal(canonicalPath(tree, nodeByPath(tree, '$.items[0]')), '$.items[0]');
  assert.equal(canonicalPath(tree, nodeByPath(tree, '$["a b"]')), '$["a b"]');
  assert.equal(canonicalPath(tree, nodeByPath(tree, '$["a b"][0].x')), '$["a b"][0].x');
});

test('built-in templates all compile and cover the default template', () => {
  assert.ok(BUILTIN_TEMPLATES.length >= 4);
  for (const template of BUILTIN_TEMPLATES) {
    for (const rule of template.rules) {
      assert.equal(compileRule(rule).error, '', template.id + ' / ' + rule.id);
    }
  }
  const store = normalizeStore(null);
  assert.equal(allTemplates(store).filter((template) => template.builtin).length, BUILTIN_TEMPLATES.length);
});

test('normalizeStore skips built-in ids, dedupes user ids and keeps file rules', () => {
  const store = normalizeStore({
    templates: [
      { id: 'builtin-common', name: 'Spoof', rules: [{ pattern: 'x' }] },
      { id: 'u1', name: 'A', rules: [{ label: 'X', pattern: 'x' }] },
      { id: 'u1', name: 'B', rules: [{ label: 'Y', pattern: 'y' }] },
    ],
    files: {
      'a.json': { templateId: 'u1', rules: [{ pattern: 'z', enabled: false }] },
      bad: null,
    },
  });
  assert.deepEqual(
    store.templates.map((template) => template.id),
    ['u1', 'user-1'],
  );
  assert.equal(store.templates[1].name, 'B');
  assert.equal(store.files['a.json'].templateId, 'u1');
  assert.equal(store.files['a.json'].rules[0].pattern, 'z');
  assert.equal(store.files['a.json'].rules[0].enabled, false);
  assert.equal(store.files.bad, undefined);
});

test('built-in templates can be deleted, filtered out, restored and keep deletion across import', () => {
  const store = normalizeStore({
    templates: [],
    files: {
      'a.json': { templateId: 'builtin-common' },
    },
    deletedBuiltins: ['builtin-common', 'nope', 'builtin-common'],
  });
  assert.deepEqual(store.deletedBuiltins, ['builtin-common']);
  const ids = allTemplates(store).map((template) => template.id);
  assert.equal(ids.includes('builtin-common'), false);
  assert.equal(ids.length, BUILTIN_TEMPLATES.length - 1);
  const resolved = resolveFileConfig(store, 'a.json', fileMeta('a.json', treeOf({ foo: 'bar' })));
  assert.equal(resolved.explicitTemplateId, '');
  assert.notEqual(resolved.template && resolved.template.id, 'builtin-common');

  const deletedBuiltin = deleteTemplateFromStore(
    normalizeStore({ templates: [], files: { 'a.json': { templateId: 'builtin-api' } } }),
    'builtin-api',
  );
  assert.equal(deletedBuiltin.ok, true);
  assert.deepEqual(deletedBuiltin.store.deletedBuiltins, ['builtin-api']);
  assert.equal(
    allTemplates(deletedBuiltin.store).some((template) => template.id === 'builtin-api'),
    false,
  );
  assert.equal(deletedBuiltin.store.files['a.json'], undefined);

  const deletedUser = deleteTemplateFromStore(
    {
      templates: [{ id: 'user-1', name: 'A', rules: [{ pattern: 'x' }] }],
      files: { 'b.json': { templateId: 'user-1', rules: [{ pattern: 'y' }] } },
      deletedBuiltins: ['builtin-common'],
    },
    'user-1',
  );
  assert.equal(deletedUser.ok, true);
  assert.equal(deletedUser.store.templates.length, 0);
  assert.equal(deletedUser.store.files['b.json'].templateId, undefined);
  assert.equal(deletedUser.store.files['b.json'].rules.length, 1);
  assert.deepEqual(deletedUser.store.deletedBuiltins, ['builtin-common']);
  assert.equal(deleteTemplateFromStore(normalizeStore(null), 'missing').ok, false);

  const imported = importIntoStore(store, JSON.stringify({ name: 'X', rules: [{ pattern: 'x' }] }));
  assert.equal(imported.ok, true);
  assert.deepEqual(imported.store.deletedBuiltins, ['builtin-common']);
  assert.equal(
    allTemplates(normalizeStore({ templates: [], files: {}, deletedBuiltins: [] })).some(
      (template) => template.id === 'builtin-common',
    ),
    true,
  );
});

test('normalizeRule accepts legacy regex field and defaults to enabled path full match', () => {
  const rule = normalizeRule({ regex: 'price', label: '价格' });
  assert.equal(rule.pattern, 'price');
  assert.equal(rule.target, 'path');
  assert.equal(rule.mode, 'full');
  assert.equal(rule.enabled, true);
  assert.equal(normalizeRule({ id: 'keep', pattern: 'x' }).id, 'keep');
});

test('evaluateKeySummary matches paths, keys, modes and skips invalid/disabled rules', () => {
  const tree = treeOf({
    items: [
      { price: 10, name: 'a' },
      { price: 20, name: 'b' },
      { price: 30, name: 'c' },
    ],
    secret: 'hide',
  });
  const rules = [
    {
      id: 'price-path',
      label: '价格',
      pattern: '^\\$\\.items\\[\\d+\\]\\.price$',
      target: 'path',
      mode: 'full',
      enabled: true,
    },
    { id: 'name-key', label: '名称', pattern: 'name', target: 'key', mode: 'full', enabled: true },
    { id: 'secret-contains', label: '密文', pattern: 'secret', target: 'path', mode: 'contains', enabled: true },
    { id: 'bad', label: '坏规则', pattern: '[', target: 'path', mode: 'full', enabled: true },
    { id: 'off', label: '停用', pattern: '.*', target: 'path', mode: 'full', enabled: false },
  ];
  const result = evaluateKeySummary(tree, rules);
  assert.equal(result.invalid.length, 1);
  assert.equal(result.invalid[0].ruleId, 'bad');
  assert.deepEqual(
    result.groups.map((group) => group.ruleId),
    ['price-path', 'name-key', 'secret-contains'],
  );
  const price = result.groups[0];
  assert.equal(price.total, 3);
  assert.deepEqual(
    price.hits.map((hit) => hit.path),
    ['$.items[0].price', '$.items[1].price', '$.items[2].price'],
  );
  assert.deepEqual(
    price.hits.map((hit) => hit.preview),
    ['10', '20', '30'],
  );
  assert.equal(price.projection.path, '$.items');
  assert.deepEqual(price.projection.value, [10, 20, 30]);
  assert.equal(result.totalHits, 7);
  assert.equal(result.truncated, false);

  const contains = evaluateKeySummary(tree, [
    { label: 'p', pattern: 'price', target: 'path', mode: 'full', enabled: true },
  ]);
  assert.equal(contains.totalHits, 0);
  const containsMode = evaluateKeySummary(tree, [
    { label: 'p', pattern: 'price', target: 'path', mode: 'contains', enabled: true },
  ]);
  assert.equal(containsMode.totalHits, 3);
});

test('evaluateKeySummary limits hits per group but keeps totals', () => {
  const tree = treeOf({ items: [{ price: 1 }, { price: 2 }, { price: 3 }] });
  const result = evaluateKeySummary(
    tree,
    [{ id: 'p', label: '价格', pattern: 'price', target: 'key', mode: 'full', enabled: true }],
    { maxHits: 2 },
  );
  assert.equal(result.groups[0].total, 3);
  assert.equal(result.groups[0].hits.length, 2);
  assert.deepEqual(result.groups[0].projection.value, [1, 2]);
  assert.equal(result.truncated, true);
  assert.equal(result.totalHits, 3);
});

test('path expressions support relative and $ roots, multi-select, wildcards and field order', () => {
  const tree = treeOf({
    analysis: { exact_five_arms_present: true, all_context_contracts_passed: true, extra: 1 },
    items: [
      { price: 10, size: 'S' },
      { price: 20, size: 'M' },
    ],
    a: { x: 1 },
    b: { y: 2 },
    keep: { nested: { z: 3, w: 4 } },
  });
  const rule = (pattern) => ({
    label: pattern,
    pattern,
    syntax: 'path',
    target: 'path',
    mode: 'full',
    enabled: true,
  });
  assert.equal(compileRule(rule('analysis.[exact_five_arms_present,all_context_contracts_passed]')).error, '');
  assert.equal(compileRule(rule('$.analysis.[exact_five_arms_present,all_context_contracts_passed]')).error, '');
  assert.notEqual(compileRule(rule('analysis.[a,b')).error, '');
  assert.notEqual(compileRule(rule('$')).error, '');

  const relative = evaluateKeySummary(tree, [
    rule('analysis.[all_context_contracts_passed,missing,exact_five_arms_present]'),
  ]);
  assert.equal(relative.invalid.length, 0);
  assert.equal(relative.groups[0].syntax, 'path');
  assert.equal(relative.groups[0].total, 2);
  assert.deepEqual(
    relative.groups[0].hits.map((hit) => hit.path),
    ['$.analysis.all_context_contracts_passed', '$.analysis.exact_five_arms_present'],
  );
  assert.equal(relative.groups[0].projection.path, '$.analysis');
  assert.deepEqual(relative.groups[0].projection.value, {
    all_context_contracts_passed: true,
    exact_five_arms_present: true,
  });
  assert.deepEqual(Object.keys(relative.groups[0].projection.value), [
    'all_context_contracts_passed',
    'exact_five_arms_present',
  ]);

  const absolute = evaluateKeySummary(tree, [
    rule('$.analysis.[exact_five_arms_present,all_context_contracts_passed]'),
  ]);
  assert.equal(absolute.groups[0].total, 2);
  assert.equal(absolute.groups[0].projection.path, '$.analysis');
  assert.deepEqual(Object.keys(absolute.groups[0].projection.value), [
    'exact_five_arms_present',
    'all_context_contracts_passed',
  ]);

  const prices = evaluateKeySummary(tree, [rule('items[*].price')]);
  assert.equal(prices.groups[0].total, 2);
  assert.equal(prices.groups[0].projection.path, '$.items');
  assert.deepEqual(prices.groups[0].projection.value, [10, 20]);

  const objects = evaluateKeySummary(tree, [rule('items[*].[price,size]')]);
  assert.deepEqual(objects.groups[0].projection.value, [
    { price: 10, size: 'S' },
    { price: 20, size: 'M' },
  ]);
  assert.deepEqual(Object.keys(objects.groups[0].projection.value[0]), ['price', 'size']);

  const singleObject = evaluateKeySummary(tree, [rule('items[0].[price,size]')]);
  assert.equal(singleObject.groups[0].projection.path, '$.items[0]');
  assert.deepEqual(singleObject.groups[0].projection.value, { price: 10, size: 'S' });

  const indexList = evaluateKeySummary(tree, [rule('items[0,1].[price,size]')]);
  assert.equal(indexList.groups[0].projection.path, '$.items');
  assert.deepEqual(indexList.groups[0].projection.value, [
    { price: 10, size: 'S' },
    { price: 20, size: 'M' },
  ]);

  const upward = evaluateKeySummary(tree, [rule('*.[x,y]')]);
  assert.equal(upward.groups[0].projection.path, '$');
  assert.deepEqual(upward.groups[0].projection.value, { a: { x: 1 }, b: { y: 2 } });

  const full = evaluateKeySummary(tree, [rule('keep.nested')]);
  assert.equal(full.groups[0].projection.path, '$.keep.nested');
  assert.deepEqual(full.groups[0].projection.value, { z: 3, w: 4 });

  const invalidPath = evaluateKeySummary(tree, [rule('analysis.[a,b')]);
  assert.equal(invalidPath.invalid.length, 1);
});

test('path syntax survives normalize, export and import', () => {
  const rule = normalizeRule({ label: '路径', pattern: 'analysis.[a,b]', syntax: 'path' });
  assert.equal(rule.syntax, 'path');
  assert.equal(normalizeRule({ pattern: 'price' }).syntax, 'regex');
  const exported = buildExportPayload(normalizeStore(null), '路径模板', [rule]);
  assert.equal(exported.templates[0].rules[0].syntax, 'path');
  const imported = importIntoStore(normalizeStore(null), JSON.stringify(exported));
  assert.equal(imported.ok, true);
  assert.equal(imported.imported[0].rules[0].syntax, 'path');
});

test('evaluateKeySummary previews containers and truncates long strings', () => {
  const tree = treeOf({ meta: { label: { a: 1 } }, text: 'x'.repeat(200) });
  const result = evaluateKeySummary(tree, [
    { label: '对象', pattern: 'label', target: 'key', mode: 'full', enabled: true },
    { label: '文本', pattern: 'text', target: 'key', mode: 'full', enabled: true },
  ]);
  assert.deepEqual(result.groups[0].hits[0].preview, null);
  assert.equal(result.groups[0].hits[0].kind, 'object');
  assert.equal(result.groups[0].hits[0].childCount, 1);
  assert.ok(result.groups[1].hits[0].preview.length <= 120);
  assert.ok(result.groups[1].hits[0].preview.endsWith('…'));
});

test('auto templates match by structure and file name, explicit rules override', () => {
  const apiTree = treeOf({ code: 0, message: 'ok', data: { items: [{ id: 1 }] }, total: 1 });
  const apiMeta = fileMeta('D:/tmp/api.json', apiTree);
  const common = normalizeStore(null);
  assert.equal(resolveFileConfig(common, 'D:/tmp/api.json', apiMeta).template.id, 'builtin-api');

  const listTree = treeOf([{ name: 'a' }, { name: 'b' }]);
  assert.equal(resolveFileConfig(common, 'list.json', fileMeta('list.json', listTree)).template.id, 'builtin-list');

  const configTree = treeOf({ name: 'x', version: '1.0.0', scripts: { build: 'node a.js' }, port: 3000 });
  assert.equal(
    resolveFileConfig(common, 'package.json', fileMeta('package.json', configTree)).template.id,
    'builtin-config',
  );
  assert.equal(
    resolveFileConfig(common, 'tsconfig.json', fileMeta('tsconfig.json', configTree)).template.id,
    'builtin-config',
  );

  const plainTree = treeOf({ foo: 'bar', baz: 1 });
  assert.equal(
    resolveFileConfig(common, 'plain.json', fileMeta('plain.json', plainTree)).template.id,
    'builtin-common',
  );

  const explicit = resolveFileConfig(
    { templates: [], files: { 'plain.json': { templateId: 'builtin-list' } } },
    'plain.json',
    fileMeta('plain.json', plainTree),
  );
  assert.equal(explicit.template.id, 'builtin-list');
  assert.equal(explicit.custom, false);
  assert.equal(explicit.explicitTemplateId, 'builtin-list');

  const customRules = [{ id: 'r1', label: '自定义', pattern: 'baz', target: 'key', mode: 'full', enabled: true }];
  const custom = resolveFileConfig(
    { templates: [], files: { 'plain.json': { templateId: 'builtin-config', rules: customRules } } },
    'plain.json',
    fileMeta('plain.json', plainTree),
  );
  assert.equal(custom.custom, true);
  assert.deepEqual(custom.rules, customRules);
  assert.equal(custom.template.id, 'builtin-config');

  const stale = resolveFileConfig(
    { templates: [], files: { 'plain.json': { templateId: 'missing' } } },
    'plain.json',
    fileMeta('plain.json', plainTree),
  );
  assert.equal(stale.template.id, 'builtin-common');
  assert.equal(stale.explicitTemplateId, '');
  assert.equal(stale.autoMatched, true);
});

test('fileKeyFromStorageKey strips the shared prefix', () => {
  assert.equal(fileKeyFromStorageKey('json-tree-kit:D:/tmp/a.json'), 'D:/tmp/a.json');
  assert.equal(fileKeyFromStorageKey(''), 'untitled');
  assert.equal(fileKeyFromStorageKey('json-tree-kit:'), 'untitled');
});

test('export and import round-trip user templates and current rules', () => {
  const store = normalizeStore({
    templates: [
      {
        id: 'u1',
        name: '已有模板',
        match: { rootKeys: ['orders'] },
        rules: [{ label: '订单号', pattern: 'orderId', target: 'key' }],
      },
    ],
    files: {},
  });
  const currentRules = [{ label: '价格', pattern: 'price', target: 'key', mode: 'full', enabled: true }];
  const payload = buildExportPayload(store, '价格模板', currentRules);
  assert.equal(payload.format, KEY_SUMMARY_FORMAT);
  assert.equal(payload.version, 1);
  assert.deepEqual(
    payload.templates.map((template) => template.name),
    ['已有模板', '价格模板'],
  );
  assert.equal(payload.templates[1].rules[0].id, undefined);
  assert.equal(payload.templates[1].rules[0].pattern, 'price');

  const text = JSON.stringify(payload);
  const parsed = parseImportPayload(text);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.templates.length, 2);

  const first = importIntoStore(normalizeStore(null), text);
  assert.equal(first.ok, true);
  assert.equal(first.imported.length, 2);
  assert.equal(first.imported[0].id, 'user-1');
  assert.equal(first.imported[1].id, 'user-2');
  assert.equal(first.imported[0].builtin, false);

  const second = importIntoStore(first.store, text);
  assert.equal(second.ok, true);
  assert.equal(second.imported.length, 0);
  assert.equal(second.skipped, 2);
  assert.equal(second.store.templates.length, 2);
});

test('import handles arrays, single templates, name collisions and invalid input', () => {
  const arrayImport = importIntoStore(
    normalizeStore(null),
    JSON.stringify([{ name: '模板', rules: [{ pattern: 'a' }] }]),
  );
  assert.equal(arrayImport.ok, true);
  assert.equal(arrayImport.imported.length, 1);

  const single = importIntoStore(arrayImport.store, JSON.stringify({ name: '模板', rules: [{ pattern: 'b' }] }));
  assert.equal(single.ok, true);
  assert.equal(single.imported[0].name, '模板 (2)');

  assert.equal(importIntoStore(normalizeStore(null), '{bad').error, 'invalid-json');
  assert.equal(parseImportPayload({ format: 'other', templates: [] }).error, 'unsupported-format');
  assert.equal(parseImportPayload({ templates: [{ name: 'x' }] }).error, 'no-templates');
  assert.equal(parseImportPayload(null).error, 'invalid-format');
  assert.equal(importIntoStore(normalizeStore(null), '[]').ok, false);
});

test('buildExportPayload does not duplicate the current rules', () => {
  const store = normalizeStore({
    templates: [
      {
        id: 'u1',
        name: '同规则',
        rules: [{ label: '价格', pattern: 'price', target: 'key', mode: 'full', enabled: true }],
      },
    ],
    files: {},
  });
  const payload = buildExportPayload(store, '新名字', [
    { label: '价格', pattern: 'price', target: 'key', mode: 'full', enabled: true },
  ]);
  assert.equal(payload.templates.length, 1);
  assert.equal(payload.templates[0].name, '同规则');
  assert.equal(payload.templates[0].rules[0].pattern, 'price');
});

function pathRule(pattern) {
  return { label: pattern, pattern, syntax: 'path', target: 'path', mode: 'full', enabled: true };
}

test('path expressions support grouped alternatives with different depths and a shared suffix', () => {
  const tree = treeOf({
    wrap: { deep: { bill: { id: 1, type: 'A', extra: 9 } } },
    bill: { id: 2, type: 'B', extra: 9 },
    list: [{ wrap: { deep: { bill: { id: 3, type: 'C' } } } }, { bill: { id: 4, type: 'D' } }, { other: { id: 5 } }],
    directOnly: { id: 6, type: 'F' },
  });

  const both = evaluateKeySummary(tree, [pathRule('(wrap.deep.bill|bill).[id,type]')]);
  assert.equal(both.invalid.length, 0);
  assert.equal(both.groups[0].syntax, 'path');
  assert.equal(both.groups[0].total, 4);
  assert.deepEqual(
    both.groups[0].hits.map((hit) => hit.path),
    ['$.wrap.deep.bill.id', '$.wrap.deep.bill.type', '$.bill.id', '$.bill.type'],
  );
  assert.equal(both.groups[0].projection.path, '$');
  assert.deepEqual(both.groups[0].projection.value, {
    wrap: { deep: { bill: { id: 1, type: 'A' } } },
    bill: { id: 2, type: 'B' },
  });

  const perItem = evaluateKeySummary(tree, [pathRule('list[*].(wrap.deep.bill|bill).id')]);
  assert.equal(perItem.groups[0].total, 2);
  assert.deepEqual(
    perItem.groups[0].hits.map((hit) => hit.path),
    ['$.list[0].wrap.deep.bill.id', '$.list[1].bill.id'],
  );
  assert.deepEqual(perItem.groups[0].projection.value, [3, 4]);

  const leafGroup = evaluateKeySummary(tree, [pathRule('(wrap.deep.bill.id|directOnly.id)')]);
  assert.deepEqual(
    leafGroup.groups[0].hits.map((hit) => hit.path),
    ['$.wrap.deep.bill.id', '$.directOnly.id'],
  );
  assert.deepEqual(leafGroup.groups[0].projection.value, [1, 6]);
  assert.equal(leafGroup.groups[0].projection.path, '$');
});

test('path expressions support comma multi-select and nested paths inside brackets', () => {
  const tree = treeOf({
    rows: [
      { meta: { title: 't1', owner: { name: 'n1', age: 30 } }, price: 10 },
      { meta: { title: 't2', owner: { name: 'n2', age: 40 } }, price: 20 },
      { price: 30 },
    ],
  });

  const nested = evaluateKeySummary(tree, [pathRule('rows[*].[meta.[title,owner.name],price]')]);
  assert.equal(nested.invalid.length, 0);
  assert.equal(nested.groups[0].total, 7);
  assert.deepEqual(
    nested.groups[0].hits.map((hit) => hit.path),
    [
      '$.rows[0].meta.title',
      '$.rows[0].meta.owner.name',
      '$.rows[0].price',
      '$.rows[1].meta.title',
      '$.rows[1].meta.owner.name',
      '$.rows[1].price',
      '$.rows[2].price',
    ],
  );
  assert.equal(nested.groups[0].projection.path, '$.rows');
  assert.deepEqual(nested.groups[0].projection.value, [
    { meta: { title: 't1', owner: { name: 'n1' } }, price: 10 },
    { meta: { title: 't2', owner: { name: 'n2' } }, price: 20 },
    { price: 30 },
  ]);

  const mixed = evaluateKeySummary(tree, [pathRule('rows[1].[meta.title,price,meta.owner.age]')]);
  assert.deepEqual(
    mixed.groups[0].hits.map((hit) => hit.path),
    ['$.rows[1].meta.title', '$.rows[1].price', '$.rows[1].meta.owner.age'],
  );
  assert.deepEqual(mixed.groups[0].projection.value, {
    meta: { title: 't2', owner: { age: 40 } },
    price: 20,
  });

  const groupedBracket = evaluateKeySummary(tree, [pathRule('rows[0].[(meta|price).title,price]')]);
  assert.equal(groupedBracket.invalid.length, 0);
  assert.deepEqual(
    groupedBracket.groups[0].hits.map((hit) => hit.path),
    ['$.rows[0].meta.title', '$.rows[0].price'],
  );
});

test('path expressions deduplicate alternatives and support quoted keys', () => {
  const tree = treeOf({
    'a,b': { 'x|y': 1, 'p.q': { r: 2 } },
    rows: [{ k: 1 }, { k: 2 }],
  });

  const quoted = evaluateKeySummary(tree, [pathRule('["a,b"].["x|y","p.q".r]')]);
  assert.equal(quoted.invalid.length, 0);
  assert.deepEqual(
    quoted.groups[0].hits.map((hit) => hit.path),
    ['$["a,b"]["x|y"]', '$["a,b"]["p.q"].r'],
  );
  assert.deepEqual(quoted.groups[0].projection.value, { 'x|y': 1, 'p.q': { r: 2 } });

  const duplicated = evaluateKeySummary(tree, [pathRule('(rows[*].k|rows[*].k)')]);
  assert.equal(duplicated.groups[0].total, 2);
  assert.deepEqual(
    duplicated.groups[0].hits.map((hit) => hit.path),
    ['$.rows[0].k', '$.rows[1].k'],
  );
  assert.deepEqual(duplicated.groups[0].projection.value, [1, 2]);

  const overlapping = evaluateKeySummary(tree, [pathRule('(rows[*]|rows[*].k)')]);
  assert.equal(overlapping.groups[0].total, 4);
  assert.deepEqual(overlapping.groups[0].projection.value, [{ k: 1 }, { k: 2 }]);
});

test('single leaf fields project to value arrays while multiple fields keep object shape', () => {
  const tree = treeOf({
    businessConfigDTO: {
      typInfSnapList: [
        { expNam: '住宿费', expCode: 'HOTEL', extra: { deep: true } },
        { expNam: '交通费', expCode: 'TRAVEL' },
      ],
    },
    items: [
      { price: 10, name: 'pen', meta: { tag: 'x' } },
      { price: 20, name: 'book', meta: { tag: 'y' } },
    ],
  });

  const names = evaluateKeySummary(tree, [
    pathRule('(businessConfigDTO|body.businessConfigDTO).typInfSnapList[*].expNam'),
  ]);
  assert.equal(names.invalid.length, 0);
  assert.equal(names.groups[0].total, 2);
  assert.equal(names.groups[0].projection.path, '$.businessConfigDTO.typInfSnapList');
  assert.deepEqual(names.groups[0].projection.value, ['住宿费', '交通费']);

  const fields = evaluateKeySummary(tree, [pathRule('businessConfigDTO.typInfSnapList[*].[expNam,expCode]')]);
  assert.equal(fields.invalid.length, 0);
  assert.equal(fields.groups[0].total, 4);
  assert.equal(fields.groups[0].projection.path, '$.businessConfigDTO.typInfSnapList');
  assert.deepEqual(fields.groups[0].projection.value, [
    { expNam: '住宿费', expCode: 'HOTEL' },
    { expNam: '交通费', expCode: 'TRAVEL' },
  ]);

  const nested = evaluateKeySummary(tree, [pathRule('items[*].meta.tag')]);
  assert.deepEqual(nested.groups[0].projection.value, ['x', 'y']);
  assert.equal(nested.groups[0].projection.path, '$.items');

  const regexPrice = evaluateKeySummary(tree, [
    { label: '价格', pattern: 'price', target: 'key', mode: 'full', enabled: true },
  ]);
  assert.deepEqual(regexPrice.groups[0].projection.value, [10, 20]);
  assert.equal(regexPrice.groups[0].projection.path, '$.items');

  const regexFields = evaluateKeySummary(tree, [
    { label: '字段', pattern: 'price|name', target: 'key', mode: 'full', enabled: true },
  ]);
  assert.deepEqual(regexFields.groups[0].projection.value, [
    { price: 10, name: 'pen' },
    { price: 20, name: 'book' },
  ]);
});

test('path expressions reject malformed grouping and separators', () => {
  const tree = treeOf({ a: { b: 1 } });
  const malformed = [
    '(a|b',
    '((a|b)',
    '(a|)',
    '(|a)',
    '()',
    'a.(b|)',
    'a..b',
    'a.',
    '[]',
    '[a,]',
    '[,a]',
    '[a|]',
    '[a|b]',
    'a.[x|y]',
    '[a,b|c]',
    '(a,b)',
    'a.(b,c)',
    'a.[b',
    'a)',
    '$',
    '$.',
    '(a|b))',
    '"unclosed',
  ];
  for (const pattern of malformed) {
    assert.notEqual(compileRule(pathRule(pattern)).error, '', pattern);
    const result = evaluateKeySummary(tree, [pathRule(pattern)]);
    assert.equal(result.invalid.length, 1, pattern);
    assert.equal(result.groups.length, 0, pattern);
  }
  assert.match(compileRule(pathRule('a.[b|c]')).error, /commas inside/);
  assert.match(compileRule(pathRule('a.(b,c)')).error, /| inside/);
  for (const pattern of ['(a)', '(a|b)', '[a,b]', '$[0]', '$["a"]', '"a"', 'a(b|c)']) {
    assert.equal(compileRule(pathRule(pattern)).error, '', pattern);
  }
});

test('converted Zipkin response paths compile and nested projections resolve', () => {
  // [number] is spelled [*] and the rule-list semicolon typo is corrected to a comma.
  const zipkinPaths = [
    'values.TripReimburseExpense.value.expenseList[*].values.TripExpParticipantList.value[*].empNumber',
    '(businessDataDTO.expBillInsDto|expBillInsDto).[eventType,aplSeqId,expTotalCnt,billComNam,aplNam,wrNam,wrSeqId,comId,billId,eventNam,firstApplyTim]',
    '(body.values.TripReimburseExpense.value.expenseList[*].businessDataDTO.expBodyInsDto|values.TripReimburseExpense.value.expenseList[*].businessDataDTO.expBodyInsDto|expBodyInsDtoList[*]).[crtMode,expenseTotalAmountDTO,currencyCode,rate,systemRate,originalCurrencyReimAmt,taxPriceSeparationType,taxAutoSeparationState,expTypeVersion,billBodySeqId,taxFreeAmount,belongDstntFromUser,payCity,trainCabin,taxAmount,expNam,relApplyBillId,dstntIndex,expSeqId,taxInvoiceReimType,expRuleSeqId,reimAmt,certificate.invoiceCloudCertificates[*].[buyerName,invoiceAmount,reimTaxAmount],certificate.bizCardCertificates,endTim,bgnTim,wrTim]',
    '(values.TripReimburseExpense.value.subsidyExpenseList[*].businessDataDTO.expBodyInsDto|subsidyList[*]|subsidyExpenseList[*].businessDataDTO.expBodyInsDto).[crtMode,billBodySeqId,expNam,currencyCode,originalCurrencyReimAmt,reimAmt,certificate,dstntIndex,ssdCclTyp,taxAmount,taxFreeAmount,subsidyCount,policySeqId,dstntSeqId]',
    '(businessDataDTO.billFurtherData|billFurtherData).expenseFurtherData',
    '(businessConfigDTO|body.businessConfigDTO).typInfSnapList[*].expNam',
    '(values.TripReimburseExpense.value.expenseList[*].businessDataDTO.expBodyInsDto|expBodyInsDtoList[*]).certificate.invoiceCloudCertificates[*].[invoiceAmount,invoiceNumber,invoiceCode,reimAmount,zcafAmt,taxRate,deductByException,invoiceType,trafficAmount,selectedInvoiceDetailArray]',
    'values.TripReimburseExpense.value.expenseList[*].[businessDataDTO.expBodyInsDto.[expNam,belongDstntFromUser],values]',
    'businessConfigDTO.formSchema.body[*].[name,required,key,code]',
    '(values.TripTravelInfo.value.dstntList|dstntList).[departDat,arriveDat,seqId]',
    '(businessConfigDTO.eventRuleConfigDto.travelReimEventTypeRuleConfig|businessConfigDTO.eventRuleConfigDto.commonReimEventTypeRuleConfig).[chooseTimeRangeType]',
    'values.TripReimburseExpense.value.expenseList[*].values.TripExpReimAmount',
    '([*]|data[*]).(expTypInfList[*]|expType).[expSeqId,expNam]',
    'subsidyList[*].expenseDetailList[*].hasModify',
    '(values.TripReimburseExpense.value.subsidyExpenseList[*]|subsidyList[*]).businessDataDTO.expBodyInsDto.expenseDetailList[*].amount',
  ];
  for (const pattern of zipkinPaths) {
    assert.equal(compileRule(pathRule(pattern)).error, '', pattern);
  }

  const valuesTree = treeOf({
    values: {
      TripReimburseExpense: {
        value: {
          expenseList: [
            {
              businessDataDTO: { expBodyInsDto: { expNam: '差旅费', belongDstntFromUser: false } },
              values: { TripExpReimAmount: 100, ignored: 1 },
            },
            {
              businessDataDTO: { expBodyInsDto: { expNam: '餐费', belongDstntFromUser: true } },
              values: { TripExpReimAmount: 50 },
            },
          ],
        },
      },
    },
  });
  const values = evaluateKeySummary(valuesTree, [pathRule(zipkinPaths[7])]);
  assert.equal(values.invalid.length, 0);
  assert.equal(values.groups[0].total, 6);
  assert.deepEqual(
    values.groups[0].hits.map((hit) => hit.path),
    [
      '$.values.TripReimburseExpense.value.expenseList[0].businessDataDTO.expBodyInsDto.expNam',
      '$.values.TripReimburseExpense.value.expenseList[0].businessDataDTO.expBodyInsDto.belongDstntFromUser',
      '$.values.TripReimburseExpense.value.expenseList[0].values',
      '$.values.TripReimburseExpense.value.expenseList[1].businessDataDTO.expBodyInsDto.expNam',
      '$.values.TripReimburseExpense.value.expenseList[1].businessDataDTO.expBodyInsDto.belongDstntFromUser',
      '$.values.TripReimburseExpense.value.expenseList[1].values',
    ],
  );
  assert.equal(values.groups[0].projection.path, '$.values.TripReimburseExpense.value.expenseList');
  assert.deepEqual(values.groups[0].projection.value, [
    {
      businessDataDTO: { expBodyInsDto: { expNam: '差旅费', belongDstntFromUser: false } },
      values: { TripExpReimAmount: 100, ignored: 1 },
    },
    {
      businessDataDTO: { expBodyInsDto: { expNam: '餐费', belongDstntFromUser: true } },
      values: { TripExpReimAmount: 50 },
    },
  ]);

  const invoiceTree = treeOf({
    body: {
      values: {
        TripReimburseExpense: {
          value: {
            expenseList: [
              {
                businessDataDTO: {
                  expBodyInsDto: {
                    expNam: '差旅费',
                    reimAmt: 100,
                    certificate: {
                      invoiceCloudCertificates: [
                        { buyerName: 'A公司', invoiceAmount: 10, reimTaxAmount: 1, ignored: true },
                        { buyerName: 'B公司', invoiceAmount: 20, reimTaxAmount: 2 },
                      ],
                    },
                  },
                },
              },
              { values: 'keep' },
            ],
          },
        },
      },
    },
  });
  const fees = evaluateKeySummary(invoiceTree, [pathRule(zipkinPaths[2])]);
  assert.equal(fees.invalid.length, 0);
  assert.equal(fees.groups[0].total, 8);
  assert.equal(
    fees.groups[0].projection.path,
    '$.body.values.TripReimburseExpense.value.expenseList[0].businessDataDTO.expBodyInsDto',
  );
  assert.deepEqual(fees.groups[0].projection.value, {
    expNam: '差旅费',
    reimAmt: 100,
    certificate: {
      invoiceCloudCertificates: [
        { buyerName: 'A公司', invoiceAmount: 10, reimTaxAmount: 1 },
        { buyerName: 'B公司', invoiceAmount: 20, reimTaxAmount: 2 },
      ],
    },
  });
});
