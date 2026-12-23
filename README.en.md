# json-tree-kit

English | [简体中文](README.md)

An embeddable JSON / JSONC / JSON5 / JSONL viewer for any page with safe-subset YAML import, a plugin kernel and 18 built-in feature plugins.

- Version `0.1.5`, plugin API version `API_VERSION = 3`
- Styles are injected with the component as `<style>`; there is no separate CSS file
- ESM / CJS requires React 19 from the host; the IIFE bundles React and can be loaded with a `<script>` tag
- Full type declarations are in [`types/api.d.ts`](types/api.d.ts)

## Features

- **Views**: tree, table, source editor and JSON diff.
- **Find**: filtering and JSONPath queries, plus copy and generate JSONPath.
- **Shared results dock**: value analysis, JSONPath results, filter results, type generation and JSON escaping share tabs below the tree; the dock can be resized or collapsed.
- **Export**: whole document, selected subtree, JSONPath results or current table results → JSON, JSONL / NDJSON, YAML, CSV / TSV.
- **Utilities**: TypeScript / JSON Schema generation, JSON string escaping, string decoding and analysis, JSON Schema validation and key info summaries.
- **Extensibility**: plugin toggles and local scripts, `extraPlugins` and a global registration API.

## Quick Start

### Browser (IIFE)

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

`window.JsonTreeKit` exposes `createJsonTree` and every named export. `mount` returns `{ root, update, unmount }`; `update` shallow-merges props and rerenders. See [`examples/demo.html`](examples/demo.html) and [`examples/strings-example.json`](examples/strings-example.json) for more examples.

Build from source:

```bash
npm install
npm run build
```

### ES Module / CommonJS

```js
import { createJsonTree, parseDocument, buildTree } from 'json-tree-kit';
// Or: const { createJsonTree } = require('json-tree-kit/cjs');

const app = createJsonTree({ storageKeyPrefix: 'my-app:', locale: 'en', theme: 'light' });

function Preview({ text, path, onChange }) {
  return <app.JsonTreeView text={text} path={path} onChange={onChange} />;
}
```

The default export is `createJsonTree`. ESM / CJS marks `react`, `react-dom` and `react-dom/client` as external, and inlines all built-in plugins, styles and English/Chinese strings. The default npm entry points at the minified build with a linked sourcemap; unminified debug builds stay available in `dist/`. See [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md) for licenses of inlined third-party components.

## API

### `createJsonTree(options)`

| Option             | Default                | Description                                                                                                                                               |
| ------------------ | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `storageKeyPrefix` | `'json-tree-kit:'`     | Prefix for `localStorage` keys                                                                                                                            |
| `globalName`       | `'JsonTreeKitPlugins'` | Name of the global plugin registration API, exposing `version`, `apiVersion`, `register(feature)` and `__reportError(owner, error)`                       |
| `locale`           | Unset (auto)           | `'zh'`, `'en'`, another BCP 47 tag, or `'auto'`; auto detection checks the host locale, `navigator.language` and the page `lang`, falling back to English |
| `theme`            | `'auto'`               | `'light'`, `'dark'` or `'auto'`; `auto` follows system `prefers-color-scheme`                                                                             |
| `excludePlugins`   | `[]`                   | Built-in plugin ids not to register, e.g. `['source-editor']`                                                                                             |
| `extraPlugins`     | `[]`                   | Additional plugin definitions (a string `id` and an `activate` function are required); enabled by default                                                 |
| `logPrefix`        | `'[json-tree-kit]'`    | Console log prefix                                                                                                                                        |

The UI ships with Chinese and English. Plugins can add dictionaries with `core.locale.add`.

**Return value**

| Member                               | Description                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `JsonTreeView` / `SidebarJsonViewer` | Complete viewer component (`SidebarJsonViewer` is an alias)                   |
| `JsonTreeBody`                       | Body component for embedding in a host layout                                 |
| `JsonPasteTab`                       | Standalone "Paste JSON" tab component                                         |
| `mount(target, props?)`              | Imperative mount; `target` is an element or selector                          |
| `setLocale(locale?)`                 | Set or clear the manual locale; shared by instances from the same module copy |
| `setTheme(theme)`                    | Set the theme for this instance; not persisted                                |
| `dispose()`                          | Remove theme listeners; does not unmount the React root                       |
| `pluginStore`                        | Plugin kernel store                                                           |
| `version` / `apiVersion`             | `'0.1.5'` / `3`                                                               |

### Component Props

| Prop               | Type                                                             | Description                                                                  |
| ------------------ | ---------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `text`             | `string`                                                         | Raw document text; takes precedence over `content`                           |
| `content`          | `string`, `{ kind: 'text', text }`, or `{ kind: 'bytes', data }` | Structured content; bytes are decoded as UTF-8                               |
| `path`             | `string`                                                         | File name / path; determines the parse format and is used for state memory   |
| `scope`            | `{ sessionId?, path?, ... }`                                     | Host identity, passed through to plugins                                     |
| `onChange`         | `(text) => void`                                                 | Called whenever source edits change the text                                 |
| `onReload`         | `() => void`                                                     | Host reload callback                                                         |
| `onLocateSource`   | `(line, column, offset) => void`                                 | Enables "Locate in source"; lines and columns are 1-based, offset is 0-based |
| `size` / `mtimeMs` | `number`                                                         | Size shown when `content` has no byte length / host modification time        |

Text source order: `text` → `content` string → `content.kind === 'text'` → `content.kind === 'bytes'`.

`JsonTreeView` / `mount` and `JsonTreeBody` both accept `hidePaste`: when `true`, the toolbar "Paste JSON" button is hidden and the top-level view does not render its dialog. `JsonTreeBody` additionally accepts `hidden`, `hidePluginUi`, `styleOwnedByParent`, `t` and `pluginHost` / `pluginLiveRef` for host embedding, hiding parts of the UI or taking over styles.

**Paste viewing**: the toolbar "Paste JSON" action supports JSON / JSONC / JSON5 / JSONL / YAML and automatically switches to a format that can parse the current text as you type; the format can also be chosen manually. YAML is auto-detected only for a root object or array in the safe subset; plain scalars can be imported by selecting YAML manually. Content is kept in memory only. `JsonPasteTab` is a standalone paste tab that takes no props.

### Named Exports

`dist/json-tree-kit.esm.js` and `dist/json-tree-kit.cjs` share these named exports (available as `window.JsonTreeKit.*` in the IIFE). Full signatures are in [`types/api.d.ts`](types/api.d.ts):

- `createJsonTree` (default export); `createPluginStore`, `createViewSession`
- `parseDocument(text, tolerant?)`, `parseJsonl(text, tolerant?)`
- `parseYaml(text)`, `isStructuredYaml(text)`
- `PASTE_FORMATS`, `detectPasteFormat(text, preferred?)`, `createPastedEntry(text, format)`, `pastePath(entry)`
- `buildTree`, `computeRows`, `defaultExpanded`, `nodePath`, `findNodeByPath`
- `inferType`, `mergeTypes`, `generateTypeScript`, `generateJsonSchema`
- `escapeJsonString(value, options?)`, `unescapeJsonString(value, options?)`
- `CSS`, `EN`, `ZH`, `PLUGIN_NAMES`, `setLocaleService`, `resolveText`
- `VERSION`, `API_VERSION`, `DEF_ID`, `NS`, `EXTENSIONS`

## Built-in Features

All 18 plugins are enabled by default and can be disabled under "More tools → Plugins".

### Tree View (core)

- `.json` uses strict parsing, `.jsonc` / `.json5` use tolerant parsing, `.jsonl` / `.ndjson` parse one value per line, and `.yaml` / `.yml` use the safe YAML → JSON subset. Parse failures show the message, line/column and error position.
- YAML import accepts JSON-compatible mappings, sequences, strings, numbers, booleans and null (not date / binary types recognized by importers); plain scalars in `.yaml` / `.yml` files can also be imported by selecting YAML manually. It rejects aliases / anchors, non-JSON tags (including binary, sets and timestamps), non-finite numbers, duplicate keys, non-string keys, multiple documents and excessive nesting. Empty or comment-only documents produce `null`.
- Virtual scrolling, type-based colors, indentation guides, closing-bracket rows and container previews.
- Click a node to select it and show the breadcrumb; the root is expanded by default and the first level is also expanded when there are at most 400 nodes.
- The footer shows node count, document size and version.
- An object / array inside a decoded value or unescaped JSON result can be opened in the main tree by clicking "Open in main tree" in the results dock. The tree is temporarily replaced with that JSON and "Back to original document" appears at the top; the original document is never modified. Source location is disabled while a JSON or YAML document is opened temporarily.

### Source Editing (`source-editor`)

- Enter "Source" from the unified view switcher; edits update the tree immediately and call `onChange`. Saving is up to the host.
- Uses a plain textarea without syntax highlighting by default. A host can provide `TextEditor`, or replace the plugin with one of the same id through `extraPlugins`.

### Table View (`table-view`)

- Available when the selected node (falling back to the root) is a non-empty array of objects. Nested objects start collapsed as one dot-separated column; click an object header or ▸ to expand it in place into child columns (pure-object parents are replaced, mixed columns stay). Expanded columns can be collapsed from the chips above the table; there is no depth or column-count cap.
- Click a scalar header or the separate sort button to cycle ascending / descending / original order; click an object header or ▸ to expand / collapse it. Header funnels filter individual columns. Supports pinned columns, dragging or `Alt+←/→` to reorder, and dragging to resize.
- The "Columns" menu lists columns according to the current expansion state; search, expand / collapse object columns, show / hide columns, and copy full column names. Searching also lists ancestor paths alongside matches. Select all / invert apply to the listed columns (only label matches while searching); showing a column restores and expands its ancestor chain.
- Renders the first 200 rows by default and can load more. Click a row number to copy the full row as JSON. Object-array cells can drill down into a subtable; other containers open a detail dialog.
- Optional "Remember column layout" saves column order, pinned columns, widths, hidden columns and expansion state per file; sorting and filters are not persisted.
- Copy or download all rows after the current filter, search and sort; see [Export / Convert](#export--convert-export).

### JSON Diff (`diff`)

- Paste, drop or choose another JSON document on the right to compare it with the current document. "Compare by" switches between "Text" and "Tree".
- Text mode is a git-style line diff. It defaults to side-by-side, differences only and ignoring object key order; all can be toggled and a unified patch can be copied.
- Tree mode is key-order independent: objects are paired by key and arrays are aligned with an LCS pass, listing added / removed / changed / moved nodes by JSON path. Equal renamed or repositioned object / array subtrees are also reported as moved. At most 1000 changes are listed.
- The tree list works with the existing search filter. Click a path on any change other than an addition to return to the current document and locate that node; moved entries locate their old path.
- The other document and display options (including the compare mode) are kept in memory per file and lost on refresh.

### Search (`search`)

- Switch the toolbar find slot to "Filter", or press `Ctrl/Cmd+F`. Supports scope All / Keys / Values / Paths, case sensitivity and regular expressions; invalid regexes are reported.
- The tree keeps matching nodes and their ancestors; the table and diff views are filtered as well. Above 2000 matches the tree stops auto-expanding every matched path; results remain clickable and jumping to one still reveals that path.
- Results appear in the shared dock's "Filter results" tab. The list renders at most the first 200 rows and notes "Showing first 200 of N matches"; click a row to locate it, `Enter` / `Shift+Enter` step through all matches, and `Esc` clears the query. Each row gives the available width to the path first and lets the value shrink-wrap at the right edge; an overlong path only ellipsizes the flexible prefix while the tail keeps the leaf key and nearby array index, so sibling items stay distinguishable. The full path and value of the active match (or the hovered / keyboard-focused row) appear wrapped at the bottom of the results area, and each row also carries the full path as its hover tooltip.
- Query and options are kept in memory per file.

### JSONPath Query (`query`)

- Switch the toolbar find slot to "JSONPath". Supports `$`, `.key`, `['key']`, `*`, array indexes and slices, unions, recursive descent (`..` can be followed directly by filters, indexes, slices, unions or keys) and filter expressions: comparisons (including regex `=~` / `!~`), logical operators, literals, plus `@` for the current node and `$` for the query root (document root in the tree view, current table node in the table view). Set membership via `in` is also available, for example `@.name in ["alpha","beta"]` or `@.name in $.allowed`, with strict value and type comparison. Functions `length` / `count`, `match` / `search`, `value`, and numeric aggregates `sum` / `min` / `max` / `avg` are available as `sum(@.prices)`, `@.tags.length()` or `count(@.tags[*])`; custom functions can also be registered (see [Plugin Development](#plugin-development)).
- The `?` button at the right of the query box opens a syntax & features panel that lists supported syntax and shows examples and edge notes for extended functions. A “Custom functions” section appears only when functions are registered through plugins or `jsonPathFunctions` (see [Limitations](#limitations)).
- Results appear in the shared dock's "Query" tab. Array matches can switch to a table that uses the same column tree as table view: object columns are collapsed by default, expand in place from the header, and the column manager supports search, show/hide, select all / invert and copying column names; expanded columns can be collapsed individually. There is no column cap; only the first 200 rows are shown with a note. Every row can be clicked to locate it. See [Limitations](#limitations) for caps and unsupported syntax.
- Queries also work while a table view (including a drilled-down subtable) is active: `$` is the table node currently shown (the drilled subtable when nested), results appear in the dock below the table, and result paths stay document-root based; clicking a result returns to the tree view at the matched node.
- Copy a normalized JSONPath from the selected node. The "Generate JSONPath" panel lets you choose an operator and enter comparison values: strings / numbers support `>` / `>=` / `<` / `<=` / `==` / `!=` / `in`, and strings also support regex `=~` / `!~` (`/pattern/flags`; a bare pattern is wrapped as `/pattern/`). You can also pick a built-in function: `length` / `sum` / `min` / `max` / `avg` / `value`, or the predicate functions `match` / `search`, applied to scalars inside arrays or to array/object nodes; operators and value inputs follow the function result type (for example `sum(@.scores) > 20`, `length(@.name) == 3`, `match(@.name, /^A/)`, where `match` / `search` accept `/pattern/flags` or a bare pattern). The comparison can switch to a field reference (such as `$.maxPrice`, `@.alias`; `config.allowed` gets a `$.` prefix automatically); `in` uses a multi-line input with one value per line, parsing remaining array values as the same type and comparing strictly. Recursive descendants can be searched (`..[?(...)]`). The return can be the value only, the whole array element, or a custom relative field (such as `sub.x`); invalid syntax shows no preview and disables Apply. Preview before applying the query.
- The query root follows the active view: `$` is the document root in the tree view and the currently shown table node in a table view (including subtables); the query panel states the active root. The query is kept in memory per file.

### Export / Convert (`export`)

The "Export" dropdown provides scope, format and copy / download:

- **Scope**: whole document, selected subtree, JSONPath query results, or the table's current filtered / sorted results (including the current subtable, ignoring the render-row limit).
- **Formats**: pretty or compact JSON, JSONL, NDJSON, YAML; CSV / TSV only for array or table-shaped scopes. Use Type Generation for TypeScript types.
- CSV offers "Flatten nested objects into columns": nested objects become dot-separated columns and object arrays expand into multiple rows. CSV / TSV from a table uses its current filters, sort and column order.
- JSONL / NDJSON writes each array item as one compact JSON line (an empty array produces empty text). Open a `.jsonl` / `.ndjson` file, or manually choose JSONL / NDJSON in "Paste JSON", to parse the lines into a JSON array for the main tree; exporting that as pretty JSON gives back a JSON array. Automatic paste detection tries whole-document JSON first and only tries JSONL after that fails, so choose the format explicitly when line-by-line parsing is required. YAML export is a built-in simplified emitter (double-quoted strings, 2-space indentation); YAML import uses the separate `yaml` dependency and accepts only the JSON-compatible subset above, and does not reuse the simplified export emitter.
- Downloaded files use the document name plus the format extension; if browser download fails it falls back to copying to the clipboard.

### Type Generation (`typegen`)

- "More tools → Type" opens the shared dock's "Type generation" tab. Choose root or selected subtree and output a TypeScript interface or a draft 2020-12 JSON Schema, then copy or download.
- Object arrays merge fields, and fields present in only some samples become optional. `null` is preserved with union types; a non-object root produces a type alias.
- Describes only the current sample shape: no `enum` / `const`, `format` / `pattern` or range constraints. The Schema is not a full business validation ruleset.

### JSON Escape (`escape`)

- "More tools → Escape" opens the shared results dock's "JSON escape" tab with an explicit Escape / Unescape direction. "Include surrounding double quotes" switches between a complete JSON string literal and only the string content.
- Strictly follows JSON string syntax: escaping uses `JSON.stringify`, and unescaping uses standard JSON parsing (supports `\uXXXX` and surrogate pairs; rejects raw line breaks, unescaped quotes and invalid escapes). It converts exactly one layer and does not perform recursive decoding or Java, HTML, URL or SQL escaping.
- With a string node selected, "Use selected string" fills in its decoded value. Results are previewed and copied only and never written back to the document. Empty input is a no-op; a valid empty string `""` explicitly reports an empty result.
- Results longer than 100,000 characters preview only the first 100,000 characters with a truncation notice; "Show full preview" / "Collapse preview" switches between the two. Copy and "Open in main tree" always use the complete result, and changing the input, direction or surrounding-quotes option returns to the capped preview automatically.
- The input box and the result area each scroll inside their own frame, so a long result never pushes the whole results dock taller; drag the resize handle at the top of the results dock to change the shared panel height.
- When the unescaped result is an object or array (valid JSON text), "Open in main tree" temporarily shows it; "Back to original document" at the top restores the original tree without renaming or saving the original document.

### String Decoders (`strings`)

Selecting a string or number analyzes it automatically and shows results in the shared dock's "Value analysis" tab:

- Handles escape sequences, HTML entities, Base64 / Base64URL, Hex, URL encoding, query parameters, Data URIs, JWT, Unix timestamps (seconds / milliseconds / microseconds / nanoseconds) and common ISO dates. JSON inside a decoded value is shown as an embedded tree, with "Open in main tree" to temporarily replace the main tree with that object / array and "Back to original document" at the top to restore the original tree.
- Decoded output is analyzed recursively (up to 3 levels) and duplicates are shown once. Plain text previews are capped at 400 characters; copying gives the full text.
- JWT shows the payload plus `exp` / `iat` / `nbf` information, does not show the header and **does not verify signatures**. String decoders are best-effort identification, not a semantic guarantee.

### JSON Schema Validation (`schema`)

- "More tools → Schema" opens a panel where you can paste a Schema or choose a local `.json` file to validate the current document root.
- The `?` button at the panel's top right opens a syntax and limits panel with supported syntax and workaround examples for common unsupported forms.
- Supports a practical draft-07 / 2020-12 subset: boolean schemas, type / enum, common numeric / string / array / object constraints, composition and conditionals, and local `$ref`.
- Errors can be clicked to locate the tree node; unsupported keywords are listed as warnings. Remote `$ref` errors, as well as `unevaluatedProperties` / `unevaluatedItems` warnings, show the workaround inline next to the message. Remote `$ref`, YAML Schemas and `unevaluatedProperties` / `unevaluatedItems` are not supported; see [Limitations](#limitations) for examples and detailed workarounds.

### Key Info (`key-summary`)

- "More tools → Key info" opens a label list in the bottom result dock: every label appears once (older duplicated labels are folded together) with its hit status: the number of matches when it has hits, `0` when the path is valid but matches nothing, `—` while no path is filled in, or `!` for an invalid JSONPath. Selecting a label shows a read-only result rebuilt from the nodes it matched. Tabs at the top of the detail switch the display: arrays of objects default to a table (columns are the union of fields, missing cells show `—`, nested values show compact JSON), objects default to an expandable JSON tree, and plain text has a text view; the switch applies per label and is remembered. The original document is never modified.
- Table cells and row numbers, JSON tree rows and the text view each have a reveal button that selects and expands the matching node in the main tree above. The aggregated result strips the common path prefix of the matched nodes and compacts array holes; revealing maps those compacted indices back to the original document, and an object matched as a whole is kept as-is. A label with no hits shows "No matches"; an invalid JSONPath marks the label with `!` and lists its errors on the right, and valid results and errors can appear together. Results are evaluated only while the key-info tab is on screen; folding the dock or switching tabs does not evaluate.
- One label may hold several JSONPath expressions (one per line); their matches are merged in order into the same aggregated JSON and a node reached twice is counted once.
- A template is a **structure signature** plus a list of label → JSONPath items. The signature uses the root type and root-level field names and value types (for an array root, the fields of the first non-null element). Loading data automatically applies the template with the same signature; when several templates match, the most recently chosen one wins.
- The top of the panel lists every template as a tab: the one matching the current document is highlighted, while non-matching ones are dimmed, italic and carry an "Unmatched" badge, with a full hover hint. Clicking a tab applies that template; applying one built for another structure shows a notice above the results that they may be incomplete or empty. Without a matching template the dock shows a guide that creates or imports one. Configuration lives in `localStorage`, remembering the manually picked template per file path; other files still auto-match by structure signature.
- The Configure control sits at the right end of the template bar, on the same level as the template tabs and the template menu (it is hidden while there are no templates). It is an icon button: a pencil icon (tooltip "Configure") enters editing, and a check icon (tooltip "Done") leaves it. In edit mode the results area becomes an in-place editor: the label column becomes an editable list (rename, "Add label", "Add from selection", remove), and the right side shows a path editor above the live preview for the selected label (one JSONPath per line; "Add selected node path" appends the currently selected tree node as an absolute JSONPath). Changes apply immediately to the read-only results. The name field at the top renames the template and "Use current structure" re-targets its signature to the current data. Clicking Done returns to the read-only label tabs. The "+" icon on the template bar (tooltip "Add template") opens a menu that creates a template from the current data or imports a template; deleting a template uses the "×" button on the selected tab (with a confirmation). Creating or importing a template opens the editor directly.
- "Import template…" accepts a JSON file: a Zipkin path-query config (a `zipkin_responsePaths` list of `{ name, path, visible }`) becomes a template keyed by its labels, including entries with `visible: false`. `[number]` becomes `[*]`; `(a|b)` alternatives, comma/semicolon field lists and nested bracket paths are expanded into several standard JSONPath lines under the same label (no recursive descent, so same-named nodes elsewhere are not picked up). Zipkin paths are relative to the response `data` node, so they get a `$.data` prefix. A plain `{ name, items: [{ label, path or paths }] }` template JSON is accepted as well. An imported template takes the current data structure signature and is bound to the current file. If a template with that name already exists, a confirmation asks first: OK overwrites it in place, Cancel saves it as a copy such as `Name (2)`.
- Paths are ordinary JSONPath using the existing engine: `$..field` matches a field name at any depth (all occurrences), `['a','b']` / `[0,1]` select several keys or indices, `[*]` is a wildcard, and filters and functions work as usual; `$` is required.

### Browsing Assistance Plugins

| Plugin             | Purpose                                                                                |
| ------------------ | -------------------------------------------------------------------------------------- |
| `copy-value`       | Copy a container's JSON or a scalar value from the row end                             |
| `copy-path`        | Copy the selected node's `$...` path                                                   |
| `locate-source`    | Jump to the selected node's source position when the host provides `onLocateSource`    |
| `shortcuts`        | Keyboard navigation, see below                                                         |
| `expand-controls`  | Expand / collapse all, or expand to levels 1–4                                         |
| `sort-keys`        | Switch display order between original, ascending and descending (does not modify data) |
| `rainbow-brackets` | Color brackets by nesting depth                                                        |

**Tree view keyboard shortcuts**

| Key               | Action                                                                           |
| ----------------- | -------------------------------------------------------------------------------- |
| `↓` / `↑`         | Select the next / previous visible node                                          |
| `Home` / `End`    | Jump to the first / last row                                                     |
| `→`               | Expand a collapsed container, or select the first child of an expanded container |
| `←`               | Collapse an expanded container, or select its parent                             |
| `Enter` / `Space` | Expand / collapse the current container                                          |
| `Ctrl/Cmd + F`    | Focus the filter box (still available in table and diff views)                   |

## Plugin Development

### Local Plugins and `extraPlugins`

- **Local scripts**: add a `.js` file under "More tools → Plugins". The script is stored in the current browser's `localStorage` and runs each time the viewer opens. Scripts have page privileges; only load code you trust.
- **Global registration**: local scripts call `window[globalName].register(feature)`. `feature` is `{ id?, title?, description?, activate(core) }`, and `title` / `description` can be strings or `{ zh, en }`.
- **Built-in additions**: pass the same plugin object through `createJsonTree({ extraPlugins: [feature] })`. Use `excludePlugins: ['source-editor']` to replace a built-in plugin.
- `activate(core)` is called once when enabled. It can return a cleanup function or `{ dispose() }`. If it throws, that plugin's registrations are rolled back and the plugin is disabled; the error is shown in the plugin panel.

```js
import { createJsonTree } from 'json-tree-kit';

const countPlugin = {
  id: 'node-count',
  title: { zh: '节点计数', en: 'Node count' },
  activate(core) {
    return core.toolbar.add({
      id: 'node-count-button',
      label: 'Nodes',
      title: 'Copy node count',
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

Register functions inside `activate(core)` with `core.jsonpath.registerFunction`. They are removed when the plugin is disabled or the viewer is disposed; built-ins cannot be replaced, and async return values raise an error. The same definition map can be supplied with `createJsonTree({ jsonPathFunctions })` and shared by the viewer and all plugins.

```js
const prefixPlugin = {
  id: 'jsonpath-prefix',
  activate(core) {
    core.jsonpath.registerFunction('startsWith', {
      minArgs: 2,
      maxArgs: 2,
      description: { en: 'Prefix match', zh: '前缀匹配' },
      example: 'startsWith(@.name, "A")',
      fn([text, prefix]) {
        return typeof text === 'string' && text.startsWith(prefix);
      },
    });
  },
};
```

`fn(args, context)` receives evaluated arguments (a missing path is `undefined`) and `{ root, current }`. Returning `undefined` marks the result as missing. `core.jsonpath` also provides `evaluate`, `parse`, `listFunctions`, `getRevision` and `subscribe` for refreshing custom UI when registrations change.

### `core` API

| Category          | Members                                                                                                                                                                                                         | Description                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Identity          | `apiVersion`, `version`, `owner`, `storagePrefix`, `prefix`, `classOf(name)`, `React`, `h`                                                                                                                      | `h` is `React.createElement`                                                         |
| Data              | `getText()`, `getTree()`, `openJson(input, { label? })`, `getSelectedNode()`, `getSelectedPath()`, `getVisibleNodeIds()`, `isNodeOpen(id)`                                                                      | `getTree()` returns `{ nodes, rootId }`; `openJson` accepts object / array JSON only |
| JSONPath          | `jsonpath.evaluate(root, expr, options?)`, `jsonpath.parse(expr)`, `jsonpath.registerFunction(name, definition)`, `jsonpath.listFunctions()`, `jsonpath.getRevision()`, `jsonpath.subscribe(fn)`                | Registered functions and subscriptions are removed with the plugin                   |
| Selection / views | `selectNode(id, focus?)`, `selectPath(path)`, `toggleNode(id)`, `enterView(viewId, targetNodeId?)`, `setFindMode('search' \| 'query')`, `refreshTree()`, `expandAll()`, `collapseAll()`, `expandToLevel(level)` | Change selection, expansion and views; `setFindMode` switches the shared find slot   |
| Interaction       | `copy(value)`, `scrollToTop()`, `canLocateSource()`, `locateSource()`, `onSelection(handler)`, `translate(key)`, `reportError(error)`                                                                           | `copy` returns success; `onSelection` returns an unsubscribe function                |
| State             | `getStorageKey()`, `getPluginStorageKey(name)`, `getSavedState()`, `patchState(patch)`                                                                                                                          | Per-file in-memory state; `getStorageKey` is the expansion-state key                 |
| Results dock      | `results.add(entry)`, `activate(id)`, `collapse()`, `expand()`, `toggle()`, `setHeight(px \| null)`, `reconcile(ids?)`, `getState()`, `subscribe(fn)`, `getEntries()`                                           | `activate` activates and expands; height is limited to 96–900px                      |

**Extension points**: register with `core.<point>.add(item)`, which returns an unregister function. See [`types/api.d.ts`](types/api.d.ts) for all fields.

| Extension point         | Purpose and main fields                                                                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toolbar` / `footer`    | Toolbar or footer buttons: `id`, `label`, `icon`, `title`, `onClick`, `render`, `when`; `toolbar` also supports `group`, `order`, `collapsible`                             |
| `rowActions` / `panels` | Tree row-end actions / on-demand panels below the toolbar: `id`, `render`, `when`                                                                                           |
| `results`               | Shared results dock pages: `id`, `title`, `order`, `default`, `render(context)`; switching tabs keeps page state                                                            |
| `viewModes` / `modes`   | Full-screen views in the unified view switcher: `id`, `label`, `title`, `icon`, `order`, `available`, `unavailableReason`, `render(context)`                                |
| `keybindings`           | Shortcuts: `id`, `key`, `ctrl`, `alt`, `shift`, `handler(core, event)`; `ctrl` matches both Ctrl and Cmd                                                                    |
| `treeTransforms`        | `add(tree => tree)` transforms the tree model before rendering                                                                                                              |
| `styles` / `locale`     | `styles.add(css)` injects scoped styles; `locale.add({ en, zh })` adds or overrides strings                                                                                 |
| `filters` / `filter`    | `filters.add({ matches, activeId?, emptyText?, ... })` contributes an intersection filter; `filter.set(filter \| null)` / `clear()` / `resetOpen()` is a single-slot filter |

View and toolbar buttons without an `icon` keep their text label in compact layouts.

`app.pluginStore` (or `createPluginStore()`) exposes plugin state and add / remove / enable / disable methods for custom hosts.

## Persistence

Stored in `localStorage` (keys begin with `storageKeyPrefix`): expansion state, built-in plugin toggles, local plugin scripts, key-summary configuration and templates, and table column order / pinned columns / widths / hidden columns / expanded objects when "Remember column layout" is checked.

In memory only and lost on refresh: selected node, scroll position, current view, search query and options, JSONPath query, diff content and options, Schema text, theme and manual locale. Document source is not saved automatically; hosts should persist it in `onChange`.

## Relationship to the DSH Adapter Package

This package is the host-agnostic viewer and plugin kernel and contains no DSH dependencies. DeepSeek Harness sidebar integration lives in the separate [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview) repository, which registers the sidebar and paste tab and injects the host editor through `extraPlugins`.

## Limitations

- Format is chosen from the `path` extension: `.jsonc` / `.json5` are tolerant, `.jsonl` / `.ndjson` are line-delimited, `.yaml` / `.yml` use the safe YAML → JSON subset, and everything else uses strict JSON (including the strict / tolerant distinction between `.json` and `.jsonc` / `.json5`, and line delimiting for `.jsonl` / `.ndjson`). The format chosen while pasting becomes the temporary extension. `bytes` supports UTF-8 only.
- YAML import is not a full YAML 1.1 / 1.2 implementation: to guarantee lossless representation as JSON it rejects aliases, anchors, merge keys, explicit or implicit non-JSON tags, timestamps, binary data, non-finite numbers, duplicate keys, non-string keys and multiple documents, and it does not preserve comments, style or formatting. Ordinary unquoted scalars follow YAML core schema resolution (for example `yes` is a string and `0x10` is a number), and numbers outside the safe integer range keep JavaScript `Number` precision. YAML export is a separate simplified output implementation and does not emit all structures accepted by import.
- Parsing, tree building and table sorting / filtering happen in memory without streaming. Virtual scrolling only optimizes rendering; very large or deeply nested documents can still be slow or memory-heavy.
- Only Chinese and English are built in; other language tags fall back to English.
- The built-in source editor is a plain textarea without syntax highlighting; saving to disk is up to the host.
- JSONPath supports `$`, `.key`, `['key']`, `*`, array indexes and slices, unions, `..` recursive descent, and filter expressions with comparisons (`==`, `!=`, `<`, `<=`, `>`, `>=`, `=~`, `!~`), logical operators (`&&`, `||`, `!`), parentheses and literals (plus extensions such as `in`, listed below):
  - **Regex operators**: `=~` matches and `!~` does not; the right-hand side is `/pattern/flags` or a string. Flags `i`, `m`, `s`, `u` are supported; `g` / `y` raise an error. Only string values can match; `match` is a whole-string match and `search` finds a substring, e.g. `$..book[?(@.title =~ /^A/)]`.
  - **Set membership (extension)**: `@.name in ["alpha","beta"]`, `@.name in $.allowed`, `@.id in @.tags`. A missing left side does not match. The right side must be an array: an array literal accepts only strings, numbers, booleans and `null` (no objects, arrays or expressions inside), while a referenced right side is evaluated during filtering and errors immediately if missing or not an array. Comparison is strict on value and type (`1` does not equal `"1"`); array and object elements compare recursively by content, so `@.tags in $.sets` works. Use `!(@.name in [...])` for "not in the set".
  - **Functions**: `length` returns the length of a string (counted in Unicode characters), array or plain object. `count(@.tags[*])` is the standard JSONPath node count: it returns the number of nodes selected by a query starting with `@` or `$`, keeping duplicates and bypassing the display result cap. `match(@.name, /^A.*/)` matches the whole string, `search(@.name, /Ada/)` matches a substring; method forms `@.name.match(...)` and `@.tags.length()` also work. `value(x)` returns its argument unchanged, and a missing path stays missing; `==` / `!=` compare arrays and objects structurally. `sum` / `min` / `max` / `avg` accept numbers, numeric arrays (including nested arrays), or several numeric arguments; `sum` returns 0 for an empty array, while the other aggregates are missing for an empty array or any non-numeric input. For custom functions see [Plugin Development](#plugin-development) and `jsonPathFunctions`. Unknown functions (including the removed `size`), wrong argument counts, async return values and invalid regexes raise an error.
  - **`$` root references inside filters**: `$..book[?(@.price < $.maxPrice)]`. Paths may use `.key`, `['key']`, `[0]` and so on, and can appear in comparisons, logical expressions and function arguments.
  - **Filters / slices / indexes / unions directly after recursive descent**: `$..[?(@.price < 10)]`, `$..[0]`, `$..[0:2]`, `$..[0,2]`, `$..['a','b']`. Recursion applies the selector to the current node itself first, then to every descendant in pre-order, so arrays / objects and their children can both be returned (for example `$..[0]` returns the first item of the root array and the first item of every nested array).
  - `===`, arithmetic, extra built-ins such as date functions, and arbitrary script expressions are not supported; custom functions are available only through `jsonPathFunctions` or the plugin `core.jsonpath` API described above.
  - Limits are 2000 results / 50000 visits; the result list shows at most 200 entries. The query table likewise shows only the first 200 rows with a note, but does not cap columns (wide tables can hide columns through the manager, whose list loads on demand).
- JSON diff in text mode is line-based: when either side exceeds 1500 lines, "Full range" falls back to differences only; patches over 3000 lines are not rendered in detail. Tree mode lists at most 1000 changes and falls back to index pairing for very large arrays.
- Schema validation is a built-in simplified implementation supporting boolean schemas, type / enum, common numeric / string / array / object constraints, composition and conditionals, and local `$ref`. Known limits and their workarounds:
  - **Remote `$ref`**: `{"$ref": "https://example.com/user.json"}` or `{"$ref": "common.json#/definitions/address"}` requires network access or another file, and validation reports `cannot resolve reference`. Copy the definition into `$defs` (or `definitions`) of the same Schema and reference it locally as `#/$defs/name`.
  - **`unevaluatedProperties` / `unevaluatedItems`**: listed as unknown-keyword warnings and ignored. Unlike `additionalProperties`, they also count fields already validated by `allOf` / `if` / `$ref`: for example `{"allOf": [{"properties": {"name": {"type": "string"}}}], "unevaluatedProperties": false}` should allow only `name`, but the current implementation will not reject extra fields. Merge the rules into one object schema and use `properties` + `additionalProperties: false` to forbid extra fields (arrays: `prefixItems` + `items: false`). `additionalProperties` only sees fields declared in the same schema object; fields defined by other `allOf` branches count as extra fields to it, so do not put it only in one branch.
  - Only JSON Schema is accepted; YAML Schemas are not supported.
- Validation reports at most 200 errors and 50 unknown-keyword warnings. CSV / TSV, YAML export and type generation are also built-in simplified implementations; YAML import uses the `yaml` package but accepts only the JSON-compatible subset described here.
- Local plugin scripts and `extraPlugins` run with page privileges; only load trusted code.
- ESM / CJS needs React 19 from the host; only the IIFE is a zero-dependency single file.

## Development and Verification

```bash
pnpm install
pnpm run build         # rebuild unminified and minified dist bundles plus sourcemaps
pnpm test              # Node unit / component / contract tests (279 tests)
pnpm run test:browser  # Playwright browser smoke, axe accessibility and demo checks (5 tests)
pnpm run test:coverage # coverage thresholds: lines 85 / branches 75 / functions 80
pnpm run lint          # ESLint
pnpm run format:check  # Prettier check (pnpm run format rewrites files)
pnpm run pack:smoke    # smoke the npm tarball entry points and type declarations
pnpm run verify        # build, licenses, docs, lint, format, coverage tests and pack smoke
pnpm run licenses      # regenerate THIRD-PARTY-LICENSES.md after dependency changes
```

After changing `src/` or `plugins/`, rebuild and run `pnpm run verify`; there are currently 288 tests (282 Node tests and 6 real-browser smoke / demo tests). [`scripts/build.mjs`](scripts/build.mjs) emits minified `json-tree-kit.esm.min.js`, `json-tree-kit.min.cjs` and `json-tree-kit.iife.min.js` (with linked `.map` files) as the published entry points, alongside unminified debug builds `json-tree-kit.esm.js`, `json-tree-kit.cjs` and `json-tree-kit.iife.js`. Third-party license texts are collected in [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md). The `files` whitelist in `package.json` controls what is published to npm.
