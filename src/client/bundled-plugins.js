/* Bundled feature plugins are real ES modules compiled into the client bundle. */
import tableView from '../../plugins/table-view.js';
import search from '../../plugins/search.js';
import copyValue from '../../plugins/copy-value.js';
import copyPath from '../../plugins/copy-path.js';
import locateSource from '../../plugins/locate-source.js';
import sourceEditor from '../../plugins/source-editor.js';
import shortcuts from '../../plugins/shortcuts.js';
import expandControls from '../../plugins/expand-controls.js';
import sortKeys from '../../plugins/sort-keys.js';
import rainbowBrackets from '../../plugins/rainbow-brackets.js';
import keySummary from '../../plugins/key-summary.js';
import query from '../../plugins/query.js';
import exportPlugin from '../../plugins/export.js';
import strings from '../../plugins/strings.js';
import diff from '../../plugins/diff.js';
import schema from '../../plugins/schema.js';
import typegen from '../../plugins/typegen.js';
import escape from '../../plugins/escape.js';

export const BUNDLED_PLUGINS = Object.freeze([
  tableView,
  search,
  copyValue,
  copyPath,
  locateSource,
  sourceEditor,
  shortcuts,
  expandControls,
  sortKeys,
  rainbowBrackets,
  keySummary,
  query,
  exportPlugin,
  strings,
  diff,
  schema,
  typegen,
  escape,
]);
