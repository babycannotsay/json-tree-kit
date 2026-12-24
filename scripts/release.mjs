#!/usr/bin/env node
/* Safe one-command release: bump, build, verify, commit, tag, push, npm publish and verify.
   Defaults to a read-only preview; pass --execute to perform the release. */
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  REGISTRY,
  RELEASE_BRANCH,
  ReleaseError,
  assertReleasePaths,
  buildCommitSubject,
  bumpVersion,
  parseArgs,
  registryProblems,
  rewriteVersionFiles,
} from './release-lib.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const VERSION_FILES = {
  packageJson: 'package.json',
  readmeZh: 'README.md',
  readmeEn: 'README.en.md',
  types: 'types/api.d.ts',
  typesCts: 'types/api.d.cts',
};
const RELEASE_PATHS = Object.values(VERSION_FILES);
const USAGE = [
  '用法:',
  '  pnpm run release -- <patch|minor|major|x.y.z> --summary "<摘要>" [--dry-run]',
  '  pnpm run release -- <patch|minor|major|x.y.z> --summary "<摘要>" --execute',
  '  pnpm run release -- --publish-only [--execute]',
  '',
  '选项:',
  '  --execute             真正写入、提交、推送并发布（默认只预览）',
  '  --dry-run             显式预览；不修改文件、不联网、不需要 token',
  '  --summary <文本>      发布提交摘要；单行，完整提交标题不超过 72 个字符',
  '  --verify-timeout <秒> 发布后等待注册表核验的最长秒数（0–3600，默认 300）',
  '  --publish-only        Git 已提交并推送后，重试 npm 发布与元数据核验',
  '  -h, --help            显示帮助',
  '',
  '通过 NPM_TOKEN 环境变量提供对包有写权限的 npm token；不要写入仓库或命令参数。',
  'npm 官方源固定为 ' + REGISTRY + '；需要 OTP 时按 npm 终端提示完成验证。',
].join('\n');

function read(file) {
  return readFileSync(join(ROOT, file), 'utf8');
}

function cleanEnv() {
  const env = { ...process.env };
  delete env.NPM_TOKEN;
  return env;
}

function failure(command, result) {
  const detail = String(result.stderr || result.stdout || '')
    .trim()
    .split(/\r?\n/)
    .slice(-12)
    .join('\n');
  return new ReleaseError(command + ' 失败' + (detail ? ':\n' + detail : ''));
}

function run(command, args, options = {}) {
  const { capture = false, env = cleanEnv(), allowFailure = false, shell = false, label = command } = options;
  const line = shell
    ? [command, ...args].map((part) => (/^[\w./:=@+-]+$/.test(part) ? part : '"' + part + '"')).join(' ')
    : command;
  const result = spawnSync(line, shell ? [] : args, {
    cwd: ROOT,
    env,
    encoding: 'utf8',
    shell,
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  });
  if (result.error) throw new ReleaseError(label + ' 无法启动: ' + result.error.message);
  if (!allowFailure && result.status !== 0) throw failure(label, result);
  return result;
}

function git(args, options = {}) {
  return run('git', args, { label: 'git ' + args[0], ...options });
}

function gitText(args) {
  return git(args, { capture: true }).stdout.trim();
}

function statusPorcelain() {
  return git(['status', '--porcelain=v1', '--untracked-files=all'], { capture: true }).stdout;
}

function pnpm(args) {
  const execPath = process.env.npm_execpath;
  if (execPath && /pnpm/i.test(execPath))
    return run(process.execPath, [execPath, ...args], { label: 'pnpm ' + args.join(' ') });
  if (process.platform === 'win32') return run('pnpm.cmd', args, { shell: true, label: 'pnpm ' + args.join(' ') });
  return run('pnpm', args, { label: 'pnpm ' + args.join(' ') });
}

function npm(args, options = {}) {
  const cli = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
  const label = 'npm ' + args[0];
  if (existsSync(cli)) return run(process.execPath, [cli, ...args], { label, ...options });
  if (process.platform === 'win32') return run('npm.cmd', args, { shell: true, label, ...options });
  return run('npm', args, { label, ...options });
}

function parseJson(text, label) {
  const value = String(text).trim();
  const starts = [value.indexOf('['), value.indexOf('{')].filter((index) => index >= 0);
  const start = starts.length ? Math.min(...starts) : -1;
  const end = Math.max(value.lastIndexOf(']'), value.lastIndexOf('}'));
  try {
    if (start < 0 || end < start) throw new Error('没有 JSON 内容');
    return JSON.parse(value.slice(start, end + 1));
  } catch (error) {
    throw new ReleaseError(label + ' 输出不是合法 JSON: ' + error.message);
  }
}

function loadVersionFiles() {
  return Object.fromEntries(Object.entries(VERSION_FILES).map(([key, file]) => [key, read(file)]));
}

function writeVersionFiles(files) {
  for (const [key, file] of Object.entries(VERSION_FILES)) writeFileSync(join(ROOT, file), files[key], 'utf8');
}

function assertCleanTree() {
  const status = statusPorcelain().trimEnd();
  if (status) {
    const lines = status.split(/\r?\n/);
    throw new ReleaseError(
      '工作区不干净，请先提交、stash 或清理以下文件:\n' +
        lines.slice(0, 12).join('\n') +
        (lines.length > 12 ? '\n…' : ''),
    );
  }
}

function assertReleaseBranch() {
  const branch = gitText(['branch', '--show-current']);
  if (branch !== RELEASE_BRANCH)
    throw new ReleaseError('发布必须在 ' + RELEASE_BRANCH + ' 分支执行，当前为 ' + (branch || 'detached HEAD'));
}

function fetchMain() {
  git(['fetch', 'origin', '+refs/heads/' + RELEASE_BRANCH + ':refs/remotes/origin/' + RELEASE_BRANCH]);
}

function assertGitIdentity() {
  for (const key of ['user.name', 'user.email']) {
    const result = git(['config', '--get', key], { capture: true, allowFailure: true });
    if (result.status !== 0 || !result.stdout.trim())
      throw new ReleaseError('缺少 Git 身份配置 ' + key + '，无法创建发布提交');
  }
}

function assertTagFree(tag) {
  const local = git(['rev-parse', '--verify', '--quiet', 'refs/tags/' + tag], { capture: true, allowFailure: true });
  if (local.status === 0) throw new ReleaseError('本地已存在标签 ' + tag + '，拒绝覆盖');
  const remote = git(['ls-remote', '--exit-code', '--tags', 'origin', 'refs/tags/' + tag], {
    capture: true,
    allowFailure: true,
  });
  if (remote.status === 0) throw new ReleaseError('远端已存在标签 ' + tag + '，拒绝覆盖');
  if (remote.status !== 2) throw failure('检查远端标签 ' + tag, remote);
}

function isNotFound(result) {
  return /E404|404 Not Found|is not in this registry/i.test(
    String(result.stderr || '') + '\n' + String(result.stdout || ''),
  );
}

function publishedVersionExists(name, version) {
  const result = npm(['view', name + '@' + version, 'version', '--json', '--registry=' + REGISTRY], {
    capture: true,
    allowFailure: true,
  });
  if (result.status === 0) return true;
  if (isNotFound(result)) return false;
  throw failure('查询 npm 版本 ' + name + '@' + version, result);
}

function requireToken() {
  const token = process.env.NPM_TOKEN;
  if (!token) throw new ReleaseError('缺少 NPM_TOKEN；请通过环境变量提供对包有写权限的 npm token');
  if (/\s/.test(token)) throw new ReleaseError('NPM_TOKEN 含空白字符，可能复制有误；请重新设置环境变量');
  return token;
}

function restoreVersionFiles(before) {
  try {
    if (gitText(['rev-parse', 'HEAD']) !== before) return false;
    return (
      git(['restore', '--source=' + before, '--staged', '--worktree', '--', ...RELEASE_PATHS, 'dist'], {
        capture: true,
        allowFailure: true,
      }).status === 0
    );
  } catch {
    return false;
  }
}

function dirtyTreeNote() {
  const result = git(['status', '--porcelain=v1', '--untracked-files=all'], { capture: true, allowFailure: true });
  return result.status === 0 && result.stdout.trim() ? '\n注意: 工作区当前不干净；--execute 会拒绝执行。' : '';
}

function printDirtyTreeNote() {
  const note = dirtyTreeNote();
  if (note) console.log(note);
}

function printReleasePlan(pkg, current, next, subject, options) {
  console.log('发布预览（未修改任何文件）');
  console.log('  包名: ' + pkg.name);
  console.log('  版本: ' + current + ' -> ' + next);
  console.log('  同步: ' + Object.values(VERSION_FILES).join('、') + '；随后重建 dist');
  console.log('  校验: pnpm run build；pnpm run verify；pnpm run test:browser');
  console.log('  提交: ' + subject);
  console.log('  标签: v' + next);
  console.log('  推送: git push --atomic origin HEAD:refs/heads/' + RELEASE_BRANCH + ' refs/tags/v' + next);
  console.log('  发布: npm publish --registry=' + REGISTRY + ' --tag=latest（NPM_TOKEN 仅交给该命令）');
  console.log(
    '  核验: npm 注册表的 version、latest、dist.shasum、dist.integrity、gitHead（最长 ' +
      options.verifyTimeoutMs / 1000 +
      ' 秒）',
  );
  printDirtyTreeNote();
  console.log('Token: ' + (process.env.NPM_TOKEN ? 'NPM_TOKEN 已设置' : 'NPM_TOKEN 未设置（--execute 需要）'));
  console.log('真正执行: 设置 NPM_TOKEN 后在命令末尾加 --execute。');
}

function printPublishPlan(pkg, options) {
  console.log('发布重试预览（不升版、不提交、不推送）');
  console.log(
    '  包名: ' + pkg.name + '@' + pkg.version + '（要求 HEAD == origin/main，且 v' + pkg.version + ' 指向 HEAD）',
  );
  console.log('  若 npm 尚无该版本: 用 NPM_TOKEN 发布；若已存在: 跳过发布，仅核验元数据');
  console.log(
    '  核验: version、latest、dist.shasum、dist.integrity、gitHead（最长 ' + options.verifyTimeoutMs / 1000 + ' 秒）',
  );
  printDirtyTreeNote();
  console.log('真正执行: pnpm run release -- --publish-only --execute');
}

async function waitForRegistry(name, version, expected, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let last = '尚未查询';
  for (;;) {
    const view = npm(
      [
        'view',
        name + '@' + version,
        'version',
        'dist-tags',
        'dist.integrity',
        'dist.shasum',
        'gitHead',
        '--json',
        '--registry=' + REGISTRY,
      ],
      { capture: true, allowFailure: true },
    );
    if (view.status === 0) {
      let meta;
      try {
        meta = parseJson(view.stdout, 'npm view');
      } catch (error) {
        last = error.message;
      }
      if (meta) {
        const problems = registryProblems(meta, expected);
        if (!problems.length) {
          console.log(
            '注册表核验通过: ' + name + '@' + version + ' 的 version、latest、shasum、integrity、gitHead 一致',
          );
          return;
        }
        last = problems.join('；');
      }
    } else {
      last = isNotFound(view)
        ? '注册表尚未返回该版本'
        : String(view.stderr || view.stdout || 'npm view 失败')
            .trim()
            .split(/\r?\n/)
            .slice(-2)
            .join(' ');
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      throw new ReleaseError(
        'npm 元数据在 ' +
          timeoutMs / 1000 +
          ' 秒内未达到预期: ' +
          last +
          '\n稍后可运行 pnpm run release -- --publish-only --execute 继续核验，无需重新发布。',
      );
    }
    console.log('等待 npm 元数据同步: ' + last);
    await new Promise((done) => setTimeout(done, Math.min(5000, remaining)));
  }
}

async function packPublishAndVerify({ name, version, token, gitHead, timeoutMs }) {
  const temp = mkdtempSync(join(tmpdir(), 'json-tree-kit-release-'));
  try {
    console.log('\n== 计算本地 tarball 校验和 ==');
    const packed = npm(['pack', '--json', '--pack-destination', temp], { capture: true });
    const info = parseJson(packed.stdout, 'npm pack')?.[0];
    if (!info?.shasum || !info?.integrity) throw new ReleaseError('npm pack 未返回 shasum 与 integrity');
    const expected = { version, integrity: info.integrity, shasum: info.shasum, gitHead };
    if (token) {
      console.log('\n== 发布到 npm ==');
      const userconfig = join(temp, 'npmrc');
      writeFileSync(userconfig, 'registry=' + REGISTRY + '\n//registry.npmjs.org/:_authToken=${NPM_TOKEN}\n', {
        encoding: 'utf8',
        mode: 0o600,
      });
      try {
        chmodSync(userconfig, 0o600);
      } catch {
        /* Windows may not expose POSIX modes; the file contains no token, only an env reference. */
      }
      npm(['publish', '--registry=' + REGISTRY, '--tag=latest', '--userconfig=' + userconfig], {
        env: { ...cleanEnv(), NPM_TOKEN: token, NPM_CONFIG_USERCONFIG: userconfig },
      });
    } else {
      console.log('\nnpm 已存在 ' + name + '@' + version + '，跳过 publish，仅核验元数据。');
    }
    console.log('\n== 核验 npm 注册表元数据 ==');
    await waitForRegistry(name, version, expected, timeoutMs);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

async function executeRelease(pkg, current, next, subject, options, rewritten) {
  const token = requireToken();
  assertCleanTree();
  assertReleaseBranch();
  console.log('\n== 同步 origin/main 并检查发布基线 ==');
  fetchMain();
  const counts = gitText(['rev-list', '--left-right', '--count', 'HEAD...origin/' + RELEASE_BRANCH])
    .split(/\s+/)
    .map(Number);
  if (counts[1] > 0)
    throw new ReleaseError('本地 ' + RELEASE_BRANCH + ' 落后于 origin/' + RELEASE_BRANCH + '，请先同步后再发布');
  assertGitIdentity();
  const tag = 'v' + next;
  assertTagFree(tag);
  if (publishedVersionExists(pkg.name, next))
    throw new ReleaseError('npm 已存在 ' + pkg.name + '@' + next + '，不能重复发布');
  const before = gitText(['rev-parse', 'HEAD']);
  let touched = false;
  let committed = false;
  let pushed = false;
  try {
    console.log('\n== 更新版本引用 ==');
    touched = true;
    writeVersionFiles(rewritten);
    console.log('  ' + current + ' -> ' + next);
    console.log('\n== 重建 dist ==');
    pnpm(['run', 'build']);
    console.log('\n== 运行 verify ==');
    pnpm(['run', 'verify']);
    console.log('\n== 运行浏览器测试 ==');
    pnpm(['run', 'test:browser']);
    console.log('\n== 提交并打标签 ==');
    const trackedDist = gitText(['ls-files', 'dist']).split(/\r?\n/).filter(Boolean);
    assertReleasePaths(statusPorcelain(), [...RELEASE_PATHS, ...trackedDist]);
    git(['add', '--', ...RELEASE_PATHS, 'dist']);
    git(['diff', '--cached', '--check']);
    git(['commit', '-m', subject]);
    committed = true;
    const leftovers = statusPorcelain();
    if (leftovers.trim())
      throw new ReleaseError(
        '提交后工作区仍有未提交的变更，停止打标签与推送:\n' + leftovers.split(/\r?\n/).slice(0, 12).join('\n'),
      );
    git(['tag', '-a', tag, '-m', tag]);
    console.log('\n== 推送 main 与标签 ==');
    git(['push', '--atomic', 'origin', 'HEAD:refs/heads/' + RELEASE_BRANCH, 'refs/tags/' + tag]);
    pushed = true;
    await packPublishAndVerify({
      name: pkg.name,
      version: next,
      token,
      gitHead: gitText(['rev-parse', 'HEAD']),
      timeoutMs: options.verifyTimeoutMs,
    });
    console.log('\n发布完成: ' + pkg.name + '@' + next + '（' + tag + '）');
  } catch (error) {
    if (touched && !committed) {
      console.error(
        restoreVersionFiles(before)
          ? '\n已在提交前恢复版本文件；未跟踪的测试产物（如有）会保留。'
          : '\n警告: 自动恢复版本文件失败，请检查 git status 后手动清理。',
      );
    }
    if (pushed) {
      console.error('\nGit 已推送。修复 npm 认证或网络后，用下面的命令重试发布与核验（不会重复升版或推送）:');
      console.error('  pnpm run release -- --publish-only --execute');
    } else if (committed) {
      console.error('\n本地提交与标签 ' + tag + ' 已保留，但尚未完成推送；请检查 git log / git status 后再继续。');
    }
    throw error;
  }
}

async function executePublishOnly(pkg, options) {
  assertCleanTree();
  assertReleaseBranch();
  console.log('\n== 检查已推送的发布提交 ==');
  fetchMain();
  const head = gitText(['rev-parse', 'HEAD']);
  if (head !== gitText(['rev-parse', 'origin/' + RELEASE_BRANCH])) {
    throw new ReleaseError(
      '--publish-only 要求 HEAD 与 origin/' + RELEASE_BRANCH + ' 完全一致；请先提交并推送当前发布提交',
    );
  }
  const tag = 'v' + pkg.version;
  const tagCommit = git(['rev-parse', '--verify', '--quiet', 'refs/tags/' + tag + '^{commit}'], {
    capture: true,
    allowFailure: true,
  });
  if (tagCommit.status !== 0 || tagCommit.stdout.trim() !== head) {
    throw new ReleaseError('本地标签 ' + tag + ' 不存在或未指向 HEAD；无法确认这是已完成的发布提交');
  }
  const remoteTag = git(['ls-remote', '--exit-code', '--tags', 'origin', 'refs/tags/' + tag], {
    capture: true,
    allowFailure: true,
  });
  if (remoteTag.status === 2) throw new ReleaseError('远端标签 ' + tag + ' 不存在；请先推送标签后再重试 npm 发布');
  if (remoteTag.status !== 0) throw failure('检查远端标签 ' + tag, remoteTag);
  const exists = publishedVersionExists(pkg.name, pkg.version);
  const token = exists ? null : requireToken();
  console.log((exists ? 'npm 已存在该版本，仅核验；' : '将发布并核验 ') + pkg.name + '@' + pkg.version);
  await packPublishAndVerify({
    name: pkg.name,
    version: pkg.version,
    token,
    gitHead: head,
    timeoutMs: options.verifyTimeoutMs,
  });
  console.log('\n发布重试完成: ' + pkg.name + '@' + pkg.version);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(USAGE);
    return;
  }
  const pkg = JSON.parse(read('package.json'));
  if (options.mode === 'publish') {
    if (!options.execute) return printPublishPlan(pkg, options);
    return executePublishOnly(pkg, options);
  }
  const current = String(pkg.version);
  const next = bumpVersion(current, options.bump);
  const subject = buildCommitSubject(next, options.summary);
  const rewritten = rewriteVersionFiles(loadVersionFiles(), next);
  if (!options.execute) {
    printReleasePlan(pkg, current, next, subject, options);
    return;
  }
  await executeRelease(pkg, current, next, subject, options, rewritten);
}

main().catch((error) => {
  console.error('\n发布失败: ' + (error instanceof ReleaseError ? error.message : error?.stack || error));
  process.exitCode = 1;
});
