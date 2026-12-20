/* Key-summary controller: config load/save, rule editing, template actions and export. */
import {
  allTemplates,
  buildExportPayload,
  deleteTemplateFromStore,
  importIntoStore,
  nextTemplateId,
  normalizeRule,
  normalizeTemplate,
} from '../../src/models/key-summary-model.js';
import { loadConfig, summaryStoreKey, tryDownload } from './helpers.js';

function createController(core) {
  const listeners = new Set();
  const state = { config: loadConfig(core), settingsOpen: false, collapsed: true, visible: false, status: null };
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
        window.localStorage.setItem(
          summaryStoreKey(core),
          JSON.stringify({
            version: 1,
            templates: state.config.templates,
            files: state.config.files,
            deletedBuiltins: state.config.deletedBuiltins || [],
          }),
        );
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
        : state.config.deletedBuiltins || [],
    };
    if (!save()) state.status = { kind: 'error', key: 'ksStorageError', params: null };
    else if (status) state.status = status;
    else state.status = null;
    emit();
  };
  const writeFileRules = (fileKey, rules, templateId) => {
    const userTemplateIndex = state.config.templates.findIndex((template) => template.id === templateId);
    if (userTemplateIndex !== -1) {
      const templates = state.config.templates.map((template, index) =>
        index === userTemplateIndex ? normalizeTemplate(Object.assign({}, template, { rules }), index) : template,
      );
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
    setVisible(visible) {
      state.visible = !!visible;
      emit();
    },
    openPanel() {
      state.visible = true;
      state.collapsed = false;
      emit();
    },
    setSettingsOpen(open) {
      state.visible = true;
      state.settingsOpen = !!open;
      if (state.settingsOpen) state.collapsed = false;
      emit();
    },
    setCollapsed(collapsed) {
      state.visible = true;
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
      writeFileRules(
        fileKey,
        rules.filter((rule, i) => i !== index),
        templateId,
      );
    },
    updateTemplate(templateId, patch) {
      const templates = state.config.templates.map((template, index) =>
        template.id === templateId ? normalizeTemplate(Object.assign({}, template, patch), index) : template,
      );
      commit({ templates, files: state.config.files });
    },
    createTemplate(fileKey, name) {
      const used = new Set(allTemplates(state.config).map((template) => template.id));
      const id = nextTemplateId(used);
      const template = normalizeTemplate(
        {
          id,
          name: name || core.translate('ksNewTemplateDefault'),
          match: { fileName: [], rootKeys: [], rootType: '' },
          rules: [],
        },
        state.config.templates.length,
      );
      const files = Object.assign({}, state.config.files, { [fileKey]: { templateId: id } });
      commit(
        { templates: state.config.templates.concat([template]), files },
        { kind: 'ok', key: 'ksCreatedTemplate', params: { name: template.name } },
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
        { kind: 'ok', key: 'ksSavedTemplate', params: { name: template.name } },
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
        { kind: 'ok', key: 'ksRestoredBuiltins', params: null },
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
        { kind: 'ok', key, params: { n: result.imported.length, skipped: result.skipped } },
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
        },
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

export { createController };
