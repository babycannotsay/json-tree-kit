/* Browser file download used by every exporting surface. Returns false when
   the environment cannot create an object URL so callers can fall back. */

export function tryDownloadFile(fileName, text, mime) {
  try {
    if (
      typeof document === 'undefined' ||
      typeof Blob === 'undefined' ||
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    ) {
      return false;
    }
    const url = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (typeof URL.revokeObjectURL === 'function') setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch (error) {
    return false;
  }
}

/* Storage keys such as `D:/data/orders.json` become `orders` for exported
   file names. `prefix` strips an internal key namespace first. */
export function fileBaseFromStorageKey(source, prefix, fallback) {
  let text = typeof source === 'string' ? source : '';
  if (typeof prefix === 'string' && prefix && text.indexOf(prefix) === 0) text = text.slice(prefix.length);
  const clean = text.split(/[\\/]/).pop() || '';
  const base = clean.replace(/\.(json|jsonc|json5|jsonl|ndjson)$/i, '');
  return base || fallback || 'document';
}
