/* Key-summary controller: template persistence and label/path item editing. */
import {
  deleteTemplateFromStore,
  nextTemplateId,
  normalizeItem,
  normalizeStore,
  normalizeTemplate,
} from '../../src/models/key-summary-model.js';
import { loadConfig, summaryStoreKey } from './helpers.js';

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
          { id: 'item-' + Date.now().toString(36) + '-' + itemSeq, label: '', path: '' },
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
  };
}

export { createController };
