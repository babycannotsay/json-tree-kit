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
  pastePath,
  usePasteController,
}) {
  function JsonPasteTab() {
    useLocaleTick();
    const themeName = useResolvedTheme();
    const t = React.useCallback((key) => resolveText(null, key), []);
    const paste = usePasteController(t);
    const pasted = paste.pasted;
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
                onClick: paste.edit,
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
                onClick: paste.close,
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
            onClick: paste.open,
          },
          t('pasteJson'),
        ),
      ),
      paste.modal,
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
                onClick: paste.open,
              },
              t('pasteJson'),
            ),
          ),
    );
  }
  return JsonPasteTab;
}
