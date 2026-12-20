# json-tree-kit

[简体中文](README.md) | English

A JSON tree viewer that can be embedded standalone in any page: it renders `.json` / `.jsonc` / `.json5` / `.jsonl` / `.ndjson` as an interactive view that can be collapsed, searched, queried, diffed, and validated, and ships with its own plugin kernel and 17 feature plugins.

This project is the host-agnostic portion extracted from the DeepSeek Harness sidebar plugin [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview): views such as tree / table / diff, styles, internationalization, parsing and tree-building models, the plugin kernel, and all built-in feature plugins are included in this package; adapter logic such as DSH sidebar registration and the host's native editor remains in the separate adapter package repository (see [Relationship to the DSH Adapter Package](#relationship-to-the-dsh-adapter-package)).

- Version `0.1.2`, plugin API version `API_VERSION = 3`
- No standalone CSS file: styles are injected with the component via `<style>`
- Size (unminified): ESM / CJS approximately 820 KB each (React externalized), IIFE approximately 1.5 MB (React and ReactDOM bundled)
- See [`types/api.d.ts`](types/api.d.ts) for public type declarations

## Feature Overview

| Capability | Implementation | Entry Point and Key Points |
| --- | --- | --- |
| Data formats and error location | Core | `.json` is parsed strictly; `.jsonc` / `.json5` support error-tolerant parsing (comments, trailing commas, JSON5 literals, etc.); in `.jsonl` / `.ndjson`, each non-empty line is one value. Parse failures display the message, `line · column`, the original text of the offending line, and a `^` caret |
| Tree view | Core | Default view. Virtual scrolling, coloring by type, indentation guides, closing-bracket rows, container previews, clickable breadcrumbs, and a status bar (node count · size) |
| Source editing | `source-editor` | Source editing entry in the unified view switcher; uses the host editor when the host provides `TextEditor`, otherwise the built-in textarea; each edit updates the tree in real time and calls `onChange` |
| Table view | `table-view` | Turns a non-empty array of objects into a table: per-column filters, column sorting, nested objects expanded into columns, pinned columns, drag-and-drop column reordering and resizing, CSV/TSV export, optional remembered widths/pins/order, nested subtables, and one-click copying of a row via its row number |
| JSON diff | `diff` | Git-style line-level diff against another JSON document pasted / dropped / selected: side-by-side or unified layout, differences only, ignore key order, copy unified patch |
| Search & filter | `search` | Scope All / Keys / Values / Paths, case-sensitivity and regex toggles, results list in the dock's Filter results tab, `Enter` / `Shift+Enter` stepping; also filters table rows and diff change rows |
| JSONPath | `query` | Query box + a tab in the shared result dock; copy the selected node's JSONPath; generate a filter expression in reverse from a selected scalar |
| Shared result dock | Core | String decoding, JSONPath query, type generation and filter results share the result dock below the tree as tabs; drag or use the keyboard to resize, double-click to restore the default height, and collapse it; each opened pane keeps its own state when another tab is selected |
| Export / convert | `export` | Whole document / selected subtree / JSONPath results / current filtered and sorted table rows → JSON, JSONL/NDJSON, YAML; CSV/TSV only for array or table scopes, with optional nested-object flattening for CSV → copy or download (TypeScript types and JSON Schema are provided by Type generation) |
| String decoding | `strings` | Recognizes and recursively decodes Base64 / Base64URL, Hex, URL encoding, backslash escapes, HTML entities, query parameters, Data URIs, JWT, Unix timestamps, and ISO dates when a string / number is selected; embedded JSON is shown as a collapsible tree |
| JSON Schema validation | `schema` | Practical subset of draft-07 / 2020-12; errors are listed individually and can be clicked to locate; unsupported keywords produce warnings |
| Key info summary | `key-summary` | Extracts key fields with regex or path-expression rules and aggregates upward to the nearest common ancestor to form collapsible JSON; supports automatic template matching, editing, and import / export |
| Browsing assistance | Core plugins | Copy value, copy path, locate in source, keyboard navigation, expand controls, key-name sorting, rainbow brackets |
| Plugin system | Core | Built-in plugin panel toggles, local `.js` plugins, `extraPlugins` / `excludePlugins`, `window[globalName].register(...)` |

## Quick Start

### Plain HTML (Single IIFE File)

Install dependencies and build first (initially or after modifying source):

```bash
npm install
npm run build
```

Then include a single IIFE file in HTML; no extra CSS is needed:

```html
<div id="viewer" style="height: 600px"></div>
<script src="./dist/json-tree-kit.iife.js"></script>
<script>
  const app = window.JsonTreeKit.createJsonTree({
    storageKeyPrefix: 'my-app:',
    locale: 'auto',            // 'zh' | 'en' | 'auto' | other language tag; omit or 'auto' for automatic
    theme: 'auto',             // 'light' | 'dark' | 'auto'
  });

  const handle = app.mount('#viewer', {
    text: '{"hello": ["world", 42]}',
    path: 'demo.json',
    onChange(text) { console.log('edited', text); },
  });

  // Update content or unmount later:
  // handle.update({ text: nextText, path: 'another.json' });
  // handle.unmount();
</script>
```

- `window.JsonTreeKit` is the IIFE's global export and contains `createJsonTree` and all named exports; React / ReactDOM are bundled into that file.
- The `target` in `app.mount(target, props)` can be an element or a selector; an error is thrown if the target cannot be found. Returns `{ root, update(nextProps), unmount() }`. `update` **shallow-merges** the new props into the old props and re-renders; `unmount` only unmounts the React root.
- For a complete example (file selection, example switching — including the “String decoding” sample — and theme / language switching), see [`examples/demo.html`](examples/demo.html), which can be opened directly by double-clicking or accessed through a static server. The matching decoding sample document is [`examples/strings-example.json`](examples/strings-example.json).

### ES Module / CommonJS

```js
import { createJsonTree, parseDocument, buildTree } from 'json-tree-kit';
// Or: const { createJsonTree } = require('json-tree-kit/cjs');

const app = createJsonTree({ storageKeyPrefix: 'my-app:', locale: 'zh', theme: 'light' });

// Use the component directly in an existing React project:
function Preview({ text, path, onChange }) {
  return <app.JsonTreeView text={text} path={path} onChange={onChange} />;
}
```

- The default export of `json-tree-kit` is `createJsonTree`.
- ESM / CJS mark `react`, `react-dom`, and `react-dom/client` as external, so the host must supply React 19 at runtime (`peerDependencies: ^19.0.0`; marking them as optional in `peerDependenciesMeta` only prevents install blocking). Third-party components bundled into the artifacts and their license terms are listed in [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).
- ESM / CJS builds likewise inline all built-in plugins, styles, and Chinese/English copy, and do not generate a standalone CSS file.

## createJsonTree(options) Options

| Option | Default | Description |
| --- | --- | --- |
| `storageKeyPrefix` | `'json-tree-kit:'` | `localStorage` key prefix: expansion state, built-in plugin toggles, local plugin scripts, and key-summary configuration are all based on it |
| `globalName` | `'JsonTreeKitPlugins'` | Name of the plugin registration API installed at `window[globalName]`. This object exposes only `version`, `apiVersion`, `register(feature)`, and `__reportError(owner, error)`; it is not the same thing as the IIFE global `JsonTreeKit` |
| `locale` | not set (automatic) | `'zh'`, `'en'`, any BCP 47-style tag, `'auto'`, or `null`. Falsy values do not change the current language; `'auto'` clears the manual language and returns to automatic detection |
| `theme` | `'auto'` | `'light'`, `'dark'`, or `'auto'`; any other value is treated as `'auto'` |
| `excludePlugins` | `[]` | Array of built-in plugin ids not to register, for example `['source-editor']` |
| `extraPlugins` | `[]` | Array of additional custom plugin definitions (must have a string `id` and an `activate` function). They are placed after the filtered built-in plugins, are enabled by default like built-in plugins, and appear as built-in entries in the plugin panel (they can be disabled but not removed from the panel) |
| `logPrefix` | `'[json-tree-kit]'` | Console log prefix |

**Language and theme**: The UI bundles only Chinese and English copy. Automatic detection checks, in order: host language service `localeService.getLocale().active` → manually set `setLocale` value → `navigator.language` → `document.documentElement.lang` → `'en'`; tags starting with `zh` use Chinese, and everything else uses English. Plugins can add dictionaries for other languages via `core.locale.add`. `theme: 'auto'` follows `prefers-color-scheme` in real time.

**Return object**:

| Member | Description |
| --- | --- |
| `JsonTreeView` | Full viewer component (`SidebarJsonViewer` is an alias for it) |
| `JsonTreeBody` | Viewer body component, for embedding in host layouts (with a few extra host escape-hatch props; see below) |
| `JsonPasteTab` | Standalone “Paste JSON” tab component with no props; does not connect to `onChange` / `onReload` / `onLocateSource`, and its content exists only in memory |
| `mount(target, props?)` | Imperative mount; returns `{ root, update(nextProps), unmount() }` |
| `setLocale(locale?)` | Sets or clears the manual language. **Module-level shared**: all instances created from the same module copy switch together |
| `setTheme(theme)` | Sets the theme for the current instance; not persisted |
| `dispose()` | Cleans up the current instance's theme media-query listener and theme subscription; does not unmount the React root or unregister the global plugin API |
| `pluginStore` | Plugin kernel store (`state`, `subscribe`, etc.; see [Plugin System](#plugin-system)) |
| `version` / `apiVersion` | `'0.1.2'` / `3` |

> The value returned by `createJsonTree()` **does not include** parsing, model, or kernel helpers; these are named exports of the entry module (see [Named Exports](#named-exports-esm--cjs-entry-points)), for example `import { parseDocument } from 'json-tree-kit'`.

## Component Props

### `JsonTreeView` / `SidebarJsonViewer`

| Prop | Type | Description |
| --- | --- | --- |
| `text` | `string` | Raw document text; takes precedence over `content` |
| `content` | `string` or `{ kind: 'text', text }` or `{ kind: 'bytes', data }` | Structured content; `data` may be an `ArrayBuffer` or `ArrayBufferView`, is decoded as UTF-8, and its byte count is used for the status-bar size |
| `path` | `string` | File name / path: determines the extension-based parsing rules and participates in expansion state and per-file memory keys |
| `scope` | `{ sessionId?, path?, ... }` | Host identity; `scope.sessionId + path` is used as the memory key for the view mode (tree / source) and is passed through to plugins |
| `onChange` | `(text) => void` | Called whenever the source editor's content changes (triggered by both the built-in textarea and the host editor) |
| `onReload` | `() => void` | Host reload callback, passed through to plugins |
| `onLocateSource` | `(line, column, offset) => void` | Enables “Locate in source” when provided; lines and columns are 1-based, and `offset` is 0-based |
| `size` | `number` | Size shown in the status bar when the byte count cannot be inferred from `content` |
| `mtimeMs` | `number` | Last modification time supplied by the host, passed through to the source editor / plugins |

Text source order: `text` (string) → `content` (string) → `content.kind === 'text'` → `content.kind === 'bytes'`. If none is present, an empty state is shown; a `bytes` decoding failure is treated as no content.

### `JsonTreeBody` (Host Adapters / Plugin Authors)

Adds the following on top of `JsonTreeViewProps` (redeclared without `content`):

| Prop | Description |
| --- | --- |
| `hidden` | Hidden via `display: none` without destroying internal state |
| `hidePaste` | Hides the “Paste JSON” button in the toolbar |
| `hidePluginUi` | Hides the Plugins entry under “More tools” (if a standalone viewer also has no host paste entry, the lone view switcher is omitted) |
| `styleOwnedByParent` | Does not output inline `<style>`; the host supplies styles itself (the exported `CSS` can be used) |
| `t` | Overrides the translation function `(key) => string` |
| `pluginHost` / `pluginLiveRef` | Let a host connection layer share a plugin session; omit when using the component standalone, in which case it creates its own independent instance |

**Paste viewing**: The `JsonTreeView` toolbar has a “Paste JSON” button. After text is pasted into the dialog and a format (JSON / JSONC / JSON5 / JSONL) is selected, it is validated according to that format; a failure displays the parse error, and on success the text is viewed as a temporary document in the same viewer, with options to “Return to original document” or “Edit text”. `JsonPasteTab` is a standalone paste tab (empty state → paste → view / edit text / paste again) that internally reuses `JsonTreeBody`, so plugins such as table, query, export, and validation are all available. In both paste flows, `path` is a temporary value (using the extension for the selected format); pasted text is kept only in memory and is not persisted, so it is lost when closed.

## Built-in Features in Detail

All 17 built-in plugins are enabled by default and can be disabled individually in the Plugins panel opened from “More tools” (state is persisted). The following sections describe behavior and boundaries by feature.

### Tree View (Core)

- Virtual scrolling: only rows in the visible window are rendered; expand / collapse is local state persisted per `path` (see [Persistence](#persistence-and-state)).
- Nodes are colored by type, and containers show previews as `{…} N fields` / `[…] N items`; expanded containers include opening and closing bracket rows and indentation guides.
- Click a key, value, or index to select a node; the bottom breadcrumb shows the path from the root to the current node (for example, `$ › nested › items › [2]`), and clicking any segment expands to and selects that ancestor.
- Default expansion: when the total node count is ≤ 400, the root and containers at depth ≤ 1 are expanded; for larger trees, only the root is expanded.
- The status bar displays `<node count> nodes · <size> KB` (only the node count when the size is unknown). The version number is displayed on the right side of the bottom bar.

### Source Editing (`source-editor`)

- Unified view switcher (“Source editing” is one entry beside Tree, Table and Diff). Edited content is written back to the currently viewed document in real time (the tree updates accordingly) and `onChange(text)` is called; saving to disk / persistence is handled by the host in `onChange`.
- If the runtime environment exposes a `TextEditor` component at `globalThis.__dshJsonTreeEditorExports__`, the host's native editor is used for rendering (it receives `content`, `language: 'json'`, `line`, `offset`, `onChange`, and also receives the main component's `onChange` callback); otherwise, the built-in textarea is used (no syntax highlighting; shows the line count).
- Both paths are provided by the same built-in `source-editor` plugin; a host can also use `extraPlugins` to inject its own plugin with the same id / same capability and use `excludePlugins: ['source-editor']` to exclude the built-in version.

### Table View (`table-view`)

- **When available**: When the selected node is a non-empty array whose elements are all objects, or (if the selected node does not qualify) the root node meets that condition, the Table entry in the unified view switcher becomes enabled; otherwise it stays visible but disabled and its tooltip explains why. An array node meeting the same condition also shows a small table icon next to it; clicking the icon selects that node and enters table view directly.
- **Columns**: The union of keys of all element objects, in order of first appearance; missing cells display `—`. Columns with object values are recursively expanded into dot-separated path columns (up to 4 levels and 100 columns, with a truncation notice when exceeded); columns mixing objects and primitive values keep the parent column and add child columns.
- **Sorting**: Click a column header to cycle through ascending → descending → unsorted (empty values sort last).
- **Per-column filters**: Each column header has a funnel button; clicking it opens and focuses an input popover below the header. Typing filters immediately with case-insensitive substring matching after trimming: strings match their raw text (without JSON quotes), numbers / booleans / null match their literal text, and objects / arrays match their compact JSON. `Enter` or `Esc` closes the popover and keeps the active filter (`Esc` returns focus to the funnel button); the `×` beside the input clears only that column. Active columns show a highlighted funnel with a dot, and hovering it reveals the current filter text. Multiple columns combine with AND and intersect the rows allowed by the global search. The toolbar’s “Clear filters” button sits immediately after “Download CSV” and appears only while at least one column filter is active; because it is at the end of the bar it never shifts “Remember layout” or the export controls, and clicking it clears every column filter.
- **Column operations**: Column headers can be pinned to the left; drag a header handle (or focus one and use `Alt+←/→`) to reorder columns; drag a column boundary to resize a column (when focused, use `←/→` for fine adjustment and double-click to reset); widths are limited to roughly 56–900px.
- **CSV / TSV export**: The table toolbar offers a format dropdown (CSV / TSV), “Copy CSV/TSV” and “Download CSV/TSV”. It exports **all** rows after the current sort, global search and column filters (not just the 200 rendered rows), with a header in the current visible column order (pinned columns first). Missing cells are empty, `null` is written as `null`, strings are written without JSON quotes, and objects / arrays use compact JSON; fields containing the delimiter, double quotes or line breaks are wrapped in double quotes with quotes escaped. Downloads use a browser Blob named after the document with `.csv` / `.tsv`; when download is unavailable it falls back to copying to the clipboard with a notice. The export bar's “Table filtered & sorted rows” scope also uses every row after the current search, column filters and sort, and its CSV/TSV output follows the current column order as well.
- **Rows**: By default, the first 200 rows are rendered, with an option to load more (+200 each time); clicking a row number copies the entire row as pretty-printed JSON.
- **Container cells**: Arrays of objects display a small table icon; click it to drill down into a nested subtable, with breadcrumbs for returning to the parent level. Other objects / arrays display a summary; click to open a detail overlay (syntax-highlighted JSON, copy JSON, locate in tree; close with `Esc` or by clicking the backdrop).
- **Optional layout persistence**: Column order, pinned state and column widths reset after leaving table view by default. Checking the toolbar's “Remember layout” stores those three settings in browser `localStorage` (key `json-tree-kit:table-view:layouts:v1`, with the `storageKeyPrefix` applied), scoped by the document storage key and table node path, and restores them after a reload or re-entry; unchecking removes that table's saved layout immediately. Restore drops columns that no longer exist, moves pinned columns to the front and clamps widths to 56–900px. Sort state and filter text are not persisted.
- When a search term is active, the table retains only rows that contain a matching descendant (if the node itself matches, all rows are retained), intersected with the per-column filters.

### JSON Diff (`diff`)

- Toolbar “JSON Diff” view mode. The left side shows the current document's root value; paste, drop, or select another text on the right. The right side attempts parsing in the order JSON → JSONC → JSON5 → JSONL and displays a parse error on failure. Only root values are compared, not the full source text.
- Defaults: side-by-side layout, differences only, ignore object key order. You can switch between side-by-side / unified (single-column) layout, differences only / full range, and the ignore key order toggle.
- Before comparison, both sides are formatted as 2-space JSON. Ignoring key order recursively sorts object keys (array element order is unchanged); when turned off, keys are compared in their original order. This is essentially a **git-style line-level diff**, not a structural semantic diff, so different key order is treated as no difference by default.
- Input is debounced by 300ms; added / deleted line counts are shown. If either side exceeds 1500 lines, “Full range” automatically degrades to differences only and a notice is shown; if the patch exceeds 3000 lines, details are not rendered, but ± line counts are still shown and the patch can still be copied.
- “Copy patch” copies only the git-style unified diff (it can be saved as `.patch` and applied with `git apply`).
- When search is enabled, the diff view retains only lines whose text matches the search criteria and displays the number of matches / total lines.
- The other text, layout, range, and ignore-key-order toggle are remembered per file in memory and lost on refresh.

### Search (`search`)

- Search field in the shared Find bar (a Find mode of the merged Find / JSONPath box); `Ctrl/Cmd+F` focuses it and selects all; `Esc` clears it. Input is debounced by 140ms, leading and trailing whitespace is ignored, and an empty string produces no filtering.
- Scopes: All (default) / Keys / Values / Paths. All = keys or primitive values (containers have no value preview); Values matches only non-container nodes; Paths matches dot / bracket paths, and the root node does not participate.
- Toggles: `Aa` for case sensitivity (off by default); `.*` for JavaScript regular-expression matching (off by default). An invalid regular expression displays an error and is treated as no match.
- Filtering: The tree keeps only matching nodes and their ancestors as context. When search is active, table rows and diff view change lines are filtered as well.
- **Results in a permanent dock tab**: The dock always includes a “Filter results” tab pinned at the far right (`order: 40`, alongside String decoders / JSONPath / Type generation); its presence and position never change with the filter value. With no filter term it shows an input hint; with matches it shows the total count and at most 200 entries (path and value preview), clicking a result selects and locates it in the tree; `Enter` / `Shift+Enter` cycle to the next / previous result; `Esc` clears the filter. Zero matches show “No matching nodes” and an invalid regular expression shows its error, both inside the same tab.
- **Activation and folding**: If the dock currently shows the default pane (String decoders), typing a filter term with results switches to Filter results automatically; if it shows an explicitly chosen tool such as JSONPath or Type generation, filtering does not steal focus and only updates the Filter results pane. A collapsed dock stays collapsed until the user expands it. Clearing the filter stays on the current tab and shows the input hint without changing the dock height. The dock is not shown in table / diff views; filtering there still filters table rows and diff lines directly.
- The search term, scope, and toggles are remembered per file (in memory, lost on refresh). The search box remains usable in table / diff views.

### JSONPath Query (`query`)

- Toolbar query box; typing immediately evaluates against the current document's root value and opens the Query tab in the shared result dock; `Esc` clears it; `?` opens the syntax quick reference; syntax errors are shown inline. Queries are remembered per file (in memory).
- **Supported syntax**: `$` root; `.key`; `['key']` / `["key"]`; wildcard `*`; array indices (including negative); slice `[start:end:step]` (negative values and negative steps are supported; `step=0` yields no results); union `[0,2]` or `['a','b']`; recursive descent `..key`, `..*`, `..['key']`; filter `[?(...)]` on arrays or objects.
- **Filter expressions**: `@` represents the current node (`@`, `@.x`, `@['x']`, `@[0]`); supports `==`, `!=`, `<`, `<=`, `>`, `>=`, `&&`, `||`, `!`, parentheses, as well as single- / double-quoted strings, numbers, and the literals `true`, `false`, `null`. Missing properties are true only for `!=`; truthiness follows JavaScript `Boolean`.
- **Not supported**: function calls, regular-expression operators, referencing the root with `$` inside filters, filters / slices / indices immediately following recursive descent, and chained comparisons.
- **Results**: Displays the path and a value preview of up to 80 characters; the list shows only the first 200 entries; clicking a result selects and expands it in the tree. Evaluation is capped at 2000 results / 50000 node visits; exceeding either limit truncates the results and shows a notice.
- **Table display**: The results panel has a Tree / Table switch (Tree by default); the Table button appears only when the results can be arranged into rows. An array match expands into one row per element, while an object match is a row itself. Object rows share columns as a union in first-seen order, plain-object fields are flattened into dotted column names (up to 4 levels and 100 columns), missing fields display “—”, and scalar arrays or non-object rows use a single trailing Value column. Each row's path is clickable and selects the node in the original tree; the table shows at most the first 200 rows and reports when rows or columns are truncated. Queries whose matches are only scalars (for example, selecting a single field) do not offer the table switch.
- **Copy JSONPath**: When a node is selected, a button appears in the bottom bar and copies a path normalized to the `$...` form.
- **Generate JSONPath**: When the selected node is a scalar (string / number / boolean / null) located inside an array, “Generate JSONPath” appears in the bottom bar. Choose an operator (numbers and strings support `== != < <= > >=`; booleans and null support only `== !=`), a comparison value, and a return mode (matched values only, or whole array elements), preview the generated filter expression in real time, and apply it directly to the query box; the filter is generated on the nearest enclosing array.
- Queries are always evaluated against the current document's root value, independent of the currently selected node; the results list renders at most the first 200 entries and shows a notice when data is truncated.

### Export / Convert (`export`)

- The Export dropdown in the toolbar's actions group is available in the tree and table views: it contains a scope dropdown (whole document [default], selected subtree, JSONPath results, current filtered/sorted table rows), a format dropdown, and “Copy” and “Download”. A CSV “Flatten nested objects into columns” checkbox appears only when CSV is selected and the current scope can be exported as a table. Serialization happens only when copy or download is clicked, and only the selected scope is serialized. CSV/TSV are available only for tabular scopes: a whole-document root value that is an array, a selected subtree that is an array, JSONPath results (an array of `{ path, value }` items), or the current table rows. When the scope is a single object or scalar, those two format options are disabled and marked “needs array/table scope”; hovering the format dropdown shows the full reason and alternatives without taking permanent space in the bar. Use JSON/YAML instead, select an array in the tree, or choose the table scope while the table view is open and export again.
- **Scopes**: whole document uses the root value; selected subtree uses the currently selected node's value (an error is reported when nothing is selected); JSONPath results read the current file's query expression, re-evaluate it against the root, and export all matches as a `{ path, value }` array (an empty expression or syntax error reports an error); the table scope is available while the table view is active and exports all row objects after the current search filter and column sort, including an active drilled-down subtable and unaffected by the “show first 200 rows” limit.
- Downloads use browser Blob download; the file name takes the file name from `path` with the `.json/.jsonc/.json5/.jsonl/.ndjson` extension removed (default `document`), then appends `.json` / `.jsonl` / `.ndjson` / `.csv` / `.tsv` / `.yaml` for the selected format. If browser download is unavailable or fails, it falls back to copying to the clipboard and shows a notice.
- **Formats**: pretty JSON (2 spaces), minified JSON, JSONL, NDJSON, YAML, plus CSV and TSV for tabular scopes only. TypeScript types and JavaScript modules are not export formats; use the Type generation panel or the named export APIs when you need types. JSONL / NDJSON writes each array item as one compact JSON line (a non-array value is written on one line; `undefined` items become `null`, with no trailing newline). TSV follows the same table rules as CSV with tab-separated fields; fields containing a tab, quote, or newline are double-quoted with quotes escaped.
- **CSV / TSV rules (tabular scopes only)**: objects inside an array → one row per element, with the union of all keys in first-appearance order as the header; array of scalars → one value per row; array of arrays → one row per inner array, with one column per element (pad with empty cells when a row has too few columns); empty array → empty string; an empty object used as a row value → `{}`. Ordinary non-scalar cells (nested objects / arrays) are serialized as JSON, and `null` / `undefined` are written as empty. Double quotes are added and quotes escaped only when a value contains a comma, quote, or newline. Single objects and scalars cannot select CSV/TSV; exporting a mixed array to CSV reports an error. The “Flatten nested objects into columns” checkbox appears only when CSV is selected and the current scope can be exported as a table; when checked it applies to CSV only: pure nested objects in object rows are recursively expanded into dotted path columns (for example `user.contact.city`); each element of an array of objects is expanded into a separate row with outer fields repeated, and its fields are flattened under paths such as `users.id`, `users.name`, and `users.roles` (multiple object arrays combine their rows as a Cartesian product); arrays of primitive values (such as `features`, `flags`, `roles`) are joined into one cell with ` | `, and an empty array becomes an empty cell; mixed or nested arrays still use JSON cells, an empty object remains `{}`, and columns are unioned in first-appearance order across rows. In the table scope, CSV/TSV uses the current table's filtered and sorted columns directly; the Export dropdown's flatten checkbox is neither used nor shown.
- **YAML is a built-in simplified exporter**: 2-space indentation, strings are always JSON-style double-quoted, non-finite numbers and `undefined` are output as `null`, and empty containers are output as `[]` / `{}`; it is not a full YAML implementation (it does not support comments, anchors, aliases, block scalars, etc.).

### Type Generation (`typegen`)

- The “Types” (`{ }`) entry under “More tools” activates the Type generation tab in the shared result dock; clicking it again, the pane's `×`, or the dock's collapse button folds the dock. It no longer covers the tree with a drawer: the dock sits below the tree, which stays clickable and updates the selected subtree live. The pane has “Root value / Selected subtree” scope buttons, “TypeScript / JSON Schema” format buttons, and “Copy” / “Download”. With no selected node it defaults to the root and disables “Selected subtree”; with a selected node it defaults to that subtree and follows subsequent tree selection changes live, while still allowing a switch back to the root at any time. Collapsing only folds the dock and keeps the pane mounted, so reopening preserves the previously chosen scope and TypeScript / JSON Schema format; a new viewer starts from the defaults.
- **TypeScript**: an object root emits `export interface Root { ... }`, with nested object interfaces named from the parent type and field (array elements append `Item`; collisions append `2`, `3`, …); a non-object root emits `export type Root = ...;`. Arrays use `Array<T>`, empty arrays become `Array<unknown>`, empty objects become `{ [key: string]: unknown; }`, and non-identifier keys are double-quoted.
- **Object array merging**: object samples in the same array merge into one interface key by key; fields present in only some samples become optional (`?`), and their nested objects or object arrays are merged recursively too. `null` always remains its own type (`string | null`, `null`, `"type": ["string", "null"]`, or `anyOf`) and is never treated as a missing field. Primitive unions are de-duplicated in the fixed order `string`, `number`, `boolean`, array, object, `null`.
- **JSON Schema**: outputs JSON text with `$schema` (draft 2020-12) and `title` (`Root` by default; the API accepts a custom name through `options.name`). The root type is inline, nested objects live in `$defs` and are referenced as `#/$defs/...`; `required` lists only mandatory fields; nullable primitive unions use a `type` array, unions containing objects or arrays use `anyOf`, mixed arrays describe their elements through `items`, empty arrays have `items: {}`, and empty objects become `{ "type": "object" }`. `additionalProperties: false` is not emitted.
- **Copy and download**: Copy writes the full generated text to the clipboard and shows a status. Download uses the `path` file name without its JSON extension (default `document`) and appends `.ts` or `.schema.json` for the root; for a selected subtree it inserts `.<field>` first (characters outside `[A-Za-z0-9._-]` become `_`; an empty segment falls back to `.selected`). When browser download is unavailable it falls back to copying and reports that. The export panel no longer offers TypeScript types or JavaScript modules; use this panel or the named export APIs below when you need types.
- **Boundaries**: inference describes only the current sample's structure. It does not infer business-level required fields, enum values, `format` / `pattern`, numeric ranges, or other extra constraints. Object arrays with differently shaped objects are still merged into one interface with missing fields marked optional. Extremely deep values may hit the call stack limit.

### String Decoders (`strings`)

The selected node's value is analyzed automatically when it is a string or number and shown in the String decoding tab of the shared result dock below the tree. It is the dock's default tab (preferred while no other tab has been explicitly selected) and has no independent toggle; if the dock is folded, expand the dock to view it. The dock provides one tab bar, a shared scrolling container and a resizable height (default `clamp(144px, 30%, 300px)`; drag the separator or focus it and use `ArrowUp` / `ArrowDown` / `Home` / `End`, double-click the separator to restore the default, range 96–900px, and collapse while expanded). Selecting another node resets the String decoding pane's inner scroll to the top; when no decodable scalar is selected it shows the relevant hint (the scalar has nothing to decode, or select a string / number). Dock and pane scroll state are not persisted.

- **Recursion and deduplication**: The decoded results of escapes, HTML entities, Base64, Hex, and URL decoding are analyzed further, up to 3 recursive levels (4 levels including the original value); multiple results can appear at once, and identical results are shown only once. When the whole string is itself a valid JSON object / array, it is only shown as embedded JSON and no other decoders run; recognizing a JWT or Data URI also stops further decoding. Plain decoded text preview is limited to 400 characters (truncated with `…` when exceeded), while its copy button copies the complete decoded text; JWT content, embedded JSON, and decodable JSON results use a collapsible tree and copy the full pretty-printed JSON.
- **Escape sequences**: Either a valid double-quoted JSON string, or text containing a strong escape marker `\"`, `\'`, `\uXXXX`, or `\xNN`; supports `\" \' \\ \/ \b \f \n \r \t \v` and `\uXXXX` / `\xNN` (`\xNN` decodes by code point, not by combining UTF-8 bytes). Any unknown escape rejects the whole string, so ordinary paths such as `C:\temp\new` are not mistaken for escaped text.
- **HTML entities**: The string contains `&` and at least one semicolon-terminated named entity or decimal / hexadecimal numeric entity is replaced (for example `&amp;`, `&nbsp;`, `&#33;`, `&#x1F600;`); only about 40 common named entities are supported (case-insensitive), invalid code points or unknown entities stay unchanged, and the result must differ from the original. The decoded output can in turn be recognized as escapes, URL encoding, query parameters, JSON, and so on.
- **Base64 / Base64URL**: After whitespace removal, length is ≥ 8; only the standard or URL-safe alphabet is accepted, with optional or missing `=` padding; decoding is strict UTF-8 (bytes are decoded as UTF-8, not character by character); control characters other than tab / line feed / carriage return are rejected, and the result must differ from the original text. Values recognized as timestamps / ISO dates skip this decoder. Decoded JSON is shown directly as a tree; other text is analyzed recursively.
- **Hex**: Optional `0x` / `0X` prefix; either contiguous hex digits of even length (at least 4 digits) or byte pairs separated by whitespace / colons (for example `E4 BD A0` or `e4:bd:a0`); strict UTF-8 decoding with control characters rejected; values recognized as timestamps / ISO dates skip this decoder. Decoded text is analyzed recursively, while JSON is shown directly as a tree.
- **URL encoding**: The string contains `%`, `decodeURIComponent` succeeds, and the result changes (it does not treat `+` as a space); the decoded result is analyzed recursively.
- **Query parameters**: Either a full URL with a scheme and `?` (the query part of an already-decoded URL may contain spaces), a query string starting with `?`, or a whitespace-free bare query string containing `=` plus at least one `&` or `%` marker (so plain `a=1` is not misreported). Segments are split on `&` and each key / value on the first `=`; `+` decodes to a space, keys and values require strict `decodeURIComponent`, repeated keys become arrays, and a key without `=` gets an empty string value; if any segment fails to decode, nothing is shown. Parameters are shown as a collapsible JSON tree that supports sorting keys and copying the complete JSON.
- **Data URI**: Matches `data:[<mediatype>][;base64],<data>` with a non-empty payload; a missing or invalid media type falls back to `text/plain`. In `;base64` mode only the metadata row is shown (MIME, `Base64`, byte count), plus decoded text when the MIME type is textual (`text/*`, JSON, XML, JavaScript, YAML, CSV, etc.) and strictly UTF-8-decodable; in non-base64 mode the payload is decoded with `decodeURIComponent` and its UTF-8 byte count is computed, showing only metadata when the decoded text contains control characters. The metadata row (for example `image/png · Base64 · 70 B` for a `data:image/png` URI) can be copied; decoded text that is itself a JSON object / array is also shown as a tree, and otherwise it is not decoded recursively.
- **JWT**: Must have exactly three segments; the first two segments must be Base64URL strings that strictly UTF-8-decode to objects, and the header must contain a string `alg` or `typ`. Displays the payload as a collapsible JSON tree, the expired / expiration status of `exp`, and the UTC times of numeric `iat` (issued at) and `nbf` (not before). **Does not verify the signature**, and does not display the header; once recognized as a JWT, Base64 and all other decoders are skipped.
- **Unix timestamps**: Supports seconds (a 10-digit numeric string or a number in `[1e9, 1e10)`), milliseconds (a 13-digit string or a number in `[1e12, 1e14)`), microseconds (a 16-digit numeric string or a number in `[1e15, 1e16)`), and nanoseconds (only a 19-digit numeric string, using BigInt to avoid precision loss); strings must contain digits only, and the converted UTC year must be between 1970–2200; displays the ISO time, seconds (floored), and milliseconds.
- **ISO dates**: Validates the real calendar date and clock first, then parses with `Date.parse`. Extended format `YYYY-MM-DD` (optionally followed by `T` or a space, `HH:mm[:ss[.fff…]]`, and a `Z` / `±hh:mm` / `±hhmm` time zone; the date may appear alone, and invalid dates such as `2023-02-30` are rejected), plus compact format `YYYYMMDDThhmmss[.fff…][Z|±hhmm]`; lowercase `t` / `z` are accepted, while invalid times such as `24:00` and out-of-range zone offsets are rejected.

### JSON Schema Validation (`schema`)

- The “Schema” entry under “More tools” toggles the panel. In the panel you can paste a Schema or select a local file (accepts `.json`, `.schema.json`, etc.): after pasting, click “Validate” to run it; selecting a file validates immediately. The clear button clears the input and results, while `×` only closes the panel. The Schema text is saved when the input loses focus or validation succeeds (per file, in memory).
- Validation always targets the current document's root value; after switching documents or editing content, you must click Validate again. An explicit error is reported if no document is open, the Schema is empty, it is not valid JSON, or the Schema definition contains errors.
- The Schema is parsed with strict `JSON.parse` (YAML / JSON5 Schemas are not supported), and the `$schema` version is not checked. The error list shows paths and messages; clicking an error selects and expands the corresponding node in the tree.
- **Supported validation keywords** (practical subset of draft-07 / 2020-12):
  - Basics: boolean schemas; `type` (arrays of types, finite `number`, `integer`); `const` / `enum`; `$ref` is limited to local `#` and `#/JSON Pointer`.
  - Numeric: `minimum` / `maximum`, `exclusiveMinimum` / `exclusiveMaximum` (legacy boolean and modern numeric forms), `multipleOf`.
  - Strings: `minLength` / `maxLength`, `pattern`, `format`.
  - Arrays: `minItems` / `maxItems`, `uniqueItems`, `items` (object or tuple), `prefixItems`, `additionalItems`, `contains`, `minContains` / `maxContains`.
  - Objects: `minProperties` / `maxProperties`, `required`, `propertyNames`, `properties`, `patternProperties`, `additionalProperties`, `dependentRequired`, `dependentSchemas`, `dependencies`.
  - Combinators: `allOf` / `anyOf` / `oneOf` / `not`, `if` / `then` / `else`.
- `format` actually checks: `email`, `uri`, `uuid`, `date`, `date-time`, `time`, `ipv4`, `hostname`, `json-pointer`; all others pass. `pattern` is compiled with the JS `RegExp('u')`; invalid regular expressions are ignored; failure to resolve a remote `$ref` reports an error.
- **Unsupported** keywords are listed as warnings and then ignored; they do not block validation; purely annotation keywords are not checked. `unevaluatedProperties` / `unevaluatedItems`, `content*`, etc. are not implemented, so this is a pragmatic subset, not a complete official validator.
- Limits: 200 validation errors, 100 Schema errors, 50 unknown-keyword warnings, and a nesting depth of 80.

### Key Info Summary (`key-summary`)

The panel is opened on demand from “More tools → Key info” and no longer occupies a permanent row; the button shows the match count when there are hits. Its title shows the total number of matches (“N matches”) and a “Configure” entry; clicking Configure opens the rule editor and expands the panel.

- **Rules**: Each rule has `label`, `enabled` (on by default), `syntax`, `pattern`, `target`, `mode`.
  - `syntax: 'regex'`: `target: 'key'` matches only the key names of non-array entries; `target: 'path'` matches the canonical full path (for example, `$.a[0].b`; the root node does not participate); `mode: 'full'` anchors the entire string (`^(?:pattern)$`), and `mode: 'contains'` searches with the original regular expression.
  - `syntax: 'path'`: Path expressions may omit `$` and support `.key`, `[n]` indices, `[a|b]` alternatives (which may use quoted key names), and `*` or `[*]` for any child node, for example `analysis.[exact_five_arms_present|all_context_contracts_passed]`, `items[*].[price|size]`; selecting path syntax forces `target: 'path'` and `mode: 'full'`.
  - Enabled rules that are empty, have an invalid regular expression, or have an invalid path are flagged and skipped; disabled rules are skipped outright.
- **Aggregation**: For the set of nodes matched by a rule, take their nearest common ancestor (LCA) and project only the branches leading to the matches; matched nodes retain their full values, while unmatched sibling fields are omitted; if the LCA itself matches or is a scalar, its value is used. Each rule displays a “matched path + nested JSON tree”; clicking the path locates the projected LCA.
- Interactions: The summary JSON tree can be expanded / collapsed (click or `Enter` / Space, showing brackets, child counts, and previews); clicking a path locates it in the tree view; at most the first 50 matches are aggregated and displayed, with a notice when exceeded; when the projection exceeds 2000 nodes, it degrades to statically truncated formatted JSON (the first 4000 characters). The root and first level are expanded by default (when the node count is ≤ 400).
- **Templates**: `{ name, match: { fileName: string[], rootKeys: string[], rootType: 'object' | 'array' }, rules: [...] }`. Templates with conditions are scored by file name glob (case-insensitive, supporting `*` and `?`) +3 points, top-level key overlap +2 points, and root type +1 point; the highest score is matched automatically, otherwise it falls back to the built-in `default`. There are 4 built-in templates (the generic key fields `default`, API response, list fields, and configuration summary); their matching conditions are read-only, and built-in rules can be overridden or disabled by the current file's rules.
- Template operations: Dropdown to switch the effective template, “New template”, “Save as template” (save the current rules as a template), “Delete template”, “Reset / Restore built-in templates”, “Import”, “Export”. An explicitly selected template takes precedence over automatic matching; editing built-in rules actually writes an override `rules` for the current file, and “Restore template” clears the override.
- **Persistence**: Configuration is saved in `localStorage` at `<storagePrefix>key-summary:v1` (default `json-tree-kit:key-summary:v1`), with structure `{ version: 1, templates, files, deletedBuiltins }`; `files` records the selected `templateId` and / or override `rules` per file. Deleted built-in templates are recorded in `deletedBuiltins` and can be reset in one click; write failures show a notice. The panel's collapsed state is not persisted.
- **Import / Export**: Export produces `key-summary-templates.json` (falls back to copying to the clipboard when download is unavailable), with payload `{ format: 'dsh-json-key-summary', version: 1, templates: [{ name, match, rules }] }`; it includes all user templates and merges in the current file's rules (identical rules are deduplicated; built-in templates are not included). Import accepts that object, an array of templates, a single template, or a bare `{ name, match, rules }`; if `format` is present, it must match; every item must have a `rules` array; identical rules are deduplicated, duplicate template names get suffixes such as ` (2)`, and the first imported template is bound to the current file.

### Browsing Assistance Plugins

| Plugin | Behavior |
| --- | --- |
| `copy-value` Copy value | When hovering over / focusing a row, or right after copying, a copy icon appears at the end of the row. For containers, copies `JSON.stringify(value, null, 2)`; for strings, copies them verbatim (without quotes); for other scalars, copies `String(value)`. On success, the icon becomes a check mark for about 1.2 seconds |
| `copy-path` Copy path | When a node is selected, the bottom bar shows “Copy path”; it copies a `$...` path and briefly shows “Copied” after success |
| `locate-source` Locate in source | Shown as “Locate in source” when a node is selected and the host provides `onLocateSource`: computes the selected node's line / column / offset from the source map, switches to source mode, and navigates there |
| `shortcuts` Keyboard navigation | See the shortcut table below; not handled when focus is inside an `input` / `select` / `textarea` / `contentEditable` or a button |
| `expand-controls` Expand controls | Toolbar “Expand” dropdown menu: expand all, collapse all, expand to 1 / 2 / 3 / 4 levels (closes on outside click or `Esc`) |
| `sort-keys` Sort keys | Toolbar button cycles among original order → ascending → descending (with `aria-pressed`). Display only: uses a tree transform to sort and shallow-copy non-array container nodes with ≥ 2 children using `localeCompare(..., { sensitivity: 'base', numeric: true })`, without modifying the original data or JSON output; refresh returns to original order |
| `rainbow-brackets` Rainbow brackets | Pure styling: `{}` / `[]` in tree rows and table details are colored in a 6-color cycle by nesting depth, with a maximum depth of 60; there is one color scheme each for light and dark themes |

**Tree view shortcuts (`shortcuts` plugin)**:

| Key | Action |
| --- | --- |
| `↓` / `↑` | Selects the next / previous visible node; with no selection, goes to the first / last row respectively, and stays put at the boundaries |
| `Home` / `End` | Jumps to the first / last row |
| `→` | If the current container has children and is collapsed, expands it; if already expanded, selects its first child |
| `←` | If the current container is expanded, collapses it; otherwise selects its parent node (no action for the root node or a node with no parent) |
| `Enter` / `Space` | Toggles expand / collapse for containers with children without moving the selection |
| `Ctrl/Cmd + F` | Focuses and selects all in the search box (registered by the `search` plugin; still available in table / diff views) |

## Plugin System

### Built-in Plugins at a Glance

| id | Name | Registered Extension Points | Main Purpose |
| --- | --- | --- | --- |
| `table-view` | Table view | `viewModes` (`table`, order 20 + `unavailableReason`), `rowActions` (`table-view-row`), `styles` | Tables for arrays of objects, per-column filters, CSV/TSV export, optional remembered column layout, nested subtables, column operations |
| `search` | Search & filter | `toolbar` (`search-box`, group `find`, order 10, `collapsible: false`), `results` (`search`, permanent tab, order 40), `keybindings` (`search-focus`), `styles`, dynamic `filters` | Search and filter trees / tables / diff through the shared Find bar |
| `query` | JSONPath query | `toolbar` (`query-box`, group `find`, order 20, `collapsible: false`), `results` (`query`), `footer` (`query-copy-jsonpath`, `query-generate-jsonpath`), `locale`, `styles` | JSONPath evaluation, copying and generation through the shared Find bar |
| `export` | Export / convert | `toolbar` (`export-menu`, group `actions`, order 10, `collapsible: false`), `locale`, `styles` | Export dropdown (available in tree and table views): multi-scope export as JSON / JSONL / NDJSON / YAML; CSV/TSV only for array or table scopes, with nested-object flattening for CSV, via copy or download |
| `typegen` | Type generation | `toolbar` (`typegen-toggle`, group `more`, order 30), `results` (`typegen`), `locale`, `styles` | Generate TypeScript interfaces / JSON Schema from the root value or selected subtree, handling optional fields, null, unions and object array merging, with copy and download |
| `strings` | String decoders | `results` (`strings`, default), `locale`, `styles` | Base64 / Base64URL / Hex / URL / escapes / HTML entities / query parameters / Data URI / JWT / timestamps / ISO / embedded JSON |
| `diff` | JSON diff | `viewModes` (`diff`, order 40), `locale`, `styles` | git-style side-by-side / unified diff |
| `schema` | JSON Schema validation | `toolbar` (`schema-toggle`, group `more`, order 20), `panels` (`schema-panel`), `locale`, `styles` | Schema validation, error location, warnings |
| `key-summary` | Key info summary | `toolbar` (`key-summary-toggle`, group `more`, order 40, shows match count), `panels` (`key-summary`), `locale`, `styles` | On-demand Key info panel: rule extraction + aggregated JSON + templates |
| `source-editor` | Source editor | `modes` (`source`, order 30) | Source entry in the unified view switcher, host editor or textarea |
| `copy-value` | Copy value | `rowActions` (`copy-value`) | Copy a scalar or subtree JSON at the end of a row |
| `copy-path` | Copy path | `footer` (`copy-path`) | Copy the selected node's path |
| `locate-source` | Locate in source | `footer` (`locate-source`) | Jump to the source line / column |
| `shortcuts` | Keyboard navigation | `keybindings` × 8 | ↑↓←→, Home, End, Enter, Space |
| `expand-controls` | Expand controls | `toolbar` (`expand-controls`) | Expand all / collapse all / expand to levels 1–4 |
| `sort-keys` | Sort keys | `toolbar` (`sort-keys`), `treeTransforms` | Original / ascending / descending display |
| `rainbow-brackets` | Rainbow brackets | `styles` | Color brackets by depth |

Built-in plugin toggles are recorded in `localStorage` under `<storagePrefix>bundled-plugins:v1`; only an explicit `false` means disabled. Plugins in `excludePlugins` are never registered at all. The source is in [`plugins/`](plugins) and is bundled into `dist` during the build.

### Plugin Panel and Local Plugin Scripts

- The “Plugins” entry at the end of “More tools” opens the panel, which lists all registered plugins (name, description, status, enable checkbox). Built-in plugins carry a “Built-in” badge and can only be disabled, not deleted; disabling immediately removes all UI and styles registered by that plugin, and re-checking restores them.
- The “Add plugin” button in the panel selects a local `.js` file; after a `window.confirm` warning, the source is read and stored in `localStorage` under `<storagePrefix>plugins:v1` (script body + enabled state + timestamp). Each time the viewer is opened afterward, the script is executed in the page as a `<script>`; it can be disabled / re-enabled / deleted / replaced by a file with the same name.
- **Security boundary**: Local plugin scripts run with the same privileges as the application (they can read and write `localStorage` and manipulate the page), so only load scripts you trust; synchronous exceptions in a script are caught and shown in that plugin's status in the plugin panel, and load / syntax / runtime errors can also be viewed in the panel.
- Scripts register features through the global API: `window[globalName].register(feature)`. `feature` can be `{ id?, owner?, activate(core) }`, `{ id, title?, description?, activate }`, or directly the `activate` function. Registrations made while a script is executing are automatically attributed to the current script; the panel displays the `title` / `description` declared in the script (which can be strings or `{ zh, en }`).

Local `.js` example:

```js
// node-count.js — add this in “More tools → Plugins” to get an extra “Node count” button in the toolbar (it moves into “More tools” on narrow screens)
window.JsonTreeKitPlugins.register({
  id: 'node-count-plugin',
  title: { zh: 'Node count', en: 'Node count' },
  description: { zh: 'Click to copy the total node count of the current tree', en: 'Copy the node count' },
  activate(core) {
    const h = core.h;
    return core.toolbar.add({
      id: 'node-count-button',
      render: () => h('button', {
        type: 'button',
        className: core.classOf('btn'),
        title: 'Copy node count',
        onClick: () => {
          const tree = core.getTree();
          core.copy(tree ? tree.nodes.length : 0);
        },
      }, 'Node count'),
    });
  },
});
```

### Writing Plugins with `extraPlugins`

```js
import { createJsonTree } from 'json-tree-kit';

const countPlugin = {
  id: 'node-count',
  title: { zh: 'Node count', en: 'Node count' },
  description: 'Click to copy the total node count of the current tree',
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
        title: 'Copy node count',
        onClick: () => {
          const tree = core.getTree();
          core.copy(tree ? tree.nodes.length : 0);
        },
      }, 'Node count'),
    });
    // Return a cleanup function (or { dispose() }); called when the plugin is disabled or removed
    return () => { stopButton(); stopStyle(); };
  },
};

const app = createJsonTree({ extraPlugins: [countPlugin] });
```

**Lifecycle**: `activate(core)` is called once for each enabled plugin, and the cancel functions returned by `core.toolbar.add(...)` etc. can be used for precise cleanup; the returned function (or `{ dispose() }`) is called when the plugin is disabled / removed, and re-enabling activates it again. If `activate` throws, the kernel rolls back all registrations made by that plugin and records the error in the plugin panel and the view error callback; the plugin remains disabled. Plugin object shape:

```ts
interface JsonTreePlugin {
  id: string;
  title?: string | { zh?: string; en?: string };
  description?: string | { zh?: string; en?: string };
  activate(core: JsonTreePluginCore): void | (() => void) | { dispose(): void };
}
```

See [`types/api.d.ts`](types/api.d.ts) for the complete types.

### `core` API

| Category | Members | Description |
| --- | --- | --- |
| Identity / React | `apiVersion`, `version`, `owner`, `storagePrefix`, `prefix`, `classOf(name)`, `React`, `h` | `prefix` is the CSS class prefix `json-tree-kit`; `classOf('btn')` → `json-tree-kit-btn`; `h` is `React.createElement` |
| Data access | `getText()`, `getTree()`, `getSelectedNode()`, `getSelectedPath()`, `getVisibleNodeIds()`, `isNodeOpen(id)` | `getTree()` returns `{ nodes, rootId }`; `nodes` is indexed by id, and each node contains `id,key,depth,parentId,inArray,kind,value,childIds,childCount,preview` |
| Selection / View | `selectNode(id, focus?)`, `selectPath(path)`, `toggleNode(id)`, `enterView(viewId, targetNodeId?)`, `setFindMode(mode)`, `refreshTree()`, `expandAll()`, `collapseAll()`, `expandToLevel(level)` | `enterView` switches to a view registered through `viewModes` or `modes` in the unified view switcher; `setFindMode('search' \| 'query')` selects the shared Find bar's Search / JSONPath mode and reveals the bar (`'filter'` is an alias for `'search'`; used e.g. when a generated JSONPath should appear); `refreshTree()` recalculates the tree from the current state |
| Interaction | `copy(value)`, `scrollToTop()`, `canLocateSource()`, `locateSource()`, `onSelection(handler)`, `translate(key)` | `copy` converts the value to a string, writes it to the clipboard, and returns whether it succeeded; `onSelection` subscribes to selection changes, the callback receives `{ tree, node, path, selected, text }`, and the returned function unsubscribes |
| State | `getStorageKey()`, `getPluginStorageKey(name)`, `getSavedState()`, `patchState(patch)` | `getStorageKey()` is the expansion-state key for the current file; `getPluginStorageKey(name)` = `storagePrefix + name`; `getSavedState()` / `patchState()` read and write per-file in-memory state (see [Persistence](#persistence-and-state)) |
| Errors | `reportError(error)` | Attributes the error to the current plugin and displays it in the plugin panel and the host error callback |
| Shared result dock | `results` | Result pane controller: `add(entry)`, `activate(id)`, `collapse()`, `expand()`, `toggle()`, `setHeight(px \| null)`, `reconcile(ids?)`, `getState()`, `subscribe(fn)`, `getEntries()`. `activate` opens a pane and expands the dock; `setHeight` clamps to 96–900px; the host view owns folding, the active pane, height and the shared scrolling area |

**Extension points** (all use `core.<extension-point>.add(item)`, which returns a function that unregisters the item):

| Extension Point | Item Shape and Description |
| --- | --- |
| `toolbar` / `footer` | `{ id, render?(context), label?, title?, icon?, onClick?(core, event), when?(core, node) }`. When there is no `render`, a button is generated from `label` / `icon` / `onClick`; when `when` returns falsy, nothing is rendered. `footer` is located in the breadcrumb bar at the bottom of the tree. `toolbar` also accepts optional `group` (`'find'` / `'tree'` / `'actions'` / `'more'` / `'custom'`, defaulting to `'custom'`), `order` (ascending within the group, default 1000, registration order on ties) and `collapsible` (default `true`: may move into More tools on narrow widths; `false` stays on the main bar). Custom plugins that omit these fields keep the legacy default: `custom` group, main bar on wide screens and More tools on narrow screens |
| `rowActions` | Row-end actions for tree rows, `{ id, render?(context), when?(core, node), onClick?(node, core, event) }`; `context.node` is the row node |
| `panels` | Persistent panels located below the toolbar and above the tree content, `{ id, render(context), when? }`. Not rendered while a `viewModes` full-screen view is active |
| `results` | Shared result dock below the tree, `{ id, title(context) \| title?, order?, default?, render(context) }`. Panes appear as tabs sorted by ascending `order` (default 0); `default` is preferred while no explicit choice has been made. Switching tabs hides already-opened panes without unmounting them, preserving their internal state. The dock owns the tab bar, folding, drag / keyboard resizing and the shared overflow-scrolling area (`ResultPanel`'s `data-result-body`); plugins only supply pane contents, titles and in-pane actions. A later registrant without `default` cannot steal the active pane, and removing the active pane falls back to the `default` pane or first available pane |
| `viewModes` | Full-screen entries in the unified view switcher: `{ id, label, title, icon, order?, available?(core), unavailableReason?(context), enter?(context), render(context) }`. When `available` is falsy the button stays visible but disabled, and its `title` / `aria-label` append the `unavailableReason`; `order` sorts entries in the switcher (tree 0, table 20, diff 40, default 1000). `render` receives `{ core, tree, text, t, selectedNode, selectedPath, filter, exit() }`; click the switcher entry again or call `exit()` to exit. The toolbar stays visible while a full-screen view is active |
| `modes` | Top-level viewing modes (such as `source`): `{ id, label, title, available?(core), unavailableReason?(context), order?, render(context) }`. The source editor joins the same unified switcher through this extension point (order 30) and is sorted together with `viewModes`; there is no separate “Tree / Source editing” toggle group |
| `keybindings` | `{ id, key, ctrl?, alt?, shift?, handler(core, event) }`. `key` is compared with `event.key` case-insensitively; `ctrl` matches either Ctrl or Cmd; modifiers must match exactly; if `handler` returns `false`, `preventDefault` is not called. The handler decides whether to respond when focus is inside an input control. In full-screen view mode, only bindings with `id === 'search-focus'` still fire |
| `treeTransforms` | `add(tree => tree)`: transforms the tree model before rendering and before computing visible nodes (`sort-keys` is implemented with this) |
| `styles` | `add(css)`: injects a CSS string scoped to the viewer |
| `locale` | `add({ en: { key: 'text' }, zh: { ... } })`: adds / overrides UI copy; lookup order is current language → language base code → `en` |
| `filters` | `add(filter)`: contributes a filter; the `matches` of multiple filters are intersected. `filter = { matches: Set<number> \| number[], activeId?, emptyText?, needle?, caseSensitive?, useRegex?, onReveal? }`; `filters.resetOpen()` clears temporary expansion overrides applied during filtering |
| `filter` | Legacy single-slot filter: `filter.set(filter \| null)`, `filter.clear()`, `filter.resetOpen()`. If the slot is occupied by another plugin, `set` reports an error and does not overwrite the other plugin |

> Tip: filtering (`filters`) and expansion state are separate—a plugin only needs to provide the set of matching nodes, `matches`; the viewer automatically keeps ancestors, expands as needed, and shows `emptyText` or the default “No matches” message when there are no hits.

**`pluginStore`** (the return value of `app.pluginStore` or `createPluginStore(options)`) main members: `state` (`records`, `features`, `errors`, `storageError`, etc.), `subscribe(listener)`, `ensurePluginStore()`, `ensurePluginsLoaded()`, `addPluginFromFile(fileName, code)`, `setPluginEnabled(id, enabled)`, `removePlugin(id)`, `registerPluginFeature(feature)`, `reportPluginError(owner, error)`, `clearPluginError(owner)`, `removePluginFeatures(owner)`, `isFeatureActive(entry)`, `installGlobalPluginApi()`, `notifyPluginChange(kind?)`. `createPluginStore` accepts `bundledPlugins`, `win`, `storagePrefix`, `globalName`, `logPrefix`, `version`, `apiVersion`, `addLocale`, `now`.

## Persistence and State

| Data | Storage Location | Lifetime |
| --- | --- | --- |
| Expansion state | `localStorage`, key `storagePrefix + (path \|\| 'untitled')` (by default, for example, `json-tree-kit:demo.json`); value `{ version: 2, expanded: [node ids...], truncated }`, at most 5000 ids are retained, writes are debounced by 250ms and flushed on unmount; compatible with legacy plain-array values | Survives refresh / reopening. Node ids depend on tree construction order and may not match after the document structure changes; `truncated: true` means some expansion state was truncated |
| Built-in plugin toggles | `localStorage`, `<storagePrefix>bundled-plugins:v1` | Persistent; records only disabled state, so all are enabled by default |
| Local plugin scripts | `localStorage`, `<storagePrefix>plugins:v1` | Persistent; executed when the viewer initializes |
| key-summary configuration and templates | `localStorage`, `<storagePrefix>key-summary:v1` | Persistent |
| Table column layout (only when the user checks “Remember layout”) | `localStorage`, `<storagePrefix>table-view:layouts:v1`; stores `order`, `pinned` and `widths` scoped by the document storage key and table node path | Persistent; unchecking immediately removes that table's entry |
| Selected node, scroll position, current view mode | Module memory (the view mode is keyed by `scope.sessionId + '\0' + path` in a separate `MODE_STORE`; selection and scrolling live in the per-file state Map, with at most 64 keys) | Lost on refresh |
| Plugin per-file state: search term / options, JSONPath queries, diff comparison text and options, Schema text, etc. (`core.getSavedState/patchState`) | Module in-memory Map (at most 64 file keys; excess entries are evicted in insertion order) | Lost on refresh; not written to `localStorage` |
| Theme, language | Memory only (`setTheme` per instance, `setLocale` module-level) | Refresh returns to the initial values at creation / automatic detection |

> Design trade-off: only “expansion state, plugin toggles, local scripts, key-summary configuration, and table column layouts the user explicitly chose to remember” persist across refreshes; all other per-file UI state serves only the current page session.

## Named Exports (ESM / CJS Entry Points)

`dist/json-tree-kit.esm.js` and `dist/json-tree-kit.cjs` share the following named exports (on the IIFE they are `window.JsonTreeKit.*`):

| Export | Description |
| --- | --- |
| `createJsonTree(options?)` / `default` | Creates a viewer instance (the default export is this function) |
| `parseDocument(text, tolerant?)` | Parses JSON; when `tolerant` is true, accepts JSONC / JSON5. Returns `{ ok: true, value }` or `{ ok: false, message, at: { line, column } \| null, position }` (`position` is a 0-based character offset, or -1 when unavailable) |
| `parseJsonl(text, tolerant?)` | Parses JSONL / NDJSON line by line (skipping empty lines); returns `{ ok: true, value: T[] }` or a failure object (the error message includes the line number and physical line and column) |
| `inferType(value)` / `mergeTypes(left, right)` | Infers a structural type IR (scalars, null, arrays, object fields, unions); `mergeTypes` merges samples, marks fields missing from some samples optional, and ignores `unknown` when a concrete type is available |
| `generateTypeScript(value, options?)` / `generateJsonSchema(value, options?)` | Generates named TypeScript types or draft 2020-12 JSON Schema from any JSON value; `options.name` sets the top-level name, defaulting to `Root` |
| `buildTree(rootValue)` | Builds a `{ nodes, rootId }` tree model from any JSON value |
| `computeRows(tree, expanded, openSet?)` | Computes the rows that should be rendered from the expansion set (including closing bracket rows) |
| `defaultExpanded(tree?)` | Default expansion set (the root; when the node count is ≤ 400, also containers at depth ≤ 1) |
| `nodePath(tree, node)` / `findNodeByPath(tree, path)` | `nodePath` returns the node path (`$...`); `findNodeByPath` looks up a node id by path and returns `-1` if not found |
| `createPluginStore(options?)` / `createViewSession(options)` | Plugin kernel store and view session (for custom hosts to render plugin UI themselves); session methods include `syncFeatures`, `dispose`, `dispatchSelection`, `getUi`, `getErrors`, `reportError`, `clearError` |
| `PLUGIN_NAMES` | List of extension point names: `toolbar, rowActions, footer, panels, viewModes, modes, keybindings, styles, treeTransforms` |
| `CSS`, `EN`, `ZH` | Base style string, built-in English dictionary, built-in Chinese dictionary |
| `setLocaleService(service?)` / `resolveText(rawT, key)` | Connects to the host language service (reads `getLocale().active`); resolves UI copy (plugin `t` override → plugin dictionary → built-in dictionary) |
| `VERSION`, `API_VERSION`, `DEF_ID`, `NS`, `EXTENSIONS` | `'0.1.2'`, `3`, `'json-tree-kit/json'`, `'jsonTreeKit'`, `['json','jsonc','json5','jsonl','ndjson']` |

`parseDocument` / `parseJsonl` are for parsing only and do not create UI; together with `buildTree` and `computeRows`, the tree model can be reused for custom rendering. `position` is an offset into the original text, and `at.line` / `at.column` are 1-based.

## Relationship to the DSH Adapter Package

- This package, `json-tree-kit`, is a host-agnostic viewer and plugin kernel. The DSH sidebar adapter package `dsh-json-tree-preview` is maintained in a separate repository: <https://github.com/babycannotsay/dsh-json-tree-preview>; it depends on this package and handles DSH-side integration.
- The adapter package is responsible for DSH host-specific parts: it integrates into the right sidebar using `betterSidebar.registerFileViewer`, `documentPreviews.register`, and the `sidebar.right.tab.document` slot; uses `registerTab` to register the “JSON Paste” tab (rendering `JsonPasteTab`); loads the host's native editor and injects it through `extraPlugins`, while configuring `excludePlugins: ['source-editor']`, `globalName: 'DshJsonTree'`, `storageKeyPrefix: 'dsh-json-tree:'`, etc.
- The two packages are independent repositories with independent builds. This package's build produces only `dist/json-tree-kit.{esm.js,cjs,iife.js}` and contains no DSH dependencies or sidebar code; when DSH provides an editor component, the built-in `source-editor` can also use it through `globalThis.__dshJsonTreeEditorExports__.TextEditor`, and falls back to the built-in textarea when it is absent.

## Limitations and Caveats

- **Format detection relies on the `path` extension**: only `.jsonc` / `.json5` enable error-tolerant parsing (comments, trailing commas, JSON5 literals, etc.); `.jsonl` / `.ndjson` parse each line as strict JSON and do not accept comments or trailing commas; any other extension or no `path` always uses strict JSON. The format selected for paste viewing is passed as the extension of the temporary `path`.
- Parsing and tree building are performed recursively in memory, not streamed; very large or extremely deep documents may consume a lot of memory or hit the call stack limit; virtual scrolling only optimizes rendering. `bytes` supports UTF-8 decoding only, not UTF-16, gzip, etc.
- The UI language is only Chinese and English; other language tags fall back to English, and plugins can add their own dictionaries.
- The fallback implementation of the built-in `source-editor` is a textarea without syntax highlighting; it does not save to disk automatically, and saving is handled by the host in `onChange`.
- Value decoding only performs recognition, with no guarantee of semantics: JWTs are not signature-verified; timestamp and ISO date ranges are limited (UTC 1970–2200, microsecond / nanosecond values are recognized by digit count only); HTML named entities and Data URI media types cover limited subsets; plain decoded text preview is capped at 400 characters, while its copy button copies the complete text.
- Schema validation is a pragmatic subset of draft-07 / 2020-12: it does not support remote `$ref`, YAML Schemas, `$schema` version selection, `unevaluatedProperties` / `unevaluatedItems`, `content*`, etc.; unknown keywords only produce a warning and are then ignored. See the supported list and limits above for details.
- JSONPath is a subset (no functions, regex operators, `$` root references, etc.) and has limits of 2000 results / 50000 visits; `diff` is a line-level diff (normalizes object key order by default), not a structural diff; CSV / TSV / YAML export and type generation are built-in simplified implementations, and TypeScript types describe only the current sample shape.
- `typegen` describes only the structure of the current sample: it emits no `enum` / `const`, `format` / `pattern`, or range constraints; object arrays merge into one object shape, and a field missing from a sample is only marked optional. The generated JSON Schema is a structural description, not a complete set of business validation rules.
- Built-in plugin toggles, local plugin scripts, key-summary configuration, and the widths/pins/order of table layouts the user explicitly chose to remember are stored in `localStorage`, but per-file UI state such as selection, scrolling, search, queries, diff, and Schema text lives only in memory; to retain source code or other host data across refreshes, the host should persist it itself in callbacks such as `onChange`.
- Local `.js` plugins and `extraPlugins` both execute with page privileges; only load trusted code.
- ESM / CJS mark React-related packages as external, so consumers must provide React 19 themselves; only the IIFE is a zero-dependency single file (but it is larger and bundles its own copy of React).

## Development and Verification

```bash
npm install         # Install development dependencies (esbuild, React, jsdom, @testing-library, etc.)
npm run build       # Rebuild dist/json-tree-kit.{esm.js,cjs,iife.js} with esbuild
npm run build:check # Only verify that the existing dist matches the current source
npm test            # node --test "tests/*.test.mjs"
npm run verify      # build:check + all tests
```

- The build script [`scripts/build.mjs`](scripts/build.mjs) uses `src/client/index.js` as its sole entry point: the ESM and CJS outputs use `platform: browser` and `target: es2020`, with `react` / `react-dom` / `react-dom/client` as external; the IIFE uses `globalName: 'JsonTreeKit'` and bundles React / ReactDOM. None of the three is minified; they set `legalComments: 'eof'` so license comments marked with `@license` / `@preserve` etc. are collected at the end of each output, and each output passes a `node --check` syntax check after it is built. Full license texts for the bundled third-party components are collected in [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).
- Tests use Node's built-in test runner, jsdom, and @testing-library/react, covering pure models such as tree / table / Schema / key info summary, parsing and expansion persistence, the plugin kernel (registration, rollback, filtering, storage), the shared result dock (tab order, default pane and explicit selection, state retention across collapse, height clamping, pointer / keyboard adjustment), feature plugins (search, JSONPath, export, string decoding, diff, table, key-summary, Schema), full UI interactions under jsdom, and loading and consistency of the three bundles; currently all 172 items pass. `examples/demo.html` has no automated smoke test; `tests/strings-example.test.mjs` compares the page's inline `SAMPLES.strings.data` with `examples/strings-example.json` and verifies the expected decoding of every field.
- `package.json`'s `files` allowlist is `dist`, `src`, `plugins`, `types`, `LICENSE`, `THIRD-PARTY-LICENSES.md`, `README.md`, `README.en.md`, and does not include `examples/`, `scripts/`, `tests/`; if they need to be included in the published package, adjust this explicitly before publishing. `npm run licenses` regenerates the third-party notice list from the esbuild metafiles and the license files shipped by each dependency, and `npm run verify` checks that the list is up to date.
- After modifying `src/` or `plugins/`, run `npm run build` to update `dist` (`build:check` compares the generated output byte-for-byte with the existing files), then run `npm run verify`.

Directory structure:

```text
src/client/         Browser-side entry (index.js), viewer UI (app.js), plugin kernel (plugin-kernel.js),
                    i18n, styles, utilities, and pure models for diff / query / export / strings
src/models/         Tree model and parsing (tree-model.js), expansion state, table, Schema, and key-summary models
plugins/            Source for the 17 built-in feature plugins (imported by src/client/bundled-plugins.js and bundled at build time)
types/api.d.ts      Public type declarations (framework-agnostic, no dependency on @types/react)
scripts/build.mjs   esbuild build and dist verification script
examples/demo.html  Standalone HTML example (file selection, example switching, string-decoding sample, theme / language switching)
examples/strings-example.json  String-decoding sample document (covers every recognizer and recursion case)
tests/              Node tests (tests/*.test.mjs)
dist/               Build outputs: json-tree-kit.esm.js, json-tree-kit.cjs, json-tree-kit.iife.js
```
