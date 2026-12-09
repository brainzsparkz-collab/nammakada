/**
 * Owner Authentication, Onboarding Registration, and RBAC Guards.
 */

import {
  state,
  saveLocalState,
  notify,
  getLoggedInBusiness,
  dispatchWhatsAppOnStatusChange,
} from '../services/store.js';
import { isValidFSSAI, isValidIndianMobile, isValidPin, normalizeIndianMobile, sanitizeText } from '../utils/sanitize.js';

export async function loginOwner(identifier, pin) {
  const cleanId = sanitizeText(identifier, 100).toLowerCase();
  const cleanPin = sanitizeText(pin, 4);

  if (state.apiOnline) {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanId, pin: cleanPin }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Invalid credentials.' };
      state.ownerToken = data.token;
      state.loggedInOwnerBizId = data.business.id;
      const idx = state.businesses.findIndex((b) => b.id === data.business.id);
      if (idx >= 0) state.businesses[idx] = data.business;
      else state.businesses.push(data.business);

      const ordRes = await fetch('/api/owner/orders', {
        headers: { Authorization: `Bearer ${state.ownerToken}` },
      });
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        const others = state.orders.filter((o) => o.bizId !== data.business.id);
        state.orders = [...ordData.orders, ...others];
      }
      saveLocalState();
      notify();
      return { ok: true, business: data.business };
    } catch (_) {
      // fallback to local
    }
  }

  const found = state.businesses.find(
    (b) => (b.phone === cleanId || (b.email || '').toLowerCase() === cleanId) && (b.pin || '1234') === cleanPin
  );
  if (!found) {
    return { ok: false, error: 'Invalid mobile/email or 4-digit PIN. Demo: 9840123456 / 1234' };
  }
  state.ownerToken = 'local-token-' + found.id;
  state.loggedInOwnerBizId = found.id;
  saveLocalState();
  notify();
  return { ok: true, business: found };
}

export async function loginDemoOwner() {
  return loginOwner('9840123456', '1234');
}

export function logoutOwner() {
  state.ownerToken = null;
  state.loggedInOwnerBizId = null;
  saveLocalState();
  notify();
}

export async function registerNewBusiness(draft) {
  const phone = normalizeIndianMobile(draft.phone);
  if (!sanitizeText(draft.name, 120) || !sanitizeText(draft.ownerName, 80)) {
    return { ok: false, error: 'Please enter both Business Name and Your Name.' };
  }
  if (!isValidIndianMobile(phone)) {
    return { ok: false, error: 'Please enter a valid 10-digit WhatsApp mobile number.' };
  }
  if (!isValidPin(draft.pin || '1234')) {
    return { ok: false, error: 'Please enter a 4-digit security PIN.' };
  }
  if (draft.fssaiNumber && !isValidFSSAI(draft.fssaiNumber)) {
    return { ok: false, error: 'FSSAI Basic Registration Number must be exactly 14 digits (or leave blank).' };
  }

  const payload = {
    name: sanitizeText(draft.name, 120),
    ownerName: sanitizeText(draft.ownerName, 80),
    vertical: draft.vertical,
    state: draft.state,
    city: draft.city,
    area: draft.area,
    street: sanitizeText(draft.street, 140),
    privateDoorNo: sanitizeText(draft.privateDoorNo, 140),
    phone,
    email: sanitizeText(draft.email, 100),
    pin: sanitizeText(draft.pin || '1234', 4),
    upiId: sanitizeText(draft.upiId, 80),
    fssaiNumber: sanitizeText(draft.fssaiNumber, 14),
    supportsPickup: Boolean(draft.supportsPickup),
    supportsDelivery: Boolean(draft.supportsDelivery),
    deliveryRadiusKm: Number(draft.deliveryRadiusKm) || 2.5,
    hours: sanitizeText(draft.hours, 60) || '8:00 AM – 8:00 PM',
    bio: sanitizeText(draft.bio, 300) || `Neighborhood ${draft.vertical} storefront in ${draft.area}.`,
    pureVeg: draft.firstItem?.diet === 'veg',
    firstItem: {
      name: sanitizeText(draft.firstItem?.name, 120) || 'Signature Home Special',
      category: sanitizeText(draft.firstItem?.category, 60) || 'Specials',
      price: Math.max(1, Number(draft.firstItem?.price) || 120),
      prepTime: sanitizeText(draft.firstItem?.prepTime, 40) || '30 mins',
      diet: draft.firstItem?.diet || 'na',
      attributes: draft.firstItem?.attributes || {},
    },
  };

  if (state.apiOnline) {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Could not create business.' };
      state.ownerToken = data.token;
      state.loggedInOwnerBizId = data.business.id;
      state.businesses.unshift(data.business);
      state.showWizard = false;
      saveLocalState();
      notify();
      return { ok: true, business: data.business };
    } catch (_) {
      // fallback
    }
  }

  const newBiz = {
    id: 'biz-' + Date.now(),
    ...payload,
    isOpen: true,
    sameDayReady: true,
    items: [
      {
        id: 'item-' + Date.now(),
        ...payload.firstItem,
        inStock: true,
      },
    ],
  };
  state.businesses.unshift(newBiz);
  state.ownerToken = 'local-token-' + newBiz.id;
  state.loggedInOwnerBizId = newBiz.id;
  state.showWizard = false;
  saveLocalState();
  notify();
  return { ok: true, business: newBiz };
}

/**
 * RBAC-Guarded Owner Mutations
 */
export async function updateOwnerOrderStatus(orderId, newStatus) {
  const biz = getLoggedInBusiness();
  if (!biz) return { ok: false, error: 'Unauthorized' };
  const order = state.orders.find((o) => o.id === orderId && o.bizId === biz.id);
  if (!order) return { ok: false, error: 'Order not found for your store.' };

  if (state.apiOnline && state.ownerToken) {
    try {
      const res = await fetch(`/api/owner/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${state.ownerToken}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) return { ok: false, error: 'Failed to update order status.' };
    } catch (_) {
      // fallback
    }
  }

  order.status = newStatus;
  dispatchWhatsAppOnStatusChange(order, biz, state.lang);
  saveLocalState();
  notify();
  return { ok: true, order };
}

export async function toggleOwnerShopOpen() {
  const biz = getLoggedInBusiness();
  if (!biz) return;
  const nextVal = !biz.isOpen;

  if (state.apiOnline && state.ownerToken) {
    try {
      await fetch('/api/owner/business', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${state.ownerToken}`,
        },
        body: JSON.stringify({ isOpen: nextVal }),
      });
    } catch (_) {
      // fallback
    }
  }

  biz.isOpen = nextVal;
  saveLocalState();
  notify();
}

export async function toggleOwnerItemStock(itemId) {
  const biz = getLoggedInBusiness();
  if (!biz) return;
  const item = biz.items.find((i) => i.id === itemId);
  if (!item) return;
  const nextVal = !item.inStock;

  if (state.apiOnline && state.ownerToken) {
    try {
      await fetch(`/api/owner/items/${encodeURIComponent(itemId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${state.ownerToken}`,
        },
        body: JSON.stringify({ inStock: nextVal }),
      });
    } catch (_) {
      // fallback
    }
  }

  item.inStock = nextVal;
  saveLocalState();
  notify();
}

export async function addOwnerItem(itemData) {
  const biz = getLoggedInBusiness();
  if (!biz) return { ok: false, error: 'Unauthorized' };
  const payload = {
    name: sanitizeText(itemData.name, 140),
    category: sanitizeText(itemData.category, 60) || 'Specials',
    price: Math.max(1, Number(itemData.price) || 50),
    prepTime: sanitizeText(itemData.prepTime, 40) || '30 mins',
    diet: itemData.diet || 'na',
    attributes: itemData.attributes || {},
  };
  if (!payload.name) return { ok: false, error: 'Item name is required.' };

  let createdItem = null;
  if (state.apiOnline && state.ownerToken) {
    try {
      const res = await fetch('/api/owner/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${state.ownerToken}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const d = await res.json();
        createdItem = d.item;
      }
    } catch (_) {
      // fallback
    }
  }

  if (!createdItem) {
    createdItem = { id: 'item-' + Date.now(), ...payload, inStock: true };
  }
  biz.items.unshift(createdItem);
  saveLocalState();
  notify();
  return { ok: true, item: createdItem };
}

export async function deleteOwnerItem(itemId) {
  const biz = getLoggedInBusiness();
  if (!biz) return;
  if (state.apiOnline && state.ownerToken) {
    try {
      await fetch(`/api/owner/items/${encodeURIComponent(itemId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${state.ownerToken}` },
      });
    } catch (_) {
      // fallback
    }
  }
  biz.items = biz.items.filter((i) => i.id !== itemId);
  saveLocalState();
  notify();
}

/**
 * Mobile 6-Digit OTP & WhatsApp Signup Flows
 */
export async function sendOtpCode(phone, purpose = 'owner_login', channel = 'whatsapp') {
  const cleanPhone = normalizeIndianMobile(phone);
  if (!isValidIndianMobile(cleanPhone)) {
    return { ok: false, error: 'Enter a valid 10-digit Indian mobile starting with 6-9.' };
  }

  if (state.apiOnline) {
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone, purpose, channel }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Could not send OTP.' };
      return { ok: true, devOtpPreview: data.devOtpPreview || '', message: data.message };
    } catch (_) {
      // fallback
    }
  }

  const devOtp = String(Math.floor(100000 + Math.random() * 900000));
  return {
    ok: true,
    devOtpPreview: devOtp,
    message: `6-digit code sent via ${channel.toUpperCase()} to +91 ${cleanPhone}.`,
  };
}

export async function verifyOtpCode(phone, code, purpose = 'owner_login', expectedDevOtp = '') {
  const cleanPhone = normalizeIndianMobile(phone);
  const cleanCode = String(code || '').replace(/\D/g, '');
  if (!isValidIndianMobile(cleanPhone) || cleanCode.length !== 6) {
    return { ok: false, error: 'Enter a valid 10-digit mobile and 6-digit OTP.' };
  }

  if (state.apiOnline) {
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone, code: cleanCode, purpose }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'OTP verification failed.' };
      if (data.token && data.business) {
        state.ownerToken = data.token;
        state.loggedInOwnerBizId = data.business.id;
        const idx = state.businesses.findIndex((b) => b.id === data.business.id);
        if (idx >= 0) state.businesses[idx] = data.business;
        else state.businesses.unshift(data.business);
        saveLocalState();
        notify();
      }
      return data;
    } catch (_) {
      // fallback
    }
  }

  if (expectedDevOtp && cleanCode !== expectedDevOtp) {
    return { ok: false, error: 'Incorrect 6-digit OTP.' };
  }
  const verifiedToken = `local-vt-${Date.now()}`;
  if (purpose === 'owner_login') {
    const biz = state.businesses.find((b) => b.phone === cleanPhone);
    if (biz) {
      state.ownerToken = `local-token-${biz.id}`;
      state.loggedInOwnerBizId = biz.id;
      saveLocalState();
      notify();
      return { ok: true, verifiedToken, business: biz };
    }
    return { ok: true, needsSignup: true, verifiedToken };
  }
  return { ok: true, verifiedToken, phone: cleanPhone };
}

export async function registerViaWhatsappSignup(payload) {
  const cleanPhone = normalizeIndianMobile(payload.phone);
  if (!isValidIndianMobile(cleanPhone)) return { ok: false, error: 'Valid 10-digit mobile required.' };
  if (!isValidPin(payload.pin || '1234')) return { ok: false, error: '4-digit PIN required.' };

  if (state.apiOnline) {
    try {
      const res = await fetch('/api/auth/whatsapp-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, phone: cleanPhone }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'WhatsApp signup failed.' };
      state.ownerToken = data.token;
      state.loggedInOwnerBizId = data.business.id;
      state.businesses.unshift(data.business);
      state.waFeed.unshift({
        id: `wa-welcome-${Date.now()}`,
        orderId: 'SIGNUP',
        bizId: data.business.id,
        recipientRole: 'owner',
        recipientLabel: `${data.business.name} (New Owner)`,
        phone: cleanPhone,
        templateType: 'WhatsApp Signup Welcome • Cloud API',
        costInr: 0.115,
        lang: state.lang,
        text: `🙏 Welcome to NammaLocal, ${data.business.ownerName}! Your storefront '${data.business.name}' (${data.business.area}, ${data.business.city}) is now LIVE.`,
        upiLink: '',
        waMeLink: `https://wa.me/91${cleanPhone}`,
        showActionButtons: false,
        actionTaken: '',
        createdAt: new Date().toISOString(),
      });
      saveLocalState();
      notify();
      return { ok: true, business: data.business };
    } catch (_) {
      // fallback
    }
  }

  const newBiz = {
    id: 'biz-' + Date.now(),
    name: sanitizeText(payload.businessName, 120),
    ownerName: sanitizeText(payload.ownerName, 80),
    vertical: payload.vertical || 'kitchen',
    state: payload.state || 'Tamil Nadu',
    city: payload.city || 'Chennai',
    area: payload.area || 'Velachery',
    street: sanitizeText(payload.street || 'Main Road', 120),
    privateDoorNo: 'Confirmed after order acceptance',
    phone: cleanPhone,
    email: '',
    pin: payload.pin || '1234',
    upiId: '',
    fssaiNumber: '',
    isOpen: true,
    sameDayReady: true,
    pureVeg: false,
    supportsPickup: true,
    supportsDelivery: true,
    deliveryRadiusKm: 2.5,
    hours: '8:00 AM – 8:00 PM',
    bio: `Home-based ${payload.vertical || 'kitchen'} storefront onboarded via WhatsApp Signup.`,
    items: [],
  };
  state.businesses.unshift(newBiz);
  state.ownerToken = `local-token-${newBiz.id}`;
  state.loggedInOwnerBizId = newBiz.id;
  saveLocalState();
  notify();
  return { ok: true, business: newBiz };
}
