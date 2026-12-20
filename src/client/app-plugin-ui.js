/* Plugin manager panel and generic plugin item/action/panel renderers. */
import React from 'react';
import { C } from './constants.js';
import { isChineseLocale } from './i18n.js';
import { errorMessage } from './utils.js';

const h = React.createElement;

export function createPluginUi(pluginStore) {
  const pluginState = pluginStore.state;
  const {
    ensurePluginsLoaded,
    addPluginFromFile,
    setPluginEnabled,
    removePlugin,
    notifyPluginChange,
    reportPluginError,
    clearPluginError,
  } = pluginStore;

  function PluginManagerPanel(props) {
    const t = props.t;
    const [, setTick] = React.useState(0);
    const inputRef = React.useRef(null);
    React.useEffect(() => {
      ensurePluginsLoaded();
      const onChange = () => setTick((value) => value + 1);
      pluginState.listeners.add(onChange);
      return () => {
        pluginState.listeners.delete(onChange);
      };
    }, []);
    const onPick = (event) => {
      const input = event.currentTarget;
      const file = input && input.files && input.files[0];
      if (input) input.value = '';
      if (!file) return;
      const store = (code) => {
        if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
          const message = t('pluginTrustConfirm').replace('{name}', file.name);
          if (!window.confirm(message)) return;
        }
        try {
          addPluginFromFile(file.name, code);
        } catch (error) {
          pluginState.errors['__file__'] = errorMessage(error);
          notifyPluginChange('errors');
        }
      };
      if (typeof file.text === 'function') {
        file
          .text()
          .then(store)
          .catch((error) => {
            pluginState.errors['__file__'] = errorMessage(error);
            notifyPluginChange('errors');
          });
      } else {
        const reader = new FileReader();
        reader.onload = () => store(String(reader.result || ''));
        reader.onerror = () => {
          pluginState.errors['__file__'] = errorMessage(reader.error || 'File read failed');
          notifyPluginChange('errors');
        };
        reader.readAsText(file);
      }
    };
    const errors = Object.assign({}, pluginState.errors, props.errors || {});
    const isZh = isChineseLocale();
    const rows = pluginState.records.map((record) => {
      const error = errors[record.id];
      const status = error || (record.enabled ? t('pluginActive') : t('pluginDisabled'));
      const semanticTitle = record.titleKey
        ? t(record.titleKey)
        : (isZh ? record.title : record.titleEn || record.title) || record.name;
      const semanticDesc = record.descriptionKey
        ? t(record.descriptionKey)
        : isZh
          ? record.description || ''
          : record.descriptionEn || record.description || '';
      return h(
        'div',
        {
          key: record.id,
          className: C + '-plugin-row',
          'data-enabled': record.enabled ? 'true' : 'false',
        },
        h('input', {
          type: 'checkbox',
          checked: record.enabled,
          title: t('pluginEnabled') + ': ' + record.name,
          'aria-label': t('pluginEnabled') + ': ' + record.name,
          onChange: (event) => setPluginEnabled(record.id, event.currentTarget.checked),
        }),
        h('span', { className: C + '-plugin-name', title: semanticTitle + ' (' + record.name + ')' }, semanticTitle),
        semanticDesc ? h('span', { className: C + '-plugin-desc', title: semanticDesc }, semanticDesc) : null,
        h(
          'span',
          {
            className: C + '-plugin-status',
            'data-error': error ? 'true' : 'false',
            role: error ? 'alert' : 'status',
            'aria-live': 'polite',
            title: status,
          },
          status,
        ),
        record.bundled
          ? h('span', { className: C + '-plugin-tag', title: t('pluginBundled') }, t('pluginBundled'))
          : h(
              'button',
              {
                type: 'button',
                className: C + '-plugin-remove',
                title: t('pluginRemove') + ': ' + record.name,
                'aria-label': t('pluginRemove') + ': ' + record.name,
                onClick: () => removePlugin(record.id),
              },
              '×',
            ),
      );
    });
    const fileError = errors['__file__'];
    const hostError = errors['__host__'] || errors['page'];
    const storageError = pluginState.storageError;
    return h(
      'div',
      { className: C + '-pluginpanel', 'data-json-tree-plugins': 'true' },
      h(
        'div',
        { className: C + '-plugin-head' },
        h('span', { className: C + '-plugin-title' }, t('plugins')),
        h('span', { className: C + '-plugin-hint', title: t('pluginsHint') }, t('pluginsHint')),
        h(
          'button',
          {
            type: 'button',
            className: C + '-btn',
            onClick: () => {
              ensurePluginsLoaded();
              delete pluginState.errors['__file__'];
              if (inputRef.current) inputRef.current.click();
            },
          },
          t('addPlugin'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: C + '-copy',
            title: t('close'),
            'aria-label': t('close'),
            onClick: () => {
              if (typeof props.onClose === 'function') props.onClose();
            },
          },
          '×',
        ),
      ),
      h('input', {
        ref: inputRef,
        type: 'file',
        accept: '.js,text/javascript,application/javascript',
        style: { display: 'none' },
        onChange: onPick,
      }),
      rows.length > 0
        ? h('div', { className: C + '-plugin-list' }, rows)
        : h('div', { className: C + '-plugin-empty' }, t('pluginsEmpty')),
      fileError ? h('div', { className: C + '-plugin-status', 'data-error': 'true', role: 'alert' }, fileError) : null,
      hostError ? h('div', { className: C + '-plugin-status', 'data-error': 'true', role: 'alert' }, hostError) : null,
      storageError
        ? h(
            'div',
            { className: C + '-plugin-status', 'data-error': 'true', role: 'alert' },
            t('pluginsStorageError') + ': ' + storageError,
          )
        : null,
    );
  }

  function PluginItemHost(props) {
    const item = props.item;
    const context = props.context || {};
    const className = props.className || '';
    const core = item.core;
    const report = (error) => {
      if (typeof context.onError === 'function') {
        context.onError(item.owner || 'page', error);
      } else {
        reportPluginError(item.owner || 'page', error);
        if (typeof setTimeout === 'function') setTimeout(() => notifyPluginChange('errors'), 0);
      }
    };
    const clear = () => {
      if (typeof context.onClearError === 'function') context.onClearError(item.owner || 'page');
      else clearPluginError(item.owner);
    };
    if (typeof item.when === 'function') {
      let available = false;
      try {
        available = !!item.when(core, context.node);
      } catch (error) {
        report(error);
      }
      if (!available) return null;
    }
    if (typeof item.render === 'function') {
      try {
        return item.render(Object.assign({}, context, { core, item }));
      } catch (error) {
        report(error);
        return null;
      }
    }
    if (context.panel) return null;
    const label = item.label != null ? item.label : null;
    const title = item.title || (typeof label === 'string' ? label : '') || item.id || '';
    const children = [];
    const icon =
      item.icon == null
        ? null
        : typeof item.icon === 'function'
          ? item.icon(context.node != null ? context.node : core)
          : item.icon;
    if (icon != null) children.push(icon);
    if (label != null) {
      children.push(context.rowAction ? label : h('span', { className: C + '-btn-label' }, label));
    }
    if (children.length === 0) children.push(item.id || '…');
    return h(
      'button',
      {
        type: 'button',
        className,
        title,
        'aria-label': title || undefined,
        'data-label-only': icon == null && label != null && !context.rowAction ? 'true' : undefined,
        onClick: (event) => {
          if (context.rowAction && event && typeof event.stopPropagation === 'function') event.stopPropagation();
          if (typeof item.onClick !== 'function') return;
          try {
            if (context.rowAction) item.onClick(context.node, core, event);
            else item.onClick(core, event);
            clear();
          } catch (error) {
            report(error);
          }
        },
      },
      children,
    );
  }

  function renderPluginAction(item, className, context) {
    if (!item) return null;
    return h(PluginItemHost, { key: item.__reactKey || item.key || item.id || 'item', item, className, context });
  }

  function renderPluginPanel(item, context) {
    if (!item) return null;
    return h(PluginItemHost, {
      key: item.__reactKey || item.key || item.id || 'panel',
      item,
      className: '',
      context: Object.assign({}, context, { panel: true }),
    });
  }

  return { PluginManagerPanel, PluginItemHost, renderPluginAction, renderPluginPanel };
}
