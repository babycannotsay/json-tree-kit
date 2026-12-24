import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertReleasePaths,
  buildCommitSubject,
  bumpVersion,
  parseArgs,
  registryProblems,
  rewriteVersionFiles,
} from '../scripts/release-lib.mjs';

function fixture() {
  const types =
    '/**\n * Public type declarations for json-tree-kit 0.1.7.\n */\nexport declare const VERSION: string;\n';
  return {
    packageJson: JSON.stringify({ name: 'json-tree-kit', version: '0.1.7', scripts: { verify: 'x' } }, null, 2) + '\n',
    readmeZh: [
      '# json-tree-kit',
      '',
      '- 版本 `0.1.7`，插件 API 版本 `API_VERSION = 3`',
      '',
      '| 成员 | 说明 |',
      '| --- | --- |',
      "| `version` / `apiVersion`             | `'0.1.7'` / `3` |",
      '',
      '旧版 `0.1.7` 的示例保留。',
      '',
    ].join('\n'),
    readmeEn: [
      '# json-tree-kit',
      '',
      '- Version `0.1.7`, plugin API version `API_VERSION = 3`',
      '',
      '| Member | Description |',
      '| --- | --- |',
      "| `version` / `apiVersion`             | `'0.1.7'` / `3` |",
      '',
      'Old `0.1.7` examples stay unchanged.',
      '',
    ].join('\n'),
    types,
    typesCts: types,
  };
}

test('bumpVersion computes release bumps and refuses non-increasing versions', () => {
  assert.equal(bumpVersion('0.1.7', 'patch'), '0.1.8');
  assert.equal(bumpVersion('0.1.7', 'minor'), '0.2.0');
  assert.equal(bumpVersion('0.1.7', 'major'), '1.0.0');
  assert.equal(bumpVersion('1.2.3', '2.4.0'), '2.4.0');
  assert.throws(() => bumpVersion('1.2.3', '1.2.3'), /必须高于当前版本/);
  assert.throws(() => bumpVersion('1.2.3', '1.2.2'), /必须高于当前版本/);
  assert.throws(() => bumpVersion('1.2.3', '1.2.4-beta.1'), /无效的版本参数/);
  assert.throws(() => bumpVersion('1.2.3', 'next'), /无效的版本参数/);
  assert.throws(() => bumpVersion('v1.2.3', 'patch'), /无效的稳定版本号/);
});

test('buildCommitSubject follows the release format and length limit', () => {
  assert.equal(buildCommitSubject('0.1.8', '  tighten query focus  '), 'chore(release): 0.1.8 tighten query focus');
  assert.throws(() => buildCommitSubject('0.1.8', '  '), /--summary/);
  assert.throws(() => buildCommitSubject('0.1.8', 'first line\nsecond line'), /单行/);
  assert.throws(() => buildCommitSubject('0.1.8', 'x'.repeat(60)), /超过 72/);
});

test('parseArgs defaults to preview and parses release options', () => {
  const preview = parseArgs(['patch', '--summary', 'tighten query focus']);
  assert.equal(preview.mode, 'release');
  assert.equal(preview.execute, false);
  assert.equal(preview.bump, 'patch');
  assert.equal(preview.summary, 'tighten query focus');
  assert.equal(preview.verifyTimeoutMs, 300000);

  const execute = parseArgs(['--execute', '--verify-timeout', '12', '1.2.3', '--summary=drop legacy API']);
  assert.equal(execute.execute, true);
  assert.equal(execute.bump, '1.2.3');
  assert.equal(execute.summary, 'drop legacy API');
  assert.equal(execute.verifyTimeoutMs, 12000);

  assert.equal(parseArgs(['--publish-only', '--execute']).mode, 'publish');
  assert.equal(parseArgs(['--help']).help, true);
});

test('parseArgs rejects conflicting, unknown or incomplete invocations', () => {
  assert.throws(() => parseArgs(['patch', '--summary', 'x', '--execute', '--dry-run']), /不能同时使用/);
  assert.throws(() => parseArgs(['patch']), /--summary/);
  assert.throws(() => parseArgs(['patch', '--summary', 'x', '--bogus']), /未知参数/);
  assert.throws(() => parseArgs(['--publish-only', 'patch']), /不接收版本号/);
  assert.throws(() => parseArgs(['--publish-only', '--summary', 'x']), /不接收 --summary/);
  assert.throws(() => parseArgs(['patch', '--summary', 'x', '--verify-timeout', '-1']), /0–3600/);
  assert.throws(() => parseArgs(['prerelease', '--summary', 'x']), /无效的稳定版本号/);
});

test('rewriteVersionFiles updates public version references without rewriting examples', () => {
  const updated = rewriteVersionFiles(fixture(), '0.2.0');
  assert.equal(JSON.parse(updated.packageJson).version, '0.2.0');
  assert.match(
    updated.packageJson,
    /"name": "json-tree-kit",\n  "version": "0\.2\.0",\n  "scripts": \{\n    "verify": "x"\n  \}\n\}\n$/,
  );
  assert.match(updated.readmeZh, /^- 版本 `0\.2\.0`，插件 API 版本 `API_VERSION = 3`$/m);
  assert.match(updated.readmeZh, /^\| `version` \/ `apiVersion`\s+\| `'0\.2\.0'` \/ `3` \|$/m);
  assert.match(updated.readmeZh, /旧版 `0\.1\.7` 的示例保留。/);
  assert.match(updated.readmeEn, /^- Version `0\.2\.0`, plugin API version `API_VERSION = 3`$/m);
  assert.match(updated.readmeEn, /^\| `version` \/ `apiVersion`\s+\| `'0\.2\.0'` \/ `3` \|$/m);
  assert.match(updated.readmeEn, /Old `0\.1\.7` examples stay unchanged\./);
  assert.equal(
    updated.types,
    '/**\n * Public type declarations for json-tree-kit 0.2.0.\n */\nexport declare const VERSION: string;\n',
  );
  assert.equal(updated.typesCts, updated.types);
});

test('rewriteVersionFiles refuses stale, missing or mismatched version references', () => {
  const stale = fixture();
  stale.readmeZh = stale.readmeZh.replace('- 版本 `0.1.7`', '- 版本 `0.1.6`');
  assert.throws(() => rewriteVersionFiles(stale, '0.2.0'), /README\.md 头部: 版本引用为 0\.1\.6，应为 0\.1\.7/);

  const missing = fixture();
  missing.readmeEn = missing.readmeEn.replace(/^\| `version`.*\n/m, '');
  assert.throws(() => rewriteVersionFiles(missing, '0.2.0'), /README\.en\.md returned-object table: 找到 0 处/);

  const mismatched = fixture();
  mismatched.typesCts = mismatched.typesCts.replace('0.1.7', '0.1.6');
  assert.throws(() => rewriteVersionFiles(mismatched, '0.2.0'), /api\.d\.cts 必须与.*完全相同/);

  const invalid = fixture();
  invalid.packageJson = invalid.packageJson.replace('"version": "0.1.7"', '"version": "latest"');
  assert.throws(() => rewriteVersionFiles(invalid, '0.2.0'), /无效的稳定版本号/);
});

test('registryProblems requires version, latest, checksums and gitHead to match', () => {
  const expected = {
    version: '0.2.0',
    integrity: 'sha512-expected',
    shasum: 'abc123',
    gitHead: 'deadbeef',
  };
  const matching = {
    version: '0.2.0',
    'dist-tags': { latest: '0.2.0' },
    'dist.integrity': 'sha512-expected',
    'dist.shasum': 'abc123',
    gitHead: 'deadbeef',
  };
  assert.deepEqual(registryProblems(matching, expected), []);
  assert.deepEqual(
    registryProblems(
      {
        version: '0.1.7',
        'dist-tags': { latest: '0.1.7' },
        'dist.integrity': 'sha512-other',
        'dist.shasum': 'def456',
        gitHead: 'cafebabe',
      },
      expected,
    ),
    ['version=0.1.7', 'latest=0.1.7', 'dist.integrity 不一致', 'dist.shasum 不一致', 'gitHead=cafebabe'],
  );
});

test('assertReleasePaths accepts expected release files only', () => {
  const allowed = ['package.json', 'README.md', 'dist/a.js'];
  assert.deepEqual(assertReleasePaths(' M package.json\n M README.md\n M dist/a.js\n', allowed), [
    'package.json',
    'README.md',
    'dist/a.js',
  ]);
  assert.throws(() => assertReleasePaths(' M package.json\n?? notes.txt\n', allowed), /未跟踪文件/);
  assert.throws(() => assertReleasePaths(' M package.json\n M scripts/other.mjs\n', allowed), /预期外的变更/);
  assert.throws(() => assertReleasePaths(' M README.md\n', allowed), /没有检测到 package\.json/);
});
