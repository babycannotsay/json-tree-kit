/* Standalone "Paste JSON" tab component. */
import React from 'react';
import { C } from './constants.js';
import { resolveText } from './i18n.js';

const h = React.createElement;

export function createPasteTab({
  CSS,
  useLocaleTick,
  useResolvedTheme,
  JsonTreeBodyStandalone,
  createPastedEntry,
  pastePath,
  renderPasteDialog,
}) {
  function JsonPasteTab() {
    useLocaleTick();
    const themeName = useResolvedTheme();
    const t = React.useCallback((key) => resolveText(null, key), []);
    const [pasted, setPasted] = React.useState(null);
    const [pasteOpen, setPasteOpen] = React.useState(false);
    const [pasteText, setPasteText] = React.useState('');
    const [pasteError, setPasteError] = React.useState('');
    const [pasteFormat, setPasteFormat] = React.useState('json');
    const submit = () => {
      const created = createPastedEntry(pasteText, pasteFormat);
      if (!created.ok) {
        setPasteError(t('pasteInvalid') + (created.message ? '：' + created.message : ''));
        return;
      }
      setPasteError('');
      setPasteOpen(false);
      setPasted(created.entry);
    };
    const modal = renderPasteDialog(t, {
      open: pasteOpen,
      text: pasteText,
      format: pasteFormat,
      error: pasteError,
      onFormat: (value) => {
        setPasteFormat(value);
        setPasteError('');
      },
      onClose: () => {
        setPasteOpen(false);
        setPasteError('');
      },
      onText: (value) => setPasteText(value),
      onClear: () => {
        setPasteText('');
        setPasteError('');
      },
      onSubmit: submit,
    });
    return h(
      'div',
      { className: C + '-pastetab ' + C, 'data-paste-tab': 'true', 'data-theme': themeName },
      h('style', null, CSS),
      h(
        'div',
        { className: C + '-modebar' },
        h('span', { className: C + '-modebtn', 'data-paste-tab-title': 'true' }, t('pasteTabTitle')),
        h('span', { className: C + '-modebar-spacer' }),
        pasted
          ? h(
              'button',
              {
                type: 'button',
                className: C + '-modebtn',
                'data-paste-tab-edit': 'true',
                'data-mode-action': 'true',
                onClick: () => {
                  setPasteText(pasted.text);
                  setPasteFormat(pasted.format || 'json');
                  setPasted(null);
                  setPasteError('');
                  setPasteOpen(true);
                },
              },
              t('pasteEdit'),
            )
          : null,
        pasted
          ? h(
              'button',
              {
                type: 'button',
                className: C + '-modebtn',
                'data-paste-tab-clear': 'true',
                'data-mode-action': 'true',
                onClick: () => setPasted(null),
              },
              t('pasteNew'),
            )
          : null,
        h(
          'button',
          {
            type: 'button',
            className: C + '-modebtn',
            'data-paste-tab-open': 'true',
            'data-mode-action': 'true',
            onClick: () => {
              setPasteFormat('json');
              setPasteError('');
              setPasteOpen(true);
            },
          },
          t('pasteJson'),
        ),
      ),
      modal,
      pasted
        ? h(
            'div',
            { className: C + '-sidebar-pasted', 'data-pasted-view': 'true' },
            h(JsonTreeBodyStandalone, {
              key: pasted.id,
              text: pasted.text,
              path: pastePath(pasted),
              t,
              hidePaste: true,
              styleOwnedByParent: true,
            }),
          )
        : h(
            'div',
            { className: C + '-pastetab-empty', 'data-paste-tab-empty': 'true' },
            h('div', null, t('pasteTabEmpty')),
            h(
              'button',
              {
                type: 'button',
                className: C + '-btn',
                'data-paste-tab-start': 'true',
                onClick: () => {
                  setPasteFormat('json');
                  setPasteError('');
                  setPasteOpen(true);
                },
              },
              t('pasteJson'),
            ),
          ),
    );
  }
  return JsonPasteTab;
}
