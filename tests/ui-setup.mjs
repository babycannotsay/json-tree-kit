/* Shared jsdom + Testing Library bootstrap for component-level UI tests. */
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';

const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

export async function setupUi() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost/',
    pretendToBeVisual: false,
  });
  const { window } = dom;
  const copy = [
    'document',
    'HTMLElement',
    'HTMLInputElement',
    'HTMLTextAreaElement',
    'HTMLButtonElement',
    'Element',
    'Node',
    'Event',
    'MouseEvent',
    'KeyboardEvent',
    'CustomEvent',
    'MutationObserver',
    'getComputedStyle',
    'localStorage',
    'sessionStorage',
    'FileReader',
    'Blob',
    'File',
  ];
  for (const key of copy) {
    if (key === 'document') globalThis.document = window.document;
    else if (key === 'getComputedStyle') globalThis.getComputedStyle = window.getComputedStyle.bind(window);
    else globalThis[key] = window[key];
  }
  Object.defineProperty(globalThis, 'window', { value: window, configurable: true });
  Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
  const noopFrame = () => 0;
  window.requestAnimationFrame = noopFrame;
  window.cancelAnimationFrame = () => {};
  globalThis.requestAnimationFrame = noopFrame;
  globalThis.cancelAnimationFrame = () => {};
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.ResizeObserver = globalThis.ResizeObserver;
  window.matchMedia =
    window.matchMedia ||
    (() => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    }));
  window.HTMLElement.prototype.scrollIntoView = function scrollIntoView() {};
  window.confirm = () => true;
  globalThis.__JSON_TREE_KIT_VERSION__ = packageJson.version;

  const React = await import('react');
  const rtl = await import('@testing-library/react');
  const { createJsonTree } = await import('../src/client/app.js');
  return { dom, React, rtl, createJsonTree };
}

export function createViewer(createJsonTree, options) {
  const app = createJsonTree(options);
  return {
    app,
    SidebarJsonViewer: app.JsonTreeView,
    PasteTab: app.JsonPasteTab,
    dispose() {
      try {
        app.dispose();
      } catch (error) {
        /* teardown best effort */
      }
    },
  };
}
