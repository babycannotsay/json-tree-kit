# json-tree-kit

简体中文 | [English](README.en.md)

可独立嵌入任意页面的 JSON / JSONC / JSON5 / JSONL 查看器，并支持 YAML（安全子集）导入，自带插件内核和 18 个内置功能插件。

- 版本 `0.1.5`，插件 API 版本 `API_VERSION = 3`
- 样式随组件以 `<style>` 注入，无独立 CSS 文件
- ESM / CJS 需要宿主提供 React 19；IIFE 已内置 React，可直接用 `<script>` 引入
- 完整类型声明见 [`types/api.d.ts`](types/api.d.ts)

## 功能一览

- **视图**：树形、表格、源码、JSON 对比。
- **查找**：筛选、JSONPath 查询，支持复制和生成 JSONPath。
- **共享结果区**：值解析、JSONPath 结果、筛选结果、类型生成和 JSON 转义共用树下方的标签页停靠区，可调高、折叠。
- **导出**：整份文档、选中子树、JSONPath 结果或表格当前结果 → JSON、JSONL / NDJSON、YAML、CSV / TSV。
- **辅助**：TypeScript / JSON Schema 类型生成、JSON 字符串转义、字符串解码分析、JSON Schema 校验、关键信息。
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
| `version` / `apiVersion`             | `'0.1.5'` / `3`                            |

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

`JsonTreeView` / `mount` 与 `JsonTreeBody` 都接受 `hidePaste`：设为 `true` 时隐藏工具栏的“粘贴 JSON”按钮，外层视图也不会渲染对应弹窗。`JsonTreeBody` 还额外接受 `hidden`、`hidePluginUi`、`styleOwnedByParent`、`t`、`pluginHost` / `pluginLiveRef`，用于宿主嵌入、隐藏部分 UI 或接管样式。

**粘贴查看**：工具栏“粘贴 JSON”支持 JSON / JSONC / JSON5 / JSONL / YAML，输入时会自动切换到能解析当前内容的格式，也可手动选择；YAML 只在根为对象或数组且属于安全子集时自动识别，纯标量可手动选择 YAML 导入。内容只保存在内存中。`JsonPasteTab` 是无 props 的独立粘贴页签。

### 命名导出

`dist/json-tree-kit.esm.js` 与 `dist/json-tree-kit.cjs` 共享以下命名导出（IIFE 上为 `window.JsonTreeKit.*`），完整签名见 [`types/api.d.ts`](types/api.d.ts)：

- `createJsonTree`（默认导出）；`createPluginStore`、`createViewSession`
- `parseDocument(text, tolerant?)`、`parseJsonl(text, tolerant?)`
- `parseYaml(text)`、`isStructuredYaml(text)`
- `PASTE_FORMATS`、`detectPasteFormat(text, preferred?)`、`createPastedEntry(text, format)`、`pastePath(entry)`
- `buildTree`、`computeRows`、`defaultExpanded`、`nodePath`、`findNodeByPath`
- `inferType`、`mergeTypes`、`generateTypeScript`、`generateJsonSchema`
- `escapeJsonString(value, options?)`、`unescapeJsonString(value, options?)`
- `CSS`、`EN`、`ZH`、`PLUGIN_NAMES`、`setLocaleService`、`resolveText`
- `VERSION`、`API_VERSION`、`DEF_ID`、`NS`、`EXTENSIONS`

## 内置功能

18 个插件默认启用，可在“更多工具 → 插件”中停用。

### 树形视图（核心）

- `.json` 严格解析，`.jsonc` / `.json5` 容错解析，`.jsonl` / `.ndjson` 每行一个值，`.yaml` / `.yml` 按安全 YAML → JSON 子集解析；解析失败显示消息、行列和出错位置。
- YAML 导入接受与 JSON 兼容的映射、序列、字符串、数字、布尔值和 null（不含由导入程序识别的日期 / 二进制类型），`.yaml` / `.yml` 中的纯标量也可手动导入为 YAML；拒绝别名 / 锚点、非 JSON 标签（含二进制、集合、时间戳）、非有限数、重复键、非字符串键、多文档和过深嵌套，空文档或仅注释得到 `null`。
- 虚拟滚动、按类型着色、缩进参考线、闭合括号行、容器预览。
- 点击节点选中并显示面包屑；默认展开根，节点不超过 400 个时同时展开第一层。
- 底部显示节点数、文档大小和版本号。
- 值解析或 JSON 转义结果中的对象 / 数组可在结果区点击“在主树打开”，临时把主树切换为该 JSON；顶部提供“返回原文档”，不修改原文件。打开临时 JSON 或 YAML 文档时禁用“定位源码”。

### 源码编辑（`source-editor`）

- 在统一视图切换中进入“源码”；编辑实时更新树并触发 `onChange`，保存由宿主处理。
- 默认使用无语法高亮的 textarea；宿主可提供 `TextEditor`，或用 `extraPlugins` 替换同 id 插件。

### 表格视图（`table-view`）

- 当前选中节点（不满足时回退到根）是非空对象数组时可用；嵌套对象默认折叠为点分列名的一列，点击对象列头或 ▸ 原地展开为子列（纯对象父列被替换，混合列保留），已展开列可用上方标签折叠；不再限制列深度或列数。
- 点击标量列头或独立排序按钮循环升序 / 降序 / 原始顺序；对象列点击列头或 ▸ 展开 / 折叠。表头漏斗可按列筛选；支持固定列、拖拽或 `Alt+←/→` 调列序、拖拽列宽。
- “列”菜单按当前展开状态列出列，可搜索、展开 / 折叠对象列、显示 / 隐藏列，并可复制完整列名；搜索时会连同祖先路径一起列出匹配项。支持全选 / 反选：作用于当前列出的列，搜索时仅作用于匹配列；重新显示的列会自动恢复并展开其祖先链。
- 默认渲染前 200 行，可继续加载；点击行号复制整行 JSON。对象数组单元格可下钻为子表，其他容器打开详情弹层。
- 可选“记住列布局”，按文件保存列顺序、固定列、列宽、隐藏列和展开状态；排序与筛选不持久化。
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
- 结果在共享结果区的“筛选结果”页签显示，列表最多渲染前 200 条并提示“仅显示前 200 条，共 N 条匹配”；点击定位，`Enter` / `Shift+Enter` 步进全部命中，`Esc` 清空。每行优先把可用宽度让给路径，值列只按内容宽度贴右；路径过长时只省略可伸缩的前缀，尾部始终保留叶子键和相邻的数组下标（同列表的兄弟项靠下标区分）。当前命中（或鼠标悬停 / 键盘聚焦的那一行）的完整路径和值显示在结果区底部并自动换行，行上也有完整路径的悬停提示。
- 搜索词与选项按文件在内存中保留。

### JSONPath 查询（`query`）

- 在工具栏查找位切到“JSONPath”；支持 `$`、`.key`、`['key']`、`*`、数组下标与切片、联合、递归下降（`..` 后可直接跟过滤、下标、切片、联合或键名）和过滤表达式：比较（含正则 `=~` / `!~`）、逻辑运算、字面量，以及 `@` 当前节点与 `$` 根引用。还支持集合成员判断 `in`，例如 `@.name in ["alpha","beta"]` 或 `@.name in $.allowed`，按值与类型严格比较。函数支持 `length` / `count`、`match` / `search`、`value` 与数值聚合 `sum` / `min` / `max` / `avg`，可写成 `sum(@.prices)`、`@.tags.length()` 或 `count(@.tags[*])`；还支持注册自定义函数（见[插件开发](#插件开发)）。
- 查询输入框右侧的 `?` 会打开语法与功能弹层：列出支持的语法、扩展函数的示例与边界说明；只有通过插件或 `jsonPathFunctions` 注册了自定义函数时，才额外显示“自定义函数”区域（见[限制](#限制)）。
- 结果显示在共享结果区“查询”页；数组匹配可切换为表格，表格与表格视图一样采用列树：对象列默认折叠、表头可就地展开、列管理支持搜索 / 显隐 / 全选 / 反选 / 复制列名，已展开列可单独折叠；不限制列数，仅显示前 200 行并提示。每行可点击定位，上限与不支持的写法见[限制](#限制)。
- 表格视图（含下钻后的子表）中也可直接查询：`$` 指当前显示的表格节点（下钻后即当前子表），结果区显示在表格下方；结果路径仍以文档根显示，点击会切回树视图并定位到匹配节点。
- 选中节点后可复制规范化的 JSONPath；还可用“生成 JSONPath”面板选择运算符并填写比较值：字符串 / 数字支持 `>` / `>=` / `<` / `<=` / `==` / `!=` / `in`，字符串还支持正则 `=~` / `!~`（`/pattern/flags`，裸写法自动包裹为 `/pattern/`）。也可以选择内置函数：`length` / `sum` / `min` / `max` / `avg` / `value` 与谓词 `match` / `search`，可作用于数组内的标量、数组或对象节点；面板按函数结果的类型提供运算符和值输入（如 `sum(@.scores) > 20`、`length(@.name) == 3`、`match(@.name, /^A/)`，其中 `match` / `search` 接受 `/pattern/flags` 或裸正则）。比较对象可切换为同行的字段引用（如 `$.maxPrice`、`@.alias`，`config.allowed` 自动补 `$.`）；`in` 使用每行一个值的多行输入，数组其余值按同类型解析并严格比较。可勾选递归搜索后代（生成 `..[?(...)]`）。返回内容可选仅返回值、整个数组元素或自定义相对字段（如 `sub.x`），解析失败时不生成预览并禁用应用；预览后应用查询。
- 查询根随视图切换：树视图下 `$` 为文档根，表格视图（含子表）下为当前表格节点；结果区会显示当前查询根。查询词按文件在内存中保留。

### 导出 / 转换（`export`）

“导出”下拉提供范围、格式以及复制 / 下载：

- **范围**：整份文档、选中子树、JSONPath 查询结果、表格当前筛选 / 排序结果（含当前子表，不受渲染行数限制）。
- **格式**：美化或压缩 JSON、JSONL、NDJSON、YAML；CSV / TSV 仅用于数组或表格型范围。TypeScript 类型请使用“类型生成”。
- CSV 可勾选“嵌套对象拍平为列”，把嵌套对象转为点分列、对象数组展开为多行；表格视图的 CSV / TSV 按当前筛选、排序和列顺序输出。
- JSONL / NDJSON 将数组每项写成一行紧凑 JSON（空数组输出空文本）；打开 `.jsonl` / `.ndjson` 文件，或在“粘贴 JSON”中手动选择 JSONL / NDJSON，会按行解析为 JSON 数组并在主树查看，再导出为美化 JSON 即可得到 JSON 数组。粘贴时自动识别优先尝试整段 JSON，整段解析失败后才尝试 JSONL；需要确定按行解析时请手动选择格式。YAML 导出是内置简化实现（双引号字符串、2 空格缩进）；YAML 导入使用独立的 `yaml` 依赖并只接受上述 JSON 兼容子集，不复用导出的简化输出逻辑。
- 文件名为文档名加对应扩展名；浏览器下载失败时回退为复制到剪贴板。

### 类型生成（`typegen`）

- 工具栏“更多工具 → 类型”在共享结果区打开“类型生成”页，可选择根值或选中子树，输出 TypeScript interface 或 draft 2020-12 JSON Schema，支持复制和下载。
- 对象数组按字段合并，只在部分样本出现的字段标为可选；保留 `null` 并生成联合类型；根值不是对象时生成类型别名。
- 仅描述当前样本结构：不生成 `enum` / `const`、`format` / `pattern` 或范围约束，Schema 不代表完整业务校验规则。

### JSON 转义（`escape`）

- 工具栏“更多工具 → 转义”在共享结果区打开“JSON 转义”页，明确选择转义或反转义；可选是否包含外围双引号：开启时处理完整 JSON 字符串字面量，关闭时只处理字符串内容。
- 严格遵循 JSON 字符串语法：转义使用 `JSON.stringify`，反转义按标准 JSON 解析（支持 `\uXXXX` 与代理对，拒绝裸换行、裸引号和非法转义）。只转换一层，不递归解码，也不做 Java、HTML、URL 或 SQL 转义。
- 选中字符串节点后可用“使用选中字符串”填入其解码后的值。结果只预览和复制，不会写回文档；输入为空时无操作，合法空字符串 `""` 会明确报告为空结果。
- 结果超过 100,000 个字符时，默认只预览前 100,000 个字符并显示截断说明；可用“显示完整预览 / 收起预览”切换，复制与“在主树打开”始终使用完整结果，输入、方向或外围引号选项变化后自动回到截断预览。
- 输入框与结果区各自在框内独立滚动，结果再长也不会撑高整个结果面板；面板整体高度用结果区顶部的拖动条调整。
- 反转义结果若是对象或数组（合法 JSON 文本），可点击“在主树打开”临时查看；点击顶部“返回原文档”恢复原树，不会改名或保存原文档。

### 值解析（`strings`）

选中字符串或数字时自动分析，结果显示在共享结果区“值解析”页：

- 支持转义序列、HTML 实体、Base64 / Base64URL、Hex、URL 编码、查询参数、Data URI、JWT、Unix 时间戳（秒 / 毫秒 / 微秒 / 纳秒）和常见 ISO 日期；可解析的 JSON 以内嵌树展示，并可点击“在主树打开”临时把主树切换为该对象 / 数组，顶部“返回原文档”恢复原树。
- 解码结果继续递归识别（最多 3 层），相同结果只显示一次；普通文本预览上限 400 字符，复制得到完整文本。
- JWT 展示 payload 以及 `exp` / `iat` / `nbf` 信息，不展示 header，**不验证签名**；值解析只做最佳努力识别，不保证语义。

### JSON Schema 校验（`schema`）

- 工具栏“更多工具 → Schema”打开面板，可粘贴 Schema 或选择本地 `.json` 文件，校验当前文档根值。
- 面板右上角的 `?` 打开写法与限制弹层，列出支持的语法和常见不支持写法的替代示例。
- 支持 draft-07 / 2020-12 实用子集：布尔 Schema、类型 / 枚举、数值 / 字符串 / 数组 / 对象常见约束、组合与条件关键字、本地 `$ref`。
- 错误可点击并定位到树节点；不支持的关键字作为警告列出。远程 `$ref` 的报错旁、`unevaluatedProperties` / `unevaluatedItems` 的警告旁会就地给出替代写法。不支持远程 `$ref`、YAML Schema 或 `unevaluatedProperties` / `unevaluatedItems`；写法示例与替代方式见[限制](#限制)。

### 关键信息（`key-summary`）

- 工具栏“更多工具 → 关键信息”在底部结果坞打开一张信息清单：左侧是一列标签（每个标签只出现一次，同名的旧条目会合并）。标签右侧显示命中状态：有命中时是命中条数，合法但未命中是 `0`，还没填写路径是 `—`，JSONPath 非法是 `!`；点选标签后，右侧把该标签命中的节点重组成一份只读结果。右侧顶部的展示方式页签可切换：对象数组默认用表格展示（列为字段并集，缺失单元格显示 `—`，嵌套值显示为紧凑 JSON），对象默认用可展开的 JSON 树，纯文本另有文本视图；每种切换只对当前标签生效并被记住。原文档不会被改动。
- 表格的单元格 / 行号、JSON 树的每一行和文本视图都带定位按钮，点击后在上方原树中选中并展开对应节点。聚合结果会剥离命中节点的公共路径前缀并压缩数组空洞，定位时会自动把聚合后的下标映射回原文档；整体命中的对象保持原样。标签未命中时右侧提示“未命中”，非法 JSONPath 在标签上显示 `!` 并在右侧列出错误，正常结果与错误可以同时出现。摘要只在关键信息页签实际显示时计算，收起或切换页签不会求值。
- 一个标签下可以写多条 JSONPath（每行一条），各行的命中结果按顺序合并在同一份聚合 JSON 里，同一节点只计一次。
- 一个模板 = 一个**结构签名** + 一组「标签 → JSONPath」。结构签名取根类型、根层字段名及值类型；根是数组时取第一个非空元素的字段。数据加载后按签名自动套用模板；同一结构命中多个模板时优先使用最近手动选过的那个。
- 面板顶部把每个模板列成一个页签：与当前文档结构匹配的高亮显示，不匹配的置灰、斜体并带一个“不匹配”小标，悬停可看完整说明；点击即可套用，套用了与当前结构不匹配的模板时，结果上方会提示结果可能不完整或为空。没有匹配模板时显示引导，可用当前数据新建模板或导入模板。配置保存在 `localStorage`，按文件路径记住手动切换的模板；换到其他文件时仍按结构签名自动匹配。
- “配置”位于模板栏最右侧，和模板页签、模板菜单同一层（没有模板时不显示）。它是一个图标按钮：铅笔图标（提示“配置”）进入编辑，编辑时为对勾图标（提示“完成”）。点击会把结果区就地切换成编辑状态：左侧标签列变成可编辑列表，可改名、增删标签（“添加标签”“从选中节点添加”），右侧在当前标签的实时预览上方显示路径编辑框（每行一条 JSONPath，可用“加入选中节点路径”把树中选中节点转成绝对 JSONPath 追加进来），改动立即生效并同步到只读结果。顶部可改模板名，“用当前结构”把模板签名更新为当前数据结构。点“完成”回到只读的标签页。模板栏右侧的“＋”图标（提示“添加模板”）打开菜单，可“从当前数据新建模板”“导入模板…”；删除模板改为当前选中页签上的“×”按钮（先弹确认）；新建或导入模板后会直接进入编辑态。
- “导入模板…”支持 JSON 文件：Zipkin 路径查询配置（含 `zipkin_responsePaths` 的 `{ name, path, visible }` 列表）会按标签转成模板，`visible: false` 的条目同样导入；`[number]` 转为 `[*]`，`(a|b)` 备选、`;`/`,` 并列字段和方括号内嵌路径会展开为多条标准 JSONPath 并合并在同一标签下（不靠递归，不会误捞同名节点）。Zipkin 路径默认相对响应的 `data` 节点，因此统一加 `$.data` 前缀。也接受 `{ name, items: [{ label, path 或 paths }] }` 形式的关键信息模板 JSON。导入的模板使用当前数据的结构签名并绑定到当前文件。如果已有同名模板会先确认：确定则覆盖原模板（保留原位置），取消则另存为 `名称 (2)` 这样的副本。
- 路径就是普通 JSONPath，直接复用现有 JSONPath 引擎：`$..field` 递归匹配任意深度的同名字段（会命中所有同名节点），`['a','b']` / `[0,1]` 并列，`[*]` 通配，过滤与函数同样可用；`$` 必填。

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

### 注册 JSONPath 自定义函数

在 `activate(core)` 里通过 `core.jsonpath.registerFunction` 注册；函数随插件停用或查看器销毁自动撤销，内置函数不能被覆盖，异步返回值会报错。也可在 `createJsonTree({ jsonPathFunctions })` 中传入同样格式的映射，供查看器和插件共享。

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

`fn(args, context)` 的第一个参数是已求值的参数数组（缺失路径为 `undefined`），第二个参数为 `{ root, current }`；返回 `undefined` 表示结果缺失。`core.jsonpath` 还提供 `evaluate`、`parse`、`listFunctions`、`getRevision` 与 `subscribe`（注册变化时刷新自定义界面）。

### `core` API

| 分类        | 成员                                                                                                                                                                                                            | 说明                                                                    |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| 身份        | `apiVersion`、`version`、`owner`、`storagePrefix`、`prefix`、`classOf(name)`、`React`、`h`                                                                                                                      | `h` 即 `React.createElement`                                            |
| 数据        | `getText()`、`getTree()`、`openJson(input, { label? })`、`getSelectedNode()`、`getSelectedPath()`、`getVisibleNodeIds()`、`isNodeOpen(id)`                                                                      | `getTree()` 返回 `{ nodes, rootId }`；`openJson` 只接受对象 / 数组 JSON |
| JSONPath    | `jsonpath.evaluate(root, expr, options?)`、`jsonpath.parse(expr)`、`jsonpath.registerFunction(name, definition)`、`jsonpath.listFunctions()`、`jsonpath.getRevision()`、`jsonpath.subscribe(fn)`                | 注册的函数与订阅随插件停用撤销                                          |
| 选择 / 视图 | `selectNode(id, focus?)`、`selectPath(path)`、`toggleNode(id)`、`enterView(viewId, targetNodeId?)`、`setFindMode('search' \| 'query')`、`refreshTree()`、`expandAll()`、`collapseAll()`、`expandToLevel(level)` | 切换选中、展开和视图；`setFindMode` 切换共享查找栏模式                  |
| 交互        | `copy(value)`、`scrollToTop()`、`canLocateSource()`、`locateSource()`、`onSelection(handler)`、`translate(key)`、`reportError(error)`                                                                           | `copy` 返回是否成功；`onSelection` 返回取消订阅函数                     |
| 状态        | `getStorageKey()`、`getPluginStorageKey(name)`、`getSavedState()`、`patchState(patch)`                                                                                                                          | 按文件的内存状态；`getStorageKey` 为展开状态键                          |
| 结果区      | `results.add(entry)`、`activate(id)`、`collapse()`、`expand()`、`toggle()`、`setHeight(px \| null)`、`reconcile(ids?)`、`getState()`、`subscribe(fn)`、`getEntries()`                                           | `activate` 激活并展开；高度限制 96–900px                                |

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

保存在 `localStorage`（键以 `storageKeyPrefix` 开头）：展开状态、内置插件开关、本地插件脚本、key-summary 配置与模板，以及用户勾选“记住列布局”后的表格列顺序、固定列、列宽、隐藏列和对象列展开状态。

仅保存在内存、刷新丢失：选中节点、滚动位置、当前查看模式、搜索词与选项、JSONPath 查询、diff 内容与选项、Schema 文本、主题和手动语言设置。文档源码不会自动保存，宿主应在 `onChange` 中处理持久化。

## 与 DSH 适配包

本包是宿主无关的查看器与插件内核，不包含 DSH 依赖。DeepSeek Harness 侧边栏接入由独立仓库 [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview) 负责：注册侧边栏和粘贴页签，并通过 `extraPlugins` 注入宿主编辑器。

## 限制

- 格式由 `path` 扩展名决定：`.jsonc` / `.json5` 容错，`.jsonl` / `.ndjson` 按行解析，`.yaml` / `.yml` 按安全 YAML → JSON 子集解析，其余按严格 JSON（包括 `.json` 与 `.jsonc` / `.json5` 的严格 / 容错区别，以及 `.jsonl` / `.ndjson` 的按行解析）；粘贴时选择的格式会作为临时扩展名。`bytes` 仅支持 UTF-8。
- YAML 导入不是完整 YAML 1.1 / 1.2 实现：为保证转换结果可无损表示为 JSON，拒绝别名、锚点、合并键、显式或隐式非 JSON 标签、时间戳、二进制、非有限数、重复键、非字符串键和多文档；不保留注释、样式或格式。普通未加引号的标量按 YAML 核心模式解析（如 `yes` 为字符串、`0x10` 为数字），超出安全整数范围的数字沿用 JavaScript `Number` 精度。YAML 导出是独立的简化输出实现，不会输出这些被导入接受的全部结构。
- 解析、建树和表格排序 / 筛选在内存中完成，不流式处理；虚拟滚动只优化渲染，超大或极深的文档仍可能慢或占用大量内存。
- 界面只内置中英文；其他语言标签回退英文。
- 内置源码编辑器是无语法高亮的 textarea；保存到磁盘由宿主处理。
- JSONPath 支持 `$`、`.key`、`['key']`、`*`、数组下标与切片、联合、`..` 递归下降，以及过滤表达式里的比较（`==`、`!=`、`<`、`<=`、`>`、`>=`、`=~`、`!~`）、逻辑运算（`&&`、`||`、`!`）、括号和字面量（另支持扩展运算符 `in` 等，见下）：
  - **正则运算符**：`=~` 匹配、`!~` 不匹配，右侧写 `/pattern/flags` 或字符串；flags 只支持 `i`、`m`、`s`、`u`，`g` / `y` 会报错；只匹配字符串值，`match` 整串匹配，`search` 子串匹配。例如 `$..book[?(@.title =~ /^A/)]`。
  - **集合成员判断（扩展）**：`@.name in ["alpha","beta"]`、`@.name in $.allowed`、`@.id in @.tags`。左侧缺失时不匹配；右侧必须是数组：字面量数组只接受字符串、数字、布尔和 `null` 元素（不允许对象、数组或表达式），引用右侧在过滤时求值，缺失或非数组直接报错。匹配按值与类型严格比较（不把 `1` 与 `"1"` 视为相等）；数组和对象元素按内容递归比较，可判断 `@.tags in $.sets`。用 `!(@.name in [...])` 表示不在集合中。
  - **函数**：`length` 返回字符串（按 Unicode 字符计）、数组或普通对象的长度；`count(@.tags[*])` 是标准 JSONPath 节点计数，返回以 `@` 或 `$` 开头的查询选中的节点数，不去重，也不受展示结果条数上限截断。`match(@.name, /^A.*/)` 整串匹配、`search(@.name, /Ada/)` 子串匹配，也支持方法写法 `@.name.match(...)`、`@.tags.length()`。`value(x)` 原样返回参数，缺失路径仍视为缺失；对数组和对象使用 `==` / `!=` 会按内容比较。`sum` / `min` / `max` / `avg` 接受数字、数字数组（含嵌套数组）或多个数字参数；`sum` 对空数组返回 0，其余聚合在空数组或任何非数字输入时结果为缺失。自定义函数见[插件开发](#插件开发) 与 `jsonPathFunctions`。未知函数（包括已移除的 `size`）、参数个数不对、异步返回值或非法正则都会直接报错。
  - **过滤器里用 `$` 引用根**：`$..book[?(@.price < $.maxPrice)]`，支持 `.key`、`['key']`、`[0]` 等路径写法，可用于比较、逻辑和函数参数中。
  - **递归下降后直接接过滤 / 切片 / 下标 / 联合**：`$..[?(@.price < 10)]`、`$..[0]`、`$..[0:2]`、`$..[0,2]`、`$..['a','b']`。递归先对当前节点自身应用选择器，再按树的前序顺序应用到每个后代节点，因此可能同时返回数组 / 对象本身和它们的子元素（如 `$..[0]` 会返回根数组的首项以及每个嵌套数组的首项）。
  - 不支持三等于 `===`、算术运算、日期等额外内置函数，也不执行任意脚本表达式；自定义函数只能通过 `jsonPathFunctions` 或插件 `core.jsonpath` 注册。
  - 上限为 2000 条结果 / 50000 次访问；结果列表最多显示 200 条。查询表格同样只显示前 200 行并提示，但不限制列数（宽表可通过列管理显隐，列表按需加载）。
- JSON 对比的文本模式是行级差异；任一侧超过 1500 行时“完整范围”退化为只看差异，补丁超过 3000 行时不渲染详情。树级模式最多列出 1000 条变更，超大数组回退为按下标配对。
- Schema 校验是内置简化实现，支持布尔 Schema、类型 / 枚举、数值 / 字符串 / 数组 / 对象常见约束、组合与条件关键字和本地 `$ref`；以下是已知的边界与替代方式：
  - **远程 `$ref`**：如 `{"$ref": "https://example.com/user.json"}` 或 `{"$ref": "common.json#/definitions/address"}`，需要联网或读取另一份文件，校验会报 `cannot resolve reference`。把定义复制进同一份 Schema 的 `$defs`（或 `definitions`），改用本地引用 `#/$defs/name`。
  - **`unevaluatedProperties` / `unevaluatedItems`**：会被当作未知关键字给出警告并忽略。它们与 `additionalProperties` 不同，会把 `allOf` / `if` / `$ref` 等组合里已经校验过的字段也算进去：例如 `{"allOf": [{"properties": {"name": {"type": "string"}}}], "unevaluatedProperties": false}` 本应只允许 `name`，当前实现不会拦下多余字段。把规则合并到同一层对象 Schema，用 `properties` + `additionalProperties: false` 表达“禁止多余字段”（数组用 `prefixItems` + `items: false`）。`additionalProperties` 只看同一层声明的字段，其他 `allOf` 分支定义的字段会被它当成多余字段，所以不要只把它放进某个分支。
  - 只接受 JSON Schema；不支持 YAML Schema。
- 校验错误最多 200 条，未知关键字警告最多 50 条。CSV / TSV、YAML 导出和类型生成也是内置简化实现；YAML 导入使用 `yaml` 包但只接受这里的 JSON 兼容子集。
- 本地插件脚本和 `extraPlugins` 以页面权限执行，只加载可信代码。
- ESM / CJS 的 React 需要宿主提供 React 19；只有 IIFE 是零依赖单文件。

## 开发与校验

```bash
pnpm install
pnpm run build        # 重建 dist 下的未压缩/压缩产物与 sourcemap
pnpm test             # Node 单元 / 组件 / 契约测试（279 项）
pnpm run test:browser # Playwright 真实浏览器冒烟与 axe 可访问性检查（5 项）
pnpm run test:coverage # 覆盖率门槛：行 85 / 分支 75 / 函数 80
pnpm run lint         # ESLint
pnpm run format:check # Prettier 检查（pnpm run format 自动格式化）
pnpm run pack:smoke   # npm pack 产物的入口与类型声明冒烟
pnpm run verify       # 构建、许可、文档一致性、lint、格式、覆盖率测试与打包冒烟
pnpm run licenses     # 依赖变化后重新生成 THIRD-PARTY-LICENSES.md
```

修改 `src/` 或 `plugins/` 后需重新构建并运行 `pnpm run verify`；当前测试共 288 项（Node 测试 282 项，真实浏览器冒烟与 demo 检查 6 项）。构建由 [`scripts/build.mjs`](scripts/build.mjs) 完成：发布入口指向压缩版 `json-tree-kit.esm.min.js` / `json-tree-kit.min.cjs` / `json-tree-kit.iife.min.js`（附 `.map`），同时输出未压缩调试版 `json-tree-kit.esm.js` / `json-tree-kit.cjs` / `json-tree-kit.iife.js`。第三方许可文本汇总在 [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md)。`package.json` 的 `files` 白名单决定 npm 发布内容。
