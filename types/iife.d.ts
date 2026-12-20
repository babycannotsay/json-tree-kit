import * as Api from './api.js';

declare global {
  /** The IIFE bundle exposes every named export on `window.JsonTreeKit`. */
  const JsonTreeKit: typeof Api;
  interface Window {
    JsonTreeKit: typeof Api;
  }
}

export {};
