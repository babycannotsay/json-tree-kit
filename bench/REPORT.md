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

---

## 2026-12-22 JSON 转义面板：截断预览与容器形态预判（方案 A+D）

背景：模型层 `escapeJsonString` / `unescapeJsonString` 已直接使用原生 `JSON.stringify` / `JSON.parse`（Node 中 1MB 转换 0.4–3ms，5MB 3–15ms），无需改写；瓶颈在 [`plugins/escape.js`](../plugins/escape.js) 的整段 `<pre>` 渲染，以及每次变化都对完整结果多做一次可打开性 `JSON.parse`。

改动（`plugins/escape.js`）：

- 结果超过 `ESCAPE_PREVIEW_LIMIT = 100000` 字符时，默认只把前 100,000 字符渲染进 `<pre>`，并显示“仅预览前 100,000 / 共 N 字符；复制仍会得到完整结果”的固定说明（同时作为 `aria-describedby`）；提供“显示完整预览 / 收起预览”切换。复制和“在主树打开”始终使用完整 `conversion.text`。输入、方向或外围引号变化后产生新的转换对象，自动回到截断预览。
- `canOpenInTree` 先扫描首个非空白字符，仅当结果为 `{` 或 `[` 开头时才执行校验用 `JSON.parse`；标量结果直接不显示“在主树打开”。
- 面板网格改为填满结果区可用高度：输入框与结果 `<pre>` 各自在框内滚动（`overflow:auto`、`resize:none`，面板高度由停靠栏拖动手柄调整），结果再长也不会撑高整个结果面板。桌面 1280×800 实测结果面板自身 `scrollHeight === clientHeight`，输入框与结果框各约 149px 高并可独立滚动；窄屏（<620px）两列堆叠时回退为结果面板整体滚动。

复现：`node bench/escape.mjs`（Edge headless 1280×800，生产版 `dist/json-tree-kit.iife.min.js`，单次采样，单位 ms；旧值取自本轮优化前同一脚本的多次采样区间）。

| 场景                  | 同步派发（前 → 后） | 结果首帧（前 → 后）                    | 逐字输入 1 字符（前 → 后）                      | 说明                                        |
| --------------------- | ------------------- | -------------------------------------- | ----------------------------------------------- | ------------------------------------------- |
| 转义 100KB            | 1.8–2.8 → 2.0       | 10–34 → 10                             | —                                               | 输出 113,266 字符，未截断                   |
| 转义 1MB              | 10.4–12.7 → 10.3    | 288–298（长任务 256）→ 197（无长任务） | 155（长任务 88）→ 85（无长任务）                | 输出 1,159,794 字符，DOM 仅 100,000         |
| 转义 5MB              | 57–71 → 66.5        | 1674–1877 → 950（长任务 109）          | 1011（长任务 737+194）→ 355（长任务 59+229+68） | 输出 5,798,948 字符，DOM 仅 100,000         |
| 反转义 → 607KB JSON   | 5.1–6.4 → 6.1       | — → 82（无长任务）                     | —                                               | 仍可“在主树打开”，预览截断                  |
| 反转义 → 3.1MB JSON   | 21.1–23.4 → 23.2    | — → 258（长任务 59）                   | —                                               | 仍可“在主树打开”，解析校验成本仍在          |
| 反转义 → 607KB 纯文本 | 3.5–5.4 → 3.1       | — → 42（无长任务）                     | —                                               | 跳过额外 `JSON.parse`，不再出现“在主树打开” |

要点：

- 1MB 转义的首帧下降约三分之一、逐字输入从 155ms 降到 85ms 且长任务消失；5MB 首帧约减半、逐字输入约降到三分之一。
- 剩余成本主要来自超大 `<textarea>` 自身的原生布局：单独用原生非受控 textarea（含 `wrap="off"` 试验）逐字输入，1MB 约 61–82ms、5MB 约 240–345ms/字符。要再往下压只能改输入形态（分段/只读/文件导入）或延后预览更新（方案 B），本轮未做。
- 方案 D 的收益只在反转义标量/纯文本时可见（约 1–3ms/0.6MB），大 JSON 仍需完整校验解析 59ms 左右。

---

## 2026-12-24 JSONPath 输入卡顿：防抖求值与有界预览

背景：在 280k 节点文档上输入 `$` / `$.items` 等前缀时，`$` 会命中整个文档、`$.items` 会命中 2 万条记录。旧实现每次按键都在 `QueryPanel` 同步求值、`JSON.stringify(resultValue, null, 2)`、在 `CompactJsonTree` 中先完整 `buildTree` 再判断 `nodeLimit`，最后把 7.8MB 文本和压缩 `data-json` 属性交给 `<pre>`。Node 模型层单次 `$`：求值 0.3ms、`buildTree` 73ms、pretty stringify 23ms；真实浏览器含 DOM/布局每按键约 1.3–1.6s。

改动：

1. **输入即时、求值防抖** — [`plugins/query.js`](../plugins/query.js)：输入框仍由共享 store 立即更新；结果面板使用 140ms 防抖后的表达式求值，连续按键不再触发求值/结果树重建。清空立即回到空态；首次结果到达前不闪烁“请输入查询”。
2. **结果树按节点预算提前停止** — [`src/models/tree-model.js`](../src/models/tree-model.js)、[`src/client/compact-json-tree.js`](../src/client/compact-json-tree.js)：`buildTree(rootValue, { maxNodes })` 到预算即停止并标记 `truncated`；`CompactJsonTree` 只建到 `nodeLimit + 1` 个节点，不再先完整遍历再回退。
3. **有界 JSON 预览** — 新增 [`src/models/json-preview.js`](../src/models/json-preview.js)：`stringifyJsonPreview(value, maxChars)` 逐字符生成与 `JSON.stringify(value, null, 2)` 一致的前缀，到额度立即停止，不分配完整字符串。查询结果超过 50000 节点时只渲染前 100000 字符并显示提示（原始视图与合并视图均如此），不再把整份压缩 JSON 写入 `data-json`；复制 / 导出逻辑不变。`QueryPanel` 与 `QueryMergedResultTree` 移除了渲染期的完整 pretty stringify。

复现：`node bench/query-input.mjs`（Edge 159.0.4402.72 headless、1280×800、生产版 IIFE、20k 条记录 / 280k 节点 / 4.4MB；真实键盘输入，每字符 30ms）。原始数据见 [results/query-input.json](results/query-input.json)。基线为同一脚本改动前单次采样。

| 场景（280k 节点）                          | 按键→绘制中位数（前 → 后） | 最大按键→绘制（前 → 后） | 长任务 >50ms（前 → 后）     | 最长帧间隔（前 → 后） |
| ------------------------------------------ | -------------------------- | ------------------------ | --------------------------- | --------------------- |
| 根对象：`$.items[?(@.latencyMs > 450)].id` | 6.8 → 6.2ms                | 1595 → 16ms              | 5 个 / 3237ms → 0           | 1583 → 67ms           |
| 根对象：`$..latencyMs`                     | 5.6 → 7.2ms                | 1599 → 14.5ms            | 2 个 / 1609ms → 0           | 1583 → 67ms           |
| 根对象：`$.items[0].user.name`             | 8.9 → 6.4ms                | 1486 → 16ms              | 4 个 / 2994ms → 0           | 1483 → 17ms           |
| 根数组：`$[?(@.latencyMs > 450)].id`       | 8.1 → 5.9ms                | 1545 → 15.6ms            | 3 个 / 1618ms → 1 个 / 54ms | 1533 → 67ms           |
| 停顿在 `$`、`$.items` 后继续输入（新增）   | — → 7.5ms                  | — → 16.7ms               | — → 0                       | — → 33ms              |

“停顿在重前缀”场景逐步输入 `$`（停 700ms）→ `.items`（停 700ms）→ `[0].user.name`：两次停顿后均为 100000 字符 `<pre>` 加截断提示，DOM 不再出现整棵结果树或超长属性；最终小结果仍显示交互树。防抖期间按键立即回显，结果在停顿约 140ms 后到达。

新增测试：[`tests/json-preview.test.mjs`](../tests/json-preview.test.mjs)（前缀一致性、预算截断、循环输入）、[`tests/query-input-preview.test.mjs`](../tests/query-input-preview.test.mjs)（输入即时/停顿求值、清空即时、超大前缀预览有界且无 `data-json`）、[`tests/tree-model.test.mjs`](../tests/tree-model.test.mjs)（`maxNodes` 预算）。`pnpm test` 306 项全通过。
