# AGENTS.md

写给在本仓库工作的 AI 编程助手（人类贡献者也可以参考）。**本仓库可能有多个会话同时改代码，它们共用同一个主检出目录（仓库根目录，如 `D:\project\json-tree-kit`）。主检出同一时间只能检出一个分支，所以在主检出里 `git switch`、建分支或改代码，会把其他会话的分支和未提交改动一起带乱。**

正确做法：**每个会话在自己的独立 worktree 里干活**。一个会话 = 一个 worktree + 一个新分支 + 一个 PR。

## 1. 开工：给自己建一个 worktree

先确认自己在哪里：

```bash
git rev-parse --git-dir --git-common-dir
# 两行相同 → 在主检出里（只做下面的 worktree 创建，不要改代码）
# 两行不同 → 已经在独立 worktree 里，直接用它
```

在主检出里时，创建自己的 worktree（`git fetch` 只更新引用，是安全的）：

```bash
git fetch origin
git worktree list                                    # 看已有 worktree 和分支，别撞名
git worktree add -b "ai/<type>-<topic>" \
  "../json-tree-kit-worktrees/ai-<type>-<topic>" origin/main
cd "../json-tree-kit-worktrees/ai-<type>-<topic>"    # 之后所有编辑、构建、提交都在这里
```

- `<type>` 取 `feat` / `fix` / `docs` / `refactor` / `test` / `chore`；`<topic>` 用小写英文/数字和短横线，如 `ai/docs-worktree-isolation`。分支或目录已存在就换个名字，或先问用户，不要复用别的会话的分支。
- worktree 固定放在仓库的兄弟目录 `../json-tree-kit-worktrees/`，不要放进仓库内部，免得污染主检出状态。
- **只在自己的 worktree 里**执行 `git add` / `git commit` / `git push` / `git switch` 等会改状态的操作。主检出和其他会话的 worktree 一律不碰：不切分支、不 `reset`、不 `stash`、不 `clean`、不 `worktree remove`、不强推。
- 主检出里的未提交改动属于其他会话：不要提交、不要查看后顺手带走、不要丢弃。如果用户让你接着改这些改动，先说明它们混在共享工作区里，等原会话提交或用户确认归属后，再把相关文件复制/用补丁应用到你的 worktree；不要在主检出里直接改。
- 如果你用的工具已经为本会话准备了独立 worktree（例如 DSH 的 worktree 功能），直接用它；如果它只把会话放在主检出的 `main` 上，就按上面自己建 worktree，不要切主检出的分支。

## 2. 开发与自检（在 worktree 里）

环境：Node >= 22、pnpm 11（版本固定在 `package.json` 的 `packageManager`）。新 worktree 没有 `node_modules`，先装依赖：

```bash
pnpm install --frozen-lockfile
pnpm run verify          # 构建一致性、许可、文档、lint、格式、覆盖率测试、打包冒烟
pnpm run test:browser    # 改了界面/浏览器行为时运行（CI 会跑）
pnpm run build           # 改了 src/ 或 plugins/ 后需要重建 dist
```

- 提交前运行与改动相关的检查；能跑全量就跑全量。`verify` 不包含 `test:browser`。
- 检查没过不要提交/不要建 PR；在回复里如实说明没跑或失败的项（附上错误）。

## 3. 提交（在 worktree 里）

```bash
git status --short
git diff --stat
git add <本次任务的明确文件路径…>   # 按路径添加，不要无脑 git add -A / git add .
git commit -m "<type>: <摘要>"      # 例：docs: add concurrent-session worktree workflow
```

- 只提交本次任务的文件，不要把缓存、日志、密钥带进来。
- 提交信息用 Conventional Commits：`feat:` / `fix:` / `docs:` / `refactor:` / `test:` / `chore:`，可带 scope（如 `chore(types): ...`），说明改了什么、为什么。

## 4. 推送并新建 PR（在 worktree 里）

```bash
git push -u origin "ai/<type>-<topic>"
```

然后新建一个 **base 为 `main`** 的 Pull Request，按可用性依次选一种方式：

1. 有 GitHub CLI 且已登录（`gh auth status` 成功）：

   ```bash
   gh pr create --base main --head "ai/<type>-<topic>" \
     --title "<type>: <摘要>" --body-file <正文文件>
   ```

2. 环境变量里有 `GH_TOKEN` / `GITHUB_TOKEN`（由用户环境提供，**绝不要把 token 写进文件或回复**）：

   ```bash
   curl -sS -X POST https://api.github.com/repos/babycannotsay/json-tree-kit/pulls \
     -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" \
     -d '{"title":"...","head":"ai/<type>-<topic>","base":"main","body":"..."}'
   ```

3. 两者都没有：推送后把下面的 compare 链接发给用户，请用户点开创建（本机默认没有 `gh`）：

   ```text
   https://github.com/babycannotsay/json-tree-kit/compare/main...ai/<type>-<topic>?expand=1
   ```

PR 正文至少写清：改了什么、为什么、怎么验证的（实际跑过的命令和结果）、关联 issue；涉及界面变化时附截图。PR 建好后把链接回复给用户。**不要合并 PR、不要删除分支、不要打 tag 或发布、不要推送 `main`**，除非用户明确要求。

## 5. 收尾清理（只动自己的 worktree，且用户确认后）

PR 合并或用户确认放弃后，在主检出里移除**你自己**的 worktree：

```bash
git worktree remove "../json-tree-kit-worktrees/ai-<type>-<topic>"
git branch -d "ai/<type>-<topic>"    # 未合并的分支先问用户，不要用 -D 硬删
```

不要清理别人的 worktree 或分支。会话中断时保留 worktree 即可，`git worktree list` 能看到。

## 例外

- 用户明确说「不要建分支 / 不要建 PR / 只在本地改」：按用户说的做，并在回复里说明没有提交。用户要求直接在主检出改时，先提醒会和其他会话的改动混在一起。
- 只读操作（看代码、回答问题、排查问题、`git fetch` / `git log` / `git worktree list`）不需要建 worktree。
