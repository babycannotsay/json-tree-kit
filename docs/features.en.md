> Back to [README](../README.en.md) · [Plugin development](plugins.en.md) · [Limitations](limitations.en.md) · [简体中文](features.md)

# Built-in Features

All 18 plugins are enabled by default and can be turned off under "More tools → Plugins".

### Tree View (core)

**Purpose**: The default view. Expand JSON by level, fold what you do not care about, and jump from a node back to its original text.

- Parses by `path` extension: `.json` strictly, `.jsonc` / `.json5` tolerantly, `.jsonl` / `.ndjson` per line, `.yaml` / `.yml` using the safe subset; failures show a message plus line / column. Virtual scrolling, type coloring, indentation guides and closing-bracket lines; the root is expanded by default, and the first level is expanded when there are no more than 400 nodes; the footer shows node count, size and version.
- Objects / arrays in value decoding or JSON escape results can be opened with "Open in main tree" to switch temporarily; "Back to original document" at the top restores it, and "Locate source" is disabled in a temporary document.

### Source Editing (`source-editor`)

**Purpose**: Edit the whole JSON as text for small changes; saving is left to the host application.

- Switch the unified view to "Source"; edits update the tree live and fire `onChange`, while the host handles saving. The default is a textarea without syntax highlighting; the host can provide `TextEditor` or replace the plugin with the same id via `extraPlugins`.

### Table View (`table-view`)

**Purpose**: When the JSON is mostly a group of similarly shaped objects (orders, users and so on), view it as a table, sort it and adjust columns instead of expanding level by level.

- Available for a selected non-empty object array (otherwise falling back to the root). Nested objects collapse into dotted columns by default; click a header or ▸ to expand child columns in place (no depth or column limit). Scalar column headers or sort buttons cycle ascending / descending / original order; the header funnel filters by column; supports pinned columns, drag or `Alt+←/→` reordering, and column resizing.
- The "Columns" menu supports search, show / hide, expand / collapse and copying the full column name; "Remember column layout" optionally saves column settings per file (sorting and filtering are not persisted). Renders the first 200 rows by default and loads more on demand; clicking a row number copies the whole row JSON and object-array cells can drill down. Export can capture all rows after the current filter and sort.

### JSON Diff (`diff`)

**Purpose**: Put a second JSON beside the current one and use the text or tree view to find added, removed or changed fields.

- Paste, drop or choose another JSON on the right. Text mode is a git-style line diff supporting side-by-side, differences only, ignoring key order and copying a unified patch; tree mode ignores key order (objects by key, arrays by LCS) and lists added / removed / modified / moved nodes by JSON path, up to 1000 changes, with click-to-locate in the current document. The other text and options are kept in memory only.

### Search (`search`)

**Purpose**: Find content across the whole document by keyword or regex when you already know what to look for, then jump straight to matching nodes.

- Toolbar "Filter" or `Ctrl/Cmd+F`; scope supports all / keys / values / paths, case sensitivity and regex. Matching nodes and their ancestors are kept, and table / diff views filter in sync. The results area shows the first 200 entries with the total count, supports click-to-locate, `Enter` / `Shift+Enter` stepping and `Esc` to clear; search text and options are kept in memory per file.

### JSONPath Query (`query`)

**Purpose**: Filter nodes or values with a JSONPath expression. View the results as a tree or table in the shared dock, and copy or export them on their own.

- Supports `$`, `.key` / `['key']`, `*`, indices, slices, unions, recursive `..`, filter expressions (comparisons, `=~` / `!~`, logical operators, parentheses, `@` / `$`), plus `in`, `length` / `count` / `match` / `search` / `value` / `sum` / `min` / `max` / `avg` and custom functions; see the `?` beside the input and [Limitations](limitations.en.md#limitations).
- Results appear in the shared area; array matches can switch to a table (column tree, in-place expansion, column search / show / hide, first 200 rows only). Tables and drilled-down subtables also support querying, where `$` means the current table node; clicking switches back to tree view to locate and shows the query root. The "Generate JSONPath" panel combines operators, functions and values with a preview. The footer "Copy path" comes from the built-in `copy-path` plugin; the query plugin no longer adds a duplicate "Copy JSONPath". Evaluation runs about 140 ms after typing pauses, so the input itself stays responsive; clearing takes effect immediately. Results over 50,000 nodes are shown as a preview of the first 100,000 characters instead of an interactive tree (copy / export still covers all matches).
- The result header actions include a "Merge results" toggle next to the Tree / Table view switch, off by default, which lists the standard JSONPath raw matches `[{ path, value }, ...]`. Turning it on rebuilds the matched nodes into the merged JSON under their smallest common ancestor by path (the same aggregation and locate rules as Field watchlist, with the common prefix shown as the merged root in the query scope row), and switches the table view to a record table of the merged value (objects → field/value rows, arrays of objects → one row each, arrays → a single value column). Merging is a presentation-layer projection: duplicate matches merge, sparse array indexes are compacted, and a matched object node is shown whole; the match count still counts leaf matches. Mixed arrays that have no table shape remain JSON-only.
- The "Copy / Export" button in the result header opens a popover with the format selector, CSV flatten option and the "Copy" and "Export" actions; the payload follows the merge toggle: off copies/exports all evaluated matches as `[{ path, value }, ...]` (document-root paths, order and duplicates preserved); on copies/exports only the merged JSON value itself (no prefix wrapper). Formats are JSON (formatted / minified), JSONL, NDJSON and YAML; CSV / TSV are available when the current output is an array, CSV can flatten nested objects, and non-array merged values disable CSV / TSV and fall back to formatted JSON. Copy and export cover all evaluated matches (up to the evaluator limits) while the on-screen list still renders the first 200; above 200 the popover shows the total, and an evaluator result limit adds an incomplete-data warning. Download file names are `name.query.*` / `name.merged.*`, download failures fall back to copying, and copy/export are disabled without matches. Query results are no longer a scope in the Export menu.

### Export / Convert (`export`)

**Purpose**: Take the whole document, a selected subtree or the table's current results out in another format (JSON, JSONL, YAML, CSV / TSV and more).

- "Export" takes a scope (whole document, selected subtree, or the table's current filter / sort results) and formats it as pretty or compact JSON, JSONL, NDJSON or YAML; arrays and table scopes also support CSV / TSV (CSV can flatten nested objects). JSONPath query results are copied or exported from the query result panel instead. The file name gets the scope's name plus the extension, and download failures fall back to copying. JSONL writes one compact JSON line per item (an empty array produces empty text); `.jsonl` / `.ndjson` parse per line into an array; paste auto-detection tries whole-document JSON first, then JSONL. YAML export is a simplified writer (double quotes, 2-space indentation).

### Type Generation (`typegen`)

**Purpose**: Turn the current JSON or selected subtree into a TypeScript type or draft JSON Schema instead of hand-copying an interface from the data.

- "Types" generates TypeScript or draft 2020-12 JSON Schema for the root or selected subtree, with copy / download. Object arrays merge by field, marking fields present in only some samples as optional; `null` is preserved as a union, non-object roots produce a type alias, and enums, format or numeric range constraints are not generated.

### JSON Escape (`escape`)

**Purpose**: Add or remove the quotes and escapes a JSON string needs for a piece of plain text. The result is for viewing or copying only and never changes the original document.

- "Escape" supports escape / unescape and whether to include surrounding double quotes, following strict JSON string syntax (including `\uXXXX` and surrogate pairs). It converts one layer only, never recursively, and does not do Java / HTML / URL / SQL escaping. A selected string can be used via "Use selected string"; results are read-only and never written back. Results over 100,000 characters default to a truncated preview that can be expanded, while copy and "Open in main tree" always use the full result.

### String Decoders (`strings`)

**Purpose**: Select a string or number to see whether it carries an encoded or readable value (Base64, URLs, JWTs, HTML entities, timestamps and more); decoded JSON can also be opened for inspection.

- Selecting a string or number automatically detects escape sequences, HTML entities, Base64 / Base64URL, Hex, URL / query parameters, Data URIs, JWTs, Unix timestamps (seconds through nanoseconds) and common ISO dates; decodable JSON appears as an embedded tree. Results are decoded recursively up to 3 layers and deduplicated; plain text previews cap at 400 characters. JWTs show only the payload plus `exp` / `iat` / `nbf`, never the header, and signatures are not verified. Detection is best-effort and does not guarantee meaning.

### JSON Schema Validation (`schema`)

**Purpose**: Check the current JSON against a JSON Schema you already have; click an error to locate the tree node.

- "Schema" validates the root value against a pasted or locally chosen `.json` Schema, and errors are clickable to locate the tree node. Supports a draft-07 / 2020-12 subset (boolean schemas, types / enums, common constraints, composition and conditionals, local `$ref`); remote `$ref` errors and unsupported keywords such as `unevaluated*` are listed as warnings with an alternative in place. JSON Schema only; YAML Schema is unsupported.

### Field watchlist (`key-summary`)

**Purpose**: A **watched-fields board** for JSON you open again and again with the same shape. Save fields you care about (order ID, status, amount) and their paths as a template; the next matching document lists those values automatically and links back to the original nodes. It extracts fixed fields — it is not an AI summary and does not decide on its own what matters. The visible name is "Field watchlist"; the plugin ID and existing storage keys remain `key-summary`.

- The Field watchlist panel centers on "template = structure signature + label → one or more JSONPaths". The signature covers the root type, root field names and value types (for an array, fields of the first non-empty element). Data loading applies matching templates automatically, preferring the most recently manually selected one when several match; non-matching templates are dimmed and tagged "No match". Templates can be created and imported at the top, and the pencil enters in-place editing (add / remove / rename labels, edit paths, refresh the signature from the current structure); configuration and the per-file manual selection are saved in `localStorage`.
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

## Persistence

- Stored in `localStorage` (keys carry `storageKeyPrefix`): expansion state, built-in plugin switches, local plugin scripts, Field watchlist configuration and templates, and column settings when "Remember column layout" is checked.
- In memory only, lost on refresh: selected node, scroll position, current view, search and JSONPath queries, diff content and options, Schema text, theme and manual locale. Source code is never saved automatically; the host should persist it in `onChange`.
