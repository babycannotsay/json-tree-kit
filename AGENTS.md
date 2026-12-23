# AGENTS.md

写给在本仓库工作的 AI 编程助手和贡献者。提交信息与发布步骤保持下面的一致约定。

## 提交信息

使用 Conventional Commits。标题用英文、小写（API 名或专有名词除外）、祈使语气，说明这次改动做了什么。

```text
<type>(<scope>): <subject>
<type>: <subject>
```

- `type`：`feat`、`fix`、`refactor`、`perf`、`docs`、`test`、`build`、`ci`、`chore`、`style`、`revert`。
- `scope` 可省略；写功能或模块的小写名称，例如 `query`、`table`、`search`、`key-summary`、`paste`、`plugins`、`types`、`release`。
- 标题不超过约 72 个字符，句末不加句号；避免 `update`、`misc`、`fix bug` 这类模糊描述。
- 有不兼容变更时用 `feat(api)!: ...`，并在 footer 写 `BREAKING CHANGE: <说明>`。
- 需要解释原因或影响时，标题后空一行写正文。
- 回滚提交写成 `revert(<scope>): <说明>`，正文写 `This reverts commit <hash>.`；不要保留 GitHub 默认的 `Revert "..."` 标题。
- 发布提交固定写成 `chore(release): <version> <summary>`，例如 `chore(release): 0.1.7 condense docs and remove logPrefix`。版本号更新、文档同步和 `dist` 重建放在同一个发布提交里。

示例：

```text
feat(query): add function selection to JSONPath generator
fix(table): keep the last resize handle inside the table
docs: condense Chinese and English READMEs
chore(release): 0.1.7 condense docs and remove logPrefix
```

## 提交前检查

- 一个提交对应一个逻辑改动；按明确路径暂存，不用 `git add -A` 或 `git add .`。
- 由源码、插件或版本变更引起的 `dist` 重建随对应改动一起提交，不要为生成物单独提交一次；纯文档、测试或脚本改动不影响产物时，不重建也不提交 `dist`。
- `dist` 是生成物：遇到合并冲突时先解决源文件，再运行 `pnpm run build` 覆盖 `dist` 和 map，不要手工合并压缩产物。
- 不把未跟踪的草稿、截图、日志或他人的未提交文件带进提交。
- 改了 `src/` 或 `plugins/` 后先运行 `pnpm run build`，再运行 `pnpm run verify`。
- 改了界面、浏览器交互或键盘行为后运行 `pnpm run test:browser`；`verify` 不包含浏览器测试。
- 只改文档时至少运行相关检查（如 `node scripts/check-docs.mjs` 和 Prettier）。
- 检查未通过不要提交；确实无法运行时在回复里如实说明哪一项没跑或失败。

## 发布与推送

- 只在用户明确要求时推送或发布；不要把未提交、未跟踪的文件顺带提交。
- 发布前同步 `package.json` 与文档、类型声明里的版本引用，重建 `dist`，运行 `pnpm run verify` 和 `pnpm run test:browser`，再提交发布版本。
- 本包发布到 npm 官方源；本机默认源可能不同，发布时显式指定 `--registry=https://registry.npmjs.org`。遇到二步验证时请用户在终端完成网页授权，不要绕过。
- 发布后以 npm 注册表元数据为准核验版本、`latest` 标签、tarball 校验和与 `gitHead`；新版本元数据可能有几分钟延迟。
