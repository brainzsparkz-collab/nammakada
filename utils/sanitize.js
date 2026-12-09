/**
 * Input sanitization and validation utilities for NammaLocal.
 * Enforces XSS escaping, Indian mobile validation, and FSSAI format checks.
 */

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

export function escapeHTML(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"'`]/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

export function sanitizeText(value, maxLength = 300) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates a 10-digit Indian mobile number starting with 6, 7, 8, or 9.
 */
export function isValidIndianMobile(phone) {
  const cleaned = String(phone || '').replace(/\s+/g, '').replace(/^\+91/, '');
  return /^[6-9]\d{9}$/.test(cleaned);
}

export function normalizeIndianMobile(phone) {
  return String(phone || '').replace(/\D/g, '').slice(-10);
}

/**
 * Validates a 14-digit FSSAI Basic Registration number.
 */
export function isValidFSSAI(fssai) {
  const cleaned = String(fssai || '').replace(/\s+/g, '');
  return /^\d{14}$/.test(cleaned);
}

/**
 * Validates a 4-digit owner PIN.
 */
export function isValidPin(pin) {
  return /^\d{4}$/.test(String(pin || '').trim());
}

/**
 * Clamps item quantity per order guardrail (1..20).
 */
export const MAX_ITEM_QTY_PER_ORDER = 20;

export function clampOrderQuantity(qty) {
  const num = Number(qty);
  if (!Number.isFinite(num) || num < 1) return 1;
  return Math.min(Math.floor(num), MAX_ITEM_QTY_PER_ORDER);
}
