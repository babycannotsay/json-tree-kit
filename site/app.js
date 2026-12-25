(() => {
  const toast = document.getElementById('toast');
  let toastTimer = 0;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2200);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // fall through to the selection-based fallback (e.g. file:// or denied permission)
      }
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const target = document.getElementById(button.dataset.copy || '');
      if (!target) return;
      const original = button.innerHTML;
      button.disabled = true;
      const ok = await copyText((target.textContent || '').trim());
      button.disabled = false;
      if (!ok) {
        showToast('复制失败，请手动选中命令复制');
        return;
      }
      button.classList.add('copied');
      button.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>';
      button.setAttribute('aria-label', '已复制');
      showToast('已复制到剪贴板');
      window.setTimeout(() => {
        button.classList.remove('copied');
        button.innerHTML = original;
        button.setAttribute('aria-label', '复制安装命令');
      }, 1800);
    });
  });
})();
