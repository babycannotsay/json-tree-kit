# json-tree-kit

简体中文 | [English](README.en.md)

可独立嵌入任意页面的 JSON / JSONC / JSON5 / JSONL 查看器，自带插件内核和 17 个内置功能插件。

- 版本 `0.1.4`，插件 API 版本 `API_VERSION = 3`
- 样式随组件以 `<style>` 注入，无独立 CSS 文件
- ESM / CJS 需要宿主提供 React 19；IIFE 已内置 React，可直接用 `<script>` 引入
- 完整类型声明见 [`types/api.d.ts`](types/api.d.ts)

## 功能一览

- **视图**：树形、表格、源码、JSON 对比。
- **查找**：筛选、JSONPath 查询，支持复制和生成 JSONPath。
- **共享结果区**：值解析、JSONPath 结果、筛选结果和类型生成共用树下方的标签页停靠区，可调高、折叠。
- **导出**：整份文档、选中子树、JSONPath 结果或表格当前结果 → JSON、JSONL / NDJSON、YAML、CSV / TSV。
- **辅助**：TypeScript / JSON Schema 类型生成、字符串解码分析、JSON Schema 校验、关键信息摘要。
- **扩展**：插件开关与本地脚本、`extraPlugins`、全局注册 API。

## 快速开始

### 浏览器（IIFE）

```html
<div id="viewer" style="height: 600px"></div>
<script src="./dist/json-tree-kit.iife.min.js"></script>
<script>
  const app = window.JsonTreeKit.createJsonTree({
    storageKeyPrefix: 'my-app:',
    locale: 'auto',
    theme: 'auto',
  });

  const handle = app.mount('#viewer', {
    text: '{"hello": ["world", 42]}',
    path: 'demo.json',
    onChange(text) {
      console.log('edited', text);
    },
  });

  // handle.update({ text: nextText, path: 'another.json' });
  // handle.unmount();
</script>
```

`window.JsonTreeKit` 包含 `createJsonTree` 和全部命名导出。`mount` 返回 `{ root, update, unmount }`；`update` 浅合并 props 后重渲染。更多示例见 [`examples/demo.html`](examples/demo.html) 和 [`examples/strings-example.json`](examples/strings-example.json)。

从源码构建：

```bash
npm install
npm run build
```

### ES Module / CommonJS

```js
import { createJsonTree, parseDocument, buildTree } from 'json-tree-kit';
// 或：const { createJsonTree } = require('json-tree-kit/cjs');

const app = createJsonTree({ storageKeyPrefix: 'my-app:', locale: 'zh', theme: 'light' });

function Preview({ text, path, onChange }) {
  return <app.JsonTreeView text={text} path={path} onChange={onChange} />;
}
```

默认导出即 `createJsonTree`。ESM / CJS 将 `react`、`react-dom`、`react-dom/client` 标为 external，并将内置插件、样式和中英文文案内联进产物。npm 默认入口指向压缩版并附带 linked sourcemap；`dist/` 中同时保留未压缩的调试版。内联第三方组件的许可见 [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md)。

## API

### `createJsonTree(options)`

| 选项               | 默认值                 | 说明                                                                                                       |
| ------------------ | ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| `storageKeyPrefix` | `'json-tree-kit:'`     | `localStorage` 键前缀                                                                                      |
| `globalName`       | `'JsonTreeKitPlugins'` | 全局插件注册 API 名称，暴露 `version`、`apiVersion`、`register(feature)`、`__reportError(owner, error)`    |
| `locale`           | 未设置（自动）         | `'zh'`、`'en'`、其他 BCP 47 标签或 `'auto'`；自动探测宿主语言、`navigator.language`、页面 `lang`，默认英文 |
| `theme`            | `'auto'`               | `'light'`、`'dark'` 或 `'auto'`；`auto` 跟随系统 `prefers-color-scheme`                                    |
| `excludePlugins`   | `[]`                   | 不注册的内置插件 id，例如 `['source-editor']`                                                              |
| `extraPlugins`     | `[]`                   | 追加自定义插件（须有字符串 `id` 和函数 `activate`），默认启用                                              |
| `logPrefix`        | `'[json-tree-kit]'`    | 控制台日志前缀                                                                                             |

界面内置中文和英文；插件可通过 `core.locale.add` 追加词典。

**返回对象**

| 成员                                 | 说明                                       |
| ------------------------------------ | ------------------------------------------ |
| `JsonTreeView` / `SidebarJsonViewer` | 完整查看器组件（后者为别名）               |
| `JsonTreeBody`                       | 供宿主布局使用的主体组件                   |
| `JsonPasteTab`                       | 独立的“粘贴 JSON”页签组件                  |
| `mount(target, props?)`              | 命令式挂载；`target` 可为元素或选择器      |
| `setLocale(locale?)`                 | 设置或清除手动语言；同一模块副本的实例共享 |
| `setTheme(theme)`                    | 设置当前实例主题，不持久化                 |
| `dispose()`                          | 清理主题监听，不卸载 React 根              |
| `pluginStore`                        | 插件内核存储                               |
| `version` / `apiVersion`             | `'0.1.4'` / `3`                            |

### 组件 Props

| Prop               | 类型                                                              | 说明                                                |
| ------------------ | ----------------------------------------------------------------- | --------------------------------------------------- |
| `text`             | `string`                                                          | 原始文档文本，优先级高于 `content`                  |
| `content`          | `string` 或 `{ kind: 'text', text }` 或 `{ kind: 'bytes', data }` | 结构化内容；字节按 UTF-8 解码                       |
| `path`             | `string`                                                          | 文件名 / 路径，决定解析格式，也用于状态记忆         |
| `scope`            | `{ sessionId?, path?, ... }`                                      | 宿主身份，透传给插件                                |
| `onChange`         | `(text) => void`                                                  | 源码编辑内容变化时回调                              |
| `onReload`         | `() => void`                                                      | 宿主重新加载回调                                    |
| `onLocateSource`   | `(line, column, offset) => void`                                  | 提供后启用“定位源码”；行列从 1 开始，偏移从 0 开始  |
| `size` / `mtimeMs` | `number`                                                          | `content` 无法推断字节数时显示的大小 / 宿主修改时间 |

文本来源顺序：`text` → `content` 字符串 → `content.kind === 'text'` → `content.kind === 'bytes'`。

`JsonTreeBody` 额外接受 `hidden`、`hidePaste`、`hidePluginUi`、`styleOwnedByParent`、`t`、`pluginHost` / `pluginLiveRef`，用于宿主嵌入、隐藏部分 UI 或接管样式。

**粘贴查看**：工具栏“粘贴 JSON”支持 JSON / JSONC / JSON5 / JSONL，输入时会自动切换到能解析当前内容的格式，也可手动选择；内容只保存在内存中。`JsonPasteTab` 是无 props 的独立粘贴页签。

### 命名导出

`dist/json-tree-kit.esm.js` 与 `dist/json-tree-kit.cjs` 共享以下命名导出（IIFE 上为 `window.JsonTreeKit.*`），完整签名见 [`types/api.d.ts`](types/api.d.ts)：

- `createJsonTree`（默认导出）；`createPluginStore`、`createViewSession`
- `parseDocument(text, tolerant?)`、`parseJsonl(text, tolerant?)`
- `buildTree`、`computeRows`、`defaultExpanded`、`nodePath`、`findNodeByPath`
- `inferType`、`mergeTypes`、`generateTypeScript`、`generateJsonSchema`
- `CSS`、`EN`、`ZH`、`PLUGIN_NAMES`、`setLocaleService`、`resolveText`
- `VERSION`、`API_VERSION`、`DEF_ID`、`NS`、`EXTENSIONS`

## 内置功能

17 个插件默认启用，可在“更多工具 → 插件”中停用。

### 树形视图（核心）

- `.json` 严格解析，`.jsonc` / `.json5` 容错解析，`.jsonl` / `.ndjson` 每行一个值；解析失败显示消息、行列和出错位置。
- 虚拟滚动、按类型着色、缩进参考线、闭合括号行、容器预览。
- 点击节点选中并显示面包屑；默认展开根，节点不超过 400 个时同时展开第一层。
- 底部显示节点数、文档大小和版本号。

### 源码编辑（`source-editor`）

- 在统一视图切换中进入“源码”；编辑实时更新树并触发 `onChange`，保存由宿主处理。
- 默认使用无语法高亮的 textarea；宿主可提供 `TextEditor`，或用 `extraPlugins` 替换同 id 插件。

### 表格视图（`table-view`）

- 当前选中节点（不满足时回退到根）是非空对象数组时可用；对象字段递归展开为点分列名（最多 4 层、100 列）。
- 点击表头循环升序 / 降序 / 原始顺序；表头漏斗可按列筛选；支持固定列、拖拽或 `Alt+←/→` 调列序、拖拽列宽。
- 默认渲染前 200 行，可继续加载；点击行号复制整行 JSON。对象数组单元格可下钻为子表，其他容器打开详情弹层。
- 可选“记住列布局”，按文件保存列顺序、固定列和列宽；排序与筛选不持久化。
- 可复制或下载当前筛选、搜索、排序后的全部行；详见[导出](#导出--转换export)。

### JSON 对比（`diff`）

- 右侧粘贴、拖入或选择另一份 JSON，与当前文档比对；“比对方式”可切换“文本”与“树级”。
- 文本模式是 git 风格的行级 diff，默认并排、只看差异、忽略对象键顺序，均可切换，并可复制 unified patch。
- 树级模式与键顺序无关：对象按 key 配对，数组用 LCS 对齐，按 JSON 路径列出新增 / 删除 / 修改 / 移动的节点；等值且改名或换位的对象 / 数组子树也标为“移动”。最多显示 1000 条变更。
- 树级列表支持现有搜索过滤；点击新增以外变更的路径可跳回当前文档并定位到对应节点（移动项使用原路径）。
- 另一份文本和显示选项（含比对方式）按文件在内存中保留，刷新丢失。

### 搜索（`search`）

- 在工具栏查找位切到“筛选”，或按 `Ctrl/Cmd+F`；支持范围 全部 / 键 / 值 / 路径、大小写、正则，非法正则会提示。
- 树只保留命中节点及祖先，表格和对比视图同步过滤；命中超过 2000 条时不再自动展开全部命中路径，仍可在结果区点击定位（定位会展开该条路径）。
- 结果在共享结果区的“筛选结果”页签显示，列表最多渲染前 200 条并提示“仅显示前 200 条，共 N 条匹配”；点击定位，`Enter` / `Shift+Enter` 步进全部命中，`Esc` 清空。
- 搜索词与选项按文件在内存中保留。

### JSONPath 查询（`query`）

- 在工具栏查找位切到“JSONPath”；支持 `$`、`.key`、`['key']`、`*`、数组下标与切片、联合、递归下降（`..` 后可直接跟过滤、下标、切片、联合或键名）和过滤表达式：比较（含正则 `=~` / `!~`）、逻辑运算、字面量，以及 `@` 当前节点与 `$` 根引用。函数支持 `length` / `size` / `count` 与 `match` / `search`，可写成 `length(@.tags)` 或 `@.tags.length()`。
- 查询输入框右侧的 `?` 会打开语法与功能弹层：上半部分列出支持的语法，下半部分给出扩展语法的示例和边界说明（见[限制](#限制)）。
- 结果显示在共享结果区“查询”页；数组匹配可切换为表格，每行可点击定位，上限与不支持的写法见[限制](#限制)。
- 选中节点后可复制规范化的 JSONPath；数组内的标量还支持选择运算符和比较值来生成过滤表达式。
- 查询始终对当前文档根值求值，查询词按文件在内存中保留。

### 导出 / 转换（`export`）

“导出”下拉提供范围、格式以及复制 / 下载：

- **范围**：整份文档、选中子树、JSONPath 查询结果、表格当前筛选 / 排序结果（含当前子表，不受渲染行数限制）。
- **格式**：美化或压缩 JSON、JSONL、NDJSON、YAML；CSV / TSV 仅用于数组或表格型范围。TypeScript 类型请使用“类型生成”。
- CSV 可勾选“嵌套对象拍平为列”，把嵌套对象转为点分列、对象数组展开为多行；表格视图的 CSV / TSV 按当前筛选、排序和列顺序输出。
- JSONL / NDJSON 将数组每项写成一行紧凑 JSON；YAML 是内置简化实现（双引号字符串、2 空格缩进，不支持注释、锚点等）。
- 文件名为文档名加对应扩展名；浏览器下载失败时回退为复制到剪贴板。

### 类型生成（`typegen`）

- 工具栏“更多工具 → 类型”在共享结果区打开“类型生成”页，可选择根值或选中子树，输出 TypeScript interface 或 draft 2020-12 JSON Schema，支持复制和下载。
- 对象数组按字段合并，只在部分样本出现的字段标为可选；保留 `null` 并生成联合类型；根值不是对象时生成类型别名。
- 仅描述当前样本结构：不生成 `enum` / `const`、`format` / `pattern` 或范围约束，Schema 不代表完整业务校验规则。

### 值解析（`strings`）

选中字符串或数字时自动分析，结果显示在共享结果区“值解析”页：

- 支持转义序列、HTML 实体、Base64 / Base64URL、Hex、URL 编码、查询参数、Data URI、JWT、Unix 时间戳（秒 / 毫秒 / 微秒 / 纳秒）和常见 ISO 日期；可解析的 JSON 以内嵌树展示。
- 解码结果继续递归识别（最多 3 层），相同结果只显示一次；普通文本预览上限 400 字符，复制得到完整文本。
- JWT 展示 payload 以及 `exp` / `iat` / `nbf` 信息，不展示 header，**不验证签名**；值解析只做最佳努力识别，不保证语义。

### JSON Schema 校验（`schema`）

- 工具栏“更多工具 → Schema”打开面板，可粘贴 Schema 或选择本地 `.json` 文件，校验当前文档根值。
- 面板右上角的 `?` 打开写法与限制弹层，列出支持的语法和常见不支持写法的替代示例。
- 支持 draft-07 / 2020-12 实用子集：布尔 Schema、类型 / 枚举、数值 / 字符串 / 数组 / 对象常见约束、组合与条件关键字、本地 `$ref`。
- 错误可点击并定位到树节点；不支持的关键字作为警告列出。远程 `$ref` 的报错旁、`unevaluatedProperties` / `unevaluatedItems` 的警告旁会就地给出替代写法。不支持远程 `$ref`、YAML Schema 或 `unevaluatedProperties` / `unevaluatedItems`；写法示例与替代方式见[限制](#限制)。

### 关键信息摘要（`key-summary`）

- 工具栏“更多工具 → 关键信息”把摘要切入底部结果坞，与过滤结果、JSONPath 等共用标签栏、折叠按钮和可拖动高度；摘要和规则编辑器只在坞内滚动，不再取代或遮住上方的 JSON 树，拖动坞高也会为树保留操作空间。
- 摘要只在关键信息标签实际显示时计算（结果按树和规则缓存），切换标签或收起结果坞都不会扫描大树；用正则（键名或完整路径）或路径表达式规则抽取字段，并聚合到最近公共祖先形成可折叠 JSON 树，点击路径可定位。
- 内置通用、接口响应、列表字段、配置摘要模板，可按文件名和根结构自动匹配；支持切换、新增、保存、删除和重置模板，以及导入 / 导出。
- 每个文件可覆盖规则或选择模板，配置保存在 `localStorage`，规则通过坞内关键信息标题栏的“配置”入口编辑。

### 浏览辅助插件

| 插件               | 作用                                                   |
| ------------------ | ------------------------------------------------------ |
| `copy-value`       | 行尾复制容器 JSON 或标量值                             |
| `copy-path`        | 复制选中节点的 `$...` 路径                             |
| `locate-source`    | 宿主提供 `onLocateSource` 时，跳转到选中节点的源码位置 |
| `shortcuts`        | 键盘导航，见下表                                       |
| `expand-controls`  | 全部展开 / 折叠，或展开到 1–4 层                       |
| `sort-keys`        | 在原始顺序、升序、降序间切换显示顺序（不修改数据）     |
| `rainbow-brackets` | 括号按嵌套深度着色                                     |

**树视图快捷键**

| 按键              | 作用                                           |
| ----------------- | ---------------------------------------------- |
| `↓` / `↑`         | 选中下一个 / 上一个可见节点                    |
| `Home` / `End`    | 跳到首行 / 末行                                |
| `→`               | 展开折叠的容器，或选中已展开容器的第一个子节点 |
| `←`               | 折叠已展开的容器，或选中父节点                 |
| `Enter` / `Space` | 展开 / 折叠当前容器                            |
| `Ctrl/Cmd + F`    | 聚焦筛选框（表格和对比视图下仍可用）           |

## 插件开发

### 本地插件与 `extraPlugins`

- **本地脚本**：在“更多工具 → 插件”中添加 `.js` 文件，脚本保存在当前浏览器的 `localStorage`；每次打开查看器都会执行。脚本与页面同权限，只加载可信代码。
- **全局注册**：本地脚本通过 `window[globalName].register(feature)` 注册；`feature` 为 `{ id?, title?, description?, activate(core) }`，`title` / `description` 可为字符串或 `{ zh, en }`。
- **内置追加**：通过 `createJsonTree({ extraPlugins: [feature] })` 传入同样的插件对象。设置 `excludePlugins: ['source-editor']` 可替换内置插件。
- `activate(core)` 在启用时调用一次；可返回清理函数或 `{ dispose() }`。抛错时该插件的注册会回滚并被禁用，错误显示在插件面板。

```js
import { createJsonTree } from 'json-tree-kit';

const countPlugin = {
  id: 'node-count',
  title: { zh: '节点计数', en: 'Node count' },
  activate(core) {
    return core.toolbar.add({
      id: 'node-count-button',
      label: '节点数',
      onClick() {
        const tree = core.getTree();
        core.copy(tree ? tree.nodes.length : 0);
      },
    });
  },
};

const app = createJsonTree({ extraPlugins: [countPlugin] });
```

### `core` API

| 分类        | 成员                                                                                                                                                                                                            | 说明                                                   |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 身份        | `apiVersion`、`version`、`owner`、`storagePrefix`、`prefix`、`classOf(name)`、`React`、`h`                                                                                                                      | `h` 即 `React.createElement`                           |
| 数据        | `getText()`、`getTree()`、`getSelectedNode()`、`getSelectedPath()`、`getVisibleNodeIds()`、`isNodeOpen(id)`                                                                                                     | `getTree()` 返回 `{ nodes, rootId }`                   |
| 选择 / 视图 | `selectNode(id, focus?)`、`selectPath(path)`、`toggleNode(id)`、`enterView(viewId, targetNodeId?)`、`setFindMode('search' \| 'query')`、`refreshTree()`、`expandAll()`、`collapseAll()`、`expandToLevel(level)` | 切换选中、展开和视图；`setFindMode` 切换共享查找栏模式 |
| 交互        | `copy(value)`、`scrollToTop()`、`canLocateSource()`、`locateSource()`、`onSelection(handler)`、`translate(key)`、`reportError(error)`                                                                           | `copy` 返回是否成功；`onSelection` 返回取消订阅函数    |
| 状态        | `getStorageKey()`、`getPluginStorageKey(name)`、`getSavedState()`、`patchState(patch)`                                                                                                                          | 按文件的内存状态；`getStorageKey` 为展开状态键         |
| 结果区      | `results.add(entry)`、`activate(id)`、`collapse()`、`expand()`、`toggle()`、`setHeight(px \| null)`、`reconcile(ids?)`、`getState()`、`subscribe(fn)`、`getEntries()`                                           | `activate` 激活并展开；高度限制 96–900px               |

**扩展点**：通过 `core.<扩展点>.add(item)` 注册，均返回取消函数。完整字段见 [`types/api.d.ts`](types/api.d.ts)。

| 扩展点                  | 用途与主要字段                                                                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `toolbar` / `footer`    | 工具栏或底部栏按钮：`id`、`label`、`icon`、`title`、`onClick`、`render`、`when`；`toolbar` 还支持 `group`、`order`、`collapsible`            |
| `rowActions` / `panels` | 树行行尾动作 / 工具栏下方的按需面板：`id`、`render`、`when`                                                                                  |
| `results`               | 共享结果区页面：`id`、`title`、`order`、`default`、`render(context)`；切换标签保留页面状态                                                   |
| `viewModes` / `modes`   | 统一视图切换中的整屏视图：`id`、`label`、`title`、`icon`、`order`、`available`、`unavailableReason`、`render(context)`                       |
| `keybindings`           | 快捷键：`id`、`key`、`ctrl`、`alt`、`shift`、`handler(core, event)`；`ctrl` 同时匹配 Ctrl / Cmd                                              |
| `treeTransforms`        | `add(tree => tree)`，在渲染前变换树模型                                                                                                      |
| `styles` / `locale`     | `styles.add(css)` 注入作用域样式；`locale.add({ en, zh })` 追加或覆盖文案                                                                    |
| `filters` / `filter`    | `filters.add({ matches, activeId?, emptyText?, ... })` 贡献交集过滤器；`filter.set(filter \| null)` / `clear()` / `resetOpen()` 为单槽过滤器 |

未提供 `icon` 的视图按钮或工具栏按钮在紧凑布局下会保留文字标签。

`app.pluginStore`（或 `createPluginStore()`）暴露插件状态与增删启停方法，供自定义宿主使用。

## 持久化

保存在 `localStorage`（键以 `storageKeyPrefix` 开头）：展开状态、内置插件开关、本地插件脚本、key-summary 配置与模板，以及用户勾选“记住列布局”后的表格列顺序、固定列和列宽。

仅保存在内存、刷新丢失：选中节点、滚动位置、当前查看模式、搜索词与选项、JSONPath 查询、diff 内容与选项、Schema 文本、主题和手动语言设置。文档源码不会自动保存，宿主应在 `onChange` 中处理持久化。

## 与 DSH 适配包

本包是宿主无关的查看器与插件内核，不包含 DSH 依赖。DeepSeek Harness 侧边栏接入由独立仓库 [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview) 负责：注册侧边栏和粘贴页签，并通过 `extraPlugins` 注入宿主编辑器。

## 限制

- 格式由 `path` 扩展名决定：`.jsonc` / `.json5` 容错，其余按严格 JSON；粘贴时选择的格式会作为临时扩展名。`bytes` 仅支持 UTF-8。
- 解析、建树和表格排序 / 筛选在内存中完成，不流式处理；虚拟滚动只优化渲染，超大或极深的文档仍可能慢或占用大量内存。
- 界面只内置中英文；其他语言标签回退英文。
- 内置源码编辑器是无语法高亮的 textarea；保存到磁盘由宿主处理。
- JSONPath 支持 `$`、`.key`、`['key']`、`*`、数组下标与切片、联合、`..` 递归下降，以及过滤表达式里的比较（`==`、`!=`、`<`、`<=`、`>`、`>=`、`=~`、`!~`）、逻辑运算（`&&`、`||`、`!`）、括号和字面量：
  - **正则运算符**：`=~` 匹配、`!~` 不匹配，右侧写 `/pattern/flags` 或字符串；flags 只支持 `i`、`m`、`s`、`u`，`g` / `y` 会报错；只匹配字符串值，`match` 整串匹配，`search` 子串匹配。例如 `$..book[?(@.title =~ /^A/)]`。
  - **函数**：`length`、`size`、`count` 都返回字符串（按 Unicode 字符计）、数组或普通对象的长度 / 成员数；`match(@.name, /^A.*/)` 整串匹配、`search(@.name, /Ada/)` 子串匹配，也支持方法写法 `@.name.match(...)`、`@.tags.length()`。未知函数、参数个数不对或正则非法会直接报错。
  - **过滤器里用 `$` 引用根**：`$..book[?(@.price < $.maxPrice)]`，支持 `.key`、`['key']`、`[0]` 等路径写法，可用于比较、逻辑和函数参数中。
  - **递归下降后直接接过滤 / 切片 / 下标 / 联合**：`$..[?(@.price < 10)]`、`$..[0]`、`$..[0:2]`、`$..[0,2]`、`$..['a','b']`。递归先对当前节点自身应用选择器，再按树的前序顺序应用到每个后代节点，因此可能同时返回数组 / 对象本身和它们的子元素（如 `$..[0]` 会返回根数组的首项以及每个嵌套数组的首项）。
  - 不支持三等于 `===`、算术运算和自定义函数；过滤表达式只支持上述运算符与函数。
  - 上限为 2000 条结果 / 50000 次访问；结果列表最多显示 200 条。
- JSON 对比的文本模式是行级差异；任一侧超过 1500 行时“完整范围”退化为只看差异，补丁超过 3000 行时不渲染详情。树级模式最多列出 1000 条变更，超大数组回退为按下标配对。
- Schema 校验是内置简化实现，支持布尔 Schema、类型 / 枚举、数值 / 字符串 / 数组 / 对象常见约束、组合与条件关键字和本地 `$ref`；以下是已知的边界与替代方式：
  - **远程 `$ref`**：如 `{"$ref": "https://example.com/user.json"}` 或 `{"$ref": "common.json#/definitions/address"}`，需要联网或读取另一份文件，校验会报 `cannot resolve reference`。把定义复制进同一份 Schema 的 `$defs`（或 `definitions`），改用本地引用 `#/$defs/name`。
  - **`unevaluatedProperties` / `unevaluatedItems`**：会被当作未知关键字给出警告并忽略。它们与 `additionalProperties` 不同，会把 `allOf` / `if` / `$ref` 等组合里已经校验过的字段也算进去：例如 `{"allOf": [{"properties": {"name": {"type": "string"}}}], "unevaluatedProperties": false}` 本应只允许 `name`，当前实现不会拦下多余字段。把规则合并到同一层对象 Schema，用 `properties` + `additionalProperties: false` 表达“禁止多余字段”（数组用 `prefixItems` + `items: false`）。`additionalProperties` 只看同一层声明的字段，其他 `allOf` 分支定义的字段会被它当成多余字段，所以不要只把它放进某个分支。
  - 只接受 JSON Schema；不支持 YAML Schema。
- 校验错误最多 200 条，未知关键字警告最多 50 条。CSV / TSV、YAML 导出和类型生成也是内置简化实现。
- 本地插件脚本和 `extraPlugins` 以页面权限执行，只加载可信代码。
- ESM / CJS 的 React 需要宿主提供 React 19；只有 IIFE 是零依赖单文件。

## 开发与校验

```bash
pnpm install
pnpm run build        # 重建 dist 下的未压缩/压缩产物与 sourcemap
pnpm test             # Node 单元 / 组件 / 契约测试（223 项）
pnpm run test:browser # Playwright 真实浏览器冒烟与 axe 可访问性检查（3 项）
pnpm run test:coverage # 覆盖率门槛：行 85 / 分支 75 / 函数 80
pnpm run lint         # ESLint
pnpm run format:check # Prettier 检查（pnpm run format 自动格式化）
pnpm run pack:smoke   # npm pack 产物的入口与类型声明冒烟
pnpm run verify       # 构建、许可、文档一致性、lint、格式、覆盖率测试与打包冒烟
pnpm run licenses     # 依赖变化后重新生成 THIRD-PARTY-LICENSES.md
```

修改 `src/` 或 `plugins/` 后需重新构建并运行 `pnpm run verify`；当前测试共 226 项（Node 测试 223 项，真实浏览器冒烟 3 项）。构建由 [`scripts/build.mjs`](scripts/build.mjs) 完成：发布入口指向压缩版 `json-tree-kit.esm.min.js` / `json-tree-kit.min.cjs` / `json-tree-kit.iife.min.js`（附 `.map`），同时输出未压缩调试版 `json-tree-kit.esm.js` / `json-tree-kit.cjs` / `json-tree-kit.iife.js`。第三方许可文本汇总在 [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md)。`package.json` 的 `files` 白名单决定 npm 发布内容。
