/* Built-in templates for the key-summary plugin (pure data, no host dependencies). */

export const DEFAULT_TEMPLATE_ID = 'builtin-common';

export const BUILTIN_TEMPLATES = [
  {
    id: 'builtin-common',
    name: '通用关键字段',
    builtin: true,
    default: true,
    match: { fileName: [], rootKeys: [], rootType: '' },
    rules: [
      { id: 'common-id', label: '标识', pattern: 'id|.*Id|.*_id|.*ID|uuid|guid', target: 'key', mode: 'full', enabled: true },
      { id: 'common-name', label: '名称/标题', pattern: 'name|title|label|displayName|nickname|username|description', target: 'key', mode: 'full', enabled: true },
      { id: 'common-status', label: '状态/类型', pattern: 'status|state|type|kind|mode|stage|result', target: 'key', mode: 'full', enabled: true },
      { id: 'common-number', label: '数量/金额', pattern: 'count|total|amount|price|quantity|sum|balance', target: 'key', mode: 'full', enabled: true },
      { id: 'common-time', label: '时间', pattern: '.*(?:[Tt]ime|[Dd]ate|At|_at)$', target: 'key', mode: 'full', enabled: true },
      { id: 'common-message', label: '消息/编码', pattern: 'error|errors|message|msg|code', target: 'key', mode: 'full', enabled: true },
    ],
  },
  {
    id: 'builtin-api',
    name: '接口响应',
    builtin: true,
    match: { fileName: [], rootKeys: ['code', 'message', 'msg', 'data', 'success', 'status', 'error', 'errors'], rootType: '' },
    rules: [
      { id: 'api-code', label: '响应码/状态', pattern: 'code|status|success|ok', target: 'key', mode: 'full', enabled: true },
      { id: 'api-message', label: '提示信息', pattern: 'message|msg|error|errors|detail|details', target: 'key', mode: 'full', enabled: true },
      { id: 'api-page', label: '分页信息', pattern: 'total|page|pageSize|pageNum|limit|offset|hasMore|totalCount|totalPages', target: 'key', mode: 'full', enabled: true },
      { id: 'api-item', label: '数据项关键字段', pattern: '\\[\\d+\\]\\.(?:id|name|title|status|type|count|total|price|amount)$', target: 'path', mode: 'contains', enabled: true },
    ],
  },
  {
    id: 'builtin-list',
    name: '列表字段',
    builtin: true,
    match: { fileName: [], rootKeys: [], rootType: 'array' },
    rules: [
      { id: 'list-id', label: '标识/名称', pattern: '\\[\\d+\\]\\.(?:id|uuid|key|name|title)$', target: 'path', mode: 'contains', enabled: true },
      { id: 'list-status', label: '状态/类型', pattern: '\\[\\d+\\]\\.(?:status|state|type|kind)$', target: 'path', mode: 'contains', enabled: true },
      { id: 'list-number', label: '数值', pattern: '\\[\\d+\\]\\.(?:price|amount|count|total|quantity|value|score)$', target: 'path', mode: 'contains', enabled: true },
      { id: 'list-time', label: '时间', pattern: '\\[\\d+\\]\\.(?:[A-Za-z_]*(?:[Tt]ime|[Dd]ate)|[A-Za-z_]+At)$', target: 'path', mode: 'contains', enabled: true },
    ],
  },
  {
    id: 'builtin-config',
    name: '配置摘要',
    builtin: true,
    match: { fileName: ['package.json', '*config*.json', '*.config.*', 'tsconfig*.json'], rootKeys: [], rootType: '' },
    rules: [
      { id: 'config-name', label: '名称/版本', pattern: 'name|version|description|type|private|main|module|types|packageManager', target: 'key', mode: 'full', enabled: true },
      { id: 'config-scripts', label: '脚本', pattern: '^\\$\\.scripts\\.[^.]+$', target: 'path', mode: 'full', enabled: true },
      { id: 'config-runtime', label: '运行配置', pattern: 'port|host|hostname|baseUrl|baseURL|url|env|mode|target|outDir|entry', target: 'key', mode: 'full', enabled: true },
    ],
  },
];
