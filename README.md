简体中文 | [English](https://github.com/babycannotsay/json-tree-kit/blob/main/README.en.md)

# json-tree-kit

**在浏览器里把 JSON 看清楚、查明白。**

[`json-tree-kit`](https://www.npmjs.com/package/json-tree-kit) 是一个可嵌入任意网页的 JSON / JSONC / JSON5 / JSONL / YAML 查看器：树形、表格、源码、对比四种视图，搜索、JSONPath、导出、类型生成、Schema 校验开箱即用。它也是 DeepSeek Harness 侧边栏预览插件 [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview) 的引擎。

[![npm version](https://img.shields.io/npm/v/json-tree-kit.svg)](https://www.npmjs.com/package/json-tree-kit) [![CI](https://github.com/babycannotsay/json-tree-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/babycannotsay/json-tree-kit/actions/workflows/ci.yml) [![MIT License](https://img.shields.io/npm/l/json-tree-kit.svg)](https://github.com/babycannotsay/json-tree-kit/blob/main/LICENSE)

**[在线试用（免安装）](https://babycannotsay.github.io/json-tree-kit/demo/)** · **[反馈问题 / 提建议](https://github.com/babycannotsay/json-tree-kit/issues/new/choose)** · [源码](https://github.com/babycannotsay/json-tree-kit)

![json-tree-kit 树形视图：在浏览器里查看嵌套 JSON](https://raw.githubusercontent.com/babycannotsay/json-tree-kit/main/.github/assets/readme-tree.png)

## 先选你的场景

### 1. 我只想在 DeepSeek Harness 里把 JSON 展开看

不用写代码，装一次 [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview) 插件：

```bash
npm install -g dsh-json-tree-preview
# 也可以在 DSH 的插件管理器中搜索 / 安装 dsh-json-tree-preview
```

在插件管理器中启用它并刷新 GUI，然后在右侧边栏打开任意 `.json` / `.jsonc` / `.json5` / `.jsonl` / `.ndjson` 文件：它会渲染成可折叠的树，支持搜索、JSONPath、表格视图，超过 5 MiB 的 JSON 也能打开。

> **没跑通，或者用起来别扭？** 请直接[反馈](https://github.com/babycannotsay/json-tree-kit/issues/new/choose)，哪怕只写「打开某文件后是空白的」也很有用。不确定是插件还是查看器的问题也没关系，贴在这里就行。

### 2. 我先看看它长什么样

打开[在线 Demo](https://babycannotsay.github.io/json-tree-kit/demo/)，可以打开本地 JSON 文件、粘贴一段文本，或直接选内置示例。Demo 完全在浏览器里运行，内容不会上传。

### 3. 我想把它嵌进自己的网页 / 应用

```bash
npm install json-tree-kit
```

```jsx
import { createJsonTree } from 'json-tree-kit';
// 宿主提供 React 19；想零依赖可直接用下方内置 React 的 IIFE 单文件版
const app = createJsonTree({ locale: 'zh', theme: 'auto' });
const Preview = ({ text, path, onChange }) => <app.JsonTreeView text={text} path={path} onChange={onChange} />;
```

或者用 `<script>` 引入 IIFE：

```html
<div id="viewer" style="height: 600px"></div>
<script src="./dist/json-tree-kit.iife.min.js"></script>
<script>
  const app = window.JsonTreeKit.createJsonTree({ locale: 'auto', theme: 'auto' });
  app.mount('#viewer', { text: '{"hello": ["world", 42]}', path: 'demo.json' });
</script>
```

更多示例与选项见下方 [API 参考](#api) 和 [`examples/demo.html`](https://github.com/babycannotsay/json-tree-kit/blob/main/examples/demo.html)。

## 能做什么

| 表格视图（对象数组）                                                                                            | JSONPath 查询与共享结果面板                                                                                             |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| ![表格视图](https://raw.githubusercontent.com/babycannotsay/json-tree-kit/main/.github/assets/readme-table.png) | ![JSONPath 查询](https://raw.githubusercontent.com/babycannotsay/json-tree-kit/main/.github/assets/readme-jsonpath.png) |

- **四种视图**：树形（虚拟滚动、可折叠、只读）、源码编辑、对象数组表格、与另一份文档做文本 / 树级对比。
- **查询与定位**：全局筛选、JSONPath 查询（过滤、函数、自定义函数），查询结果在共享结果面板里以树或表格查看，可复制、导出，或回到主树定位。
- **不止是查看**：导出 / 转换（JSON、JSONL、YAML、CSV / TSV）、TypeScript 类型与 JSON Schema 生成、JSON Schema 校验、字符串解码（Base64、URL、JWT 等）、关键信息（关注字段看板）、本地 / 自定义插件。
- **18 个内置插件**可单独开关；选型前建议先看[完整功能清单](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/features.md)与[已知限制](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/limitations.md)。

### 这 5 个小工具是干嘛的

- **关键信息（关注字段看板）**：不是自动摘要。反复看同一结构的接口返回或日志、每次都关心订单号、状态、金额时，把「标签 → JSONPath」存成模板；下次打开匹配结构的 JSON 会自动把那些字段列出来，并可定位回原节点。也支持导入模板。
- **类型生成**：照着当前 JSON 或选中子树，生成 TypeScript 类型或 JSON Schema 草稿，省得照着数据手写接口定义。
- **Schema 校验**：拿一份已有的 JSON Schema 检查当前 JSON 是否符合；有问题时点一下报错，可定位到树节点。
- **值解析**：选中字符串或数字，自动识别并解码夹在里面的 Base64、URL、JWT、HTML 实体、时间戳等；能解成 JSON 的可以展开查看。
- **JSON 转义**：给一段文本加上 / 去掉 JSON 字符串需要的引号和转义（如 `\n`、`\"`），结果只读，不改写原文档。

## API

### `createJsonTree(options)`

| 选项                | 默认值                 | 说明                                                                                |
| ------------------- | ---------------------- | ----------------------------------------------------------------------------------- |
| `storageKeyPrefix`  | `'json-tree-kit:'`     | `localStorage` 键前缀                                                               |
| `globalName`        | `'JsonTreeKitPlugins'` | 全局插件 API 名称（暴露 `register`、`__reportError` 等）                            |
| `locale`            | 未设置（自动）         | `'zh'`、`'en'`、其他 BCP 47 标签或 `'auto'`；自动探测宿主 / 浏览器语言和页面 `lang` |
| `theme`             | `'auto'`               | `'light'`、`'dark'` 或跟随系统的 `'auto'`                                           |
| `excludePlugins`    | `[]`                   | 不注册的内置插件 id，如 `['source-editor']`                                         |
| `extraPlugins`      | `[]`                   | 追加自定义插件（需字符串 `id` 与函数 `activate`），默认启用                         |
| `jsonPathFunctions` | 未设置                 | 自定义 JSONPath 函数映射，供查看器与插件共享                                        |

界面内置中英文；插件可通过 `core.locale.add` 追加词典。

**返回对象**

| 成员                                 | 说明                                         |
| ------------------------------------ | -------------------------------------------- |
| `JsonTreeView` / `SidebarJsonViewer` | 完整查看器组件（后者为别名）                 |
| `JsonTreeBody`                       | 供宿主布局使用的主体组件                     |
| `JsonPasteTab`                       | 独立的“粘贴 JSON”页签组件                    |
| `mount(target, props?)`              | 命令式挂载，返回 `{ root, update, unmount }` |
| `setLocale(locale?)`                 | 设置或清除手动语言；同一模块副本的实例共享   |
| `setTheme(theme)`                    | 设置当前实例主题，不持久化                   |
| `dispose()`                          | 清理主题监听，不卸载 React 根                |
| `pluginStore`                        | 插件内核存储                                 |
| `version` / `apiVersion`             | `'0.1.8'` / `3`                              |

### 组件 Props

| Prop               | 类型                                                              | 说明                                           |
| ------------------ | ----------------------------------------------------------------- | ---------------------------------------------- |
| `text`             | `string`                                                          | 原始文档文本，优先于 `content`                 |
| `content`          | `string` 或 `{ kind: 'text', text }` 或 `{ kind: 'bytes', data }` | 结构化内容；字节按 UTF-8 解码                  |
| `path`             | `string`                                                          | 文件名 / 路径，决定解析格式并用于状态记忆      |
| `scope`            | `{ sessionId?, path?, ... }`                                      | 宿主身份，透传给插件                           |
| `onChange`         | `(text) => void`                                                  | 源码编辑内容变化时回调                         |
| `onReload`         | `() => void`                                                      | 宿主重新加载回调                               |
| `onLocateSource`   | `(line, column, offset) => void`                                  | 提供后启用“定位源码”；行列从 1 起，偏移从 0 起 |
| `size` / `mtimeMs` | `number`                                                          | 无法推断字节数时显示的大小 / 宿主修改时间      |

文本来源优先级：`text` → `content` 字符串 → `content.kind === 'text'` → `content.kind === 'bytes'`。`JsonTreeView` / `mount` 与 `JsonTreeBody` 均支持 `hidePaste`（隐藏“粘贴 JSON”按钮与弹窗）；`JsonTreeBody` 另接受 `hidden`、`hidePluginUi`、`styleOwnedByParent`、`t`、`pluginHost` / `pluginLiveRef`。

**粘贴查看**：支持 JSON / JSONC / JSON5 / JSONL / YAML，输入时切换到能解析当前内容的格式，也可手动选择，内容仅保存在内存。YAML 仅在根为对象 / 数组且属于安全子集时自动识别，纯标量需手动选择。`JsonPasteTab` 为无 props 的独立粘贴页签。

### 命名导出

`dist/json-tree-kit.esm.js` 与 `dist/json-tree-kit.cjs` 共享以下导出（IIFE 上为 `window.JsonTreeKit.*`），完整签名见 [`types/api.d.ts`](https://github.com/babycannotsay/json-tree-kit/blob/main/types/api.d.ts)：

- 入口：`createJsonTree`（默认导出）、`createPluginStore`、`createViewSession`
- 解析、粘贴与树：`parseDocument(text, tolerant?)`、`parseJsonl(text, tolerant?)`、`parseYaml(text)`、`isStructuredYaml(text)`、`PASTE_FORMATS`、`detectPasteFormat(text, preferred?)`、`createPastedEntry(text, format)`、`pastePath(entry)`、`buildTree`、`computeRows`、`defaultExpanded`、`nodePath`、`findNodeByPath`
- 类型与转义：`inferType`、`mergeTypes`、`generateTypeScript`、`generateJsonSchema`、`escapeJsonString(value, options?)`、`unescapeJsonString(value, options?)`
- JSONPath 与其余：`createJsonPathFunctionRegistry(initialFunctions?)`、`evaluateJsonPath(root, expression, options?)`、`parseQueryAst(expression, options?)`、`CSS`、`EN`、`ZH`、`PLUGIN_NAMES`、`setLocaleService`、`resolveText`、`VERSION`、`API_VERSION`、`DEF_ID`、`NS`、`EXTENSIONS`

## 反馈与支持

对这个项目最有帮助的不是一个 Star，而是一次真实使用后的反馈：

- **遇到问题** → 选 [Bug 反馈表单](https://github.com/babycannotsay/json-tree-kit/issues/new/choose)里的「报告问题 / Bug report」。尽量贴上脱敏后的最小 JSON 示例和复现步骤；查看器底部状态栏能看到 `json-tree-kit` 版本。
- **说一句感受** → 选「使用反馈 / Usage feedback」。哪怕只是「打开了，但搜索入口没找到」「装完没反应」，两分钟就够，也能帮助项目决定下一步先修什么。
- **想要新功能** → 选「功能建议 / Feature request」，重点写你卡在什么场景，不必先想好实现。
- **不确定算不算 Bug** → 去 [Discussions](https://github.com/babycannotsay/json-tree-kit/discussions) 随便聊。

所有提交都会看；能复现的问题优先修，并会在 issue 里同步进展。

## 文档

| 文档                                                                                                                                                                                    | 内容                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| [功能清单](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/features.md) · [English](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/features.en.md)         | 18 个内置插件的具体行为、持久化范围                    |
| [插件开发](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/plugins.md) · [English](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/plugins.en.md)           | 插件生命周期、扩展点、`core` API、自定义 JSONPath 函数 |
| [已知限制](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/limitations.md) · [English](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/limitations.en.md)   | 格式、性能、JSONPath、Schema 等行为边界                |
| [开发与校验](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/development.md) · [English](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/development.en.md) | 本地构建、测试与覆盖率门槛                             |
| [发布到 npm](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/release.md) · [English](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/release.en.md)         | 维护者的发布流程                                       |
| [English README](https://github.com/babycannotsay/json-tree-kit/blob/main/README.en.md)                                                                                                 | English overview                                       |

## 版本与许可

- 版本 `0.1.8`，插件 API 版本 `API_VERSION = 3`
- 样式随组件以 `<style>` 注入，无独立 CSS；ESM / CJS 需宿主提供 React 19，IIFE 已内置 React
- 完整类型声明见 [`types/api.d.ts`](https://github.com/babycannotsay/json-tree-kit/blob/main/types/api.d.ts)，以 [MIT 许可](https://github.com/babycannotsay/json-tree-kit/blob/main/LICENSE)开源

如果它帮你省了时间，欢迎在 [GitHub](https://github.com/babycannotsay/json-tree-kit) 点个 Star，让更多正在被 JSON 折磨的人看到它。
