/* locate-source — built-in JSON viewer feature, shipped as a bundled local plugin. */
export default {
  id: 'locate-source',
  title: { zh: '定位源码', en: 'Locate in source' },
  description: {
    zh: '在源码编辑器中跳转到选中节点所在的行和列',
    en: 'Jump to the selected node line and column in the source editor',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    function LocateSourceButton({ core }) {
      return h(
        'button',
        {
          type: 'button',
          className: C + '-copy',
          title: core.translate('locateSource'),
          onClick: () => {
            core.locateSource();
          },
        },
        core.translate('locateSource'),
      );
    }

    return core.footer.add({
      id: 'locate-source',
      when: () => !!core.getSelectedNode() && core.canLocateSource(),
      render: () => h(LocateSourceButton, { core }),
    });
  },
};
