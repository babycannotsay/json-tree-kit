/* key-summary — bundled plugin: configurable key-info summary panel for JSON trees. */
import {
  compileRule,
  evaluateKeySummary,
  fileKeyFromStorageKey,
  fileMeta,
  resolveFileConfig,
  rulesSignature,
} from '../src/models/key-summary-model.js';
import { createCompactJsonTree } from '../src/client/compact-json-tree.js';
import { ResultPanel } from '../src/client/result-kit.js';
import { askTemplateName, featureCss, formatProjectedJson, statusText } from './key-summary/helpers.js';
import { createController } from './key-summary/controller.js';

/* Evaluation scans every node, so keep one result per tree + rules and only
   run it while the panel is visible. The toolbar button used to evaluate on
   every mount just to show a hit badge, which blocked large documents. */
const evaluationCache = new WeakMap();
const EMPTY_EVALUATION = { groups: [], invalid: [], totalHits: 0, truncated: false, maxHits: 50 };

function cachedEvaluation(tree, rules) {
  const signature = rulesSignature(rules);
  const cached = evaluationCache.get(tree);
  if (cached && cached.signature === signature) return cached.value;
  const value = evaluateKeySummary(tree, rules);
  evaluationCache.set(tree, { signature, value });
  return value;
}

const MESSAGES = {
  en: {
    ksTitle: 'Key info',
    ksHits: '{n} matches',
    ksNoHits: 'No key info matched',
    ksConfigure: 'Configure',
    ksItems: 'items',
    ksMore: '{n} more not shown',
    ksInvalidRules: '{n} rule(s) have an invalid matching expression and were skipped',
    ksRuleHits: '{n} matches',
    ksToggleSummary: 'Toggle summary',
    ksUntitledRule: 'Untitled rule',
    ksRuleDisabled: 'Rule disabled',
    ksTemplate: 'Template',
    ksAuto: 'Auto-match',
    ksNone: 'No template',
    ksBuiltin: 'built-in',
    ksNewTemplate: 'New template',
    ksNewTemplateDefault: 'New template',
    ksCreatedTemplate: 'Created template: {name}',
    ksSaveTemplate: 'Save as template',
    ksDeleteTemplate: 'Delete template',
    ksNoTemplateToDelete: 'No template to delete',
    ksRestoreBuiltins: 'Reset built-in templates',
    ksRestoredBuiltins: 'Built-in templates reset',
    ksResetTemplate: 'Reset to template',
    ksImport: 'Import',
    ksExport: 'Export',
    ksImportFile: 'Choose a template JSON file',
    ksAddRule: 'Add rule',
    ksNoRules: 'No rules yet. Click "Add rule" to start.',
    ksRuleEnabled: 'Enable rule',
    ksRuleLabel: 'Label',
    ksRulePattern: 'Regular expression',
    ksRulePath: 'Path expression',
    ksRuleSyntax: 'Match syntax',
    ksSyntaxRegex: 'Regular expression',
    ksSyntaxPath: 'Path expression',
    ksRuleTarget: 'Match against',
    ksTargetPath: 'Path',
    ksTargetKey: 'Key',
    ksRuleMode: 'Match mode',
    ksModeFull: 'Full match',
    ksModeContains: 'Contains',
    ksMatchFileNames: 'Match file names (comma separated keywords)',
    ksMatchRootKeys: 'Match root keys (comma separated)',
    ksMatchRootType: 'Match root type',
    ksMatchAny: 'Any root type',
    ksMatchObject: 'Object root',
    ksMatchArray: 'Array root',
    ksMatchFileNamesShort: 'Match file names',
    ksMatchRootKeysShort: 'Match root keys',
    ksMatchRootTypeShort: 'Root type',
    ksUnrestricted: 'Any',
    ksBuiltinMatchHint: 'Built-in match conditions (read-only)',
    ksRemoveRule: 'Remove rule',
    ksInvalidRegex: 'Invalid regular expression — skipped',
    ksInvalidPath: 'Invalid path expression — skipped',
    ksTemplateName: 'Template name',
    ksDefaultName: 'My template',
    ksCustomCopySuffix: ' (custom)',
    ksSavedTemplate: 'Saved template: {name}',
    ksDeletedTemplate: 'Template deleted',
    ksImportFailed: 'Import failed: could not read template configuration',
    ksImported: 'Imported {n} template(s)',
    ksImportedSkipped: 'Imported {n} template(s), skipped {skipped} duplicate(s)',
    ksExported: 'Template configuration exported',
    ksExportedCopy: 'Template configuration copied to clipboard',
    ksExportFailed: 'Export failed',
    ksStorageError: 'Could not save configuration to browser storage',
    ksReveal: 'Click to reveal in tree',
    ksClose: 'Collapse key info',
  },
  zh: {
    ksTitle: '关键信息',
    ksHits: '{n} 项命中',
    ksNoHits: '未命中关键信息',
    ksConfigure: '配置',
    ksItems: '项',
    ksMore: '另有 {n} 项未显示',
    ksInvalidRules: '{n} 条规则的匹配表达式无效，已跳过',
    ksRuleHits: '{n} 项命中',
    ksToggleSummary: '展开或收起摘要',
    ksUntitledRule: '未命名规则',
    ksRuleDisabled: '规则已停用',
    ksTemplate: '模板',
    ksAuto: '自动匹配',
    ksNone: '无模板',
    ksBuiltin: '内置',
    ksNewTemplate: '新增模板',
    ksNewTemplateDefault: '新建模板',
    ksCreatedTemplate: '已新增模板：{name}',
    ksSaveTemplate: '保存为模板',
    ksDeleteTemplate: '删除模板',
    ksNoTemplateToDelete: '没有可删除的模板',
    ksRestoreBuiltins: '重置内置模板',
    ksRestoredBuiltins: '内置模板已重置',
    ksResetTemplate: '恢复模板',
    ksImport: '导入',
    ksExport: '导出',
    ksImportFile: '选择模板 JSON 文件',
    ksAddRule: '添加规则',
    ksNoRules: '暂无规则，点击“添加规则”开始配置',
    ksRuleEnabled: '启用规则',
    ksRuleLabel: '标签',
    ksRulePattern: '正则表达式',
    ksRulePath: '路径表达式',
    ksRuleSyntax: '匹配语法',
    ksSyntaxRegex: '正则表达式',
    ksSyntaxPath: '路径表达式',
    ksRuleTarget: '匹配对象',
    ksTargetPath: '路径',
    ksTargetKey: '键名',
    ksRuleMode: '匹配方式',
    ksModeFull: '整串匹配',
    ksModeContains: '包含匹配',
    ksMatchFileNames: '匹配文件名（逗号分隔的关键词）',
    ksMatchRootKeys: '匹配顶层键（逗号分隔）',
    ksMatchRootType: '匹配根类型',
    ksMatchAny: '任意根类型',
    ksMatchObject: '对象根',
    ksMatchArray: '数组根',
    ksMatchFileNamesShort: '匹配文件名',
    ksMatchRootKeysShort: '匹配顶层键',
    ksMatchRootTypeShort: '根类型',
    ksUnrestricted: '不限',
    ksBuiltinMatchHint: '内置模板匹配条件（只读）',
    ksRemoveRule: '删除规则',
    ksInvalidRegex: '无效正则表达式，已跳过',
    ksInvalidPath: '无效路径表达式，已跳过',
    ksTemplateName: '模板名称',
    ksDefaultName: '我的模板',
    ksCustomCopySuffix: '（自定义）',
    ksSavedTemplate: '已保存模板：{name}',
    ksDeletedTemplate: '已删除模板',
    ksImportFailed: '导入失败：无法读取模板配置',
    ksImported: '已导入 {n} 个模板',
    ksImportedSkipped: '已导入 {n} 个模板，跳过 {skipped} 个重复项',
    ksExported: '已导出模板配置',
    ksExportedCopy: '已复制模板配置到剪贴板',
    ksExportFailed: '导出失败',
    ksStorageError: '无法保存配置到浏览器存储',
    ksReveal: '点击在树中定位',
    ksClose: '收起关键信息',
  },
};

export default {
  id: 'key-summary',
  title: { zh: '关键信息摘要', en: 'Key info summary' },
  description: {
    zh: '用正则或路径表达式提取 JSON 关键信息并聚合为结构化 JSON 摘要，摘要 JSON 可展开折叠；支持按文件或结构模板、手动新建/保存/删除模板、内置模板删除与重置、导入导出',
    en: 'Extract key information with regex or path expression rules and aggregate matched fields into interactive structured JSON summaries; supports per-file/structure templates, manual template creation, deletion and restoration of built-in templates, and import/export',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useState, useEffect, useMemo, useRef } = React;
    const CompactJsonTree = createCompactJsonTree({ h, C, React });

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

    function TemplateMatchFields({ template, onChange, readOnly = false }) {
      const splitList = (value) =>
        String(value || '')
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean);
      const [fileNames, setFileNames] = useState(((template.match && template.match.fileName) || []).join(', '));
      const [rootKeys, setRootKeys] = useState(((template.match && template.match.rootKeys) || []).join(', '));
      useEffect(() => {
        setFileNames(((template.match && template.match.fileName) || []).join(', '));
        setRootKeys(((template.match && template.match.rootKeys) || []).join(', '));
      }, [template.id]);
      if (readOnly) {
        const rootType = (template.match && template.match.rootType) || '';
        const rootTypeText =
          rootType === 'array'
            ? core.translate('ksMatchArray')
            : rootType === 'object'
              ? core.translate('ksMatchObject')
              : core.translate('ksMatchAny');
        return h(
          'div',
          { className: C + '-ks-matchreadonly' },
          h(
            'div',
            { className: C + '-ks-matchitem' },
            h('span', { className: C + '-ks-matchlabel' }, core.translate('ksMatchFileNamesShort')),
            h(
              'span',
              { className: C + '-ks-matchvalue', 'data-match-field': 'fileName' },
              fileNames || core.translate('ksUnrestricted'),
            ),
          ),
          h(
            'div',
            { className: C + '-ks-matchitem' },
            h('span', { className: C + '-ks-matchlabel' }, core.translate('ksMatchRootKeysShort')),
            h(
              'span',
              { className: C + '-ks-matchvalue', 'data-match-field': 'rootKeys' },
              rootKeys || core.translate('ksUnrestricted'),
            ),
          ),
          h(
            'div',
            { className: C + '-ks-matchitem' },
            h('span', { className: C + '-ks-matchlabel' }, core.translate('ksMatchRootTypeShort')),
            h('span', { className: C + '-ks-matchvalue', 'data-match-field': 'rootType' }, rootTypeText),
          ),
          h('span', { className: C + '-ks-matchhint' }, core.translate('ksBuiltinMatchHint')),
        );
      }
      return h(
        'div',
        { className: C + '-ks-row ' + C + '-ks-match' },
        h('input', {
          type: 'text',
          className: C + '-ks-input ' + C + '-ks-matchinput',
          value: fileNames,
          placeholder: core.translate('ksMatchFileNames'),
          title: core.translate('ksMatchFileNames'),
          'aria-label': core.translate('ksMatchFileNames'),
          spellCheck: false,
          readOnly,
          'aria-readonly': readOnly ? 'true' : undefined,
          onChange: (event) => {
            if (readOnly) return;
            setFileNames(event.target.value);
            onChange({ fileName: splitList(event.target.value) });
          },
        }),
        h('input', {
          type: 'text',
          className: C + '-ks-input ' + C + '-ks-matchinput',
          value: rootKeys,
          placeholder: core.translate('ksMatchRootKeys'),
          title: core.translate('ksMatchRootKeys'),
          'aria-label': core.translate('ksMatchRootKeys'),
          spellCheck: false,
          readOnly,
          'aria-readonly': readOnly ? 'true' : undefined,
          onChange: (event) => {
            if (readOnly) return;
            setRootKeys(event.target.value);
            onChange({ rootKeys: splitList(event.target.value) });
          },
        }),
        h(
          'select',
          {
            className: C + '-ks-select',
            value: (template.match && template.match.rootType) || '',
            title: core.translate('ksMatchRootType'),
            'aria-label': core.translate('ksMatchRootType'),
            disabled: readOnly,
            onChange: (event) => {
              if (readOnly) return;
              onChange({ rootType: event.target.value });
            },
          },
          h('option', { value: '' }, core.translate('ksMatchAny')),
          h('option', { value: 'object' }, core.translate('ksMatchObject')),
          h('option', { value: 'array' }, core.translate('ksMatchArray')),
        ),
        readOnly ? h('span', { className: C + '-ks-matchhint' }, core.translate('ksBuiltinMatchHint')) : null,
      );
    }

    function KeySummaryPanel({ controller, context }) {
      const state = useController(controller);
      const tree = context && context.tree ? context.tree : core.getTree();
      const storageKey = context && typeof context.storageKey === 'string' ? context.storageKey : core.getStorageKey();
      const fileKey = fileKeyFromStorageKey(storageKey, core.storagePrefix || undefined);
      const meta = useMemo(() => fileMeta(fileKey, tree), [fileKey, tree]);
      const resolved = useMemo(() => resolveFileConfig(state.config, fileKey, meta), [state.config, fileKey, meta]);
      const rules = resolved.rules;
      const effectiveTemplateId = resolved.template ? resolved.template.id : '';
      /* Result panes stay mounted across tab switches and while the dock is
         folded. Only scan the tree while this pane is actually on screen. */
      const active = !!(context && context.resultActive);
      const evaluation = useMemo(
        () => (active ? cachedEvaluation(tree, rules) : EMPTY_EVALUATION),
        [tree, rules, active],
      );
      const fileInputRef = useRef(null);
      const [openRules, setOpenRules] = useState({});
      const ruleKeyOf = (rule, index) => (rule && rule.id ? String(rule.id) : 'rule-index-' + index);
      const toggleRule = (rule, index) => {
        const key = ruleKeyOf(rule, index);
        setOpenRules((prev) => Object.assign({}, prev, { [key]: !prev[key] }));
      };
      const groupByRuleIndex = useMemo(() => {
        const map = new Map();
        for (const group of evaluation.groups) map.set(group.ruleIndex, group);
        return map;
      }, [evaluation]);
      const invalidByRuleIndex = useMemo(() => {
        const map = new Map();
        for (const invalid of evaluation.invalid) map.set(invalid.index, invalid);
        return map;
      }, [evaluation]);
      const ruleSyntaxOf = (rule) => (rule && rule.syntax === 'path' ? 'path' : 'regex');
      const invalidMessageOf = (rule) =>
        core.translate(ruleSyntaxOf(rule) === 'path' ? 'ksInvalidPath' : 'ksInvalidRegex');
      const SUMMARY_TREE_NODE_LIMIT = 2000;

      function SummaryJsonTree({ value, label }) {
        return h(CompactJsonTree, {
          value,
          ariaLabel: label || core.translate('ksTitle'),
          className: C + '-ks-hitjson ' + C + '-ks-summarytree',
          fallbackClassName: C + '-ks-hitjson',
          fallbackText: formatProjectedJson({ value }),
          nodeLimit: SUMMARY_TREE_NODE_LIMIT,
        });
      }

      const renderRuleBody = (rule, index, includeInvalid = true) => {
        if (invalidByRuleIndex.has(index)) {
          return includeInvalid
            ? h('div', { className: C + '-ks-error', role: 'alert' }, invalidMessageOf(rule))
            : null;
        }
        const group = groupByRuleIndex.get(index);
        if (!group || group.total === 0) {
          return h(
            'div',
            { className: C + '-ks-empty' },
            rule.enabled === false ? core.translate('ksRuleDisabled') : core.translate('ksNoHits'),
          );
        }
        const projection = group.projection;
        if (!projection) {
          return h('div', { className: C + '-ks-empty' }, core.translate('ksNoHits'));
        }
        const nodes = [
          h(
            'div',
            {
              key: 'summary',
              className: C + '-ks-hit',
              'data-path': projection.path,
            },
            h(
              'button',
              {
                type: 'button',
                className: C + '-ks-hitpath',
                title: projection.path + '\n' + core.translate('ksReveal'),
                onClick: () => core.selectPath(projection.path),
              },
              projection.path,
            ),
            h(SummaryJsonTree, { value: projection.value, label: projection.path }),
          ),
        ];
        if (group.total > group.hits.length) {
          nodes.push(
            h(
              'div',
              { key: 'more', className: C + '-ks-more' },
              core.translate('ksMore').replace('{n}', group.total - group.hits.length),
            ),
          );
        }
        return h('div', { className: C + '-ks-rulebody' }, nodes);
      };

      const statusNode = state.status
        ? h(
            'div',
            {
              className: C + '-ks-status',
              'data-kind': state.status.kind,
              role: state.status.kind === 'error' ? 'alert' : 'status',
            },
            statusText(core, state.status),
          )
        : null;

      const templateSelect = h(
        'select',
        {
          className: C + '-ks-select',
          'aria-label': core.translate('ksTemplate'),
          title: core.translate('ksTemplate'),
          value: resolved.explicitTemplateId,
          onChange: (event) => controller.applyTemplate(fileKey, event.target.value),
        },
        h(
          'option',
          { value: '' },
          core.translate('ksAuto') +
            ' (' +
            (resolved.autoTemplate ? resolved.autoTemplate.name : core.translate('ksNone')) +
            ')',
        ),
        resolved.templates.map((template) =>
          h(
            'option',
            { key: template.id, value: template.id },
            template.name + (template.builtin ? ' · ' + core.translate('ksBuiltin') : ''),
          ),
        ),
      );

      const canDelete = !!resolved.template;
      const matchTemplate = resolved.template || null;
      const matchReadOnly = !!(matchTemplate && matchTemplate.builtin);
      const matchRow = matchTemplate
        ? h(TemplateMatchFields, {
            template: matchTemplate,
            readOnly: matchReadOnly,
            onChange: (patch) => {
              if (matchReadOnly) return;
              controller.updateTemplate(matchTemplate.id, {
                match: Object.assign({}, matchTemplate.match, patch),
              });
            },
          })
        : null;
      const toolbar = h(
        'div',
        { className: C + '-ks-row' },
        templateSelect,
        h(
          'button',
          {
            type: 'button',
            className: C + '-ks-btn',
            onClick: () => {
              const name = askTemplateName(core, core.translate('ksNewTemplateDefault'));
              if (name) controller.createTemplate(fileKey, name);
            },
          },
          core.translate('ksNewTemplate'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: C + '-ks-btn',
            onClick: () => {
              const defaultName = resolved.template
                ? resolved.template.name + core.translate('ksCustomCopySuffix')
                : core.translate('ksDefaultName');
              const name = askTemplateName(core, defaultName);
              if (name) controller.saveAsTemplate(fileKey, name, rules);
            },
          },
          core.translate('ksSaveTemplate'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: C + '-ks-btn',
            disabled: !canDelete,
            title: canDelete ? core.translate('ksDeleteTemplate') : core.translate('ksNoTemplateToDelete'),
            onClick: () => {
              if (canDelete) controller.deleteTemplate(fileKey, resolved.template.id);
            },
          },
          core.translate('ksDeleteTemplate'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: C + '-ks-btn',
            disabled: !(Array.isArray(state.config.deletedBuiltins) && state.config.deletedBuiltins.length > 0),
            title: core.translate('ksRestoreBuiltins'),
            onClick: () => controller.restoreBuiltins(),
          },
          core.translate('ksRestoreBuiltins'),
        ),
        resolved.custom
          ? h(
              'button',
              {
                type: 'button',
                className: C + '-ks-btn',
                onClick: () => controller.applyTemplate(fileKey, resolved.explicitTemplateId || ''),
              },
              core.translate('ksResetTemplate'),
            )
          : null,
        h(
          'button',
          {
            type: 'button',
            className: C + '-ks-btn',
            onClick: () => {
              if (fileInputRef.current) fileInputRef.current.click();
            },
          },
          core.translate('ksImport'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: C + '-ks-btn',
            onClick: () => controller.exportCurrent(resolved.template ? resolved.template.name : 'key-summary', rules),
          },
          core.translate('ksExport'),
        ),
        h('input', {
          ref: fileInputRef,
          type: 'file',
          accept: '.json,application/json',
          className: C + '-ks-fileinput',
          'aria-label': core.translate('ksImportFile'),
          style: { display: 'none' },
          onChange: (event) => {
            const input = event.target;
            const file = input.files && input.files[0];
            if (file) controller.importFile(fileKey, file);
            input.value = '';
          },
        }),
      );

      const ruleRows =
        rules.length === 0
          ? h('div', { className: C + '-ks-empty' }, core.translate('ksNoRules'))
          : rules.map((rule, index) => {
              const compiled = rule.enabled === false ? { error: '' } : compileRule(rule);
              const invalid = !!compiled.error;
              const open = !!openRules[ruleKeyOf(rule, index)];
              const syntax = ruleSyntaxOf(rule);
              const patternLabel = core.translate(syntax === 'path' ? 'ksRulePath' : 'ksRulePattern');
              return h(
                'div',
                {
                  key: rule.id || 'rule-' + index,
                  className: C + '-ks-rule',
                  'data-invalid': invalid ? 'true' : 'false',
                  'data-rule-index': index,
                },
                h(
                  'div',
                  { className: C + '-ks-row' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-ks-iconbtn',
                      'aria-expanded': open ? 'true' : 'false',
                      'aria-label': core.translate('ksToggleSummary'),
                      title: core.translate('ksToggleSummary'),
                      onClick: () => toggleRule(rule, index),
                    },
                    open ? '▾' : '▸',
                  ),
                  h('input', {
                    type: 'checkbox',
                    checked: rule.enabled !== false,
                    title: core.translate('ksRuleEnabled'),
                    'aria-label': core.translate('ksRuleEnabled'),
                    onChange: (event) =>
                      controller.updateRule(
                        fileKey,
                        rules,
                        index,
                        { enabled: event.target.checked },
                        effectiveTemplateId,
                      ),
                  }),
                  h('input', {
                    type: 'text',
                    className: C + '-ks-input',
                    value: rule.label,
                    placeholder: core.translate('ksRuleLabel'),
                    title: core.translate('ksRuleLabel'),
                    'aria-label': core.translate('ksRuleLabel'),
                    onChange: (event) =>
                      controller.updateRule(fileKey, rules, index, { label: event.target.value }, effectiveTemplateId),
                  }),
                  h(
                    'select',
                    {
                      className: C + '-ks-select',
                      value: syntax,
                      title: core.translate('ksRuleSyntax'),
                      'aria-label': core.translate('ksRuleSyntax'),
                      onChange: (event) => {
                        const nextSyntax = event.target.value === 'path' ? 'path' : 'regex';
                        const patch =
                          nextSyntax === 'path'
                            ? { syntax: nextSyntax, target: 'path', mode: 'full' }
                            : { syntax: nextSyntax };
                        controller.updateRule(fileKey, rules, index, patch, effectiveTemplateId);
                      },
                    },
                    h('option', { value: 'regex' }, core.translate('ksSyntaxRegex')),
                    h('option', { value: 'path' }, core.translate('ksSyntaxPath')),
                  ),
                  h('input', {
                    type: 'text',
                    className: C + '-ks-input ' + C + '-ks-pattern',
                    value: rule.pattern,
                    placeholder: patternLabel,
                    title: patternLabel,
                    'aria-label': patternLabel,
                    spellCheck: false,
                    onChange: (event) =>
                      controller.updateRule(
                        fileKey,
                        rules,
                        index,
                        { pattern: event.target.value },
                        effectiveTemplateId,
                      ),
                  }),
                  h(
                    'select',
                    {
                      className: C + '-ks-select',
                      value: rule.target,
                      title: core.translate('ksRuleTarget'),
                      'aria-label': core.translate('ksRuleTarget'),
                      disabled: syntax === 'path',
                      onChange: (event) =>
                        controller.updateRule(
                          fileKey,
                          rules,
                          index,
                          { target: event.target.value },
                          effectiveTemplateId,
                        ),
                    },
                    h('option', { value: 'path' }, core.translate('ksTargetPath')),
                    h('option', { value: 'key' }, core.translate('ksTargetKey')),
                  ),
                  h(
                    'select',
                    {
                      className: C + '-ks-select',
                      value: rule.mode,
                      title: core.translate('ksRuleMode'),
                      'aria-label': core.translate('ksRuleMode'),
                      disabled: syntax === 'path',
                      onChange: (event) =>
                        controller.updateRule(fileKey, rules, index, { mode: event.target.value }, effectiveTemplateId),
                    },
                    h('option', { value: 'full' }, core.translate('ksModeFull')),
                    h('option', { value: 'contains' }, core.translate('ksModeContains')),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-ks-iconbtn',
                      title: core.translate('ksRemoveRule'),
                      'aria-label': core.translate('ksRemoveRule'),
                      onClick: () => controller.removeRule(fileKey, rules, index, effectiveTemplateId),
                    },
                    '×',
                  ),
                ),
                invalid ? h('div', { className: C + '-ks-error', role: 'alert' }, invalidMessageOf(rule)) : null,
                open ? renderRuleBody(rule, index, false) : null,
              );
            });

      const editor = state.settingsOpen
        ? h(
            'div',
            { className: C + '-ks-editor' },
            toolbar,
            matchRow,
            ruleRows,
            h(
              'div',
              { className: C + '-ks-row' },
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-ks-btn',
                  onClick: () => controller.addRule(fileKey, rules, effectiveTemplateId),
                },
                core.translate('ksAddRule'),
              ),
            ),
          )
        : null;

      const renderRuleSection = (rule, index) => {
        const key = ruleKeyOf(rule, index);
        const open = !!openRules[key];
        const group = groupByRuleIndex.get(index);
        const total = group ? group.total : 0;
        const invalid = invalidByRuleIndex.has(index);
        return h(
          'div',
          {
            key: key + '-' + index,
            className: C + '-ks-rulesection',
            'data-rule-index': index,
            'data-invalid': invalid ? 'true' : 'false',
          },
          h(
            'button',
            {
              type: 'button',
              className: C + '-ks-rulehead',
              'aria-expanded': open ? 'true' : 'false',
              onClick: () => toggleRule(rule, index),
            },
            h('span', { 'aria-hidden': 'true' }, open ? '▾' : '▸'),
            h(
              'span',
              { className: C + '-ks-rulelabel' },
              rule.label || rule.pattern || core.translate('ksUntitledRule'),
            ),
            h('span', { className: C + '-ks-rulecount' }, core.translate('ksRuleHits').replace('{n}', total)),
            invalid ? h('span', { className: C + '-ks-rulebadge' }, invalidMessageOf(rule)) : null,
            rule.enabled === false
              ? h('span', { className: C + '-ks-rulebadge' }, core.translate('ksRuleDisabled'))
              : null,
          ),
          open ? renderRuleBody(rule, index) : null,
        );
      };

      const summaryView = state.settingsOpen
        ? null
        : h(
            'div',
            { className: C + '-ks-summary' },
            evaluation.invalid.length > 0
              ? h(
                  'div',
                  { className: C + '-ks-warn', role: 'note' },
                  core.translate('ksInvalidRules').replace('{n}', evaluation.invalid.length),
                )
              : null,
            rules.length === 0
              ? h('div', { className: C + '-ks-empty' }, core.translate('ksNoRules'))
              : h('div', { className: C + '-ks-rulelist' }, rules.map(renderRuleSection)),
          );

      return h(
        ResultPanel,
        {
          id: 'key-summary',
          className: C + '-ks',
          title: core.translate('ksTitle'),
          summary: active
            ? h('span', { className: C + '-ks-count' }, core.translate('ksHits').replace('{n}', evaluation.totalHits))
            : null,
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

    function KeySummaryButton({ context }) {
      const state = useController(controller);
      const dockState = React.useSyncExternalStore(
        core.results.subscribe,
        core.results.getState,
        core.results.getState,
      );
      const isOpen = dockState.activeId === 'key-summary' && !dockState.collapsed;
      const tree = context && context.tree ? context.tree : core.getTree();
      const storageKey = context && typeof context.storageKey === 'string' ? context.storageKey : core.getStorageKey();
      const fileKey = fileKeyFromStorageKey(storageKey, core.storagePrefix || undefined);
      const meta = useMemo(() => fileMeta(fileKey, tree), [fileKey, tree]);
      const resolved = useMemo(() => resolveFileConfig(state.config, fileKey, meta), [state.config, fileKey, meta]);
      /* Closed or folded docks must stay cheap on large trees: the count badge
         is derived from the panel evaluation only while the pane is on screen. */
      const evaluation = useMemo(
        () => (isOpen ? cachedEvaluation(tree, resolved.rules) : null),
        [tree, resolved.rules, isOpen],
      );
      const hits = evaluation ? evaluation.totalHits : 0;
      const label = core.translate('ksTitle');
      const count = hits > 0 ? core.translate('ksHits').replace('{n}', hits) : '';
      return h(
        'button',
        {
          type: 'button',
          className: C + '-btn',
          title: count ? label + ' · ' + count : label,
          'aria-label': count ? label + ' · ' + count : label,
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
        count ? h('span', { className: C + '-ks-count' }, count) : null,
      );
    }

    core.toolbar.add({
      id: 'key-summary-toggle',
      group: 'more',
      order: 40,
      collapsible: true,
      render: (context) => h(KeySummaryButton, { context }),
    });
  },
};
