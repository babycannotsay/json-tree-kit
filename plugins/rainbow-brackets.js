/* rainbow-brackets — bundled plugin: colours matching braces by nesting depth. */
export default {
  id: 'rainbow-brackets',
  title: { zh: '彩虹括号', en: 'Rainbow brackets' },
  description: {
    zh: '按嵌套层级给树视图和表格详情中的花括号、方括号着色，成对开闭的括号颜色相同',
    en: 'Colours curly and square brackets by nesting depth in the tree view and table details, so matching open/close pairs share a colour',
  },
  activate(core) {
    const C = core.prefix;
    const LIGHT = ['#e45649', '#b76b00', '#2f8f3f', '#0b72b5', '#9c3fb0', '#00838f'];
    const DARK = ['#e06c75', '#d19a66', '#e5c07b', '#98c379', '#61afef', '#c678dd'];
    const MAX_DEPTH = 60;
    const rules = [];

    for (let colorIndex = 0; colorIndex < LIGHT.length; colorIndex++) {
      const rowSelectors = [];
      const detailSelectors = [];
      for (let depth = colorIndex; depth < MAX_DEPTH; depth += LIGHT.length) {
        rowSelectors.push('.' + C + '-row[data-depth="' + depth + '"]');
        detailSelectors.push('.' + C + '-punct[data-bracket-depth="' + depth + '"]');
      }
      const darkPrefix = 'body[data-ds-dark-theme] ';
      rules.push(rowSelectors.join(',') + '{--jt-rainbow:' + LIGHT[colorIndex] + '}');
      rules.push(detailSelectors.join(',') + '{--jt-rainbow:' + LIGHT[colorIndex] + '}');
      rules.push(darkPrefix + rowSelectors.join(',' + darkPrefix) + '{--jt-rainbow:' + DARK[colorIndex] + '}');
      rules.push(darkPrefix + detailSelectors.join(',' + darkPrefix) + '{--jt-rainbow:' + DARK[colorIndex] + '}');
    }
    rules.push('.' + C + '-row .' + C + '-brace{color:var(--jt-rainbow,var(--jt-punct))}');
    rules.push('.' + C + '-punct[data-bracket-depth]{color:var(--jt-rainbow,var(--jt-punct))}');

    const stopStyles = core.styles.add(rules.join('\n'));
    return () => {
      try {
        stopStyles();
      } catch (error) {
        /* ignore */
      }
    };
  },
};
