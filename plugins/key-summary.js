/* key-summary — bundled plugin: saved label → JSONPath fields, auto-applied
   by a structure signature so arriving data shows the values worth watching. */
import {
  evaluateTemplate,
  fileKeyFromStorageKey,
  resolveConfig,
  structureSignature,
  toJsonPath,
} from '../src/models/key-summary-model.js';
import { ResultPanel } from '../src/client/result-kit.js';
import { askTemplateName, featureCss, statusText } from './key-summary/helpers.js';
import { createController } from './key-summary/controller.js';

const MAX_VISIBLE_MATCHES = 50;
const EMPTY_EVALUATION = { rows: [], totalHits: 0 };

function valueText(core, value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return core.translate('ksArrayValue').replace('{n}', String(value.length));
  if (typeof value === 'object')
    return core.translate('ksObjectValue').replace('{n}', String(Object.keys(value).length));
  if (typeof value === 'string') return value === '' ? '""' : value;
  return String(value);
}

function selectionLabel(node, core) {
  if (!node) return '';
  if (node.parentId === undefined || node.parentId < 0) return core.translate('ksRootLabel');
  if (node.inArray) return core.translate('ksArrayItemLabel').replace('{n}', String(node.key));
  return String(node.key == null ? '' : node.key);
}

const MESSAGES = {
  en: {
    ksTitle: 'Key info',
    ksHits: '{n} matches',
    ksConfigure: 'Configure',
    ksMore: '{n} more not shown',
    ksTemplate: 'Template',
    ksAuto: 'Auto-match',
    ksNone: 'No template',
    ksNewTemplate: 'New template from this data',
    ksNewTemplateDefault: 'My template',
    ksCreatedTemplate: 'Created template: {name}',
    ksDeletedTemplate: 'Template deleted',
    ksDeleteTemplate: 'Delete template',
    ksNoTemplateToDelete: 'No template to delete',
    ksTemplateName: 'Template name',
    ksNoTemplate: 'No template matches this data structure. Create one, then add the fields you care about.',
    ksNoItems: 'No items yet. Click "Configure" to add labels and JSONPath expressions.',
    ksSignature: 'Structure signature',
    ksUseCurrentSignature: 'Use current structure',
    ksUseCurrentSignatureHint: 'Make this template match the current data structure',
    ksEmptySignature: '(none)',
    ksAddItem: 'Add item',
    ksAddFromSelection: 'Add from selection',
    ksNeedSelection: 'Select a node in the tree first',
    ksItemLabel: 'Label',
    ksItemPath: 'JSONPath',
    ksItemPathHint: 'One JSONPath per line',
    ksRemoveItem: 'Remove item',
    ksImport: 'Import',
    ksImportHint: 'Import a Zipkin path-query config or a key-info template JSON',
    ksImportFile: 'Choose a JSON file to import',
    ksImportedTemplate: 'Imported template: {name} ({n} items)',
    ksImportedTemplateSkipped: 'Imported template: {name} ({n} items, {skipped} paths skipped)',
    ksImportFailed: 'Import failed: could not read the template JSON',
    ksInvalidPath: 'Invalid JSONPath',
    ksNoHits: 'No matches',
    ksReveal: 'Click to reveal in tree',
    ksClose: 'Collapse key info',
    ksStorageError: 'Could not save configuration to browser storage',
    ksUntitledItem: 'Untitled item',
    ksArrayValue: '[…] {n} items',
    ksObjectValue: '{…} {n} fields',
    ksRootLabel: 'root',
    ksArrayItemLabel: 'item {n}',
  },
  zh: {
    ksTitle: '关键信息',
    ksHits: '{n} 项命中',
    ksConfigure: '配置',
    ksMore: '另有 {n} 项未显示',
    ksTemplate: '模板',
    ksAuto: '自动匹配',
    ksNone: '无模板',
    ksNewTemplate: '从当前数据新建模板',
    ksNewTemplateDefault: '我的模板',
    ksCreatedTemplate: '已新建模板：{name}',
    ksDeletedTemplate: '已删除模板',
    ksDeleteTemplate: '删除模板',
    ksNoTemplateToDelete: '没有可删除的模板',
    ksTemplateName: '模板名称',
    ksNoTemplate: '当前数据结构没有匹配的模板。新建一个，再添加你要关注的字段。',
    ksNoItems: '还没有条目。点击“配置”添加标签和 JSONPath。',
    ksSignature: '结构签名',
    ksUseCurrentSignature: '用当前结构',
    ksUseCurrentSignatureHint: '让此模板匹配当前数据结构',
    ksEmptySignature: '（空）',
    ksAddItem: '添加条目',
    ksAddFromSelection: '从选中节点添加',
    ksNeedSelection: '请先在树中选中一个节点',
    ksItemLabel: '标签',
    ksItemPath: 'JSONPath',
    ksItemPathHint: '每行一条 JSONPath',
    ksRemoveItem: '删除条目',
    ksImport: '导入',
    ksImportHint: '导入 Zipkin 路径查询配置或关键信息模板 JSON',
    ksImportFile: '选择要导入的 JSON 文件',
    ksImportedTemplate: '已导入模板：{name}（{n} 条）',
    ksImportedTemplateSkipped: '已导入模板：{name}（{n} 条，跳过 {skipped} 条路径）',
    ksImportFailed: '导入失败：无法读取模板 JSON',
    ksInvalidPath: '无效的 JSONPath',
    ksNoHits: '未命中',
    ksReveal: '点击在树中定位',
    ksClose: '收起关键信息',
    ksStorageError: '无法保存配置到浏览器存储',
    ksUntitledItem: '未命名条目',
    ksArrayValue: '[…] {n} 项',
    ksObjectValue: '{…} {n} 个字段',
    ksRootLabel: '根',
    ksArrayItemLabel: '项 {n}',
  },
};

export default {
  id: 'key-summary',
  title: { zh: '关键信息', en: 'Key info' },
  description: {
    zh: '用结构签名自动套用「标签 → JSONPath」模板，一眼查看 JSON 中关注的字段值；点击值可定位节点',
    en: 'Auto-apply label → JSONPath templates by data structure signature to glance at the fields worth watching; click a value to reveal its node',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useState, useEffect, useMemo, useRef } = React;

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

      const addFromSelection = () => {
        if (!template) return;
        const node = core.getSelectedNode ? core.getSelectedNode() : context && context.selectedNode;
        const rawPath = core.getSelectedPath ? core.getSelectedPath() : context && context.selectedPath;
        if (!node || !rawPath) {
          controller.setStatus({ kind: 'error', key: 'ksNeedSelection', params: null });
          return;
        }
        controller.addItem(template.id, {
          label: selectionLabel(node, core),
          paths: [toJsonPath(rawPath)],
        });
      };

      const statusNode = state.status
        ? h(
            'div',
            {
              className: C + '-ks-status',
              'data-kind': state.status.kind,
              'data-ks-status': 'true',
              role: state.status.kind === 'error' ? 'alert' : 'status',
            },
            statusText(core, state.status),
          )
        : null;

      const templateSelect = h(
        'select',
        {
          className: C + '-ks-select',
          'data-ks-template-select': 'true',
          'aria-label': core.translate('ksTemplate'),
          title: core.translate('ksTemplate'),
          value: resolved.explicitTemplateId,
          onChange: (event) => controller.applyTemplate(fileKey, event.target.value, signature),
        },
        h(
          'option',
          { value: '' },
          core.translate('ksAuto') +
            ' (' +
            (resolved.autoTemplate ? resolved.autoTemplate.name : core.translate('ksNone')) +
            ')',
        ),
        resolved.templates.map((entry) => h('option', { key: entry.id, value: entry.id }, entry.name)),
      );

      const editor = state.settingsOpen
        ? h(
            'div',
            { className: C + '-ks-editor', 'data-ks-editor': 'true' },
            h(
              'div',
              { className: C + '-ks-row' },
              templateSelect,
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-ks-btn',
                  'data-ks-new-template': 'true',
                  disabled: !rootNode,
                  onClick: createFromCurrent,
                },
                core.translate('ksNewTemplate'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-ks-btn',
                  'data-ks-delete-template': 'true',
                  disabled: !template,
                  title: template ? core.translate('ksDeleteTemplate') : core.translate('ksNoTemplateToDelete'),
                  onClick: () => {
                    if (template) controller.deleteTemplate(template.id);
                  },
                },
                core.translate('ksDeleteTemplate'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-ks-btn',
                  'data-ks-import': 'true',
                  title: core.translate('ksImportHint'),
                  onClick: () => {
                    if (fileInputRef.current) fileInputRef.current.click();
                  },
                },
                core.translate('ksImport'),
              ),
              h('input', {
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
              }),
            ),
            !template
              ? h('div', { className: C + '-ks-guide', 'data-ks-guide': 'true' }, core.translate('ksNoTemplate'))
              : h(
                  React.Fragment,
                  null,
                  h(
                    'div',
                    { className: C + '-ks-row' },
                    h('input', {
                      type: 'text',
                      className: C + '-ks-input',
                      value: template.name,
                      placeholder: core.translate('ksTemplateName'),
                      title: core.translate('ksTemplateName'),
                      'aria-label': core.translate('ksTemplateName'),
                      'data-ks-template-name': 'true',
                      onChange: (event) => controller.updateTemplate(template.id, { name: event.target.value }),
                    }),
                  ),
                  h(
                    'div',
                    { className: C + '-ks-signature' },
                    h('span', null, core.translate('ksSignature')),
                    h(
                      'code',
                      { className: C + '-ks-sigtext', 'data-ks-signature': 'true' },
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
                    'div',
                    { className: C + '-ks-items' },
                    template.items.map((item, index) =>
                      h(
                        'div',
                        {
                          key: item.id || 'item-' + index,
                          className: C + '-ks-item',
                          'data-ks-item': String(index),
                        },
                        h('input', {
                          type: 'text',
                          className: C + '-ks-input',
                          value: item.label,
                          placeholder: core.translate('ksItemLabel'),
                          title: core.translate('ksItemLabel'),
                          'aria-label': core.translate('ksItemLabel'),
                          'data-ks-label-input': 'true',
                          onChange: (event) => controller.updateItem(template.id, index, { label: event.target.value }),
                        }),
                        h('textarea', {
                          className: C + '-ks-input ' + C + '-ks-path',
                          value: item.paths.join('\n'),
                          placeholder: '$.data.orderId',
                          title: core.translate('ksItemPathHint'),
                          'aria-label': core.translate('ksItemPath'),
                          spellCheck: false,
                          rows: 1,
                          'data-ks-path-input': 'true',
                          onChange: (event) =>
                            controller.updateItem(template.id, index, {
                              paths: event.target.value.split(/\r?\n/),
                            }),
                        }),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: C + '-ks-iconbtn',
                            'data-ks-remove-item': 'true',
                            title: core.translate('ksRemoveItem'),
                            'aria-label': core.translate('ksRemoveItem'),
                            onClick: () => controller.removeItem(template.id, index),
                          },
                          '×',
                        ),
                      ),
                    ),
                  ),
                  h(
                    'div',
                    { className: C + '-ks-row' },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: C + '-ks-btn',
                        'data-ks-add': 'true',
                        onClick: () => controller.addItem(template.id),
                      },
                      core.translate('ksAddItem'),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: C + '-ks-btn',
                        'data-ks-add-selected': 'true',
                        onClick: addFromSelection,
                      },
                      core.translate('ksAddFromSelection'),
                    ),
                  ),
                ),
          )
        : null;

      const renderRow = (row) => {
        const labelText = row.label || row.paths[0] || core.translate('ksUntitledItem');
        const valueNodes = [];
        for (let errorIndex = 0; errorIndex < row.errors.length; errorIndex += 1) {
          const error = row.errors[errorIndex];
          valueNodes.push(
            h(
              'span',
              { key: 'error-' + errorIndex, className: C + '-ks-error', role: 'alert', 'data-ks-error': 'true' },
              core.translate('ksInvalidPath') + (error.error ? ': ' + error.error : ''),
            ),
          );
        }
        if (row.matches.length > 0) {
          const shown = row.matches.slice(0, MAX_VISIBLE_MATCHES);
          for (let matchIndex = 0; matchIndex < shown.length; matchIndex += 1) {
            const match = shown[matchIndex];
            valueNodes.push(
              h(
                'button',
                {
                  key: 'value-' + matchIndex,
                  type: 'button',
                  className: C + '-ks-value',
                  'data-ks-value': 'true',
                  'data-path': match.path,
                  title: match.path + '\n' + core.translate('ksReveal'),
                  onClick: () => core.selectPath(match.path),
                },
                valueText(core, match.value),
              ),
            );
          }
          if (row.matches.length > shown.length) {
            valueNodes.push(
              h(
                'span',
                { key: 'more', className: C + '-ks-more', 'data-ks-more': 'true' },
                core.translate('ksMore').replace('{n}', String(row.matches.length - shown.length)),
              ),
            );
          }
        } else if (row.errors.length === 0) {
          valueNodes.push(
            h(
              'span',
              { key: 'miss', className: C + '-ks-miss', 'data-ks-miss': 'true', title: core.translate('ksNoHits') },
              '—',
            ),
          );
        }
        return h(
          'div',
          {
            key: row.id || 'row-' + row.index,
            className: C + '-ks-line',
            role: 'listitem',
            'data-ks-result': 'true',
            'data-ks-index': String(row.index),
            'data-ks-label': labelText,
            'data-ks-path': row.paths.join('\n'),
          },
          h('span', { className: C + '-ks-label', 'data-ks-row-label': 'true' }, labelText),
          h('div', { className: C + '-ks-values', 'data-ks-values': 'true' }, valueNodes),
        );
      };

      const rows = evaluation.rows.filter((row) => row.status !== 'blank');
      const summaryView = template
        ? h(
            'div',
            { className: C + '-ks-summary', 'data-ks-summary': 'true' },
            rows.length === 0
              ? h('div', { className: C + '-ks-empty', 'data-ks-empty': 'true' }, core.translate('ksNoItems'))
              : h(
                  'div',
                  { className: C + '-ks-list', role: 'list', 'aria-label': core.translate('ksTitle') },
                  rows.map(renderRow),
                ),
          )
        : !state.settingsOpen
          ? h(
              'div',
              { className: C + '-ks-guide', 'data-ks-guide': 'true' },
              h('span', null, core.translate('ksNoTemplate')),
              ' ',
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-ks-btn',
                  'data-ks-new-template': 'true',
                  disabled: !rootNode,
                  onClick: createFromCurrent,
                },
                core.translate('ksNewTemplate'),
              ),
            )
          : null;

      const summary =
        active && template
          ? h(
              'span',
              { className: C + '-ks-count', 'data-ks-count': 'true' },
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
          actions: h(
            'button',
            {
              type: 'button',
              className: C + '-ks-configbtn',
              'aria-expanded': state.settingsOpen ? 'true' : 'false',
              'data-key-summary-configure': 'true',
              onClick: () => controller.setSettingsOpen(!state.settingsOpen),
            },
            core.translate('ksConfigure'),
          ),
          onClose: () => core.results.collapse(),
          closeAttrs: {
            title: core.translate('ksClose'),
            'aria-label': core.translate('ksClose'),
            'data-key-summary-close': 'true',
          },
          bodyClassName: C + '-ks-body',
          panelAttrs: { id: C + '-key-summary-panel', 'data-key-summary': 'true' },
        },
        statusNode,
        editor,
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
