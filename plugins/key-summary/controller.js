/* Key-summary controller: template persistence and label/path item editing. */
import {
  deleteTemplateFromStore,
  nextTemplateId,
  normalizeItem,
  normalizeStore,
  normalizeTemplate,
} from '../../src/models/key-summary-model.js';
import { templateFromImportData } from '../../src/models/zipkin-path-import.js';
import { loadConfig, summaryStoreKey } from './helpers.js';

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

function createController(core) {
  const listeners = new Set();
  const state = { config: loadConfig(core), settingsOpen: false, status: null };
  let itemSeq = 0;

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
            version: 2,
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
    const used = new Set(state.config.templates.map((template) => template.id));
    const id = nextTemplateId(used);
    const template = normalizeTemplate(
      {
        id,
        name: parsed.name || core.translate('ksNewTemplateDefault'),
        signature: typeof signature === 'string' ? signature : '',
        items: parsed.items,
      },
      state.config.templates.length,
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
    commit({ templates: state.config.templates.concat([template]), files, recent }, status);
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
