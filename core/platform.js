/**
 * Cross-Platform Adapter Registry (Web, Android, iOS)
 * Decouples storage, networking, deep-linking (upi://pay, https://wa.me), and clipboard
 * so the same NammaLocal business logic runs on Web, React Native, or Capacitor.
 */

const memoryFallback = new Map();

function createDefaultWebStorage() {
  return {
    async getItem(key) {
      if (typeof localStorage !== 'undefined') return localStorage.getItem(key);
      return memoryFallback.has(key) ? memoryFallback.get(key) : null;
    },
    async setItem(key, value) {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
        return;
      }
      memoryFallback.set(key, String(value));
    },
    async removeItem(key) {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
        return;
      }
      memoryFallback.delete(key);
    },
  };
}

function detectPlatformName() {
  if (typeof navigator === 'undefined') return 'native';
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  return 'web';
}

const platformConfig = {
  platform: detectPlatformName(), // 'web' | 'android' | 'ios' | 'native'
  baseUrl: typeof window !== 'undefined' && window.location?.origin ? '' : 'http://127.0.0.1:8080',
  storage: createDefaultWebStorage(),
  fetchImpl: typeof fetch !== 'undefined' ? (...args) => fetch(...args) : null,
  openExternalUrl(url) {
    if (typeof window !== 'undefined' && window.open) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  },
  async copyText(text) {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    }
  },
};

export function configurePlatform(overrides = {}) {
  Object.assign(platformConfig, overrides);
  return platformConfig;
}

export function getPlatform() {
  return platformConfig;
}
