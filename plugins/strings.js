/* strings — bundled plugin: decode selected string values (Base64, URL, JSON, JWT, timestamps). */
import { analyzeLiteral } from '../src/client/strings-model.js';
import { buildTree, defaultExpanded, nodePath, primitiveText } from '../src/models/tree-model.js';

const MESSAGES = {
  en: {
    srmTitle: 'Selected value helpers',
    srmTimestamp: 'Timestamp',
    srmIso: 'ISO date',
    srmJwt: 'JWT',
    srmJson: 'Embedded JSON',
    srmBase64: 'Base64',
    srmUrl: 'URL decoded',
    srmExpired: 'expired',
    srmExpires: 'expires',
    srmNone: 'Nothing to decode',
    srmCopy: 'Copy',
    srmCopied: 'Copied',
    srmCopyJson: 'Copy JSON',
    srmSortByChar: 'Sort keys',
  },
  zh: {
    srmTitle: '选中值解析',
    srmTimestamp: '时间戳',
    srmIso: 'ISO 时间',
    srmJwt: 'JWT',
    srmJson: '内嵌 JSON',
    srmBase64: 'Base64',
    srmUrl: 'URL 解码',
    srmExpired: '已过期',
    srmExpires: '过期时间',
    srmNone: '无可解析内容',
    srmCopy: '复制',
    srmCopied: '已复制',
    srmCopyJson: '复制完整 JSON',
    srmSortByChar: '按字符排序',
  },
};

const PREVIEW_LIMIT = 400;

function clip(text, limit = PREVIEW_LIMIT) {
  const value = String(text == null ? '' : text);
  return value.length > limit ? value.slice(0, limit - 1) + '…' : value;
}

function buildRows(analysis) {
  const rows = [];
  if (analysis.kind === 'jwt') {
    rows.push({ key: 'jwt', labelKey: 'srmJwt', jsonValue: analysis.payload, copyText: JSON.stringify(analysis.payload, null, 2) });
    if (analysis.expiresAt) {
      rows.push({ key: 'jwt-exp', labelKey: analysis.expired ? 'srmExpired' : 'srmExpires', text: analysis.expiresAt, copyText: analysis.expiresAt });
    }
    return rows;
  }
  if (analysis.kind === 'timestamp') {
    const text = analysis.iso + '  ·  ' + analysis.seconds + 's / ' + analysis.ms + 'ms';
    rows.push({ key: 'ts', labelKey: 'srmTimestamp', text, copyText: text });
    return rows;
  }
  if (analysis.kind === 'isoDate') {
    const text = analysis.iso + '  ·  ' + analysis.seconds + 's / ' + analysis.ms + 'ms';
    rows.push({ key: 'iso', labelKey: 'srmIso', text, copyText: text });
    return rows;
  }
  if (analysis.kind === 'json') {
    rows.push({ key: 'json', labelKey: 'srmJson', jsonValue: analysis.value, copyText: JSON.stringify(analysis.value, null, 2) });
    return rows;
  }
  const text = String(analysis.text == null ? '' : analysis.text);
  const preview = clip(text);
  rows.push({ key: analysis.kind, labelKey: analysis.kind === 'base64' ? 'srmBase64' : 'srmUrl', text: preview, copyText: preview });
  if (analysis.kind === 'base64' && analysis.json !== undefined) {
    rows.push({ key: 'json', labelKey: 'srmJson', jsonValue: analysis.json, copyText: JSON.stringify(analysis.json, null, 2) });
  }
  return rows;
}

function sortTreeByKeys(tree) {
  if (!tree || !Array.isArray(tree.nodes)) return tree;
  const nodes = tree.nodes.slice();
  let changed = false;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (!node || node.kind !== 'object' || !Array.isArray(node.childIds) || node.childIds.length < 2) continue;
    const sorted = node.childIds.slice().sort((idA, idB) => {
      const keyA = String(nodes[idA] ? nodes[idA].key : '');
      const keyB = String(nodes[idB] ? nodes[idB].key : '');
      return keyA < keyB ? -1 : keyA > keyB ? 1 : 0;
    });
    let differs = false;
    for (let j = 0; j < sorted.length; j++) {
      if (sorted[j] !== node.childIds[j]) { differs = true; break; }
    }
    if (differs) {
      nodes[i] = Object.assign({}, node, { childIds: sorted });
      changed = true;
    }
  }
  return changed ? Object.assign({}, tree, { nodes }) : tree;
}

function embeddedPath(tree, node) {
  const path = nodePath(tree, node);
  if (path === '$') return '$';
  return '$' + (path.charAt(0) === '[' ? path : '.' + path);
}

export default {
  id: 'strings',
  title: { zh: '字符串解析', en: 'String decoders' },
  description: { zh: '选中字符串时自动解析 Base64、URL 编码、内嵌 JSON、JWT 与时间戳', en: 'Decode Base64, URL encoding, embedded JSON, JWT and timestamps for selected string values' },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useEffect, useMemo, useRef, useState } = React;

    const disposeLocale = core.locale.add(MESSAGES);
    const stopStyles = core.styles.add(`
.${C}-strpanel{flex:none;max-height:420px;overflow:auto;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11px}
.${C}-strhead{display:flex;align-items:center;gap:6px;color:var(--jt-label-secondary);font-size:10.5px;margin-bottom:4px}
.${C}-strrow{display:flex;align-items:flex-start;gap:8px;padding:3px 0;border-top:1px dashed var(--jt-border-l1)}
.${C}-strrow:first-of-type{border-top:0}
.${C}-strlabel{flex:none;min-width:70px;color:var(--jt-label-secondary);white-space:nowrap}
.${C}-strvalue{flex:1 1 auto;min-width:0;white-space:pre-wrap;word-break:break-all;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:10.5px;color:var(--jt-label-primary)}
.${C}-strcopy{flex:none;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;cursor:pointer;padding:0 2px}
.${C}-strcopy:hover{color:var(--jt-label-primary)}
.${C}-strjson{flex:1 1 auto;min-width:0;border:1px solid var(--jt-border-l1);border-radius:4px;overflow:hidden;background:var(--jt-bg-base)}
.${C}-strjsontools{display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding:3px 5px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-strjsonbtn{height:20px;padding:0 5px;border:1px solid var(--jt-border-l1);border-radius:3px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10px;cursor:pointer;white-space:nowrap}
.${C}-strjsonbtn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-strjsonbtn[data-active="true"]{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-strjsonbody{overflow:visible;padding:4px 0;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:10.5px;line-height:1.55}
.${C}-strjsonrow{display:flex;align-items:flex-start;gap:3px;min-height:17px;padding:0 6px;white-space:pre-wrap;word-break:break-all}
.${C}-strjsonrow:hover{background:var(--jt-bg-layer-2)}
.${C}-strjsoncaret{flex:none;width:14px;height:17px;padding:0;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:9px;line-height:17px;cursor:pointer;text-align:center}
.${C}-strjsonpad{flex:none;width:14px}
.${C}-strjsonkey{color:var(--jt-key,#e45649)}
.${C}-strjsonidx{color:var(--jt-label-secondary);font-variant-numeric:tabular-nums}
.${C}-strjsonpunct{color:var(--jt-punct,#abb2bf)}
.${C}-strjsonval{color:var(--jt-label-primary)}
.${C}-strjsonval[data-kind="string"]{color:var(--jt-str,#50a14f)}
.${C}-strjsonval[data-kind="number"]{color:var(--jt-num,#986801);font-variant-numeric:tabular-nums}
.${C}-strjsonval[data-kind="boolean"]{color:var(--jt-bool,#0184bc)}
.${C}-strjsonval[data-kind="null"]{color:var(--jt-null,#a626a4)}
.${C}-strjsoncount{color:var(--jt-label-tertiary);font-size:9.5px}
`);

    function EmbeddedJson({ value }) {
      const tree = useMemo(() => buildTree(value), [value]);
      const [expanded, setExpanded] = useState(() => defaultExpanded(tree));
      const [copied, setCopied] = useState(null);
      const [sortByChar, setSortByChar] = useState(false);
      const displayTree = useMemo(() => (sortByChar ? sortTreeByKeys(tree) : tree), [tree, sortByChar]);
      const resetRef = useRef(tree);
      if (resetRef.current !== tree) {
        resetRef.current = tree;
        setExpanded(defaultExpanded(tree));
        setCopied(null);
      }
      const toggle = (id) => {
        setExpanded((previous) => {
          const next = new Set(previous);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        });
      };
      const copy = (key, text) => {
        if (core.copy(text)) setCopied(key);
      };
      const rows = [];
      const walk = (id, isLast) => {
        const node = displayTree.nodes[id];
        const path = embeddedPath(displayTree, node);
        const branch = node.kind === 'object' || node.kind === 'array';
        const expandable = branch && node.childCount > 0;
        const open = expandable && expanded.has(id);
        const bracket = node.kind === 'array' ? ['[', ']'] : ['{', '}'];
        const paddingLeft = 6 + node.depth * 12 + 'px';
        let body;
        if (branch) {
          body = expandable && open
            ? [h('span', { key: 'open', className: C + '-strjsonpunct' }, bracket[0])]
            : [
              h('span', { key: 'open', className: C + '-strjsonpunct' }, bracket[0]),
              h('span', { key: 'dots', className: C + '-strjsonpunct' }, expandable ? '…' : ''),
              h('span', { key: 'close', className: C + '-strjsonpunct' }, bracket[1]),
              expandable ? h('span', { key: 'count', className: C + '-strjsoncount' }, ' ' + node.childCount) : null,
              !isLast && !open ? h('span', { key: 'comma', className: C + '-strjsonpunct' }, ',') : null,
            ];
        } else {
          body = [
            h('span', {
              key: 'val',
              className: C + '-strjsonval',
              'data-kind': node.kind,
              title: node.kind === 'string' ? node.value : undefined,
            }, primitiveText(node)),
            !isLast ? h('span', { key: 'comma', className: C + '-strjsonpunct' }, ',') : null,
          ];
        }
        const keyLabel = node.parentId < 0
          ? null
          : (node.inArray
            ? h('span', { key: 'key', className: C + '-strjsonidx' }, String(node.key))
            : h('span', { key: 'key', className: C + '-strjsonkey' }, JSON.stringify(node.key)));
        rows.push(h('div', {
          key: 'n' + id,
          className: C + '-strjsonrow',
          'data-json-embedded-node': path,
          'data-json-embedded-key': node.parentId < 0 ? '$' : String(node.key),
          'data-json-embedded-depth': node.depth,
          style: { paddingLeft },
        },
          expandable
            ? h('button', {
              type: 'button',
              className: C + '-strjsoncaret',
              'data-str-json-toggle': 'true',
              'aria-expanded': open ? 'true' : 'false',
              onClick: () => toggle(id),
            }, open ? '▾' : '▸')
            : h('span', { className: C + '-strjsonpad' }),
          keyLabel,
          keyLabel ? h('span', { className: C + '-strjsonpunct' }, ':') : null,
          h('span', { className: C + '-strjsonval' }, body)
        ));
        if (open) {
          for (let i = 0; i < node.childIds.length; i++) {
            walk(node.childIds[i], i === node.childIds.length - 1);
          }
          rows.push(h('div', {
            key: 'c' + id,
            className: C + '-strjsonrow',
            'data-json-embedded-close': path,
            style: { paddingLeft },
          },
            h('span', { className: C + '-strjsonpad' }),
            h('span', { className: C + '-strjsonpunct' }, bracket[1]),
            !isLast ? h('span', { className: C + '-strjsonpunct' }, ',') : null
          ));
        }
      };
      walk(displayTree.rootId, true);
      const fullText = JSON.stringify(value, null, 2);
      return h('div', { className: C + '-strjson', 'data-json-embedded-tree': 'true' },
        h('div', { className: C + '-strjsontools' },
          h('button', {
            type: 'button', className: C + '-strjsonbtn', 'data-str-json-sort-keys': 'true',
            'aria-pressed': sortByChar ? 'true' : 'false',
            'data-active': sortByChar ? 'true' : 'false',
            onClick: () => setSortByChar((previous) => !previous),
          }, core.translate('srmSortByChar')),
          h('button', {
            type: 'button', className: C + '-strjsonbtn', 'data-str-json-copy-all': 'true',
            onClick: () => copy('all', fullText),
          }, copied === 'all' ? '✓ ' + core.translate('srmCopied') : core.translate('srmCopyJson'))
        ),
        h('div', { className: C + '-strjsonbody', role: 'tree' }, rows)
      );
    }

    function StringsPanel({ context }) {
      const [copiedKey, setCopiedKey] = useState(null);
      const node = context.selectedNode;
      const value = node ? node.value : undefined;
      const analyses = useMemo(() => {
        if (typeof value !== 'string' && typeof value !== 'number') return [];
        return analyzeLiteral(value);
      }, [value]);
      useEffect(() => { setCopiedKey(null); }, [value]);
      if (analyses.length === 0) return null;
      const rows = [];
      for (const analysis of analyses) {
        for (const row of buildRows(analysis)) rows.push(Object.assign({ copyText: row.text }, row));
      }
      return h('div', { className: C + '-strpanel', 'data-json-tree-strings': 'true' },
        h('div', { className: C + '-strhead' }, core.translate('srmTitle')),
        rows.map((row, index) => h('div', { className: C + '-strrow', key: row.key + ':' + index, 'data-string-kind': row.key },
          h('span', { className: C + '-strlabel' }, core.translate(row.labelKey)),
          row.jsonValue !== undefined
            ? h(EmbeddedJson, { value: row.jsonValue })
            : h('span', { className: C + '-strvalue' }, row.text),
          row.jsonValue !== undefined ? null : h('button', {
            type: 'button',
            className: C + '-strcopy',
            onClick: () => {
              if (core.copy(row.copyText)) setCopiedKey(row.key);
            },
          }, copiedKey === row.key ? core.translate('srmCopied') : core.translate('srmCopy')))));
    }

    const stopPanel = core.panels.add({
      id: 'strings-panel',
      render: (context) => h(StringsPanel, { context }),
    });
    return () => {
      try { stopPanel(); } catch (error) { /* ignore */ }
      try { stopStyles(); } catch (error) { /* ignore */ }
      try { disposeLocale(); } catch (error) { /* ignore */ }
    };
  },
};
