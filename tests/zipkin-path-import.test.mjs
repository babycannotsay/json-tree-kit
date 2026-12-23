import test from 'node:test';
import assert from 'node:assert/strict';
import { convertZipkinPath, templateFromImportData, zipkinConfigToTemplate } from '../src/models/zipkin-path-import.js';

test('convertZipkinPath maps [number] wildcards and keeps plain keys', () => {
  const result = convertZipkinPath(
    'values.TripReimburseExpense.value.expenseList[number].values.TripExpParticipantList.value[number].empNumber',
  );
  assert.deepEqual(result, {
    ok: true,
    paths: ['$.values.TripReimburseExpense.value.expenseList[*].values.TripExpParticipantList.value[*].empNumber'],
  });
});

test('convertZipkinPath expands alternatives and keeps sibling key lists as one JSONPath union', () => {
  const result = convertZipkinPath('(businessDataDTO.expBillInsDto|expBillInsDto).[eventType,aplSeqId]', {
    root: '$.data',
  });
  assert.deepEqual(result.paths, [
    '$.data.businessDataDTO.expBillInsDto["eventType","aplSeqId"]',
    '$.data.expBillInsDto["eventType","aplSeqId"]',
  ]);
});

test('convertZipkinPath splits nested bracket selections into additional JSONPath branches', () => {
  const result = convertZipkinPath(
    'values.TripReimburseExpense.value.expenseList[number].[businessDataDTO.expBodyInsDto.[expNam;belongDstntFromUser],values]',
    { root: '$.data' },
  );
  assert.deepEqual(result.paths, [
    '$.data.values.TripReimburseExpense.value.expenseList[*].values',
    '$.data.values.TripReimburseExpense.value.expenseList[*].businessDataDTO.expBodyInsDto["expNam","belongDstntFromUser"]',
  ]);
});

test('convertZipkinPath supports groups at the start of a path and semicolon field lists', () => {
  const branches = convertZipkinPath('([number]|data[number]).(expTypInfList[number]|expType).[expSeqId,expNam]', {
    root: '$.data',
  });
  assert.deepEqual(branches.paths, [
    '$.data[*].expTypInfList[*]["expSeqId","expNam"]',
    '$.data[*].expType["expSeqId","expNam"]',
    '$.data.data[*].expTypInfList[*]["expSeqId","expNam"]',
    '$.data.data[*].expType["expSeqId","expNam"]',
  ]);
  const form = convertZipkinPath('businessConfigDTO.formSchema.body[number].[name,required;key,code]', {
    root: '$.data',
  });
  assert.deepEqual(form.paths, ['$.data.businessConfigDTO.formSchema.body[*]["name","required","key","code"]']);
});

test('convertZipkinPath reports empty, malformed and already-JSONPath input instead of guessing', () => {
  assert.deepEqual(convertZipkinPath(''), { ok: false, error: 'empty path' });
  assert.equal(convertZipkinPath('(a|b').ok, false);
  assert.equal(convertZipkinPath('a[number').ok, false);
  assert.equal(convertZipkinPath('$..status').ok, false);
});

test('zipkinConfigToTemplate imports every entry including visible:false and reports skipped paths', () => {
  const result = zipkinConfigToTemplate(
    {
      zipkin_replay_config: { enabled: true, rules: [] },
      zipkin_responsePaths: [
        { id: 1, name: '隐藏字段', path: 'hidden.value', visible: false },
        { id: 2, name: '备选字段', path: '(a|b).name', visible: true },
        { id: 3, name: '空路径', path: '   ', visible: true },
      ],
    },
    { name: 'zipkin路径查询' },
  );
  assert.equal(result.ok, true);
  assert.equal(result.name, 'zipkin路径查询');
  assert.equal(result.total, 3);
  assert.deepEqual(
    result.items.map((item) => item.label),
    ['隐藏字段', '备选字段'],
  );
  assert.deepEqual(result.items[0].paths, ['$.data.hidden.value']);
  assert.deepEqual(result.items[1].paths, ['$.data.a.name', '$.data.b.name']);
  assert.equal(result.warnings.length, 1);
  assert.equal(result.warnings[0].name, '空路径');
  assert.equal(zipkinConfigToTemplate({ data: {} }).ok, false);
});

test('templateFromImportData also accepts a native {name, items} template with path or paths', () => {
  const native = templateFromImportData({
    name: '手工模板',
    items: [
      { label: 'A', path: '$.a' },
      { label: 'B', paths: ['$.b', ' $.c '] },
      { label: '', paths: [] },
    ],
  });
  assert.equal(native.ok, true);
  assert.equal(native.name, '手工模板');
  assert.deepEqual(native.items, [
    { label: 'A', paths: ['$.a'] },
    { label: 'B', paths: ['$.b', '$.c'] },
  ]);
  const fromZipkin = templateFromImportData(
    { zipkin_responsePaths: [{ name: 'X', path: 'x.y', visible: false }] },
    { name: 'fallback' },
  );
  assert.deepEqual(fromZipkin.items, [{ label: 'X', paths: ['$.data.x.y'] }]);
  assert.equal(templateFromImportData({ something: true }).ok, false);
  assert.equal(templateFromImportData('not json').ok, false);
});

test('templateFromImportData carries shared variables through a native template round trip', () => {
  const vars = [
    { name: 'coreFields', kind: 'keys', value: ['eventType', 'apiSeqId'] },
    { name: 'biz', kind: 'fragment', value: '$.data.businessDataDTO' },
  ];
  const native = templateFromImportData({
    name: 'Zipkin',
    vars,
    items: [
      { label: 'expBillInsDto', paths: ['${biz}.expBillInsDto[${coreFields}]', '$.data.expBillInsDto[${coreFields}]'] },
    ],
  });
  assert.equal(native.ok, true);
  assert.deepEqual(native.vars, vars);
  assert.deepEqual(native.items[0].paths, [
    '${biz}.expBillInsDto[${coreFields}]',
    '$.data.expBillInsDto[${coreFields}]',
  ]);
  const zipkin = templateFromImportData({ zipkin_responsePaths: [{ name: 'X', path: 'x.y' }] });
  assert.deepEqual(zipkin.vars, [], 'plain Zipkin imports start without variables');
});
