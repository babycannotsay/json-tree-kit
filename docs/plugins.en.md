> Back to [README](../README.en.md) · [Built-in features](features.en.md) · [API reference](../README.en.md#api) · [简体中文](plugins.md)

# Plugin Development

- **Local script**: add a `.js` file under "More tools → Plugins"; it is stored in the current browser's `localStorage` and runs every time the viewer opens. It shares page permissions, so only load trusted code. Scripts register via `window[globalName].register(feature)`, where `feature` is `{ id?, title?, description?, activate(core) }`; title and description may be strings or `{ zh, en }`.
- **Add or replace**: `createJsonTree({ extraPlugins: [feature] })` takes plugin objects; `excludePlugins: ['source-editor']` excludes and replaces a built-in plugin.
- `activate(core)` runs once when enabled and may return a cleanup function or `{ dispose() }`; if it throws, registration rolls back, the plugin is disabled, and the error is shown in the plugins panel.

```js
import { createJsonTree } from 'json-tree-kit';

const countPlugin = {
  id: 'node-count',
  title: { zh: '节点计数', en: 'Node count' },
  activate(core) {
    return core.toolbar.add({
      id: 'node-count-button',
      label: 'Node count',
      onClick() {
        const tree = core.getTree();
        core.copy(tree ? tree.nodes.length : 0);
      },
    });
  },
};

const app = createJsonTree({ extraPlugins: [countPlugin] });
```

### Registering JSONPath Functions

Call `core.jsonpath.registerFunction` inside `activate(core)`; it is revoked automatically when the plugin is disabled or the viewer is destroyed. Built-in functions cannot be overridden, and asynchronous return values report an error. `createJsonTree({ jsonPathFunctions })` accepts a map in the same format for sharing across the viewer and plugins.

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

`fn(args, context)` receives the evaluated arguments (missing paths are `undefined`) and `{ root, current }`; returning `undefined` means a missing result. `core.jsonpath` also provides `evaluate`, `parse`, `listFunctions`, `getRevision` and `subscribe`.

### `core` API

| Area             | Main members                                                                                                                                                                                                    |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity         | `apiVersion`, `version`, `owner`, `storagePrefix`, `prefix`, `classOf(name)`, `React`, `h` (`React.createElement`)                                                                                              |
| Data             | `getText()`, `getTree()` (`{ nodes, rootId }`), `openJson(input, { label? })` (object / array JSON only), `getSelectedNode()`, `getSelectedPath()`, `getVisibleNodeIds()`, `isNodeOpen(id)`                     |
| JSONPath         | `jsonpath.evaluate(root, expr, options?)`, `jsonpath.parse(expr)`, `jsonpath.registerFunction(name, definition)`, `jsonpath.listFunctions()`, `jsonpath.getRevision()`, `jsonpath.subscribe(fn)`                |
| Selection / view | `selectNode(id, focus?)`, `selectPath(path)`, `toggleNode(id)`, `enterView(viewId, targetNodeId?)`, `setFindMode('search' \| 'query')`, `refreshTree()`, `expandAll()`, `collapseAll()`, `expandToLevel(level)` |
| Interaction      | `copy(value)`, `scrollToTop()`, `canLocateSource()`, `locateSource()`, `onSelection(handler)` (returns unsubscribe), `translate(key)`, `reportError(error)`                                                     |
| State            | `getStorageKey()`, `getPluginStorageKey(name)`, `getSavedState()`, `patchState(patch)` (in-memory state per file)                                                                                               |
| Results area     | `results.add(entry)`, `activate(id)`, `collapse()`, `expand()`, `toggle()`, `setHeight(px \| null)` (96–900px), `reconcile(ids?)`, `getState()`, `subscribe(fn)`, `getEntries()`                                |

Extension points register via `core.<point>.add(item)` and return an unsubscribe function; full fields are in [`types/api.d.ts`](../types/api.d.ts):

| Extension point         | Registration and purpose                                                                                                                                                         |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toolbar` / `footer`    | Toolbar / footer buttons: `id`, `label`, `icon`, `title`, `onClick`, `render`, `when`; `toolbar` also supports `group`, `order`, `collapsible`                                   |
| `rowActions` / `panels` | Row-end actions / on-demand panels below the toolbar: `id`, `render`, `when`                                                                                                     |
| `results`               | Shared results area tabs: `id`, `title`, `order`, `default`, `render(context)`                                                                                                   |
| `viewModes` / `modes`   | Full-screen views in the unified switcher: `id`, `label`, `title`, `icon`, `order`, `available`, `unavailableReason`, `render(context)`                                          |
| `keybindings`           | `id`, `key`, `ctrl`, `alt`, `shift`, `handler(core, event)`; `ctrl` matches both Ctrl / Cmd                                                                                      |
| `treeTransforms`        | `add(tree => tree)` to transform the tree model before rendering                                                                                                                 |
| `styles` / `locale`     | `styles.add(css)` injects scoped styles; `locale.add({ en, zh })` adds or overrides text                                                                                         |
| `filters` / `filter`    | `filters.add({ matches, activeId?, emptyText?, ... })` contributes an intersected filter; `filter.set(filter \| null)` / `clear()` / `resetOpen()` manage the single-slot filter |

Views or toolbar buttons without an `icon` keep a text label in the compact layout; `app.pluginStore` exposes plugin state and add / remove / enable / disable methods.
