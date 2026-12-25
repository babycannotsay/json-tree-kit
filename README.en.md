English | [简体中文](https://github.com/babycannotsay/json-tree-kit/blob/main/README.md)

# json-tree-kit

**See any JSON clearly — and query it without leaving the page.**

[`json-tree-kit`](https://www.npmjs.com/package/json-tree-kit) is an embeddable viewer for JSON, JSONC, JSON5, JSONL and YAML in any web page: tree, table, source and diff views, plus search, JSONPath, export, type generation and Schema validation out of the box. It is also the engine behind [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview), the DeepSeek Harness sidebar preview plugin.

[![npm version](https://img.shields.io/npm/v/json-tree-kit.svg)](https://www.npmjs.com/package/json-tree-kit) [![CI](https://github.com/babycannotsay/json-tree-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/babycannotsay/json-tree-kit/actions/workflows/ci.yml) [![MIT License](https://img.shields.io/npm/l/json-tree-kit.svg)](https://github.com/babycannotsay/json-tree-kit/blob/main/LICENSE)

**[Try the live demo](https://babycannotsay.github.io/json-tree-kit/demo/)** · **[Share feedback or a bug](https://github.com/babycannotsay/json-tree-kit/issues/new/choose)** · [Source](https://github.com/babycannotsay/json-tree-kit)

![json-tree-kit tree view](https://raw.githubusercontent.com/babycannotsay/json-tree-kit/main/.github/assets/readme-tree.png)

## Pick your path

### 1. I just want to preview JSON files in DeepSeek Harness

No code needed — install the [dsh-json-tree-preview](https://github.com/babycannotsay/dsh-json-tree-preview) plugin once:

```bash
npm install -g dsh-json-tree-preview
# or search for / install dsh-json-tree-preview in the DSH plugin manager
```

Enable it in the plugin manager and refresh the GUI, then open any `.json` / `.jsonc` / `.json5` / `.jsonl` / `.ndjson` file in the right sidebar. It renders as a collapsible tree with search, JSONPath and a table view, and opens JSON files larger than 5 MiB too.

> **Didn't work, or felt awkward?** Please [tell us](https://github.com/babycannotsay/json-tree-kit/issues/new/choose) — even "the panel was blank after opening a file" helps. Not sure whether it is the plugin or the viewer? Just post it here.

### 2. Show me what it looks like first

Open the [live demo](https://babycannotsay.github.io/json-tree-kit/demo/) and load a local JSON file, paste some text, or pick a built-in sample. It runs entirely in your browser; nothing is uploaded.

### 3. I want to embed it in my own page or app

```bash
npm install json-tree-kit
```

```jsx
import { createJsonTree } from 'json-tree-kit';
// The host provides React 19; for zero setup, use the IIFE single file that bundles React
const app = createJsonTree({ locale: 'en', theme: 'auto' });
const Preview = ({ text, path, onChange }) => <app.JsonTreeView text={text} path={path} onChange={onChange} />;
```

Or drop in the IIFE with one `<script>`:

```html
<div id="viewer" style="height: 600px"></div>
<script src="./dist/json-tree-kit.iife.min.js"></script>
<script>
  const app = window.JsonTreeKit.createJsonTree({ locale: 'auto', theme: 'auto' });
  app.mount('#viewer', { text: '{"hello": ["world", 42]}', path: 'demo.json' });
</script>
```

More examples and options are in the [API reference](#api) below and [`examples/demo.html`](https://github.com/babycannotsay/json-tree-kit/blob/main/examples/demo.html).

## What it can do

| Table view (array of objects)                                                                                     | JSONPath query with the shared result dock                                                                               |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| ![Table view](https://raw.githubusercontent.com/babycannotsay/json-tree-kit/main/.github/assets/readme-table.png) | ![JSONPath query](https://raw.githubusercontent.com/babycannotsay/json-tree-kit/main/.github/assets/readme-jsonpath.png) |

- **Four views**: tree (virtual scrolling, collapsible, read-only), source editor, table for arrays of objects, and text / tree-level diff against another document.
- **Search and locate**: global filter, JSONPath queries (filters, functions, custom functions); results appear in a shared dock as a tree or table, can be copied or exported, and link back to the main tree.
- **More than viewing**: export / convert (JSON, JSONL, YAML, CSV / TSV), TypeScript type and JSON Schema generation, JSON Schema validation, string decoders (Base64, URL, JWT and more), Key Info (a watched-fields board), local and custom plugins.
- **18 built-in plugins** that can each be switched off. Before adopting it, skim the [full feature list](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/features.en.md) and the [known limitations](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/limitations.en.md).

### What the 5 small tools actually do

- **Key Info (a watched-fields board)**: Not an automatic summary. For API responses or logs you keep opening with the same shape, save each field you care about — order ID, status, amount — as a label plus JSONPath. The next matching JSON lists those values automatically and links back to the original nodes. Importing templates is supported too.
- **Type generation**: Turn the current JSON or selected subtree into a TypeScript type or draft JSON Schema instead of hand-copying an interface from the data.
- **Schema validation**: Check the current JSON against a JSON Schema you already have; clicking an error locates the tree node.
- **Value decoding**: Select a string or number to detect and decode embedded Base64, URLs, JWTs, HTML entities, Unix timestamps and more. Decoded JSON can be opened as a tree.
- **JSON escaping**: Add or remove the quotes and escapes a JSON string needs (such as `\n` or `\"`). The result is read-only and never edits the original document.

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

`dist/json-tree-kit.esm.js` and `dist/json-tree-kit.cjs` share these exports (on the IIFE they are `window.JsonTreeKit.*`); full signatures are in [`types/api.d.ts`](https://github.com/babycannotsay/json-tree-kit/blob/main/types/api.d.ts):

- Entry: `createJsonTree` (default export), `createPluginStore`, `createViewSession`
- Parsing, paste and tree: `parseDocument(text, tolerant?)`, `parseJsonl(text, tolerant?)`, `parseYaml(text)`, `isStructuredYaml(text)`, `PASTE_FORMATS`, `detectPasteFormat(text, preferred?)`, `createPastedEntry(text, format)`, `pastePath(entry)`, `buildTree`, `computeRows`, `defaultExpanded`, `nodePath`, `findNodeByPath`
- Types and escaping: `inferType`, `mergeTypes`, `generateTypeScript`, `generateJsonSchema`, `escapeJsonString(value, options?)`, `unescapeJsonString(value, options?)`
- JSONPath and other: `createJsonPathFunctionRegistry(initialFunctions?)`, `evaluateJsonPath(root, expression, options?)`, `parseQueryAst(expression, options?)`, `CSS`, `EN`, `ZH`, `PLUGIN_NAMES`, `setLocaleService`, `resolveText`, `VERSION`, `API_VERSION`, `DEF_ID`, `NS`, `EXTENSIONS`

## Feedback and support

A report from a real use matters more to this project than a star:

- **Something is broken** → pick "报告问题 / Bug report" in the [issue forms](https://github.com/babycannotsay/json-tree-kit/issues/new/choose). Attach a minimal, redacted JSON sample and the steps if you can; the `json-tree-kit` version is shown in the status bar at the bottom of the viewer.
- **Tell us how it felt** → pick "使用反馈 / Usage feedback". Even "it opened, but I couldn't find search" or "I installed it and nothing happened" takes two minutes and helps decide what to fix next.
- **You want a feature** → pick "功能建议 / Feature request". Describe the situation you are stuck in; you do not need a finished design.
- **Not sure if it is a bug** → drop by [Discussions](https://github.com/babycannotsay/json-tree-kit/discussions).

Every submission is read; reproducible issues are fixed first, with progress updates in the issue.

## Documentation

| Document                                                                                                                                                                                                   | Contents                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [Features](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/features.en.md) · [简体中文](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/features.md)                           | Behaviour of the 18 built-in plugins, persistence scope                   |
| [Plugin development](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/plugins.en.md) · [简体中文](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/plugins.md)                   | Plugin lifecycle, extension points, `core` API, custom JSONPath functions |
| [Limitations](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/limitations.en.md) · [简体中文](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/limitations.md)                  | Boundaries for formats, performance, JSONPath and Schema                  |
| [Development and verification](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/development.en.md) · [简体中文](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/development.md) | Local builds, tests and coverage thresholds                               |
| [Publishing to npm](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/release.en.md) · [简体中文](https://github.com/babycannotsay/json-tree-kit/blob/main/docs/release.md)                    | Maintainer release flow                                                   |
| [中文 README](https://github.com/babycannotsay/json-tree-kit/blob/main/README.md)                                                                                                                          | 中文概览                                                                  |

## Version and license

- Version `0.1.8`, plugin API version `API_VERSION = 3`
- Styles are injected with the components via `<style>`, with no separate CSS file; ESM / CJS expect the host to provide React 19, while the IIFE bundles React
- Complete type declarations are in [`types/api.d.ts`](https://github.com/babycannotsay/json-tree-kit/blob/main/types/api.d.ts); released under the [MIT license](https://github.com/babycannotsay/json-tree-kit/blob/main/LICENSE)

If it saves you some time, a Star on [GitHub](https://github.com/babycannotsay/json-tree-kit) helps more people wrestling with JSON find it.
