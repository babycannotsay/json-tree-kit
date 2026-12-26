> 返回 [README](../README.md) · [发布到 npm](release.md) · [English](development.en.md)

# 开发与校验

```bash
pnpm install
pnpm run build        # 重建 dist 未压缩 / 压缩产物与 sourcemap
pnpm test             # Node 单元 / 组件 / 契约测试（314 项）
pnpm run test:browser # Playwright 浏览器冒烟、demo 与 axe 可访问性检查（6 项）
pnpm run test:coverage # 覆盖率门槛：行 85 / 分支 75 / 函数 80
pnpm run lint         # ESLint
pnpm run format:check # Prettier 检查（pnpm run format 自动格式化）
pnpm run pack:smoke   # npm pack 产物入口与类型声明冒烟
pnpm run verify       # 构建、许可、文档一致性、lint、格式、覆盖率测试与打包冒烟
pnpm run licenses     # 依赖变化后重新生成 THIRD-PARTY-LICENSES.md
```

修改 `src/` 或 `plugins/` 后需重新构建并运行 `pnpm run verify`；当前测试共 322 项（Node 314 项、真实浏览器 8 项）。npm 发布入口为 `dist/` 下的压缩版 `json-tree-kit.esm.min.js` / `json-tree-kit.min.cjs` / `json-tree-kit.iife.min.js`（附 `.map`），同时保留未压缩调试版；第三方许可详见 [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md)，发布内容由 `package.json` 的 `files` 白名单决定。
