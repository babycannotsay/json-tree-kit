/* Key-summary controller: template persistence and label/path item editing. */
import {
  applyVariableChanges,
  deleteTemplateFromStore,
  nextTemplateId,
  normalizeItem,
  normalizeStore,
  normalizeTemplate,
} from '../../src/models/key-summary-model.js';
import { templateFromImportData } from '../../src/models/zipkin-path-import.js';
import { askConfirm, loadConfig, statusText, summaryStoreKey } from './helpers.js';

function readFileText(file) {
  try {
    if (file && typeof file.text === 'function') return Promise.resolve(file.text());
    if (typeof FileReader !== 'undefined') {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file);
      });
    }
  } catch (error) {
    return Promise.reject(error);
  }
  return Promise.reject(new Error('FileReader unavailable'));
}

function uniqueTemplateName(templates, baseName) {
  const names = new Set(templates.map((template) => template.name));
  if (!names.has(baseName)) return baseName;
  for (let n = 2; n < 1000; n++) {
    const candidate = baseName + ' (' + n + ')';
    if (!names.has(candidate)) return candidate;
  }
  return baseName + ' ' + Date.now();
}

function createController(core) {
  const listeners = new Set();
  const state = { config: loadConfig(core), settingsOpen: false, status: null };
  let itemSeq = 0;
  let statusTimer = null;

  const getState = () => state;
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const emit = () => {
    for (const listener of Array.from(listeners)) listener();
  };
  const clearStatusTimer = () => {
    if (statusTimer !== null) {
      clearTimeout(statusTimer);
      statusTimer = null;
    }
  };
  const scheduleStatusDismiss = (status) => {
    clearStatusTimer();
    if (!status || status.kind !== 'ok') return;
    statusTimer = setTimeout(() => {
      statusTimer = null;
      if (state.status === status) {
        state.status = null;
        emit();
      }
    }, 3000);
    if (typeof statusTimer.unref === 'function') statusTimer.unref();
  };
  const save = () => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(
          summaryStoreKey(core),
          JSON.stringify({
            version: 3,
            templates: state.config.templates,
            files: state.config.files,
            recent: state.config.recent,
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
    state.config = normalizeStore(config);
    if (!save()) state.status = { kind: 'error', key: 'ksStorageError', params: null };
    else if (status) state.status = status;
    else state.status = null;
    scheduleStatusDismiss(state.status);
    emit();
  };
  const editTemplate = (templateId, change) => {
    let changed = false;
    const templates = state.config.templates.map((template) => {
      if (template.id !== templateId) return template;
      changed = true;
      return normalizeTemplate(change(template));
    });
    if (!changed) return;
    commit({ templates, files: state.config.files, recent: state.config.recent });
  };
  const importText = (fileKey, text, signature, fallbackName) => {
    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      state.status = { kind: 'error', key: 'ksImportFailed', params: null };
      emit();
      return null;
    }
    const parsed = templateFromImportData(data, { name: fallbackName });
    if (!parsed.ok) {
      state.status = { kind: 'error', key: 'ksImportFailed', params: null };
      emit();
      return null;
    }
    const existingTemplates = state.config.templates;
    const parsedName = parsed.name || core.translate('ksNewTemplateDefault');
    const existingIndex = existingTemplates.findIndex((template) => template.name === parsedName);
    let overwriteIndex = -1;
    let targetName = parsedName;
    if (existingIndex !== -1) {
      const copyName = uniqueTemplateName(existingTemplates, parsedName);
      const question = statusText(core, {
        key: 'ksImportOverwriteConfirm',
        params: { name: parsedName, copy: copyName },
      });
      if (askConfirm(question)) {
        overwriteIndex = existingIndex;
      } else {
        targetName = copyName;
      }
    }
    const used = new Set(existingTemplates.map((template) => template.id));
    const id = overwriteIndex !== -1 ? existingTemplates[overwriteIndex].id : nextTemplateId(used);
    const template = normalizeTemplate(
      {
        id,
        name: targetName,
        signature: typeof signature === 'string' ? signature : '',
        vars: Array.isArray(parsed.vars) ? parsed.vars : [],
        items: parsed.items,
      },
      overwriteIndex !== -1 ? overwriteIndex : existingTemplates.length,
    );
    const files = Object.assign({}, state.config.files, {
      [fileKey]: { templateId: id, signature: template.signature },
    });
    const recent = Object.assign({}, state.config.recent);
    if (template.signature) recent[template.signature] = id;
    const warnings = Array.isArray(parsed.warnings) ? parsed.warnings : [];
    const status =
      warnings.length > 0
        ? {
            kind: 'ok',
            key: 'ksImportedTemplateSkipped',
            params: { name: template.name, n: template.items.length, skipped: warnings.length },
          }
        : {
            kind: 'ok',
            key: 'ksImportedTemplate',
            params: { name: template.name, n: template.items.length },
          };
    state.settingsOpen = true;
    const templates =
      overwriteIndex !== -1
        ? existingTemplates.map((entry, index) => (index === overwriteIndex ? template : entry))
        : existingTemplates.concat([template]);
    commit({ templates, files, recent }, status);
    return template;
  };

  return {
    getState,
    subscribe,
    setSettingsOpen(open) {
      state.settingsOpen = !!open;
      emit();
    },
    setStatus(status) {
      state.status = status;
      scheduleStatusDismiss(status);
      emit();
    },
    applyTemplate(fileKey, templateId, signature) {
      const files = Object.assign({}, state.config.files);
      const recent = Object.assign({}, state.config.recent);
      if (templateId) {
        const template = state.config.templates.find((entry) => entry.id === templateId);
        if (!template) return;
        files[fileKey] = { templateId, signature: typeof signature === 'string' ? signature : '' };
        if (template.signature) recent[template.signature] = templateId;
      } else {
        delete files[fileKey];
      }
      commit({ templates: state.config.templates, files, recent });
    },
    updateTemplate(templateId, patch) {
      editTemplate(templateId, (template) => {
        const next = Object.assign({}, template, patch);
        if (Object.prototype.hasOwnProperty.call(patch, 'name')) {
          next.name = String(patch.name == null ? '' : patch.name).trim() || template.name;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'signature')) {
          next.signature = String(patch.signature == null ? '' : patch.signature).trim();
        }
        return next;
      });
    },
    updateItem(templateId, index, patch) {
      editTemplate(templateId, (template) => ({
        ...template,
        items: template.items.map((item, i) => (i === index ? Object.assign({}, item, patch) : item)),
      }));
    },
    /* Variables are edited as a draft in the panel and committed here in one
       step. `change` carries the replacement `vars`, `renames` ({ from, to })
       and `extractions` ({ name, keys }); the model applies the renames in
       one pass and folds the extracted key lists into the current paths
       before the template is normalized, saved and re-evaluated. */
    saveVars(templateId, change) {
      let saved = false;
      editTemplate(templateId, (template) => {
        saved = true;
        return applyVariableChanges(template, change);
      });
      return saved;
    },
    addItem(templateId, preset) {
      itemSeq += 1;
      const item = normalizeItem(
        Object.assign(
          { id: 'item-' + Date.now().toString(36) + '-' + itemSeq, label: '', paths: [] },
          preset && typeof preset === 'object' ? preset : {},
        ),
      );
      editTemplate(templateId, (template) => ({ ...template, items: template.items.concat([item]) }));
      return item;
    },
    removeItem(templateId, index) {
      editTemplate(templateId, (template) => ({
        ...template,
        items: template.items.filter((item, i) => i !== index),
      }));
    },
    createTemplate(fileKey, name, signature) {
      const used = new Set(state.config.templates.map((template) => template.id));
      const id = nextTemplateId(used);
      const template = normalizeTemplate(
        {
          id,
          name: name || core.translate('ksNewTemplateDefault'),
          signature: typeof signature === 'string' ? signature : '',
          items: [],
        },
        state.config.templates.length,
      );
      const files = Object.assign({}, state.config.files, {
        [fileKey]: { templateId: id, signature: template.signature },
      });
      const recent = Object.assign({}, state.config.recent);
      if (template.signature) recent[template.signature] = id;
      commit(
        { templates: state.config.templates.concat([template]), files, recent },
        { kind: 'ok', key: 'ksCreatedTemplate', params: { name: template.name } },
      );
      return template;
    },
    deleteTemplate(templateId) {
      const result = deleteTemplateFromStore(state.config, templateId);
      if (!result.ok) return;
      commit(result.store, { kind: 'ok', key: 'ksDeletedTemplate', params: null });
    },
    importText,
    importFile(fileKey, file, signature) {
      if (!file) return Promise.resolve(null);
      const fallbackName = String(file.name || '')
        .replace(/\.[^.\\/]+$/, '')
        .trim();
      return readFileText(file).then(
        (text) => importText(fileKey, text, signature, fallbackName),
        () => {
          state.status = { kind: 'error', key: 'ksImportFailed', params: null };
          emit();
          return null;
        },
      );
    },
  };
}

export { createController };
