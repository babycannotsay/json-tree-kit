English | [简体中文](README.md)

# json-tree-kit

Embeddable JSON / JSONC / JSON5 / JSONL / YAML (safe subset) viewer with a plugin kernel and 18 built-in plugins.

- Version `0.1.8`, plugin API version `API_VERSION = 3`
- Styles are injected with the components via `<style>`, with no separate CSS file; ESM / CJS expect the host to provide React 19, while the IIFE bundles React
- Complete type declarations are in [`types/api.d.ts`](types/api.d.ts)

## Features

Tree, table, source and JSON diff views, plus search, JSONPath query and generation, export / conversion, type generation, JSON escape, string decoding, Schema validation and Key Info. Built-in plugins can be turned off individually, and local or custom plugins can be loaded.

## Quick Start

### Browser (IIFE)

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

`window.JsonTreeKit` also exposes every named export. `mount` returns `{ root, update, unmount }`, and `update` shallow-merges props and re-renders. Full examples are in [`examples/demo.html`](examples/demo.html) and [`examples/strings-example.json`](examples/strings-example.json).

### ES Module / CommonJS

```js
import { createJsonTree, parseDocument, buildTree } from 'json-tree-kit';
// or: const { createJsonTree } = require('json-tree-kit/cjs');

const app = createJsonTree({ storageKeyPrefix: 'my-app:', locale: 'zh', theme: 'light' });
const Preview = ({ text, path, onChange }) => <app.JsonTreeView text={text} path={path} onChange={onChange} />;
```

The default export is `createJsonTree`. ESM / CJS mark `react`, `react-dom` and `react-dom/client` as external, while inlining bundled plugins, styles and Chinese/English strings. npm's default entries point to minified builds with linked sourcemaps, and `dist/` also keeps unminified debug builds; see [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md) for inlined third-party notices.

## API

### `createJsonTree(options)`

| Option              | Default                | Description                                                                                                         |
| ------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `storageKeyPrefix`  | `'json-tree-kit:'`     | Prefix for `localStorage` keys                                                                                      |
| `globalName`        | `'JsonTreeKitPlugins'` | Global plugin API name (exposes `register`, `__reportError` and so on)                                              |
| `locale`            | unset (automatic)      | `'zh'`, `'en'`, another BCP 47 tag or `'auto'`; automatic detection checks host / browser languages and page `lang` |
| `theme`             | `'auto'`               | `'light'`, `'dark'`, or `'auto'` to follow the system                                                               |
| `excludePlugins`    | `[]`                   | Built-in plugin ids not to register, e.g. `['source-editor']`                                                       |
| `extraPlugins`      | `[]`                   | Additional custom plugins (string `id` and `activate` function required), enabled by default                        |
| `jsonPathFunctions` | unset                  | Custom JSONPath function map shared by the viewer and plugins                                                       |

The UI includes Chinese and English; plugins can add dictionaries via `core.locale.add`.

**Returned object**

| Member                               | Description                                                              |
| ------------------------------------ | ------------------------------------------------------------------------ |
| `JsonTreeView` / `SidebarJsonViewer` | Full viewer component (the latter is an alias)                           |
| `JsonTreeBody`                       | Body component for host layouts                                          |
| `JsonPasteTab`                       | Standalone "Paste JSON" tab component                                    |
| `mount(target, props?)`              | Imperative mount; returns `{ root, update, unmount }`                    |
| `setLocale(locale?)`                 | Sets or clears the manual locale; shared by instances of one module copy |
| `setTheme(theme)`                    | Sets the current instance theme without persisting it                    |
| `dispose()`                          | Cleans up theme listeners; does not unmount the React root               |
| `pluginStore`                        | Plugin kernel store                                                      |
| `version` / `apiVersion`             | `'0.1.8'` / `3`                                                          |

### Component Props

| Prop               | Type                                                              | Description                                                               |
| ------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `text`             | `string`                                                          | Raw document text, taking precedence over `content`                       |
| `content`          | `string` or `{ kind: 'text', text }` or `{ kind: 'bytes', data }` | Structured content; bytes are decoded as UTF-8                            |
| `path`             | `string`                                                          | File name / path; determines parsing format and is used for state memory  |
| `scope`            | `{ sessionId?, path?, ... }`                                      | Host identity passed through to plugins                                   |
| `onChange`         | `(text) => void`                                                  | Called when source-edit content changes                                   |
| `onReload`         | `() => void`                                                      | Host reload callback                                                      |
| `onLocateSource`   | `(line, column, offset) => void`                                  | Enables "Locate source"; lines and columns are 1-based, offset is 0-based |
| `size` / `mtimeMs` | `number`                                                          | Size shown when bytes cannot be inferred / host modification timestamp    |

Text source priority: `text` → `content` string → `content.kind === 'text'` → `content.kind === 'bytes'`. `JsonTreeView` / `mount` and `JsonTreeBody` all accept `hidePaste` (hides the "Paste JSON" button and dialog); `JsonTreeBody` also accepts `hidden`, `hidePluginUi`, `styleOwnedByParent`, `t` and `pluginHost` / `pluginLiveRef`.

**Paste preview**: supports JSON / JSONC / JSON5 / JSONL / YAML; as you type it switches to the format that parses the current content, and manual selection is also available. Content is kept in memory only. YAML is auto-detected only when the root is an object / array within the safe subset; scalar roots require manual YAML selection. `JsonPasteTab` is a standalone paste tab with no props.

### Named Exports

`dist/json-tree-kit.esm.js` and `dist/json-tree-kit.cjs` share these exports (on the IIFE they are `window.JsonTreeKit.*`); full signatures are in [`types/api.d.ts`](types/api.d.ts):

- Entry: `createJsonTree` (default export), `createPluginStore`, `createViewSession`
- Parsing, paste and tree: `parseDocument(text, tolerant?)`, `parseJsonl(text, tolerant?)`, `parseYaml(text)`, `isStructuredYaml(text)`, `PASTE_FORMATS`, `detectPasteFormat(text, preferred?)`, `createPastedEntry(text, format)`, `pastePath(entry)`, `buildTree`, `computeRows`, `defaultExpanded`, `nodePath`, `findNodeByPath`
- Types and escaping: `inferType`, `mergeTypes`, `generateTypeScript`, `generateJsonSchema`, `escapeJsonString(value, options?)`, `unescapeJsonString(value, options?)`
- JSONPath and other: `createJsonPathFunctionRegistry(initialFunctions?)`, `evaluateJsonPath(root, expression, options?)`, `parseQueryAst(expression, options?)`, `CSS`, `EN`, `ZH`, `PLUGIN_NAMES`, `setLocaleService`, `resolveText`, `VERSION`, `API_VERSION`, `DEF_ID`, `NS`, `EXTENSIONS`

## Built-in Features

All 18 plugins are enabled by default and can be turned off under "More tools → Plugins".

### Tree View (core)

- Parses by `path` extension: `.json` strictly, `.jsonc` / `.json5` tolerantly, `.jsonl` / `.ndjson` per line, `.yaml` / `.yml` using the safe subset; failures show a message plus line / column. Virtual scrolling, type coloring, indentation guides and closing-bracket lines; the root is expanded by default, and the first level is expanded when there are no more than 400 nodes; the footer shows node count, size and version.
- Objects / arrays in value decoding or JSON escape results can be opened with "Open in main tree" to switch temporarily; "Back to original document" at the top restores it, and "Locate source" is disabled in a temporary document.

### Source Editing (`source-editor`)

- Switch the unified view to "Source"; edits update the tree live and fire `onChange`, while the host handles saving. The default is a textarea without syntax highlighting; the host can provide `TextEditor` or replace the plugin with the same id via `extraPlugins`.

### Table View (`table-view`)

- Available for a selected non-empty object array (otherwise falling back to the root). Nested objects collapse into dotted columns by default; click a header or ▸ to expand child columns in place (no depth or column limit). Scalar column headers or sort buttons cycle ascending / descending / original order; the header funnel filters by column; supports pinned columns, drag or `Alt+←/→` reordering, and column resizing.
- The "Columns" menu supports search, show / hide, expand / collapse and copying the full column name; "Remember column layout" optionally saves column settings per file (sorting and filtering are not persisted). Renders the first 200 rows by default and loads more on demand; clicking a row number copies the whole row JSON and object-array cells can drill down. Export can capture all rows after the current filter and sort.

### JSON Diff (`diff`)

- Paste, drop or choose another JSON on the right. Text mode is a git-style line diff supporting side-by-side, differences only, ignoring key order and copying a unified patch; tree mode ignores key order (objects by key, arrays by LCS) and lists added / removed / modified / moved nodes by JSON path, up to 1000 changes, with click-to-locate in the current document. The other text and options are kept in memory only.

### Search (`search`)

- Toolbar "Filter" or `Ctrl/Cmd+F`; scope supports all / keys / values / paths, case sensitivity and regex. Matching nodes and their ancestors are kept, and table / diff views filter in sync. The results area shows the first 200 entries with the total count, supports click-to-locate, `Enter` / `Shift+Enter` stepping and `Esc` to clear; search text and options are kept in memory per file.

### JSONPath Query (`query`)

- Supports `$`, `.key` / `['key']`, `*`, indices, slices, unions, recursive `..`, filter expressions (comparisons, `=~` / `!~`, logical operators, parentheses, `@` / `$`), plus `in`, `length` / `count` / `match` / `search` / `value` / `sum` / `min` / `max` / `avg` and custom functions; see the `?` beside the input and [Limitations](#limitations).
- Results appear in the shared area; array matches can switch to a table (column tree, in-place expansion, column search / show / hide, first 200 rows only). Tables and drilled-down subtables also support querying, where `$` means the current table node; clicking switches back to tree view to locate and shows the query root. The "Generate JSONPath" panel combines operators, functions and values with a preview. The footer "Copy path" comes from the built-in `copy-path` plugin; the query plugin no longer adds a duplicate "Copy JSONPath". Evaluation runs about 140 ms after typing pauses, so the input itself stays responsive; clearing takes effect immediately. Results over 50,000 nodes are shown as a preview of the first 100,000 characters instead of an interactive tree (copy / export still covers all matches).
- The result header actions include a "Merge results" toggle next to the Tree / Table view switch, off by default, which lists the standard JSONPath raw matches `[{ path, value }, ...]`. Turning it on rebuilds the matched nodes into the merged JSON under their smallest common ancestor by path (the same aggregation and locate rules as Key info, with the common prefix shown as the merged root in the query scope row), and switches the table view to a record table of the merged value (objects → field/value rows, arrays of objects → one row each, arrays → a single value column). Merging is a presentation-layer projection: duplicate matches merge, sparse array indexes are compacted, and a matched object node is shown whole; the match count still counts leaf matches. Mixed arrays that have no table shape remain JSON-only.
- The "Copy / Export" button in the result header opens a popover with the format selector, CSV flatten option and the "Copy" and "Export" actions; the payload follows the merge toggle: off copies/exports all evaluated matches as `[{ path, value }, ...]` (document-root paths, order and duplicates preserved); on copies/exports only the merged JSON value itself (no prefix wrapper). Formats are JSON (formatted / minified), JSONL, NDJSON and YAML; CSV / TSV are available when the current output is an array, CSV can flatten nested objects, and non-array merged values disable CSV / TSV and fall back to formatted JSON. Copy and export cover all evaluated matches (up to the evaluator limits) while the on-screen list still renders the first 200; above 200 the popover shows the total, and an evaluator result limit adds an incomplete-data warning. Download file names are `name.query.*` / `name.merged.*`, download failures fall back to copying, and copy/export are disabled without matches. Query results are no longer a scope in the Export menu.

### Export / Convert (`export`)

- "Export" takes a scope (whole document, selected subtree, or the table's current filter / sort results) and formats it as pretty or compact JSON, JSONL, NDJSON or YAML; arrays and table scopes also support CSV / TSV (CSV can flatten nested objects). JSONPath query results are copied or exported from the query result panel instead. The file name gets the scope's name plus the extension, and download failures fall back to copying. JSONL writes one compact JSON line per item (an empty array produces empty text); `.jsonl` / `.ndjson` parse per line into an array; paste auto-detection tries whole-document JSON first, then JSONL. YAML export is a simplified writer (double quotes, 2-space indentation).

### Type Generation (`typegen`)

- "Types" generates TypeScript or draft 2020-12 JSON Schema for the root or selected subtree, with copy / download. Object arrays merge by field, marking fields present in only some samples as optional; `null` is preserved as a union, non-object roots produce a type alias, and enums, format or numeric range constraints are not generated.

### JSON Escape (`escape`)

- "Escape" supports escape / unescape and whether to include surrounding double quotes, following strict JSON string syntax (including `\uXXXX` and surrogate pairs). It converts one layer only, never recursively, and does not do Java / HTML / URL / SQL escaping. A selected string can be used via "Use selected string"; results are read-only and never written back. Results over 100,000 characters default to a truncated preview that can be expanded, while copy and "Open in main tree" always use the full result.

### String Decoders (`strings`)

- Selecting a string or number automatically detects escape sequences, HTML entities, Base64 / Base64URL, Hex, URL / query parameters, Data URIs, JWTs, Unix timestamps (seconds through nanoseconds) and common ISO dates; decodable JSON appears as an embedded tree. Results are decoded recursively up to 3 layers and deduplicated; plain text previews cap at 400 characters. JWTs show only the payload plus `exp` / `iat` / `nbf`, never the header, and signatures are not verified. Detection is best-effort and does not guarantee meaning.

### JSON Schema Validation (`schema`)

- "Schema" validates the root value against a pasted or locally chosen `.json` Schema, and errors are clickable to locate the tree node. Supports a draft-07 / 2020-12 subset (boolean schemas, types / enums, common constraints, composition and conditionals, local `$ref`); remote `$ref` errors and unsupported keywords such as `unevaluated*` are listed as warnings with an alternative in place. JSON Schema only; YAML Schema is unsupported.

### Key Info (`key-summary`)

- The Key Info panel centers on "template = structure signature + label → one or more JSONPaths". The signature covers the root type, root field names and value types (for an array, fields of the first non-empty element). Data loading applies matching templates automatically, preferring the most recently manually selected one when several match; non-matching templates are dimmed and tagged "No match". Templates can be created and imported at the top, and the pencil enters in-place editing (add / remove / rename labels, edit paths, refresh the signature from the current structure); configuration and the per-file manual selection are saved in `localStorage`.
- Each label holds one ordinary JSONPath per line; results merge in order and a node is counted once. Missing hits show `0`, empty paths show `—`, and invalid paths show `!` with the error listed. On the right, hits have their common path prefix removed and array gaps compacted, then display read-only as a table / JSON tree / text (the display mode is remembered per label); cells, row numbers, JSON lines and text all locate in the original tree. Summaries are computed only while the tab is visible.
- Templates can define shared variables so several JSONPaths do not repeat the same text: a **field set** (`kind: 'keys'`, a list of field names rendered as a quoted comma list for use inside `[...]`) and a **path fragment** (`kind: 'fragment'`, arbitrary path text that may reference further variables). Reference them as `${name}` in a path; quoted key names stay literal and `$${` produces a literal `${`. Paths compile to ordinary JSONPath before evaluation: an unknown variable, a cycle or an invalid expanded path is reported on its source line and only affects that line (other lines of the label still run), and duplicate expanded paths are evaluated once. The "Variables" panel in edit mode edits a **draft**: adding, renaming or removing variables (name, field set / path fragment, value), changing values, and "Extract repeated fields" (folding quoted key lists such as `["a","b"]` shared by two or more path lines into a field set; single occurrences, single keys and filters stay untouched) only change that draft. Only clicking "Save" inside the panel applies the variables, rename rewrites and field extraction to the template, writes `localStorage` and re-evaluates; "Cancel" discards the draft, and closing settings, collapsing the variables panel or switching templates with unsaved changes asks first. Removing a variable only edits the draft and needs no second confirmation — Save is the confirmation point (paths that still reference it report an unknown variable afterwards; Cancel discards the draft). Until Save, evaluation, the expanded preview, the path box and variable chips keep using the saved variables and paths; the per-variable referenced-path count previews the expected result after Save. Renames in one round are resolved simultaneously (A→B together with B→C never rewrites a reference twice; every reference becomes `${newName}`). Settings mode shows an "Expanded JSONPath" preview; variable chips below the path box list saved variables only and insert at the caret. Variables live with the template in the new `localStorage` key (`v3`, `version: 3`) and survive template JSON import / export via `vars`; existing `v2` configs still load and move to the `v3` key on the next save (including saving a variable draft), leaving the old copy in place.
- "Import templates…" accepts Zipkin's `zipkin_responsePaths` (`{ name, path, visible }`) and `{ name, items: [{ label, path or paths }] }`. `[number]` becomes `[*]`; `(a|b)` alternatives, `;` / `,`-separated fields and bracketed inline paths expand into several JSONPaths. Paths are relative to the response's `data` by default and get a `$.data` prefix. Overwriting a same-named template asks first; cancelling saves it as `name (2)`.

### Browsing Assistance Plugins

| Plugin             | Purpose                                                                    |
| ------------------ | -------------------------------------------------------------------------- |
| `copy-value`       | Copy container JSON or scalar value from the row end                       |
| `copy-path`        | Copy the selected node's normalized `$...` path                            |
| `locate-source`    | Jump to the selected node's source location when `onLocateSource` is set   |
| `shortcuts`        | Keyboard navigation                                                        |
| `expand-controls`  | Expand all / collapse all, or expand to levels 1–4                         |
| `sort-keys`        | Toggle display between original, ascending and descending (data unchanged) |
| `rainbow-brackets` | Color brackets by nesting depth                                            |

**Tree view shortcuts**: `↓` / `↑` next / previous visible node, `Home` / `End` first / last row, `→` expand a container or select its first child, `←` collapse or select its parent, `Enter` / `Space` expand / collapse, and `Ctrl/Cmd+F` focuses the filter box (also available in table and diff views).

## Plugin Development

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

Extension points register via `core.<point>.add(item)` and return an unsubscribe function; full fields are in [`types/api.d.ts`](types/api.d.ts):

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

## Persistence

- Stored in `localStorage` (keys carry `storageKeyPrefix`): expansion state, built-in plugin switches, local plugin scripts, Key Info configuration and templates, and column settings when "Remember column layout" is checked.
- In memory only, lost on refresh: selected node, scroll position, current view, search and JSONPath queries, diff content and options, Schema text, theme and manual locale. Source code is never saved automatically; the host should persist it in `onChange`.

## Relationship to the DSH Adapter Package

This package is host-agnostic and has no DSH dependency. DeepSeek Harness sidebar integration lives in the separate [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview) repository and injects the host editor through `extraPlugins`.

## Limitations

- **Formats and YAML**: formats are determined by the `path` extension (everything else is strict JSON, and `bytes` supports UTF-8 only); the format chosen while pasting acts as a temporary extension. YAML is not a complete implementation and accepts only the subset that converts losslessly to JSON, rejecting aliases / anchors, merge keys, non-JSON tags, timestamps, binary, non-finite numbers, duplicate keys, non-string keys and multiple documents, and preserving no comments or formatting; unquoted plain scalars follow YAML core mode, and the writer is a separate simplified implementation.
- **Performance and UI**: parsing, tree building and sorting / filtering are all in memory and not streaming; virtual scrolling only optimizes rendering, so very large or extremely deep documents can still be slow or use a lot of memory. Only Chinese and English are built in (other languages fall back to English), and the source editor has no syntax highlighting.
- **JSONPath**: `=~` / `!~` match strings only, and flags support only `i` / `m` / `s` / `u` (`g` / `y` report an error); the right side of `in` must be an array, compared strictly by value and type (arrays / objects recursively by content), and missing paths never match; `length` counts Unicode characters; `count(@.tags[*])` counts query-selected nodes without deduplication and is not truncated by display limits; `sum` / `min` / `max` / `avg` accept numbers, numeric arrays or several numeric arguments (`sum` yields 0 for an empty array, while the others are missing for empty arrays or non-numeric input); unknown functions (including the removed `size`), wrong argument counts, async return values and invalid regexes report errors. `..` applies the following selector to the current node first and then pre-order to descendants; queries cap at 2000 results / 50000 visits, and lists and the query table show at most the first 200 entries (no column limit); the query panel's copy / export includes all evaluated matches and warns when truncated. The merged results view is a presentation-layer projection and does not change evaluation, match order or duplicate counts. `===`, arithmetic, date functions and arbitrary scripts are unsupported, and custom functions can only be registered through `jsonPathFunctions` or `core.jsonpath`.
- **Diff and conversion**: when either side of a text diff exceeds 1500 lines, "full scope" falls back to differences only, and patches over 3000 lines do not render details; tree mode lists at most 1000 changes and falls back to index pairing for very large arrays. CSV / TSV, YAML export and type generation are all simplified implementations.
- **Schema**: supports only JSON and a draft-07 / 2020-12 subset. Remote `$ref` reports `cannot resolve reference` — copy the definition into local `$defs` / `definitions`; `unevaluatedProperties` / `unevaluatedItems` are warned as unknown keywords and ignored, and can be replaced with `additionalProperties: false` / `items: false`. At most 200 errors and 50 unknown-keyword warnings are listed.
- **Security and dependencies**: local plugins and `extraPlugins` run with page permissions, so only load trusted code. ESM / CJS expect the host to provide React 19; only the IIFE is a zero-dependency single file.

## Publishing to npm

The release command only previews by default: it does not edit files, use the network or require a token.

```bash
pnpm run release -- patch --summary "fix query focus"
pnpm run release -- minor --summary "add merged result export"
pnpm run release -- 1.0.0 --summary "stable public API"
```

After reviewing the preview, run it from a clean `main` checkout (it may be ahead of `origin/main`, never behind; `--summary` must be one line and the complete commit subject must fit in 72 characters):

```bash
# macOS / Linux
NPM_TOKEN=npm_xxx pnpm run release -- patch --summary "fix query focus" --execute

# Windows PowerShell
$env:NPM_TOKEN = 'npm_xxx'; pnpm run release -- patch --summary "fix query focus" --execute
```

`NPM_TOKEN` must have write access to `json-tree-kit`; never commit it. The script updates the version references in `package.json`, both READMEs and the type declarations, rebuilds `dist`, runs `pnpm run verify` and `pnpm run test:browser`, commits as `chore(release): <version> <summary>`, creates tag `v<version>`, atomically pushes `main` and the tag, then publishes explicitly to the official npm registry. It polls the registry for up to 5 minutes and checks the published version, `latest`, `shasum`, `integrity` and `gitHead`; adjust the wait with `--verify-timeout <seconds>`. The token is passed only to `npm publish` through a temporary npm config that references the environment variable. It is never written to the repository or logs, and build / test commands do not receive it. If npm asks for an OTP, complete the prompt in the terminal.

If the build or browser tests fail, version files are restored before any commit. If Git has been pushed but npm publish fails or metadata is late, fix authentication or networking and run:

```bash
NPM_TOKEN=npm_xxx pnpm run release -- --publish-only --execute
```

This mode never bumps, commits or pushes again; when the version already exists, it only verifies metadata.

## Development and Verification

```bash
pnpm install
pnpm run build        # rebuild unminified / minified outputs and sourcemaps in dist
pnpm test             # Node unit / component / contract tests (314)
pnpm run test:browser # Playwright browser smoke, demo and axe accessibility checks (6)
pnpm run test:coverage # coverage thresholds: lines 85 / branches 75 / functions 80
pnpm run lint         # ESLint
pnpm run format:check # Prettier check (pnpm run format applies formatting)
pnpm run pack:smoke   # npm pack artifact entry and type declaration smoke test
pnpm run verify       # build, licenses, docs consistency, lint, format, coverage tests and pack smoke
pnpm run licenses     # regenerate THIRD-PARTY-LICENSES.md after dependency changes
```

After changing `src/` or `plugins/`, rebuild and run `pnpm run verify`; currently 320 tests cover the package (314 Node tests and 6 real-browser smoke / demo checks). npm's published entries are the minified `json-tree-kit.esm.min.js` / `json-tree-kit.min.cjs` / `json-tree-kit.iife.min.js` under `dist/` (with `.map`), alongside unminified debug builds; third-party notices are in [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md), and the `files` whitelist in `package.json` controls what is published.
