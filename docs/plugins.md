> 返回 [README](../README.md) · [内置功能](features.md) · [API 参考](../README.md#api) · [English](plugins.en.md)

# 插件开发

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

扩展点通过 `core.<扩展点>.add(item)` 注册并返回取消函数，完整字段见 [`types/api.d.ts`](../types/api.d.ts)：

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
