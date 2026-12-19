# json-tree-kit

可独立嵌入任意页面的 JSON / JSONC / JSON5 / JSONL / NDJSON 树形查看器。包含树形/源码/表格/对比视图、搜索、JSONPath 查询、导出、Key info 摘要、JSON Schema 校验以及插件内核，所有内置插件与样式都在包内，宿主只需要提供 React。

## 在普通 HTML 中使用

先构建（首次或修改源码后）：

```bash
npm install
npm run build
```

然后在 HTML 中引入单个 IIFE 文件即可，样式由组件自行注入，不需要额外 CSS：

```html
<div id="viewer" style="height: 600px"></div>
<script src="./dist/json-tree-kit.iife.js"></script>
<script>
  const app = window.JsonTreeKit.createJsonTree({
    storageKeyPrefix: 'my-app:',
    locale: 'auto',            // 'zh' | 'en' | 'auto'，也可以传 null 跟随浏览器
    theme: 'auto',             // 'light' | 'dark' | 'auto'
  });

  const handle = app.mount('#viewer', {
    text: '{"hello": ["world", 42]}',
    path: 'demo.json',
    onChange(text) { console.log('edited', text); },
  });

  // 后续更新内容或卸载：
  // handle.update({ text: nextText, path: 'another.json' });
  // handle.unmount();
</script>
```

完整的文件选择、示例切换、主题/语言切换示例见 [`examples/demo.html`](examples/demo.html)；可直接双击打开，也可用静态服务器访问。IIFE 打包了 React 与 ReactDOM，因此 `dist/json-tree-kit.iife.js` 大约 1 MB。

## ES Module / CommonJS

```js
import { createJsonTree } from 'json-tree-kit';
// 或 const { createJsonTree } = require('json-tree-kit/cjs');

const app = createJsonTree({ storageKeyPrefix: 'my-app:', locale: 'zh', theme: 'light' });
```

ESM 与 CJS 构建把 `react` 作为外部依赖（peer/宿主提供 React 19），需要在已有 React 项目中安装 `react` 与 `react-dom`。也可以只使用组件：

```jsx
const app = createJsonTree({ storageKeyPrefix: 'my-app:' });
return <app.JsonTreeView text={text} path="demo.json" onReload={() => {}} />;
```

## 选项

| 选项 | 说明 |
| --- | --- |
| `storageKeyPrefix` | `localStorage` 键前缀，默认 `json-tree-kit:` |
| `globalName` | 注册到 `window` 的插件 API 名称，默认 `JsonTreeKitPlugins`；DSH 适配包使用 `DshJsonTree` |
| `locale` | `zh`、`en`、`auto` 或 `null` |
| `theme` | `light`、`dark` 或 `auto` |
| `excludePlugins` | 要排除的内置插件 id 数组，例如 `['source-editor']` |
| `extraPlugins` | 追加的自定义插件对象数组（`{ id, title, description, activate }`） |
| `logPrefix` | 控制台日志前缀，默认 `[json-tree-kit]` |

返回对象包含 `JsonTreeView`、`JsonTreeBody`、`JsonPasteTab`、`mount(target, props)`、`setLocale`、`setTheme`、`dispose`、`pluginStore`、`version`、`apiVersion`，以及插件内核和模型相关的辅助导出。`mount` 返回 `{ root, update(nextProps), unmount() }`。

## 内置插件

核心内置插件位于 `src/client/bundled-plugins.js` 引用的 `plugins/*.js`：`table-view`、`search`、`key-summary`、`copy-value`、`copy-path`、`locate-source`、`source-editor`、`shortcuts`、`expand-controls`、`sort-keys`、`rainbow-brackets`、`query`、`export`、`strings`、`diff`、`schema`。宿主可以通过 `setTheme`/`setLocale` 控制外观，也可以在查看器内通过插件面板开关这些功能。`source-editor` 是通用 textarea 版本；DSH 原生编辑器由适配包通过 `extraPlugins` 注入，并通过 `excludePlugins: ['source-editor']` 排除内置版本。

## 开发与校验

```bash
npm run build        # 生成 dist/json-tree-kit.{esm.js,cjs,iife.js}
npm run build:check  # 仅校验 dist 是否与源码一致
npm test             # Node 测试，包括模型、插件内核、UI(jsdom) 与示例冒烟测试
npm run verify       # build:check + 全部测试
```

目录结构：

- `src/client/`：UI（`app.js`）、插件内核（`plugin-kernel.js`）、样式、国际化、工具和纯模型。
- `src/`：树 / 表格 / Schema / Key summary / 展开状态等纯模型。
- `plugins/`：随包功能插件源码。
- `scripts/build.mjs`：esbuild 构建脚本（esm / cjs / iife）。
- `examples/demo.html`：独立 HTML 演示。
- `types/api.d.ts`：类型声明。

DSH 侧边栏适配器在兄弟仓库 `../ai-agent-book/.dsh-plugins/json-tree-preview`，它依赖本包并保留宿主原生源码编辑器与边栏注册逻辑。
