# json-tree-kit

简体中文 | [English](README.en.md)

可独立嵌入任意页面的 JSON 树形查看器：把 `.json` / `.jsonc` / `.json5` / `.jsonl` / `.ndjson` 渲染成可折叠、可搜索、可查询、可对比、可校验的交互式视图，并自带插件内核与 17 个功能插件。

本项目是从 DeepSeek Harness 侧边栏插件 [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview) 中拆出的宿主无关部分：树 / 表格 / 对比等视图、样式、国际化、解析与建树模型、插件内核，以及全部内置功能插件都在本包内；DSH 侧边栏注册、宿主原生编辑器等适配逻辑留在独立的适配包仓库（见[与 DSH 适配包的关系](#与-dsh-适配包的关系)）。

- 版本 `0.1.2`，插件 API 版本 `API_VERSION = 3`
- 无独立 CSS 文件：样式随组件以 `<style>` 注入
- 体积（未压缩）：ESM / CJS 各约 820 KB（React 外置），IIFE 约 1.5 MB（已打包 React 与 ReactDOM）
- 公共类型声明见 [`types/api.d.ts`](types/api.d.ts)

## 功能总览

| 能力 | 实现 | 入口与要点 |
| --- | --- | --- |
| 数据格式与错误定位 | 核心 | `.json` 严格解析；`.jsonc` / `.json5` 容错（注释、尾逗号、JSON5 字面量等）；`.jsonl` / `.ndjson` 每个非空行一个值。解析失败显示消息、`line · column`、出错行原文与 `^` 游标 |
| 树形视图 | 核心 | 默认视图。虚拟滚动、按类型着色、缩进参考线、闭合括号行、容器预览、可点击面包屑、状态栏（节点数 · 大小） |
| 源码编辑 | `source-editor` | 统一视图切换中的“源码”；宿主提供 `TextEditor` 时用宿主编辑器，否则用内置 textarea；每次编辑实时更新树并回调 `onChange` |
| 表格视图 | `table-view` | 非空对象数组转为表格：列级筛选、列排序、嵌套对象展开为列、固定列、拖拽调整列序与列宽、CSV/TSV 导出、可选记住列宽/固定列/列序、嵌套子表、行号一键复制 |
| JSON 对比 | `diff` | 与粘贴 / 拖入 / 选择的另一份 JSON 做 git 风格行级 diff：并排或统一布局、只看差异、忽略键顺序、复制 unified patch |
| 搜索筛选 | `search` | 与 JSONPath 共用工具栏查找位，切到“筛选”后输入；范围 全部 / 键 / 值 / 路径，大小写与正则开关，结果列表进入共享结果区的“筛选结果”页签，`Enter` / `Shift+Enter` 步进；同时过滤表格行与对比差异行 |
| JSONPath | `query` | 与筛选共用工具栏查找位，切到“JSONPath”后输入；结果进入共享结果区的查询页；复制选中节点的 JSONPath；由选中标量反向生成过滤表达式 |
| 共享结果区 | 核心 | 值解析、JSONPath 查询、类型生成、筛选结果以标签页共用树下方的结果停靠区：可拖动或键盘调高、双击恢复默认、折叠；各页独立保留自身状态，切换标签不卸载 |
| 导出 / 转换 | `export` | 工具栏“导出”下拉：整份文档 / 选中子树 / JSONPath 查询结果 / 表格当前筛选排序结果 → JSON、JSONL/NDJSON、YAML；CSV/TSV 仅用于数组 / 表格范围，CSV 可选嵌套对象拍平 → 复制或下载（TypeScript 类型与 JSON Schema 由“类型生成”提供） |
| 值解析 | `strings` | 选中字符串 / 数字时识别并递归解析 Base64 / Base64URL、Hex、URL 编码、反斜杠转义、HTML 实体、查询参数、Data URI、JWT、Unix 时间戳与 ISO 日期；内嵌 JSON 转为可折叠树 |
| JSON Schema 校验 | `schema` | draft-07 / 2020-12 实用子集；错误逐条列出并可点击定位；不支持的关键字给出警告 |
| 关键信息摘要 | `key-summary` | “更多工具”中的“关键信息”按钮（有命中时显示计数）打开按需面板；用正则或路径表达式规则抽取关键字段，向上聚合到最近公共祖先形成可折叠 JSON；支持模板自动匹配、编辑、导入导出 |
| 浏览辅助 | 核心插件 | 复制值、复制路径、定位源码、键盘导航、展开控制、键名排序、彩虹括号 |
| 插件体系 | 核心 | 更多工具中的插件面板开关、本地 `.js` 插件、`extraPlugins` / `excludePlugins`、`window[globalName].register(...)` |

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
- 完整示例（文件选择、示例切换——含“字符串解析”示例、主题 / 语言切换）见 [`examples/demo.html`](examples/demo.html)，可直接双击打开，也可用静态服务器访问。对应的值解析示例文件为 [`examples/strings-example.json`](examples/strings-example.json)。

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
- ESM / CJS 把 `react`、`react-dom`、`react-dom/client` 标为 external，运行时需要宿主提供 React 19（`peerDependencies: ^19.0.0`；`peerDependenciesMeta` 标为 optional 只是不阻止安装）。产物中内联的第三方组件及其许可条款见 [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md)。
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
| `version` / `apiVersion` | `'0.1.2'` / `3` |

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
| `hidePluginUi` | 隐藏“更多工具”中的插件入口（独立使用且不提供宿主粘贴入口时，不会只剩一个孤立的视图切换） |
| `styleOwnedByParent` | 不输出内联 `<style>`，由宿主自行提供样式（可用导出的 `CSS`） |
| `t` | 覆盖翻译函数 `(key) => string` |
| `pluginHost` / `pluginLiveRef` | 供宿主连接层共享插件会话；单独使用时不传，组件会自建独立实例 |

**粘贴查看**：`JsonTreeView` 工具栏有“粘贴 JSON”按钮，弹窗内粘贴文本并选择格式（JSON / JSONC / JSON5 / JSONL）后按所选格式校验，失败显示解析错误，成功后作为临时文档在同一个查看器中查看，可“返回原文档”或“修改文本”。`JsonPasteTab` 是独立的粘贴页签（空状态 → 粘贴 → 查看 / 修改文本 / 重新粘贴），内部复用 `JsonTreeBody`，因此表格、查询、导出、校验等插件都可用。两种粘贴内容的 `path` 都是临时值（按所选格式使用对应扩展名），粘贴的文本只保存在内存中、不做持久化，关闭即失。

**工具栏布局**：所有视图共用同一条工具栏，布局以工具栏自身宽度（`ResizeObserver`，不可用时回退到 `window.innerWidth`）分为三档：

- **宽屏（≥ 900px）**：从左到右依次是统一的视图切换（树 / 表格 / 图表类 `viewModes` / 源码）、查找位（“筛选”和“JSONPath”共用一个查找位，用查找位前的切换按钮选择当前输入；筛选的范围、大小写、正则收在搜索框的选项按钮内）、树工具（展开、原始顺序 / 升序 / 降序）、动作（“导出”下拉、目标 JSON 按钮如“粘贴 JSON”）、自定义工具，以及最右侧的“更多工具”。
- **中屏（600–899px）**：布局分组不变，视图切换与树工具只显示图标，保留 `title` / `aria-label`。
- **窄屏（< 600px）**：查找位独占第二行；“更多工具”默认收纳 `collapsible` 的工具（展开、排序、Schema、类型、关键信息、插件），“导出”和“粘贴”等核心动作仍留在主栏。点击按钮或菜单外部、按 `Esc` 会关闭更多菜单。

视图切换始终保留同一组按钮；`available` 为假的视图模式显示为禁用态，按钮 `title` / `aria-label` 带有 `unavailableReason` 说明，点击无效。导出范围、格式、可选拍平与复制 / 下载都在“导出”下拉里完成，不再占用一条常驻面板。节点数与大小显示在树底部路径栏右侧的树视图上下文中；源码视图、表格 / 对比视图和粘贴临时视图不显示树的节点统计。关键信息面板只注册 `panels`；工具栏中的“关键信息”按钮在有命中时附加计数，点击后显示面板，首次点击面板标题会展开规则摘要。

## 内置功能详解

17 个内置插件默认全部启用，可在工具栏“更多工具 → 插件”面板逐个停用（状态持久化）。下面按功能说明行为与边界。

### 树形视图（核心）

- 虚拟滚动：只渲染可见窗口内的行；展开 / 折叠是本地状态，按 `path` 持久化（见[持久化](#持久化与状态)）。
- 节点按类型着色，容器显示 `{…} N fields` / `[…] N items` 预览；展开后带开闭括号行与缩进参考线。
- 点击键、值或索引选中节点；底部面包屑显示根到当前节点的路径（如 `$ › nested › items › [2]`），点击任一段会展开并选中该祖先。
- 默认展开：节点总数 ≤ 400 时展开根及深度 ≤ 1 的容器；更大的树只展开根。
- 树视图的底部路径栏右侧显示 `<节点数> nodes · <大小> KB`（大小未知时只显示节点数）；源码、表格、对比等视图不显示这组树统计。版本号显示在底部栏右侧。

### 源码编辑（`source-editor`）

- 统一视图切换中的“源码”（与“树形”、表格、对比同一组）。编辑内容会实时写回当前查看的文档（树随之更新）并调用 `onChange(text)`；保存到磁盘 / 持久化由宿主在 `onChange` 里处理。
- 若运行环境在 `globalThis.__dshJsonTreeEditorExports__` 暴露了 `TextEditor` 组件，则用宿主原生编辑器渲染（传入 `content`、`language: 'json'`、`line`、`offset`、`onChange`，并接收主组件的 `onChange` 回调）；否则使用内置 textarea（无语法高亮，显示行数）。
- 这两条路径由同一个内置 `source-editor` 插件承载；宿主也可以用 `extraPlugins` 注入自己的同 id / 同能力插件，并 `excludePlugins: ['source-editor']` 排除内置版。

### 表格视图（`table-view`）

- **何时可用**：工具栏的视图切换中始终保留“表格”按钮；当选中节点是非空且元素全为对象的数组，或（选中节点不满足时）根节点满足该条件时可用，否则按钮禁用并在悬停提示中说明原因。相同条件的数组节点旁仍会显示一个小表格图标，点击会选中该节点并直接进入表格视图。表格视图使用同一条工具栏，可直接切回树、源码或对比，不再需要页内的“返回树”按钮。
- **列**：所有元素对象键的并集，按首次出现顺序；缺失单元格显示 `—`。对象值列会递归展开为点号路径列（最多 4 层、最多 100 列，超出有截断提示）；对象与原始值混合的列保留父列并追加子列。
- **排序**：点击表头按 升序 → 降序 → 不排序 循环（空值排最后）。
- **列级筛选**：每列表头有一个漏斗按钮，点击后在表头下方弹出输入浮层并自动聚焦。输入时即时筛选，忽略大小写并按去首尾空白后的子串匹配；字符串按原始文本匹配（不含 JSON 引号），数字 / 布尔 / null 原样，对象 / 数组按紧凑 JSON 匹配。`Enter` 或 `Esc` 关闭浮层并保留当前筛选（`Esc` 将焦点还给漏斗按钮）；输入框旁的 `×` 只清空该列。有筛选时漏斗显示强调色和小圆点，悬停可看到当前筛选词。多列之间为 AND，并与全局搜索的命中行取交集。工具栏的“清除列筛选”按钮位于“下载 CSV”之后，仅在有任意列筛选生效时出现；按钮在工具条末尾，不会推动“记住列布局”和导出控件，点击一次清空所有列。
- **列操作**：表头可固定到左侧；拖拽表头手柄（或聚焦手柄后 `Alt+←/→`）调整列顺序；拖拽列边界调整列宽（聚焦后 `←/→` 微调、双击复位），宽度约限制在 56–900px。
- **导出 CSV / TSV**：表格工具条提供格式下拉（CSV / TSV）、“复制 CSV/TSV”和“下载 CSV/TSV”。导出**全部**当前排序、全局搜索与列筛选之后的行（不受默认 200 行渲染上限影响），首行为当前显示顺序的列名（固定列在前）；缺失单元格为空，`null` 写为 `null`，字符串不加 JSON 引号，对象 / 数组写紧凑 JSON；字段含分隔符、双引号或换行时用双引号包裹并转义引号。下载用浏览器 Blob，文件名取文档名加 `.csv` / `.tsv`；不可下载时回退为复制到剪贴板并提示。工具栏“导出”下拉的“表格当前筛选/排序结果”范围同样使用当前搜索、列筛选和排序后的全部行，CSV/TSV 也按当前列序输出。
- **行**：默认先渲染 200 行，可继续加载更多（每次 +200）；点击行号把整行复制为美化后的 JSON。
- **容器单元格**：对象数组显示小表格图标，点击下钻为嵌套子表，并带返回上级的面包屑；其他对象 / 数组显示摘要，点击打开详情弹层（语法高亮 JSON、复制 JSON、在树中定位，`Esc` 或点遮罩关闭）。
- **可选持久化列布局**：默认退出表格视图后重置列顺序、固定状态与列宽；勾选工具条“记住列布局”后，按文档存储键与表格节点路径保存到浏览器 `localStorage`（`json-tree-kit:table-view:layouts:v1`，可用 `storageKeyPrefix` 改前缀），刷新或重新进入时恢复这三项；取消勾选立即移除该表的已存布局。恢复时会忽略已不存在的列、把固定列置于最前，并把列宽限制在 56–900px；排序和筛选词不持久化。
- 搜索词生效时，表格只保留包含命中后代的行（节点自身命中则保留全部），并继续与列级筛选相交。

### JSON 对比（`diff`）

- 统一视图切换中的“JSON 对比”视图模式。左侧是当前文档的根值，右侧粘贴、拖入或选择另一份文本；右侧按 JSON → JSONC → JSON5 → JSONL 的顺序尝试解析，失败时显示解析错误。只比较根值，不比较整段源码文本。
- 默认：并排布局、只看差异、忽略对象键顺序。可切换并排 / 统一（单列）布局、只看差异 / 完整范围、忽略键顺序开关。
- 比较前双方都格式化为 2 空格 JSON。忽略键顺序会递归排序对象键（数组元素顺序不变）；关闭后按原键序比较。本质是 **git 风格的行级 diff**，不是结构级语义 diff，因此键顺序不同默认会被视为无差异。
- 输入 300ms 防抖；显示新增 / 删除行数。任一侧超过 1500 行时，“完整范围”自动退化为只看差异并提示；补丁超过 3000 行时不渲染详情，但仍显示 ±行数并可复制补丁。
- “复制补丁 / Copy patch”只复制 git 风格 unified diff（可存为 `.patch` 后用 `git apply`）。
- 搜索开启时，diff 视图只保留文本命中搜索条件的行，并显示命中数 / 总行数。
- 另一份文本、布局、范围、忽略键顺序开关按文件记在内存中，刷新丢失。

### 搜索（`search`）

- 工具栏查找位中切到“筛选”，或按 `Ctrl/Cmd+F` 自动选中“筛选”模式并聚焦、全选搜索框；`Esc` 清空。输入 140ms 防抖，忽略首尾空白，空串不产生过滤。搜索框内的选项按钮收纳大小写 / 正则 / 搜索范围，不再把三个控件常驻在工具栏上。
- 范围：全部（默认）/ 键 / 值 / 路径。全部 = 键或原始值（容器没有值预览）；值只匹配非容器节点；路径匹配点 / 括号路径，根节点不参与。
- 开关：`Aa` 区分大小写（默认关）；`.*` 按 JavaScript 正则匹配（默认关）。非法正则显示错误并视为无匹配。
- 过滤：树中只保留命中节点及其祖先作为上下文。搜索生效时同样过滤表格行与对比视图的差异行。
- **结果在共享结果区**：结果区常驻一个“筛选结果”页签（固定排在最右，`order: 40`，与“值解析 / JSONPath 查询 / 类型生成”并列），不会随筛选输入增删或改变位置。未输入筛选词时页签内显示输入提示；有匹配时显示命中总数与最多 200 条结果（路径与值预览），点击在树中选中并定位；`Enter` / `Shift+Enter` 循环下一条 / 上一条；`Esc` 清空筛选词。零匹配时页签内显示“无匹配”，非法正则时页签内显示错误。
- **自动切换与折叠**：结果区当前停在默认页（值解析）时，输入筛选词并产生结果会自动切到“筛选结果”页；如果当前停在 JSONPath 或“类型生成”等已主动选择的工具页则不抢焦点，只更新“筛选结果”页内容。结果区已折叠时保持折叠（展开后即可看到筛选结果）。清空筛选后停留在当前页签并显示输入提示，不改动结果区高度。表格 / 对比视图下结果区不显示，筛选仍直接过滤表格行与差异行。
- 查询词、范围与开关按文件记忆（内存，刷新丢失）。处于表格 / 对比视图时搜索框仍可用。

### JSONPath 查询（`query`）

- 工具栏查找位中切到“JSONPath”后输入；输入即对当前文档根值求值，并在共享结果区打开“查询”页；`Esc` 清空；`?` 打开语法速查；语法错误内联显示。查询按文件记忆（内存）。从“生成 JSONPath”点击“应用”时会自动切到“JSONPath”模式并显示查询框。
- **支持的语法**：`$` 根；`.key`；`['key']` / `["key"]`；通配 `*`；数组下标（含负数）；切片 `[start:end:step]`（支持负值与负步长，`step=0` 无结果）；联合 `[0,2]` 或 `['a','b']`；递归下降 `..key`、`..*`、`..['key']`；在数组或对象上使用过滤 `[?(...)]`。
- **过滤表达式**：`@` 代表当前节点（`@`、`@.x`、`@['x']`、`@[0]`）；支持 `==`、`!=`、`<`、`<=`、`>`、`>=`、`&&`、`||`、`!`、括号，以及单 / 双引号字符串、数字、`true`、`false`、`null` 字面量。缺失属性仅在 `!=` 时为真，真值判断沿用 JavaScript `Boolean`。
- **不支持**：函数调用、正则运算符、过滤器中用 `$` 引用根、递归下降后直接接过滤 / 切片 / 下标、链式比较。
- **结果**：显示路径与最多 80 字符的值预览，列表只显示前 200 条；点击结果在树中选中并展开。求值上限为 2000 条结果 / 50000 次节点访问，超出会截断并提示。
- **表格展示**：结果面板提供“树 / 表格”切换（默认树），仅在结果可整理成行时显示“表格”按钮。匹配值是数组时展开为每个元素一行，对象匹配本身作为一行；对象行按首次出现顺序取并集作列，纯对象字段递归拍平为点分列名（最多 4 层、100 列），缺失字段显示“—”，标量数组或非对象行使用末尾的单列“值”。每行的路径可点击并在原树中定位；表格最多显示前 200 行，行或列被截断时提示。只匹配到标量的查询（如只取某个字段）不提供表格切换。
- **复制 JSONPath**：有选中节点时底部栏出现按钮，复制规范化为 `$...` 形式的路径。
- **生成 JSONPath**：当选中节点是位于数组内的标量（字符串 / 数字 / 布尔 / null）时，底部栏出现“生成 JSONPath”。选择运算符（数字与字符串支持 `== != < <= > >=`，布尔与 null 仅 `== !=`）、比较值与返回模式（仅匹配值，或整个数组元素），实时预览生成的过滤表达式并可直接应用到查询框；过滤器生成在最近的包围数组上。
- 查询始终针对当前文档的根值求值，与当前选中节点无关；结果列表最多渲染前 200 条，数据被截断时会提示。

### 导出 / 转换（`export`）

- 工具栏动作组中的“导出”下拉承载原来的导出条（树视图与表格视图均可用）：范围下拉（整份文档〔默认〕、选中子树、JSONPath 查询结果、表格当前筛选/排序结果）、格式下拉，以及“复制”与“下载”。点击“导出”展开浮层，点击外部或按 `Esc` 关闭；只在点击复制或下载时才序列化所选范围。“嵌套对象拍平为列”复选项仅在格式为 CSV 且当前范围可导出为表格时显示。CSV/TSV 仅对表格型范围开放：整份文档的根值是数组、选中子树是数组、JSONPath 查询结果（`{ path, value }` 数组）或表格当前行；范围是单个对象或标量时这两个格式选项禁用，并在选项文字中标注“需数组/表格范围”，格式下拉的悬停提示也给出完整原因与替代方式。可改用 JSON/YAML、在树中选中数组，或在表格视图中选择“表格当前筛选/排序结果”范围后导出。
- **导出范围**：整份文档取根值；选中子树取当前选中节点的值（未选中报错）；JSONPath 结果读取当前文件的查询表达式并对根值重新求值，导出全部匹配的 `{ path, value }` 数组（空表达式或语法错误报错）；表格范围仅在表格视图可用，按当前活动（含下钻后的子表）的搜索筛选与列排序导出全部匹配行对象，不受“仅显示前 200 行”限制。
- 下载用浏览器 Blob 下载；文件名取 `path` 的文件名并去掉 `.json/.jsonc/.json5/.jsonl/.ndjson` 扩展名（缺省 `document`），再按格式追加 `.json` / `.jsonl` / `.ndjson` / `.csv` / `.tsv` / `.yaml`。浏览器下载不可用或下载失败时回退为复制到剪贴板并提示。
- **格式**：美化 JSON（2 空格）、压缩 JSON、JSONL、NDJSON、YAML，以及仅用于表格型范围的 CSV、TSV。TypeScript 类型与 JS 模块不在导出范围内，需要类型时使用“类型生成”面板或命名导出 API。JSONL / NDJSON 将数组逐项写成单行紧凑 JSON（非数组写单行；`undefined` 项写 `null`，不追加末尾换行）。TSV 与 CSV 使用相同表格规则，字段以制表符分隔，含制表符、引号或换行时加双引号并转义。
- **CSV / TSV 规则（仅用于表格型范围）**：数组中的对象 → 每个元素一行，所有键按首次出现顺序取并集作表头；标量数组 → 每个值一行；二维数组 → 每行一列（列数不足补空）；空数组 → 空串；作为行值的空对象 → `{}`。普通非标量单元格（嵌套对象 / 数组）序列化为 JSON 写入，`null` / `undefined` 写为空。仅在含逗号、引号、换行时加双引号并转义引号。单个对象 / 标量不能选择 CSV/TSV；混合数组导出 CSV 会报错。“嵌套对象拍平为列”复选项仅在选择 CSV 且当前范围可导出为表格时显示，勾选后仅对 CSV 生效：递归把对象行中的纯对象展开为点分路径列（如 `user.contact.city`）；对象数组的每个元素展开成一行，外层字段重复，元素字段继续按 `users.id`、`users.name`、`users.roles` 拍平（多个对象数组按笛卡尔积组合行）；纯值数组（如 `features`、`flags`、`roles`）用 ` | ` 连接写入同一格，空数组写为空串；混合数组 / 嵌套数组仍作为 JSON 单元格，空对象保留为 `{}` 单元格；同一列在各行按首次出现顺序取并集。表格视图范围的 CSV/TSV 直接使用当前表格的筛选/排序列，不使用也不显示导出下拉的拍平选项。
- **YAML 为内置简化导出器**：2 空格缩进，字符串一律用 JSON 风格双引号，非有限数与 `undefined` 输出 `null`，空容器输出 `[]` / `{}`；不是完整 YAML 实现（不支持注释、锚点、别名、块标量等）。

### 类型生成（`typegen`）

- “更多工具”菜单中的“类型”（`{ }`）按钮用于激活共享结果区中的“类型生成”页；再次点击、页内的 `×` 或结果区的折叠按钮可收起结果区。它不再以覆盖抽屉的形式遮挡树：结果区位于树下方，树仍可点击并实时联动。面板提供“根值 / 选中子树”范围和“TypeScript / JSON Schema”格式两组按钮，以及“复制”“下载”。未选中节点时默认根值并禁用“选中子树”；已选中时默认生成选中子树，随后在树中切换选中会实时跟随，也可随时切回根值。收起只会折叠结果区，页面保持挂载，重新打开时保留之前选择的范围和 TypeScript / JSON Schema 格式；新建查看器时恢复默认。
- **TypeScript**：对象根输出 `export interface Root { ... }`，嵌套对象按父类型名与字段派生接口（数组元素追加 `Item`，重名追加 `2`、`3`…）；非对象根输出 `export type Root = ...;`。数组使用 `Array<T>`，空数组为 `Array<unknown>`，空对象为 `{ [key: string]: unknown; }`，非标识符键名加双引号。
- **对象数组合并**：同一数组中的对象样本按键合并为一个接口；只在部分样本出现的字段标为可选 `?`，并继续递归合并其嵌套对象或对象数组。`null` 始终保留为独立类型（`string | null`、`null`、`"type": ["string", "null"]` 或 `anyOf`），不会等同于“字段缺失”。原始类型软联合按 `string`、`number`、`boolean`、数组、对象、`null` 的固定顺序输出并去重。
- **JSON Schema**：输出带 `$schema`（draft 2020-12）、`title`（默认 `Root`，API 可用 `options.name` 自定义）的 JSON 文本。根类型内联，嵌套对象写入 `$defs` 并以 `#/$defs/...` 引用；`required` 仅包含必填字段，原始类型的可空联合用 `type` 数组，含对象或数组的联合用 `anyOf`，混合数组用 `items` 描述元素类型，空数组的 `items` 为 `{}`，空对象为 `{ "type": "object" }`。不设置 `additionalProperties: false`。
- **复制与下载**：复制完整生成文本并显示状态。下载文件名为 `path` 的文件名去掉 JSON 扩展名（缺省 `document`），根值追加 `.ts` 或 `.schema.json`；选中子树再插入 `.字段名`（非 `[A-Za-z0-9._-]` 字符替换为 `_`，为空用 `.selected`）。浏览器下载不可用时回退为复制并提示。导出面板不再提供 TypeScript 类型或 JS 模块输出；需要类型时使用本面板或下述命名导出 API。
- **边界**：只根据当前样本推断结构，不推断业务必填、枚举值、`format` / `pattern` / 数值范围等额外约束；对象数组中形状不同的对象也会合并为同一接口并将缺席字段标为可选。极深的值可能受调用栈限制。

### 值解析（`strings`）

选中节点的值是字符串或数字时自动分析，结果显示在树下方的共享结果区“值解析”页中。它是结果区的默认页（未显式选择过其它页时优先激活），没有独立的手动开关；被折叠后可展开结果区查看。结果区使用统一停靠条、共享滚动容器和可调高度（默认 `clamp(144px, 30%, 300px)`，拖动或聚焦分隔条后用 `ArrowUp` / `ArrowDown` / `Home` / `End` 调整，双击分隔条恢复默认，范围 96–900px，展开状态下可折叠）。切换选中节点时“值解析”页的内部滚动回到顶部；未选中可解析的标量时显示对应提示（标量无可解析内容，或提示选中字符串 / 数字）。结果区和页内滚动状态不持久化。

- **递归与去重**：字符串的转义、HTML 实体、Base64、Hex、URL 解码结果会继续分析，最多递归 3 层（含原始值共 4 层）；多个结果可同时列出，相同结果只显示一次。整串本身是合法 JSON 对象 / 数组时只显示为内嵌 JSON，不再尝试其它解码器；识别为 JWT 或 Data URI 时也停止继续解码。普通解析文本的预览上限为 400 字符（超出以 `…` 截断），复制按钮复制完整解码文本；JWT、内嵌 JSON 与可解析的 JSON 结果使用可折叠树并复制完整美化 JSON。
- **转义序列**：本身就是带双引号的合法 JSON 字符串，或包含 `\"`、`\'`、`\uXXXX`、`\xNN` 强转义标记；支持 `\" \' \\ \/ \b \f \n \r \t \v` 与 `\uXXXX` / `\xNN`（`\xNN` 按码位解码，不做 UTF-8 字节拼接）。出现未知转义时整串不识别，避免把 `C:\temp\new` 等普通路径当成转义文本。
- **HTML 实体**：含 `&` 且至少替换一个带分号的命名实体或十进制 / 十六进制数字实体（如 `&amp;`、`&nbsp;`、`&#33;`、`&#x1F600;`）；命名实体仅支持常用约 40 个（不区分大小写），非法码位或未知实体保留原样；结果必须发生变化。可继续识别解码后的转义、URL、查询参数、JSON 等。
- **Base64 / Base64URL**：去除空白后长度 ≥ 8，仅标准或 URL 安全字母表、可省略或带 `=` 补齐，严格 UTF-8 解码（按 UTF-8 字节还原，不是逐字符 decode）；拒绝除制表 / 换行 / 回车外的控制字符，解码结果不得等于原文，时间戳 / ISO 命中的值跳过此项。解出的 JSON 直接展示为树，其它文本继续递归分析。
- **Hex**：可选 `0x` / `0X` 前缀；连续偶数位十六进制（至少 4 位）或以空白 / 冒号分隔的字节对（如 `E4 BD A0`、`e4:bd:a0`）；严格 UTF-8 解码并拒绝控制字符；时间戳 / ISO 命中的值跳过。解出的文本继续递归分析，JSON 直接展示为树。
- **URL 编码**：字符串含 `%`，`decodeURIComponent` 成功且结果有变化（不把 `+` 当空格）；解码结果继续递归分析。
- **查询参数**：整串为带协议与 `?` 的 URL（已解码 URL 中查询部分允许含空格）、以 `?` 开头的查询串，或不含空白且含 `=` 并至少带 `&` 或 `%` 标记的裸查询串（因此普通 `a=1` 不会误报）。按 `&` 分段、按首个 `=` 拆键值；`+` 解码为空格，键值严格 `decodeURIComponent`，重复键聚合为数组，无 `=` 的键值为空字符串；任一段解码失败则整体不显示。参数显示为可折叠 JSON 树，可切换键名排序并复制完整 JSON。
- **Data URI**：匹配 `data:[<mediatype>][;base64],<data>`，payload 非空；媒体类型缺省或非法时回退 `text/plain`。`;base64` 模式仅显示元信息行（MIME、`Base64`、字节数），文本类 MIME（`text/*`、JSON、XML、JavaScript、YAML、CSV 等）在可严格 UTF-8 解码时附加解码文本；非 base64 模式按 `decodeURIComponent` 解码并按 UTF-8 计算字节数，解码文本含控制字符时只显示元信息。元信息行（如 `data:image/png` 的 `image/png · Base64 · 70 B`）可复制；解码文本本身是 JSON 对象 / 数组时同时展示为树，否则不再继续递归解码。
- **JWT**：必须恰好三段；前两段需为可严格 UTF-8 解码为对象的 Base64URL，且 header 含字符串 `alg` 或 `typ`。展示 payload 的折叠 JSON 树、`exp` 的过期 / 到期状态，以及数值型 `iat`（签发时间）与 `nbf`（生效时间）的 UTC 时间。**不验证签名**，不展示 header；识别为 JWT 时不再尝试 Base64 或其它解码器。
- **Unix 时间戳**：支持秒级（10 位数字字符串或 `[1e9, 1e10)` 数字）、毫秒级（13 位字符串或 `[1e12, 1e14)` 数字）、微秒级（16 位数字字符串或 `[1e15, 1e16)` 数字）与纳秒级（仅 19 位数字字符串，用 BigInt 避免精度丢失）；字符串必须全为数字，换算为 UTC 年份在 1970–2200 之间；显示 ISO 时间、秒（向下取整）与毫秒。
- **ISO 日期**：校验真实日历与时钟后按 `Date.parse` 解析。扩展格式 `YYYY-MM-DD`（可带 `T` / 空格、`HH:mm[:ss[.fff…]]` 及 `Z` / `±hh:mm` / `±hhmm` 时区；日期可单独出现，非法日期如 `2023-02-30` 拒绝），以及紧凑格式 `YYYYMMDDThhmmss[.fff…][Z|±hhmm]`；接受小写 `t` / `z`；`24:00` 等非法时刻与超范围时区偏移拒绝。

### JSON Schema 校验（`schema`）

- “更多工具”菜单中的“Schema”按钮切换面板。面板中可粘贴 Schema 或选择本地文件（接受 `.json`、`.schema.json` 等）：粘贴后点击“校验 / Validate”执行；选择文件后立即校验。清空按钮清空输入与结果，`×` 仅关闭面板。输入框失焦或校验成功时保存 Schema 文本（按文件，内存）。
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

点击“更多工具”菜单中的“关键信息”按钮展开按需面板（不再常驻占用一行）；按钮在有命中时附计数。面板标题显示总命中数（“N 项命中”）与“配置”入口；点配置打开规则编辑器并展开面板。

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
| `table-view` | 表格视图 / Table view | `viewModes`（`table`，order 20 + `unavailableReason`）、`rowActions`（`table-view-row`）、`styles` | 对象数组表格、列级筛选、CSV/TSV 导出、可选列布局记忆、嵌套子表、列操作 |
| `search` | 搜索筛选 / Search & filter | `toolbar`（`search-box`，group `find`、order 10、`collapsible: false`）、`results`（`search`，常驻页签，order 40）、`keybindings`（`search-focus`）、`styles`、动态 `filters` | 搜索、过滤树 / 表格 / diff |
| `query` | JSONPath 查询 / JSONPath query | `toolbar`（`query-box`，group `find`、order 20、`collapsible: false`）、`results`（`query`）、`footer`（`query-copy-jsonpath`、`query-generate-jsonpath`）、`locale`、`styles` | JSONPath 求值、复制与生成 |
| `export` | 导出 / 转换 / Export / convert | `toolbar`（`export-menu`，group `actions`、order 10、`collapsible: false`）、`locale`、`styles` | “导出”下拉：多范围导出 JSON / JSONL / NDJSON / YAML；CSV/TSV 仅用于数组 / 表格范围，CSV 可拍平嵌套对象，支持复制或下载 |
| `typegen` | 类型生成 / Type generation | `toolbar`（`typegen-toggle`，group `more`、order 30）、`results`（`typegen`）、`locale`、`styles` | 从根值或选中子树生成 TypeScript interface / JSON Schema，处理可选字段、null、联合与对象数组合并，支持复制和下载 |
| `strings` | 值解析 / String decoders | `results`（`strings`，默认）、`locale`、`styles` | Base64 / Base64URL / Hex / URL / 转义 / HTML 实体 / 查询参数 / Data URI / JWT / 时间戳 / ISO / 内嵌 JSON |
| `diff` | JSON 对比 / JSON diff | `viewModes`（`diff`，order 40）、`locale`、`styles` | git 风格并排 / 统一 diff |
| `schema` | JSON Schema 校验 / JSON Schema validation | `toolbar`（`schema-toggle`，group `more`、order 20）、`panels`（`schema-panel`）、`locale`、`styles` | Schema 校验、错误定位、警告 |
| `key-summary` | 关键信息摘要 / Key info summary | `toolbar`（`key-summary-toggle`，group `more`、order 40，有命中时显示计数）、`panels`（`key-summary`）、`locale`、`styles` | 规则抽取 + 聚合 JSON + 模板 |
| `source-editor` | 源码编辑 / Source editor | `modes`（`source`，order 30） | 统一视图切换中的源码模式，宿主编辑器或 textarea |
| `copy-value` | 复制值 / Copy value | `rowActions`（`copy-value`） | 行尾复制标量或子树 JSON |
| `copy-path` | 复制路径 / Copy path | `footer`（`copy-path`） | 复制选中节点路径 |
| `locate-source` | 定位源码 / Locate in source | `footer`（`locate-source`） | 跳转到源码行 / 列 |
| `shortcuts` | 快捷键导航 / Keyboard navigation | `keybindings` × 8 | ↑↓←→、Home、End、Enter、Space |
| `expand-controls` | 展开控制 / Expand controls | `toolbar`（`expand-controls`） | 展开全部 / 折叠全部 / 展开到 1–4 层 |
| `sort-keys` | 键名排序 / Sort keys | `toolbar`（`sort-keys`）、`treeTransforms` | 原始 / 升序 / 降序显示 |
| `rainbow-brackets` | 彩虹括号 / Rainbow brackets | `styles` | 括号按深度配色 |

内置插件的开关记录在 `localStorage` 的 `<storagePrefix>bundled-plugins:v1`，只有显式 `false` 才表示停用；`excludePlugins` 中的插件根本不会被注册。源码位于 [`plugins/`](plugins)，随构建打进 `dist`。

### 插件面板与本地插件脚本

- “更多工具”菜单末尾的“插件”按钮打开面板，列出全部已注册插件（名称、说明、状态、启用勾选框）。内置插件带“内置”标记，只能停用不能删除；停用会立即移除该插件注册的全部界面与样式，重新勾选后恢复。
- 面板内“添加插件 / Add plugin”选择本地 `.js` 文件，`window.confirm` 警告后读取源码并存入 `localStorage` 的 `<storagePrefix>plugins:v1`（脚本正文 + 启用状态 + 时间戳）。之后每次打开查看器都会以 `<script>` 方式在页面中执行该脚本；可停用 / 重新启用 / 删除 / 用同名文件替换。
- **安全边界**：本地插件脚本与应用同权限运行（可读写 `localStorage`、操作页面），只加载你信任的脚本；脚本内的同步异常会被捕获并显示在插件面板的该插件状态上，加载 / 语法 / 运行时错误也可在面板中查看。
- 脚本通过全局 API 注册功能：`window[globalName].register(feature)`。`feature` 可为 `{ id?, owner?, activate(core) }`、`{ id, title?, description?, activate }`，或直接是 `activate` 函数。脚本执行期间的注册自动归属当前脚本；面板会显示脚本中声明的 `title` / `description`（可为字符串或 `{ zh, en }`）。

本地 `.js` 示例：

```js
// node-count.js —— 在“更多工具 → 插件”面板中添加，工具栏会多出一个“节点数”按钮（窄屏时收进“更多工具”）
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
| 选择 / 视图 | `selectNode(id, focus?)`、`selectPath(path)`、`toggleNode(id)`、`enterView(viewId, targetNodeId?)`、`setFindMode(mode)`、`refreshTree()`、`expandAll()`、`collapseAll()`、`expandToLevel(level)` | `enterView` 切换到统一视图切换中 `viewModes` 或 `modes` 注册的视图；`setFindMode('search' \| 'query')` 切换共享查找栏的筛选 / JSONPath 模式并展开查找栏（`'filter'` 为 `'search'` 的别名；用于插件如生成 JSONPath 后自动显示查询框）；`refreshTree()` 让树按当前状态重算 |
| 交互 | `copy(value)`、`scrollToTop()`、`canLocateSource()`、`locateSource()`、`onSelection(handler)`、`translate(key)` | `copy` 把值转字符串写入剪贴板并返回是否成功；`onSelection` 订阅选中变化，回调收到 `{ tree, node, path, selected, text }`，返回取消订阅函数 |
| 状态 | `getStorageKey()`、`getPluginStorageKey(name)`、`getSavedState()`、`patchState(patch)` | `getStorageKey()` 为当前文件的展开状态键；`getPluginStorageKey(name)` = `storagePrefix + name`；`getSavedState()` / `patchState()` 读写按文件的内存状态（见[持久化](#持久化与状态)） |
| 错误 | `reportError(error)` | 把错误归属到当前插件，展示在插件面板与宿主错误回调中 |
| 共享结果区 | `results` | 结果页控制器：`add(entry)`、`activate(id)`、`collapse()`、`expand()`、`toggle()`、`setHeight(px \| null)`、`reconcile(ids?)`、`getState()`、`subscribe(fn)`、`getEntries()`。`activate` 激活页面并展开结果区；`setHeight` 将高度限制在 96–900px；宿主视图拥有折叠、当前页、高度和共享滚动区域 |

**扩展点**（均为 `core.<扩展点>.add(item)`，返回取消注册的函数）：

| 扩展点 | item 形状与说明 |
| --- | --- |
| `toolbar` / `footer` | `{ id, render?(context), label?, title?, icon?, onClick?(core, event), when?(core, node) }`。无 `render` 时按 `label` / `icon` / `onClick` 生成按钮；`when` 返回假时不渲染。`footer` 位于树底部面包屑栏。`toolbar` 还接受可选的 `group`（`'find'` / `'tree'` / `'actions'` / `'more'` / `'custom'`，缺省按 `'custom'` 处理）、`order`（同组内升序，缺省 1000，同值按注册顺序）与 `collapsible`（窄屏时是否可收进“更多工具”，缺省 `true`；`false` 留主栏）。不写这些字段的自定义插件保持原有默认位置：`custom` 组、宽屏主栏、窄屏进“更多工具” |
| `rowActions` | 树行行尾动作，`{ id, render?(context), when?(core, node), onClick?(node, core, event) }`；`context.node` 为行节点 |
| `panels` | 位于工具栏下方、树内容上方的常驻面板，`{ id, render(context), when? }`。`viewModes` 全屏视图激活时不渲染 |
| `results` | 树下方的共享结果停靠区，`{ id, title(context) \| title?, order?, default?, render(context) }`。页面按 `order` 升序（缺省 0）显示为标签页，`default` 在没有显式选择时优先；切换标签只隐藏而不卸载已打开的页面，因此内部状态保留。结果区拥有停靠条、折叠、拖动 / 键盘调高与统一的溢出滚动区域（`ResultPanel` 的 `data-result-body`），插件只提供页面内容、标题与页内操作；不带 `default` 的晚注册页面不会抢占当前页，活动页被移除时回退到 `default` 页面或第一个可用页面 |
| `viewModes` | 统一视图切换中的整屏视图：`{ id, label, title, icon, order?, available?(core), unavailableReason?(context), enter?(context), render(context) }`。`available` 为假时按钮仍保留，但显示为禁用态，`title` / `aria-label` 附带 `unavailableReason` 的说明；`order` 决定同一视图切换内的顺序（树为 0，表格 20，对比 40，缺省 1000）。`render` 收到 `{ core, tree, text, t, selectedNode, selectedPath, filter, exit() }`；再次点击工具栏按钮或调用 `exit()` 退出。整屏视图激活时工具栏仍保留 |
| `modes` | 顶层查看模式（如 `source`）：`{ id, label, title, available?(core), unavailableReason?(context), order?, render(context) }`。源码编辑器通过它接入同一个统一视图切换（order 30），与 `viewModes` 一起排序；不再有独立的“树形 / 源码编辑”按钮组 |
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
| 表格列布局（用户主动勾选“记住列布局”时） | `localStorage`，`<storagePrefix>table-view:layouts:v1`；按文档存储键与表格节点路径保存 `order`、`pinned`、`widths` | 持久；取消勾选立即移除该表条目 |
| 选中节点、滚动位置、当前查看模式 | 模块内存（查看模式由独立的 `MODE_STORE` 以 `scope.sessionId + '\0' + path` 为键；选中与滚动在按文件状态 Map 中，最多 64 个键） | 刷新丢失 |
| 插件按文件状态：搜索词 / 选项、JSONPath 查询、diff 对比文本与选项、Schema 文本等（`core.getSavedState/patchState`） | 模块内存 Map（上限 64 个文件键，超出按插入顺序淘汰） | 刷新丢失；不写 `localStorage` |
| 主题、语言 | 仅内存（`setTheme` 每实例，`setLocale` 模块级） | 刷新回到创建时的初始值 / 自动探测 |

> 设计取舍：只有“展开状态、插件开关、本地脚本、key-summary 配置，以及用户主动勾选记忆的表格列布局”跨刷新保留；其余按文件 UI 状态只服务当前页面会话。

## 命名导出（ESM / CJS 入口）

`dist/json-tree-kit.esm.js` 与 `dist/json-tree-kit.cjs` 共享以下命名导出（IIFE 上为 `window.JsonTreeKit.*`）：

| 导出 | 说明 |
| --- | --- |
| `createJsonTree(options?)` / `default` | 创建查看器实例（默认导出即此函数） |
| `parseDocument(text, tolerant?)` | 解析 JSON；`tolerant` 为真时接受 JSONC / JSON5。返回 `{ ok: true, value }` 或 `{ ok: false, message, at: { line, column } \| null, position }`（`position` 为 0 起始字符偏移，不可用时为 -1） |
| `parseJsonl(text, tolerant?)` | 按行解析 JSONL / NDJSON（跳过空行），返回 `{ ok: true, value: T[] }` 或失败对象（错误信息带行号与物理行列） |
| `inferType(value)` / `mergeTypes(left, right)` | 推断结构类型 IR（标量、null、数组、对象字段、联合）；`mergeTypes` 跨样本合并并将缺席字段标为可选，`unknown` 在有具体类型时被忽略 |
| `generateTypeScript(value, options?)` / `generateJsonSchema(value, options?)` | 从任意 JSON 值生成命名 TypeScript 类型或 draft 2020-12 JSON Schema；`options.name` 指定顶层名称，默认 `Root` |
| `buildTree(rootValue)` | 将任意 JSON 值构建为 `{ nodes, rootId }` 树模型 |
| `computeRows(tree, expanded, openSet?)` | 按展开集合计算应渲染的行（含闭合括号行） |
| `defaultExpanded(tree?)` | 默认展开集合（根；节点 ≤ 400 时再加深度 ≤ 1 的容器） |
| `nodePath(tree, node)` / `findNodeByPath(tree, path)` | 节点路径（`$...`）；按路径查节点 id，找不到返回 `-1` |
| `createPluginStore(options?)` / `createViewSession(options)` | 插件内核存储与视图会话（供自定义宿主自行渲染插件 UI）；会话方法含 `syncFeatures`、`dispose`、`dispatchSelection`、`getUi`、`getErrors`、`reportError`、`clearError` |
| `PLUGIN_NAMES` | 扩展点名称列表：`toolbar, rowActions, footer, panels, viewModes, modes, keybindings, styles, treeTransforms` |
| `CSS`、`EN`、`ZH` | 基础样式字符串、内置英文词典、内置中文词典 |
| `setLocaleService(service?)` / `resolveText(rawT, key)` | 接入宿主语言服务（读取 `getLocale().active`）；解析文案（插件 `t` 覆盖 → 插件词典 → 内置词典） |
| `VERSION`、`API_VERSION`、`DEF_ID`、`NS`、`EXTENSIONS` | `'0.1.2'`、`3`、`'json-tree-kit/json'`、`'jsonTreeKit'`、`['json','jsonc','json5','jsonl','ndjson']` |

`parseDocument` / `parseJsonl` 只用于解析，不创建 UI；配合 `buildTree`、`computeRows` 可复用树模型做自定义渲染。`position` 是原文偏移，`at.line` / `at.column` 从 1 开始。

## 与 DSH 适配包的关系

- 本包 `json-tree-kit` 是宿主无关的查看器与插件内核。DSH 侧边栏适配包 `dsh-json-tree-preview` 维护在独立仓库：<https://github.com/babycannotsay/dsh-json-tree-preview>，它依赖本包并负责 DSH 侧接入。
- 适配包负责 DSH 宿主相关部分：用 `betterSidebar.registerFileViewer`、`documentPreviews.register` 与 `sidebar.right.tab.document` 槽位接入右侧栏；用 `registerTab` 注册“JSON 粘贴”页签（渲染 `JsonPasteTab`）；加载宿主原生编辑器并通过 `extraPlugins` 注入，同时配置 `excludePlugins: ['source-editor']`、`globalName: 'DshJsonTree'`、`storageKeyPrefix: 'dsh-json-tree:'` 等。
- 两个包是独立仓库、独立构建。本包构建只产出 `dist/json-tree-kit.{esm.js,cjs,iife.js}`，不包含任何 DSH 依赖或侧边栏代码；DSH 提供编辑器组件时，内置 `source-editor` 也能通过 `globalThis.__dshJsonTreeEditorExports__.TextEditor` 使用它，没有时退回内置 textarea。

## 限制与注意事项

- **格式识别靠 `path` 扩展名**：只有 `.jsonc` / `.json5` 启用容错解析（注释、尾逗号、JSON5 字面量等）；`.jsonl` / `.ndjson` 每行按严格 JSON 解析，不接受注释或尾逗号；其他扩展名或没有 `path` 一律严格 JSON。粘贴查看时选择的格式会作为临时 `path` 的扩展名传入。
- 解析与建树在内存中递归完成，不流式处理；超大或极深的文档可能占用大量内存或触发调用栈上限，虚拟滚动只优化渲染。`bytes` 仅支持 UTF-8 解码，不支持 UTF-16、gzip 等。
- 界面语言只有中文与英文；其他语言标签回退到英文，插件可自行追加词典。
- 内置 `source-editor` 的回退实现是无语法高亮的 textarea；它不会自动保存到磁盘，保存由宿主在 `onChange` 里处理。
- 值解析只做识别，不保证语义：JWT 不验签；时间戳与 ISO 日期范围有限（UTC 1970–2200，微秒 / 纳秒仅按位数识别）；HTML 命名实体与 Data URI 的媒体类型子集有限；普通解析文本的预览上限为 400 字符，复制按钮复制完整文本。
- Schema 校验是 draft-07 / 2020-12 的务实子集：不支持远程 `$ref`、YAML Schema、`$schema` 版本选择、`unevaluatedProperties` / `unevaluatedItems`、`content*` 等；未知关键字仅警告后忽略。详见上文支持列表与上限。
- JSONPath 是子集（无函数、正则运算符、`$` 根引用等），并有 2000 条结果 / 50000 次访问上限；`diff` 是行级差异（默认归一化对象键顺序），不是结构级 diff；CSV / TSV / YAML 导出与类型生成均为内置简化实现，TypeScript 类型只描述当前样本形状。
- `typegen` 只描述当前样本的结构：不生成 `enum` / `const`、`format` / `pattern` 或范围约束；对象数组合并为单一对象形状，字段缺席只会标为可选。生成的 JSON Schema 是结构描述，不代表完整业务校验规则。
- 内置插件开关、本地插件脚本、key-summary 配置以及用户主动“记住列布局”的表格列宽/固定列/列序存在 `localStorage`，但选中、滚动、搜索、查询、diff、Schema 文本等按文件 UI 状态只在内存中；如需跨刷新保留源码或其它宿主数据，请由宿主在 `onChange` 等回调里自行持久化。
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

- 构建脚本 [`scripts/build.mjs`](scripts/build.mjs) 以 `src/client/index.js` 为唯一入口：ESM 与 CJS 产物 `platform: browser`、`target: es2020`，`react` / `react-dom` / `react-dom/client` 为 external；IIFE `globalName: 'JsonTreeKit'` 打包 React / ReactDOM。三者都不压缩，并设置 `legalComments: 'eof'` 将源码中带 `@license` / `@preserve` 等标记的许可声明集中保留在产物末尾；每个产物构建后都会通过 `node --check` 语法检查。第三方组件的完整许可文本汇总在 [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md)。
- 测试基于 Node 内置 test runner、jsdom 与 @testing-library/react，覆盖树 / 表格 / Schema / Key summary 等纯模型、解析与展开持久化、插件内核（注册、回滚、过滤、存储）、共享结果区（标签顺序、默认页与显式选择、折叠保活、高度限制、键盘 / 拖动调整）、功能插件（搜索、JSONPath、导出、值解析、diff、表格、key-summary、Schema）、jsdom 下的完整 UI 交互，以及三个 bundle 的加载与一致性；当前共 172 项全部通过。`examples/demo.html` 没有自动化冒烟测试；`tests/strings-example.test.mjs` 会比较页面内联的 `SAMPLES.strings.data` 与 `examples/strings-example.json` 并逐字段校验解析预期。
- `package.json` 的 `files` 白名单为 `dist`、`src`、`plugins`、`types`、`LICENSE`、`THIRD-PARTY-LICENSES.md`、`README.md`、`README.en.md`，不包含 `examples/`、`scripts/`、`tests/`；发布前如需带上它们要显式调整。`npm run licenses` 会根据 esbuild metafile 与各依赖自带的许可文件重新生成第三方许可清单，`npm run verify` 会校验该清单是否为最新。
- 修改 `src/` 或 `plugins/` 后请运行 `npm run build` 更新 `dist`（`build:check` 会比较生成结果与现有文件是否逐字节一致），再运行 `npm run verify`。

目录结构：

```text
src/client/         浏览器端入口（index.js）、查看器 UI（app.js）、插件内核（plugin-kernel.js）、
                    i18n、样式、工具，以及 diff / query / export / strings 纯模型
src/models/         树模型与解析（tree-model.js）、展开状态、表格、Schema、key-summary 模型
plugins/            17 个内置功能插件源码（src/client/bundled-plugins.js 引入，构建时打入产物）
types/api.d.ts      公共类型声明（框架无关，不依赖 @types/react）
scripts/build.mjs   esbuild 构建与 dist 校验脚本
examples/demo.html  独立 HTML 示例（文件选择、示例切换、字符串解析示例、主题 / 语言切换）
examples/strings-example.json  值解析示例文档（覆盖全部识别类型与递归场景）
tests/              Node 测试（tests/*.test.mjs）
dist/               构建产物：json-tree-kit.esm.js、json-tree-kit.cjs、json-tree-kit.iife.js
```
