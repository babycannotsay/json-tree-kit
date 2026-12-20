# 大文件卡顿实测与优化报告

日期：2026-12-20；代码基线：`b8ded5c`（工作区包含既有未提交修改）。本轮改动未引入 Worker 或新依赖，未改公开导出；`dist` 已按当前 `src`/`plugins` 重建。

## 环境与方法

- 机器：AMD Ryzen 7 H 255，31.3 GB 内存，Windows 11；Node v24.19.0；Edge 159.0.4402.72（Playwright，headless，1280×800，`#viewer` 高 760px）。
- 浏览器加载生产版 `dist/json-tree-kit.iife.min.js`；用 `PerformanceObserver('longtask')` 统计主线程 >50ms 的任务，用 `requestAnimationFrame` 时间戳计算最大帧间隔。
- 挂载：`createJsonTree()` + `mount('#viewer', { text, path })`，统计从调用前到首行 `[role="treeitem"]` 渲染后 700ms 窗口。
- 搜索：真实键盘输入（每字符间隔 45ms），统计“最后一次输入事件 → 结果计数节点出现在 DOM”的延迟（内含 search 插件 140ms 防抖），长任务/帧间隔统计到结果出现后 600ms。
- 表格：点击 `[data-view="table"]` 到 `[data-table]` 出现；排序为点击对应列头到 `aria-sort` 更新。全部展开：菜单“Expand → Expand all”点击后 1.5s 窗口。
- 每个场景用一个全新页面；每项只采 1 次（重任务偶发波动，数值以量级为准）。优化前后使用同一脚本、同一机器。

复现命令：

```bash
node --expose-gc bench/large-doc.mjs   # Node 模型层分项，3 次中位数（搜索 2 次），每次前 gc()
node bench/browser.mjs                 # Edge 真浏览器主线程长任务与掉帧（约 40s）
node bench/worker-cost.mjs             # 浏览器内 parse/build 与 postMessage/structuredClone 成本
node bench/profile-mount.mjs records-20k   # CDP CPU profile + trace 细分挂载阶段
```

原始数据：[results/node-model.json](results/node-model.json)、[results/browser.json](results/browser.json)、[results/worker-cost.json](results/worker-cost.json)。

## 本轮优化内容

1. **关键信息摘要按需计算（挂载最大耗时项）** — [`plugins/key-summary.js`](../plugins/key-summary.js)。
   - 之前：宿主始终挂载隐藏面板，面板和工具栏按钮在每次挂载/树变化时都对全部节点执行 `evaluateKeySummary`（列表模板的 4 条路径正则逐节点构造 canonical path）。CDP profile 显示 records-20k 的 362ms 挂载长任务里 `pathOf` 189ms + `evaluateKeySummary` 43ms，synthetic-100k 的 529ms 里 `pathOf` 271ms + `evaluateKeySummary` 39ms。
   - 现在：面板仅在 `state.visible` 时求值，工具栏按钮仅在面板打开时显示命中数；结果按“树 + 规则签名”用 `WeakMap` 缓存，按钮与面板共享一次求值。隐藏面板/关闭状态不再触碰节点。
2. **搜索改为时间片增量扫描，并给自动展开设上限** — [`plugins/search.js`](../plugins/search.js)、[`src/client/app.js`](../src/client/app.js)。
   - `createSearchScan` 每片最多约 8ms，单遍扫描同时生成 `matches`、`matchIds` 与最多 200 条 `resultRows`；新查询取消旧任务（`scanJob` + `clearTimeout`），小树仍在第一片内同步完成。
   - `Enter` / 点击结果等仅改变选中项的操作不再重扫整棵树，只重算 active id 并更新 filter。
   - 树视图在命中数 > 2000 时不再把所有命中祖先放进 `filterOpen` 自动展开（原先 40 万节点查 `9` 命中 12 万条，会把树展开成 47 万行再提交）；结果列表、匹配高亮和点击结果展开路径保持不变。
3. **源码定位改为按目标路径裁剪的单遍扫描** — [`src/models/tree-model.js`](../src/models/tree-model.js)、[`src/client/app.js`](../src/client/app.js)。
   - 新增内部 `findSourceOffset(text, path, { jsonl })`：迭代式单遍扫描，不需要完整 AST/Map；只沿目标路径的祖先下钻，对无关子树直接跳过其值。
   - `locateChosenSource` 先查缓存，再用 `findSourceOffset` 定位单个选中节点；只有 JSON5/容错语法返回 `null` 时才回退到完整 `buildSourceMap` 并缓存整张 map。
   - `buildSourceMap` 对严格 JSON/JSONC 也优先走新的快速扫描器（JSON5 仍回退原 tolerant 路径），完整 map 构建也有约 2 倍提速。已用 258 份随机文档与 jsonc-parser 参照实现逐 key/offset 对比一致，并保留原 JSONC/BOM/JSONL 单测。
4. **测试与文档**：新增 `findSourceOffset` 单测、2100 条命中不自动展开且可跳转的 UI 测试；调整 key-summary 隐藏面板的断言；README 中英文更新测试数量与上述行为说明。

## 优化前后对比（Edge 实测，ms）

| 场景（节点 / 文本）             |  挂载首行 | 挂载最长任务（总长任务）         | 搜索：末键→结果（含 140ms 防抖） | 搜索最长任务 | 表格切换最长任务 | 排序最长任务 | 全部展开最长任务 |
| ------------------------------- | --------: | -------------------------------- | -------------------------------- | ------------ | ---------------- | ------------ | ---------------- |
| tiny 基线（1.4k / 21KB）        |   84 → 71 | 76 → 66                          | 168 → 157                        | 0 → 0        | 51 → 54          | 0 → 0        | 0 → 0            |
| records-20k（280k / 4.4MB）     | 501 → 269 | 362 → 133                        | 202 → 164                        | 55 → 0       | 129 → 107        | 75 → 64      | 0 → 0            |
| array-100k 合成（400k / 3.6MB） | 636 → 277 | 529 → 169                        | 250 → 176                        | 109 → 0      | 75 → 81          | 0 → 0        | 116 → 99         |
| jsonl-50k（350k / 7.1MB）       | 635 → 356 | 425（合计 481）→ 149（合计 213） | 233 → 169                        | 92 → 0       | 105 → 98         | 54 → 56      | 50 → 0           |

要点：

- 挂载最长任务：280k 节点 362→133ms，400k 节点 529→169ms；首行时间约减半。
- 搜索：三种大文档的搜索长任务全部降到 0（原先 55–109ms），末键到结果只剩约 17–36ms 的工作量（其余是 140ms 防抖）。
- 表格切换、排序基本不变（不在本轮优化范围）；单次采样有 ±10ms 级波动。
- tiny 基线挂载仍有约 66ms 长任务，说明挂载路径还有固定开销。

### 源码定位与源码映射（Node 中位数，ms）

| 场景（节点 / 文本）           | 完整 `buildSourceMap`（前 → 后） | 单节点 `findSourceOffset`（新） |
| ----------------------------- | -------------------------------: | ------------------------------: |
| records-20k（280k / 4.4MB）   |                    217.7 → 118.0 |                            10.4 |
| array-100k（400k / 3.6MB）    |                    387.1 → 170.8 |                            11.0 |
| records-100k（1.4M / 22.2MB） |                   1717.2 → 897.1 |                            36.2 |
| jsonl-100k（700k / 15.0MB）   |                    577.3 → 372.5 |                             8.4 |

`findSourceOffset` 测的是每个数据集约第 99.9% 位置节点的深路径（如 `[99999].latencyMs`）；此前点一次“定位源码”必须同步建完整 map（0.2–1.7s），现在常见定位降到 8–36ms；完整 map 仅作为 JSON5/容错回退保留。

## 仍存在的瓶颈（本次未解决）

1. **挂载剩余 133–169ms 长任务**。优化后 profile（synthetic-100k）：主线程 JS 约 124ms（`parse` 约 20ms + `buildTree` 约 70ms + React 渲染/插件等）、Layout 约 30ms、GC 约 45ms。继续降低需要优化 `buildTree` 分配、拆分 React 提交或把解析建树放到 Worker 并设计紧凑数据协议。
2. **表格切换 81–107ms 长任务**（`buildTableModel` 在 Node 中为 47–202ms，随行数增长），排序后重渲染在 records-20k 仍有 64ms。本轮未改。
3. **全部展开**在合成 400k 节点仍为 99ms 长任务（60 万行 `computeRows` 约 48ms + 提交），records-20k 则无长任务；未改。
4. **key-summary 面板首次打开**仍会在主线程同步求值：records-20k/400k 节点约需数百毫秒（取决于模板是否含路径规则）。本次只移除了关闭状态下的求值；后续可用增量路径表或 Worker。
5. **JSONL 仍是整段同步解析**（`parseJsonl` 先 `split` 再逐行解析），本轮未做流式化；50k 行挂载仍有 149ms + 64ms 两个长任务（合计 213ms），较之前的 481ms 已明显下降。
6. **未引入 Worker**。浏览器内实测：280k 节点 `postMessage(tree)` 往返 160ms、`structuredClone(tree)` 418ms；400k 节点分别为 304ms / 571ms，均大于 parse+build 本身（约 55–95ms）。若要做 Worker，必须让数据留在 Worker、主线程只取可见页或紧凑列，否则会更慢。参见 [worker-cost.mjs](worker-cost.mjs)。

## 优化前基线明细（保留对照）

### 浏览器主线程（优化前）

| 场景                        | 挂载首行 | 挂载最长任务 / 最长帧间隔  | 搜索：结果出现 / 最长任务 | 表格切换：出现 / 最长任务 | 排序最长任务 | 全部展开最长任务 |
| --------------------------- | -------: | -------------------------- | ------------------------- | ------------------------- | -----------: | ---------------: |
| tiny 基线（1.4k / 21KB）    |       84 | 76 / 117                   | 168 / 0                   | 81 / 51                   |            0 |                0 |
| records-20k（280k / 4.4MB） |      501 | 362 / 367                  | 202 / 55                  | 154 / 129                 |           75 |                0 |
| array-100k（400k / 3.6MB）  |      636 | 529 / 533                  | 250 / 109                 | 111 / 75                  |            0 |              116 |
| jsonl-50k（350k / 7.1MB）   |      635 | 425（2 个，合计 481）/ 433 | 233 / 92                  | 134 / 105                 |           54 |               50 |

### Node 模型层（优化前，ms，中位数）

| 场景（文本大小 / 节点数）          | parse | buildTree | buildSourceMap | computeRows 全展开 | 表格模型 | 排序 | 列过滤 |   搜索全量扫描 | 堆增量 | structuredClone(tree) |
| ---------------------------------- | ----: | --------: | -------------: | -----------------: | -------: | ---: | -----: | -------------: | -----: | --------------------: |
| records-20k（4.4MB / 280,001）     |  12.6 |      40.6 |          217.7 |               12.8 |     50.2 |  5.1 |    3.9 |  17.5（6,667） |  +73MB |                 445.4 |
| array-100k（3.6MB / 400,001）      |  18.7 |      65.7 |          387.1 |               53.4 |     78.6 |  8.1 |    8.5 |    24.1（840） | +150MB |                 710.8 |
| records-100k（22.2MB / 1,400,001） |  62.4 |     231.2 |         1717.2 |              101.8 |    456.4 | 22.2 |   20.6 | 95.8（33,334） | +327MB |                     — |
| jsonl-100k（15.0MB / 700,001）     |  46.4 |     108.8 |          577.3 |               36.7 |    212.6 | 11.8 |   10.9 | 47.6（33,334） | +162MB |                     — |

注：优化前 Node 表中的“搜索全量扫描”是按旧插件逻辑镜像的模型耗时；真实 UI 搜索的长任务与延迟见浏览器表。

## 限制

- 单一桌面、单次采样、无 CPU 降频模拟；Edge headless 的帧节奏与真实窗口可能略有差异。
- 合成日志数据只覆盖“数组套对象”结构，未覆盖超深嵌套、超大字符串、非法/容错解析和 diff 视图。
- 优化后验证以同一基准脚本为准，没有把性能阈值写进 CI；后续若继续改挂载/搜索路径，建议重跑 `bench/browser.mjs` 并对比本表。
