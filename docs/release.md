> 返回 [README](../README.md) · [开发与校验](development.md) · [English](release.en.md)

# 发布到 npm

脚本默认只预览，不改文件、不联网、不需要 token：

```bash
pnpm run release -- patch --summary "fix query focus"
pnpm run release -- minor --summary "add merged result export"
pnpm run release -- 1.0.0 --summary "stable public API"
```

确认预览后，从干净的 `main` 执行（本地可领先 `origin/main`，不能落后；`--summary` 须为单行且完整提交标题不超过 72 个字符）：

```bash
# macOS / Linux
NPM_TOKEN=npm_xxx pnpm run release -- patch --summary "fix query focus" --execute

# Windows PowerShell
$env:NPM_TOKEN = 'npm_xxx'; pnpm run release -- patch --summary "fix query focus" --execute
```

`NPM_TOKEN` 需有 `json-tree-kit` 的写权限，不要写进仓库。脚本依次同步 `package.json`、中英文 README 与类型声明里的版本引用，重建 `dist`，运行 `pnpm run verify` 和 `pnpm run test:browser`，按 `chore(release): <version> <summary>` 提交并创建 `v<version>` 标签，原子推送 `main` 与标签，再显式发布到 npm 官方源。发布后最多轮询 5 分钟，核验注册表的版本、`latest`、`shasum`、`integrity` 和 `gitHead`，可用 `--verify-timeout <秒>` 调整等待时间。Token 只交给 `npm publish`，经由引用环境变量的临时 npm 配置使用，不写入仓库或日志，其他构建与测试命令也拿不到它；若 npm 要求 OTP，按终端提示完成验证。

构建或浏览器测试失败会在提交前恢复版本文件。Git 已推送但 npm 发布失败或元数据尚未同步时，修复认证或网络后运行：

```bash
NPM_TOKEN=npm_xxx pnpm run release -- --publish-only --execute
```

该模式不会重新升版、提交或推送；版本已发布时只核验元数据。
