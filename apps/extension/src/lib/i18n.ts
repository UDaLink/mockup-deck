import { browser } from 'wxt/browser';
import { en, type MessageKey } from '@/locales/en';
import { zh } from '@/locales/zh';

function detectLocale(): 'en' | 'zh' {
  try {
    const uiLanguage = browser.i18n.getUILanguage();
    if (uiLanguage.toLowerCase().startsWith('zh')) return 'zh';
    return 'en';
  } catch {
    const nav = typeof navigator !== 'undefined' ? navigator.language : 'en';
    return nav.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }
}

export const locale = detectLocale();
export const isChinese = locale === 'zh';
const messages = locale === 'zh' ? zh : en;

/** Translate a UI string, interpolating `{name}` placeholders. */
export function t(key: MessageKey, values?: Record<string, string | number>): string {
  let output: string = messages[key] ?? en[key] ?? key;
  if (values) {
    for (const [name, value] of Object.entries(values)) {
      output = output.replaceAll(`{${name}}`, String(value));
    }
  }
  return output;
}

export function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
