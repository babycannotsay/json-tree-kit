/* key-summary — bundled plugin: saved label → JSONPath fields, auto-applied
   by a structure signature so arriving data shows the values worth watching. */
import {
  aggregateMatches,
  applyVariableChanges,
  compileItemPaths,
  evaluateTemplate,
  extractRepeatedKeyVars,
  fileKeyFromStorageKey,
  listVarReferences,
  locateOriginalPath,
  nextVarName,
  normalizeVars,
  resolveConfig,
  structureSignature,
} from '../src/models/key-summary-model.js';
import { appendJsonPathKey, toJsonPath } from '../src/models/json-path.js';
import { rawCellValueText } from '../src/models/cell-format.js';
import { TableSurface } from '../src/client/table-kit.js';
import { createCompactJsonTree } from '../src/client/compact-json-tree.js';
import { ResultPanel } from '../src/client/result-kit.js';
import { askConfirm, askTemplateName, featureCss, statusText } from './key-summary/helpers.js';
import { createController } from './key-summary/controller.js';

const EMPTY_EVALUATION = { rows: [], totalHits: 0 };

function selectionLabel(node, core) {
  if (!node) return '';
  if (node.parentId === undefined || node.parentId < 0) return core.translate('ksRootLabel');
  if (node.inArray) return core.translate('ksArrayItemLabel').replace('{n}', String(node.key));
  return String(node.key == null ? '' : node.key);
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/* Shape a displayed value for the table view. Arrays of objects become one
   row per element with a column per discovered key; arrays of scalars get a
   single value column; plain objects become field/value rows. Mixed arrays
   have no sensible table shape and return null (JSON only). Every cell keeps
   a relative path so it can be mapped back to the original document. */
function buildKeyTable(value) {
  if (isPlainObject(value)) {
    return {
      hasIndex: false,
      columns: [
        { key: 'field', labelKey: 'ksTableField', kind: 'field' },
        { key: 'value', labelKey: 'ksTableValue', kind: 'value' },
      ],
      rows: Object.keys(value).map((key) => ({
        index: null,
        cells: [
          { value: key, relativePath: appendJsonPathKey('$', key), kind: 'field', present: true },
          {
            value: value[key],
            relativePath: appendJsonPathKey('$', key),
            kind: isPlainObject(value[key]) || Array.isArray(value[key]) ? 'json' : 'value',
            present: true,
          },
        ],
      })),
    };
  }
  if (!Array.isArray(value)) return null;
  const objectRows = value.filter(isPlainObject).length;
  const otherRows = value.length - objectRows;
  if (objectRows > 0 && otherRows > 0) return null;
  if (objectRows === 0) {
    return {
      hasIndex: true,
      columns: [{ key: 'value', labelKey: 'ksTableValue', kind: 'value' }],
      rows: value.map((item, index) => ({
        index,
        cells: [
          {
            value: item,
            relativePath: '$[' + index + ']',
            kind: isPlainObject(item) || Array.isArray(item) ? 'json' : 'value',
            present: true,
          },
        ],
      })),
    };
  }
  const keys = [];
  const seen = new Set();
  for (const item of value) {
    for (const key of Object.keys(item)) {
      if (seen.has(key)) continue;
      seen.add(key);
      keys.push(key);
    }
  }
  return {
    hasIndex: true,
    columns: keys.map((key) => ({ key, labelKey: null, kind: 'value' })),
    rows: value.map((item, index) => ({
      index,
      cells: keys.map((key) => {
        const present = Object.prototype.hasOwnProperty.call(item, key);
        const cellValue = item[key];
        return {
          value: cellValue,
          relativePath: appendJsonPathKey('$[' + index + ']', key),
          kind: isPlainObject(cellValue) || Array.isArray(cellValue) ? 'json' : 'value',
          present,
        };
      }),
    })),
  };
}

function viewModesFor(value, table) {
  if (Array.isArray(value)) return table ? ['table', 'json'] : ['json'];
  if (isPlainObject(value)) return ['json', 'table'];
  return ['json', 'text'];
}

function defaultViewMode(value, table) {
  if (Array.isArray(value) && table) return 'table';
  if (isPlainObject(value)) return 'json';
  return 'json';
}

/* Editable text for a shared variable's value: field sets are comma-spaced
   key lists, path fragments are raw text. */
function varValueDraft(variable) {
  return variable.kind === 'keys' && Array.isArray(variable.value)
    ? variable.value.join(', ')
    : String(variable.value || '');
}

const MESSAGES = {
  en: {
    ksTitle: 'Key info',
    ksHits: '{n} matches',
    ksConfigure: 'Configure',
    ksDone: 'Done',
    ksTemplate: 'Template',
    ksTemplateTabs: 'Templates',
    ksTemplateMenu: 'Add template',
    ksAuto: 'Auto-match',
    ksNone: 'No template',
    ksNewTemplate: 'New template from this data',
    ksNewTemplateDefault: 'My template',
    ksCreatedTemplate: 'Created template: {name}',
    ksDeletedTemplate: 'Template deleted',
    ksDeleteTemplate: 'Delete template',
    ksNoTemplateToDelete: 'No template to delete',
    ksDeleteTemplateConfirm: 'Delete template "{name}"?',
    ksImportOverwriteConfirm:
      'A template named "{name}" already exists. OK overwrites it; Cancel saves it as "{copy}".',
    ksMismatchShort: 'Unmatched',
    ksMismatchTag: 'does not match this data',
    ksTemplateMismatch: 'This template was created for a different data structure; results may be incomplete or empty.',
    ksTemplateName: 'Template name',
    ksNoTemplate: 'No template matches this data structure. Create one, then add the fields you care about.',
    ksNoItems: 'No items yet. Click "Configure" to add labels and JSONPath expressions.',
    ksSignature: 'Structure signature',
    ksUseCurrentSignature: 'Use current structure',
    ksUseCurrentSignatureHint: 'Make this template match the current data structure',
    ksEmptySignature: '(none)',
    ksAddItem: 'Add label',
    ksAddFromSelection: 'Add from selection',
    ksAddSelectedPath: 'Add selected node path',
    ksEditEmpty: 'No labels yet. Use "Add label" on the left to start.',
    ksNeedSelection: 'Select a node in the tree first',
    ksItemLabel: 'Label',
    ksItemPath: 'JSONPath',
    ksItemPathHint: 'One JSONPath per line; ${name} inserts a shared variable',
    ksVars: 'Variables',
    ksVarsTitle: 'Shared variables',
    ksVarsEmpty:
      'No shared variables yet. Field sets fill [...] with quoted keys; path fragments can be reused anywhere in a path.',
    ksAddKeysVar: 'Field set',
    ksAddFragmentVar: 'Path fragment',
    ksVarsSave: 'Save',
    ksVarsCancel: 'Cancel',
    ksVarsDirty:
      'Unsaved variable changes. Click Save to apply them to the paths; evaluation keeps using the saved values until then.',
    ksVarsSaved: 'Variables saved',
    ksVarsDiscardConfirm: 'Unsaved variable changes will be discarded. Continue?',
    ksVarDefaultKeysName: 'fields',
    ksVarDefaultFragmentName: 'prefix',
    ksVarName: 'Variable name',
    ksVarValueKeys: 'Field names, separated by commas or new lines',
    ksVarValueFragment: 'Path fragment, for example $.data.businessDataDTO',
    ksVarKindKeys: 'Field set (quoted key list)',
    ksVarKindFragment: 'Path fragment',
    ksVarUsage: '{n} paths',
    ksRemoveVar: 'Remove variable',
    ksVarsHint:
      'Write ${name} in a path to use a saved variable. Field sets render as "a","b" inside [...]; path fragments may reference other variables; $${ is a literal ${. Variable edits take effect after Save.',
    ksInsertVar: 'Insert:',
    ksExpandedPaths: 'Expanded JSONPath',
    ksExtractVars: 'Extract repeated fields',
    ksExtractVarsHint:
      'Turn quoted key lists (like ["a","b"]) shared by two or more path lines into a field-set variable',
    ksVarsExtractedStaged: 'Staged {n} shared field set(s); click Save to apply',
    ksNoRepeatedFields: 'No repeated quoted field lists to extract',
    ksRemoveItem: 'Remove label',
    ksImport: 'Import',
    ksImportTemplate: 'Import template…',
    ksImportFile: 'Choose a JSON file to import',
    ksImportedTemplate: 'Imported template: {name} ({n} items)',
    ksImportedTemplateSkipped: 'Imported template: {name} ({n} items, {skipped} paths skipped)',
    ksImportFailed: 'Import failed: could not read the template JSON',
    ksInvalidPath: 'Invalid JSONPath',
    ksNoHits: 'No matches',
    ksViewModes: 'Display mode',
    ksViewJson: 'JSON',
    ksViewTable: 'Table',
    ksViewText: 'Text',
    ksTableField: 'Field',
    ksTableValue: 'Value',
    ksNoRows: 'No rows to show',
    ksLocate: 'Reveal in tree',
    ksClose: 'Collapse key info',
    ksStorageError: 'Could not save configuration to browser storage',
    ksUntitledItem: 'Untitled item',
    ksRootLabel: 'root',
    ksArrayItemLabel: 'item {n}',
  },
  zh: {
    ksTitle: '关键信息',
    ksHits: '{n} 项命中',
    ksConfigure: '配置',
    ksDone: '完成',
    ksTemplate: '模板',
    ksTemplateTabs: '模板',
    ksTemplateMenu: '添加模板',
    ksAuto: '自动匹配',
    ksNone: '无模板',
    ksNewTemplate: '从当前数据新建模板',
    ksNewTemplateDefault: '我的模板',
    ksCreatedTemplate: '已新建模板：{name}',
    ksDeletedTemplate: '已删除模板',
    ksDeleteTemplate: '删除模板',
    ksNoTemplateToDelete: '没有可删除的模板',
    ksDeleteTemplateConfirm: '确定删除模板“{name}”？',
    ksImportOverwriteConfirm: '已有同名模板“{name}”。点“确定”覆盖原模板；点“取消”另存为“{copy}”。',
    ksMismatchShort: '不匹配',
    ksMismatchTag: '与当前数据不匹配',
    ksTemplateMismatch: '此模板对应的数据结构与当前文档不同，结果可能不完整或为空。',
    ksTemplateName: '模板名称',
    ksNoTemplate: '当前数据结构没有匹配的模板。新建一个，再添加你要关注的字段。',
    ksNoItems: '还没有条目。点击“配置”添加标签和 JSONPath。',
    ksSignature: '结构签名',
    ksUseCurrentSignature: '用当前结构',
    ksUseCurrentSignatureHint: '让此模板匹配当前数据结构',
    ksEmptySignature: '（空）',
    ksAddItem: '添加标签',
    ksAddFromSelection: '从选中节点添加',
    ksAddSelectedPath: '加入选中节点路径',
    ksEditEmpty: '还没有标签。点击左侧的“添加标签”开始。',
    ksNeedSelection: '请先在树中选中一个节点',
    ksItemLabel: '标签',
    ksItemPath: 'JSONPath',
    ksItemPathHint: '每行一条 JSONPath；${name} 引用共享变量',
    ksVars: '变量',
    ksVarsTitle: '共享变量',
    ksVarsEmpty: '还没有共享变量。字段集用于 [...] 内的带引号字段列表；路径片段可复用在路径任意位置。',
    ksAddKeysVar: '字段集',
    ksAddFragmentVar: '路径片段',
    ksVarsSave: '保存',
    ksVarsCancel: '取消',
    ksVarsDirty: '变量有未保存的修改，点击“保存”后才会写入路径并生效；此前求值仍使用已保存的值。',
    ksVarsSaved: '变量已保存',
    ksVarsDiscardConfirm: '有未保存的变量修改，继续将放弃这些修改。确定继续？',
    ksVarDefaultKeysName: '字段集',
    ksVarDefaultFragmentName: '路径片段',
    ksVarName: '变量名',
    ksVarValueKeys: '字段名，用逗号或换行分隔',
    ksVarValueFragment: '路径片段，例如 $.data.businessDataDTO',
    ksVarKindKeys: '字段集（带引号的字段列表）',
    ksVarKindFragment: '路径片段',
    ksVarUsage: '被 {n} 条路径引用',
    ksRemoveVar: '删除变量',
    ksVarsHint:
      '在路径中写 ${name} 引用已保存的变量。字段集在 [...] 内渲染为 "a","b"；路径片段可再引用其他变量；$${ 表示字面量 ${。修改变量后点击“保存”生效。',
    ksInsertVar: '插入：',
    ksExpandedPaths: '展开后的 JSONPath',
    ksExtractVars: '提取重复字段',
    ksExtractVarsHint: '把两条及以上路径共用的带引号字段列表（如 ["a","b"]）提取为字段集变量',
    ksVarsExtractedStaged: '已暂存 {n} 个共享字段集，点击“保存”后生效',
    ksNoRepeatedFields: '没有可提取的重复字段列表',
    ksRemoveItem: '删除标签',
    ksImport: '导入',
    ksImportTemplate: '导入模板…',
    ksImportFile: '选择要导入的 JSON 文件',
    ksImportedTemplate: '已导入模板：{name}（{n} 条）',
    ksImportedTemplateSkipped: '已导入模板：{name}（{n} 条，跳过 {skipped} 条路径）',
    ksImportFailed: '导入失败：无法读取模板 JSON',
    ksInvalidPath: '无效的 JSONPath',
    ksNoHits: '未命中',
    ksViewModes: '展示方式',
    ksViewJson: 'JSON',
    ksViewTable: '表格',
    ksViewText: '文本',
    ksTableField: '字段',
    ksTableValue: '值',
    ksNoRows: '没有可展示的行',
    ksLocate: '在树中定位',
    ksClose: '收起关键信息',
    ksStorageError: '无法保存配置到浏览器存储',
    ksUntitledItem: '未命名条目',
    ksRootLabel: '根',
    ksArrayItemLabel: '项 {n}',
  },
};

export default {
  id: 'key-summary',
  title: { zh: '关键信息', en: 'Key info' },
  description: {
    zh: '用结构签名自动套用「标签 → JSONPath」模板；按标签查看还原成 JSON 的关键信息，并可在树中定位节点',
    en: 'Auto-apply label → JSONPath templates by data structure signature; browse key info as JSON per label and reveal nodes in the tree',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useState, useEffect, useMemo, useRef } = React;
    const CompactJsonTree = createCompactJsonTree({ h, C, React });
    const strokeProps = {
      width: 14,
      height: 14,
      viewBox: '0 0 16 16',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.5,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
      focusable: 'false',
    };
    const icon = (kind) => {
      if (kind === 'plus') return h('svg', strokeProps, h('path', { d: 'M8 3v10M3 8h10' }));
      if (kind === 'check') return h('svg', strokeProps, h('path', { d: 'M3 8.4l3.2 3.2L13 4.6' }));
      return h('svg', strokeProps, h('path', { d: 'M11.1 2.4l2.5 2.5-7.9 7.9-3.1.7.7-3.1 7.8-8z' }));
    };

    /* One row of the shared-variable draft editor. The name is committed on
       blur/Enter (the parent rejects empty or duplicate names); the value is
       edited live in the draft so the usage preview updates while typing.
       Nothing here touches the saved template until the panel is saved. */
    function VarRow({ variable, index, usage, onRename, onPatch, onRemove }) {
      const keysMode = variable.kind === 'keys';
      const [nameDraft, setNameDraft] = useState(variable.name);
      const [valueDraft, setValueDraft] = useState(() => varValueDraft(variable));
      useEffect(() => {
        setNameDraft(variable.name);
        setValueDraft(varValueDraft(variable));
      }, [variable.name, variable.kind]);
      const commitName = () => {
        const next = nameDraft.trim();
        if (!next || next === variable.name) {
          setNameDraft(variable.name);
          return;
        }
        if (onRename(next)) setNameDraft(next);
        else setNameDraft(variable.name);
      };
      return h(
        'div',
        { className: C + '-ks-varrow', 'data-ks-var-row': 'true', 'data-ks-var-index': String(index) },
        h('input', {
          type: 'text',
          className: C + '-ks-input ' + C + '-ks-varname',
          value: nameDraft,
          placeholder: core.translate('ksVarName'),
          title: core.translate('ksVarName'),
          'aria-label': core.translate('ksVarName') + ' ' + (index + 1),
          'data-ks-var-name': 'true',
          spellCheck: false,
          onChange: (event) => setNameDraft(event.target.value),
          onBlur: commitName,
          onKeyDown: (event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (event.currentTarget && typeof event.currentTarget.blur === 'function') event.currentTarget.blur();
            }
          },
        }),
        h(
          'select',
          {
            className: C + '-ks-select',
            value: variable.kind,
            'aria-label': core.translate('ksVarKindKeys') + ' / ' + core.translate('ksVarKindFragment'),
            'data-ks-var-kind': 'true',
            onChange: (event) => {
              const kind = event.target.value === 'keys' ? 'keys' : 'fragment';
              onPatch({ kind, value: kind === 'keys' ? [] : '' });
            },
          },
          h('option', { value: 'keys' }, core.translate('ksVarKindKeys')),
          h('option', { value: 'fragment' }, core.translate('ksVarKindFragment')),
        ),
        keysMode
          ? h('textarea', {
              className: C + '-ks-input ' + C + '-ks-patheditarea ' + C + '-ks-varvalue',
              value: valueDraft,
              placeholder: core.translate('ksVarValueKeys'),
              title: core.translate('ksVarValueKeys'),
              'aria-label': core.translate('ksVarValueKeys') + ': ' + variable.name,
              'data-ks-var-value': 'true',
              spellCheck: false,
              rows: 2,
              onChange: (event) => {
                const text = event.target.value;
                setValueDraft(text);
                onPatch({
                  value: text
                    .split(/[\n,]/)
                    .map((part) => part.trim())
                    .filter(Boolean),
                });
              },
            })
          : h('input', {
              type: 'text',
              className: C + '-ks-input ' + C + '-ks-varvalue',
              value: valueDraft,
              placeholder: core.translate('ksVarValueFragment'),
              title: core.translate('ksVarValueFragment'),
              'aria-label': core.translate('ksVarValueFragment') + ': ' + variable.name,
              'data-ks-var-value': 'true',
              spellCheck: false,
              onChange: (event) => {
                const text = event.target.value;
                setValueDraft(text);
                onPatch({ value: text });
              },
            }),
        h(
          'span',
          { className: C + '-ks-varusage', 'data-ks-var-usage': 'true' },
          core.translate('ksVarUsage').replace('{n}', String(usage)),
        ),
        h(
          'button',
          {
            type: 'button',
            className: C + '-ks-iconbtn',
            'data-ks-remove-var': 'true',
            title: core.translate('ksRemoveVar'),
            'aria-label': core.translate('ksRemoveVar') + ': ' + variable.name,
            onClick: () => onRemove(),
          },
          '×',
        ),
      );
    }

    function makeVarDraft(entry, key) {
      const value =
        entry.kind === 'keys' && Array.isArray(entry.value)
          ? entry.value.slice()
          : String(entry.value == null ? '' : entry.value);
      return { key, source: entry.name, name: entry.name, kind: entry.kind, value };
    }

    /* Template-level editor for shared variables (field sets and path
       fragments). Every edit — add, rename, kind/value changes, removal and
       extraction — is staged in this panel's draft; nothing reaches the
       template, its paths, evaluation or storage until "Save" is clicked. */
    function VarsPanel({ template, controller, onDirtyChange }) {
      const seqRef = useRef(0);
      const nextKey = () => 'draft-' + (seqRef.current += 1);
      const savedVars = Array.isArray(template.vars) ? template.vars : [];
      const savedKey = JSON.stringify(savedVars);
      const draftFromSaved = () => savedVars.map((entry) => makeVarDraft(entry, nextKey()));
      const [draft, setDraft] = useState(draftFromSaved);
      const [extractions, setExtractions] = useState([]);
      const lastSavedRef = useRef(savedKey);
      /* A save, import or other external variable change resets the draft to
         what is actually stored now. */
      useEffect(() => {
        if (lastSavedRef.current === savedKey) return;
        lastSavedRef.current = savedKey;
        setDraft((Array.isArray(template.vars) ? template.vars : []).map((entry) => makeVarDraft(entry, nextKey())));
        setExtractions([]);
      }, [savedKey]);
      const currentVars = draft.map(({ name, kind, value }) => ({ name, kind, value }));
      const renames = draft
        .filter((entry) => entry.source && entry.source !== entry.name)
        .map((entry) => ({ from: entry.source, to: entry.name }));
      const effectiveExtractions = extractions
        .map((rule) => {
          const target = draft.find((entry) => entry.key === rule.key);
          if (!target || target.kind !== 'keys' || !Array.isArray(target.value) || target.value.length === 0) {
            return null;
          }
          return { name: target.name, keys: rule.keys };
        })
        .filter(Boolean);
      const payload = { vars: currentVars, renames, extractions: effectiveExtractions };
      const dirty = JSON.stringify(currentVars) !== savedKey;
      /* What the template would look like after Save: used only to preview
         reference counts per draft variable. */
      const projected = useMemo(() => applyVariableChanges(template, payload), [template, draft, extractions]);
      const usages = draft.map((variable) => {
        let count = 0;
        for (const item of projected.items) {
          for (const path of item.paths) {
            if (listVarReferences(path).indexOf(variable.name) !== -1) count += 1;
          }
        }
        return count;
      });
      useEffect(() => {
        if (typeof onDirtyChange === 'function') onDirtyChange(dirty);
      }, [dirty, onDirtyChange]);
      useEffect(
        () => () => {
          if (typeof onDirtyChange === 'function') onDirtyChange(false);
        },
        [onDirtyChange],
      );

      const add = (kind) => {
        const base = core.translate(kind === 'keys' ? 'ksVarDefaultKeysName' : 'ksVarDefaultFragmentName');
        const name = nextVarName(currentVars, base);
        const entry = { key: nextKey(), source: null, name, kind, value: kind === 'keys' ? [] : '' };
        setDraft((previous) => previous.concat([entry]));
      };
      const patch = (key, changes) =>
        setDraft((previous) =>
          previous.map((entry) => (entry.key === key ? Object.assign({}, entry, changes) : entry)),
        );
      const rename = (key, next) => {
        const target = draft.find((entry) => entry.key === key);
        if (!target) return false;
        const name = next.trim();
        if (!name) return false;
        if (name === target.name) return true;
        if (draft.some((entry) => entry.key !== key && entry.name === name)) return false;
        patch(key, { name });
        return true;
      };
      /* Removal only edits the draft; Save is the confirmation point, so no
         extra dialog is needed even when paths still reference the variable. */
      const remove = (key) => {
        setDraft((draftEntries) => draftEntries.filter((entry) => entry.key !== key));
        setExtractions((rules) => rules.filter((rule) => rule.key !== key));
      };
      const extract = () => {
        const probe = { ...projected, vars: normalizeVars(currentVars) };
        const result = extractRepeatedKeyVars(probe, core.translate('ksVarDefaultKeysName'));
        if (result.added.length === 0) {
          controller.setStatus({ kind: 'ok', key: 'ksNoRepeatedFields', params: null });
          return;
        }
        const newEntries = result.added.map((entry) => ({
          key: nextKey(),
          source: null,
          name: entry.name,
          kind: 'keys',
          value: entry.value.slice(),
        }));
        setDraft((previous) => previous.concat(newEntries));
        setExtractions((previous) =>
          previous.concat(
            newEntries.map((entry, entryIndex) => ({
              key: entry.key,
              keys: result.rules[entryIndex].keys.slice(),
            })),
          ),
        );
        controller.setStatus({ kind: 'ok', key: 'ksVarsExtractedStaged', params: { n: result.added.length } });
      };
      const save = () => {
        if (!dirty) return;
        controller.saveVars(template.id, payload);
        controller.setStatus({ kind: 'ok', key: 'ksVarsSaved', params: null });
      };
      const discard = () => {
        setExtractions([]);
        setDraft((Array.isArray(template.vars) ? template.vars : []).map((entry) => makeVarDraft(entry, nextKey())));
      };
      return h(
        'div',
        { className: C + '-ks-vars', 'data-ks-vars-panel': 'true' },
        h(
          'div',
          { className: C + '-ks-varshead' },
          h('span', { className: C + '-ks-varslabel' }, core.translate('ksVarsTitle')),
          h(
            'button',
            {
              type: 'button',
              className: C + '-ks-btn ' + C + '-ks-smallbtn',
              'data-ks-add-var': 'keys',
              onClick: () => add('keys'),
            },
            '＋ ' + core.translate('ksAddKeysVar'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-ks-btn ' + C + '-ks-smallbtn',
              'data-ks-add-var': 'fragment',
              onClick: () => add('fragment'),
            },
            '＋ ' + core.translate('ksAddFragmentVar'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-ks-btn ' + C + '-ks-smallbtn',
              'data-ks-extract-vars': 'true',
              title: core.translate('ksExtractVarsHint'),
              onClick: extract,
            },
            core.translate('ksExtractVars'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-ks-btn ' + C + '-ks-smallbtn ' + C + '-ks-btnprimary',
              'data-ks-vars-save': 'true',
              disabled: !dirty,
              onClick: save,
            },
            core.translate('ksVarsSave'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-ks-btn ' + C + '-ks-smallbtn',
              'data-ks-vars-cancel': 'true',
              disabled: !dirty,
              onClick: discard,
            },
            core.translate('ksVarsCancel'),
          ),
        ),
        dirty
          ? h(
              'div',
              { className: C + '-ks-varsdirty', 'data-ks-vars-dirty': 'true', role: 'status' },
              core.translate('ksVarsDirty'),
            )
          : null,
        draft.length === 0
          ? h('div', { className: C + '-ks-hint', 'data-ks-vars-empty': 'true' }, core.translate('ksVarsEmpty'))
          : null,
        draft.map((variable, index) =>
          h(VarRow, {
            key: variable.key + ':' + variable.kind,
            variable,
            index,
            usage: usages[index],
            onRename: (next) => rename(variable.key, next),
            onPatch: (changes) => patch(variable.key, changes),
            onRemove: () => remove(variable.key),
          }),
        ),
        h('div', { className: C + '-ks-hint' }, core.translate('ksVarsHint')),
      );
    }

    function useController(controller) {
      const [, force] = useState(0);
      useEffect(() => {
        let active = true;
        const unsubscribe = controller.subscribe(() => {
          if (active) force((value) => value + 1);
        });
        return () => {
          active = false;
          if (typeof unsubscribe === 'function') unsubscribe();
        };
      }, [controller]);
      return controller.getState();
    }

    function KeySummaryPanel({ controller, context }) {
      const state = useController(controller);
      const tree = (context && context.tree) || core.getTree();
      const storageKey = context && typeof context.storageKey === 'string' ? context.storageKey : core.getStorageKey();
      const fileKey = fileKeyFromStorageKey(storageKey, core.storagePrefix || undefined);
      const rootNode = tree && tree.nodes ? tree.nodes[tree.rootId] : null;
      const rootValue = rootNode ? rootNode.value : undefined;
      const signature = useMemo(() => (rootNode ? structureSignature(rootValue) : ''), [rootNode, rootValue]);
      const resolved = useMemo(
        () => resolveConfig(state.config, fileKey, signature),
        [state.config, fileKey, signature],
      );
      const template = resolved.template;
      const fileInputRef = useRef(null);
      const [picked, setPicked] = useState(null);
      const [labelDraft, setLabelDraft] = useState(null);
      const [nameDraft, setNameDraft] = useState(null);
      const [viewChoices, setViewChoices] = useState({});
      const [menuOpen, setMenuOpen] = useState(false);
      const [varsOpen, setVarsOpen] = useState(false);
      const [varsDirty, setVarsDirty] = useState(false);
      const menuRef = useRef(null);
      const pathInputRef = useRef(null);
      const pathCursorRef = useRef(null);
      useEffect(() => {
        if (!menuOpen) return undefined;
        const closeOnOutside = (event) => {
          if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
        };
        const closeOnEscape = (event) => {
          if (event.key === 'Escape') setMenuOpen(false);
        };
        document.addEventListener('mousedown', closeOnOutside);
        document.addEventListener('keydown', closeOnEscape);
        return () => {
          document.removeEventListener('mousedown', closeOnOutside);
          document.removeEventListener('keydown', closeOnEscape);
        };
      }, [menuOpen]);
      /* Evaluating paths only happens while this pane is on screen. */
      const active = !!(context && context.resultActive);
      const evaluation = useMemo(() => {
        if (!active || !template || !rootNode) return EMPTY_EVALUATION;
        return evaluateTemplate(rootValue, template, (value, expression) => core.jsonpath.evaluate(value, expression));
      }, [active, template, rootValue, rootNode]);

      /* Pending variable drafts live only inside the variables panel; ask
         before actions that would unmount it and lose those edits. */
      const confirmDiscardVars = () => {
        if (!varsDirty) return true;
        return askConfirm(core.translate('ksVarsDiscardConfirm'));
      };

      const createFromCurrent = () => {
        if (!rootNode) return;
        if (!confirmDiscardVars()) return;
        const name = askTemplateName(core, core.translate('ksNewTemplateDefault'));
        if (!name) return;
        controller.createTemplate(fileKey, name, signature);
        controller.setSettingsOpen(true);
      };

      const openImport = () => {
        if (!confirmDiscardVars()) return;
        if (fileInputRef.current) fileInputRef.current.click();
      };

      const addFromSelection = () => {
        if (!template) return;
        const node = core.getSelectedNode ? core.getSelectedNode() : context && context.selectedNode;
        const rawPath = core.getSelectedPath ? core.getSelectedPath() : context && context.selectedPath;
        if (!node || !rawPath) {
          controller.setStatus({ kind: 'error', key: 'ksNeedSelection', params: null });
          return;
        }
        const added = controller.addItem(template.id, {
          label: selectionLabel(node, core),
          paths: [toJsonPath(rawPath)],
        });
        if (added && added.id) setPicked({ templateId: template.id, itemId: added.id });
      };

      const statusNode = state.status
        ? h(
            'div',
            {
              key: 'status',
              className: C + '-ks-status',
              'data-kind': state.status.kind,
              'data-ks-status': 'true',
              role: state.status.kind === 'error' ? 'alert' : 'status',
            },
            statusText(core, state.status),
          )
        : null;

      const templateMismatch = !!template && !!signature && template.signature !== signature;

      const deleteTemplate = (entry) => {
        const question = statusText(core, {
          key: 'ksDeleteTemplateConfirm',
          params: { name: entry.name },
        });
        if (!askConfirm(question)) return;
        controller.deleteTemplate(entry.id);
      };

      const templateBar = resolved.templates.length
        ? h(
            'div',
            { key: 'templates', className: C + '-ks-templatebar', 'data-ks-template-bar': 'true' },
            h(
              'div',
              {
                className: C + '-ks-templatetabs',
                role: 'tablist',
                'aria-label': core.translate('ksTemplateTabs'),
                'data-ks-template-tabs': 'true',
              },
              resolved.templates.map((entry) => {
                const matches = !!signature && entry.signature === signature;
                const selected = !!template && template.id === entry.id;
                return h(
                  'span',
                  {
                    key: entry.id,
                    className: C + '-ks-templatetabwrap',
                  },
                  h(
                    'button',
                    {
                      type: 'button',
                      role: 'tab',
                      'aria-selected': selected ? 'true' : 'false',
                      className: C + '-ks-templatetab' + (matches ? '' : ' ' + C + '-ks-templatetab-unmatched'),
                      'data-ks-template-tab': entry.id,
                      'data-ks-template-matched': matches ? 'true' : 'false',
                      title: entry.name + (matches ? '' : ' · ' + core.translate('ksMismatchTag')),
                      onClick: () => {
                        setMenuOpen(false);
                        if ((!template || entry.id !== template.id) && !confirmDiscardVars()) return;
                        controller.applyTemplate(fileKey, entry.id, signature);
                      },
                    },
                    h('span', { className: C + '-ks-templatetablabel' }, entry.name),
                    matches
                      ? null
                      : h(
                          'span',
                          {
                            className: C + '-ks-templatetabtag',
                            'data-ks-template-unmatched-tag': 'true',
                          },
                          core.translate('ksMismatchShort'),
                        ),
                  ),
                  selected
                    ? h(
                        'button',
                        {
                          type: 'button',
                          className: C + '-ks-templatetabdel',
                          'data-ks-delete-template': 'true',
                          title: core.translate('ksDeleteTemplate') + ': ' + entry.name,
                          'aria-label': core.translate('ksDeleteTemplate') + ': ' + entry.name,
                          onClick: () => deleteTemplate(entry),
                        },
                        '×',
                      )
                    : null,
                );
              }),
            ),
            h(
              'div',
              { className: C + '-ks-templatemenu', ref: menuRef },
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-ks-btn ' + C + '-ks-menubtn',
                  'data-ks-template-menu': 'true',
                  'aria-haspopup': 'menu',
                  'aria-expanded': menuOpen ? 'true' : 'false',
                  title: core.translate('ksTemplateMenu'),
                  'aria-label': core.translate('ksTemplateMenu'),
                  onClick: () => setMenuOpen((open) => !open),
                },
                icon('plus'),
              ),
              menuOpen
                ? h(
                    'div',
                    {
                      className: C + '-ks-menu',
                      role: 'menu',
                      'data-ks-template-menu-popup': 'true',
                    },
                    h(
                      'button',
                      {
                        type: 'button',
                        role: 'menuitem',
                        'data-ks-menuitem': 'true',
                        className: C + '-ks-menuitem',
                        'data-ks-new-template': 'true',
                        disabled: !rootNode,
                        onClick: () => {
                          setMenuOpen(false);
                          createFromCurrent();
                        },
                      },
                      core.translate('ksNewTemplate'),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        role: 'menuitem',
                        'data-ks-menuitem': 'true',
                        className: C + '-ks-menuitem',
                        'data-ks-import': 'true',
                        onClick: () => {
                          setMenuOpen(false);
                          openImport();
                        },
                      },
                      core.translate('ksImportTemplate'),
                    ),
                  )
                : null,
            ),
            h(
              'button',
              {
                key: 'configure',
                type: 'button',
                className: C + '-ks-configbtn',
                'aria-expanded': state.settingsOpen ? 'true' : 'false',
                'data-key-summary-configure': 'true',
                title: state.settingsOpen ? core.translate('ksDone') : core.translate('ksConfigure'),
                'aria-label': state.settingsOpen ? core.translate('ksDone') : core.translate('ksConfigure'),
                onClick: () => {
                  if (state.settingsOpen && !confirmDiscardVars()) return;
                  controller.setSettingsOpen(!state.settingsOpen);
                },
              },
              state.settingsOpen ? icon('check') : icon('pencil'),
            ),
          )
        : null;

      const importInput = h('input', {
        key: 'import-file',
        ref: fileInputRef,
        type: 'file',
        accept: '.json,application/json',
        'aria-label': core.translate('ksImportFile'),
        'data-ks-import-file': 'true',
        style: { display: 'none' },
        onChange: (event) => {
          const input = event.target;
          const file = input.files && input.files[0];
          if (file) controller.importFile(fileKey, file, signature);
          input.value = '';
        },
      });

      const newTemplateButton = (key) =>
        h(
          'button',
          {
            key,
            type: 'button',
            className: C + '-ks-btn',
            'data-ks-new-template': 'true',
            disabled: !rootNode,
            onClick: createFromCurrent,
          },
          core.translate('ksNewTemplate'),
        );

      const importButton = (key) =>
        h(
          'button',
          {
            key,
            type: 'button',
            className: C + '-ks-btn',
            'data-ks-import': 'true',
            onClick: openImport,
          },
          core.translate('ksImportTemplate'),
        );

      const mismatchNotice = templateMismatch
        ? h(
            'div',
            {
              key: 'mismatch',
              className: C + '-ks-mismatch',
              role: 'status',
              'data-ks-mismatch': 'true',
            },
            core.translate('ksTemplateMismatch'),
          )
        : null;

      const templateEditorBar =
        state.settingsOpen && template
          ? h(
              'div',
              { key: 'editor', className: C + '-ks-editbar', 'data-ks-editor': 'true' },
              h('input', {
                type: 'text',
                className: C + '-ks-input ' + C + '-ks-nameinput',
                value: nameDraft && nameDraft.templateId === template.id ? nameDraft.value : template.name,
                placeholder: core.translate('ksTemplateName'),
                title: core.translate('ksTemplateName'),
                'aria-label': core.translate('ksTemplateName'),
                'data-ks-template-name': 'true',
                onChange: (event) => {
                  const value = event.target.value;
                  setNameDraft({ templateId: template.id, value });
                  controller.updateTemplate(template.id, { name: value });
                },
                onBlur: () => setNameDraft((draft) => (draft && draft.templateId === template.id ? null : draft)),
              }),
              h(
                'div',
                { className: C + '-ks-signature ' + C + '-ks-barsig' },
                h('span', null, core.translate('ksSignature')),
                h(
                  'code',
                  {
                    className: C + '-ks-sigtext',
                    'data-ks-signature': 'true',
                    title: template.signature || core.translate('ksEmptySignature'),
                  },
                  template.signature || core.translate('ksEmptySignature'),
                ),
                template.signature !== signature && signature
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: C + '-ks-btn',
                        'data-ks-use-signature': 'true',
                        title: core.translate('ksUseCurrentSignatureHint'),
                        onClick: () => controller.updateTemplate(template.id, { signature }),
                      },
                      core.translate('ksUseCurrentSignature'),
                    )
                  : null,
              ),
              h(
                'button',
                {
                  key: 'vars',
                  type: 'button',
                  className: C + '-ks-btn ' + C + '-ks-varsbtn',
                  'data-ks-vars-toggle': 'true',
                  'aria-expanded': varsOpen ? 'true' : 'false',
                  title: core.translate('ksVarsTitle'),
                  onClick: () => {
                    if (varsOpen && !confirmDiscardVars()) return;
                    setVarsOpen((open) => !open);
                  },
                },
                core.translate('ksVars') + ' (' + template.vars.length + ')',
              ),
            )
          : null;

      const rows = evaluation.rows.filter((row) => row.status !== 'blank');
      const editRows =
        template && state.settingsOpen
          ? evaluation.rows.length === template.items.length
            ? evaluation.rows
            : template.items.map((item, index) => ({
                index,
                id: item.id,
                label: item.label,
                paths: item.paths,
                status: 'blank',
                errors: [],
                matches: [],
              }))
          : [];
      const labelTextOf = (row) => row.label || row.paths[0] || core.translate('ksUntitledItem');
      const visibleRows = state.settingsOpen ? editRows : rows;
      const pickedRow =
        picked && template && picked.templateId === template.id
          ? visibleRows.find((row) => row.id === picked.itemId) || null
          : null;
      const selectedRow = state.settingsOpen
        ? pickedRow || editRows[0] || null
        : pickedRow || rows.find((row) => row.status === 'ok') || rows[0] || null;
      const selectedItem = state.settingsOpen && selectedRow && template ? template.items[selectedRow.index] : null;
      const selectedPosition = selectedRow ? rows.indexOf(selectedRow) : -1;
      const aggregate = useMemo(
        () => (selectedRow && selectedRow.matches.length > 0 ? aggregateMatches(selectedRow.matches) : null),
        [selectedRow],
      );
      const aggregateTable = useMemo(() => (aggregate ? buildKeyTable(aggregate.value) : null), [aggregate]);
      const viewModes = aggregate ? viewModesFor(aggregate.value, aggregateTable) : [];
      const viewKey = template && selectedRow ? template.id + ':' + selectedRow.id : '';
      const rememberedView = viewKey ? viewChoices[viewKey] : null;
      const activeView = aggregate
        ? viewModes.includes(rememberedView)
          ? rememberedView
          : defaultViewMode(aggregate.value, aggregateTable)
        : null;

      const addLabel = () => {
        if (!template) return;
        const added = controller.addItem(template.id);
        if (added && added.id) setPicked({ templateId: template.id, itemId: added.id });
      };

      const removeEditRow = (row) => {
        if (!template) return;
        const neighbor = template.items[row.index + 1] || template.items[row.index - 1] || null;
        controller.removeItem(template.id, row.index);
        if (labelDraft && labelDraft.itemId === row.id) setLabelDraft(null);
        setPicked(neighbor && neighbor.id ? { templateId: template.id, itemId: neighbor.id } : null);
      };

      const appendSelectedPath = () => {
        if (!template || !selectedRow || !selectedItem) return;
        const node = core.getSelectedNode ? core.getSelectedNode() : context && context.selectedNode;
        const rawPath = core.getSelectedPath ? core.getSelectedPath() : context && context.selectedPath;
        if (!node || !rawPath) {
          controller.setStatus({ kind: 'error', key: 'ksNeedSelection', params: null });
          return;
        }
        const nextPath = toJsonPath(rawPath);
        const existing = Array.isArray(selectedItem.paths) ? selectedItem.paths : [];
        const filled = existing.filter((value) => typeof value === 'string' && value.trim() !== '');
        if (filled.indexOf(nextPath) === -1) filled.push(nextPath);
        controller.updateItem(template.id, selectedRow.index, { paths: filled });
      };

      /* Cursor bookkeeping for the variable chips: the token is inserted at
         the caret (or appended when the textarea was never focused) and the
         caret is restored after the controlled update re-renders. */
      const syncPathCursor = (event) => {
        const target = event && event.target;
        if (!target || !selectedRow) return;
        pathCursorRef.current = {
          itemId: selectedRow.id,
          start: target.selectionStart,
          end: target.selectionEnd,
        };
      };
      const insertVarToken = (name) => {
        if (!template || !selectedRow || !selectedItem) return;
        const token = '${' + name + '}';
        const text = (Array.isArray(selectedItem.paths) ? selectedItem.paths : []).join('\n');
        const saved =
          pathCursorRef.current && pathCursorRef.current.itemId === selectedRow.id ? pathCursorRef.current : null;
        const start = saved ? Math.min(saved.start, text.length) : text.length;
        const end = saved ? Math.min(saved.end, text.length) : start;
        const next = text.slice(0, start) + token + text.slice(end);
        const itemId = selectedRow.id;
        const caret = start + token.length;
        pathCursorRef.current = { itemId, start: caret, end: caret };
        controller.updateItem(template.id, selectedRow.index, { paths: next.split(/\r?\n/) });
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => {
            const node = pathInputRef.current;
            if (node && typeof node.setSelectionRange === 'function') {
              if (typeof node.focus === 'function') node.focus();
              node.setSelectionRange(caret, caret);
            }
          });
        }
      };

      const renderEditRow = (row, position) => {
        const isSelected = !!selectedRow && selectedRow.id === row.id;
        let countText = '—';
        if (row.status === 'ok') countText = String(row.matches.length);
        else if (row.errors.length > 0) countText = '!';
        else if (row.status === 'empty') countText = '0';
        const draftValue = labelDraft && labelDraft.itemId === row.id ? labelDraft.value : row.label;
        const selectRow = () => setPicked({ templateId: template.id, itemId: row.id });
        return h(
          'div',
          {
            key: row.id || 'item-' + row.index,
            className: C + '-ks-editrow' + (isSelected ? ' ' + C + '-ks-editrow-selected' : ''),
            'data-ks-item': String(row.index),
            'data-ks-edit-row': 'true',
          },
          h('input', {
            type: 'text',
            className: C + '-ks-input ' + C + '-ks-labelinput',
            value: draftValue,
            placeholder: core.translate('ksItemLabel'),
            title: core.translate('ksItemLabel'),
            'aria-label': core.translate('ksItemLabel') + ' ' + (position + 1),
            'data-ks-label-input': 'true',
            onFocus: selectRow,
            onClick: selectRow,
            onChange: (event) => {
              const value = event.target.value;
              setLabelDraft({ itemId: row.id, value });
              controller.updateItem(template.id, row.index, { label: value });
            },
            onBlur: () => setLabelDraft((draft) => (draft && draft.itemId === row.id ? null : draft)),
          }),
          h(
            'span',
            {
              className: C + '-ks-tabcount',
              'data-ks-label-count': 'true',
              'data-kind': row.status === 'ok' ? 'ok' : row.errors.length > 0 ? 'invalid' : 'empty',
            },
            countText,
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-ks-iconbtn',
              'data-ks-remove-item': 'true',
              title: core.translate('ksRemoveItem'),
              'aria-label': core.translate('ksRemoveItem'),
              onClick: (event) => {
                event.stopPropagation();
                removeEditRow(row);
              },
            },
            '×',
          ),
        );
      };

      const renderTab = (row, position) => {
        const labelText = labelTextOf(row);
        const isSelected = !!selectedRow && selectedRow.id === row.id;
        let countText = '—';
        if (row.status === 'ok') countText = String(row.matches.length);
        else if (row.errors.length > 0) countText = '!';
        else if (row.status === 'empty') countText = '0';
        return h(
          'button',
          {
            key: row.id || 'tab-' + row.index,
            id: C + '-ks-tab-' + position,
            type: 'button',
            role: 'tab',
            'aria-selected': isSelected ? 'true' : 'false',
            'aria-controls': C + '-ks-detail',
            className: C + '-ks-tab',
            'data-ks-result': 'true',
            'data-ks-label-item': 'true',
            'data-ks-index': String(row.index),
            'data-ks-label': labelText,
            'data-ks-path': row.paths.join('\n'),
            title: labelText,
            onClick: () => setPicked({ templateId: template.id, itemId: row.id }),
          },
          h('span', { className: C + '-ks-tablabel', 'data-ks-row-label': 'true' }, labelText),
          h(
            'span',
            {
              className: C + '-ks-tabcount',
              'data-ks-label-count': 'true',
              'data-kind': row.status === 'ok' ? 'ok' : row.errors.length > 0 ? 'invalid' : 'empty',
            },
            countText,
          ),
        );
      };

      const VIEW_LABEL_KEYS = { json: 'ksViewJson', table: 'ksViewTable', text: 'ksViewText' };

      const renderTable = () => {
        const table = aggregateTable;
        if (!table || table.rows.length === 0) {
          return h(
            'div',
            { key: 'table-empty', className: C + '-ks-miss', 'data-ks-table-empty': 'true' },
            core.translate('ksNoRows'),
          );
        }
        const locateFor = (relativePath) => locateOriginalPath(aggregate.locate, relativePath);
        const renderValue = (cell, key) => {
          const text = cell.present ? rawCellValueText(cell.value) : '—';
          const absolute = cell.present ? locateFor(cell.relativePath) : '';
          let className = C + '-ks-cell';
          if (cell.kind === 'json') className += ' ' + C + '-ks-celljson';
          if (!cell.present) className += ' ' + C + '-ks-cellmissing';
          if (absolute) {
            return h(
              'button',
              {
                key,
                type: 'button',
                className: className + ' ' + C + '-ks-cellbtn',
                'data-locate-path': absolute,
                title: core.translate('ksLocate'),
                'aria-label': core.translate('ksLocate'),
                onClick: (event) => {
                  event.stopPropagation();
                  core.selectPath(absolute);
                },
              },
              text,
            );
          }
          return h('span', { key, className }, text);
        };
        const columns = [
          ...(table.hasIndex ? [{ id: '__index', isIndex: true }] : []),
          ...table.columns.map((column, columnIndex) =>
            Object.assign({ id: 'col-' + columnIndex, columnIndex }, column),
          ),
        ];
        const renderHeadCell = (column) => {
          if (column.isIndex) return h('th', { key: column.id, className: C + '-ks-rownum', scope: 'col' }, '#');
          return h(
            'th',
            { key: column.id, scope: 'col', title: column.labelKey ? undefined : column.key },
            column.labelKey ? core.translate(column.labelKey) : column.key,
          );
        };
        const renderBodyCell = (row, column) => {
          if (column.isIndex) {
            const rowAbsolute = locateFor('$[' + row.index + ']');
            return h(
              'td',
              { key: column.id, className: C + '-ks-rownum' },
              rowAbsolute
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-ks-cellbtn ' + C + '-ks-celljson',
                      'data-locate-path': rowAbsolute,
                      title: core.translate('ksLocate'),
                      'aria-label': core.translate('ksLocate'),
                      onClick: (event) => {
                        event.stopPropagation();
                        core.selectPath(rowAbsolute);
                      },
                    },
                    String(row.index),
                  )
                : String(row.index),
            );
          }
          return h('td', { key: column.id }, renderValue(row.cells[column.columnIndex], 'v'));
        };
        return h(TableSurface, {
          key: 'table',
          C,
          variant: 'compact',
          columns,
          rows: table.rows,
          renderHeadCell,
          renderCell: renderBodyCell,
          rowKey: (row, rowPosition) => 'row-' + rowPosition,
          rowAttrs: () => ({ 'data-ks-table-row': 'true' }),
          wrapAttrs: { 'data-ks-table-wrap': 'true' },
          tableAttrs: { 'data-ks-table': 'true' },
        });
      };

      const renderText = () => {
        const absolute = locateOriginalPath(aggregate.locate, '$');
        return h(
          'div',
          { key: 'text', className: C + '-ks-textrow', 'data-ks-text': 'true' },
          h(
            'pre',
            { className: C + '-ks-text' },
            aggregate.value === undefined ? '—' : rawCellValueText(aggregate.value),
          ),
          absolute
            ? h(
                'button',
                {
                  type: 'button',
                  className: C + '-ks-iconbtn ' + C + '-ks-locatebtn',
                  'data-locate-path': absolute,
                  title: core.translate('ksLocate'),
                  'aria-label': core.translate('ksLocate'),
                  onClick: () => core.selectPath(absolute),
                },
                '↗',
              )
            : null,
        );
      };

      const expandedPaths =
        state.settingsOpen && selectedItem && template ? compileItemPaths(selectedItem, template.vars) : [];
      const showsExpansion = expandedPaths.some((entry) => /\$\{/.test(entry.source));

      const renderDetail = () => {
        if (!selectedRow) return null;
        const labelText = labelTextOf(selectedRow);
        const detailChildren = [];
        if (state.settingsOpen && selectedItem) {
          const paths = Array.isArray(selectedItem.paths) ? selectedItem.paths : [];
          detailChildren.push(
            h(
              'div',
              { key: 'patheditor', className: C + '-ks-patheditor', 'data-ks-path-editor': 'true' },
              h(
                'div',
                { className: C + '-ks-patheditorhead' },
                h('span', { className: C + '-ks-patheditorlabel' }, core.translate('ksItemPath')),
                h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-ks-btn ' + C + '-ks-smallbtn',
                    'data-ks-add-selected-path': 'true',
                    title: core.translate('ksAddSelectedPath'),
                    onClick: appendSelectedPath,
                  },
                  '＋ ' + core.translate('ksAddSelectedPath'),
                ),
              ),
              h('textarea', {
                className: C + '-ks-input ' + C + '-ks-patheditarea',
                value: paths.join('\n'),
                placeholder: '$.data.orderId',
                title: core.translate('ksItemPathHint'),
                'aria-label': core.translate('ksItemPath'),
                spellCheck: false,
                rows: Math.min(4, Math.max(1, paths.length)),
                'data-ks-path-input': 'true',
                ref: pathInputRef,
                onSelect: syncPathCursor,
                onClick: syncPathCursor,
                onKeyUp: syncPathCursor,
                onFocus: syncPathCursor,
                onChange: (event) => {
                  syncPathCursor(event);
                  controller.updateItem(template.id, selectedRow.index, {
                    paths: event.target.value.split(/\r?\n/),
                  });
                },
              }),
              template.vars.length > 0
                ? h(
                    'div',
                    { className: C + '-ks-varchips', 'data-ks-var-chips': 'true' },
                    h('span', { className: C + '-ks-varchipslabel' }, core.translate('ksInsertVar')),
                    template.vars.map((variable) =>
                      h(
                        'button',
                        {
                          key: variable.name,
                          type: 'button',
                          className: C + '-ks-varchip',
                          'data-ks-insert-var': variable.name,
                          title:
                            variable.kind === 'keys'
                              ? core.translate('ksVarKindKeys')
                              : core.translate('ksVarKindFragment'),
                          onClick: () => insertVarToken(variable.name),
                        },
                        '${' + variable.name + '}',
                      ),
                    ),
                  )
                : null,
            ),
          );
        }
        if (showsExpansion) {
          detailChildren.push(
            h(
              'div',
              { key: 'expanded', className: C + '-ks-expanded', 'data-ks-expanded-paths': 'true' },
              h('div', { className: C + '-ks-expandedlabel' }, core.translate('ksExpandedPaths')),
              expandedPaths.map((entry, entryIndex) =>
                entry.error
                  ? h(
                      'div',
                      {
                        key: 'x' + entryIndex,
                        className: C + '-ks-expandedline ' + C + '-ks-expanded-err',
                        'data-ks-expanded-error': 'true',
                      },
                      entry.source + ' → ' + entry.error,
                    )
                  : h(
                      'code',
                      { key: 'p' + entryIndex, className: C + '-ks-expandedline', 'data-ks-expanded-line': 'true' },
                      entry.path,
                    ),
              ),
            ),
          );
        }
        for (let errorIndex = 0; errorIndex < selectedRow.errors.length; errorIndex += 1) {
          const error = selectedRow.errors[errorIndex];
          detailChildren.push(
            h(
              'div',
              { key: 'error-' + errorIndex, className: C + '-ks-error', role: 'alert', 'data-ks-error': 'true' },
              core.translate('ksInvalidPath') + (error.error ? ': ' + error.error : ''),
            ),
          );
        }
        if (aggregate) {
          detailChildren.push(
            h(
              'div',
              { key: 'head', className: C + '-ks-detailhead' },
              h(
                'code',
                { className: C + '-ks-aggpath', 'data-ks-agg-path': 'true', title: aggregate.prefix },
                aggregate.prefix,
              ),
              viewModes.length > 1
                ? h(
                    'div',
                    {
                      className: C + '-ks-viewtabs',
                      role: 'tablist',
                      'aria-label': core.translate('ksViewModes'),
                      'data-ks-view-tabs': 'true',
                    },
                    viewModes.map((mode) =>
                      h(
                        'button',
                        {
                          key: mode,
                          type: 'button',
                          role: 'tab',
                          className: C + '-ks-viewtab',
                          'aria-selected': activeView === mode ? 'true' : 'false',
                          'data-ks-view-tab': mode,
                          onClick: () => setViewChoices((previous) => Object.assign({}, previous, { [viewKey]: mode })),
                        },
                        core.translate(VIEW_LABEL_KEYS[mode]),
                      ),
                    ),
                  )
                : null,
            ),
          );
          if (activeView === 'table') {
            detailChildren.push(renderTable());
          } else if (activeView === 'text') {
            detailChildren.push(renderText());
          } else {
            let aggregateText;
            try {
              aggregateText = JSON.stringify(aggregate.value, null, 2);
            } catch (error) {
              aggregateText = String(aggregate.value);
            }
            detailChildren.push(
              h(CompactJsonTree, {
                key: 'tree-' + (selectedRow.id || selectedRow.index),
                value: aggregate.value,
                ariaLabel: labelText,
                className: C + '-ks-tree',
                fallbackClassName: C + '-ks-json',
                fallbackText: typeof aggregateText === 'string' ? aggregateText : String(aggregate.value),
                nodeLimit: 5000,
                defaultOpenDepth: 2,
                treeAttributes: { 'data-ks-tree': 'true' },
                fallbackAttributes: { 'data-ks-tree': 'true' },
                locatePath: (relativePath) => locateOriginalPath(aggregate.locate, relativePath),
                onLocate: (path) => core.selectPath(path),
                locateLabel: core.translate('ksLocate'),
              }),
            );
          }
        } else if (selectedRow.errors.length === 0 && !(state.settingsOpen && selectedRow.status === 'blank')) {
          detailChildren.push(
            h('div', { key: 'miss', className: C + '-ks-miss', 'data-ks-miss': 'true' }, core.translate('ksNoHits')),
          );
        }
        return h(
          'div',
          {
            className: C + '-ks-detail',
            role: state.settingsOpen ? undefined : 'tabpanel',
            id: C + '-ks-detail',
            'aria-labelledby': state.settingsOpen ? undefined : C + '-ks-tab-' + selectedPosition,
            'data-ks-detail': 'true',
            'data-ks-detail-label': labelText,
            'data-ks-view': activeView || '',
          },
          detailChildren,
        );
      };

      const labelColumn = state.settingsOpen
        ? h(
            'div',
            {
              className: C + '-ks-tabs ' + C + '-ks-edittabs',
              'aria-label': core.translate('ksItemLabel'),
              'data-ks-labels': 'true',
              'data-ks-edit-list': 'true',
            },
            editRows.map(renderEditRow),
            h(
              'div',
              { className: C + '-ks-editadd' },
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-ks-btn',
                  'data-ks-add': 'true',
                  onClick: addLabel,
                },
                '＋ ' + core.translate('ksAddItem'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-ks-btn',
                  'data-ks-add-selected': 'true',
                  onClick: addFromSelection,
                },
                '＋ ' + core.translate('ksAddFromSelection'),
              ),
            ),
          )
        : h(
            'div',
            {
              className: C + '-ks-tabs',
              role: 'tablist',
              'aria-label': core.translate('ksTitle'),
              'aria-orientation': 'vertical',
              'data-ks-labels': 'true',
            },
            rows.map(renderTab),
          );

      const summaryView = template
        ? h(
            'div',
            { key: 'summary', className: C + '-ks-summary', 'data-ks-summary': 'true' },
            templateEditorBar,
            state.settingsOpen && varsOpen
              ? h(VarsPanel, {
                  key: 'vars-' + template.id,
                  template,
                  controller,
                  onDirtyChange: setVarsDirty,
                })
              : null,
            !state.settingsOpen && rows.length === 0
              ? h('div', { className: C + '-ks-empty', 'data-ks-empty': 'true' }, core.translate('ksNoItems'))
              : h(
                  'div',
                  { className: C + '-ks-layout', 'data-ks-layout': 'true' },
                  labelColumn,
                  state.settingsOpen && !selectedRow
                    ? h(
                        'div',
                        { className: C + '-ks-detail ' + C + '-ks-empty', 'data-ks-empty': 'true' },
                        core.translate('ksEditEmpty'),
                      )
                    : renderDetail(),
                ),
          )
        : h(
            'div',
            { key: 'guide', className: C + '-ks-guide', 'data-ks-guide': 'true' },
            h('span', null, core.translate('ksNoTemplate')),
            ' ',
            newTemplateButton('new'),
            ' ',
            importButton('import'),
          );

      const summary =
        active && template
          ? h(
              'span',
              { key: 'count', className: C + '-ks-count', 'data-ks-count': 'true' },
              template.name + ' · ' + core.translate('ksHits').replace('{n}', String(evaluation.totalHits)),
            )
          : null;

      return h(
        ResultPanel,
        {
          id: 'key-summary',
          className: C + '-ks',
          title: core.translate('ksTitle'),
          summary,
          onClose: () => core.results.collapse(),
          closeAttrs: {
            title: core.translate('ksClose'),
            'aria-label': core.translate('ksClose'),
            'data-key-summary-close': 'true',
          },
          bodyClassName: C + '-ks-body',
          panelAttrs: { id: C + '-key-summary-panel', 'data-key-summary': 'true' },
        },
        templateBar,
        importInput,
        statusNode,
        mismatchNotice,
        summaryView,
      );
    }

    const controller = createController(core);
    core.locale.add(MESSAGES);
    core.styles.add(featureCss(C));
    core.results.add({
      id: 'key-summary',
      order: 50,
      title: () => core.translate('ksTitle'),
      render: (context) => h(KeySummaryPanel, { controller, context }),
    });

    function KeySummaryButton() {
      const dockState = React.useSyncExternalStore(
        core.results.subscribe,
        core.results.getState,
        core.results.getState,
      );
      const isOpen = dockState.activeId === 'key-summary' && !dockState.collapsed;
      const label = core.translate('ksTitle');
      return h(
        'button',
        {
          type: 'button',
          className: C + '-btn',
          title: label,
          'aria-label': label,
          'aria-pressed': isOpen ? 'true' : 'false',
          'aria-expanded': isOpen ? 'true' : 'false',
          'aria-controls': C + '-key-summary-panel',
          'data-active': isOpen ? 'true' : 'false',
          'data-key-summary-toggle': 'true',
          onClick: () => {
            if (isOpen) core.results.collapse();
            else core.results.activate('key-summary');
          },
        },
        h(
          'svg',
          { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
          h('path', { d: 'M2 2.5h8M2 6h8M2 9.5h5', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round' }),
          h('circle', { cx: 9.5, cy: 9.5, r: 1.2, fill: 'currentColor' }),
        ),
        h('span', { className: C + '-btn-label' }, label),
      );
    }

    core.toolbar.add({
      id: 'key-summary-toggle',
      group: 'more',
      order: 40,
      collapsible: true,
      render: () => h(KeySummaryButton),
    });
  },
};
