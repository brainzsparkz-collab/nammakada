/**
 * Platform-Agnostic NammaLocal REST API Client (Web, Android, iOS)
 * Uses configured baseUrl + fetchImpl from core/platform.js (or explicit options).
 */

import { getPlatform } from './platform.js';

export function createNammaLocalClient(options = {}) {
  const resolveBaseUrl = () => {
    const raw = options.baseUrl !== undefined ? options.baseUrl : getPlatform().baseUrl;
    return String(raw || '').replace(/\/+$/, '');
  };
  const resolveFetch = () => options.fetchImpl || getPlatform().fetchImpl;
  const resolveToken = () => (typeof options.getToken === 'function' ? options.getToken() : options.token || null);

  async function request(path, { method = 'GET', body = null, auth = false } = {}) {
    const fetchFn = resolveFetch();
    if (!fetchFn) {
      return { ok: false, status: 0, data: { error: 'No fetch implementation configured for this platform.' } };
    }

    const headers = {};
    if (body !== null) headers['Content-Type'] = 'application/json';
    if (auth) {
      const token = resolveToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetchFn(`${resolveBaseUrl()}${path}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });
    let data = {};
    try {
      data = await res.json();
    } catch (_) {
      data = {};
    }
    return { ok: res.ok, status: res.status, data };
  }

  return {
    health: () => request('/api/health'),
    bootstrap: () => request('/api/bootstrap'),
    seedInit: (businesses, orders) => request('/api/seed-init', { method: 'POST', body: { businesses, orders } }),

    // Auth & Onboarding (OTP, WhatsApp Signup, PIN)
    sendOtp: (phone, purpose = 'owner_login', channel = 'whatsapp') =>
      request('/api/auth/otp/send', { method: 'POST', body: { phone, purpose, channel } }),
    verifyOtp: (phone, code, purpose = 'owner_login') =>
      request('/api/auth/otp/verify', { method: 'POST', body: { phone, code, purpose } }),
    whatsappSignup: (payload) => request('/api/auth/whatsapp-signup', { method: 'POST', body: payload }),
    loginWithPin: (identifier, pin) => request('/api/auth/login', { method: 'POST', body: { identifier, pin } }),
    registerBusiness: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),

    // Customer Orders & Anti-Crawler Handshake
    initiateOrder: (payload) => request('/api/orders/initiate', { method: 'POST', body: payload }),
    confirmBuyerWhatsapp: (orderId, phone) =>
      request('/api/orders/confirm-buyer-whatsapp', { method: 'POST', body: { orderId, phone } }),
    lookupOrder: (orderId, phone) =>
      request(`/api/orders/lookup?id=${encodeURIComponent(orderId)}&phone=${encodeURIComponent(phone)}`),
    cancelOrder: (orderId, phone) =>
      request(`/api/orders/${encodeURIComponent(orderId)}/cancel`, { method: 'POST', body: { phone } }),

    // Owner Console (RBAC Protected)
    getOwnerOrders: () => request('/api/owner/orders', { auth: true }),
    updateOrderStatus: (orderId, status) =>
      request(`/api/owner/orders/${encodeURIComponent(orderId)}/status`, { method: 'PATCH', body: { status }, auth: true }),
    toggleShopOpen: () => request('/api/owner/business/toggle-open', { method: 'PATCH', auth: true }),
    addItem: (payload) => request('/api/owner/items', { method: 'POST', body: payload, auth: true }),
    toggleItemStock: (itemId) =>
      request(`/api/owner/items/${encodeURIComponent(itemId)}/toggle-stock`, { method: 'PATCH', auth: true }),
    deleteItem: (itemId) =>
      request(`/api/owner/items/${encodeURIComponent(itemId)}`, { method: 'DELETE', auth: true }),

    // WhatsApp Cloud API Status & Webhook
    getWhatsappStatus: () => request('/api/whatsapp/status'),
    triggerWhatsappWebhook: (payload) => request('/api/webhooks/whatsapp', { method: 'POST', body: payload }),
  };
}
