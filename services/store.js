/**
 * Central State & Dual-Mode Persistence Adapter (REST API + localStorage fallback).
 * Enforces privacy masking on public directory reads and RBAC isolation for owner actions.
 */

import { SEED_BUSINESSES, SEED_ORDERS } from '../data/seed.js';
import { createNammaLocalClient, getPlatform } from '../core/index.js';
import { createTranslator } from '../i18n/index.js';
import { generateOrderId } from '../utils/format.js';
import { clampOrderQuantity, isValidIndianMobile, normalizeIndianMobile, sanitizeText } from '../utils/sanitize.js';
import {
  buildCustomerOrderWhatsAppText,
  buildOwnerStatusWhatsAppText,
  buildUpiDeepLink,
  buildWhatsAppLink,
} from '../utils/whatsapp.js';

const STORAGE_KEY = 'nammalocal_state_v1';

export const state = {
  lang: 'en',
  route: 'front', // 'front' | 'tracker' | 'owner'
  apiOnline: false,

  // Public Directory Filters
  filterState: '',
  filterCity: '',
  filterArea: '',
  filterStreet: '',
  filterVertical: 'all',
  quickFilter: 'all', // 'all' | 'open' | 'veg' | 'sameday'
  searchQuery: '',

  // Active Storefront Drawer
  activeStoreId: null,
  storeCategoryFilter: 'All',
  storeSearch: '',

  // Cart & Checkout
  cartBizId: null,
  cart: [], // { itemId, name, price, qty, note }
  checkoutOpen: false,
  lastPlacedOrder: null,

  // Customer Order Tracker
  trackerOrderId: 'ORD-4821',
  trackerPhone: '9840551122',
  trackedResult: null,
  trackerError: '',

  // Owner Auth & Console
  ownerToken: null,
  loggedInOwnerBizId: null,
  ownerTab: 'orders', // 'orders' | 'catalog' | 'settings'
  ownerOrderTab: 'placed', // 'placed' | 'preparing' | 'ready' | 'history'
  ownerHistorySearch: '',
  showWizard: false,
  wizardStep: 1,
  wizardDraft: {
    name: '',
    ownerName: '',
    vertical: 'kitchen',
    state: 'Tamil Nadu',
    city: 'Chennai',
    area: 'Velachery',
    street: '',
    privateDoorNo: '',
    phone: '',
    email: '',
    pin: '1234',
    upiId: '',
    fssaiNumber: '',
    bio: '',
    supportsPickup: true,
    supportsDelivery: true,
    deliveryRadiusKm: 2.5,
    hours: '8:00 AM – 8:00 PM',
    firstItem: {
      name: '',
      category: 'Breakfast Tiffins',
      price: 120,
      prepTime: '25 mins',
      diet: 'veg',
      attributes: {},
    },
  },

  activePage: 1,
  pageSim: {
    p1: {
      mode: 'photo',
      presetKey: 'photo_ta',
      langLabel: 'Tamil + English (தமிழ்)',
      rawTranscript:
        'Page 1 (Ruled Notebook): 1. Mini Tiffin (Idli 2, Pongal, Vada) - Rs 145 | 2. Ragi Koozh Bottle 500ml - Rs 65 | 3. Homemade Idli Podi 250g - Rs 130 | 4. Filter Coffee Decoction 200ml - Rs 95',
      recording: false,
      voiceSeconds: 0,
      publishedCount: 0,
      extractedSkus: [
        {
          id: 'ext-1',
          nameEn: 'Mini Tiffin Box (Idli, Pongal, Vada)',
          nameLocal: 'மினி டிபன் (இட்லி, பொங்கல், வடை)',
          category: 'Breakfast Tiffins',
          price: 145,
          prepTime: '20 mins',
          diet: 'veg',
          confidence: 98,
          confirmed: false,
        },
        {
          id: 'ext-2',
          nameEn: 'Ragi Koozh & Mor Bottle (500ml)',
          nameLocal: 'ராகி கூழ் & மோர் (500ml)',
          category: 'Healthy Drinks',
          price: 65,
          prepTime: '15 mins',
          diet: 'veg',
          confidence: 96,
          confirmed: false,
        },
        {
          id: 'ext-3',
          nameEn: 'Roasted Ellu Idli Podi (250g)',
          nameLocal: 'எள்ளு இட்லி பொடி (250g)',
          category: 'Pantry & Podis',
          price: 130,
          prepTime: 'Same-day pack',
          diet: 'veg',
          confidence: 95,
          confirmed: false,
        },
        {
          id: 'ext-4',
          nameEn: 'Brass Filter Coffee Decoction (200ml)',
          nameLocal: 'பில்டர் காபி டிகாக்ஷன் (200ml)',
          category: 'Beverages',
          price: 95,
          prepTime: '15 mins',
          diet: 'veg',
          confidence: 97,
          confirmed: false,
        },
      ],
    },
    p2: {
      orderId: 'ORD-4821',
      countdownSeconds: 240,
      countdownRunning: true,
      ivrActive: false,
      ivrLang: 'ta',
      resolution: null,
      logs: ['00:00 — WhatsApp Action Card sent to Meenakshi Sundaram (+91 9840123456)'],
    },
    p3: {
      videoModalOpen: false,
      videoPlaying: false,
      videoSecond: 0,
      fssaiModalOpen: false,
      fssaiRegisteredId: '',
    },
    p4: {
      selectedCutoff: 'win-730',
      pickupOrderAccepted: false,
      clusterBoxesFilled: 6,
    },
    p5: {
      selectedUpiOrderId: 'ORD-4821',
      prepTotals: [
        { id: 'prep-1', name: 'Chapati Sets (3 pcs + Kurma)', qty: 14, batch: '10:30 AM Lunch', notes: '4 with less oil', done: false },
        { id: 'prep-2', name: 'Tempered Curd Rice + Pomegranate', qty: 6, batch: '10:30 AM Lunch', notes: 'Pack pickle separate', done: false },
        { id: 'prep-3', name: 'Avakaya Mango Pickles (250g Jar)', qty: 3, batch: 'Sat 5:00 PM Batch', notes: 'Glass jar seal', done: false },
        { id: 'prep-4', name: 'Ghee Pongal + Medu Vada Combo', qty: 9, batch: '7:30 AM Breakfast', notes: 'Hot flask sambar', done: true },
      ],
      tiffinSubscribers: [
        { id: 'sub-1', family: 'Raghavan Family', flat: 'Prestige Tower B-402', plan: 'Lunch Dabba (Veg)', creditsRemaining: 22, skippedToday: false },
        { id: 'sub-2', family: 'Ananya & Vikram', flat: 'Vijaya Nagar 2nd Main', plan: 'Dinner Chapati Set', creditsRemaining: 18, skippedToday: false },
        { id: 'sub-3', family: 'Suresh Iyer', flat: 'Prestige Tower C-904', plan: 'Breakfast + Lunch', creditsRemaining: 11, skippedToday: true },
      ],
    },
    p6: {
      selectedPocketId: 'pin-560038',
      pockets: [
        {
          id: 'pin-560066',
          pincode: '560066',
          name: 'Whitefield • Prestige Shantiniketan',
          city: 'Bengaluru',
          clusters: 'Shantiniketan, Brigade Metropolis',
          sellersCount: 16,
          adjacent: [
            { pincode: '560048', name: 'Mahadevapura / Hoodi', distance: '1.8 km' },
            { pincode: '560037', name: 'Kundalahalli / Brookefield', distance: '2.1 km' },
          ],
        },
        {
          id: 'pin-600042',
          pincode: '600042',
          name: 'Velachery • Vijaya Nagar',
          city: 'Chennai',
          clusters: 'Vijaya Nagar, Dhandeeswaram',
          sellersCount: 15,
          adjacent: [
            { pincode: '600020', name: 'Adyar / Gandhi Nagar', distance: '2.4 km' },
            { pincode: '600088', name: 'Adambakkam', distance: '1.9 km' },
          ],
        },
        {
          id: 'pin-560038',
          pincode: '560038',
          name: 'Indiranagar • 100 Feet Road',
          city: 'Bengaluru',
          clusters: 'HAL 2nd Stage, Defence Colony',
          sellersCount: 13,
          adjacent: [
            { pincode: '560008', name: 'Halasuru / Ulsoor', distance: '1.7 km' },
            { pincode: '560075', name: 'New Thippasandra', distance: '1.5 km' },
          ],
        },
        {
          id: 'pin-500084',
          pincode: '500084',
          name: 'Kondapur • My Home Mangala',
          city: 'Hyderabad',
          clusters: 'Kondapur, Botanical Garden Rd',
          sellersCount: 8,
          adjacent: [
            { pincode: '500081', name: 'Madhapur / Hitec City', distance: '2.2 km' },
            { pincode: '500032', name: 'Gachibowli', distance: '2.6 km' },
          ],
        },
      ],
    },
  },

  // WhatsApp Notification Engine & Webhook Simulator
  waFeedOpen: false,
  waFeedFilter: 'all', // 'all' | 'owner' | 'customer'
  waFeed: [
    {
      id: 'wa-seed-1',
      orderId: 'ORD-4821',
      bizId: 'biz-1',
      recipientRole: 'owner',
      recipientLabel: "Meenakshi's Filter Coffee & Tiffins (Owner)",
      phone: '9840123456',
      templateType: 'Utility Template • ₹0.115/msg',
      costInr: 0.115,
      lang: 'en',
      text: '🔔 New Order ORD-4821 from Karthik Rajan (+91 9840551122)\n• 2 × Ghee Pongal + Medu Vada Combo\nTotal: ₹220 • Mode: Self-Pickup',
      upiLink: '',
      waMeLink: 'https://wa.me/919840551122?text=Order%20ORD-4821%20update',
      showActionButtons: true,
      actionTaken: '',
      createdAt: new Date(Date.now() - 120000).toISOString(),
    },
  ],

  // Festival / Weekend Special Drop Generator
  showSpecialModal: false,
  specialDrops: [
    {
      id: 'drop-1',
      bizId: 'biz-1',
      itemId: 'item-drop-1',
      title: 'Sunday Seeraga Samba Mutton & Veg Biryani Drop / ஞாயிறு பிரியாணி',
      category: 'Weekend Batch Specials',
      price: 290,
      diet: 'veg',
      maxBoxes: 15,
      remainingBoxes: 5,
      cutoffTime: 'Sun 10:30 AM',
    },
    {
      id: 'drop-2',
      bizId: 'biz-2',
      itemId: 'item-drop-2',
      title: 'Festive Ghee Mysore Pak & Karasev Box (500g)',
      category: 'Festival Specials',
      price: 340,
      diet: 'veg',
      maxBoxes: 20,
      remainingBoxes: 4,
      cutoffTime: 'Sat 5:00 PM',
    },
  ],

  // Customer Memory Cards (Preferences & Tailoring Measurements keyed by 10-digit mobile)
  customerMemories: {
    '9840551122': {
      phone: '9840551122',
      name: 'Karthik Rajan',
      flatStreet: 'Flat 4B, Lotus Enclave, Velachery',
      spicePref: 'Mild',
      oilPref: 'Less Oil',
      allergyTags: ['No Peanuts'],
      measurements: { bust: '', waist: '', shoulder: '', sleeve: '' },
    },
    '9845098765': {
      phone: '9845098765',
      name: 'Priya Venkat',
      flatStreet: 'Tower B-402, Prestige Shantiniketan',
      spicePref: 'Medium',
      oilPref: 'Normal',
      allergyTags: ['Jain / No Onion-Garlic'],
      measurements: { bust: '36"', waist: '30"', shoulder: '14.5"', sleeve: '10"' },
    },
  },
  checkoutMemoryDraft: {
    spicePref: 'Medium',
    oilPref: 'Normal',
    allergyTags: [],
    bust: '',
    waist: '',
    shoulder: '',
    sleeve: '',
  },

  // Prepaid Monthly Tiffin Passes (shared between Owner Console & Customer Tracker)
  tiffinPasses: [
    {
      id: 'pass-1',
      bizId: 'biz-1',
      customerName: 'Karthik Rajan',
      customerPhone: '9840551122',
      flat: 'Flat 4B, Lotus Enclave, Velachery',
      planName: '20-Meal Homestyle Lunch Dabba',
      totalMeals: 20,
      remainingMeals: 12,
      skipTomorrow: false,
    },
    {
      id: 'pass-2',
      bizId: 'biz-1',
      customerName: 'Raghavan Family',
      customerPhone: '9840112233',
      flat: 'Prestige Tower B-402',
      planName: '30-Meal Breakfast + Lunch',
      totalMeals: 30,
      remainingMeals: 22,
      skipTomorrow: false,
    },
    {
      id: 'pass-3',
      bizId: 'biz-1',
      customerName: 'Ananya & Vikram',
      customerPhone: '9840998877',
      flat: 'Vijaya Nagar 2nd Main',
      planName: '20-Meal Dinner Chapati Set',
      totalMeals: 20,
      remainingMeals: 15,
      skipTomorrow: true,
    },
  ],

  // Anti-Crawler, Edge Guards & Owner Spam Quarantine
  checkoutFormRenderedAt: 0,
  turnstileVerified: true,
  phoneRateLimitMap: {},
  spamBlockedPhones: [],
  unsavedInquiries: [
    {
      id: 'inq-1',
      bizId: 'biz-1',
      senderPhone: '9123400999',
      message: 'Hi madam, do you want bulk WhatsApp marketing software for Rs 499?',
      reason: 'Missing valid #ORD-XXXX token',
      receivedAt: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      id: 'inq-2',
      bizId: 'biz-1',
      senderPhone: '9876500111',
      message: 'Click bit.ly/free-loan-offer to get instant business loan!!',
      reason: 'Missing valid #ORD-XXXX token • Suspicious URL',
      receivedAt: new Date(Date.now() - 900000).toISOString(),
    },
  ],

  // Mobile OTP & WhatsApp Signup Auth State
  otpAuth: {
    tab: 'otp', // 'otp' | 'wa_signup' | 'pin'
    phone: '9840123456',
    channel: 'whatsapp', // 'whatsapp' | 'sms'
    codeSent: false,
    devOtpPreview: '',
    verifiedToken: '',
    verifiedPhone: '',
  },
  checkoutOtp: {
    codeSent: false,
    verified: false,
    devOtpPreview: '',
  },
  wabaStatus: {
    configured: false,
    mode: 'sandbox',
    platformNumber: '919000000000',
  },

  // Data
  businesses: [],
  orders: [],
};

let listeners = [];
export function subscribe(fn) {
  listeners.push(fn);
}
export function notify() {
  listeners.forEach((fn) => fn(state));
}

export const apiClient = createNammaLocalClient({
  getToken: () => state.ownerToken,
});

export function saveLocalState() {
  try {
    const payload = {
      lang: state.lang,
      cartBizId: state.cartBizId,
      cart: state.cart,
      ownerToken: state.ownerToken,
      loggedInOwnerBizId: state.loggedInOwnerBizId,
      businesses: state.businesses,
      orders: state.orders,
    };
    getPlatform().storage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {
    // ignore storage quota errors
  }
}

export async function initStore() {
  // 1. Load from platform storage (Web localStorage, Android AsyncStorage, iOS Preferences) or seed
  try {
    const raw = await getPlatform().storage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.lang = parsed.lang || 'en';
      state.cartBizId = parsed.cartBizId || null;
      state.cart = Array.isArray(parsed.cart) ? parsed.cart : [];
      state.ownerToken = parsed.ownerToken || null;
      state.loggedInOwnerBizId = parsed.loggedInOwnerBizId || null;
      state.businesses = Array.isArray(parsed.businesses) && parsed.businesses.length ? parsed.businesses : structuredClone(SEED_BUSINESSES);
      state.orders = Array.isArray(parsed.orders) && parsed.orders.length ? parsed.orders : structuredClone(SEED_ORDERS);
    } else {
      state.businesses = structuredClone(SEED_BUSINESSES);
      state.orders = structuredClone(SEED_ORDERS);
    }
  } catch (_) {
    state.businesses = structuredClone(SEED_BUSINESSES);
    state.orders = structuredClone(SEED_ORDERS);
  }

  // 2. Try connecting to Python SQLite backend if served over HTTP
  if (window.location.protocol.startsWith('http')) {
    try {
      const health = await fetch('/api/health');
      if (health.ok) {
        state.apiOnline = true;
        await fetch('/api/seed-init', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ businesses: SEED_BUSINESSES, orders: SEED_ORDERS }),
        });
        const boot = await fetch('/api/bootstrap');
        if (boot.ok) {
          const data = await boot.json();
          if (Array.isArray(data.businesses) && data.businesses.length) {
            // Preserve local privateDoorNo only for the currently logged-in owner if offline-created
            state.businesses = data.businesses;
          }
        }
        if (state.ownerToken) {
          const ownerRes = await fetch('/api/owner/orders', {
            headers: { Authorization: `Bearer ${state.ownerToken}` },
          });
          if (ownerRes.ok) {
            const ownerData = await ownerRes.json();
            mergeOwnerData(ownerData.business, ownerData.orders);
          } else {
            state.ownerToken = null;
            state.loggedInOwnerBizId = null;
          }
        }
      }
    } catch (_) {
      state.apiOnline = false;
    }
  }
  saveLocalState();
}

function mergeOwnerData(ownerBiz, ownerOrders) {
  if (ownerBiz) {
    const idx = state.businesses.findIndex((b) => b.id === ownerBiz.id);
    if (idx >= 0) state.businesses[idx] = ownerBiz;
    else state.businesses.push(ownerBiz);
  }
  if (Array.isArray(ownerOrders)) {
    const otherOrders = state.orders.filter((o) => o.bizId !== ownerBiz?.id);
    state.orders = [...ownerOrders, ...otherOrders];
  }
}

export function resetDemoData() {
  getPlatform().storage.removeItem(STORAGE_KEY);
  state.businesses = structuredClone(SEED_BUSINESSES);
  state.orders = structuredClone(SEED_ORDERS);
  state.cart = [];
  state.cartBizId = null;
  state.ownerToken = null;
  state.loggedInOwnerBizId = null;
  state.lastPlacedOrder = null;
  state.trackedResult = null;
  saveLocalState();
  notify();
}

export function getPublicBusinessById(bizId) {
  const b = state.businesses.find((x) => x.id === bizId);
  if (!b) return null;
  return {
    ...b,
    phone: '',
    email: '',
    privateDoorNo: '',
    contactBadge: 'WhatsApp Verified • Shared on Acceptance',
  };
}

export function getLoggedInBusiness() {
  if (!state.loggedInOwnerBizId) return null;
  return state.businesses.find((b) => b.id === state.loggedInOwnerBizId) || null;
}

/**
 * Cart Operations with max 20 units guardrail & single-store basket consistency.
 */
export function addToCart(bizId, item, note = '') {
  if (!item || !item.inStock) return { ok: false, error: 'Item is currently sold out.' };
  if (state.cartBizId && state.cartBizId !== bizId && state.cart.length > 0) {
    state.cart = [];
  }
  state.cartBizId = bizId;
  const existing = state.cart.find((c) => c.itemId === item.id);
  if (existing) {
    existing.qty = clampOrderQuantity(existing.qty + 1);
    if (note) existing.note = sanitizeText(note, 120);
  } else {
    state.cart.push({
      itemId: item.id,
      name: item.name,
      price: Number(item.price),
      qty: 1,
      note: sanitizeText(note, 120),
    });
  }
  saveLocalState();
  notify();
  return { ok: true };
}

export function updateCartQty(itemId, delta) {
  const idx = state.cart.findIndex((c) => c.itemId === itemId);
  if (idx < 0) return;
  const nextQty = state.cart[idx].qty + delta;
  if (nextQty <= 0) {
    state.cart.splice(idx, 1);
  } else {
    state.cart[idx].qty = clampOrderQuantity(nextQty);
  }
  if (state.cart.length === 0) state.cartBizId = null;
  saveLocalState();
  notify();
}

export function updateCartItemNote(itemId, note) {
  const entry = state.cart.find((c) => c.itemId === itemId);
  if (entry) {
    entry.note = sanitizeText(note, 120);
    saveLocalState();
  }
}

export function getCartTotal() {
  return state.cart.reduce((sum, it) => sum + it.price * it.qty, 0);
}

export function getCartCount() {
  return state.cart.reduce((sum, it) => sum + it.qty, 0);
}

/**
 * Place Order (Customer Checkout)
 */
export async function placeCustomerOrder({
  customerName,
  customerPhone,
  fulfillmentMode,
  customerAddress,
  whatsappOptIn = true,
  memoryCard = null,
  companyWebsite = '',
  formRenderedAt = 0,
  turnstileToken = 'cf-turnstile-ok',
}) {
  const t = createTranslator(state.lang);

  // 1. Honeypot check: silently pretend success so crawlers do not adapt
  if (String(companyWebsite || '').trim() !== '') {
    return {
      ok: true,
      honeypot: true,
      order: { id: 'ORD-0000', status: 'queued', total: 0, customerPhone: '' },
    };
  }

  // 2. Fast-bot check (1.5s minimum form interaction timer)
  const nowSec = Date.now() / 1000;
  if (!formRenderedAt || nowSec - Number(formRenderedAt) < 1.5) {
    return { ok: false, error: t('err_too_fast') };
  }

  // 3. Simulated Cloudflare Turnstile check
  if (!turnstileToken) {
    return { ok: false, error: t('err_turnstile') };
  }

  const cleanName = sanitizeText(customerName, 80);
  const cleanPhone = normalizeIndianMobile(customerPhone);
  const cleanAddr = sanitizeText(customerAddress, 200);

  if (!cleanName) return { ok: false, error: 'Please enter your name.' };
  if (!isValidIndianMobile(cleanPhone)) {
    return { ok: false, error: 'Please enter a valid 10-digit Indian mobile number starting with 6-9.' };
  }
  if (state.spamBlockedPhones.includes(cleanPhone)) {
    return { ok: false, error: 'This number has been blocked due to spam reports.' };
  }
  if (fulfillmentMode === 'delivery' && !cleanAddr) {
    return { ok: false, error: 'Please enter your flat / house number and street for delivery.' };
  }
  if (!state.cartBizId || state.cart.length === 0) {
    return { ok: false, error: 'Your basket is empty.' };
  }

  // 4. Per-phone rate limit: max 2 unaccepted orders per 10 mins (600s)
  const nowMs = Date.now();
  const recentHits = (state.phoneRateLimitMap[cleanPhone] || []).filter((ts) => nowMs - ts < 600_000);
  const unacceptedCount = state.orders.filter(
    (o) =>
      o.customerPhone === cleanPhone &&
      (o.status === 'placed' || o.status === 'pending_verification') &&
      nowMs - new Date(o.createdAt).getTime() < 600_000
  ).length;
  if (recentHits.length >= 2 || unacceptedCount >= 2) {
    return { ok: false, error: t('err_rate_limit') };
  }

  const payload = {
    bizId: state.cartBizId,
    customerName: cleanName,
    customerPhone: cleanPhone,
    fulfillmentMode: fulfillmentMode === 'delivery' ? 'delivery' : 'pickup',
    customerAddress: cleanAddr || 'Self-Pickup',
    company_website: companyWebsite,
    form_rendered_at: Number(formRenderedAt),
    turnstile_token: turnstileToken,
    items: state.cart.map((c) => ({
      itemId: c.itemId,
      name: c.name,
      qty: clampOrderQuantity(c.qty),
      price: Number(c.price),
      note: sanitizeText(c.note, 120),
    })),
  };

  let createdOrder = null;
  if (state.apiOnline) {
    try {
      const res = await fetch('/api/orders/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const localizedErr = data.code ? t(data.code) : data.error;
        return { ok: false, error: localizedErr || 'Could not initiate order.' };
      }
      createdOrder = data.order;
    } catch (_) {
      // fallback to local
    }
  }

  const rawBiz = state.businesses.find((b) => b.id === payload.bizId);
  if (!createdOrder) {
    const orderId = generateOrderId();
    const refSig = Math.abs(
      Array.from(`${orderId}:${cleanPhone}`).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
    )
      .toString(16)
      .padStart(8, '0')
      .slice(0, 8);
    const waText = `Hi NammaLocal, confirming Order #${orderId} (Ref:${refSig}) for ${rawBiz?.name || payload.bizId}.`;
    createdOrder = {
      id: orderId,
      bizId: payload.bizId,
      customerName: cleanName,
      customerPhone: cleanPhone,
      fulfillmentMode: payload.fulfillmentMode,
      customerAddress: payload.customerAddress,
      items: payload.items,
      status: 'pending_verification',
      refSig,
      buyerWhatsappUrl: `https://wa.me/919000000000?text=${encodeURIComponent(waText)}`,
      createdAt: new Date().toISOString(),
      total: getCartTotal(),
    };
  }

  recentHits.push(nowMs);
  state.phoneRateLimitMap[cleanPhone] = recentHits;

  createdOrder.whatsappOptIn = Boolean(whatsappOptIn);
  if (memoryCard) {
    saveCustomerMemory(cleanPhone, {
      phone: cleanPhone,
      name: cleanName,
      flatStreet: cleanAddr || 'Self-Pickup',
      ...memoryCard,
    });
    createdOrder.memoryCard = getCustomerMemory(cleanPhone);
  } else {
    const existingMem = getCustomerMemory(cleanPhone);
    if (existingMem) createdOrder.memoryCard = existingMem;
  }

  // Decrement Batch Special remainingBoxes if any ordered item is a special drop
  createdOrder.items.forEach((it) => {
    const drop = state.specialDrops.find((d) => d.itemId === it.itemId || d.id === it.itemId);
    if (drop) {
      drop.remainingBoxes = Math.max(0, drop.remainingBoxes - it.qty);
      if (drop.remainingBoxes === 0 && rawBiz) {
        const bizItem = (rawBiz.items || []).find((bi) => bi.id === drop.itemId);
        if (bizItem) bizItem.inStock = false;
      }
    }
  });

  state.orders.unshift(createdOrder);
  state.lastPlacedOrder = createdOrder;
  state.trackerOrderId = createdOrder.id;
  state.trackerPhone = createdOrder.customerPhone;
  state.cart = [];
  state.cartBizId = null;

  // Note: Owner is NOT notified until the buyer completes the Buyer-Initiated WhatsApp Handshake!
  saveLocalState();
  notify();
  return { ok: true, order: createdOrder };
}

/**
 * Customer Order Lookup & Privacy-Masked Door Unlock
 */
export async function lookupCustomerOrder(orderId, phone) {
  const cleanId = sanitizeText(orderId, 24).toUpperCase();
  const cleanPhone = normalizeIndianMobile(phone);

  if (!cleanId || !isValidIndianMobile(cleanPhone)) {
    state.trackedResult = null;
    state.trackerError = 'Enter a valid Order ID (e.g. ORD-4821) and 10-digit mobile number.';
    notify();
    return;
  }

  if (state.apiOnline) {
    try {
      const res = await fetch(`/api/orders/lookup?id=${encodeURIComponent(cleanId)}&phone=${encodeURIComponent(cleanPhone)}`);
      const data = await res.json();
      if (res.ok) {
        state.trackedResult = data;
        state.trackerError = '';
        notify();
        return;
      }
      state.trackedResult = null;
      state.trackerError = data.error || 'Order not found.';
      notify();
      return;
    } catch (_) {
      // fallback to local
    }
  }

  const order = state.orders.find(
    (o) => o.id.toUpperCase() === cleanId && o.customerPhone === cleanPhone
  );
  if (!order) {
    state.trackedResult = null;
    state.trackerError = 'No order found matching this Order ID and mobile number.';
    notify();
    return;
  }
  const biz = state.businesses.find((b) => b.id === order.bizId);
  const canRevealDoor = ['accepted', 'preparing', 'ready', 'completed'].includes(order.status);
  state.trackedResult = {
    order,
    business: biz
      ? {
          id: biz.id,
          name: biz.name,
          area: biz.area,
          street: biz.street,
          phone: canRevealDoor ? biz.phone : null,
          contactBadge: 'WhatsApp Verified • Shared on Acceptance',
          upiId: biz.upiId,
          privateDoorNo: canRevealDoor ? biz.privateDoorNo : null,
        }
      : null,
  };
  state.trackerError = '';
  notify();
}

export async function cancelCustomerOrder(orderId, phone) {
  const cleanPhone = normalizeIndianMobile(phone);
  const order = state.orders.find((o) => o.id === orderId && o.customerPhone === cleanPhone);
  if (!order) return { ok: false, error: 'Order not found.' };

  if (['preparing', 'ready', 'completed', 'cancelled'].includes(order.status)) {
    return { ok: false, error: 'Order is already being prepared. Please call or WhatsApp the owner directly.' };
  }

  if (state.apiOnline) {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone }),
      });
      if (!res.ok) {
        const d = await res.json();
        return { ok: false, error: d.error || 'Cannot cancel order.' };
      }
    } catch (_) {
      // fallback
    }
  }

  order.status = 'cancelled';
  if (state.trackedResult?.order?.id === orderId) {
    state.trackedResult.order.status = 'cancelled';
  }
  saveLocalState();
  notify();
  return { ok: true };
}

/**
 * WhatsApp Notification Engine (Utility Template + Localized Status Push Triggers)
 */
export function dispatchWhatsAppOnOrderPlaced(order, biz) {
  const t = createTranslator(state.lang);
  const itemsSummary = (order.items || []).map((i) => `• ${i.qty} × ${i.name}`).join('\n');
  const ownerMsg = {
    id: `wa-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    orderId: order.id,
    bizId: biz.id,
    recipientRole: 'owner',
    recipientLabel: `${biz.name} (Owner)`,
    phone: biz.phone,
    templateType: 'Utility Template • ₹0.115/msg',
    costInr: 0.115,
    lang: state.lang,
    text: `🔔 New Order ${order.id} from ${order.customerName} (+91 ${order.customerPhone})\n${itemsSummary}\nTotal: ₹${order.total} • Mode: ${order.fulfillmentMode === 'pickup' ? 'Self-Pickup' : 'Delivery'}`,
    upiLink: '',
    waMeLink: buildWhatsAppLink(order.customerPhone, buildCustomerOrderWhatsAppText(order, biz, t)),
    showActionButtons: true,
    actionTaken: '',
    createdAt: new Date().toISOString(),
  };
  state.waFeed.unshift(ownerMsg);

  if (order.whatsappOptIn !== false) {
    const custText = buildCustomerOrderWhatsAppText(order, biz, t);
    const upiUri = biz.upiId ? buildUpiDeepLink(biz.upiId, biz.name, order.total, order.id) : '';
    state.waFeed.unshift({
      id: `wa-${Date.now() + 1}-${Math.floor(Math.random() * 999)}`,
      orderId: order.id,
      bizId: biz.id,
      recipientRole: 'customer',
      recipientLabel: `${order.customerName} (Customer)`,
      phone: order.customerPhone,
      templateType: 'Order Placed Push • ₹0.115/msg',
      costInr: 0.115,
      lang: state.lang,
      text: `${custText}\n⏳ Waiting for owner confirmation.`,
      upiLink: upiUri,
      waMeLink: buildWhatsAppLink(biz.phone, custText),
      showActionButtons: false,
      actionTaken: '',
      createdAt: new Date().toISOString(),
    });
  }
}

export function dispatchWhatsAppOnStatusChange(order, biz, lang = state.lang) {
  if (!order || !biz) return;
  if (order.whatsappOptIn === false) return;
  const t = createTranslator(lang);
  const localizedText = buildOwnerStatusWhatsAppText(order, biz, t);
  const upiUri = biz.upiId && order.status !== 'cancelled'
    ? buildUpiDeepLink(biz.upiId, biz.name, order.total, order.id)
    : '';

  state.waFeed.unshift({
    id: `wa-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    orderId: order.id,
    bizId: biz.id,
    recipientRole: 'customer',
    recipientLabel: `${order.customerName} (Customer)`,
    phone: order.customerPhone,
    templateType: `Status Push (${order.status.toUpperCase()}) • ${lang.toUpperCase()} • ₹0.115/msg`,
    costInr: 0.115,
    lang,
    text: localizedText,
    upiLink: upiUri,
    waMeLink: buildWhatsAppLink(order.customerPhone, localizedText),
    showActionButtons: false,
    actionTaken: '',
    createdAt: new Date().toISOString(),
  });
}

export function actOnWhatsAppFeedOrder(msgId, action) {
  const msg = state.waFeed.find((m) => m.id === msgId);
  if (!msg) return { ok: false, error: 'Message not found' };
  const order = state.orders.find((o) => o.id === msg.orderId);
  const biz = state.businesses.find((b) => b.id === msg.bizId);
  if (!order || !biz) return { ok: false, error: 'Order or business not found' };

  msg.showActionButtons = false;
  if (action === 'accept') {
    order.status = 'accepted';
    msg.actionTaken = 'accepted';
    if (state.trackedResult?.order?.id === order.id) {
      state.trackedResult.order.status = 'accepted';
      if (state.trackedResult.business) {
        state.trackedResult.business.privateDoorNo = biz.privateDoorNo;
      }
    }
    dispatchWhatsAppOnStatusChange(order, biz, state.lang);
  } else {
    order.status = 'cancelled';
    msg.actionTaken = 'sold_out';
    // Mark ordered items sold out in catalog
    order.items.forEach((oi) => {
      const catItem = (biz.items || []).find((bi) => bi.id === oi.itemId);
      if (catItem) catItem.inStock = false;
    });
    dispatchWhatsAppOnStatusChange(order, biz, state.lang);
  }
  saveLocalState();
  notify();
  return { ok: true, order };
}

/**
 * Festival / Weekend Special Drop Generator
 */
export function createBatchSpecialDrop({ bizId, title, category, price, maxBoxes, cutoffTime, diet }) {
  const biz = state.businesses.find((b) => b.id === bizId);
  if (!biz) return { ok: false, error: 'Business not found.' };
  const cleanTitle = sanitizeText(title, 100);
  const cap = Math.max(1, Math.min(200, Number(maxBoxes) || 15));
  const numPrice = Math.max(1, Number(price) || 150);
  if (!cleanTitle) return { ok: false, error: 'Enter a title for the batch special.' };

  const itemId = `item-drop-${Date.now()}`;
  const drop = {
    id: `drop-${Date.now()}`,
    bizId: biz.id,
    itemId,
    title: cleanTitle,
    category: sanitizeText(category, 60) || 'Weekend Batch Specials',
    price: numPrice,
    diet: diet || 'veg',
    maxBoxes: cap,
    remainingBoxes: cap,
    cutoffTime: sanitizeText(cutoffTime, 40) || 'Sun 10:30 AM',
  };
  state.specialDrops.unshift(drop);

  biz.items.unshift({
    id: itemId,
    name: cleanTitle,
    category: drop.category,
    price: numPrice,
    prepTime: `Batch Drop • ${drop.cutoffTime}`,
    inStock: true,
    diet: drop.diet,
    isSpecialDrop: true,
    dropId: drop.id,
    attributes: {
      cutoffTime: `Cutoff: ${drop.cutoffTime}`,
      portionLimit: cap,
    },
  });

  state.showSpecialModal = false;
  saveLocalState();
  notify();
  return { ok: true, drop };
}

/**
 * Customer Memory Cards (Preferences & Tailoring Measurements)
 */
export function getCustomerMemory(phone) {
  const clean = normalizeIndianMobile(phone);
  return clean ? state.customerMemories[clean] || null : null;
}

export function saveCustomerMemory(phone, data) {
  const clean = normalizeIndianMobile(phone);
  if (!isValidIndianMobile(clean)) return null;
  const existing = state.customerMemories[clean] || {};
  state.customerMemories[clean] = {
    phone: clean,
    name: sanitizeText(data.name || existing.name || '', 80),
    flatStreet: sanitizeText(data.flatStreet || existing.flatStreet || '', 160),
    spicePref: data.spicePref || existing.spicePref || 'Medium',
    oilPref: data.oilPref || existing.oilPref || 'Normal',
    allergyTags: Array.isArray(data.allergyTags) ? data.allergyTags : existing.allergyTags || [],
    measurements: {
      bust: sanitizeText(data.measurements?.bust ?? data.bust ?? existing.measurements?.bust ?? '', 20),
      waist: sanitizeText(data.measurements?.waist ?? data.waist ?? existing.measurements?.waist ?? '', 20),
      shoulder: sanitizeText(data.measurements?.shoulder ?? data.shoulder ?? existing.measurements?.shoulder ?? '', 20),
      sleeve: sanitizeText(data.measurements?.sleeve ?? data.sleeve ?? existing.measurements?.sleeve ?? '', 20),
    },
  };
  saveLocalState();
  return state.customerMemories[clean];
}

/**
 * Prepaid Monthly Tiffin Pass Skip Tomorrow Toggle (Syncs with Kitchen Prep Sheet)
 */
export function toggleTiffinPassSkipTomorrow(passId) {
  const pass = state.tiffinPasses.find((p) => p.id === passId);
  if (!pass) return null;
  pass.skipTomorrow = !pass.skipTomorrow;
  pass.remainingMeals += pass.skipTomorrow ? 1 : -1;

  // Also adjust tomorrow's Kitchen Prep Sheet total on Page 5
  const prepRow = state.pageSim?.p5?.prepTotals?.[0];
  if (prepRow) {
    prepRow.qty = Math.max(0, prepRow.qty + (pass.skipTomorrow ? -1 : 1));
  }

  saveLocalState();
  notify();
  return pass;
}

/**
 * Buyer-Initiated WhatsApp Handshake Completion
 * Transitions pending_verification -> placed and dispatches Owner Utility WhatsApp alert.
 */
export async function confirmBuyerWhatsappHandshake(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return { ok: false, error: 'Order not found.' };

  if (state.apiOnline) {
    try {
      await fetch('/api/orders/confirm-buyer-whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id, phone: order.customerPhone }),
      });
    } catch (_) {
      // fallback
    }
  }

  if (order.status === 'pending_verification') {
    order.status = 'placed';
    const rawBiz = state.businesses.find((b) => b.id === order.bizId);
    if (rawBiz) {
      dispatchWhatsAppOnOrderPlaced(order, rawBiz);
    }
  }
  saveLocalState();
  notify();
  return { ok: true, order };
}

/**
 * Owner Spam Quarantine & One-Tap Block
 */
export function markOrderAsSpam(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return { ok: false };
  order.status = 'spam';
  if (order.customerPhone && !state.spamBlockedPhones.includes(order.customerPhone)) {
    state.spamBlockedPhones.push(order.customerPhone);
  }
  state.unsavedInquiries.unshift({
    id: `inq-spam-${Date.now()}`,
    bizId: order.bizId,
    senderPhone: order.customerPhone,
    message: `Flagged order ${order.id} from ${order.customerName} as spam.`,
    reason: 'Owner marked [Spam] & blocked number',
    receivedAt: new Date().toISOString(),
  });
  saveLocalState();
  notify();
  return { ok: true, order };
}

export function dismissOrBlockInquiry(inqId, block = true) {
  const inq = state.unsavedInquiries.find((i) => i.id === inqId);
  if (inq && block && inq.senderPhone && !state.spamBlockedPhones.includes(inq.senderPhone)) {
    state.spamBlockedPhones.push(inq.senderPhone);
  }
  state.unsavedInquiries = state.unsavedInquiries.filter((i) => i.id !== inqId);
  saveLocalState();
  notify();
}
