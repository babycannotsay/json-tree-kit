/* Pure release helpers kept separate from process execution so they can be unit tested. */

export const REGISTRY = 'https://registry.npmjs.org';
export const RELEASE_BRANCH = 'main';
export const DEFAULT_VERIFY_TIMEOUT_MS = 5 * 60 * 1000;

const STABLE_VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const BUMP_LEVELS = new Set(['patch', 'minor', 'major']);

export class ReleaseError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ReleaseError';
  }
}

export function parseVersion(value) {
  const match = STABLE_VERSION.exec(String(value));
  if (!match) throw new ReleaseError('无效的稳定版本号 “' + value + '”；请使用 patch、minor、major 或 x.y.z');
  return match.slice(1).map(Number);
}

export function bumpVersion(current, bump) {
  const [major, minor, patch] = parseVersion(current);
  if (bump === 'patch') return major + '.' + minor + '.' + (patch + 1);
  if (bump === 'minor') return major + '.' + (minor + 1) + '.0';
  if (bump === 'major') return major + 1 + '.0.0';
  if (!BUMP_LEVELS.has(bump) && !STABLE_VERSION.test(String(bump))) {
    throw new ReleaseError('无效的版本参数 “' + bump + '”；请使用 patch、minor、major 或 x.y.z');
  }
  const next = parseVersion(bump);
  const before = [major, minor, patch];
  if (
    next[0] < before[0] ||
    (next[0] === before[0] && (next[1] < before[1] || (next[1] === before[1] && next[2] <= before[2])))
  ) {
    throw new ReleaseError('新版本 ' + bump + ' 必须高于当前版本 ' + current);
  }
  return String(bump);
}

export function buildCommitSubject(version, summary) {
  if (typeof summary !== 'string' || !summary.trim()) throw new ReleaseError('必须提供 --summary "<发布摘要>"');
  const clean = summary.trim();
  if (/[\r\n\0]/.test(clean)) throw new ReleaseError('--summary 必须是单行文本');
  const subject = 'chore(release): ' + version + ' ' + clean;
  if ([...subject].length > 72) throw new ReleaseError('发布提交标题超过 72 个字符，请缩短 --summary');
  return subject;
}

export function parseArgs(argv) {
  const options = {
    mode: 'release',
    execute: false,
    dryRun: false,
    verifyTimeoutMs: DEFAULT_VERIFY_TIMEOUT_MS,
    bump: null,
    summary: null,
    help: false,
  };
  const positional = [];
  const takeValue = (arg, name, index) => {
    if (arg.startsWith(name + '=')) return [arg.slice(name.length + 1), index];
    if (index + 1 >= argv.length) throw new ReleaseError('参数 ' + name + ' 缺少取值');
    return [argv[index + 1], index + 1];
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') continue;
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--execute') options.execute = true;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--publish-only') options.mode = 'publish';
    else if (arg === '--summary' || arg.startsWith('--summary=')) {
      if (options.summary !== null) throw new ReleaseError('--summary 只能提供一次');
      [options.summary, i] = takeValue(arg, '--summary', i);
    } else if (arg === '--verify-timeout' || arg.startsWith('--verify-timeout=')) {
      const pair = takeValue(arg, '--verify-timeout', i);
      i = pair[1];
      if (!/^\d+$/.test(pair[0]) || Number(pair[0]) > 3600) {
        throw new ReleaseError('--verify-timeout 必须是 0–3600 的整数秒');
      }
      options.verifyTimeoutMs = Number(pair[0]) * 1000;
    } else if (arg.startsWith('-')) throw new ReleaseError('未知参数: ' + arg);
    else positional.push(arg);
  }

  if (options.help) return options;
  if (options.execute && options.dryRun) throw new ReleaseError('--execute 与 --dry-run 不能同时使用');
  if (options.mode === 'publish') {
    if (positional.length) throw new ReleaseError('--publish-only 不接收版本号参数');
    if (options.summary !== null) throw new ReleaseError('--publish-only 不接收 --summary，提交信息已经确定');
  } else {
    if (positional.length !== 1) throw new ReleaseError('需要且只能提供一个版本参数：patch、minor、major 或 x.y.z');
    options.bump = positional[0];
    if (!BUMP_LEVELS.has(options.bump)) parseVersion(options.bump);
    if (options.summary === null) throw new ReleaseError('必须提供 --summary "<发布摘要>"');
    buildCommitSubject('0.0.0', options.summary);
    options.summary = options.summary.trim();
  }
  return options;
}

function replaceVersion(text, pattern, label, from, to) {
  let hits = 0;
  const output = text.replace(pattern, (_whole, before, found, after) => {
    hits++;
    if (found !== from) {
      throw new ReleaseError(label + ': 版本引用为 ' + found + '，应为 ' + from + '；请先手动修复');
    }
    return before + to + after;
  });
  if (hits !== 1) throw new ReleaseError(label + ': 找到 ' + hits + ' 处版本引用（需要恰好 1 处）；请先手动修复');
  return output;
}

export function rewriteVersionFiles(files, to) {
  let pkg;
  try {
    pkg = JSON.parse(files.packageJson);
  } catch (error) {
    throw new ReleaseError('package.json 不是合法 JSON: ' + error.message);
  }
  const from = String(pkg.version);
  parseVersion(from);
  if (files.types !== files.typesCts) throw new ReleaseError('types/api.d.cts 必须与 types/api.d.ts 完全相同');
  pkg.version = to;
  const types = replaceVersion(
    files.types,
    /^( \* Public type declarations for json-tree-kit )([0-9]+\.[0-9]+\.[0-9]+)(\.)/m,
    'types/api.d.ts',
    from,
    to,
  );
  return {
    packageJson: JSON.stringify(pkg, null, 2) + (files.packageJson.endsWith('\n') ? '\n' : ''),
    readmeZh: replaceVersion(
      replaceVersion(files.readmeZh, /^(- 版本 `)([^`\n]+)(`，插件 API 版本)/m, 'README.md 头部', from, to),
      /^(\|\s*`version` \/ `apiVersion`\s*\|\s*`')([^'\n]+)('` \/ `\d+`\s*\|)/m,
      'README.md 返回值表格',
      from,
      to,
    ),
    readmeEn: replaceVersion(
      replaceVersion(
        files.readmeEn,
        /^(- Version `)([^`\n]+)(`, plugin API version)/m,
        'README.en.md header',
        from,
        to,
      ),
      /^(\|\s*`version` \/ `apiVersion`\s*\|\s*`')([^'\n]+)('` \/ `\d+`\s*\|)/m,
      'README.en.md returned-object table',
      from,
      to,
    ),
    types,
    typesCts: types,
  };
}

export function assertReleasePaths(status, allowedPaths) {
  const changed = [];
  for (const line of status.split(/\r?\n/).filter(Boolean)) {
    if (line.startsWith('??')) throw new ReleaseError('出现未跟踪文件，拒绝继续: ' + line.slice(3));
    if (line[0] === 'R' || line[1] === 'R') throw new ReleaseError('出现文件重命名，拒绝继续: ' + line);
    if (line.length < 4 || line[2] !== ' ') throw new ReleaseError('无法识别的 git status 行: ' + line);
    changed.push(line.slice(3));
  }
  const allowed = new Set(allowedPaths);
  const unexpected = changed.filter((file) => !allowed.has(file));
  if (unexpected.length) throw new ReleaseError('出现预期外的变更，拒绝提交:\n- ' + unexpected.join('\n- '));
  if (!changed.includes('package.json')) throw new ReleaseError('没有检测到 package.json 的版本变更');
  return changed;
}

export function registryProblems(meta, expected) {
  if (!meta || typeof meta !== 'object') return ['npm 元数据为空'];
  const problems = [];
  if (meta.version !== expected.version) problems.push('version=' + (meta.version ?? '缺失'));
  const latest = meta['dist-tags']?.latest;
  if (latest !== expected.version) problems.push('latest=' + (latest ?? '缺失'));
  if (meta['dist.integrity'] !== expected.integrity) problems.push('dist.integrity 不一致');
  if (meta['dist.shasum'] !== expected.shasum) problems.push('dist.shasum 不一致');
  if (meta.gitHead !== expected.gitHead) problems.push('gitHead=' + (meta.gitHead ?? '缺失'));
  return problems;
}
