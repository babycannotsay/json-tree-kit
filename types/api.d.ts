/**
 * Public type declarations for json-tree-kit 0.1.5.
 *
 * The package ships framework-neutral declarations: no dependency on
 * `@types/react` is required. Components are typed as callable components
 * returning an opaque render value, so they work with React's JSX typing
 * when React is installed in the host project.
 */

/** Documented theme modes; any other value passed to `setTheme` falls back to `auto` at runtime. */
export type JsonTreeTheme = 'light' | 'dark' | 'auto';

/** Locale names accepted by the bundled UI. Any BCP 47 tag string is also accepted. */
export type JsonTreeLocale = 'zh' | 'en' | 'auto' | (string & {});

export type JsonTreeNodeKind = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';

/** A mounted content payload. `bytes` is decoded as UTF-8 by the viewer. */
export type JsonTreeContent =
  | string
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'bytes'; readonly data: ArrayBuffer | ArrayBufferView };

/** Host-provided identity for one viewer instance, used to scope persisted UI state. */
export interface JsonTreeScope {
  sessionId?: string;
  path?: string;
  [key: string]: unknown;
}

export interface JsonTreeViewProps {
  /** Raw document text. Takes precedence over `content`. */
  text?: string;
  /** Text or binary content rendered by the viewer. */
  content?: JsonTreeContent | null;
  /** File name or path; controls JSONC/JSON5/JSONL tolerance and view state. */
  path?: string;
  /** Host scope used to key per-tab UI state. */
  scope?: JsonTreeScope;
  /** Callback invoked when the built-in source editor saves text. */
  onChange?: (text: string) => void;
  /** Host reload callback, forwarded to plugins. */
  onReload?: () => void;
  /** Number of bytes to show in the status bar when it cannot be inferred from `content`. */
  size?: number;
  /** Last-modified timestamp supplied by the host. */
  mtimeMs?: number;
  /** Hide the built-in "Paste JSON" toolbar action and its dialog. */
  hidePaste?: boolean;
  /** Notified when a tree node is mapped to a source location. Line/column start at 1; offset is 0-based. */
  onLocateSource?: (line: number, column: number, offset: number) => void;
}

/**
 * Props for the embeddable tree body. The plugin-host fields exist for host
 * adapters and plugin authors; application code normally only needs
 * `JsonTreeViewProps`.
 */
export interface JsonTreeBodyProps extends Omit<JsonTreeViewProps, 'content'> {
  content?: JsonTreeContent | null;
  hidden?: boolean;
  hidePluginUi?: boolean;
  styleOwnedByParent?: boolean;
  /** Translator override; defaults to the package i18n resolver. */
  t?: (key: string) => string;
  /** Host plugin integration state. */
  pluginHost?: unknown;
  /** Mutable ref shared with the host plugin integration. */
  pluginLiveRef?: { current: unknown };
}

export type JsonTreeComponent<P = {}> = (props: P) => any;
export type JsonTreeCreateElement = (type: any, props?: any, ...children: any[]) => any;

/** Minimal structural surface of React supplied to plugin `activate(core)`. */
export interface JsonTreeReactLike {
  createElement: JsonTreeCreateElement;
  [name: string]: any;
}

export interface JsonTreeNode {
  id: number;
  key: string | number;
  depth: number;
  parentId: number;
  inArray: boolean;
  kind: JsonTreeNodeKind;
  value: unknown;
  childIds: number[] | null;
  childCount: number;
  preview: string;
}

export interface JsonTreeModel {
  nodes: JsonTreeNode[];
  rootId: number;
}

export interface JsonTreeCloseRow {
  id: string;
  isClose: true;
  closeOf: JsonTreeNode;
  depth: number;
  comma: boolean;
}

export type JsonTreeRow = (JsonTreeNode & { isClose?: never; closeOf?: never; comma?: never }) | JsonTreeCloseRow;

export interface JsonTreeLocation {
  line: number;
  column: number;
}

export type JsonTreeParseResult<T> =
  | { ok: true; value: T }
  | {
      ok: false;
      message: string;
      at: JsonTreeLocation | null;
      /** 0-based character offset, or -1 when no position is available. */
      position: number;
    };

/** Dictionary shape accepted by `core.locale.add`, keyed by locale then message key. */
export type JsonTreeLocaleMessages = Record<string, Record<string, string>>;

export interface JsonTreeLocaleService {
  getLocale?: () => { active?: string | null; [key: string]: unknown } | null | undefined;
}

export interface JsonTreeSelectionSnapshot {
  tree: JsonTreeModel | null;
  node: JsonTreeNode | null;
  path: string | null;
  selected: number;
  text: string | null;
}

export interface JsonTreePluginFilter {
  matches: ReadonlySet<number> | readonly number[];
  activeId?: number | null;
  emptyText?: string;
  needle?: string;
  caseSensitive?: boolean;
  useRegex?: boolean;
  onReveal?: (...args: any[]) => unknown;
}

/** Render context passed to toolbar, panel, mode and row-action features. */
export interface JsonTreePluginContext {
  core: JsonTreePluginCore;
  node?: JsonTreeNode;
  t?: (key: string) => string;
  [key: string]: unknown;
}

/** An item registered through `core.toolbar`, `core.rowActions`, `core.panels`, etc. */
export interface JsonTreePluginItem {
  id?: string;
  key?: string;
  render?: (context: JsonTreePluginContext) => unknown;
  available?: (core: JsonTreePluginCore) => boolean;
  /** Shown in the tooltip of a disabled view entry registered through `viewModes` / `modes`. */
  unavailableReason?: string | ((context: JsonTreePluginContext) => string);
  /** Lower values are placed first in toolbar/view/mode lists; defaults to plugin registration order. */
  order?: number;
  /** Toolbar placement: `find` (search field), `tree`, `actions`, `more`, or `custom`. Unknown values fall back to `custom`. */
  group?: 'find' | 'tree' | 'actions' | 'more' | 'custom' | string;
  /** When false, a toolbar item stays visible instead of moving into the More menu on narrow viewports. Defaults to true. */
  collapsible?: boolean;
  /** View-mode ids in which a panel is also rendered (for example `['table']`). */
  views?: readonly string[];
  [key: string]: unknown;
}

export interface JsonTreePluginRegistry<T = JsonTreePluginItem> {
  add(item: T): () => void;
}

export interface JsonTreeResultEntry extends JsonTreePluginItem {
  id?: string;
  /** Lower values appear first in the result dock; defaults to 0. */
  order?: number;
  /** Preferred pane while no pane has been explicitly activated. */
  default?: boolean;
  title?: string | ((context: JsonTreePluginContext) => string);
  label?: string;
}

export interface JsonTreeResultRegistry extends JsonTreePluginRegistry<JsonTreeResultEntry> {}

export interface JsonTreeResultState {
  activeId: string | null;
  collapsed: boolean;
  /** Explicit user height in pixels (96–900), or null for the default height. */
  height: number | null;
  /** True once activate() chose the active pane explicitly; reset by fallback/default selection. */
  pinned: boolean;
}

export interface JsonTreeResultController extends JsonTreeResultRegistry {
  subscribe(listener: () => void): () => void;
  getState(): JsonTreeResultState;
  /** Activates a pane, expands the dock and marks the choice as explicit. */
  activate(id: string): boolean;
  collapse(): boolean;
  expand(): boolean;
  toggle(): boolean;
  /** Sets a clamped pixel height; null resets to the default; NaN returns false. */
  setHeight(value: number | null): boolean;
  reconcile(validIds?: readonly string[]): boolean;
  getEntries(): JsonTreeResultEntry[];
}

export type JsonTreeTreeTransform = (tree: JsonTreeModel) => JsonTreeModel;

export type JsonTreeJsonPathFunctionDescription =
  | string
  | {
      readonly en?: string;
      readonly zh?: string;
    };

export interface JsonTreeJsonPathFunctionContext {
  /** The document root. */
  readonly root: unknown;
  /** The node currently being tested by a filter. */
  readonly current: unknown;
}

export type JsonTreeJsonPathFunction = (args: readonly unknown[], context: JsonTreeJsonPathFunctionContext) => unknown;

export interface JsonTreeJsonPathFunctionDefinition {
  fn: JsonTreeJsonPathFunction;
  /** Minimum argument count; defaults to 0. */
  minArgs?: number;
  /** Maximum argument count; defaults to unlimited. `null` also means unlimited. */
  maxArgs?: number | null;
  /** Help text; a string applies to both UI languages. */
  description?: JsonTreeJsonPathFunctionDescription;
  /** Optional usage example shown in the query help panel. */
  example?: string;
}

export type JsonTreeJsonPathFunctionSource = JsonTreeJsonPathFunction | JsonTreeJsonPathFunctionDefinition;
export type JsonTreeJsonPathFunctionMap = Readonly<Record<string, JsonTreeJsonPathFunctionSource>>;

export interface JsonTreeJsonPathFunctionInfo {
  name: string;
  builtin: boolean;
  minArgs: number;
  /** `null` means unlimited. */
  maxArgs: number | null;
  description: { readonly en?: string; readonly zh?: string };
  example?: string;
}

export interface JsonTreeJsonPathMatch {
  value: unknown;
  path: string;
}

export type JsonTreeJsonPathResult =
  { ok: true; matches: JsonTreeJsonPathMatch[]; truncated: boolean } | { ok: false; error: string };

export interface JsonTreeJsonPathEvaluateOptions {
  /** Maximum number of results to collect; defaults to 2000. */
  limit?: number;
}

export interface JsonTreeJsonPathFunctionOptions {
  functions?: JsonTreeJsonPathFunctionMap | JsonTreeJsonPathFunctionRegistry;
}

export interface JsonTreeJsonPathPluginApi {
  evaluate(root: unknown, expression: string, options?: JsonTreeJsonPathEvaluateOptions): JsonTreeJsonPathResult;
  parse(expression: string): { ok: true; segments: unknown[] } | { ok: false; error: string };
  /** Registers a custom function for this plugin's lifetime; returns an idempotent remover. */
  registerFunction(name: string, definition: JsonTreeJsonPathFunctionSource): () => void;
  /** Built-ins first, then custom functions in registration order. */
  listFunctions(): JsonTreeJsonPathFunctionInfo[];
  getRevision(): number;
  /** Called after functions are registered, removed, or disposed. */
  subscribe(listener: () => void): () => void;
}

export interface JsonTreeJsonPathFunctionRegistry extends JsonTreeJsonPathPluginApi {
  evaluate(root: unknown, expression: string, options?: JsonTreeJsonPathEvaluateOptions): JsonTreeJsonPathResult;
  dispose(): void;
}

export function createJsonPathFunctionRegistry(
  initialFunctions?: JsonTreeJsonPathFunctionMap | null,
): JsonTreeJsonPathFunctionRegistry;
export function evaluateJsonPath(
  root: unknown,
  expression: string,
  options?: JsonTreeJsonPathEvaluateOptions & JsonTreeJsonPathFunctionOptions,
): JsonTreeJsonPathResult;
export function parseQueryAst(
  expression: string,
  options?: JsonTreeJsonPathFunctionOptions,
): { ok: true; segments: unknown[] } | { ok: false; error: string };

export interface JsonTreePluginCore {
  readonly apiVersion: number;
  readonly version: string;
  readonly owner: string;
  readonly storagePrefix: string;
  readonly prefix: string;
  readonly React: JsonTreeReactLike;
  readonly h: JsonTreeCreateElement;

  classOf(name: string): string;
  translate(key: string): string;
  getText(): string | null;
  getTree(): JsonTreeModel | null;
  /** Show parsed JSON object / array text as the main tree for this document; false when input is invalid or not an object / array. */
  openJson(input: string, options?: { label?: string }): boolean;
  getSelectedNode(): JsonTreeNode | null;
  getSelectedPath(): string;
  selectPath(path: string): boolean;
  copy(value: unknown): unknown;
  scrollToTop(): void;
  getStorageKey(): string;
  getPluginStorageKey(name: string): string;
  getSavedState(): unknown;
  patchState(patch: Record<string, unknown>): void;
  canLocateSource(): boolean;
  locateSource(): boolean;
  getVisibleNodeIds(): number[];
  isNodeOpen(id: number): boolean;
  selectNode(id: number, focus?: boolean): boolean;
  toggleNode(id: number): void;
  enterView(viewId: string, targetNodeId?: number): boolean;
  /** Selects the shared Find bar's Search / JSONPath mode and reveals it. */
  setFindMode(mode: 'search' | 'filter' | 'query'): boolean;
  /** Shared JSONPath evaluator; functions registered here are removed with this plugin. */
  jsonpath: JsonTreeJsonPathPluginApi;
  expandAll(): void;
  collapseAll(): void;
  expandToLevel(level: number): void;
  refreshTree(): void;
  onSelection(handler: (snapshot: JsonTreeSelectionSnapshot) => void): () => void;
  reportError(error: unknown): void;

  toolbar: JsonTreePluginRegistry;
  rowActions: JsonTreePluginRegistry;
  footer: JsonTreePluginRegistry;
  panels: JsonTreePluginRegistry;
  results: JsonTreeResultController;
  viewModes: JsonTreePluginRegistry;
  modes: JsonTreePluginRegistry;
  keybindings: JsonTreePluginRegistry;
  treeTransforms: { add(transform: JsonTreeTreeTransform): () => void };
  styles: { add(css: string): () => void };
  locale: { add(messages: JsonTreeLocaleMessages): () => void };
  filters: {
    add(filter: JsonTreePluginFilter): () => void;
    resetOpen(): void;
  };
  filter: {
    set(filter: JsonTreePluginFilter | null): void;
    clear(): void;
  };
  [key: string]: unknown;
}

export type JsonTreePluginCleanup = void | (() => void) | { dispose(): void };

export type JsonTreePluginActivate = (core: JsonTreePluginCore) => JsonTreePluginCleanup;

export interface JsonTreePlugin {
  id: string;
  title?: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
  activate: JsonTreePluginActivate;
}

export type JsonTreePluginFeature =
  JsonTreePlugin | JsonTreePluginActivate | { id?: string; owner?: string; activate: JsonTreePluginActivate };

export interface JsonTreePluginRecord {
  id: string;
  name: string;
  code: string;
  enabled: boolean;
  updatedAt: number;
  bundled?: boolean;
  title?: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
  [key: string]: unknown;
}

export interface JsonTreePluginFeatureEntry {
  id: string;
  owner: string;
  feature: JsonTreePluginFeature;
  [key: string]: unknown;
}

export interface JsonTreePluginChangeEvent {
  kind: string;
  revision: number;
}

export interface JsonTreePluginStoreState {
  storeLoaded: boolean;
  loaded: boolean;
  records: JsonTreePluginRecord[];
  features: JsonTreePluginFeatureEntry[];
  executed: Set<string>;
  errors: Record<string, string>;
  storageError: string;
  listeners: Set<(event: JsonTreePluginChangeEvent) => void>;
  revision: number;
  loadingOwner: string | null;
  batchDepth: number;
  seq: number;
  [key: string]: unknown;
}

export interface JsonTreeGlobalPluginApi {
  version: string;
  apiVersion: number;
  register: (feature: JsonTreePluginFeature) => () => void;
  __reportError: (owner: string, error: unknown) => void;
  [key: string]: unknown;
}

export interface JsonTreeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface JsonTreeWindowLike {
  localStorage?: JsonTreeStorage;
}

export interface JsonTreePluginStoreOptions {
  bundledPlugins?: readonly JsonTreePlugin[];
  win?: JsonTreeWindowLike | null;
  addLocale?: (messages: JsonTreeLocaleMessages) => () => void;
  now?: () => number;
  version?: string;
  apiVersion?: number;
  storagePrefix?: string;
  globalName?: string;
  logPrefix?: string;
}

export interface JsonTreePluginStore {
  state: JsonTreePluginStoreState;
  subscribe(listener: (event: JsonTreePluginChangeEvent) => void): () => void;
  ensurePluginStore(): void;
  ensurePluginsLoaded(): void;
  addPluginFromFile(fileName: string, code: string): JsonTreePluginRecord;
  setPluginEnabled(id: string, enabled: boolean): void;
  removePlugin(id: string): void;
  registerPluginFeature(feature: JsonTreePluginFeature): () => void;
  reportPluginError(owner: string, error: unknown): void;
  clearPluginError(owner: string): void;
  removePluginFeatures(owner: string): boolean;
  isFeatureActive(entry: JsonTreePluginFeatureEntry): boolean;
  installGlobalPluginApi(): JsonTreeGlobalPluginApi | null;
  notifyPluginChange(kind?: string): void;
}

export type JsonTreePluginName =
  | 'toolbar'
  | 'rowActions'
  | 'footer'
  | 'panels'
  | 'results'
  | 'viewModes'
  | 'modes'
  | 'keybindings'
  | 'styles'
  | 'treeTransforms';

export interface JsonTreePluginUi {
  toolbar: JsonTreePluginItem[];
  rowActions: JsonTreePluginItem[];
  footer: JsonTreePluginItem[];
  panels: JsonTreePluginItem[];
  results: JsonTreeResultEntry[];
  viewModes: JsonTreePluginItem[];
  modes: JsonTreePluginItem[];
  keybindings: JsonTreePluginItem[];
  styles: JsonTreePluginItem[];
  treeTransforms: JsonTreePluginItem[];
}

export interface JsonTreeViewSessionState {
  active: Map<JsonTreePluginFeatureEntry, unknown>;
  lists: Record<JsonTreePluginName, JsonTreePluginItem[]>;
  seq: number;
  filters: unknown[];
  [key: string]: unknown;
}

export interface JsonTreeViewSessionOptions {
  store: JsonTreePluginStore;
  live: () => unknown;
  isAlive: () => boolean;
  onUiChange: (ui: JsonTreePluginUi) => void;
  onErrorsChange: (errors: Record<string, string>) => void;
  react: JsonTreeReactLike;
  h: JsonTreeCreateElement;
  classPrefix: string;
  copyText: (text: string) => unknown;
  readState: (key: string) => unknown;
  writeState: (key: string, patch: Record<string, unknown>) => void;
  schedule?: (fn: () => void) => unknown;
  addLocale?: (messages: JsonTreeLocaleMessages) => () => void;
  version?: string;
  apiVersion?: number;
  storagePrefix?: string;
  jsonPathFunctions?: JsonTreeJsonPathFunctionMap | null;
}

export interface JsonTreeViewSession {
  reportError(owner: string, error: unknown): void;
  clearError(owner: string): void;
  syncFeatures(): void;
  dispose(): void;
  dispatchSelection(snapshot: JsonTreeSelectionSnapshot): void;
  getUi(): JsonTreePluginUi;
  getErrors(): Record<string, string>;
  results: JsonTreeResultController;
  getSession(): JsonTreeViewSessionState;
}

export interface JsonTreeOptions {
  /** localStorage key prefix; defaults to `json-tree-kit:`. */
  storageKeyPrefix?: string;
  /** Global plugin registration API name; defaults to `JsonTreeKitPlugins`. */
  globalName?: string;
  /** Initial locale; `auto` detects from the host environment. */
  locale?: JsonTreeLocale | null;
  /** Initial theme; defaults to `auto`. */
  theme?: JsonTreeTheme;
  /** Bundled plugin ids to exclude. */
  excludePlugins?: readonly string[];
  /** Extra plugin definitions activated with the viewer. */
  extraPlugins?: readonly JsonTreePlugin[];
  /** Custom JSONPath functions shared with every plugin and query in this viewer. */
  jsonPathFunctions?: JsonTreeJsonPathFunctionMap;
  /** Console log prefix; defaults to `[json-tree-kit]`. */
  logPrefix?: string;
}

export interface JsonTreeRoot {
  render(...args: any[]): void;
  unmount(): void;
}

export interface JsonTreeMount {
  root: JsonTreeRoot;
  update(nextProps: Partial<JsonTreeViewProps>): void;
  unmount(): void;
}

export interface JsonTreeApp {
  JsonTreeView: JsonTreeComponent<JsonTreeViewProps>;
  /** Backwards-compatible alias of `JsonTreeView` for sidebar hosts. */
  SidebarJsonViewer: JsonTreeComponent<JsonTreeViewProps>;
  JsonTreeBody: JsonTreeComponent<JsonTreeBodyProps>;
  JsonPasteTab: JsonTreeComponent<Record<string, never>>;
  mount(target: string | Element, props?: JsonTreeViewProps): JsonTreeMount;
  setLocale(locale?: string | null): void;
  setTheme(theme: JsonTreeTheme): void;
  dispose(): void;
  pluginStore: JsonTreePluginStore;
  version: string;
  apiVersion: number;
}

/** Create an isolated viewer app, or mount one directly with `app.mount(target, props)`. */
export function createJsonTree(options?: JsonTreeOptions): JsonTreeApp;
export default createJsonTree;

export const DEF_ID: 'json-tree-kit/json';
export const NS: 'jsonTreeKit';
export const EXTENSIONS: readonly string[];
export const VERSION: string;
export const API_VERSION: 3;
export const CSS: string;

export const EN: Readonly<Record<string, string>>;
export const ZH: Readonly<Record<string, string>>;
export function setLocaleService(service?: JsonTreeLocaleService | null): void;
export function resolveText(rawT: unknown, key: string): string;

export const PLUGIN_NAMES: readonly JsonTreePluginName[];
export function createPluginStore(options?: JsonTreePluginStoreOptions): JsonTreePluginStore;
export function createViewSession(options: JsonTreeViewSessionOptions): JsonTreeViewSession;

/** Parse a JSON / JSONC / JSON5 document. Set `tolerant` for JSONC/JSON5 input. */
export function parseDocument<T = unknown>(text: string, tolerant?: boolean): JsonTreeParseResult<T>;
/** Parse JSON Lines / NDJSON; each non-empty line is parsed as a separate value. */
export function parseJsonl<T = unknown>(text: string, tolerant?: boolean): JsonTreeParseResult<T[]>;

export interface JsonTreeInferredField {
  key: string;
  optional: boolean;
  type: JsonTreeInferredType;
}

/** Structural type inferred from a JSON value. Unions are ordered deterministically. */
export type JsonTreeInferredType =
  | { kind: 'string' }
  | { kind: 'number' }
  | { kind: 'boolean' }
  | { kind: 'null' }
  | { kind: 'unknown' }
  | { kind: 'array'; element: JsonTreeInferredType }
  | { kind: 'object'; fields: JsonTreeInferredField[] }
  | { kind: 'union'; variants: JsonTreeInferredType[] };

export interface JsonTreeTypegenOptions {
  /** Root type name; converted to PascalCase. Defaults to `Root`. */
  name?: string;
}

/** Infer a structural type from any JSON value; array elements and object shapes are merged. */
export function inferType(value: unknown): JsonTreeInferredType;
/** Merge two inferred types. `unknown` is ignored when a concrete type is available. */
export function mergeTypes(
  left: JsonTreeInferredType | null | undefined,
  right: JsonTreeInferredType | null | undefined,
): JsonTreeInferredType;
/** Generate named TypeScript interfaces / type aliases. Missing fields become optional; `null` stays explicit. */
export function generateTypeScript(value: unknown, options?: JsonTreeTypegenOptions): string;
/** Generate a JSON Schema (draft 2020-12) with `$defs`, `required` and nullable unions. */
export function generateJsonSchema(value: unknown, options?: JsonTreeTypegenOptions): string;

export type JsonTreeYamlParseResult<T = unknown> =
  { ok: true; value: T } | { ok: false; message: string; at?: JsonTreeLocation };

export interface JsonTreeEscapeOptions {
  /** Include (for escaping) or expect (for unescaping) the surrounding double quotes. Defaults to `true`. */
  quotes?: boolean;
}

/** Escape a string as a JSON string literal, or as only its content when `quotes: false`. */
export function escapeJsonString(value: string, options?: JsonTreeEscapeOptions): string;
/** Unescape exactly one JSON string layer; strict JSON syntax errors throw a SyntaxError with a stable `code`. */
export function unescapeJsonString(value: string, options?: JsonTreeEscapeOptions): string;
/** Parse a JSON-compatible YAML value; rejects anchors, aliases, non-JSON tags and other ambiguous YAML features. */
export function parseYaml<T = unknown>(text: string): JsonTreeYamlParseResult<T>;
/** True when `text` is valid safe YAML whose root value is an object or array. */
export function isStructuredYaml(text: string): boolean;

export type JsonTreePasteFormat = 'json' | 'jsonc' | 'json5' | 'jsonl' | 'yaml';
/** Formats accepted by the built-in "Paste JSON" dialog. */
export const PASTE_FORMATS: readonly JsonTreePasteFormat[];
/** Return the first format that can parse `text`, preferring `preferred` while it is still valid. */
export function detectPasteFormat(text: string, preferred?: string | null): JsonTreePasteFormat | null;
export interface JsonTreePastedEntry {
  id: string;
  text: string;
  format: JsonTreePasteFormat;
}
export type JsonTreeCreatePastedEntryResult = { ok: true; entry: JsonTreePastedEntry } | { ok: false; message: string };
/** Validate pasted text against a selected format (unknown formats fall back to JSON) and wrap it as an entry. */
export function createPastedEntry(text: string, format?: string): JsonTreeCreatePastedEntryResult;
/** Synthetic path with an extension matching the entry format, e.g. `pasted-<id>.yaml`. */
export function pastePath(entry: JsonTreePastedEntry): string;

export function buildTree(rootValue: unknown): JsonTreeModel;
export function computeRows(
  tree: JsonTreeModel,
  expanded: ReadonlySet<number>,
  openSet?: ReadonlySet<number> | null,
): JsonTreeRow[];
export function defaultExpanded(tree?: JsonTreeModel | null): Set<number>;
export function nodePath(tree: JsonTreeModel, node: JsonTreeNode): string;
/** Return the node id for a path, or -1 when the path is not present. */
export function findNodeByPath(tree: JsonTreeModel, path: string): number;
