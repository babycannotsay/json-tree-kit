/* schema — bundled plugin: validate the open JSON document against a JSON Schema
   (draft-07 / 2020-12 subset) and jump to offending nodes from the error list. */
import { validateJsonSchema } from '../src/models/schema-model.js';

const MESSAGES = {
  en: {
    scTitle: 'JSON Schema',
    scToggle: 'Schema',
    scPlaceholder: 'Paste a JSON Schema here, e.g. {"type":"object","required":["id"]}',
    scValidate: 'Validate',
    scClear: 'Clear',
    scLoad: 'Load schema file',
    scClose: 'Close',
    scValid: 'Valid — document matches the schema',
    scInvalid: '{count} schema error(s)',
    scNoSchema: 'Paste or load a JSON Schema first',
    scNoDocument: 'No document is open to validate',
    scSchemaParse: 'Cannot parse the schema: {message}',
    scFileError: 'Cannot read the schema file',
    scSummary: 'Errors',
    scValidWarn: 'Passed with {count} warning(s) — validation may be incomplete',
    scBadSchema: 'Invalid JSON Schema: {message}',
    scWarnUnsupported: 'Unsupported keyword "{keyword}" at {path} is ignored; the result may be incomplete',
    scWarnNoConstraints: 'This schema has no validation constraints — every JSON document will pass',
    scWarnings: 'Warnings',
  },
  zh: {
    scTitle: 'JSON Schema 校验',
    scToggle: 'Schema',
    scPlaceholder: '在此粘贴 JSON Schema，例如 {"type":"object","required":["id"]}',
    scValidate: '校验',
    scClear: '清空',
    scLoad: '选择 Schema 文件',
    scClose: '关闭',
    scValid: '校验通过 — 文档符合 Schema',
    scInvalid: '{count} 个校验错误',
    scNoSchema: '请先粘贴或加载 JSON Schema',
    scNoDocument: '当前没有可校验的文档',
    scSchemaParse: 'Schema 解析失败：{message}',
    scFileError: '读取 Schema 文件失败',
    scSummary: '错误列表',
    scValidWarn: '校验通过，但有 {count} 条提示 — 结果可能不完整',
    scBadSchema: 'JSON Schema 无效：{message}',
    scWarnUnsupported: 'Schema 包含未支持的校验关键字 “{keyword}”（位于 {path}），已忽略，校验结果可能不完整',
    scWarnNoConstraints: '该 Schema 没有任何校验约束 —— 任何 JSON 都会通过校验',
    scWarnings: '提示',
  },
};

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
  id: 'schema',
  title: { zh: 'JSON Schema 校验', en: 'JSON Schema validation' },
  description: {
    zh: '使用 JSON Schema 校验当前文档，并在面板中列出错误、点击定位节点',
    en: 'Validate the open document against a JSON Schema and jump to errors from the panel',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useEffect, useRef, useState } = React;

    const disposeLocale = core.locale.add(MESSAGES);
    const stopStyles = core.styles.add(`
.${C}-schema{flex:none;display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:12px}
.${C}-schema-head{display:flex;align-items:center;gap:6px;min-width:0}
.${C}-schema-title{flex:1 1 auto;min-width:0;font-size:11px;font-weight:600;color:var(--jt-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C}-schema-actions{display:flex;flex-wrap:wrap;align-items:center;gap:5px}
.${C}-schema-btn{height:22px;padding:0 7px;border:1px solid var(--jt-border-l1);border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C}-schema-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-schema-btn[data-primary="true"]{border-color:var(--jt-brand-primary);color:var(--jt-brand-primary)}
.${C}-schema-input{width:100%;min-height:64px;max-height:150px;resize:vertical;box-sizing:border-box;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:inherit;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;line-height:1.45;padding:5px 7px}
.${C}-schema-input::placeholder{color:var(--jt-label-tertiary)}
.${C}-schema-status{font-size:11px;line-height:1.4}
.${C}-schema-ok{color:var(--jt-state-success-primary,#2da44e)}
.${C}-schema-bad{color:var(--jt-state-error-primary,#d1242f)}
.${C}-schema-warn{color:var(--jt-state-warning-primary,#b26a00)}
.${C}-schema-warnings{display:flex;flex-direction:column;gap:2px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);padding:4px}
.${C}-schema-warning{font-size:10.5px;line-height:1.4;color:var(--jt-state-warning-primary,#b26a00);padding:2px 4px}
.${C}-schema-errors{display:flex;flex-direction:column;gap:2px;max-height:170px;overflow:auto;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);padding:4px}
.${C}-schema-error{display:flex;flex-direction:column;gap:1px;width:100%;text-align:left;border:0;border-radius:3px;background:transparent;color:inherit;font:inherit;font-size:11px;padding:4px 6px;cursor:pointer}
.${C}-schema-error:hover{background:var(--jt-bg-layer-2)}
.${C}-schema-error-path{font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:10.5px;color:var(--jt-brand-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C}-schema-error-msg{font-size:10.5px;color:var(--jt-label-secondary);line-height:1.4}
.${C}-schema-file{display:none}
`);

    const saved = core.getSavedState();
    const state = {
      open: false,
      schemaText: saved && typeof saved.schemaText === 'string' ? saved.schemaText : '',
      result: null,
      schemaError: '',
      busy: false,
      listeners: new Set(),
    };
    const emit = () => {
      for (const listener of Array.from(state.listeners)) {
        try { listener(); } catch (error) { /* ignore subscriber errors */ }
      }
    };
    const setState = (patch) => {
      Object.assign(state, patch);
      emit();
    };
    function useSchemaState() {
      const [, force] = useState(0);
      useEffect(() => {
        const listener = () => force((value) => value + 1);
        state.listeners.add(listener);
        return () => { state.listeners.delete(listener); };
      }, []);
      return state;
    }

    const validate = (t, text) => {
      const trimmed = String(text == null ? state.schemaText : text).trim();
      if (!trimmed) {
        setState({ schemaError: t('scNoSchema'), result: null });
        return;
      }
      let schema;
      try {
        schema = JSON.parse(trimmed);
      } catch (error) {
        setState({
          schemaError: t('scSchemaParse').split('{message}').join(error && error.message ? error.message : String(error)),
          result: null,
        });
        return;
      }
      const tree = core.getTree();
      if (!tree || !tree.nodes || !tree.nodes[tree.rootId]) {
        setState({ schemaError: t('scNoDocument'), result: null });
        return;
      }
      const value = tree.nodes[tree.rootId].value;
      let result;
      try {
        result = validateJsonSchema(value, schema);
      } catch (error) {
        setState({ schemaError: error && error.message ? String(error.message) : 'validation failed', result: null });
        return;
      }
      if (result.schemaValid === false) {
        const detail = result.errors && result.errors.length
          ? result.errors.map((item) => item.path + ': ' + item.message).join('; ')
          : 'invalid schema';
        setState({
          schemaError: t('scBadSchema').split('{message}').join(detail),
          result: null,
        });
        return;
      }
      setState({ schemaError: '', result });
      core.patchState({ schemaText: trimmed });
    };

    const readSchemaFile = (file, t) => {
      readFileText(file, (text, error) => {
        if (error || text == null) {
          setState({ schemaError: t('scFileError'), result: null });
          return;
        }
        setState({ schemaText: text, result: null, schemaError: '' });
        validate(t, text);
      });
    };

    function SchemaButton() {
      useSchemaState();
      const t = core.translate;
      return h('button', {
        type: 'button',
        className: C + '-btn',
        'data-schema-toggle': 'true',
        'aria-pressed': state.open ? 'true' : 'false',
        'data-active': state.open ? 'true' : 'false',
        title: t('scTitle'),
        onClick: () => setState({ open: !state.open }),
      }, t('scToggle'));
    }

    function SchemaPanel() {
      useSchemaState();
      const t = core.translate;
      const fileRef = useRef(null);
      if (!state.open) return null;
      const result = state.result;
      const warningText = (warning) => {
        if (!warning) return '';
        if (warning.code === 'unsupported') {
          return t('scWarnUnsupported')
            .split('{keyword}').join(warning.keyword || '')
            .split('{path}').join(warning.path || '$');
        }
        if (warning.code === 'no-constraints') return t('scWarnNoConstraints');
        return warning.message || '';
      };
      const warnings = result && Array.isArray(result.warnings) ? result.warnings : [];
      let status = null;
      if (state.schemaError) {
        status = h('div', { className: C + '-schema-status ' + C + '-schema-bad', 'data-schema-error': 'true' }, state.schemaError);
      } else if (result) {
        if (result.valid && warnings.length > 0) {
          status = h('div', {
            className: C + '-schema-status ' + C + '-schema-warn',
            'data-schema-valid': 'true',
            'data-schema-warn': 'true',
          }, '! ' + t('scValidWarn').split('{count}').join(String(warnings.length)));
        } else {
          status = result.valid
            ? h('div', { className: C + '-schema-status ' + C + '-schema-ok', 'data-schema-valid': 'true' }, '✓ ' + t('scValid'))
            : h('div', { className: C + '-schema-status ' + C + '-schema-bad', 'data-schema-invalid': 'true' },
              t('scInvalid').split('{count}').join(String(result.errors.length)));
        }
      }
      const errorList = result && !result.valid && !state.schemaError
        ? h('div', { className: C + '-schema-errors', role: 'list', 'aria-label': t('scSummary') },
          result.errors.map((error, index) => h('button', {
            key: String(index) + ':' + error.path + ':' + error.keyword,
            type: 'button',
            role: 'listitem',
            className: C + '-schema-error',
            'data-schema-error-item': 'true',
            'data-schema-path': error.path,
            'data-schema-keyword': error.keyword,
            title: error.path + ' — ' + error.message,
            onClick: () => {
              try { core.selectPath(error.path); } catch (ignore) { /* ignore */ }
            },
          },
            h('span', { className: C + '-schema-error-path' }, error.path),
            h('span', { className: C + '-schema-error-msg' }, error.message))))
        : null;
      const warningList = warnings.length
        ? h('div', { className: C + '-schema-warnings', role: 'list', 'aria-label': t('scWarnings'), 'data-schema-warnings': 'true' },
          warnings.map((warning, index) => h('div', {
            key: 'w:' + String(index) + ':' + (warning.keyword || '') + ':' + (warning.path || ''),
            role: 'listitem',
            className: C + '-schema-warning',
            'data-schema-warning': warning.code || 'warning',
            'data-schema-keyword': warning.keyword || '',
          }, warningText(warning))))
        : null;
      return h('div', { className: C + '-schema', 'data-schema-panel': 'true' },
        h('div', { className: C + '-schema-head' },
          h('span', { className: C + '-schema-title', title: t('scTitle') }, t('scTitle')),
          h('button', {
            type: 'button',
            className: C + '-schema-btn',
            'data-schema-close': 'true',
            'aria-label': t('scClose'),
            onClick: () => setState({ open: false }),
          }, '×')),
        h('div', { className: C + '-schema-actions' },
          h('button', {
            type: 'button',
            className: C + '-schema-btn',
            'data-primary': 'true',
            'data-schema-validate': 'true',
            onClick: () => validate(t),
          }, t('scValidate')),
          h('button', {
            type: 'button',
            className: C + '-schema-btn',
            'data-schema-pick': 'true',
            onClick: () => { if (fileRef.current && typeof fileRef.current.click === 'function') fileRef.current.click(); },
          }, t('scLoad')),
          h('button', {
            type: 'button',
            className: C + '-schema-btn',
            'data-schema-clear': 'true',
            onClick: () => setState({ schemaText: '', result: null, schemaError: '' }),
          }, t('scClear')),
          h('input', {
            type: 'file',
            ref: fileRef,
            className: C + '-schema-file',
            'data-schema-file': 'true',
            accept: '.json,.schema.json,application/schema+json,application/json,text/plain',
            onChange: (event) => {
              const input = event && event.target;
              const file = input && input.files && input.files[0];
              if (file) readSchemaFile(file, t);
              if (input) input.value = '';
            },
          })),
        h('textarea', {
          className: C + '-schema-input',
          'data-schema-input': 'true',
          'aria-label': t('scPlaceholder'),
          placeholder: t('scPlaceholder'),
          spellCheck: false,
          value: state.schemaText,
          onChange: (event) => setState({ schemaText: event.target.value, result: null, schemaError: '' }),
          onBlur: () => { if (state.schemaText.trim()) core.patchState({ schemaText: state.schemaText.trim() }); },
        }),
        status,
        errorList,
        warningList);
    }

    const stopToolbar = core.toolbar.add({
      id: 'schema-toggle',
      group: 'more',
      order: 20,
      collapsible: true,
      render: () => h(SchemaButton),
    });
    const stopPanel = core.panels.add({
      id: 'schema-panel',
      render: () => h(SchemaPanel),
    });

    return () => {
      try { stopPanel(); } catch (error) { /* ignore */ }
      try { stopToolbar(); } catch (error) { /* ignore */ }
      try { stopStyles(); } catch (error) { /* ignore */ }
      try { disposeLocale(); } catch (error) { /* ignore */ }
    };
  },
};
