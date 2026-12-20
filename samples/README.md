# 大文件测试样本

`samples/large/` 下是 [bench/make-fixtures.mjs](../bench/make-fixtures.mjs) 生成的确定性样本，全部为合成数据，不含真实业务信息。该目录已加入 `.gitignore`，不会进入版本库或 npm 包。

> **在 DSH 里打开显示“空文档”？** DSH 的侧栏文件查看器（better-sidebar）对超过 **5 MiB** 的文件走 `largeFile` 只读分页路径，不再把全文传给第三方查看器；当前 `dsh-json-tree-preview` 适配器没有消费 `largeFile` / `fs.readPage`，所以会拿到空内容。这是宿主适配器限制，不是文件格式问题（浏览器里打开正常）。**在 DSH 中测试请用下表中 ≤5 MiB 的样本；>5 MiB 的样本请用浏览器（demo.html 或你的浏览器宿主）打开。**

| 文件                 | 大小    | 节点数    | DSH 侧栏 | 结构 / 用途                                                                 |
| -------------------- | ------- | --------- | -------- | --------------------------------------------------------------------------- |
| `records-20k.json`   | 4.20MB  | 280,001   | ✅       | 2 万条日志记录（9 列，含嵌套 user/tags）；中等基线：搜索 `info`、表格、排序 |
| `array-100k.json`    | 3.41MB  | 400,001   | ✅       | 10 万个 `{ i, nested: { deep } }`；宽数组、搜索 `9`、全部展开、按 `i` 排序  |
| `array-135k.json`    | 4.68MB  | 540,001   | ✅       | 13.5 万个同类对象；5 MiB 以内节点最多的样本，接近 DSH 上限                  |
| `compact-100k.jsonl` | 3.13MB  | 500,001   | ✅       | 10 万行紧凑 JSONL（`{i,v,n:{d}}`）；5 MiB 以内的重载 JSONL                  |
| `logs-30k.jsonl`     | 4.29MB  | 210,001   | ✅       | 3 万行日志 JSONL；5 MiB 以内的常规 JSONL                                    |
| `logs-50k.jsonl`     | 7.16MB  | 350,001   | ❌       | 5 万行日志 JSONL；>5 MiB，浏览器打开测 JSONL 流                             |
| `logs-100k.jsonl`    | 14.34MB | 700,001   | ❌       | 10 万行日志 JSONL；>5 MiB，重载 JSONL                                       |
| `records-100k.json`  | 21.17MB | 1,400,001 | ❌       | 10 万条日志记录；>5 MiB，重载挂载/内存/表格                                 |
| `records-10k.jsonc`  | 2.11MB  | 140,001   | ✅       | 1 万条记录，带 `//`、`/* */` 注释和尾逗号；JSONC 容错解析与源码定位         |
| `numbers-200k.json`  | 1.23MB  | 200,001   | ✅       | 单个包含 20 万个数字的数组；超宽根数组、海量搜索命中（试试 `9`）            |
| `deep-1500.json`     | 0.01MB  | 1,501     | ✅       | 对象嵌套 1500 层；深层展开（已验证可全部展开，3001 行）                     |

## 在 DSH 中建议的测试顺序（全部 ≤5 MiB）

1. 打开 `records-20k.json`：滚动、展开单个节点、搜索 `info`（6,667 命中）、切表格按 `latencyMs` 排序。
2. 打开 `array-135k.json`（540,001 节点，4.68MB）：搜索 `9`、按 `i` 排序、“全部展开”；这是 DSH 里能打开的最大节点量样本。
3. 打开 `compact-100k.jsonl`（500,001 节点，3.13MB）和 `logs-30k.jsonl`：验证 JSONL 的加载、搜索 `info`、点击结果定位。
4. 打开 `records-10k.jsonc`：验证注释和尾逗号容错；打开 `deep-1500.json` 逐层展开到最后。

浏览器（不受 5 MiB 限制）：用 `examples/demo.html` 或你的浏览器宿主再测 `records-100k.json`、`logs-50k.jsonl`、`logs-100k.jsonl`。

重新生成（默认写入 `samples/large`，也可传自定义目录）：

```bash
node bench/make-fixtures.mjs
node bench/make-fixtures.mjs D:/tmp/json-fixtures
```
