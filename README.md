简体中文 | [English](README.en.md)

# json-tree-kit

可嵌入任意页面的 JSON / JSONC / JSON5 / JSONL / YAML（安全子集）查看器，自带插件内核与 18 个内置插件。

- 版本 `0.1.7`，插件 API 版本 `API_VERSION = 3`
- 样式随组件以 `<style>` 注入，无独立 CSS；ESM / CJS 需宿主提供 React 19，IIFE 已内置 React
- 完整类型声明见 [`types/api.d.ts`](types/api.d.ts)

## 功能一览

支持树形、表格、源码和 JSON 对比视图，以及搜索、JSONPath 查询与生成、导出转换、类型生成、JSON 转义、字符串解码、Schema 校验和关键信息。内置插件可单独停用，也可加载本地或自定义插件。

## 快速开始

### 浏览器（IIFE）

```html
<div id="viewer" style="height: 600px"></div>
<script src="./dist/json-tree-kit.iife.min.js"></script>
<script>
  const app = window.JsonTreeKit.createJsonTree({ locale: 'auto', theme: 'auto' });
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

`window.JsonTreeKit` 还包含全部命名导出。`mount` 返回 `{ root, update, unmount }`，`update` 浅合并 props 后重渲染。完整示例见 [`examples/demo.html`](examples/demo.html) 与 [`examples/strings-example.json`](examples/strings-example.json)。

### ES Module / CommonJS

```js
import { createJsonTree, parseDocument, buildTree } from 'json-tree-kit';
// 或：const { createJsonTree } = require('json-tree-kit/cjs');

const app = createJsonTree({ storageKeyPrefix: 'my-app:', locale: 'zh', theme: 'light' });
const Preview = ({ text, path, onChange }) => <app.JsonTreeView text={text} path={path} onChange={onChange} />;
```

默认导出即 `createJsonTree`。ESM / CJS 将 `react`、`react-dom`、`react-dom/client` 标为 external，内置插件、样式和中英文文案随产物内联。npm 默认入口指向压缩版（附 linked sourcemap），`dist/` 同时保留未压缩调试版；内联第三方许可详见 [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md)。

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
| `version` / `apiVersion`             | `'0.1.7'` / `3`                              |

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

`dist/json-tree-kit.esm.js` 与 `dist/json-tree-kit.cjs` 共享以下导出（IIFE 上为 `window.JsonTreeKit.*`），完整签名见 [`types/api.d.ts`](types/api.d.ts)：

- 入口：`createJsonTree`（默认导出）、`createPluginStore`、`createViewSession`
- 解析、粘贴与树：`parseDocument(text, tolerant?)`、`parseJsonl(text, tolerant?)`、`parseYaml(text)`、`isStructuredYaml(text)`、`PASTE_FORMATS`、`detectPasteFormat(text, preferred?)`、`createPastedEntry(text, format)`、`pastePath(entry)`、`buildTree`、`computeRows`、`defaultExpanded`、`nodePath`、`findNodeByPath`
- 类型与转义：`inferType`、`mergeTypes`、`generateTypeScript`、`generateJsonSchema`、`escapeJsonString(value, options?)`、`unescapeJsonString(value, options?)`
- JSONPath 与其余：`createJsonPathFunctionRegistry(initialFunctions?)`、`evaluateJsonPath(root, expression, options?)`、`parseQueryAst(expression, options?)`、`CSS`、`EN`、`ZH`、`PLUGIN_NAMES`、`setLocaleService`、`resolveText`、`VERSION`、`API_VERSION`、`DEF_ID`、`NS`、`EXTENSIONS`

## 内置功能

18 个插件默认启用，可在“更多工具 → 插件”中停用。

### 树形视图（核心）

- 按 `path` 扩展名解析：`.json` 严格，`.jsonc` / `.json5` 容错，`.jsonl` / `.ndjson` 按行，`.yaml` / `.yml` 按安全子集；失败显示消息与行列。虚拟滚动、类型着色、缩进参考线、闭合括号行；根默认展开，节点不超过 400 个时展开第一层；底栏显示节点数、大小和版本。
- 值解析或 JSON 转义结果中的对象 / 数组可“在主树打开”临时切换，顶部“返回原文档”恢复；临时文档禁用“定位源码”。

### 源码编辑（`source-editor`）

- 统一视图切到“源码”，编辑实时更新树并触发 `onChange`，保存由宿主负责。默认是无语法高亮的 textarea；宿主可提供 `TextEditor`，或用 `extraPlugins` 替换同 id 插件。

### 表格视图（`table-view`）

- 选中非空对象数组（否则回退到根）时可用。嵌套对象默认折叠为点分列，点击列头或 ▸ 原地展开子列（不限深度 / 列数）；标量列头或排序按钮循环升序 / 降序 / 原始顺序；表头漏斗按列筛选；支持固定列、拖拽或 `Alt+←/→` 调序、拖拽列宽。
- “列”菜单支持搜索、显隐、展开 / 折叠与复制完整列名；可勾选“记住列布局”按文件保存列配置（排序与筛选不持久化）。默认渲染前 200 行并可继续加载，点击行号复制整行 JSON，对象数组单元格可下钻；导出可获取当前筛选、排序后的全部行。

### JSON 对比（`diff`）

- 右侧粘贴、拖入或选择另一份 JSON。文本模式为 git 风格行级 diff，支持并排、只看差异、忽略键顺序与复制 unified patch；树级模式忽略键顺序（对象按 key、数组按 LCS），按 JSON 路径列出新增 / 删除 / 修改 / 移动，最多 1000 条，点击可回到当前文档定位。另一份文本与选项仅保存在内存。

### 搜索（`search`）

- 工具栏“筛选”或 `Ctrl/Cmd+F`，支持范围全部 / 键 / 值 / 路径、大小写与正则；保留命中节点及祖先，表格与对比视图同步过滤。结果区显示前 200 条并提示总数，支持点击、`Enter` / `Shift+Enter` 步进和 `Esc` 清空；搜索词与选项按文件保存在内存。

### JSONPath 查询（`query`）

- 支持 `$`、`.key` / `['key']`、`*`、下标、切片、联合、递归 `..`、过滤表达式（比较、`=~` / `!~`、逻辑、括号、`@` / `$`），以及 `in`、`length` / `count` / `match` / `search` / `value` / `sum` / `min` / `max` / `avg` 和自定义函数；详见输入框 `?` 与[限制](#限制)。
- 结果显示在共享结果区，数组匹配可切表格（列树、就地展开与列搜索 / 显隐，仅显示前 200 行）；表格及下钻子表也可查询，`$` 指当前表格节点，点击可切回树定位并显示查询根。“生成 JSONPath”面板可组合运算符、函数与值并先预览。底栏“复制路径”由内置 `copy-path` 插件提供，查询插件不再重复添加“复制 JSONPath”。输入停顿约 140ms 后才重新求值，输入框始终即时响应；清空立即生效。结果超过 50000 个节点时不再构造可交互树，只预览前 100000 个字符（完整命中仍可复制 / 导出）。
- 结果标题栏右侧的“合并结果”开关默认关闭（与“树 / 表格”视图切换并列），显示标准 JSONPath 的原始命中列表 `[{ path, value }, ...]`；开启后按命中路径把节点还原为最小公共子树下的合并 JSON（与关键信息同一套聚合和定位规则，公共前缀作为合并起点显示在查询根信息栏），表格视图切换为合并后的记录表（对象→字段/值，对象数组→每项一行，数组→单值列）。合并是展示层派生：重复命中合并、稀疏数组下标压缩、命中节点本身是对象时按整个对象显示；命中计数仍是叶节点命中数。合并不能用于表格的混合数组时只提供 JSON 树。
- 结果标题栏的“复制 / 导出”按钮打开弹出面板，面板内提供格式选择、CSV 拍平选项以及“复制”和“导出”，载荷跟随“合并结果”开关：关闭时复制 / 导出全部已求得命中的 `[{ path, value }, ...]`（文档根绝对路径，保留顺序与重复），开启时只复制 / 导出合并后的 JSON 值本身（不包前缀）。格式包括 JSON（格式化 / 压缩）、JSONL、NDJSON、YAML；当前输出为数组时才可用 CSV / TSV，CSV 可拍平嵌套对象，合并值不是数组时 CSV / TSV 禁用并回退到格式化 JSON。复制 / 导出覆盖全部已求得命中（与求值上限一致），界面列表仍只显示前 200 条；超过 200 条时面板中提示总数，结果触及求值上限时提示导出可能不完整。下载文件名使用 `名称.query.*` / `名称.merged.*`，下载失败回退为复制；无命中时复制 / 导出禁用。查询结果不再出现在“导出”菜单的范围里。

### 导出 / 转换（`export`）

- “导出”按范围（整份文档、选中子树、表格当前筛选 / 排序结果）输出美化 / 压缩 JSON、JSONL、NDJSON、YAML；数组与表格范围另支持 CSV / TSV（CSV 可拍平嵌套对象）。JSONPath 查询结果改在查询结果面板内复制 / 导出。文件名随范围加扩展名，下载失败回退为复制。JSONL 每项一行紧凑 JSON（空数组为空文本）；`.jsonl` / `.ndjson` 按行解析为数组；粘贴自动识别先试整段 JSON 再试 JSONL。YAML 导出为简化实现（双引号、2 空格缩进）。

### 类型生成（`typegen`）

- “类型”为根或选中子树生成 TypeScript 或 draft 2020-12 JSON Schema，可复制 / 下载。对象数组按字段合并，仅在部分样本出现的字段为可选，`null` 保留为联合，非对象根生成类型别名；不生成枚举、格式或数值范围约束。

### JSON 转义（`escape`）

- “转义”支持转义 / 反转义及是否包含外围双引号，严格遵循 JSON 字符串语法（含 `\uXXXX` 与代理对），只转一层、不递归，不做 Java / HTML / URL / SQL 转义。选中字符串可“使用选中字符串”，结果只读、不写回文档。超过 100,000 字符默认截断预览（可展开），复制与“在主树打开”始终使用完整结果。

### 值解析（`strings`）

- 选中字符串或数字自动识别：转义序列、HTML 实体、Base64 / Base64URL、Hex、URL / 查询参数、Data URI、JWT、Unix 时间戳（秒至纳秒）与常见 ISO 日期；可解析的 JSON 显示为内嵌树。结果递归识别最多 3 层并去重，普通文本预览上限 400 字符；JWT 只展示 payload 与 `exp` / `iat` / `nbf`，不展示 header、不验证签名。识别为最佳努力，不保证语义。

### JSON Schema 校验（`schema`）

- “Schema”可粘贴或选择本地 `.json` Schema 后校验根值，错误可点击定位到树节点。支持 draft-07 / 2020-12 子集（布尔 Schema、类型 / 枚举、常见约束、组合与条件、本地 `$ref`）；远程 `$ref` 报错、`unevaluated*` 等不支持关键字作为警告列出，并就地给出替代写法。仅接受 JSON Schema，不支持 YAML Schema。

### 关键信息（`key-summary`）

- “关键信息”面板以“模板 = 结构签名 + 标签 → 多条 JSONPath”为核心。签名取根类型、根字段名与值类型（数组取首个非空元素的字段）；数据加载后自动套用匹配模板，多个时优先最近手动选的，不匹配的模板置灰并标“不匹配”。顶部可新建、导入模板，铅笔图标进入就地编辑（增删改名标签、编辑路径、用当前结构更新签名）；配置与按文件的手动选择保存在 `localStorage`。
- 标签下每行一条普通 JSONPath，结果按序合并、同一节点只计一次；未命中显示 `0`，未填写路径显示 `—`，非法路径显示 `!` 并列出错误。右侧把命中节点剥离公共路径前缀并压缩数组空洞后，以表格 / JSON 树 / 文本只读展示（显示方式按标签记忆），单元格、行号、JSON 行和文本均可在原树定位；摘要仅在页签可见时计算。
- 模板可定义共享变量，避免多条 JSONPath 重复书写同一段内容：**字段集**（`kind: 'keys'`，一组字段名，引用处渲染为带引号的逗号列表，用于 `[...]` 内）和**路径片段**（`kind: 'fragment'`，任意路径文本，可再引用其他变量）。路径中用 `${变量名}` 引用；引号内的键名保持字面量，`$${` 表示字面量 `${`。求值前先编译成普通 JSONPath，未知变量、循环引用或展开后的非法路径按源行报错，且只影响对应行（同一标签的其余路径仍生效）；重复展开结果只求值一次。编辑栏的“变量”面板维护一份**草稿**：增删改变量（名称、字段集 / 路径片段、值）、“取消”丢弃草稿，以及“提取重复字段”（把两条及以上路径共用的 `["a","b"]` 带引号字段列表折叠为字段集，单次出现、单字段和过滤器保持不动）都只修改草稿；只有点击面板内的“保存”才会把变量、改名重写和字段提取一次性应用到模板并写入 `localStorage`、重新求值。删除变量只改草稿、不再二次确认——保存才是确认点（保存后仍引用它的路径会报未定义变量，取消即可放弃本次草稿）；未保存就关闭设置、收起变量面板或切换模板前仍会确认，避免误丢草稿。保存前路径求值、展开预览、路径输入框和变量标签仍使用已保存的变量与路径；面板中的“被引用路径数”按保存后的预期效果预览。同一轮改名同时生效（A→B、B→C 不会连锁误改，引用统一变为 `${新名}`）。设置态显示“展开后的 JSONPath”预览；路径框下方只列出已保存的变量标签，点击插入到光标处。变量随模板保存在 `localStorage` 的新键（`v3`，`version: 3`，导入 / 导出模板 JSON 时保留 `vars`），已有的 `v2` 配置仍可读取，并在下次保存（包括保存变量草稿）时写入 `v3` 键（旧键保留）。
- “导入模板…”支持 Zipkin 的 `zipkin_responsePaths`（`{ name, path, visible }`）与 `{ name, items: [{ label, path 或 paths }] }`；`[number]` 转为 `[*]`，`(a|b)`、`;` / `,` 并列字段和方括号内嵌路径会展开为多条 JSONPath；默认相对响应的 `data`，统一加 `$.data` 前缀。同名模板先确认覆盖，取消则另存为 `名称 (2)`。

### 浏览辅助插件

| 插件               | 作用                                                   |
| ------------------ | ------------------------------------------------------ |
| `copy-value`       | 从行尾复制容器 JSON 或标量值                           |
| `copy-path`        | 复制选中节点的规范化 `$...` 路径                       |
| `locate-source`    | 宿主提供 `onLocateSource` 时，跳转到选中节点的源码位置 |
| `shortcuts`        | 键盘导航                                               |
| `expand-controls`  | 全部展开 / 折叠，或展开到 1–4 层                       |
| `sort-keys`        | 按原始顺序、升序、降序切换显示（不修改数据）           |
| `rainbow-brackets` | 括号按嵌套深度着色                                     |

**树视图快捷键**：`↓` / `↑` 上 / 下一个可见节点，`Home` / `End` 首末行，`→` 展开容器或选首个子节点，`←` 折叠或选父节点，`Enter` / `Space` 展开 / 折叠，`Ctrl/Cmd+F` 聚焦筛选框（表格和对比视图下也可用）。

## 插件开发

- **本地脚本**：在“更多工具 → 插件”中添加 `.js` 文件，脚本保存在当前浏览器的 `localStorage`，每次打开查看器都会执行；与页面同权限，只加载可信代码。脚本通过 `window[globalName].register(feature)` 注册，`feature` 为 `{ id?, title?, description?, activate(core) }`，标题与描述可为字符串或 `{ zh, en }`。
- **追加或替换**：`createJsonTree({ extraPlugins: [feature] })` 传入插件对象；`excludePlugins: ['source-editor']` 可排除并替换内置插件。
- `activate(core)` 在启用时调用一次，可返回清理函数或 `{ dispose() }`；抛错时注册回滚并禁用该插件，错误显示在插件面板。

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

### 注册 JSONPath 自定义函数

在 `activate(core)` 中调用 `core.jsonpath.registerFunction`，随插件停用或查看器销毁自动撤销；内置函数不可覆盖，异步返回值会报错。`createJsonTree({ jsonPathFunctions })` 接受同样格式的映射，供查看器和插件共享。

```js
const prefixPlugin = {
  id: 'jsonpath-prefix',
  activate(core) {
    core.jsonpath.registerFunction('startsWith', {
      minArgs: 2,
      maxArgs: 2,
      description: { zh: '前缀匹配', en: 'Prefix match' },
      example: 'startsWith(@.name, "A")',
      fn([text, prefix]) {
        return typeof text === 'string' && text.startsWith(prefix);
      },
    });
  },
};
```

`fn(args, context)` 接收已求值参数（缺失路径为 `undefined`）与 `{ root, current }`；返回 `undefined` 表示缺失。`core.jsonpath` 还提供 `evaluate`、`parse`、`listFunctions`、`getRevision` 与 `subscribe`。

### `core` API

| 分类        | 主要成员                                                                                                                                                                                                        |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 身份        | `apiVersion`、`version`、`owner`、`storagePrefix`、`prefix`、`classOf(name)`、`React`、`h`（`React.createElement`）                                                                                             |
| 数据        | `getText()`、`getTree()`（`{ nodes, rootId }`）、`openJson(input, { label? })`（仅对象 / 数组 JSON）、`getSelectedNode()`、`getSelectedPath()`、`getVisibleNodeIds()`、`isNodeOpen(id)`                         |
| JSONPath    | `jsonpath.evaluate(root, expr, options?)`、`jsonpath.parse(expr)`、`jsonpath.registerFunction(name, definition)`、`jsonpath.listFunctions()`、`jsonpath.getRevision()`、`jsonpath.subscribe(fn)`                |
| 选择 / 视图 | `selectNode(id, focus?)`、`selectPath(path)`、`toggleNode(id)`、`enterView(viewId, targetNodeId?)`、`setFindMode('search' \| 'query')`、`refreshTree()`、`expandAll()`、`collapseAll()`、`expandToLevel(level)` |
| 交互        | `copy(value)`、`scrollToTop()`、`canLocateSource()`、`locateSource()`、`onSelection(handler)`（返回取消订阅）、`translate(key)`、`reportError(error)`                                                           |
| 状态        | `getStorageKey()`、`getPluginStorageKey(name)`、`getSavedState()`、`patchState(patch)`（按文件的内存状态）                                                                                                      |
| 结果区      | `results.add(entry)`、`activate(id)`、`collapse()`、`expand()`、`toggle()`、`setHeight(px \| null)`（96–900px）、`reconcile(ids?)`、`getState()`、`subscribe(fn)`、`getEntries()`                               |

扩展点通过 `core.<扩展点>.add(item)` 注册并返回取消函数，完整字段见 [`types/api.d.ts`](types/api.d.ts)：

| 扩展点                  | 注册项与用途                                                                                                                                 |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `toolbar` / `footer`    | 工具栏 / 底部栏按钮：`id`、`label`、`icon`、`title`、`onClick`、`render`、`when`；`toolbar` 另支持 `group`、`order`、`collapsible`           |
| `rowActions` / `panels` | 行尾动作 / 工具栏下方按需面板：`id`、`render`、`when`                                                                                        |
| `results`               | 共享结果区页签：`id`、`title`、`order`、`default`、`render(context)`                                                                         |
| `viewModes` / `modes`   | 统一视图切换的整屏视图：`id`、`label`、`title`、`icon`、`order`、`available`、`unavailableReason`、`render(context)`                         |
| `keybindings`           | `id`、`key`、`ctrl`、`alt`、`shift`、`handler(core, event)`；`ctrl` 同时匹配 Ctrl / Cmd                                                      |
| `treeTransforms`        | `add(tree => tree)`，在渲染前变换树模型                                                                                                      |
| `styles` / `locale`     | `styles.add(css)` 注入作用域样式；`locale.add({ en, zh })` 追加或覆盖文案                                                                    |
| `filters` / `filter`    | `filters.add({ matches, activeId?, emptyText?, ... })` 贡献交集过滤器；`filter.set(filter \| null)` / `clear()` / `resetOpen()` 为单槽过滤器 |

未提供 `icon` 的视图或工具栏按钮在紧凑布局下保留文字标签；`app.pluginStore` 暴露插件状态与增删启停方法。

## 持久化

- 保存在 `localStorage`（键带 `storageKeyPrefix`）：展开状态、内置插件开关、本地插件脚本、关键信息配置与模板，以及勾选“记住列布局”后的列配置。
- 仅保存在内存、刷新丢失：选中节点、滚动位置、当前视图、搜索与 JSONPath 查询、diff 内容与选项、Schema 文本、主题和手动语言。源码不会自动保存，宿主应在 `onChange` 中持久化。

## 与 DSH 适配包

本包宿主无关，不含 DSH 依赖。DeepSeek Harness 侧边栏接入由独立仓库 [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview) 负责，通过 `extraPlugins` 注入宿主编辑器。

## 限制

- **格式与 YAML**：格式由 `path` 扩展名决定（其余按严格 JSON，`bytes` 仅支持 UTF-8），粘贴时选择的格式会作为临时扩展名。YAML 不是完整实现，只接受可无损转成 JSON 的子集，拒绝别名 / 锚点、合并键、非 JSON 标签、时间戳、二进制、非有限数、重复键、非字符串键与多文档，不保留注释和格式；未加引号的纯量按 YAML core 模式解析，导出器为独立的简化实现。
- **性能与界面**：解析、建树和排序 / 筛选均在内存完成，不流式处理；虚拟滚动只优化渲染，超大或极深文档仍可能慢或占用大量内存。仅内置中英文（其他语言回退英文），源码编辑器无语法高亮。
- **JSONPath**：`=~` / `!~` 只匹配字符串，flags 仅支持 `i` / `m` / `s` / `u`（`g` / `y` 报错）；`in` 右侧须为数组，按值与类型严格比较（数组 / 对象按内容递归比较），缺失路径不匹配；`length` 按 Unicode 字符计数；`count(@.tags[*])` 统计查询节点数，不去重、不受显示上限截断；`sum` / `min` / `max` / `avg` 接受数字、数字数组或多个数字参数（`sum` 对空数组为 0，其余空数组或非数字为缺失）；未知函数（含已移除的 `size`）、错误参数个数、异步返回值与非法正则都会报错。`..` 先对当前节点再前序对后代应用后续选择器；查询上限 2000 条结果 / 50000 次访问，列表与查询表格最多显示前 200 条（列数不限），查询面板的复制 / 导出包含全部已求得命中并在截断时提示。合并结果视图是展示层派生，不改变求值、命中顺序或重复项计数。不支持 `===`、算术、日期函数与任意脚本，自定义函数只能通过 `jsonPathFunctions` 或 `core.jsonpath` 注册。
- **对比与转换**：文本 diff 任一侧超过 1500 行时“完整范围”退化为只看差异，补丁超过 3000 行不渲染详情；树级模式最多 1000 条变更，超大数组回退为下标配对。CSV / TSV、YAML 导出与类型生成均为简化实现。
- **Schema**：仅支持 JSON 与 draft-07 / 2020-12 子集。远程 `$ref` 报 `cannot resolve reference`，需把定义复制进本地 `$defs` / `definitions`；`unevaluatedProperties` / `unevaluatedItems` 按未知关键字警告并忽略，可改用 `additionalProperties: false` / `items: false`。最多列出 200 条错误与 50 条未知关键字警告。
- **安全与依赖**：本地插件与 `extraPlugins` 以页面权限执行，只加载可信代码。ESM / CJS 需宿主提供 React 19，只有 IIFE 是零依赖单文件。

## 发布到 npm

脚本默认只预览，不改文件、不联网、不需要 token：

```bash
pnpm run release -- patch --summary "fix query focus"
pnpm run release -- minor --summary "add merged result export"
pnpm run release -- 1.0.0 --summary "stable public API"
```

确认预览后，从干净的 `main` 执行（本地可领先 `origin/main`，不能落后；`--summary` 须为单行且完整提交标题不超过 72 个字符）：

```bash
# macOS / Linux
NPM_TOKEN=npm_xxx pnpm run release -- patch --summary "fix query focus" --execute

# Windows PowerShell
$env:NPM_TOKEN = 'npm_xxx'; pnpm run release -- patch --summary "fix query focus" --execute
```

`NPM_TOKEN` 需有 `json-tree-kit` 的写权限，不要写进仓库。脚本依次同步 `package.json`、中英文 README 与类型声明里的版本引用，重建 `dist`，运行 `pnpm run verify` 和 `pnpm run test:browser`，按 `chore(release): <version> <summary>` 提交并创建 `v<version>` 标签，原子推送 `main` 与标签，再显式发布到 npm 官方源。发布后最多轮询 5 分钟，核验注册表的版本、`latest`、`shasum`、`integrity` 和 `gitHead`，可用 `--verify-timeout <秒>` 调整等待时间。Token 只交给 `npm publish`，经由引用环境变量的临时 npm 配置使用，不写入仓库或日志，其他构建与测试命令也拿不到它；若 npm 要求 OTP，按终端提示完成验证。

构建或浏览器测试失败会在提交前恢复版本文件。Git 已推送但 npm 发布失败或元数据尚未同步时，修复认证或网络后运行：

```bash
NPM_TOKEN=npm_xxx pnpm run release -- --publish-only --execute
```

该模式不会重新升版、提交或推送；版本已发布时只核验元数据。

## 开发与校验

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

修改 `src/` 或 `plugins/` 后需重新构建并运行 `pnpm run verify`；当前测试共 320 项（Node 314 项、真实浏览器 6 项）。npm 发布入口为 `dist/` 下的压缩版 `json-tree-kit.esm.min.js` / `json-tree-kit.min.cjs` / `json-tree-kit.iife.min.js`（附 `.map`），同时保留未压缩调试版；第三方许可详见 [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md)，发布内容由 `package.json` 的 `files` 白名单决定。
*** End Patch
