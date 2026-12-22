/* Locale dictionaries, runtime plugin messages and plugin metadata resolution. */
export const EN = {
  title: 'JSON tree',
  expandAll: 'Expand all',
  collapseAll: 'Collapse all',
  expandControls: 'Expand',
  filter: 'Filter keys and values',
  searchResults: 'Filter results',
  searchEmpty: 'Enter a filter term in the toolbar to see matches here.',
  noMatch: 'No matching nodes',
  nodes: 'nodes',
  empty: 'Empty document',
  invalid: 'Invalid JSON',
  line: 'Line',
  column: 'Column',
  hint: 'Use the viewer menu above to switch to Code and read the raw text.',
  copy: 'Copy path',
  copied: 'Copied',
  copyValue: 'Copy value',
  pick: 'Click a key to see its path',
  editValue: 'Edit value',
  addChild: 'Add child',
  deleteNode: 'Delete',
  saved: 'Saved',
  saving: 'Saving…',
  invalidValue: 'Invalid JSON value',
  duplicateKey: 'Key already exists',
  saveFailed: 'Save failed',
  conflict: 'File changed on disk — reload to edit',
  reload: 'Reload',
  confirmDelete: 'Delete this node?',
  viewTree: 'Tree',
  viewSource: 'Source',
  findFilter: 'Filter',
  findQuery: 'JSONPath',
  searchOptions: 'Search options',
  moreTools: 'More tools',
  expandTo: 'Expand to',
  levelUnit: 'level',
  scope: 'Search',
  scopeAll: 'All',
  scopeKeys: 'Keys',
  scopeValues: 'Values',
  scopePath: 'Paths',
  matchCase: 'Match case',
  useRegex: 'Regex',
  regexInvalid: 'Invalid regular expression',
  results: 'matches',
  resultsTruncated: 'Showing first {shown} of {total} matches',
  fullPath: 'Full path',
  locateSource: 'Locate in source',
  loadingEditor: 'Loading editor…',
  editorFailed: 'Editor failed to load',
  editorUnavailable:
    'This host does not expose an embedded editor. Open the file with the host editor instead; the tree and other features still work.',
  viewTable: 'Table',
  tableUnavailable: 'Table view needs an array of objects',
  tableBack: 'Back to tree',
  tableBackLevel: 'Back to parent',
  tableRows: 'rows',
  tableCols: 'columns',
  tableMore: 'Show more',
  tableOpenSubtable: 'Open as subtable',
  tablePin: 'Pin column left',
  tableUnpin: 'Unpin column',
  tableMoveColumn: 'Drag to reorder (Alt+←/→)',
  tableResizeColumn: 'Drag to resize column (double-click to reset)',
  tableFilterColumn: 'Filter column',
  tableClearFilter: 'Clear filter',
  tableClearFilters: 'Clear filters',
  tablePersistLayout: 'Remember layout',
  tablePersistHint:
    'Save column widths, pinned columns, column order, hidden columns and expanded objects for this table in this browser',
  tableStorageError: 'Could not save the table layout',
  tableManageColumns: 'Columns',
  tableSearchColumns: 'Search columns…',
  tableSelectAllColumns: 'Select all',
  tableInvertColumns: 'Invert selection',
  tableShowColumn: 'Show column',
  tableHideColumn: 'Hide column',
  tableCopyColumn: 'Copy column name',
  tableSortColumn: 'Sort column',
  tableExpandColumn: 'Expand object column',
  tableCollapseColumn: 'Collapse object column',
  tableExpandedColumns: 'Expanded',
  tableColumnUnreachable: 'Hidden or inside a collapsed parent',
  tableExportFormat: 'Export format',
  tableExportCopy: 'Copy',
  tableExportDownload: 'Download',
  tableExportDownloaded: 'Downloaded',
  tableExportFallback: 'Download unavailable — copied to clipboard',
  tableExportFailed: 'Export failed',
  pasteJson: 'Paste JSON',
  pasteTitle: 'View pasted JSON',
  pastePlaceholder: 'Paste JSON text here…',
  pasteView: 'View',
  pasteClear: 'Clear',
  pasteClose: 'Close',
  pasteBack: 'Back',
  pasteEdit: 'Edit text',
  pasteBackFile: 'Back to document',
  openedInTree: 'Opened in main tree',
  pasteNew: 'Paste new JSON',
  pasteTabTitle: 'Paste JSON',
  pasteTabDesc: 'View JSON from the clipboard without opening a file',
  pasteTabEmpty: 'Paste JSON text to view it here without opening a file.',
  pasteInvalid: 'Invalid JSON',
  pasteFormat: 'Format',
  copyRow: 'Copy row',
  tableFields: 'fields',
  tableItems: 'items',
  tableCellDetails: 'Cell details',
  copyJson: 'Copy JSON',
  locateTree: 'Locate in tree',
  plugins: 'Plugins',
  pluginsHint:
    'Built-in features are bundled modules; local .js plugins are stored in this browser and run with full page access.',
  addPlugin: 'Add plugin script…',
  pluginsEmpty: 'No plugin scripts yet. Choose a local .js file to extend the JSON viewer.',
  pluginTrustConfirm:
    'Run "{name}" as a plugin? A local plugin script can access this page and your JSON document. Only add scripts you trust.',
  pluginEnabled: 'Enable plugin',
  pluginActive: 'Loaded',
  pluginDisabled: 'Disabled',
  pluginRemove: 'Remove plugin',
  pluginBundled: 'Built-in',
  pluginsStorageError: 'Could not save plugins to browser storage',
  sortKeys: 'Sort keys',
  sortOff: 'Original order',
  sortAsc: 'Ascending A→Z',
  sortDesc: 'Descending Z→A',
  close: 'Close',
  resultDock: 'Result dock',
  resultCollapse: 'Collapse results',
  resultExpand: 'Expand results',
  resultResize: 'Drag to resize results; double-click to reset',
};
export const ZH = {
  title: 'JSON 树',
  expandAll: '全部展开',
  collapseAll: '全部折叠',
  expandControls: '展开',
  filter: '筛选键和值',
  searchResults: '筛选结果',
  searchEmpty: '在顶部输入筛选词后，在这里查看匹配结果。',
  noMatch: '没有匹配的节点',
  nodes: '个节点',
  empty: '空文档',
  invalid: 'JSON 解析失败',
  line: '行',
  column: '列',
  hint: '可在上方视图菜单切换为「代码」查看原文。',
  copy: '复制路径',
  copied: '已复制',
  copyValue: '复制值',
  pick: '点击键名查看路径',
  editValue: '编辑值',
  addChild: '添加子项',
  deleteNode: '删除',
  saved: '已保存',
  saving: '保存中…',
  invalidValue: 'JSON 值无效',
  duplicateKey: '键名已存在',
  saveFailed: '保存失败',
  conflict: '文件已被其他程序修改，请重新加载',
  reload: '重新加载',
  confirmDelete: '确认删除该节点？',
  viewTree: '树形',
  viewSource: '源码编辑',
  findFilter: '筛选',
  findQuery: 'JSONPath',
  searchOptions: '搜索选项',
  moreTools: '更多工具',
  expandTo: '展开到',
  levelUnit: '层',
  scope: '搜索',
  scopeAll: '全部',
  scopeKeys: '键',
  scopeValues: '值',
  scopePath: '路径',
  matchCase: '区分大小写',
  useRegex: '正则',
  regexInvalid: '正则表达式无效',
  results: '条匹配',
  resultsTruncated: '仅显示前 {shown} 条，共 {total} 条匹配',
  fullPath: '完整路径',
  locateSource: '定位源码',
  loadingEditor: '正在加载编辑器…',
  editorFailed: '编辑器加载失败',
  editorUnavailable: '当前宿主未提供内嵌编辑器接口，请用宿主编辑器打开该文件；树视图和其它功能不受影响。',
  viewTable: '表格',
  tableUnavailable: '表格视图需要对象数组数据',
  tableBack: '返回树形',
  tableBackLevel: '返回上一级',
  tableRows: '行',
  tableCols: '列',
  tableMore: '显示更多',
  tableOpenSubtable: '以子表格打开',
  tablePin: '固定列到左侧',
  tableUnpin: '取消固定列',
  tableMoveColumn: '拖动调整列顺序（Alt+←/→）',
  tableResizeColumn: '拖动调整列宽（双击重置）',
  tableFilterColumn: '筛选此列',
  tableClearFilter: '清除筛选',
  tableClearFilters: '清除列筛选',
  tablePersistLayout: '记住列布局',
  tablePersistHint: '在此浏览器中保存此表的列宽、固定列、列顺序、隐藏列和对象列展开状态',
  tableStorageError: '无法保存列布局',
  tableManageColumns: '列管理',
  tableSearchColumns: '搜索列…',
  tableSelectAllColumns: '全选',
  tableInvertColumns: '反选',
  tableShowColumn: '显示此列',
  tableHideColumn: '隐藏此列',
  tableCopyColumn: '复制列名',
  tableSortColumn: '排序此列',
  tableExpandColumn: '展开对象列',
  tableCollapseColumn: '折叠对象列',
  tableExpandedColumns: '已展开列',
  tableColumnUnreachable: '已隐藏或位于折叠的父列中',
  tableExportFormat: '导出格式',
  tableExportCopy: '复制',
  tableExportDownload: '下载',
  tableExportDownloaded: '已下载',
  tableExportFallback: '当前环境无法下载，已复制到剪贴板',
  tableExportFailed: '导出失败',
  pasteJson: '粘贴 JSON',
  pasteTitle: '查看粘贴的 JSON',
  pastePlaceholder: '在此粘贴 JSON 文本…',
  pasteView: '查看',
  pasteClear: '清空',
  pasteClose: '关闭',
  pasteBack: '返回原文档',
  pasteEdit: '修改文本',
  pasteBackFile: '返回原文档',
  openedInTree: '已在主树打开',
  pasteNew: '粘贴新 JSON',
  pasteTabTitle: '粘贴 JSON 查看',
  pasteTabDesc: '无需打开文件，直接粘贴 JSON 查看',
  pasteTabEmpty: '粘贴一段 JSON 文本，即可直接查看，无需先打开文件。',
  pasteInvalid: 'JSON 格式无效',
  pasteFormat: '格式',
  copyRow: '复制此行',
  tableFields: '个字段',
  tableItems: '项',
  tableCellDetails: '单元格详情',
  copyJson: '复制 JSON',
  locateTree: '在树形中定位',
  plugins: '插件',
  pluginsHint: '内置功能随查看器一起打包为模块；本地 .js 插件保存在此浏览器中，脚本可访问本页面与 JSON 文档。',
  addPlugin: '添加插件脚本…',
  pluginsEmpty: '还没有插件脚本。选择一个本地 .js 文件来扩展 JSON 查看器。',
  pluginTrustConfirm: '以插件方式运行「{name}」？本地插件脚本可以访问此页面和你的 JSON 文档。只添加你信任的脚本。',
  pluginEnabled: '启用插件',
  pluginActive: '已加载',
  pluginDisabled: '已停用',
  pluginRemove: '删除插件',
  pluginBundled: '内置',
  pluginsStorageError: '无法保存插件到浏览器存储',
  sortKeys: '键名排序',
  sortOff: '原始顺序',
  sortAsc: '升序 A→Z',
  sortDesc: '降序 Z→A',
  close: '关闭',
  resultDock: '结果查看区',
  resultCollapse: '收起结果',
  resultExpand: '展开结果',
  resultResize: '拖动调整结果区高度；双击恢复默认',
};

/* ------------------------------------------------------- plugin messages */

let localeService = null;
let manualLocale = null;
const localeListeners = new Set();

function notifyLocale() {
  for (const listener of Array.from(localeListeners)) {
    try {
      listener();
    } catch (error) {
      /* locale subscribers are best effort */
    }
  }
}

export function setLocaleService(service) {
  const next = service || null;
  if (localeService === next) return;
  localeService = next;
  notifyLocale();
}

export function setLocale(locale) {
  const next = typeof locale === 'string' && locale && locale !== 'auto' ? locale : null;
  if (manualLocale === next) return;
  manualLocale = next;
  notifyLocale();
}

export function subscribeLocale(listener) {
  if (typeof listener !== 'function') return () => {};
  localeListeners.add(listener);
  return () => {
    localeListeners.delete(listener);
  };
}
const EXTRA_LOCALE = new Map();
const localeMessageKey = (lang, key) => String(lang) + '\u0000' + String(key);

function activeLocaleId() {
  try {
    const snapshot = localeService && typeof localeService.getLocale === 'function' ? localeService.getLocale() : null;
    if (snapshot && typeof snapshot.active === 'string' && snapshot.active) return snapshot.active;
  } catch (error) {
    /* fall through to standalone locale detection */
  }
  if (manualLocale) return manualLocale;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.language === 'string' && navigator.language) {
      return navigator.language;
    }
    if (
      typeof document !== 'undefined' &&
      document.documentElement &&
      typeof document.documentElement.lang === 'string' &&
      document.documentElement.lang
    ) {
      return document.documentElement.lang;
    }
  } catch (error) {
    /* default to English */
  }
  return 'en';
}

function isChineseLocale() {
  return String(activeLocaleId()).toLowerCase().indexOf('zh') === 0;
}

function currentLocaleChain() {
  const active = String(activeLocaleId()).toLowerCase();
  const chain = [active];
  const base = active.split('-')[0];
  if (base && chain.indexOf(base) === -1) chain.push(base);
  if (chain.indexOf('en') === -1) chain.push('en');
  return chain;
}

/* Add message dictionaries contributed by plugins; returns a disposer. */
function addLocaleMessages(dict) {
  if (!dict || typeof dict !== 'object') return () => {};
  const added = [];
  for (const lang of Object.keys(dict)) {
    const entries = dict[lang];
    if (!entries || typeof entries !== 'object') continue;
    for (const key of Object.keys(entries)) {
      const value = entries[key];
      if (typeof value !== 'string') continue;
      const id = localeMessageKey(lang, key);
      const previous = EXTRA_LOCALE.get(id);
      EXTRA_LOCALE.set(id, {
        value,
        count: (previous ? previous.count : 0) + 1,
        previous: previous ? previous.value : undefined,
      });
      added.push({ id, value });
    }
  }
  let active = true;
  return () => {
    if (!active) return;
    active = false;
    for (const item of added) {
      const current = EXTRA_LOCALE.get(item.id);
      if (!current) continue;
      if (current.count > 1) {
        current.count -= 1;
        if (current.value === item.value) current.value = current.previous;
      } else {
        EXTRA_LOCALE.delete(item.id);
      }
    }
  };
}

function lookupExtraLocale(key) {
  const chain = currentLocaleChain();
  for (const lang of chain) {
    const hit = EXTRA_LOCALE.get(localeMessageKey(lang, key));
    if (hit && typeof hit.value === 'string') return hit.value;
  }
  return undefined;
}

function resolveText(rawT, key) {
  if (typeof rawT === 'function') {
    try {
      const value = rawT(key);
      if (typeof value === 'string' && value !== key) return value;
    } catch (error) {
      /* fall through to bundled dictionaries */
    }
  }
  const extra = lookupExtraLocale(key);
  if (typeof extra === 'string') return extra;
  if (isChineseLocale() && typeof ZH[key] === 'string') return ZH[key];
  return EN[key] || key;
}

export { activeLocaleId, isChineseLocale, addLocaleMessages, lookupExtraLocale, resolveText };
