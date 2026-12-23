/* Clipboard payloads shared by the copy-value button, table rows and detail
   panes. Copying a node keeps string content raw; copying JSON text (a row or
   a detail value) always pretty-prints the JSON representation. */

export function jsonClipboardText(value) {
  try {
    const text = JSON.stringify(value, null, 2);
    return typeof text === 'string' ? text : String(value);
  } catch (error) {
    return String(value);
  }
}

export function nodeClipboardText(node) {
  if (!node) return '';
  if (node.kind === 'object' || node.kind === 'array') return jsonClipboardText(node.value);
  return String(node.value);
}
