import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analyzeLiteral } from '../src/client/strings-model.js';

const sample = JSON.parse(readFileSync(new URL('../examples/strings-example.json', import.meta.url), 'utf8'));
const demo = readFileSync(new URL('../examples/demo.html', import.meta.url), 'utf8');
const NOW = 1700000000000;

function decode(key) {
  return analyzeLiteral(sample[key], NOW);
}

test('the strings example covers every supported decoder', () => {
  const expectedKinds = {
    base64_hello: ['base64'],
    base64_json: ['base64'],
    url_encoded: ['url', 'query'],
    unix_seconds: ['timestamp'],
    unix_milliseconds: ['timestamp'],
    unix_seconds_text: ['timestamp'],
    iso_time: ['isoDate'],
    iso_date: ['isoDate'],
    jwt: ['jwt'],
    embedded_json_text: ['json'],
    escaped_json_text: ['escaped', 'json'],
    double_encoded_json: ['escaped', 'json'],
    unicode_escaped_text: ['escaped'],
    html_entities: ['html'],
    hex_utf8: ['hex'],
    hex_json: ['hex'],
    unix_microseconds_text: ['timestamp'],
    unix_nanoseconds_text: ['timestamp'],
    iso_compact: ['isoDate'],
    iso_time_lowercase: ['isoDate'],
    url_encoded_json: ['url', 'json'],
    query_string: ['url', 'query'],
    base64_url_chain: ['base64', 'url'],
    data_uri_text: ['dataUri'],
    data_uri_json: ['dataUri'],
    data_uri_png: ['dataUri'],
    jwt_not_before: ['jwt'],
  };
  assert.deepEqual(Object.keys(sample), Object.keys(expectedKinds));
  for (const [key, kinds] of Object.entries(expectedKinds)) {
    assert.deepEqual(
      decode(key).map((entry) => entry.kind),
      kinds,
      key,
    );
  }

  assert.deepEqual(decode('url_encoded')[1].params, { q: 'json tree', lang: 'zh-CN', city: '北京' });
  assert.deepEqual(decode('escaped_json_text')[1].value, decode('embedded_json_text')[0].value);
  assert.equal(decode('double_encoded_json')[0].text, '{"a":1}');
  assert.deepEqual(decode('double_encoded_json')[1].value, { a: 1 });
  assert.equal(decode('unicode_escaped_text')[0].text, '你好');
  assert.equal(decode('html_entities')[0].text, '<div class="card">Tom & Jerry!</div>');
  assert.equal(decode('hex_utf8')[0].text, '你好');
  assert.deepEqual(decode('hex_json')[0].json, { hello: 'world' });
  assert.equal(decode('unix_microseconds_text')[0].iso, '2023-11-14T22:13:20.123Z');
  assert.equal(decode('unix_nanoseconds_text')[0].iso, '2023-11-14T22:13:20.123Z');
  assert.equal(decode('iso_compact')[0].iso, '2026-12-19T06:20:00.000Z');
  assert.equal(decode('iso_time_lowercase')[0].iso, '2026-12-19T14:20:00.000Z');
  assert.deepEqual(decode('url_encoded_json')[1].value, { hello: 'world' });
  assert.deepEqual(decode('query_string')[1].params, { q: 'json tree', lang: 'zh-CN', city: '北京', tag: ['a', 'b'] });
  assert.equal(decode('base64_url_chain')[1].text, 'hello world');
  assert.equal(decode('data_uri_text')[0].text, 'Hello World!');
  assert.deepEqual(decode('data_uri_json')[0].json, { hello: 'world' });
  assert.equal(decode('data_uri_png')[0].byteLength, 70);
  assert.equal(decode('data_uri_png')[0].text, undefined);
  assert.equal(decode('jwt')[0].issuedAt, '2023-11-14T22:13:20.000Z');
  assert.equal(decode('jwt')[0].expiresAt, '2033-05-18T03:33:20.000Z');
  assert.equal(decode('jwt_not_before')[0].notBefore, '2023-11-14T22:13:20.000Z');
});

test('the demo page embeds the same strings example sample', () => {
  assert.match(demo, /<option value="strings">/);
  const start = demo.indexOf('var SAMPLES = ');
  const end = demo.indexOf('var TEXT = {', start);
  assert.ok(start > 0 && end > start);
  const literal = demo.slice(start + 'var SAMPLES = '.length, end).trim();
  const samples = new Function('return ' + literal)();
  assert.deepEqual(samples.strings.data, sample);
});
