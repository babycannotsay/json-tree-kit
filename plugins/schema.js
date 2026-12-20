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
    scHelp: 'Schema syntax and limits',
    scHelpTitle: 'Supported schemas & workarounds',
    scHelpSupportedTitle: 'Supported',
    scHelpSupported:
      'draft-07 / 2020-12 practical subset: boolean schemas, type / enum, common numeric / string / array / object constraints, composition and conditionals, and local $ref.',
    scHelpLimitsTitle: 'Not supported — use this instead',
    scHelpUnsupported: 'Not supported',
    scHelpSupportedMark: 'Alternative',
    scHelpRemoteTitle: 'Remote $ref',
    scHelpRemoteHint:
      'A URL or another file cannot be loaded, and validation reports “cannot resolve reference”. Copy the definition into $defs (or definitions) of the same schema, then reference it as #/$defs/name.',
    scHelpUnevalPropsTitle: 'unevaluatedProperties',
    scHelpUnevalPropsHint:
      'Ignored with a warning, so extra fields pass. Merge the rules into the same schema object and use properties + additionalProperties: false.',
    scHelpUnevalItemsTitle: 'unevaluatedItems',
    scHelpUnevalItemsHint:
      'Ignored with a warning. For arrays, use prefixItems + items: false in the same schema object.',
    scHelpYamlTitle: 'YAML schemas',
    scHelpYamlHint: 'Only JSON Schema is accepted; convert YAML to JSON first.',
    scHelpNote:
      'additionalProperties only sees properties declared in the same schema object. Do not put it only inside one allOf branch.',
    scWarnHintUnevaluatedProperties:
      'Ignored: extra fields pass. Use properties + additionalProperties: false in the same schema object.',
    scWarnHintUnevaluatedItems: 'Ignored. Use prefixItems + items: false in the same schema object.',
    scErrHintRemoteRef:
      'Remote or file references are not supported. Move the definition into $defs and use #/$defs/name.',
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
    scHelp: 'Schema 写法与限制',
    scHelpTitle: '支持的 Schema 与限制替代',
    scHelpSupportedTitle: '支持',
    scHelpSupported:
      'draft-07 / 2020-12 实用子集：布尔 Schema、类型 / 枚举、数值 / 字符串 / 数组 / 对象常见约束、组合与条件关键字、本地 $ref。',
    scHelpLimitsTitle: '不支持 — 可以这样替代',
    scHelpUnsupported: '不支持',
    scHelpSupportedMark: '替代写法',
    scHelpRemoteTitle: '远程 $ref',
    scHelpRemoteHint:
      '网址或另一份文件无法读取，校验会报 “cannot resolve reference”。把定义复制进同一份 Schema 的 $defs（或 definitions），改用本地引用 #/$defs/name。',
    scHelpUnevalPropsTitle: 'unevaluatedProperties',
    scHelpUnevalPropsHint:
      '会被忽略并给出警告，多余字段仍会通过。把规则合并到同一层对象 Schema，用 properties + additionalProperties: false。',
    scHelpUnevalItemsTitle: 'unevaluatedItems',
    scHelpUnevalItemsHint: '会被忽略并给出警告。数组在同一层用 prefixItems + items: false。',
    scHelpYamlTitle: 'YAML Schema',
    scHelpYamlHint: '只接受 JSON Schema，请先把 YAML 转成 JSON。',
    scHelpNote: 'additionalProperties 只看同一层声明的 properties，不要只放进某个 allOf 分支。',
    scWarnHintUnevaluatedProperties: '已忽略：多余字段会通过。请在同一层用 properties + additionalProperties: false。',
    scWarnHintUnevaluatedItems: '已忽略。请在同一层用 prefixItems + items: false。',
    scErrHintRemoteRef: '不支持网址或文件引用：把定义放进本地 $defs，改用 #/$defs/name。',
  },
};

const SCHEMA_HELP_LIMITS = [
  {
    id: 'remote-ref',
    title: 'scHelpRemoteTitle',
    bad: ['"$ref": "https://…/user.json"'],
    good: ['"$ref": "#/$defs/user"'],
    hint: 'scHelpRemoteHint',
  },
  {
    id: 'unevaluated-properties',
    title: 'scHelpUnevalPropsTitle',
    bad: ['unevaluatedProperties: false'],
    good: ['properties + additionalProperties: false'],
    hint: 'scHelpUnevalPropsHint',
  },
  {
    id: 'unevaluated-items',
    title: 'scHelpUnevalItemsTitle',
    bad: ['unevaluatedItems: false'],
    good: ['prefixItems + items: false'],
    hint: 'scHelpUnevalItemsHint',
  },
  { id: 'yaml', title: 'scHelpYamlTitle', bad: [], hint: 'scHelpYamlHint' },
];

function isUnresolvedRefError(error) {
  return Boolean(error) && /^cannot resolve reference\b/.test(String(error.message || ''));
}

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
.${C}-schema{position:relative;flex:none;display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:12px}
.${C}-schema-head{display:flex;align-items:center;gap:6px;min-width:0}
.${C}-schema-title{flex:1 1 auto;min-width:0;font-size:11px;font-weight:600;color:var(--jt-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C}-schema-help{width:20px;height:20px;padding:0;border-radius:50%;font-weight:600;line-height:1}
.${C}-schema-help[aria-expanded="true"]{border-color:var(--jt-brand-primary);background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-schema-helpbody{position:absolute;top:34px;right:10px;z-index:40;width:min(360px,calc(100vw - 24px));max-height:min(380px,60vh);overflow:auto;padding:8px 10px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;line-height:1.45;text-align:left;white-space:normal}
.${C}-schema-helpheading{font-size:11.5px;font-weight:600;margin-bottom:6px}
.${C}-schema-helptitle{font-size:11px;font-weight:600;margin-bottom:2px}
.${C}-schema-helptext{font-size:10.5px;line-height:1.45;color:var(--jt-label-secondary)}
.${C}-schema-helplimits{margin-top:8px;padding-top:6px;border-top:1px solid var(--jt-border-l1)}
.${C}-schema-helplimit{display:flex;flex-direction:column;gap:2px;padding:4px 0}
.${C}-schema-helplimit+.${C}-schema-helplimit{border-top:1px dashed var(--jt-border-l1)}
.${C}-schema-helplimitname{font-size:11px;font-weight:600;color:var(--jt-label-primary)}
.${C}-schema-helplimitsamples{display:flex;flex-wrap:wrap;gap:2px 8px;align-items:center;min-width:0}
.${C}-schema-helplimititem{display:inline-flex;align-items:center;gap:3px;min-width:0;max-width:100%}
.${C}-schema-helpmark{flex:none;font-size:10px;line-height:1.2}
.${C}-schema-helpmark[data-mark="bad"]{color:var(--jt-state-error-primary,#d1242f)}
.${C}-schema-helpmark[data-mark="good"]{color:var(--jt-state-success-primary,#2da44e)}
.${C}-schema-helpcode{padding:0 3px;border-radius:3px;background:var(--jt-bg-layer-2);color:var(--jt-brand-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;white-space:pre-wrap;overflow-wrap:anywhere}
.${C}-schema-helpcode-bad{text-decoration:line-through;color:var(--jt-label-secondary)}
.${C}-schema-helphint{font-size:10.5px;line-height:1.45;color:var(--jt-label-secondary)}
.${C}-schema-helpnote{margin-top:6px;padding-top:6px;border-top:1px solid var(--jt-border-l1);color:var(--jt-label-secondary);font-size:10.5px}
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
.${C}-schema-warning-hint{display:block;margin-top:1px;color:var(--jt-label-secondary);font-size:10px}
.${C}-schema-errors{display:flex;flex-direction:column;gap:2px;max-height:170px;overflow:auto;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);padding:4px}
.${C}-schema-error{display:flex;flex-direction:column;gap:1px;width:100%;text-align:left;border:0;border-radius:3px;background:transparent;color:inherit;font:inherit;font-size:11px;padding:4px 6px;cursor:pointer}
.${C}-schema-error:hover{background:var(--jt-bg-layer-2)}
.${C}-schema-error-path{font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:10.5px;color:var(--jt-brand-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C}-schema-error-msg{font-size:10.5px;color:var(--jt-label-secondary);line-height:1.4}
.${C}-schema-error-hint{display:block;margin-top:1px;color:var(--jt-label-secondary);font-size:10px;line-height:1.4}
.${C}-schema-file{display:none}
`);

    const saved = core.getSavedState();
    const state = {
      open: false,
      helpOpen: false,
      schemaText: saved && typeof saved.schemaText === 'string' ? saved.schemaText : '',
      result: null,
      schemaError: '',
      busy: false,
      listeners: new Set(),
    };
    const emit = () => {
      for (const listener of Array.from(state.listeners)) {
        try {
          listener();
        } catch (error) {
          /* ignore subscriber errors */
        }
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
        return () => {
          state.listeners.delete(listener);
        };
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
          schemaError: t('scSchemaParse')
            .split('{message}')
            .join(error && error.message ? error.message : String(error)),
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
        const detail =
          result.errors && result.errors.length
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
      return h(
        'button',
        {
          type: 'button',
          className: C + '-btn',
          'data-schema-toggle': 'true',
          'aria-pressed': state.open ? 'true' : 'false',
          'data-active': state.open ? 'true' : 'false',
          title: t('scTitle'),
          onClick: () => setState({ open: !state.open, helpOpen: false }),
        },
        t('scToggle'),
      );
    }

    function SchemaPanel() {
      useSchemaState();
      const t = core.translate;
      const fileRef = useRef(null);
      const panelRef = useRef(null);
      useEffect(() => {
        if (!state.open || !state.helpOpen) return undefined;
        const onPointer = (event) => {
          if (panelRef.current && !panelRef.current.contains(event.target)) {
            setState({ helpOpen: false });
          }
        };
        const onKey = (event) => {
          if (event.key === 'Escape') setState({ helpOpen: false });
        };
        document.addEventListener('mousedown', onPointer);
        document.addEventListener('keydown', onKey);
        return () => {
          document.removeEventListener('mousedown', onPointer);
          document.removeEventListener('keydown', onKey);
        };
      }, [state.open, state.helpOpen]);
      if (!state.open) return null;
      const result = state.result;
      const warningText = (warning) => {
        if (!warning) return '';
        if (warning.code === 'unsupported') {
          return t('scWarnUnsupported')
            .split('{keyword}')
            .join(warning.keyword || '')
            .split('{path}')
            .join(warning.path || '$');
        }
        if (warning.code === 'no-constraints') return t('scWarnNoConstraints');
        return warning.message || '';
      };
      const warningHint = (warning) => {
        if (!warning || warning.code !== 'unsupported') return '';
        if (warning.keyword === 'unevaluatedProperties') return t('scWarnHintUnevaluatedProperties');
        if (warning.keyword === 'unevaluatedItems') return t('scWarnHintUnevaluatedItems');
        return '';
      };
      const warnings = result && Array.isArray(result.warnings) ? result.warnings : [];
      let status = null;
      if (state.schemaError) {
        status = h(
          'div',
          { className: C + '-schema-status ' + C + '-schema-bad', 'data-schema-error': 'true' },
          state.schemaError,
        );
      } else if (result) {
        if (result.valid && warnings.length > 0) {
          status = h(
            'div',
            {
              className: C + '-schema-status ' + C + '-schema-warn',
              'data-schema-valid': 'true',
              'data-schema-warn': 'true',
            },
            '! ' + t('scValidWarn').split('{count}').join(String(warnings.length)),
          );
        } else {
          status = result.valid
            ? h(
                'div',
                { className: C + '-schema-status ' + C + '-schema-ok', 'data-schema-valid': 'true' },
                '✓ ' + t('scValid'),
              )
            : h(
                'div',
                { className: C + '-schema-status ' + C + '-schema-bad', 'data-schema-invalid': 'true' },
                t('scInvalid').split('{count}').join(String(result.errors.length)),
              );
        }
      }
      const errorList =
        result && !result.valid && !state.schemaError
          ? h(
              'div',
              { className: C + '-schema-errors', role: 'list', 'aria-label': t('scSummary') },
              result.errors.map((error, index) =>
                h(
                  'button',
                  {
                    key: String(index) + ':' + error.path + ':' + error.keyword,
                    type: 'button',
                    role: 'listitem',
                    className: C + '-schema-error',
                    'data-schema-error-item': 'true',
                    'data-schema-path': error.path,
                    'data-schema-keyword': error.keyword,
                    title: error.path + ' — ' + error.message,
                    onClick: () => {
                      try {
                        core.selectPath(error.path);
                      } catch (ignore) {
                        /* ignore */
                      }
                    },
                  },
                  h('span', { className: C + '-schema-error-path' }, error.path),
                  h('span', { className: C + '-schema-error-msg' }, error.message),
                  isUnresolvedRefError(error)
                    ? h(
                        'span',
                        {
                          className: C + '-schema-error-hint',
                          'data-schema-error-hint': 'true',
                        },
                        t('scErrHintRemoteRef'),
                      )
                    : null,
                ),
              ),
            )
          : null;
      const warningList = warnings.length
        ? h(
            'div',
            {
              className: C + '-schema-warnings',
              role: 'list',
              'aria-label': t('scWarnings'),
              'data-schema-warnings': 'true',
            },
            warnings.map((warning, index) =>
              h(
                'div',
                {
                  key: 'w:' + String(index) + ':' + (warning.keyword || '') + ':' + (warning.path || ''),
                  role: 'listitem',
                  className: C + '-schema-warning',
                  'data-schema-warning': warning.code || 'warning',
                  'data-schema-keyword': warning.keyword || '',
                },
                warningText(warning),
                warningHint(warning)
                  ? h(
                      'span',
                      {
                        className: C + '-schema-warning-hint',
                        'data-schema-warning-hint': 'true',
                      },
                      warningHint(warning),
                    )
                  : null,
              ),
            ),
          )
        : null;
      const helpCode = (code, kind) => {
        const bad = kind === 'bad';
        return h(
          'span',
          { key: kind + ':' + code, className: C + '-schema-helplimititem' },
          h(
            'span',
            {
              className: C + '-schema-helpmark',
              'data-mark': bad ? 'bad' : 'good',
              'aria-hidden': 'true',
            },
            bad ? '✗' : '✓',
          ),
          h(
            'code',
            {
              className: C + '-schema-helpcode' + (bad ? ' ' + C + '-schema-helpcode-bad' : ''),
              'data-schema-help-bad': bad ? 'true' : undefined,
              'data-schema-help-good': bad ? undefined : 'true',
              title: t(bad ? 'scHelpUnsupported' : 'scHelpSupportedMark'),
            },
            code,
          ),
        );
      };
      const helpBody = state.helpOpen
        ? h(
            'div',
            {
              className: C + '-schema-helpbody',
              'data-schema-help-panel': 'true',
              role: 'dialog',
              'aria-label': t('scHelpTitle'),
            },
            h('div', { className: C + '-schema-helpheading' }, t('scHelpTitle')),
            h(
              'div',
              { className: C + '-schema-helpsection', 'data-schema-help-supported': 'true' },
              h('div', { className: C + '-schema-helptitle' }, t('scHelpSupportedTitle')),
              h('div', { className: C + '-schema-helptext' }, t('scHelpSupported')),
            ),
            h(
              'div',
              { className: C + '-schema-helplimits', 'data-schema-help-limits': 'true' },
              h('div', { className: C + '-schema-helptitle' }, t('scHelpLimitsTitle')),
              SCHEMA_HELP_LIMITS.map((limit) =>
                h(
                  'div',
                  {
                    key: limit.id,
                    className: C + '-schema-helplimit',
                    'data-schema-help-limit': limit.id,
                  },
                  h('div', { className: C + '-schema-helplimitname' }, t(limit.title)),
                  limit.bad.length || (limit.good && limit.good.length)
                    ? h(
                        'div',
                        { className: C + '-schema-helplimitsamples' },
                        limit.bad.map((code) => helpCode(code, 'bad')),
                        (limit.good || []).map((code) => helpCode(code, 'good')),
                      )
                    : null,
                  h('div', { className: C + '-schema-helphint' }, t(limit.hint)),
                ),
              ),
            ),
            h('div', { className: C + '-schema-helpnote' }, t('scHelpNote')),
          )
        : null;
      return h(
        'div',
        { className: C + '-schema', 'data-schema-panel': 'true', ref: panelRef },
        helpBody,
        h(
          'div',
          { className: C + '-schema-head' },
          h('span', { className: C + '-schema-title', title: t('scTitle') }, t('scTitle')),
          h(
            'button',
            {
              type: 'button',
              className: C + '-schema-btn ' + C + '-schema-help',
              'data-schema-help': 'true',
              title: t('scHelp'),
              'aria-label': t('scHelp'),
              'aria-haspopup': 'dialog',
              'aria-expanded': state.helpOpen ? 'true' : 'false',
              onClick: () => setState({ helpOpen: !state.helpOpen }),
            },
            '?',
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-schema-btn',
              'data-schema-close': 'true',
              'aria-label': t('scClose'),
              onClick: () => setState({ open: false, helpOpen: false }),
            },
            '×',
          ),
        ),
        h(
          'div',
          { className: C + '-schema-actions' },
          h(
            'button',
            {
              type: 'button',
              className: C + '-schema-btn',
              'data-primary': 'true',
              'data-schema-validate': 'true',
              onClick: () => validate(t),
            },
            t('scValidate'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-schema-btn',
              'data-schema-pick': 'true',
              onClick: () => {
                if (fileRef.current && typeof fileRef.current.click === 'function') fileRef.current.click();
              },
            },
            t('scLoad'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-schema-btn',
              'data-schema-clear': 'true',
              onClick: () => setState({ schemaText: '', result: null, schemaError: '' }),
            },
            t('scClear'),
          ),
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
          }),
        ),
        h('textarea', {
          className: C + '-schema-input',
          'data-schema-input': 'true',
          'aria-label': t('scPlaceholder'),
          placeholder: t('scPlaceholder'),
          spellCheck: false,
          value: state.schemaText,
          onChange: (event) => setState({ schemaText: event.target.value, result: null, schemaError: '' }),
          onBlur: () => {
            if (state.schemaText.trim()) core.patchState({ schemaText: state.schemaText.trim() });
          },
        }),
        status,
        errorList,
        warningList,
      );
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
      try {
        stopPanel();
      } catch (error) {
        /* ignore */
      }
      try {
        stopToolbar();
      } catch (error) {
        /* ignore */
      }
      try {
        stopStyles();
      } catch (error) {
        /* ignore */
      }
      try {
        disposeLocale();
      } catch (error) {
        /* ignore */
      }
    };
  },
};
