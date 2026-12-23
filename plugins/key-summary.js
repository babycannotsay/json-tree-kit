/* key-summary — bundled plugin: saved label → JSONPath fields, auto-applied
   by a structure signature so arriving data shows the values worth watching. */
import {
  aggregateMatches,
  evaluateTemplate,
  fileKeyFromStorageKey,
  locateOriginalPath,
  resolveConfig,
  structureSignature,
  toJsonPath,
} from '../src/models/key-summary-model.js';
import { createCompactJsonTree } from '../src/client/compact-json-tree.js';
import { ResultPanel } from '../src/client/result-kit.js';
import { askConfirm, askTemplateName, featureCss, statusText } from './key-summary/helpers.js';
import { createController } from './key-summary/controller.js';

const EMPTY_EVALUATION = { rows: [], totalHits: 0 };

function rawCellValueText(value) {
  if (value === undefined) return '';
  if (value === null) return 'null';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    const compact = JSON.stringify(value);
    return compact == null ? String(value) : compact;
  } catch (error) {
    return String(value);
  }
}

function selectionLabel(node, core) {
  if (!node) return '';
  if (node.parentId === undefined || node.parentId < 0) return core.translate('ksRootLabel');
  if (node.inArray) return core.translate('ksArrayItemLabel').replace('{n}', String(node.key));
  return String(node.key == null ? '' : node.key);
}

const PATH_IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function memberPath(base, key) {
  return PATH_IDENT.test(key) ? base + '.' + key : base + '[' + JSON.stringify(key) + ']';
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
          { value: key, relativePath: memberPath('$', key), kind: 'field', present: true },
          {
            value: value[key],
            relativePath: memberPath('$', key),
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
          relativePath: memberPath('$[' + index + ']', key),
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
    ksItemPathHint: 'One JSONPath per line',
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
    ksItemPathHint: '每行一条 JSONPath',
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
      const menuRef = useRef(null);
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

      const createFromCurrent = () => {
        if (!rootNode) return;
        const name = askTemplateName(core, core.translate('ksNewTemplateDefault'));
        if (!name) return;
        controller.createTemplate(fileKey, name, signature);
        controller.setSettingsOpen(true);
      };

      const openImport = () => {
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
        const question = statusText(core, { key: 'ksDeleteTemplateConfirm', params: { name: entry.name } });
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
                  { key: entry.id, className: C + '-ks-templatetabwrap' },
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
                        controller.applyTemplate(fileKey, entry.id, signature);
                      },
                    },
                    h('span', { className: C + '-ks-templatetablabel' }, entry.name),
                    matches
                      ? null
                      : h(
                          'span',
                          { className: C + '-ks-templatetabtag', 'data-ks-template-unmatched-tag': 'true' },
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
                    { className: C + '-ks-menu', role: 'menu', 'data-ks-template-menu-popup': 'true' },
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
                onClick: () => controller.setSettingsOpen(!state.settingsOpen),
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
          { key, type: 'button', className: C + '-ks-btn', 'data-ks-import': 'true', onClick: openImport },
          core.translate('ksImportTemplate'),
        );

      const mismatchNotice = templateMismatch
        ? h(
            'div',
            { key: 'mismatch', className: C + '-ks-mismatch', role: 'status', 'data-ks-mismatch': 'true' },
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
        return h(
          'div',
          { key: 'table', className: C + '-ks-tablewrap', 'data-ks-table-wrap': 'true' },
          h(
            'table',
            { className: C + '-ks-table', 'data-ks-table': 'true' },
            h(
              'thead',
              null,
              h(
                'tr',
                null,
                columns.map((column, ci) => renderHeadCell(column, ci)),
              ),
            ),
            h(
              'tbody',
              null,
              table.rows.map((row, rowPosition) =>
                h(
                  'tr',
                  Object.assign({ key: 'row-' + rowPosition }, { 'data-ks-table-row': 'true' }),
                  columns.map((column, ci) => renderBodyCell(row, column, ci)),
                ),
              ),
            ),
          ),
        );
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
                onChange: (event) =>
                  controller.updateItem(template.id, selectedRow.index, { paths: event.target.value.split(/\r?\n/) }),
              }),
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
                { type: 'button', className: C + '-ks-btn', 'data-ks-add': 'true', onClick: addLabel },
                '＋ ' + core.translate('ksAddItem'),
              ),
              h(
                'button',
                { type: 'button', className: C + '-ks-btn', 'data-ks-add-selected': 'true', onClick: addFromSelection },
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
