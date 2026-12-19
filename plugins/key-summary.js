/* key-summary — bundled plugin: configurable key-info summary panel for JSON trees. */
import {
  KEY_SUMMARY_STORE,
  compileRule,
  evaluateKeySummary,
  fileKeyFromStorageKey,
  fileMeta,
  importIntoStore,
  normalizeRule,
  normalizeStore,
  normalizeTemplate,
  allTemplates,
  nextTemplateId,
  resolveFileConfig,
  buildExportPayload,
  deleteTemplateFromStore,
} from '../src/models/key-summary-model.js';
import {
  buildTree,
  computeRows,
  defaultExpanded,
  isContainer,
  primitiveText,
} from '../src/models/tree-model.js';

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
  },
};

function featureCss(C) {
  const p = '.' + C + '-ks';
  return [
    p + '{border-bottom:1px solid var(--jt-border-l1,rgba(127,127,127,.2));background:var(--jt-bg-layer-1,transparent);font-size:12px;line-height:1.5}',
    p + '-head{display:flex;align-items:center;gap:6px;padding:6px 10px}',
    p + '-title{flex:1;display:flex;align-items:center;gap:6px;min-width:0;border:0;background:transparent;color:var(--jt-label-primary,#222);font:inherit;font-weight:600;text-align:left;padding:0;cursor:pointer}',
    p + '-count{font-weight:400;color:var(--jt-label-tertiary,#888)}',
    p + '-configbtn{border:1px solid var(--jt-border-l1,#ccc);background:transparent;color:var(--jt-label-secondary,#555);border-radius:4px;padding:1px 8px;font:inherit;cursor:pointer;white-space:nowrap}',
    p + '-body{padding:0 10px 8px;display:flex;flex-direction:column;gap:6px}',
    p + '-group{display:flex;flex-direction:column;gap:1px}',
    p + '-grouplabel{display:flex;gap:6px;align-items:baseline;padding-top:4px;color:var(--jt-label-secondary,#555);font-weight:600}',
    p + '-more{font-weight:400;color:var(--jt-label-tertiary,#888)}',
    p + '-hit{display:flex;flex-direction:column;gap:2px;padding:2px 0}',
    p + '-hitpath{border:0;background:transparent;color:var(--jt-brand-primary,#2563eb);font:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-align:left;padding:0;cursor:pointer;overflow-wrap:anywhere}',
    p + '-hitpath:hover{text-decoration:underline}',
    p + '-hitjson{margin:0;padding:4px 6px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.2));border-radius:4px;background:var(--jt-bg-layer-2,transparent);color:var(--jt-label-primary,#222);font:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto}',
    p + '-rulelist{display:flex;flex-direction:column;gap:2px}',
    p + '-rulesection{display:flex;flex-direction:column;border-top:1px dashed var(--jt-border-l1,rgba(127,127,127,.2))}',
    p + '-rulehead{display:flex;align-items:center;gap:6px;width:100%;border:0;background:transparent;color:inherit;font:inherit;text-align:left;padding:4px 2px;cursor:pointer}',
    p + '-rulehead:hover{background:var(--jt-interactive-bg-active,rgba(127,127,127,.12))}',
    p + '-rulelabel{font-weight:600;color:var(--jt-label-secondary,#555);overflow-wrap:anywhere}',
    p + '-rulecount{font-weight:400;color:var(--jt-label-tertiary,#888)}',
    p + '-rulebadge{font-size:11px;font-weight:400;color:#b45309}',
    p + '-rulebody{display:flex;flex-direction:column;gap:2px;padding:0 4px 6px 16px}',
    p + '-empty{padding:2px 0;color:var(--jt-label-tertiary,#888)}',
    p + '-warn{padding:2px 0;color:#b45309}',
    p + '-editor{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:6px;background:var(--jt-bg-layer-2,transparent)}',
    p + '-row{display:flex;flex-wrap:wrap;gap:4px;align-items:center}',
    p + '-select,' + p + '-input{font:inherit;color:var(--jt-label-primary,#222);background:var(--jt-bg-base,transparent);border:1px solid var(--jt-border-l1,#ccc);border-radius:4px;padding:2px 6px;min-width:0}',
    p + '-input{width:110px}',
    p + '-pattern{flex:1 1 180px;width:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}',
    p + '-rule{display:flex;flex-direction:column;gap:2px;padding:4px 0;border-top:1px dashed var(--jt-border-l1,rgba(127,127,127,.2))}',
    p + '-rule[data-invalid="true"] ' + p + '-pattern{border-color:#dc2626}',
    p + '-error{color:#dc2626;font-size:11px}',
    p + '-status[data-kind="error"]{color:#dc2626}',
    p + '-status[data-kind="ok"]{color:var(--jt-label-tertiary,#777)}',
    p + '-matchhint{font-size:11px;color:var(--jt-label-tertiary,#888)}',
    p + '-matchinput{width:auto;flex:1 1 160px}',
    p + '-matchreadonly{display:flex;flex-direction:column;gap:3px;padding:4px 0;min-width:0}',
    p + '-matchitem{display:flex;gap:6px;align-items:baseline;min-width:0;font-size:12px;line-height:1.5}',
    p + '-matchlabel{flex:0 0 auto;white-space:nowrap;color:var(--jt-label-tertiary,#888)}',
    p + '-matchvalue{min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--jt-label-primary,#222);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}',
    p + '-btn{border:1px solid var(--jt-border-l1,#ccc);background:transparent;color:var(--jt-label-secondary,#555);border-radius:4px;padding:1px 8px;font:inherit;cursor:pointer}',
    p + '-btn:disabled{opacity:.45;cursor:default}',
    p + '-iconbtn{border:0;background:transparent;color:var(--jt-label-tertiary,#888);font:inherit;font-size:14px;line-height:1;padding:1px 4px;cursor:pointer}',
  ].join('\n');
}

function tryDownload(fileName, text) {
  try {
    if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return false;
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (typeof URL.revokeObjectURL === 'function') setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch (error) {
    return false;
  }
}

function summaryStoreKey(core) {
  return core && typeof core.getPluginStorageKey === 'function'
    ? core.getPluginStorageKey('key-summary:v1')
    : KEY_SUMMARY_STORE;
}

function loadConfig(core) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return normalizeStore(null);
    const raw = window.localStorage.getItem(summaryStoreKey(core));
    return raw ? normalizeStore(JSON.parse(raw)) : normalizeStore(null);
  } catch (error) {
    return normalizeStore(null);
  }
}

function askTemplateName(core, defaultName) {
  if (typeof window === 'undefined' || typeof window.prompt !== 'function') return defaultName;
  try {
    const value = window.prompt(core.translate('ksTemplateName'), defaultName);
    if (value === null) return null;
    const trimmed = typeof value === 'string' ? value.trim() : '';
    return trimmed || defaultName;
  } catch (error) {
    return defaultName;
  }
}

function statusText(core, status) {
  let text = core.translate(status.key);
  if (status.params) {
    for (const name of Object.keys(status.params)) {
      text = text.split('{' + name + '}').join(String(status.params[name]));
    }
  }
  return text;
}

function formatProjectedJson(projection) {
  let text;
  try {
    if (projection) text = JSON.stringify(projection.value, null, 2);
  } catch (error) {
    text = undefined;
  }
  if (typeof text !== 'string') text = '';
  const limit = 4000;
  return text.length > limit ? text.slice(0, limit) + '\n…' : text;
}

function createController(core) {
  const listeners = new Set();
  const state = { config: loadConfig(core), settingsOpen: false, collapsed: true, status: null };
  let ruleSeq = 0;

  const getState = () => state;
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const emit = () => {
    for (const listener of Array.from(listeners)) listener();
  };
  const save = () => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(summaryStoreKey(core), JSON.stringify({
          version: 1,
          templates: state.config.templates,
          files: state.config.files,
          deletedBuiltins: state.config.deletedBuiltins || [],
        }));
        return true;
      }
    } catch (error) {
      return false;
    }
    return false;
  };
  const commit = (config, status) => {
    state.config = {
      templates: Array.isArray(config.templates) ? config.templates : state.config.templates,
      files: config.files && typeof config.files === 'object' ? config.files : state.config.files,
      deletedBuiltins: Array.isArray(config.deletedBuiltins)
        ? config.deletedBuiltins
        : (state.config.deletedBuiltins || []),
    };
    if (!save()) state.status = { kind: 'error', key: 'ksStorageError', params: null };
    else if (status) state.status = status;
    else state.status = null;
    emit();
  };
  const writeFileRules = (fileKey, rules, templateId) => {
    const userTemplateIndex = state.config.templates.findIndex((template) => template.id === templateId);
    if (userTemplateIndex !== -1) {
      const templates = state.config.templates.map((template, index) => (
        index === userTemplateIndex ? normalizeTemplate(Object.assign({}, template, { rules }), index) : template
      ));
      const files = Object.assign({}, state.config.files, { [fileKey]: { templateId } });
      commit({ templates, files });
      return;
    }
    const entry = Object.assign({}, state.config.files[fileKey] || {});
    if (templateId) entry.templateId = templateId;
    else delete entry.templateId;
    entry.rules = rules.map(normalizeRule);
    const files = Object.assign({}, state.config.files);
    files[fileKey] = entry;
    commit({ templates: state.config.templates, files });
  };

  return {
    getState,
    subscribe,
    setSettingsOpen(open) {
      state.settingsOpen = !!open;
      if (state.settingsOpen) state.collapsed = false;
      emit();
    },
    setCollapsed(collapsed) {
      state.collapsed = !!collapsed;
      emit();
    },
    applyTemplate(fileKey, templateId) {
      const files = Object.assign({}, state.config.files);
      if (templateId) files[fileKey] = { templateId };
      else delete files[fileKey];
      commit({ templates: state.config.templates, files });
    },
    updateRule(fileKey, rules, index, patch, templateId) {
      const next = rules.map((rule, i) => (i === index ? Object.assign({}, rule, patch) : rule));
      writeFileRules(fileKey, next, templateId);
    },
    addRule(fileKey, rules, templateId) {
      ruleSeq += 1;
      const rule = {
        id: 'rule-' + Date.now().toString(36) + '-' + ruleSeq,
        label: '',
        pattern: '',
        syntax: 'regex',
        target: 'path',
        mode: 'full',
        enabled: true,
      };
      writeFileRules(fileKey, rules.concat([rule]), templateId);
    },
    removeRule(fileKey, rules, index, templateId) {
      writeFileRules(fileKey, rules.filter((rule, i) => i !== index), templateId);
    },
    updateTemplate(templateId, patch) {
      const templates = state.config.templates.map((template, index) => (
        template.id === templateId ? normalizeTemplate(Object.assign({}, template, patch), index) : template
      ));
      commit({ templates, files: state.config.files });
    },
    createTemplate(fileKey, name) {
      const used = new Set(allTemplates(state.config).map((template) => template.id));
      const id = nextTemplateId(used);
      const template = normalizeTemplate({
        id,
        name: name || core.translate('ksNewTemplateDefault'),
        match: { fileName: [], rootKeys: [], rootType: '' },
        rules: [],
      }, state.config.templates.length);
      const files = Object.assign({}, state.config.files, { [fileKey]: { templateId: id } });
      commit(
        { templates: state.config.templates.concat([template]), files },
        { kind: 'ok', key: 'ksCreatedTemplate', params: { name: template.name } }
      );
      return template;
    },
    saveAsTemplate(fileKey, name, rules) {
      const used = new Set(allTemplates(state.config).map((template) => template.id));
      const id = nextTemplateId(used);
      const template = {
        id,
        name: name || 'Template',
        builtin: false,
        default: false,
        match: { fileName: [], rootKeys: [], rootType: '' },
        rules: rules.map(normalizeRule),
      };
      const files = Object.assign({}, state.config.files, { [fileKey]: { templateId: id } });
      commit(
        { templates: state.config.templates.concat([template]), files },
        { kind: 'ok', key: 'ksSavedTemplate', params: { name: template.name } }
      );
      return template;
    },
    deleteTemplate(fileKey, templateId) {
      const result = deleteTemplateFromStore(state.config, templateId);
      if (!result.ok) return;
      commit(result.store, { kind: 'ok', key: 'ksDeletedTemplate', params: null });
    },
    restoreBuiltins() {
      if (!Array.isArray(state.config.deletedBuiltins) || state.config.deletedBuiltins.length === 0) return;
      commit(
        { templates: state.config.templates, files: state.config.files, deletedBuiltins: [] },
        { kind: 'ok', key: 'ksRestoredBuiltins', params: null }
      );
    },
    importText(fileKey, text) {
      const result = importIntoStore(state.config, text);
      if (!result.ok) {
        state.status = { kind: 'error', key: 'ksImportFailed', params: null };
        emit();
        return result;
      }
      const files = Object.assign({}, result.store.files);
      if (result.imported.length) files[fileKey] = { templateId: result.imported[0].id };
      const key = result.skipped > 0 ? 'ksImportedSkipped' : 'ksImported';
      commit(
        { templates: result.store.templates, files, deletedBuiltins: result.store.deletedBuiltins },
        { kind: 'ok', key, params: { n: result.imported.length, skipped: result.skipped } }
      );
      return result;
    },
    importFile(fileKey, file) {
      if (!file) return Promise.resolve(null);
      let read;
      try {
        if (typeof file.text === 'function') {
          read = file.text();
        } else if (typeof FileReader !== 'undefined') {
          read = new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
          });
        } else {
          state.status = { kind: 'error', key: 'ksImportFailed', params: null };
          emit();
          return Promise.resolve(null);
        }
      } catch (error) {
        state.status = { kind: 'error', key: 'ksImportFailed', params: null };
        emit();
        return Promise.resolve(null);
      }
      return Promise.resolve(read).then(
        (text) => this.importText(fileKey, text),
        () => {
          state.status = { kind: 'error', key: 'ksImportFailed', params: null };
          emit();
          return null;
        }
      );
    },
    exportCurrent(currentName, rules) {
      const payload = buildExportPayload(state.config, currentName, rules);
      const text = JSON.stringify(payload, null, 2);
      const downloaded = tryDownload('key-summary-templates.json', text);
      const copied = downloaded ? false : core.copy(text);
      if (!downloaded && !copied) {
        state.status = { kind: 'error', key: 'ksExportFailed', params: null };
        emit();
        return false;
      }
      state.status = { kind: 'ok', key: downloaded ? 'ksExported' : 'ksExportedCopy', params: null };
      emit();
      return true;
    },
  };
}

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
      const splitList = (value) => String(value || '').split(',').map((part) => part.trim()).filter(Boolean);
      const [fileNames, setFileNames] = useState((template.match && template.match.fileName || []).join(', '));
      const [rootKeys, setRootKeys] = useState((template.match && template.match.rootKeys || []).join(', '));
      useEffect(() => {
        setFileNames((template.match && template.match.fileName || []).join(', '));
        setRootKeys((template.match && template.match.rootKeys || []).join(', '));
      }, [template.id]);
      if (readOnly) {
        const rootType = (template.match && template.match.rootType) || '';
        const rootTypeText = rootType === 'array'
          ? core.translate('ksMatchArray')
          : (rootType === 'object' ? core.translate('ksMatchObject') : core.translate('ksMatchAny'));
        return h('div', { className: C + '-ks-matchreadonly' },
          h('div', { className: C + '-ks-matchitem' },
            h('span', { className: C + '-ks-matchlabel' }, core.translate('ksMatchFileNamesShort')),
            h('span', { className: C + '-ks-matchvalue', 'data-match-field': 'fileName' },
              fileNames || core.translate('ksUnrestricted')),
          ),
          h('div', { className: C + '-ks-matchitem' },
            h('span', { className: C + '-ks-matchlabel' }, core.translate('ksMatchRootKeysShort')),
            h('span', { className: C + '-ks-matchvalue', 'data-match-field': 'rootKeys' },
              rootKeys || core.translate('ksUnrestricted')),
          ),
          h('div', { className: C + '-ks-matchitem' },
            h('span', { className: C + '-ks-matchlabel' }, core.translate('ksMatchRootTypeShort')),
            h('span', { className: C + '-ks-matchvalue', 'data-match-field': 'rootType' }, rootTypeText),
          ),
          h('span', { className: C + '-ks-matchhint' }, core.translate('ksBuiltinMatchHint'))
        );
      }
      return h('div', { className: C + '-ks-row ' + C + '-ks-match' },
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
        h('select', {
          className: C + '-ks-select',
          value: template.match && template.match.rootType || '',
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
          h('option', { value: 'array' }, core.translate('ksMatchArray'))
        ),
        readOnly
          ? h('span', { className: C + '-ks-matchhint' }, core.translate('ksBuiltinMatchHint'))
          : null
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
      const evaluation = useMemo(() => evaluateKeySummary(tree, rules), [tree, rules]);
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
      const invalidMessageOf = (rule) => core.translate(ruleSyntaxOf(rule) === 'path' ? 'ksInvalidPath' : 'ksInvalidRegex');
      const SUMMARY_TREE_NODE_LIMIT = 2000;

      function summaryChevron() {
        return h('svg', { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
          h('path', {
            d: 'M4.5 2.5 8 6l-3.5 3.5',
            stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round',
          }));
      }

      function SummaryJsonTree({ value, label }) {
        const tree = useMemo(() => buildTree(value), [value]);
        const [openIds, setOpenIds] = useState(() => defaultExpanded(tree));
        useEffect(() => {
          setOpenIds(defaultExpanded(tree));
        }, [tree]);
        const rows = useMemo(() => computeRows(tree, null, openIds), [tree, openIds]);
        const plainJson = useMemo(() => {
          try {
            const text = JSON.stringify(value);
            return typeof text === 'string' ? text : '';
          } catch (error) {
            return '';
          }
        }, [value]);
        if (tree.nodes.length > SUMMARY_TREE_NODE_LIMIT) {
          return h('pre', { className: C + '-ks-hitjson', 'data-json': plainJson }, formatProjectedJson({ value }));
        }
        const toggle = (id) => {
          setOpenIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
          });
        };
        const rendered = rows.map((row) => {
          if (row.isClose) {
            const closeOf = row.closeOf;
            const bracket = (closeOf.kind === 'array' ? ']' : '}') + (row.comma ? ',' : '');
            return h('div', {
              key: row.id,
              className: C + '-row',
              'data-depth': row.depth,
              'data-branch': 'false',
              'data-close': 'true',
              'aria-hidden': 'true',
              role: 'presentation',
              style: { paddingLeft: 10 + row.depth * 14 + 18 + 'px' },
            },
              row.depth > 0
                ? h('span', { className: C + '-guides', style: { left: '10px', width: row.depth * 14 + 'px' } })
                : null,
              h('span', { className: C + '-punct ' + C + '-brace' }, bracket)
            );
          }
          const node = row;
          const branch = isContainer(node);
          const expandable = branch && node.childCount > 0;
          const open = expandable && openIds.has(node.id);
          const parent = node.parentId >= 0 ? tree.nodes[node.parentId] : null;
          const comma = !!parent && parent.childIds[parent.childIds.length - 1] !== node.id;
          const labelNode = node.parentId < 0
            ? null
            : (node.inArray
              ? [
                h('span', { key: 'k', className: C + '-index' }, String(node.key)),
                h('span', { key: 'c', className: C + '-colon' }, ':'),
              ]
              : [
                h('span', { key: 'k', className: C + '-key' }, JSON.stringify(node.key)),
                h('span', { key: 'c', className: C + '-colon' }, ':'),
              ]);
          const commaSpan = comma ? h('span', { key: 'm', className: C + '-punct' }, ',') : null;
          let body;
          if (branch) {
            const bracket = node.kind === 'array' ? ['[', ']'] : ['{', '}'];
            if (!expandable) {
              body = [
                h('span', { key: 'b', className: C + '-punct ' + C + '-brace' }, bracket[0]),
                h('span', { key: 'e', className: C + '-punct ' + C + '-brace' }, bracket[1]),
                commaSpan,
              ];
            } else if (open) {
              body = [h('span', { key: 'b', className: C + '-punct ' + C + '-brace' }, bracket[0])];
            } else {
              body = [
                h('span', { key: 'b', className: C + '-punct ' + C + '-brace' }, bracket[0]),
                h('span', { key: 'd', className: C + '-punct' }, '…'),
                h('span', { key: 'e', className: C + '-punct ' + C + '-brace' }, bracket[1]),
                commaSpan,
                h('span', { key: 'n', className: C + '-count' }, String(node.childCount)),
                node.childCount > 0
                  ? h('span', { key: 'p', className: C + '-preview' }, node.preview)
                  : null,
              ];
            }
          } else {
            body = [
              h('span', {
                key: 'v',
                className: C + '-prim',
                'data-kind': node.kind,
                title: node.kind === 'string' ? node.value : undefined,
              }, primitiveText(node)),
              commaSpan,
            ];
          }
          return h('div', {
            key: node.id,
            className: C + '-row',
            'data-depth': node.depth,
            'data-branch': expandable ? 'true' : 'false',
            'data-open': expandable && open ? 'true' : 'false',
            role: 'treeitem',
            'aria-level': node.depth + 1,
            'aria-expanded': expandable ? (open ? 'true' : 'false') : undefined,
            tabIndex: expandable ? 0 : -1,
            style: { paddingLeft: 10 + node.depth * 14 + 'px' },
            onClick: expandable ? () => toggle(node.id) : undefined,
            onKeyDown: expandable ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggle(node.id);
              }
            } : undefined,
          },
            node.depth > 0
              ? h('span', { className: C + '-guides', style: { left: '10px', width: node.depth * 14 + 'px' } })
              : null,
            h('span', { className: C + '-chev', 'aria-hidden': true }, expandable ? summaryChevron() : null),
            labelNode,
            h('span', { className: C + '-value' }, body),
            h('span', { className: C + '-fill' })
          );
        });
        return h('div', {
          className: C + '-ks-hitjson ' + C + '-ks-summarytree',
          'data-json': plainJson,
          role: 'tree',
          'aria-label': label || core.translate('ksTitle'),
        }, rendered);
      }

      const renderRuleBody = (rule, index, includeInvalid = true) => {
        if (invalidByRuleIndex.has(index)) {
          return includeInvalid
            ? h('div', { className: C + '-ks-error', role: 'alert' }, invalidMessageOf(rule))
            : null;
        }
        const group = groupByRuleIndex.get(index);
        if (!group || group.total === 0) {
          return h('div', { className: C + '-ks-empty' },
            rule.enabled === false ? core.translate('ksRuleDisabled') : core.translate('ksNoHits'));
        }
        const projection = group.projection;
        if (!projection) {
          return h('div', { className: C + '-ks-empty' }, core.translate('ksNoHits'));
        }
        const nodes = [h('div', {
          key: 'summary',
          className: C + '-ks-hit',
          'data-path': projection.path,
        },
          h('button', {
            type: 'button',
            className: C + '-ks-hitpath',
            title: projection.path + '\n' + core.translate('ksReveal'),
            onClick: () => core.selectPath(projection.path),
          }, projection.path),
          h(SummaryJsonTree, { value: projection.value, label: projection.path })
        )];
        if (group.total > group.hits.length) {
          nodes.push(h('div', { key: 'more', className: C + '-ks-more' },
            core.translate('ksMore').replace('{n}', group.total - group.hits.length)));
        }
        return h('div', { className: C + '-ks-rulebody' }, nodes);
      };

      const header = h('div', { className: C + '-ks-head' },
        h('button', {
          type: 'button',
          className: C + '-ks-title',
          'aria-expanded': state.collapsed ? 'false' : 'true',
          onClick: () => controller.setCollapsed(!state.collapsed),
        },
          h('span', { 'aria-hidden': 'true' }, state.collapsed ? '▸' : '▾'),
          h('span', null, core.translate('ksTitle')),
          h('span', { className: C + '-ks-count' }, core.translate('ksHits').replace('{n}', evaluation.totalHits))
        ),
        h('button', {
          type: 'button',
          className: C + '-ks-configbtn',
          'aria-expanded': state.settingsOpen ? 'true' : 'false',
          onClick: () => controller.setSettingsOpen(!state.settingsOpen),
        }, core.translate('ksConfigure'))
      );

      if (state.collapsed && !state.settingsOpen) {
        return h('section', { className: C + '-ks', 'data-key-summary': 'true' }, header);
      }

      const statusNode = state.status
        ? h('div', {
          className: C + '-ks-status',
          'data-kind': state.status.kind,
          role: state.status.kind === 'error' ? 'alert' : 'status',
        }, statusText(core, state.status))
        : null;

      const templateSelect = h('select', {
        className: C + '-ks-select',
        'aria-label': core.translate('ksTemplate'),
        title: core.translate('ksTemplate'),
        value: resolved.explicitTemplateId,
        onChange: (event) => controller.applyTemplate(fileKey, event.target.value),
      },
        h('option', { value: '' },
          core.translate('ksAuto') + ' (' + (resolved.autoTemplate ? resolved.autoTemplate.name : core.translate('ksNone')) + ')'
        ),
        resolved.templates.map((template) => h('option', { key: template.id, value: template.id },
          template.name + (template.builtin ? ' · ' + core.translate('ksBuiltin') : '')
        ))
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
      const toolbar = h('div', { className: C + '-ks-row' },
        templateSelect,
        h('button', {
          type: 'button',
          className: C + '-ks-btn',
          onClick: () => {
            const name = askTemplateName(core, core.translate('ksNewTemplateDefault'));
            if (name) controller.createTemplate(fileKey, name);
          },
        }, core.translate('ksNewTemplate')),
        h('button', {
          type: 'button',
          className: C + '-ks-btn',
          onClick: () => {
            const defaultName = resolved.template
              ? resolved.template.name + core.translate('ksCustomCopySuffix')
              : core.translate('ksDefaultName');
            const name = askTemplateName(core, defaultName);
            if (name) controller.saveAsTemplate(fileKey, name, rules);
          },
        }, core.translate('ksSaveTemplate')),
        h('button', {
          type: 'button',
          className: C + '-ks-btn',
          disabled: !canDelete,
          title: canDelete ? core.translate('ksDeleteTemplate') : core.translate('ksNoTemplateToDelete'),
          onClick: () => {
            if (canDelete) controller.deleteTemplate(fileKey, resolved.template.id);
          },
        }, core.translate('ksDeleteTemplate')),
        h('button', {
          type: 'button',
          className: C + '-ks-btn',
          disabled: !(Array.isArray(state.config.deletedBuiltins) && state.config.deletedBuiltins.length > 0),
          title: core.translate('ksRestoreBuiltins'),
          onClick: () => controller.restoreBuiltins(),
        }, core.translate('ksRestoreBuiltins')),
        resolved.custom ? h('button', {
          type: 'button',
          className: C + '-ks-btn',
          onClick: () => controller.applyTemplate(fileKey, resolved.explicitTemplateId || ''),
        }, core.translate('ksResetTemplate')) : null,
        h('button', {
          type: 'button',
          className: C + '-ks-btn',
          onClick: () => {
            if (fileInputRef.current) fileInputRef.current.click();
          },
        }, core.translate('ksImport')),
        h('button', {
          type: 'button',
          className: C + '-ks-btn',
          onClick: () => controller.exportCurrent(resolved.template ? resolved.template.name : 'key-summary', rules),
        }, core.translate('ksExport')),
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
        })
      );

      const ruleRows = rules.length === 0
        ? h('div', { className: C + '-ks-empty' }, core.translate('ksNoRules'))
        : rules.map((rule, index) => {
          const compiled = rule.enabled === false ? { error: '' } : compileRule(rule);
          const invalid = !!compiled.error;
          const open = !!openRules[ruleKeyOf(rule, index)];
          const syntax = ruleSyntaxOf(rule);
          const patternLabel = core.translate(syntax === 'path' ? 'ksRulePath' : 'ksRulePattern');
          return h('div', {
            key: rule.id || 'rule-' + index,
            className: C + '-ks-rule',
            'data-invalid': invalid ? 'true' : 'false',
            'data-rule-index': index,
          },
            h('div', { className: C + '-ks-row' },
              h('button', {
                type: 'button',
                className: C + '-ks-iconbtn',
                'aria-expanded': open ? 'true' : 'false',
                'aria-label': core.translate('ksToggleSummary'),
                title: core.translate('ksToggleSummary'),
                onClick: () => toggleRule(rule, index),
              }, open ? '▾' : '▸'),
              h('input', {
                type: 'checkbox',
                checked: rule.enabled !== false,
                title: core.translate('ksRuleEnabled'),
                'aria-label': core.translate('ksRuleEnabled'),
                onChange: (event) => controller.updateRule(fileKey, rules, index, { enabled: event.target.checked }, effectiveTemplateId),
              }),
              h('input', {
                type: 'text',
                className: C + '-ks-input',
                value: rule.label,
                placeholder: core.translate('ksRuleLabel'),
                title: core.translate('ksRuleLabel'),
                'aria-label': core.translate('ksRuleLabel'),
                onChange: (event) => controller.updateRule(fileKey, rules, index, { label: event.target.value }, effectiveTemplateId),
              }),
              h('select', {
                className: C + '-ks-select',
                value: syntax,
                title: core.translate('ksRuleSyntax'),
                'aria-label': core.translate('ksRuleSyntax'),
                onChange: (event) => {
                  const nextSyntax = event.target.value === 'path' ? 'path' : 'regex';
                  const patch = nextSyntax === 'path'
                    ? { syntax: nextSyntax, target: 'path', mode: 'full' }
                    : { syntax: nextSyntax };
                  controller.updateRule(fileKey, rules, index, patch, effectiveTemplateId);
                },
              },
                h('option', { value: 'regex' }, core.translate('ksSyntaxRegex')),
                h('option', { value: 'path' }, core.translate('ksSyntaxPath'))
              ),
              h('input', {
                type: 'text',
                className: C + '-ks-input ' + C + '-ks-pattern',
                value: rule.pattern,
                placeholder: patternLabel,
                title: patternLabel,
                'aria-label': patternLabel,
                spellCheck: false,
                onChange: (event) => controller.updateRule(fileKey, rules, index, { pattern: event.target.value }, effectiveTemplateId),
              }),
              h('select', {
                className: C + '-ks-select',
                value: rule.target,
                title: core.translate('ksRuleTarget'),
                'aria-label': core.translate('ksRuleTarget'),
                disabled: syntax === 'path',
                onChange: (event) => controller.updateRule(fileKey, rules, index, { target: event.target.value }, effectiveTemplateId),
              },
                h('option', { value: 'path' }, core.translate('ksTargetPath')),
                h('option', { value: 'key' }, core.translate('ksTargetKey'))
              ),
              h('select', {
                className: C + '-ks-select',
                value: rule.mode,
                title: core.translate('ksRuleMode'),
                'aria-label': core.translate('ksRuleMode'),
                disabled: syntax === 'path',
                onChange: (event) => controller.updateRule(fileKey, rules, index, { mode: event.target.value }, effectiveTemplateId),
              },
                h('option', { value: 'full' }, core.translate('ksModeFull')),
                h('option', { value: 'contains' }, core.translate('ksModeContains'))
              ),
              h('button', {
                type: 'button',
                className: C + '-ks-iconbtn',
                title: core.translate('ksRemoveRule'),
                'aria-label': core.translate('ksRemoveRule'),
                onClick: () => controller.removeRule(fileKey, rules, index, effectiveTemplateId),
              }, '×')
            ),
            invalid ? h('div', { className: C + '-ks-error', role: 'alert' }, invalidMessageOf(rule)) : null,
            open ? renderRuleBody(rule, index, false) : null
          );
        });

      const editor = state.settingsOpen
        ? h('div', { className: C + '-ks-editor' },
          toolbar,
          matchRow,
          ruleRows,
          h('div', { className: C + '-ks-row' },
            h('button', {
              type: 'button',
              className: C + '-ks-btn',
              onClick: () => controller.addRule(fileKey, rules, effectiveTemplateId),
            }, core.translate('ksAddRule'))
          )
        )
        : null;

      const renderRuleSection = (rule, index) => {
        const key = ruleKeyOf(rule, index);
        const open = !!openRules[key];
        const group = groupByRuleIndex.get(index);
        const total = group ? group.total : 0;
        const invalid = invalidByRuleIndex.has(index);
        return h('div', {
          key: key + '-' + index,
          className: C + '-ks-rulesection',
          'data-rule-index': index,
          'data-invalid': invalid ? 'true' : 'false',
        },
          h('button', {
            type: 'button',
            className: C + '-ks-rulehead',
            'aria-expanded': open ? 'true' : 'false',
            onClick: () => toggleRule(rule, index),
          },
            h('span', { 'aria-hidden': 'true' }, open ? '▾' : '▸'),
            h('span', { className: C + '-ks-rulelabel' },
              rule.label || rule.pattern || core.translate('ksUntitledRule')),
            h('span', { className: C + '-ks-rulecount' },
              core.translate('ksRuleHits').replace('{n}', total)),
            invalid ? h('span', { className: C + '-ks-rulebadge' }, invalidMessageOf(rule)) : null,
            rule.enabled === false
              ? h('span', { className: C + '-ks-rulebadge' }, core.translate('ksRuleDisabled'))
              : null
          ),
          open ? renderRuleBody(rule, index) : null
        );
      };

      const summary = state.collapsed || state.settingsOpen ? null : h('div', { className: C + '-ks-summary' },
        evaluation.invalid.length > 0
          ? h('div', { className: C + '-ks-warn', role: 'note' },
            core.translate('ksInvalidRules').replace('{n}', evaluation.invalid.length))
          : null,
        rules.length === 0
          ? h('div', { className: C + '-ks-empty' }, core.translate('ksNoRules'))
          : h('div', { className: C + '-ks-rulelist' }, rules.map(renderRuleSection))
      );

      return h('section', { className: C + '-ks', 'data-key-summary': 'true' },
        header,
        h('div', { className: C + '-ks-body' }, statusNode, editor, summary)
      );
    }

    const controller = createController(core);
    core.locale.add(MESSAGES);
    core.styles.add(featureCss(C));
    core.panels.add({
      id: 'key-summary',
      render: (context) => h(KeySummaryPanel, { controller, context }),
    });
  },
};
