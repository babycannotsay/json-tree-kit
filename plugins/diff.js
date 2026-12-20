/* diff — bundled plugin: git-style comparison of the open document with another pasted JSON document. */
import { createTwoFilesPatch } from 'diff';
import { html as renderDiffHtml } from 'diff2html';
import { DIFF2HTML_CSS } from '../src/client/diff2html-css.js';
import { parseLooseDocument } from '../src/client/query-model.js';
import { diffJson, formatJsonLines, sortJsonKeys } from '../src/client/diff-model.js';

const DEBOUNCE_MS = 300;
const FULL_LINE_LIMIT = 1500;
const PATCH_LINE_LIMIT = 3000;
const TREE_CHANGE_LIMIT = 1000;
const TREE_VALUE_PREVIEW = 160;

const MESSAGES = {
  en: {
    dfTitle: 'JSON diff',
    dfPlaceholder: 'Paste another JSON document here to compare with the current one…',
    dfClose: 'Back to tree',
    dfParseError: 'Cannot parse the comparison document',
    dfIdentical: 'No differences',
    dfEmpty: 'Paste another JSON document above to compare it with the current document by text line or by JSON path.',
    dfLayout: 'Layout',
    dfIgnoreOrder: 'Ignore key order',
    dfIgnoreOrderHint: 'Treat objects with the same keys in a different order as equal',
    dfMode: 'Compare by',
    dfModeText: 'Text',
    dfModeTree: 'Tree',
    dfSide: 'Side by side',
    dfLine: 'Unified',
    dfScope: 'Scope',
    dfFull: 'Full',
    dfOnlyChanges: 'Changes only',
    dfClear: 'Clear',
    dfAdded: 'added lines',
    dfRemoved: 'removed lines',
    dfAddedNodes: 'added nodes',
    dfRemovedNodes: 'removed nodes',
    dfChangedNodes: 'changed nodes',
    dfMovedNodes: 'moved nodes',
    dfColType: 'Change',
    dfColPath: 'JSON path',
    dfColOld: 'Current',
    dfColNew: 'Comparison',
    dfTypeAdded: 'added',
    dfTypeRemoved: 'removed',
    dfTypeChanged: 'changed',
    dfTypeMoved: 'moved',
    dfLocate: 'Locate in the current document',
    dfMovedFrom: 'moved from {from}',
    dfTreeTruncated: 'Only the first {count} changes are listed. Reduce the comparison document to see the rest.',
    dfFilteredChanges: '{shown} / {total} changes match',
    dfNoMatchChanges: 'No changes match the current search',
    dfLargeLimited: 'The document is large, so the full view is limited to the changed hunks.',
    dfTooLarge:
      'The difference is too large to render in detail ({added} added, {removed} removed lines). Try reducing the comparison document or inspect specific nodes with JSON query.',
    dfPickFile: 'Load file',
    dfCopyPatch: 'Copy patch',
    dfCopyPatchHint:
      'Copy the differences as a unified diff patch (standard git diff format, can be applied with git apply)',
    dfCopied: 'Copied',
    dfFileError: 'Cannot read the file',
    dfFiltered: '{shown} / {total} diff lines match',
    dfNoMatch: 'No diff lines match the current search',
    dfDropHint: 'Drop a JSON file here',
  },
  zh: {
    dfTitle: 'JSON 对比',
    dfPlaceholder: '粘贴另一份 JSON 文档，与当前文档对比…',
    dfClose: '返回树',
    dfParseError: '对比文档解析失败',
    dfIdentical: '完全相同',
    dfEmpty: '在上方粘贴另一份 JSON 文档，与当前文档按文本行或 JSON 路径进行比对。',
    dfLayout: '布局',
    dfIgnoreOrder: '忽略键顺序',
    dfIgnoreOrderHint: '对象键相同但顺序不同时视为相同',
    dfMode: '比对方式',
    dfModeText: '文本',
    dfModeTree: '树级',
    dfSide: '并排',
    dfLine: '统一',
    dfScope: '范围',
    dfFull: '完整',
    dfOnlyChanges: '仅差异',
    dfClear: '清空',
    dfAdded: '新增行',
    dfRemoved: '删除行',
    dfAddedNodes: '新增节点',
    dfRemovedNodes: '删除节点',
    dfChangedNodes: '修改节点',
    dfMovedNodes: '移动节点',
    dfColType: '变更',
    dfColPath: 'JSON 路径',
    dfColOld: '当前值',
    dfColNew: '对比值',
    dfTypeAdded: '新增',
    dfTypeRemoved: '删除',
    dfTypeChanged: '修改',
    dfTypeMoved: '移动',
    dfLocate: '在当前文档中定位',
    dfMovedFrom: '移动自 {from}',
    dfTreeTruncated: '仅列出前 {count} 条变更。请缩小对比文档后再查看其余变更。',
    dfFilteredChanges: '匹配 {shown} / {total} 条变更',
    dfNoMatchChanges: '没有匹配当前搜索的变更',
    dfLargeLimited: '文档较大，完整视图已自动限制为仅显示差异附近的片段。',
    dfTooLarge:
      '差异过大，暂不渲染详细对比（+{added} 行 / -{removed} 行）。请缩小对比文档，或使用 JSON 查询检查具体节点。',
    dfPickFile: '选择文件',
    dfCopyPatch: '复制补丁',
    dfCopyPatchHint: '把两份 JSON 的差异复制为 unified diff 补丁文本（标准 git diff 格式，可用 git apply 应用）',
    dfCopied: '已复制',
    dfFileError: '读取文件失败',
    dfFiltered: '匹配 {shown} / {total} 行',
    dfNoMatch: '没有匹配当前搜索的差异行',
    dfDropHint: '拖入 JSON 文件',
  },
};

function loadSaved(core) {
  const saved = core.getSavedState();
  const value = saved && saved.diffView && typeof saved.diffView === 'object' ? saved.diffView : {};
  return {
    other: typeof value.other === 'string' ? value.other : '',
    format: value.format === 'line' ? 'line' : 'side',
    onlyChanges: value.onlyChanges !== false,
    ignoreOrder: value.ignoreOrder !== false,
    mode: value.mode === 'tree' ? 'tree' : 'text',
  };
}

function baseName(path) {
  if (typeof path !== 'string' || !path) return 'document.json';
  const parts = path.split(/[\\/]/);
  return parts[parts.length - 1] || 'document.json';
}

function readFileText(file, done) {
  if (!file) return;
  if (typeof file.text === 'function') {
    Promise.resolve(file.text()).then(
      (text) => done(String(text || '')),
      (error) => done(null, error || new Error('read failed')),
    );
    return;
  }
  if (typeof FileReader !== 'function') {
    done(null, new Error('FileReader unavailable'));
    return;
  }
  const reader = new FileReader();
  reader.onload = () => done(String(reader.result || ''));
  reader.onerror = () => done(null, reader.error || new Error('read failed'));
  reader.readAsText(file);
}

export default {
  id: 'diff',
  title: { zh: 'JSON 对比', en: 'JSON diff' },
  description: {
    zh: '粘贴另一份 JSON 与当前文档进行并排/统一文本比对，或按 JSON 路径查看树级结构差异',
    en: 'Paste another JSON to compare with the open document side by side, unified, or as a structural diff by JSON path',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useEffect, useMemo, useRef, useState } = React;

    const disposeLocale = core.locale.add(MESSAGES);
    const stopBaseStyles = core.styles.add(DIFF2HTML_CSS);
    const stopFeatureStyles = core.styles.add(`
.${C}-diffview{display:flex;flex-direction:column;height:100%;min-height:0;font-size:12px;color:var(--jt-label-primary);background:var(--jt-bg-base)}
.${C}-diffhead{flex:none;display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-difftop{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}
.${C}-diffback{height:24px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;cursor:pointer;white-space:nowrap}
.${C}-diffback:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-diffname{flex:1 1 auto;min-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary);font-size:11px;font-family:var(--jt-font-mono,ui-monospace,monospace)}
.${C}-diffstats{display:inline-flex;gap:5px;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;white-space:nowrap;flex:none}
.${C}-diffadd{color:var(--jt-state-success-primary,#3fb950)}
.${C}-diffdel{color:var(--jt-state-error-primary,#f85149)}
.${C}-diffseg{display:inline-flex;border:1px solid var(--jt-border-l1);border-radius:4px;overflow:hidden;flex:none}
.${C}-diffseg button{height:22px;padding:0 7px;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C}-diffseg button+button{border-left:1px solid var(--jt-border-l1)}
.${C}-diffseg button[aria-pressed="true"]{background:var(--jt-bg-layer-2);color:var(--jt-brand-primary)}
.${C}-diffclear{height:22px;padding:0 7px;border:1px solid var(--jt-border-l1);border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C}-diffclear:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-difffile{display:none}
.${C}-diffview[data-diff-dragover="true"]{box-shadow:inset 0 0 0 2px var(--jt-brand-primary)}
.${C}-difftextarea{width:100%;min-height:58px;max-height:140px;resize:vertical;box-sizing:border-box;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:inherit;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;line-height:1.45;padding:5px 7px}
.${C}-difftextarea::placeholder{color:var(--jt-label-tertiary)}
.${C}-diffbody{flex:1 1 auto;min-height:0;overflow:auto;background:var(--jt-bg-base)}
.${C}-diffnote{flex:none;padding:5px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-tertiary);font-size:10.5px;line-height:1.45}
.${C}-diffbody .d2h-wrapper{background:transparent;color:inherit;font-family:inherit}
.${C}-diffbody .d2h-wrapper.d2h-dark-color-scheme{
  --d2h-dark-bg-color: var(--jt-bg-base, #0d1117);
  --d2h-dark-color: var(--jt-label-primary, #e6edf3);
  --d2h-dark-border-color: var(--jt-border-l1, #30363d);
  --d2h-dark-line-border-color: var(--jt-border-l1, #21262d);
  --d2h-dark-dim-color: var(--jt-label-tertiary, #6e7681);
  --d2h-dark-file-header-bg-color: var(--jt-bg-layer-1, #161b22);
  --d2h-dark-file-header-border-color: var(--jt-border-l1, #30363d);
  --d2h-dark-empty-placeholder-bg-color: var(--jt-bg-layer-2, rgba(110,118,129,.1));
  color:var(--jt-label-primary);
  background:transparent;
}
.${C}-diffbody .d2h-file-wrapper{border:0;border-radius:0;margin:0}
.${C}-diffbody .d2h-file-header{display:none}
.${C}-diffbody .d2h-files-diff{border-top:0}
.${C}-diffbody .d2h-diff-table{font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11.5px;line-height:1.55}
.${C}-diffbody .d2h-file-side-diff{overflow-x:auto}
.${C}-diffbody .d2h-file-side-diff:first-child{border-right:1px solid var(--jt-border-l1)}
.${C}-diffempty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:100%;min-height:160px;padding:24px;box-sizing:border-box;color:var(--jt-label-secondary);text-align:center}
.${C}-diffempty[data-error="true"]{color:var(--jt-state-error-primary)}
.${C}-diffemptyicon{font-size:20px;opacity:.7}
.${C}-diffemptyhint{font-size:11px;color:var(--jt-label-tertiary);max-width:340px}
.${C}-diffchanged{color:var(--jt-state-warning-primary,#d29922)}
.${C}-diffmoved{color:var(--jt-state-info-primary,#58a6ff)}
.${C}-difftreewrap{overflow:auto}
.${C}-difftree{width:100%;border-collapse:collapse;table-layout:fixed;font-size:11.5px}
.${C}-difftree th{position:sticky;top:0;z-index:1;padding:5px 8px;text-align:left;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-secondary);font-weight:500;white-space:nowrap}
.${C}-difftree td{padding:5px 8px;border-bottom:1px solid var(--jt-border-l1);vertical-align:top;word-break:break-word}
.${C}-difftree tbody tr:hover{background:var(--jt-bg-layer-1)}
.${C}-difftree th:nth-child(1),.${C}-difftree td:nth-child(1){width:62px}
.${C}-difftree th:nth-child(2),.${C}-difftree td:nth-child(2){width:38%}
.${C}-difftype{display:inline-block;padding:0 5px;border:1px solid currentColor;border-radius:3px;font-size:10.5px;line-height:17px;white-space:nowrap}
.${C}-difftype[data-type="added"]{color:var(--jt-state-success-primary,#3fb950)}
.${C}-difftype[data-type="removed"]{color:var(--jt-state-error-primary,#f85149)}
.${C}-difftype[data-type="changed"]{color:var(--jt-state-warning-primary,#d29922)}
.${C}-difftype[data-type="moved"]{color:var(--jt-state-info-primary,#58a6ff)}
.${C}-diffpath{font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;line-height:1.5;word-break:break-all}
.${C}-diffpathbtn{padding:0;border:0;background:transparent;color:var(--jt-brand-primary);font:inherit;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;line-height:1.5;text-align:left;word-break:break-all;cursor:pointer}
.${C}-diffpathbtn:hover{text-decoration:underline}
.${C}-diffpathfrom{display:block;margin-top:2px;color:var(--jt-label-tertiary)}
.${C}-diffval{font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;line-height:1.5;white-space:pre-wrap;word-break:break-word}
.${C}-diffval[data-empty="true"]{color:var(--jt-label-tertiary)}
`);

    function diffGlyph() {
      return h(
        'svg',
        {
          width: 14,
          height: 14,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          'aria-hidden': 'true',
        },
        h('rect', { x: 1.5, y: 2.5, width: 13, height: 11, rx: 2 }),
        h('path', { d: 'M4.5 6h2M4.5 9h3M10 6h1.5M11 6v2M10 9h1.5' }),
      );
    }

    function DiffViewMode({ context }) {
      const t = context.t;
      const initial = loadSaved(core);
      const [other, setOther] = useState(initial.other);
      const [settledOther, setSettledOther] = useState(initial.other);
      const [format, setFormat] = useState(initial.format);
      const [onlyChanges, setOnlyChanges] = useState(initial.onlyChanges);
      const [ignoreOrder, setIgnoreOrder] = useState(initial.ignoreOrder);
      const [mode, setMode] = useState(initial.mode);
      const [fileError, setFileError] = useState('');
      const [dragOver, setDragOver] = useState(false);
      const [copiedPatch, setCopiedPatch] = useState(false);
      const [filterStats, setFilterStats] = useState(null);
      const storageKeyRef = useRef(context.storageKey);
      const fileInputRef = useRef(null);
      const diffRootRef = useRef(null);
      const searchFilter = context.filter || null;

      useEffect(() => {
        if (storageKeyRef.current === context.storageKey) return;
        storageKeyRef.current = context.storageKey;
        const saved = loadSaved(core);
        setOther(saved.other);
        setSettledOther(saved.other);
        setFormat(saved.format);
        setOnlyChanges(saved.onlyChanges);
        setIgnoreOrder(saved.ignoreOrder);
        setMode(saved.mode);
      }, [context.storageKey]);

      // Debounce the pasted document: typing stays instant, comparison runs after the user pauses.
      useEffect(() => {
        if (other === settledOther) return undefined;
        const timer = setTimeout(() => {
          setSettledOther(other);
          core.patchState({ diffView: { other, format, onlyChanges, ignoreOrder, mode } });
        }, DEBOUNCE_MS);
        return () => clearTimeout(timer);
      }, [other, settledOther, format, onlyChanges, ignoreOrder, mode]);

      const persist = (patch) => {
        const next = Object.assign({ other, format, onlyChanges, ignoreOrder, mode }, patch);
        core.patchState({ diffView: next });
      };
      const changeOther = (value) => setOther(value);
      const selectFormat = (value) => {
        setFormat(value);
        persist({ format: value });
      };
      const selectScope = (value) => {
        const next = value === 'changes';
        setOnlyChanges(next);
        persist({ onlyChanges: next });
      };
      const selectIgnoreOrder = (value) => {
        setIgnoreOrder(value);
        persist({ ignoreOrder: value });
      };
      const selectMode = (value) => {
        setMode(value);
        persist({ mode: value });
      };
      const clearOther = () => {
        setOther('');
        setSettledOther('');
        setFileError('');
        persist({ other: '' });
      };
      const applyOther = (text) => {
        setOther(text);
        setSettledOther(text);
        setFileError('');
        core.patchState({ diffView: { other: text, format, onlyChanges, ignoreOrder, mode } });
      };
      const loadFile = (file) => {
        if (!file) return;
        readFileText(file, (text, error) => {
          if (error || text == null) {
            setFileError(t('dfFileError'));
            return;
          }
          applyOther(text);
        });
      };
      useEffect(() => {
        if (!copiedPatch) return undefined;
        const timer = setTimeout(() => setCopiedPatch(false), 1400);
        return () => clearTimeout(timer);
      }, [copiedPatch]);

      const tree = context.tree;
      const rootValue = tree && tree.nodes && tree.nodes[tree.rootId] ? tree.nodes[tree.rootId].value : undefined;
      const oldText = useMemo(
        () => (tree ? formatJsonLines(ignoreOrder ? sortJsonKeys(rootValue) : rootValue, 2).join('\n') : ''),
        [tree, rootValue, ignoreOrder],
      );

      const result = useMemo(() => {
        if (mode === 'tree') return { status: 'skipped' };
        if (!tree || !settledOther.trim()) return { status: 'empty' };
        const parsed = parseLooseDocument(settledOther);
        if (!parsed.ok) return { status: 'error', error: parsed.error };
        const newText = formatJsonLines(ignoreOrder ? sortJsonKeys(parsed.value) : parsed.value, 2).join('\n');
        if (oldText === newText) return { status: 'identical' };
        const oldLines = oldText.split('\n');
        const newLines = newText.split('\n');
        const fileName = 'document.json';
        const limitedFull = !onlyChanges && Math.max(oldLines.length, newLines.length) > FULL_LINE_LIMIT;
        const effectiveOnlyChanges = onlyChanges || limitedFull;
        const patch = createTwoFilesPatch(fileName, fileName, oldText, newText, '', '', {
          context: effectiveOnlyChanges ? 3 : Math.max(oldLines.length, newLines.length, 1),
        });
        let added = 0;
        let removed = 0;
        let patchLines = 0;
        for (const line of patch.split('\n')) {
          if (line.startsWith('+++') || line.startsWith('---')) continue;
          patchLines += 1;
          if (line.startsWith('+')) added += 1;
          else if (line.startsWith('-')) removed += 1;
        }
        const counts = { added, removed };
        if (patchLines > PATCH_LINE_LIMIT) return { status: 'too-large', counts, patch };
        const html = renderDiffHtml(patch, {
          drawFileList: false,
          outputFormat: format === 'line' ? 'line-by-line' : 'side-by-side',
          matching: 'words',
          diffStyle: 'word',
          colorScheme: 'dark',
          wrapLines: false,
          showInvisibles: false,
          renderNothingWhenEmpty: true,
        });
        return { status: 'diff', html, counts, limitedFull, patch };
      }, [mode, tree, oldText, settledOther, format, onlyChanges, ignoreOrder]);

      const treeResult = useMemo(() => {
        if (mode !== 'tree') return null;
        if (!tree || !settledOther.trim()) return { status: 'empty' };
        const parsed = parseLooseDocument(settledOther);
        if (!parsed.ok) return { status: 'error', error: parsed.error };
        const diff = diffJson(rootValue, parsed.value, { detectMoves: true, limit: TREE_CHANGE_LIMIT });
        if (diff.counts.total === 0) return { status: 'identical' };
        return { status: 'diff', changes: diff.changes, counts: diff.counts, truncated: diff.truncated };
      }, [mode, tree, rootValue, settledOther]);
      const activeResult = mode === 'tree' ? treeResult : result;

      const filterActive = !!(searchFilter && typeof searchFilter.needle === 'string' && searchFilter.needle);
      useEffect(() => {
        if (!activeResult || activeResult.status !== 'diff' || !filterActive) {
          setFilterStats(null);
          return;
        }
        const root = diffRootRef.current;
        if (!root || typeof root.querySelectorAll !== 'function') return;
        const needle = searchFilter.needle;
        const caseSensitive = !!searchFilter.caseSensitive;
        const useRegex = !!searchFilter.useRegex;
        let regex = null;
        if (useRegex) {
          try {
            regex = new RegExp(needle, caseSensitive ? '' : 'i');
          } catch (error) {
            regex = null;
          }
        }
        const lowerNeedle = needle.toLowerCase();
        const rows =
          mode === 'tree'
            ? Array.from(root.querySelectorAll('[data-diff-row]'))
            : Array.from(root.querySelectorAll('tr')).filter(
                (row) =>
                  typeof row.querySelector === 'function' && row.querySelector('.d2h-code-line, .d2h-code-side-line'),
              );
        let total = 0;
        let shown = 0;
        for (const row of rows) {
          total++;
          const text = row.textContent || '';
          let match;
          if (regex) match = regex.test(text);
          else if (caseSensitive) match = text.includes(needle);
          else match = text.toLowerCase().includes(lowerNeedle);
          if (row.style) row.style.display = match ? '' : 'none';
          if (match) shown++;
        }
        setFilterStats((previous) =>
          previous && previous.total === total && previous.shown === shown ? previous : { total, shown },
        );
      }, [activeResult, mode, filterActive, searchFilter, format]);

      const formatCounts = (counts) =>
        h(
          'span',
          { className: C + '-diffstats', 'data-diff-stats': 'true' },
          h('span', { className: C + '-diffadd', title: t('dfAdded') }, '+' + counts.added),
          h('span', { className: C + '-diffdel', title: t('dfRemoved') }, '-' + counts.removed),
        );
      const formatTreeCounts = (counts) =>
        h(
          'span',
          { className: C + '-diffstats', 'data-diff-stats': 'true', 'data-diff-stats-mode': 'tree' },
          h(
            'span',
            { className: C + '-diffadd', title: t('dfAddedNodes'), 'data-diff-stat': 'added' },
            '+' + counts.added,
          ),
          h(
            'span',
            { className: C + '-diffdel', title: t('dfRemovedNodes'), 'data-diff-stat': 'removed' },
            '-' + counts.removed,
          ),
          h(
            'span',
            { className: C + '-diffchanged', title: t('dfChangedNodes'), 'data-diff-stat': 'changed' },
            '~' + counts.changed,
          ),
          h(
            'span',
            { className: C + '-diffmoved', title: t('dfMovedNodes'), 'data-diff-stat': 'moved' },
            '↔' + counts.moved,
          ),
        );

      const stats =
        mode === 'tree'
          ? activeResult && activeResult.status === 'diff'
            ? formatTreeCounts(activeResult.counts)
            : activeResult && activeResult.status === 'identical'
              ? h('span', { className: C + '-diffstats', 'data-diff-stats': 'true' }, '✓ ' + t('dfIdentical'))
              : null
          : result.status === 'diff' || result.status === 'too-large'
            ? formatCounts(result.counts)
            : result.status === 'identical'
              ? h('span', { className: C + '-diffstats', 'data-diff-stats': 'true' }, '✓ ' + t('dfIdentical'))
              : null;

      const locate = (path) => {
        if (!path || typeof core.selectPath !== 'function') return;
        if (core.selectPath(path) && typeof context.exit === 'function') context.exit();
      };
      const previewValue = (value) => {
        if (value === undefined) return { text: '—', empty: true };
        let text;
        try {
          text = JSON.stringify(value);
        } catch (error) {
          text = String(value);
        }
        if (text === undefined) text = String(value);
        if (text.length > TREE_VALUE_PREVIEW) text = text.slice(0, TREE_VALUE_PREVIEW - 1) + '…';
        return { text, empty: false };
      };
      const valueCell = (value, key) => {
        const preview = previewValue(value);
        return h(
          'td',
          { key, className: C + '-diffval', 'data-empty': preview.empty ? 'true' : 'false' },
          preview.text,
        );
      };
      const renderTreeRow = (change, index) => {
        const typeKey = 'dfType' + change.type[0].toUpperCase() + change.type.slice(1);
        const oldValue = change.type === 'moved' ? change.value : change.left;
        const newValue = change.type === 'moved' ? change.value : change.right;
        let pathCell;
        if (change.type === 'moved') {
          const fromTitle = t('dfMovedFrom').split('{from}').join(change.from);
          pathCell = h(
            'td',
            { key: 'path' },
            h('code', { className: C + '-diffpath' }, change.path),
            h(
              'button',
              {
                type: 'button',
                className: C + '-diffpathbtn ' + C + '-diffpathfrom',
                'data-diff-locate': change.from,
                title: t('dfLocate') + ' · ' + fromTitle,
                onClick: () => locate(change.from),
              },
              '← ' + change.from,
            ),
          );
        } else if (change.type === 'added') {
          pathCell = h('td', { key: 'path' }, h('code', { className: C + '-diffpath' }, change.path));
        } else {
          pathCell = h(
            'td',
            { key: 'path' },
            h(
              'button',
              {
                type: 'button',
                className: C + '-diffpathbtn',
                'data-diff-locate': change.path,
                title: t('dfLocate'),
                onClick: () => locate(change.path),
              },
              change.path,
            ),
          );
        }
        return h(
          'tr',
          {
            key: change.type + ':' + change.path + ':' + index,
            'data-diff-row': 'true',
            'data-diff-type': change.type,
            'data-diff-path': change.path,
          },
          h('td', { key: 'type' }, h('span', { className: C + '-difftype', 'data-type': change.type }, t(typeKey))),
          pathCell,
          valueCell(oldValue, 'old'),
          valueCell(newValue, 'new'),
        );
      };
      const renderTreeBody = () =>
        h(
          React.Fragment,
          null,
          activeResult.truncated
            ? h(
                'div',
                { className: C + '-diffnote', 'data-diff-tree-truncated': 'true' },
                t('dfTreeTruncated').split('{count}').join(String(activeResult.changes.length)),
              )
            : null,
          h(
            'div',
            { className: C + '-difftreewrap' },
            h(
              'table',
              { className: C + '-difftree', 'data-diff-tree': 'true' },
              h(
                'thead',
                null,
                h(
                  'tr',
                  null,
                  h('th', { key: 'type' }, t('dfColType')),
                  h('th', { key: 'path' }, t('dfColPath')),
                  h('th', { key: 'old' }, t('dfColOld')),
                  h('th', { key: 'new' }, t('dfColNew')),
                ),
              ),
              h(
                'tbody',
                null,
                activeResult.changes.map((change, index) => renderTreeRow(change, index)),
              ),
            ),
          ),
        );

      let body;
      if (activeResult.status === 'empty') {
        body = h(
          'div',
          { className: C + '-diffempty', 'data-diff-empty': 'true' },
          h('div', { className: C + '-diffemptyicon' }, '⇄'),
          h('div', null, t('dfEmpty')),
        );
      } else if (activeResult.status === 'error') {
        body = h(
          'div',
          { className: C + '-diffempty', 'data-error': 'true', 'data-diff-error': 'true' },
          h('div', { className: C + '-diffemptyicon' }, '!'),
          h('div', null, t('dfParseError')),
          h('div', { className: C + '-diffemptyhint' }, String(activeResult.error || '')),
        );
      } else if (activeResult.status === 'identical') {
        body = h(
          'div',
          { className: C + '-diffempty', 'data-diff-identical': 'true' },
          h('div', { className: C + '-diffemptyicon' }, '✓'),
          h('div', null, t('dfIdentical')),
        );
      } else if (mode === 'tree') {
        body = renderTreeBody();
      } else if (activeResult.status === 'too-large') {
        const message = t('dfTooLarge')
          .split('{added}')
          .join(String(activeResult.counts.added))
          .split('{removed}')
          .join(String(activeResult.counts.removed));
        body = h(
          'div',
          { className: C + '-diffempty', 'data-diff-too-large': 'true' },
          h('div', { className: C + '-diffemptyicon' }, '⚠'),
          h('div', { 'data-diff-message': 'true' }, message),
        );
      } else {
        const htmlNode = h('div', {
          key: 'diffhtml',
          className: C + '-diffhtml',
          'data-diff-html': 'true',
          dangerouslySetInnerHTML: { __html: activeResult.html },
        });
        body = activeResult.limitedFull
          ? [
              h('div', { key: 'note', className: C + '-diffnote', 'data-diff-note': 'true' }, t('dfLargeLimited')),
              htmlNode,
            ]
          : htmlNode;
      }

      const filterNote =
        filterActive && activeResult && activeResult.status === 'diff'
          ? h(
              'div',
              { className: C + '-diffnote', 'data-diff-filter-stats': 'true' },
              filterStats && filterStats.total > 0 && filterStats.shown === 0
                ? t(mode === 'tree' ? 'dfNoMatchChanges' : 'dfNoMatch')
                : t(mode === 'tree' ? 'dfFilteredChanges' : 'dfFiltered')
                    .split('{shown}')
                    .join(String(filterStats ? filterStats.shown : '…'))
                    .split('{total}')
                    .join(String(filterStats ? filterStats.total : '…')),
            )
          : null;
      return h(
        'div',
        {
          className: C + '-diffview',
          'data-json-tree-diff': 'true',
          'data-diff-dragover': dragOver ? 'true' : 'false',
          onDragOver: (event) => {
            if (event && typeof event.preventDefault === 'function') event.preventDefault();
            setDragOver(true);
          },
          onDragLeave: () => setDragOver(false),
          onDrop: (event) => {
            if (event && typeof event.preventDefault === 'function') event.preventDefault();
            setDragOver(false);
            const file = event && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
            if (file) loadFile(file);
          },
        },
        h(
          'div',
          { className: C + '-diffhead' },
          h(
            'div',
            { className: C + '-difftop' },
            h(
              'button',
              {
                type: 'button',
                className: C + '-diffback',
                'data-diff-close': 'true',
                onClick: () => {
                  if (typeof context.exit === 'function') context.exit();
                },
              },
              '← ' + t('dfClose'),
            ),
            h(
              'span',
              { className: C + '-diffname', title: baseName(context.storageKey) },
              baseName(context.storageKey),
            ),
            stats,
            h(
              'div',
              { className: C + '-diffseg', role: 'group', 'aria-label': t('dfMode') },
              h(
                'button',
                {
                  type: 'button',
                  'data-diff-mode': 'text',
                  'aria-pressed': mode === 'text' ? 'true' : 'false',
                  onClick: () => selectMode('text'),
                },
                t('dfModeText'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  'data-diff-mode': 'tree',
                  'aria-pressed': mode === 'tree' ? 'true' : 'false',
                  onClick: () => selectMode('tree'),
                },
                t('dfModeTree'),
              ),
            ),
            mode === 'text'
              ? h(
                  'div',
                  { className: C + '-diffseg', role: 'group', 'aria-label': t('dfLayout') },
                  h(
                    'button',
                    {
                      type: 'button',
                      'data-diff-layout': 'side',
                      'aria-pressed': format === 'side' ? 'true' : 'false',
                      onClick: () => selectFormat('side'),
                    },
                    t('dfSide'),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      'data-diff-layout': 'line',
                      'aria-pressed': format === 'line' ? 'true' : 'false',
                      onClick: () => selectFormat('line'),
                    },
                    t('dfLine'),
                  ),
                )
              : null,
            mode === 'text'
              ? h(
                  'div',
                  { className: C + '-diffseg', role: 'group', 'aria-label': t('dfScope') },
                  h(
                    'button',
                    {
                      type: 'button',
                      'data-diff-scope': 'full',
                      'aria-pressed': onlyChanges ? 'false' : 'true',
                      onClick: () => selectScope('full'),
                    },
                    t('dfFull'),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      'data-diff-scope': 'changes',
                      'aria-pressed': onlyChanges ? 'true' : 'false',
                      onClick: () => selectScope('changes'),
                    },
                    t('dfOnlyChanges'),
                  ),
                )
              : null,
            mode === 'text'
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-diffclear',
                    'data-diff-ignore-order': ignoreOrder ? 'true' : 'false',
                    'aria-pressed': ignoreOrder ? 'true' : 'false',
                    title: t('dfIgnoreOrderHint'),
                    onClick: () => selectIgnoreOrder(!ignoreOrder),
                  },
                  (ignoreOrder ? '✓ ' : '') + t('dfIgnoreOrder'),
                )
              : null,
            other
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-diffclear',
                    'data-diff-clear': 'true',
                    onClick: clearOther,
                  },
                  t('dfClear'),
                )
              : null,
            h(
              'button',
              {
                type: 'button',
                className: C + '-diffclear',
                'data-diff-pick': 'true',
                title: t('dfPickFile'),
                onClick: () => {
                  if (fileInputRef.current && typeof fileInputRef.current.click === 'function')
                    fileInputRef.current.click();
                },
              },
              t('dfPickFile'),
            ),
            h('input', {
              type: 'file',
              ref: fileInputRef,
              className: C + '-difffile',
              'data-diff-file': 'true',
              accept: '.json,application/json,text/plain',
              onChange: (event) => {
                const input = event && event.target;
                const file = input && input.files && input.files[0];
                if (file) loadFile(file);
                if (input) input.value = '';
              },
            }),
            mode === 'text' && result.patch
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-diffclear',
                    'data-diff-copy-patch': 'true',
                    title: t('dfCopyPatchHint'),
                    onClick: () => {
                      if (core.copy(result.patch)) setCopiedPatch(true);
                    },
                  },
                  copiedPatch ? '✓ ' + t('dfCopied') : t('dfCopyPatch'),
                )
              : null,
            dragOver ? h('span', { className: C + '-diffnote' }, t('dfDropHint')) : null,
          ),
          fileError
            ? h(
                'div',
                {
                  className: C + '-diffnote',
                  'data-diff-file-error': 'true',
                  style: { color: 'var(--jt-state-error-primary)' },
                },
                fileError,
              )
            : null,
          h('textarea', {
            className: C + '-difftextarea',
            'data-diff-input': 'true',
            'aria-label': t('dfPlaceholder'),
            placeholder: t('dfPlaceholder'),
            spellCheck: false,
            value: other,
            onChange: (event) => changeOther(event.target.value),
            onBlur: () => {
              persist({ other });
            },
            onDragOver: (event) => {
              if (event && typeof event.preventDefault === 'function') event.preventDefault();
              setDragOver(true);
            },
            onDrop: (event) => {
              if (event && typeof event.preventDefault === 'function') event.preventDefault();
              setDragOver(false);
              const file = event && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
              if (file) loadFile(file);
            },
          }),
        ),
        filterNote,
        h('div', { className: C + '-diffbody', ref: diffRootRef }, body),
      );
    }

    const stopMode = core.viewModes.add({
      id: 'diff',
      order: 40,
      label: (context) => context.t('dfTitle'),
      title: (context) => context.t('dfTitle'),
      icon: () => diffGlyph(),
      available: () => true,
      render: (context) => h(DiffViewMode, { context }),
    });

    return () => {
      try {
        stopMode();
      } catch (error) {
        /* ignore */
      }
      try {
        stopFeatureStyles();
      } catch (error) {
        /* ignore */
      }
      try {
        stopBaseStyles();
      } catch (error) {
        /* ignore */
      }
      try {
        disposeLocale();
      } catch (error) {
        /* ignore */
      }
    };
  },
};
