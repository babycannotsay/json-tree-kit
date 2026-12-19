# json-tree-kit

简体中文 | [English](README.en.md)

可独立嵌入任意页面的 JSON 树形查看器：把 `.json` / `.jsonc` / `.json5` / `.jsonl` / `.ndjson` 渲染成可折叠、可搜索、可查询、可对比、可校验的交互式视图，并自带插件内核与 16 个功能插件。

本项目是从 DeepSeek Harness 侧边栏插件 [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview) 中拆出的宿主无关部分：树 / 表格 / 对比等视图、样式、国际化、解析与建树模型、插件内核，以及全部内置功能插件都在本包内；DSH 侧边栏注册、宿主原生编辑器等适配逻辑留在独立的适配包仓库（见[与 DSH 适配包的关系](#与-dsh-适配包的关系)）。

- 版本 `0.1.1`，插件 API 版本 `API_VERSION = 3`
- 无独立 CSS 文件：样式随组件以 `<style>` 注入
- 体积（未压缩）：ESM / CJS 各约 720 KB（React 外置），IIFE 约 1.4 MB（已打包 React 与 ReactDOM）
- 公共类型声明见 [`types/api.d.ts`](types/api.d.ts)

## 功能总览

| 能力 | 实现 | 入口与要点 |
| --- | --- | --- |
| 数据格式与错误定位 | 核心 | `.json` 严格解析；`.jsonc` / `.json5` 容错（注释、尾逗号、JSON5 字面量等）；`.jsonl` / `.ndjson` 每个非空行一个值。解析失败显示消息、`line · column`、出错行原文与 `^` 游标 |
| 树形视图 | 核心 | 默认视图。虚拟滚动、按类型着色、缩进参考线、闭合括号行、容器预览、可点击面包屑、状态栏（节点数 · 大小） |
| 源码编辑 | `source-editor` | 工具栏“树形 / 源码编辑”切换；宿主提供 `TextEditor` 时用宿主编辑器，否则用内置 textarea；每次编辑实时更新树并回调 `onChange` |
| 表格视图 | `table-view` | 非空对象数组转为表格：列排序、嵌套对象展开为列、固定列、拖拽调整列序与列宽、嵌套子表、行号一键复制 |
| JSON 对比 | `diff` | 与粘贴 / 拖入 / 选择的另一份 JSON 做 git 风格行级 diff：并排或统一布局、只看差异、忽略键顺序、复制 unified patch |
| 搜索筛选 | `search` | 范围 全部 / 键 / 值 / 路径，大小写与正则开关，结果列表，`Enter` / `Shift+Enter` 步进；同时过滤表格行与对比差异行 |
| JSONPath | `query` | 查询框 + 结果面板；复制选中节点的 JSONPath；由选中标量反向生成过滤表达式 |
| 导出 / 转换 | `export` | 美化 JSON、压缩 JSON、CSV、YAML → 复制或下载 |
| 值解析 | `strings` | 选中字符串 / 数字时解析 Base64、URL 编码、JWT、Unix 时间戳、ISO 日期、内嵌 JSON |
| JSON Schema 校验 | `schema` | draft-07 / 2020-12 实用子集；错误逐条列出并可点击定位；不支持的关键字给出警告 |
| 关键信息摘要 | `key-summary` | 用正则或路径表达式规则抽取关键字段，向上聚合到最近公共祖先形成可折叠 JSON；支持模板自动匹配、编辑、导入导出 |
| 浏览辅助 | 核心插件 | 复制值、复制路径、定位源码、键盘导航、展开控制、键名排序、彩虹括号 |
| 插件体系 | 核心 | 内置插件面板开关、本地 `.js` 插件、`extraPlugins` / `excludePlugins`、`window[globalName].register(...)` |

## 快速开始

### 普通 HTML（IIFE 单文件）

先安装依赖并构建（首次或修改源码后）：

```bash
npm install
npm run build
```

然后在 HTML 中引入单个 IIFE 文件即可，无需额外 CSS：

```html
<div id="viewer" style="height: 600px"></div>
<script src="./dist/json-tree-kit.iife.js"></script>
<script>
  const app = window.JsonTreeKit.createJsonTree({
    storageKeyPrefix: 'my-app:',
    locale: 'auto',            // 'zh' | 'en' | 'auto' | 其他语言标签；省略/auto 为自动
    theme: 'auto',             // 'light' | 'dark' | 'auto'
  });

  const handle = app.mount('#viewer', {
    text: '{"hello": ["world", 42]}',
    path: 'demo.json',
    onChange(text) { console.log('edited', text); },
  });

  // 后续更新内容或卸载：
  // handle.update({ text: nextText, path: 'another.json' });
  // handle.unmount();
</script>
```

- `window.JsonTreeKit` 是 IIFE 的全局导出，包含 `createJsonTree` 与全部命名导出；React / ReactDOM 已打进该文件。
- `app.mount(target, props)` 的 `target` 可为元素或选择器；找不到目标会抛错。返回 `{ root, update(nextProps), unmount() }`。`update` 把新 props **浅合并**进旧 props 后重渲染；`unmount` 只卸载 React 根。
- 完整示例（文件选择、示例切换、主题 / 语言切换）见 [`examples/demo.html`](examples/demo.html)，可直接双击打开，也可用静态服务器访问。

### ES Module / CommonJS

```js
import { createJsonTree, parseDocument, buildTree } from 'json-tree-kit';
// 或：const { createJsonTree } = require('json-tree-kit/cjs');

const app = createJsonTree({ storageKeyPrefix: 'my-app:', locale: 'zh', theme: 'light' });

// 已有 React 项目里可直接使用组件：
function Preview({ text, path, onChange }) {
  return <app.JsonTreeView text={text} path={path} onChange={onChange} />;
}
```

- `json-tree-kit` 的默认导出就是 `createJsonTree`。
- ESM / CJS 把 `react`、`react-dom`、`react-dom/client` 标为 external，运行时需要宿主提供 React 19（`peerDependencies: ^19.0.0`；`peerDependenciesMeta` 标为 optional 只是不阻止安装）。
- ESM / CJS 产物同样内联全部内置插件、样式与中英文文案，不会生成独立 CSS 文件。

## createJsonTree(options) 选项

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `storageKeyPrefix` | `'json-tree-kit:'` | `localStorage` 键前缀：展开状态、内置插件开关、本地插件脚本、key-summary 配置都基于它 |
| `globalName` | `'JsonTreeKitPlugins'` | 安装到 `window[globalName]` 的插件注册 API 名称。该对象只暴露 `version`、`apiVersion`、`register(feature)`、`__reportError(owner, error)`；与 IIFE 全局 `JsonTreeKit` 不是一回事 |
| `locale` | 未设置（自动） | `'zh'`、`'en'`、任意 BCP 47 风格标签、`'auto'` 或 `null`。假值不改变当前语言；`'auto'` 清除手动语言，回到自动探测 |
| `theme` | `'auto'` | `'light'`、`'dark'` 或 `'auto'`；其他值按 `'auto'` 处理 |
| `excludePlugins` | `[]` | 不注册的内置插件 id 数组，例如 `['source-editor']` |
| `extraPlugins` | `[]` | 追加的自定义插件定义数组（须有字符串 `id` 与函数 `activate`）。它们排在被过滤后的内置插件之后，和内置插件一样默认启用，在插件面板中作为内置项展示（可停用、不可在面板删除） |
| `logPrefix` | `'[json-tree-kit]'` | 控制台日志前缀 |

**语言与主题**：界面只内置中文与英文两套文案。自动探测顺序为：宿主语言服务 `localeService.getLocale().active` → 手动 `setLocale` 的值 → `navigator.language` → `document.documentElement.lang` → `'en'`；以 `zh` 开头用中文，其余用英文。插件可通过 `core.locale.add` 追加其他语言的词典。`theme: 'auto'` 实时跟随 `prefers-color-scheme`。

**返回对象**：

| 成员 | 说明 |
| --- | --- |
| `JsonTreeView` | 完整查看器组件（`SidebarJsonViewer` 是它的别名） |
| `JsonTreeBody` | 查看器主体组件，供宿主布局嵌入（多几个宿主逃生口 props，见下） |
| `JsonPasteTab` | 独立的“粘贴 JSON”页签组件，无 props；不接 `onChange` / `onReload` / `onLocateSource`，内容只在内存中 |
| `mount(target, props?)` | 命令式挂载，返回 `{ root, update(nextProps), unmount() }` |
| `setLocale(locale?)` | 设置或清除手动语言。**模块级共享**：同一模块副本创建的所有实例会一起切换 |
| `setTheme(theme)` | 设置当前实例的主题；不持久化 |
| `dispose()` | 清理当前实例的主题媒体查询监听与主题订阅；不卸载 React 根，也不注销全局插件 API |
| `pluginStore` | 插件内核存储（`state`、`subscribe` 等，见[插件体系](#插件体系)） |
| `version` / `apiVersion` | `'0.1.1'` / `3` |

> `createJsonTree()` 的返回值**不包含**解析、模型或内核辅助函数；它们是入口模块的命名导出（见[命名导出](#命名导出esm--cjs-入口)），例如 `import { parseDocument } from 'json-tree-kit'`。

## 组件 Props

### `JsonTreeView` / `SidebarJsonViewer`

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `text` | `string` | 原始文档文本，优先级高于 `content` |
| `content` | `string` 或 `{ kind: 'text', text }` 或 `{ kind: 'bytes', data }` | 结构化内容；`data` 可为 `ArrayBuffer` 或 `ArrayBufferView`，按 UTF-8 解码，其字节数用于状态栏大小 |
| `path` | `string` | 文件名 / 路径：决定按扩展名的解析规则，并参与展开状态与按文件记忆的键 |
| `scope` | `{ sessionId?, path?, ... }` | 宿主身份；`scope.sessionId + path` 用作查看模式（树 / 源码）的记忆键，并透传给插件 |
| `onChange` | `(text) => void` | 源码编辑器每次内容变化时回调（内置 textarea 与宿主编辑器均会触发） |
| `onReload` | `() => void` | 宿主重新加载回调，透传给插件 |
| `onLocateSource` | `(line, column, offset) => void` | 提供后启用“定位源码”；行、列从 1 开始，`offset` 从 0 开始 |
| `size` | `number` | `content` 无法推断字节数时，用于状态栏显示的大小 |
| `mtimeMs` | `number` | 宿主提供的最后修改时间，透传给源码编辑器 / 插件 |

文本来源顺序：`text`（字符串）→ `content`（字符串）→ `content.kind === 'text'` → `content.kind === 'bytes'`。都没有时显示空状态；`bytes` 解码失败按无内容处理。

### `JsonTreeBody`（宿主适配器 / 插件作者）

在 `JsonTreeViewProps`（去掉 `content` 后重新声明）之上增加：

| Prop | 说明 |
| --- | --- |
| `hidden` | 以 `display: none` 隐藏，不销毁内部状态 |
| `hidePaste` | 隐藏工具栏的“粘贴 JSON”按钮 |
| `hidePluginUi` | 隐藏工具栏的“插件”面板入口 |
| `styleOwnedByParent` | 不输出内联 `<style>`，由宿主自行提供样式（可用导出的 `CSS`） |
| `t` | 覆盖翻译函数 `(key) => string` |
| `pluginHost` / `pluginLiveRef` | 供宿主连接层共享插件会话；单独使用时不传，组件会自建独立实例 |

**粘贴查看**：`JsonTreeView` 工具栏有“粘贴 JSON”按钮，弹窗内粘贴文本后按严格 JSON 校验，失败显示解析错误，成功后作为临时文档在同一个查看器中查看，可“返回原文档”或“修改文本”。`JsonPasteTab` 是独立的粘贴页签（空状态 → 粘贴 → 查看 / 修改文本 / 重新粘贴），内部复用 `JsonTreeBody`，因此表格、查询、导出、校验等插件都可用。两种粘贴内容的 `path` 都是临时值，粘贴的文本只保存在内存中、不做持久化，关闭即失。

## 内置功能详解

16 个内置插件默认全部启用，可在工具栏“插件”面板逐个停用（状态持久化）。下面按功能说明行为与边界。

### 树形视图（核心）

- 虚拟滚动：只渲染可见窗口内的行；展开 / 折叠是本地状态，按 `path` 持久化（见[持久化](#持久化与状态)）。
- 节点按类型着色，容器显示 `{…} N fields` / `[…] N items` 预览；展开后带开闭括号行与缩进参考线。
- 点击键、值或索引选中节点；底部面包屑显示根到当前节点的路径（如 `$ › nested › items › [2]`），点击任一段会展开并选中该祖先。
- 默认展开：节点总数 ≤ 400 时展开根及深度 ≤ 1 的容器；更大的树只展开根。
- 状态栏显示 `<节点数> nodes · <大小> KB`（大小未知时只显示节点数）。版本号显示在底部栏右侧。

### 源码编辑（`source-editor`）

- 工具栏“树形 / 源码编辑”切换。编辑内容会实时写回当前查看的文档（树随之更新）并调用 `onChange(text)`；保存到磁盘 / 持久化由宿主在 `onChange` 里处理。
- 若运行环境在 `globalThis.__dshJsonTreeEditorExports__` 暴露了 `TextEditor` 组件，则用宿主原生编辑器渲染（传入 `content`、`language: 'json'`、`line`、`offset`、`onChange`，并接收主组件的 `onChange` 回调）；否则使用内置 textarea（无语法高亮，显示行数）。
- 这两条路径由同一个内置 `source-editor` 插件承载；宿主也可以用 `extraPlugins` 注入自己的同 id / 同能力插件，并 `excludePlugins: ['source-editor']` 排除内置版。

### 表格视图（`table-view`）

- **何时可用**：当选中节点是非空且元素全为对象的数组，或（选中节点不满足时）根节点满足该条件，工具栏出现“表格”按钮；相同条件的数组节点旁还会显示一个小表格图标，点击会选中该节点并直接进入表格视图。
- **列**：所有元素对象键的并集，按首次出现顺序；缺失单元格显示 `—`。对象值列会递归展开为点号路径列（最多 4 层、最多 100 列，超出有截断提示）；对象与原始值混合的列保留父列并追加子列。
- **排序**：点击表头按 升序 → 降序 → 不排序 循环（空值排最后）。
- **列操作**：表头可固定到左侧；拖拽表头手柄（或聚焦手柄后 `Alt+←/→`）调整列顺序；拖拽列边界调整列宽（聚焦后 `←/→` 微调、双击复位），宽度约限制在 56–900px。
- **行**：默认先渲染 200 行，可继续加载更多（每次 +200）；点击行号把整行复制为美化后的 JSON。
- **容器单元格**：对象数组显示小表格图标，点击下钻为嵌套子表，并带返回上级的面包屑；其他对象 / 数组显示摘要，点击打开详情弹层（语法高亮 JSON、复制 JSON、在树中定位，`Esc` 或点遮罩关闭）。
- 搜索词生效时，表格只保留包含命中后代的行（节点自身命中则保留全部）。列顺序、固定状态与列宽在退出表格视图后重置。

### JSON 对比（`diff`）

- 工具栏“JSON 对比”视图模式。左侧是当前文档的根值，右侧粘贴、拖入或选择另一份文本；右侧按 JSON → JSONC → JSON5 → JSONL 的顺序尝试解析，失败时显示解析错误。只比较根值，不比较整段源码文本。
- 默认：并排布局、只看差异、忽略对象键顺序。可切换并排 / 统一（单列）布局、只看差异 / 完整范围、忽略键顺序开关。
- 比较前双方都格式化为 2 空格 JSON。忽略键顺序会递归排序对象键（数组元素顺序不变）；关闭后按原键序比较。本质是 **git 风格的行级 diff**，不是结构级语义 diff，因此键顺序不同默认会被视为无差异。
- 输入 300ms 防抖；显示新增 / 删除行数。任一侧超过 1500 行时，“完整范围”自动退化为只看差异并提示；补丁超过 3000 行时不渲染详情，但仍显示 ±行数并可复制补丁。
- “复制补丁 / Copy patch”只复制 git 风格 unified diff（可存为 `.patch` 后用 `git apply`）。
- 搜索开启时，diff 视图只保留文本命中搜索条件的行，并显示命中数 / 总行数。
- 另一份文本、布局、范围、忽略键顺序开关按文件记在内存中，刷新丢失。

### 搜索（`search`）

- 工具栏搜索框；`Ctrl/Cmd+F` 聚焦并全选；`Esc` 清空。输入 140ms 防抖，忽略首尾空白，空串不产生过滤。
- 范围：全部（默认）/ 键 / 值 / 路径。全部 = 键或原始值（容器没有值预览）；值只匹配非容器节点；路径匹配点 / 括号路径，根节点不参与。
- 开关：`Aa` 区分大小写（默认关）；`.*` 按 JavaScript 正则匹配（默认关）。非法正则显示错误并视为无匹配。
- 过滤：树中只保留命中节点及其祖先作为上下文。搜索生效时同样过滤表格行与对比视图的差异行。
- 结果面板最多显示 200 条（显示路径与值预览）；点击结果在树中选中并定位；`Enter` / `Shift+Enter` 循环下一条 / 上一条；`Esc` 清空。
- 查询词、范围与开关按文件记忆（内存，刷新丢失）。处于表格 / 对比视图时搜索框仍可用。

### JSONPath 查询（`query`）

- 工具栏查询框，输入即对当前文档根值求值；`Esc` 清空；`?` 打开语法速查；语法错误内联显示。查询按文件记忆（内存）。
- **支持的语法**：`$` 根；`.key`；`['key']` / `["key"]`；通配 `*`；数组下标（含负数）；切片 `[start:end:step]`（支持负值与负步长，`step=0` 无结果）；联合 `[0,2]` 或 `['a','b']`；递归下降 `..key`、`..*`、`..['key']`；在数组或对象上使用过滤 `[?(...)]`。
- **过滤表达式**：`@` 代表当前节点（`@`、`@.x`、`@['x']`、`@[0]`）；支持 `==`、`!=`、`<`、`<=`、`>`、`>=`、`&&`、`||`、`!`、括号，以及单 / 双引号字符串、数字、`true`、`false`、`null` 字面量。缺失属性仅在 `!=` 时为真，真值判断沿用 JavaScript `Boolean`。
- **不支持**：函数调用、正则运算符、过滤器中用 `$` 引用根、递归下降后直接接过滤 / 切片 / 下标、链式比较。
- **结果**：显示路径与最多 80 字符的值预览，列表只显示前 200 条；点击结果在树中选中并展开。求值上限为 2000 条结果 / 50000 次节点访问，超出会截断并提示。
- **复制 JSONPath**：有选中节点时底部栏出现按钮，复制规范化为 `$...` 形式的路径。
- **生成 JSONPath**：当选中节点是位于数组内的标量（字符串 / 数字 / 布尔 / null）时，底部栏出现“生成 JSONPath”。选择运算符（数字与字符串支持 `== != < <= > >=`，布尔与 null 仅 `== !=`）、比较值与返回模式（仅匹配值，或整个数组元素），实时预览生成的过滤表达式并可直接应用到查询框；过滤器生成在最近的包围数组上。
- 查询始终针对当前文档的根值求值，与当前选中节点无关；结果列表最多渲染前 200 条，数据被截断时会提示。

### 导出 / 转换（`export`）

- 树视图工具栏下方常驻导出条：格式下拉（美化 JSON〔默认，2 空格〕、压缩 JSON、CSV、YAML）+ “复制”与“下载”。每次点击时才序列化**当前文档根值**；不受搜索过滤或选中节点影响，也没有“只导出选中 / 只导出匹配结果”的选项。
- 下载用浏览器 Blob 下载；文件名取 `path` 的文件名并去掉 `.json/.jsonc/.json5/.jsonl/.ndjson` 扩展名（缺省 `document`），再加 `.json` / `.csv` / `.yaml`。浏览器下载不可用或下载失败时回退为复制到剪贴板并提示。
- **CSV 规则**：对象 → 键作表头 + 一行值；对象数组 → 所有键按首次出现顺序取并集作表头；标量数组 → 每个值一行；二维数组 → 每行一列（列数不足补空）；空数组 / 空对象 → 空串；嵌套对象 / 数组等非标量值序列化为 JSON 写入单元格，`null` / `undefined` 写为空。仅在含逗号、引号、换行时加双引号并转义引号。根标量或混合数组导出 CSV 会报错。
- **YAML 为内置简化导出器**：2 空格缩进，字符串一律用 JSON 风格双引号，非有限数与 `undefined` 输出 `null`，空容器输出 `[]` / `{}`；不是完整 YAML 实现（不支持注释、锚点、别名、块标量等）。

### 值解析（`strings`）

选中节点的值是字符串或数字时自动分析；识别到可解析内容时在树下方显示解析面板，否则不显示。没有手动开关，不持久化。

- **JWT**：必须恰好三段；前两段需为可严格 UTF-8 解码为对象的 Base64URL，且 header 含字符串 `alg` 或 `typ`。展示 payload 的折叠 JSON 树与 `exp` 的过期 / 到期状态。**不验证签名**，不展示 header 与 `iat` / `nbf`；识别为 JWT 时不再尝试 Base64。
- **Unix 时间戳**：数字，或去空白后的 10 / 13 位数字字符串；仅接受秒级 `[1e9, 1e10)` 与毫秒级 `[1e12, 1e14)` 且换算为 UTC 年份在 1970–2200 之间；显示 ISO 时间、秒、毫秒。
- **ISO 日期**：`YYYY-MM-DD`（可带时间以及 `Z`、`±hh:mm`、`±hhmm` 时区）且 `Date.parse` 成功。
- **内嵌 JSON**：字符串去空白后以 `{` 或 `[` 开头，并能按严格 JSON 解析为对象 / 数组；显示为可逐层折叠的树，可切换“按字符排序”（仅改变显示顺序，不改原值），可复制完整格式化 JSON。
- **Base64**：排除已识别为 JWT 及时间戳 / ISO 的情况；去空白后长度 ≥ 8，仅标准或 URL 安全字母表、可含 `=` 补齐，严格 UTF-8 解码，拒绝控制字符且解码结果不得等于原文。解出的 JSON 可继续嵌套展示。
- **URL 编码**：字符串含 `%`，`decodeURIComponent` 成功且结果有变化（不把 `+` 当空格）。
- 普通解析文本与复制按钮最多 400 字符（超出以 `…` 截断）；JWT / 内嵌 JSON 可复制完整美化 JSON。多种识别可同时出现。

### JSON Schema 校验（`schema`）

- 工具栏“Schema”按钮切换面板。面板中可粘贴 Schema 或选择本地文件（接受 `.json`、`.schema.json` 等）：粘贴后点击“校验 / Validate”执行；选择文件后立即校验。清空按钮清空输入与结果，`×` 仅关闭面板。输入框失焦或校验成功时保存 Schema 文本（按文件，内存）。
- 校验对象始终是当前文档根值；更换文档或修改内容后需要重新点击校验。没有打开文档、Schema 为空、不是合法 JSON 或 Schema 定义错误都会明确报错。
- Schema 用严格 `JSON.parse` 解析（不支持 YAML / JSON5 Schema），不检查 `$schema` 版本。错误列表显示路径与消息，点击错误会在树中选中并展开对应节点。
- **支持的校验关键字**（draft-07 / 2020-12 的实用子集）：
  - 基础：布尔 Schema；`type`（类型数组、有限 `number`、`integer`）；`const` / `enum`；`$ref` 仅限本地 `#` 与 `#/JSON Pointer`。
  - 数值：`minimum` / `maximum`、`exclusiveMinimum` / `exclusiveMaximum`（布尔旧式与数值新式）、`multipleOf`。
  - 字符串：`minLength` / `maxLength`、`pattern`、`format`。
  - 数组：`minItems` / `maxItems`、`uniqueItems`、`items`（对象或元组）、`prefixItems`、`additionalItems`、`contains`、`minContains` / `maxContains`。
  - 对象：`minProperties` / `maxProperties`、`required`、`propertyNames`、`properties`、`patternProperties`、`additionalProperties`、`dependentRequired`、`dependentSchemas`、`dependencies`。
  - 组合：`allOf` / `anyOf` / `oneOf` / `not`、`if` / `then` / `else`。
- `format` 实际检查：`email`、`uri`、`uuid`、`date`、`date-time`、`time`、`ipv4`、`hostname`、`json-pointer`，其他放行；`pattern` 以 JS `RegExp('u')` 编译，非法正则被忽略；远程 `$ref` 解析失败会报错。
- **不支持**的关键字作为警告列出后忽略，不阻断校验；纯注解关键字不校验。未实现 `unevaluatedProperties` / `unevaluatedItems`、`content*` 等，因此它是务实子集，不是完整官方校验器。
- 上限：校验错误 200 条、Schema 检查错误 100 条、未知关键字警告 50 条、嵌套深度 80。

### 关键信息摘要（`key-summary`）

面板默认折叠，标题显示总命中数（“N 项命中”）与“配置”入口；点配置打开规则编辑器并展开面板。

- **规则**：每条规则有 `label`、`enabled`（默认开）、`syntax`、`pattern`、`target`、`mode`。
  - `syntax: 'regex'`：`target: 'key'` 只匹配非数组项的键名；`target: 'path'` 匹配规范完整路径（如 `$.a[0].b`，根节点不参与）；`mode: 'full'` 锚定整串（`^(?:pattern)$`），`mode: 'contains'` 用原正则搜索。
  - `syntax: 'path'`：路径表达式可省略 `$`，支持 `.键`、`[n]` 索引、`[a|b]` 备选（可带引号键名）、`*` 或 `[*]` 任意子节点，例如 `analysis.[exact_five_arms_present|all_context_contracts_passed]`、`items[*].[price|size]`；选 path 语法时强制 `target: 'path'`、`mode: 'full'`。
  - 启用但为空、无效正则或无效路径的规则会被标注并跳过；停用规则直接跳过。
- **聚合方式**：规则命中的节点集合取最近公共祖先（LCA），只投影出通往命中的分支；命中节点保留完整值，未命中的兄弟字段省略；LCA 自身命中或为标量时取其值。每条规则显示一条“命中路径 + 嵌套 JSON 树”，路径可点击定位到投影 LCA。
- 交互：摘要 JSON 树可展开 / 折叠（点击或 `Enter` / 空格，显示括号、子项数与预览），点击路径在树视图中定位；最多聚合并显示前 50 个命中，超出提示；投影超过 2000 个节点时退化为静态截断的格式化 JSON（前 4000 字符）。默认展开根及第一层（节点数 ≤ 400 时）。
- **模板**：`{ name, match: { fileName: string[], rootKeys: string[], rootType: 'object' | 'array' }, rules: [...] }`。有条件的模板按 文件名 glob（忽略大小写，支持 `*` 与 `?`）+3 分、顶层键重叠 +2 分、根类型 +1 分 取最高分自动匹配，否则回退内置 `default`。内置 4 个模板（通用关键字段 `default`、接口响应、列表字段、配置摘要），其匹配条件只读；内置规则可被当前文件的规则覆盖或停用。
- 模板操作：下拉切换有效模板、“新增模板”、“保存为模板”（把当前规则存成模板）、“删除模板”、“重置 / 恢复内置模板”、“导入”、“导出”。显式选择的模板优先于自动匹配；改内置规则实际是写入当前文件的覆盖 `rules`，“恢复模板”清除覆盖。
- **持久化**：配置保存在 `localStorage` 的 `<storagePrefix>key-summary:v1`（默认 `json-tree-kit:key-summary:v1`），结构 `{ version: 1, templates, files, deletedBuiltins }`；`files` 按文件记录选中的 `templateId` 与 / 或覆盖 `rules`。删除内置模板记录在 `deletedBuiltins`，可一键重置；写入失败会提示。面板折叠状态不持久化。
- **导入 / 导出**：导出为 `key-summary-templates.json`（下载不可用时回退复制剪贴板），载荷 `{ format: 'dsh-json-key-summary', version: 1, templates: [{ name, match, rules }] }`，包含全部用户模板并把当前文件规则并入（相同规则去重，不含内置模板）。导入接受该对象、模板数组、单个模板或裸 `{ name, match, rules }`；`format` 若存在必须匹配；每项必须有 `rules` 数组；相同规则去重、同名模板追加 ` (2)` 等后缀，首个导入的模板绑定当前文件。

### 浏览辅助插件

| 插件 | 行为 |
| --- | --- |
| `copy-value` 复制值 | 悬停 / 聚焦行或刚复制完时，行尾显示复制图标。容器复制 `JSON.stringify(value, null, 2)`；字符串复制原样（不带引号）；其他标量复制 `String(value)`。成功后图标变对勾约 1.2 秒 |
| `copy-path` 复制路径 | 有选中节点时底部栏显示“复制路径”，复制 `$...` 路径，成功后短暂显示“已复制” |
| `locate-source` 定位源码 | 有选中节点且宿主提供了 `onLocateSource` 时显示“定位源码”：按源映射计算选中节点的行 / 列 / 偏移，切到源码模式并定位 |
| `shortcuts` 键盘导航 | 见下方快捷键表；焦点位于 `input` / `select` / `textarea` / `contentEditable` 或按钮内时不处理 |
| `expand-controls` 展开控制 | 工具栏“展开”下拉菜单：全部展开、全部折叠、展开到 1 / 2 / 3 / 4 层（点击外部或 `Esc` 关闭） |
| `sort-keys` 键名排序 | 工具栏按钮在 原始顺序 → 升序 → 降序 间循环（带 `aria-pressed`）。只影响显示：通过树变换对非数组容器且子节点 ≥ 2 的节点按 `localeCompare(..., { sensitivity: 'base', numeric: true })` 排序并浅拷贝，不改原数据、不改 JSON 输出；刷新后回到原始顺序 |
| `rainbow-brackets` 彩虹括号 | 纯样式：树行与表格详情的 `{}` / `[]` 按嵌套深度以 6 色循环着色，深度上限 60；浅色与深色主题各一套配色 |

**树视图快捷键（`shortcuts` 插件）**：

| 按键 | 作用 |
| --- | --- |
| `↓` / `↑` | 选中下一个 / 上一个可见节点；无选中时分别到首行 / 末行，到边界后保持不动 |
| `Home` / `End` | 跳到首行 / 末行 |
| `→` | 当前有子节点的容器若折叠则展开；若已展开则选中它的第一个子节点 |
| `←` | 当前容器已展开则折叠；否则选中父节点（根节点或无父节点不处理） |
| `Enter` / `Space` | 对有子节点的容器切换展开 / 折叠，不移动选中 |
| `Ctrl/Cmd + F` | 聚焦并全选搜索框（由 `search` 插件注册；表格 / 对比视图下仍可用） |

## 插件体系

### 内置插件一览

| id | 名称 | 注册的扩展点 | 主要作用 |
| --- | --- | --- | --- |
| `table-view` | 表格视图 / Table view | `viewModes`（`table`）、`rowActions`（`table-view-row`）、`styles` | 对象数组表格、嵌套子表、列操作 |
| `search` | 搜索筛选 / Search & filter | `toolbar`（`search-box`）、`panels`（`search-results`）、`keybindings`（`search-focus`）、`styles`、动态 `filters` | 搜索、过滤树 / 表格 / diff |
| `query` | JSONPath 查询 / JSONPath query | `toolbar`（`query-box`）、`panels`（`query-results`）、`footer`（`query-copy-jsonpath`、`query-generate-jsonpath`）、`locale`、`styles` | JSONPath 求值、复制与生成 |
| `export` | 导出 / 转换 / Export / convert | `panels`（`export-bar`）、`locale`、`styles` | JSON / CSV / YAML 复制或下载 |
| `strings` | 值解析 / String decoders | `panels`（`strings-panel`）、`locale`、`styles` | Base64 / URL / JWT / 时间戳 / ISO / 内嵌 JSON |
| `diff` | JSON 对比 / JSON diff | `viewModes`（`diff`）、`locale`、`styles` | git 风格并排 / 统一 diff |
| `schema` | JSON Schema 校验 / JSON Schema validation | `toolbar`（`schema-toggle`）、`panels`（`schema-panel`）、`locale`、`styles` | Schema 校验、错误定位、警告 |
| `key-summary` | 关键信息摘要 / Key info summary | `panels`（`key-summary`）、`locale`、`styles` | 规则抽取 + 聚合 JSON + 模板 |
| `source-editor` | 源码编辑 / Source editor | `modes`（`source`） | 树 / 源码切换，宿主编辑器或 textarea |
| `copy-value` | 复制值 / Copy value | `rowActions`（`copy-value`） | 行尾复制标量或子树 JSON |
| `copy-path` | 复制路径 / Copy path | `footer`（`copy-path`） | 复制选中节点路径 |
| `locate-source` | 定位源码 / Locate in source | `footer`（`locate-source`） | 跳转到源码行 / 列 |
| `shortcuts` | 快捷键导航 / Keyboard navigation | `keybindings` × 8 | ↑↓←→、Home、End、Enter、Space |
| `expand-controls` | 展开控制 / Expand controls | `toolbar`（`expand-controls`） | 展开全部 / 折叠全部 / 展开到 1–4 层 |
| `sort-keys` | 键名排序 / Sort keys | `toolbar`（`sort-keys`）、`treeTransforms` | 原始 / 升序 / 降序显示 |
| `rainbow-brackets` | 彩虹括号 / Rainbow brackets | `styles` | 括号按深度配色 |

内置插件的开关记录在 `localStorage` 的 `<storagePrefix>bundled-plugins:v1`，只有显式 `false` 才表示停用；`excludePlugins` 中的插件根本不会被注册。源码位于 [`plugins/`](plugins)，随构建打进 `dist`。

### 插件面板与本地插件脚本

- 工具栏“插件”按钮打开面板，列出全部已注册插件（名称、说明、状态、启用勾选框）。内置插件带“内置”标记，只能停用不能删除；停用会立即移除该插件注册的全部界面与样式，重新勾选后恢复。
- 面板内“添加插件 / Add plugin”选择本地 `.js` 文件，`window.confirm` 警告后读取源码并存入 `localStorage` 的 `<storagePrefix>plugins:v1`（脚本正文 + 启用状态 + 时间戳）。之后每次打开查看器都会以 `<script>` 方式在页面中执行该脚本；可停用 / 重新启用 / 删除 / 用同名文件替换。
- **安全边界**：本地插件脚本与应用同权限运行（可读写 `localStorage`、操作页面），只加载你信任的脚本；脚本内的同步异常会被捕获并显示在插件面板的该插件状态上，加载 / 语法 / 运行时错误也可在面板中查看。
- 脚本通过全局 API 注册功能：`window[globalName].register(feature)`。`feature` 可为 `{ id?, owner?, activate(core) }`、`{ id, title?, description?, activate }`，或直接是 `activate` 函数。脚本执行期间的注册自动归属当前脚本；面板会显示脚本中声明的 `title` / `description`（可为字符串或 `{ zh, en }`）。

本地 `.js` 示例：

```js
// node-count.js —— 在“插件”面板中添加，工具栏会多出一个“节点数”按钮
window.JsonTreeKitPlugins.register({
  id: 'node-count-plugin',
  title: { zh: '节点计数', en: 'Node count' },
  description: { zh: '点击按钮复制当前树的节点总数', en: 'Copy the node count' },
  activate(core) {
    const h = core.h;
    return core.toolbar.add({
      id: 'node-count-button',
      render: () => h('button', {
        type: 'button',
        className: core.classOf('btn'),
        title: '复制节点数',
        onClick: () => {
          const tree = core.getTree();
          core.copy(tree ? tree.nodes.length : 0);
        },
      }, '节点数'),
    });
  },
});
```

### 用 `extraPlugins` 编写插件

```js
import { createJsonTree } from 'json-tree-kit';

const countPlugin = {
  id: 'node-count',
  title: { zh: '节点计数', en: 'Node count' },
  description: '点击按钮复制当前树的节点总数',
  activate(core) {
    const h = core.h;
    const stopStyle = core.styles.add(
      `.${core.classOf('btn')}[data-node-count] { font-variant-numeric: tabular-nums; }`
    );
    const stopButton = core.toolbar.add({
      id: 'node-count-button',
      render: () => h('button', {
        type: 'button',
        className: core.classOf('btn'),
        'data-node-count': 'true',
        title: '复制节点数',
        onClick: () => {
          const tree = core.getTree();
          core.copy(tree ? tree.nodes.length : 0);
        },
      }, '节点数'),
    });
    // 返回清理函数（也可返回 { dispose() }）；停用或移除插件时调用
    return () => { stopButton(); stopStyle(); };
  },
};

const app = createJsonTree({ extraPlugins: [countPlugin] });
```

**生命周期**：每个启用插件的 `activate(core)` 被调用一次，可用 `core.toolbar.add(...)` 等返回的取消函数做精确清理；返回的函数（或 `{ dispose() }`）在插件停用 / 移除时调用，重新启用会再次激活。`activate` 抛错时，内核回滚该插件已做的全部注册，并把错误记录到插件面板与视图错误回调，该插件保持禁用状态。插件对象形状：

```ts
interface JsonTreePlugin {
  id: string;
  title?: string | { zh?: string; en?: string };
  description?: string | { zh?: string; en?: string };
  activate(core: JsonTreePluginCore): void | (() => void) | { dispose(): void };
}
```

完整类型见 [`types/api.d.ts`](types/api.d.ts)。

### `core` API

| 分类 | 成员 | 说明 |
| --- | --- | --- |
| 身份 / React | `apiVersion`、`version`、`owner`、`storagePrefix`、`prefix`、`classOf(name)`、`React`、`h` | `prefix` 为 CSS 类前缀 `json-tree-kit`；`classOf('btn')` → `json-tree-kit-btn`；`h` 即 `React.createElement` |
| 数据读取 | `getText()`、`getTree()`、`getSelectedNode()`、`getSelectedPath()`、`getVisibleNodeIds()`、`isNodeOpen(id)` | `getTree()` 返回 `{ nodes, rootId }`；`nodes` 以 id 索引，节点含 `id,key,depth,parentId,inArray,kind,value,childIds,childCount,preview` |
| 选择 / 视图 | `selectNode(id, focus?)`、`selectPath(path)`、`toggleNode(id)`、`enterView(viewId, targetNodeId?)`、`refreshTree()`、`expandAll()`、`collapseAll()`、`expandToLevel(level)` | `enterView` 切换到 `viewModes` 注册的视图；`refreshTree()` 让树按当前状态重算 |
| 交互 | `copy(value)`、`scrollToTop()`、`canLocateSource()`、`locateSource()`、`onSelection(handler)`、`translate(key)` | `copy` 把值转字符串写入剪贴板并返回是否成功；`onSelection` 订阅选中变化，回调收到 `{ tree, node, path, selected, text }`，返回取消订阅函数 |
| 状态 | `getStorageKey()`、`getPluginStorageKey(name)`、`getSavedState()`、`patchState(patch)` | `getStorageKey()` 为当前文件的展开状态键；`getPluginStorageKey(name)` = `storagePrefix + name`；`getSavedState()` / `patchState()` 读写按文件的内存状态（见[持久化](#持久化与状态)） |
| 错误 | `reportError(error)` | 把错误归属到当前插件，展示在插件面板与宿主错误回调中 |

**扩展点**（均为 `core.<扩展点>.add(item)`，返回取消注册的函数）：

| 扩展点 | item 形状与说明 |
| --- | --- |
| `toolbar` / `footer` | `{ id, render?(context), label?, title?, icon?, onClick?(core, event), when?(core, node) }`。无 `render` 时按 `label` / `icon` / `onClick` 生成按钮；`when` 返回假时不渲染。`footer` 位于树底部面包屑栏 |
| `rowActions` | 树行行尾动作，`{ id, render?(context), when?(core, node), onClick?(node, core, event) }`；`context.node` 为行节点 |
| `panels` | 位于工具栏下方、树内容上方的常驻面板，`{ id, render(context), when? }`。`viewModes` 全屏视图激活时不渲染 |
| `viewModes` | 工具栏整屏视图：`{ id, label, title, icon, available?(core), enter?(context), render(context) }`。`available` 为假时隐藏按钮；`render` 收到 `{ core, tree, text, t, selectedNode, selectedPath, filter, exit() }`；再次点击工具栏按钮或调用 `exit()` 退出 |
| `modes` | 顶层查看模式（如 `source`）：`{ id, label, title, available?(core), render(context) }`。源码编辑器通过它接入工具栏的“树形 / 源码编辑”切换 |
| `keybindings` | `{ id, key, ctrl?, alt?, shift?, handler(core, event) }`。`key` 与 `event.key` 忽略大小写比较；`ctrl` 同时匹配 Ctrl 或 Cmd；修饰键需完全一致；`handler` 返回 `false` 则不 `preventDefault`。焦点在输入控件内是否响应由处理器自行判断。全屏视图模式下只有 `id === 'search-focus'` 的绑定仍会触发 |
| `treeTransforms` | `add(tree => tree)`：渲染与计算可见节点前对树模型做变换（`sort-keys` 即用此实现） |
| `styles` | `add(css)`：注入以查看器为作用域的 CSS 字符串 |
| `locale` | `add({ en: { key: 'text' }, zh: { ... } })`：追加 / 覆盖界面文案，查找顺序为 当前语言 → 语言基码 → `en` |
| `filters` | `add(filter)`：贡献一个过滤器，多个过滤器的 `matches` 取交集。`filter = { matches: Set<number> \| number[], activeId?, emptyText?, needle?, caseSensitive?, useRegex?, onReveal? }`；`filters.resetOpen()` 清除过滤时的临时展开覆盖 |
| `filter` | 传统单槽过滤器：`filter.set(filter \| null)`、`filter.clear()`、`filter.resetOpen()`。槽位被其他插件占用时 `set` 报错而不会覆盖对方 |

> 提示：过滤（`filters`）与展开状态是分开的——插件只需给出命中节点集合 `matches`，查看器会自动保留祖先、按需展开并在无命中时显示 `emptyText` 或默认的“无匹配”提示。

**`pluginStore`**（`app.pluginStore` 或 `createPluginStore(options)` 的返回值）主要成员：`state`（`records`、`features`、`errors`、`storageError` 等）、`subscribe(listener)`、`ensurePluginStore()`、`ensurePluginsLoaded()`、`addPluginFromFile(fileName, code)`、`setPluginEnabled(id, enabled)`、`removePlugin(id)`、`registerPluginFeature(feature)`、`reportPluginError(owner, error)`、`clearPluginError(owner)`、`removePluginFeatures(owner)`、`isFeatureActive(entry)`、`installGlobalPluginApi()`、`notifyPluginChange(kind?)`。`createPluginStore` 可传 `bundledPlugins`、`win`、`storagePrefix`、`globalName`、`logPrefix`、`version`、`apiVersion`、`addLocale`、`now`。

## 持久化与状态

| 数据 | 存放位置 | 生命周期 |
| --- | --- | --- |
| 展开状态 | `localStorage`，键 `storagePrefix + (path \|\| 'untitled')`（默认如 `json-tree-kit:demo.json`）；值 `{ version: 2, expanded: [节点 id...], truncated }`，最多保留 5000 个 id，250ms 防抖写入并在卸载时刷新；兼容旧版纯数组值 | 刷新 / 重开仍在。节点 id 取决于树构建顺序，文档结构变化后可能对不上；`truncated: true` 表示有展开被截断 |
| 内置插件开关 | `localStorage`，`<storagePrefix>bundled-plugins:v1` | 持久；只记录停用状态，默认全开 |
| 本地插件脚本 | `localStorage`，`<storagePrefix>plugins:v1` | 持久；查看器初始化时执行 |
| key-summary 配置与模板 | `localStorage`，`<storagePrefix>key-summary:v1` | 持久 |
| 选中节点、滚动位置、当前查看模式 | 模块内存（查看模式由独立的 `MODE_STORE` 以 `scope.sessionId + '\0' + path` 为键；选中与滚动在按文件状态 Map 中，最多 64 个键） | 刷新丢失 |
| 插件按文件状态：搜索词 / 选项、JSONPath 查询、diff 对比文本与选项、Schema 文本等（`core.getSavedState/patchState`） | 模块内存 Map（上限 64 个文件键，超出按插入顺序淘汰） | 刷新丢失；不写 `localStorage` |
| 主题、语言 | 仅内存（`setTheme` 每实例，`setLocale` 模块级） | 刷新回到创建时的初始值 / 自动探测 |

> 设计取舍：只有“展开状态、插件开关、本地脚本、key-summary 配置”跨刷新保留；其余按文件 UI 状态只服务当前页面会话。

## 命名导出（ESM / CJS 入口）

`dist/json-tree-kit.esm.js` 与 `dist/json-tree-kit.cjs` 共享以下命名导出（IIFE 上为 `window.JsonTreeKit.*`）：

| 导出 | 说明 |
| --- | --- |
| `createJsonTree(options?)` / `default` | 创建查看器实例（默认导出即此函数） |
| `parseDocument(text, tolerant?)` | 解析 JSON；`tolerant` 为真时接受 JSONC / JSON5。返回 `{ ok: true, value }` 或 `{ ok: false, message, at: { line, column } \| null, position }`（`position` 为 0 起始字符偏移，不可用时为 -1） |
| `parseJsonl(text, tolerant?)` | 按行解析 JSONL / NDJSON（跳过空行），返回 `{ ok: true, value: T[] }` 或失败对象（错误信息带行号与物理行列） |
| `buildTree(rootValue)` | 将任意 JSON 值构建为 `{ nodes, rootId }` 树模型 |
| `computeRows(tree, expanded, openSet?)` | 按展开集合计算应渲染的行（含闭合括号行） |
| `defaultExpanded(tree?)` | 默认展开集合（根；节点 ≤ 400 时再加深度 ≤ 1 的容器） |
| `nodePath(tree, node)` / `findNodeByPath(tree, path)` | 节点路径（`$...`）；按路径查节点 id，找不到返回 `-1` |
| `createPluginStore(options?)` / `createViewSession(options)` | 插件内核存储与视图会话（供自定义宿主自行渲染插件 UI）；会话方法含 `syncFeatures`、`dispose`、`dispatchSelection`、`getUi`、`getErrors`、`reportError`、`clearError` |
| `PLUGIN_NAMES` | 扩展点名称列表：`toolbar, rowActions, footer, panels, viewModes, modes, keybindings, styles, treeTransforms` |
| `CSS`、`EN`、`ZH` | 基础样式字符串、内置英文词典、内置中文词典 |
| `setLocaleService(service?)` / `resolveText(rawT, key)` | 接入宿主语言服务（读取 `getLocale().active`）；解析文案（插件 `t` 覆盖 → 插件词典 → 内置词典） |
| `VERSION`、`API_VERSION`、`DEF_ID`、`NS`、`EXTENSIONS` | `'0.1.1'`、`3`、`'json-tree-kit/json'`、`'jsonTreeKit'`、`['json','jsonc','json5','jsonl','ndjson']` |

`parseDocument` / `parseJsonl` 只用于解析，不创建 UI；配合 `buildTree`、`computeRows` 可复用树模型做自定义渲染。`position` 是原文偏移，`at.line` / `at.column` 从 1 开始。

## 与 DSH 适配包的关系

- 本包 `json-tree-kit` 是宿主无关的查看器与插件内核。DSH 侧边栏适配包 `dsh-json-tree-preview` 维护在独立仓库：<https://github.com/babycannotsay/dsh-json-tree-preview>，它依赖本包并负责 DSH 侧接入。
- 适配包负责 DSH 宿主相关部分：用 `betterSidebar.registerFileViewer`、`documentPreviews.register` 与 `sidebar.right.tab.document` 槽位接入右侧栏；用 `registerTab` 注册“JSON 粘贴”页签（渲染 `JsonPasteTab`）；加载宿主原生编辑器并通过 `extraPlugins` 注入，同时配置 `excludePlugins: ['source-editor']`、`globalName: 'DshJsonTree'`、`storageKeyPrefix: 'dsh-json-tree:'` 等。
- 两个包是独立仓库、独立构建。本包构建只产出 `dist/json-tree-kit.{esm.js,cjs,iife.js}`，不包含任何 DSH 依赖或侧边栏代码；DSH 提供编辑器组件时，内置 `source-editor` 也能通过 `globalThis.__dshJsonTreeEditorExports__.TextEditor` 使用它，没有时退回内置 textarea。
- 本包 `locale/zh.json` 与 `locale/en.json` 只包含插件市场展示用的 `meta.title` / `meta.description`，**不是运行时词典**；运行时文案内联在 `src/client/i18n.js` 与各插件的 `locale` 注册中。

## 限制与注意事项

- **格式识别靠 `path` 扩展名**：只有 `.jsonc` / `.json5` 启用容错解析（注释、尾逗号、JSON5 字面量等）；`.jsonl` / `.ndjson` 每行按严格 JSON 解析，不接受注释或尾逗号；其他扩展名或没有 `path` 一律严格 JSON。
- 解析与建树在内存中递归完成，不流式处理；超大或极深的文档可能占用大量内存或触发调用栈上限，虚拟滚动只优化渲染。`bytes` 仅支持 UTF-8 解码，不支持 UTF-16、gzip 等。
- 界面语言只有中文与英文；其他语言标签回退到英文，插件可自行追加词典。
- 内置 `source-editor` 的回退实现是无语法高亮的 textarea；它不会自动保存到磁盘，保存由宿主在 `onChange` 里处理。
- 值解析只做识别，不保证语义：JWT 不验签；时间戳范围有限；普通解析文本的复制最多 400 字符。
- Schema 校验是 draft-07 / 2020-12 的务实子集：不支持远程 `$ref`、YAML Schema、`$schema` 版本选择、`unevaluatedProperties` / `unevaluatedItems`、`content*` 等；未知关键字仅警告后忽略。详见上文支持列表与上限。
- JSONPath 是子集（无函数、正则运算符、`$` 根引用等），并有 2000 条结果 / 50000 次访问上限；`diff` 是行级差异（默认归一化对象键顺序），不是结构级 diff；CSV / YAML 导出是内置简化实现且只导出整棵根值。
- 内置插件开关、本地插件脚本与 key-summary 配置存在 `localStorage`，但选中、滚动、搜索、查询、diff、Schema 文本等按文件 UI 状态只在内存中；如需跨刷新保留源码或其它宿主数据，请由宿主在 `onChange` 等回调里自行持久化。
- 本地 `.js` 插件与 `extraPlugins` 都以页面权限执行，只加载可信代码。
- ESM / CJS 把 React 相关包设为 external，使用方需自备 React 19；只有 IIFE 是零依赖单文件（但体积更大且会打包一份自己的 React）。

## 开发与校验

```bash
npm install         # 安装开发依赖（esbuild、React、jsdom、@testing-library 等）
npm run build       # 用 esbuild 重建 dist/json-tree-kit.{esm.js,cjs,iife.js}
npm run build:check # 仅校验现有 dist 是否与当前源码一致
npm test            # node --test "tests/*.test.mjs"
npm run verify      # build:check + 全部测试
```

- 构建脚本 [`scripts/build.mjs`](scripts/build.mjs) 以 `src/client/index.js` 为唯一入口：ESM 与 CJS 产物 `platform: browser`、`target: es2020`，`react` / `react-dom` / `react-dom/client` 为 external；IIFE `globalName: 'JsonTreeKit'` 打包 React / ReactDOM。三者都不压缩，每个产物构建后都会通过 `node --check` 语法检查。
- 测试基于 Node 内置 test runner、jsdom 与 @testing-library/react，覆盖树 / 表格 / Schema / Key summary 等纯模型、解析与展开持久化、插件内核（注册、回滚、过滤、存储）、功能插件（搜索、JSONPath、导出、值解析、diff、表格、key-summary、Schema）、jsdom 下的完整 UI 交互，以及三个 bundle 的加载与一致性；当前共 108 项全部通过。`examples/demo.html` 没有自动化冒烟测试。
- `package.json` 的 `files` 白名单为 `dist`、`src`、`plugins`、`types`、`LICENSE`、`README.md`、`README.en.md`，不包含 `examples/`、`scripts/`、`locale/`、`tests/`；发布前如需带上它们要显式调整。
- 修改 `src/` 或 `plugins/` 后请运行 `npm run build` 更新 `dist`（`build:check` 会比较生成结果与现有文件是否逐字节一致），再运行 `npm run verify`。

目录结构：

```text
src/client/         浏览器端入口（index.js）、查看器 UI（app.js）、插件内核（plugin-kernel.js）、
                    i18n、样式、工具，以及 diff / query / export / strings 纯模型
src/models/         树模型与解析（tree-model.js）、展开状态、表格、Schema、key-summary 模型
plugins/            16 个内置功能插件源码（src/client/bundled-plugins.js 引入，构建时打入产物）
types/api.d.ts      公共类型声明（框架无关，不依赖 @types/react）
scripts/build.mjs   esbuild 构建与 dist 校验脚本
examples/demo.html  独立 HTML 示例（文件选择、示例切换、主题 / 语言切换）
tests/              Node 测试（tests/*.test.mjs）
locale/             插件市场展示用中英文元数据（非运行时词典）
dist/               构建产物：json-tree-kit.esm.js、json-tree-kit.cjs、json-tree-kit.iife.js
```
