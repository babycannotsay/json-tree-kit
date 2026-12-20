/* copy-path — built-in JSON viewer feature, shipped as a bundled local plugin. */
export default {
  id: 'copy-path',
  title: { zh: '复制路径', en: 'Copy path' },
  description: { zh: '复制选中节点的 JSON 路径', en: 'Copy the JSON path of the selected node' },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const { useState, useEffect } = core.React;

    function CopyPathButton({ core }) {
      const [copied, setCopied] = useState(false);
      useEffect(() => {
        if (!copied) return undefined;
        const timer = setTimeout(() => setCopied(false), 1400);
        return () => clearTimeout(timer);
      }, [copied]);
      return h(
        'button',
        {
          type: 'button',
          className: C + '-copy',
          onClick: () => {
            if (core.copy(core.getSelectedPath())) setCopied(true);
          },
        },
        copied ? core.translate('copied') : core.translate('copy'),
      );
    }

    return core.footer.add({
      id: 'copy-path',
      when: () => !!core.getSelectedNode(),
      render: () => h(CopyPathButton, { core }),
    });
  },
};
