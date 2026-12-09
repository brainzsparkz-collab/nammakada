import { createTranslator } from './i18n/index.js';
import { getAreasForCity, getCitiesForState } from './data/locations.js';
import {
  actOnWhatsAppFeedOrder,
  addToCart,
  cancelCustomerOrder,
  confirmBuyerWhatsappHandshake,
  createBatchSpecialDrop,
  dismissOrBlockInquiry,
  getCustomerMemory,
  getPublicBusinessById,
  initStore,
  lookupCustomerOrder,
  markOrderAsSpam,
  notify,
  placeCustomerOrder,
  resetDemoData,
  saveLocalState,
  state,
  subscribe,
  toggleTiffinPassSkipTomorrow,
  updateCartItemNote,
  updateCartQty,
} from './services/store.js';
import {
  addOwnerItem,
  deleteOwnerItem,
  loginDemoOwner,
  loginOwner,
  logoutOwner,
  registerNewBusiness,
  registerViaWhatsappSignup,
  sendOtpCode,
  toggleOwnerItemStock,
  toggleOwnerShopOpen,
  updateOwnerOrderStatus,
  verifyOtpCode,
} from './auth/auth.js';
import { renderHeader } from './components/header.js';
import { renderDirectory } from './components/directory.js';
import { renderStorefrontDrawer } from './components/storefront.js';
import { renderCheckoutDrawer } from './components/cartCheckout.js';
import { renderOrderTracker } from './components/orderTracker.js';
import { renderOwnerAuth } from './components/ownerAuth.js';
import { renderOwnerWizard } from './components/ownerWizard.js';
import { renderOwnerConsole } from './components/ownerConsole.js';
import { renderWorkflowPages } from './components/pages/pagesShell.js';
import { getPage1Preset } from './components/pages/page1Onboarding.js';
import { renderWhatsAppDrawer } from './components/whatsappDrawer.js';

function showToast(message, type = 'info') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  const colors =
    type === 'success'
      ? 'bg-emerald-700 text-white'
      : type === 'error'
      ? 'bg-red-700 text-white'
      : 'bg-sqink text-white';
  el.className = `${colors} px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-bold pointer-events-auto transition`;
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

function renderApp() {
  const root = document.getElementById('app-root');
  if (!root) return;
  const t = createTranslator(state.lang);

  let mainContent = '';
  if (state.route === 'front') {
    mainContent = renderDirectory(t);
  } else if (state.route === 'tracker') {
    mainContent = renderOrderTracker(t);
  } else if (state.route === 'pages') {
    mainContent = renderWorkflowPages();
  } else if (state.route === 'owner') {
    if (state.showWizard) {
      mainContent = renderOwnerWizard(t);
    } else if (state.loggedInOwnerBizId) {
      mainContent = renderOwnerConsole(t);
    } else {
      mainContent = renderOwnerAuth(t);
    }
  }

  root.innerHTML = `
    ${renderHeader(t)}
    <main class="flex-1 w-full">${mainContent}</main>
    <footer class="bg-white border-t border-sqborder py-6 px-4 text-xs text-sqslate mt-12">
      <div class="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div class="font-semibold text-sqink">
          LocalMarket — Hyperlocal Home Business Marketplace &amp; Multi-Order Console for South India
        </div>
        <div class="flex items-center gap-4">
          <span class="px-2 py-0.5 rounded-md ${state.apiOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'} font-bold">
            ${state.apiOnline ? '● SQLite API Connected' : '● Standalone Local Mode'}
          </span>
          <button onclick="window.nl.resetDemo()" class="text-sqblue-600 hover:underline font-semibold">Reset Demo Data</button>
        </div>
      </div>
    </footer>
    ${renderStorefrontDrawer(t)}
    ${renderCheckoutDrawer(t)}
    ${renderWhatsAppDrawer()}
  `;
}

const PAGE_SLUGS = {
  1: 'onboarding-voice-snap',
  2: 'whatsapp-ivr-console',
  3: 'trust-kitchen-proof',
  4: 'batching-cluster-drops',
  5: 'prep-tiffin-upi',
  6: 'pincode-liquidity-seeding',
};

const SLUG_TO_PAGE = Object.fromEntries(
  Object.entries(PAGE_SLUGS).map(([num, slug]) => [slug, Number(num)])
);

function getHistorySnapshot() {
  return {
    route: state.route,
    activePage: state.activePage,
    activeStoreId: state.activeStoreId,
    checkoutOpen: state.checkoutOpen,
    waFeedOpen: state.waFeedOpen,
    showWizard: state.showWizard,
    wizardStep: state.wizardStep,
    ownerTab: state.ownerTab,
    ownerOrderTab: state.ownerOrderTab,
    filterVertical: state.filterVertical,
    otpTab: state.otpAuth?.tab || 'otp',
  };
}

function buildHashFromSnapshot(snap) {
  if (snap.waFeedOpen) return '#whatsapp-feed';
  if (snap.checkoutOpen) return '#checkout';
  if (snap.activeStoreId) return `#store=${encodeURIComponent(snap.activeStoreId)}`;
  if (snap.route === 'pages') {
    const slug = PAGE_SLUGS[snap.activePage || 1] || PAGE_SLUGS[1];
    return `#${slug}`;
  }
  if (snap.route === 'owner' && snap.showWizard) return `#owner-wizard-${snap.wizardStep}`;
  if (snap.route === 'owner' && state.loggedInOwnerBizId) {
    if (snap.ownerTab === 'orders' && snap.ownerOrderTab && snap.ownerOrderTab !== 'placed') {
      return `#owner-orders-${snap.ownerOrderTab}`;
    }
    return `#owner-${snap.ownerTab || 'orders'}`;
  }
  if (snap.route === 'owner') return `#owner-login-${snap.otpTab || 'otp'}`;
  if (snap.route === 'tracker') return '#tracker';
  if (snap.filterVertical && snap.filterVertical !== 'all') {
    return `#front/${encodeURIComponent(snap.filterVertical)}`;
  }
  return '#front';
}

function pushHistory(replace = false) {
  const snap = getHistorySnapshot();
  const hash = buildHashFromSnapshot(snap);
  if (replace) {
    window.history.replaceState(snap, '', hash);
  } else if (window.location.hash !== hash) {
    window.history.pushState(snap, '', hash);
  }
}

function applyHistorySnapshot(snap) {
  if (!snap) return;
  state.route = snap.route || 'front';
  state.activePage = snap.activePage || 1;
  state.activeStoreId = snap.activeStoreId || null;
  state.checkoutOpen = Boolean(snap.checkoutOpen);
  state.waFeedOpen = Boolean(snap.waFeedOpen);
  state.showWizard = Boolean(snap.showWizard);
  state.wizardStep = snap.wizardStep || 1;
  state.ownerTab = snap.ownerTab || 'orders';
  state.ownerOrderTab = snap.ownerOrderTab || 'placed';
  state.filterVertical = snap.filterVertical || 'all';
  if (snap.otpTab && state.otpAuth) state.otpAuth.tab = snap.otpTab;
  notify();
}

function applyHashOnInit() {
  const h = window.location.hash || '#front';
  const cleanHash = h.replace(/^#/, '');

  state.waFeedOpen = false;
  state.checkoutOpen = false;
  state.activeStoreId = null;
  state.showWizard = false;

  if (cleanHash === 'whatsapp-feed') {
    state.waFeedOpen = true;
  } else if (h.startsWith('#store=')) {
    state.route = 'front';
    state.activeStoreId = decodeURIComponent(h.slice(7));
  } else if (h === '#checkout') {
    state.route = 'front';
    state.checkoutOpen = true;
  } else if (h === '#tracker') {
    state.route = 'tracker';
  } else if (SLUG_TO_PAGE[cleanHash]) {
    state.route = 'pages';
    state.activePage = SLUG_TO_PAGE[cleanHash];
  } else if (h.startsWith('#page-')) {
    state.route = 'pages';
    state.activePage = Math.min(6, Math.max(1, Number(h.slice(6)) || 1));
  } else if (h.startsWith('#owner-wizard-')) {
    state.route = 'owner';
    state.showWizard = true;
    state.wizardStep = Math.min(3, Math.max(1, Number(h.slice(14)) || 1));
  } else if (h.startsWith('#owner-login-')) {
    state.route = 'owner';
    const sub = h.slice(13);
    if (['otp', 'wa_signup', 'pin'].includes(sub)) state.otpAuth.tab = sub;
  } else if (h.startsWith('#owner-orders-')) {
    state.route = 'owner';
    state.ownerTab = 'orders';
    const sub = h.slice(14);
    if (['placed', 'preparing', 'ready', 'history', 'quarantine'].includes(sub)) {
      state.ownerOrderTab = sub;
    }
  } else if (h.startsWith('#owner')) {
    state.route = 'owner';
    const tab = h.split('-')[1];
    if (['orders', 'catalog', 'tiffin', 'settings'].includes(tab)) state.ownerTab = tab;
  } else if (h.startsWith('#front/')) {
    state.route = 'front';
    state.filterVertical = decodeURIComponent(h.slice(7)) || 'all';
  } else {
    state.route = 'front';
    state.filterVertical = 'all';
  }
  pushHistory(true);
}

window.addEventListener('popstate', (event) => {
  if (event.state) {
    applyHistorySnapshot(event.state);
  } else {
    applyHashOnInit();
    notify();
  }
});

window.addEventListener('hashchange', () => {
  const currentExpected = buildHashFromSnapshot(getHistorySnapshot());
  if (window.location.hash !== currentExpected) {
    applyHashOnInit();
    notify();
  }
});

// Expose clean action bridge for inline DOM events
window.nl = {
  historyBack() {
    window.history.back();
  },
  historyForward() {
    window.history.forward();
  },
  navigate(route) {
    state.route = route;
    state.showWizard = false;
    state.activeStoreId = null;
    state.checkoutOpen = false;
    state.waFeedOpen = false;
    pushHistory();
    notify();
  },
  setLanguage(lang) {
    state.lang = lang;
    saveLocalState();
    notify();
  },
  setFilterState(st) {
    state.filterState = st;
    state.filterCity = '';
    state.filterArea = '';
    state.route = 'front';
    notify();
  },
  setFilterCity(city) {
    state.filterCity = city;
    state.filterArea = '';
    state.route = 'front';
    notify();
  },
  setFilterArea(area) {
    state.filterArea = area;
    state.route = 'front';
    notify();
  },
  setSearchQuery(q) {
    state.searchQuery = q;
    state.route = 'front';
    notify();
  },
  setVertical(v) {
    state.filterVertical = v;
    state.route = 'front';
    pushHistory();
    notify();
  },
  setQuickFilter(qf) {
    state.quickFilter = qf;
    notify();
  },
  clearFilters() {
    state.filterState = '';
    state.filterCity = '';
    state.filterArea = '';
    state.filterVertical = 'all';
    state.quickFilter = 'all';
    state.searchQuery = '';
    notify();
  },
  openStore(bizId) {
    state.activeStoreId = bizId;
    state.storeCategoryFilter = 'All';
    state.storeSearch = '';
    pushHistory();
    notify();
  },
  closeStore() {
    state.activeStoreId = null;
    pushHistory();
    notify();
  },
  setStoreCategory(cat) {
    state.storeCategoryFilter = cat;
    notify();
  },
  setStoreSearch(q) {
    state.storeSearch = q;
    notify();
  },
  addItemToCart(bizId, itemId) {
    const biz = getPublicBusinessById(bizId);
    const item = biz?.items?.find((i) => i.id === itemId);
    const res = addToCart(bizId, item);
    if (!res.ok) showToast(res.error, 'error');
    else showToast(`Added ${item.name} to basket`, 'success');
  },
  updateCartQty(itemId, delta) {
    updateCartQty(itemId, delta);
  },
  updateCartNote(itemId, note) {
    updateCartItemNote(itemId, note);
  },
  openCheckout() {
    state.checkoutOpen = true;
    state.checkoutFormRenderedAt = Date.now() / 1000;
    pushHistory();
    notify();
  },
  openCheckoutFromStore() {
    state.activeStoreId = null;
    state.checkoutOpen = true;
    state.checkoutFormRenderedAt = Date.now() / 1000;
    pushHistory();
    notify();
  },
  closeCheckout() {
    state.checkoutOpen = false;
    pushHistory();
    notify();
  },
  onCheckoutPhoneInput(val) {
    const digits = String(val || '').replace(/\D/g, '');
    if (digits.length !== 10) return;
    const mem = getCustomerMemory(digits);
    const badge = document.getElementById('chk-memory-badge');
    if (mem) {
      const nameEl = document.getElementById('chk-name');
      if (nameEl && !nameEl.value) nameEl.value = mem.name || '';
      const addrEl = document.getElementById('chk-address');
      if (addrEl && !addrEl.value) addrEl.value = mem.flatStreet || '';
      const spiceEl = document.getElementById('chk-mem-spice');
      if (spiceEl) spiceEl.value = mem.spicePref || 'Medium';
      const oilEl = document.getElementById('chk-mem-oil');
      if (oilEl) oilEl.value = mem.oilPref || 'Normal';
      document.querySelectorAll('input[name="chk-mem-allergy"]').forEach((cb) => {
        cb.checked = Array.isArray(mem.allergyTags) && mem.allergyTags.includes(cb.value);
      });
      const bustEl = document.getElementById('chk-mem-bust');
      if (bustEl) bustEl.value = mem.measurements?.bust || '';
      const waistEl = document.getElementById('chk-mem-waist');
      if (waistEl) waistEl.value = mem.measurements?.waist || '';
      const shEl = document.getElementById('chk-mem-shoulder');
      if (shEl) shEl.value = mem.measurements?.shoulder || '';
      const slEl = document.getElementById('chk-mem-sleeve');
      if (slEl) slEl.value = mem.measurements?.sleeve || '';
      if (badge) badge.textContent = `✓ Recalled ${mem.name || 'Saved Profile'}`;
      showToast(`Recalled saved preferences for ${mem.name || digits}`, 'info');
    } else if (badge) {
      badge.textContent = 'New profile — will auto-save';
    }
  },
  async submitCheckout(e) {
    e.preventDefault();
    const customerName = document.getElementById('chk-name').value;
    const customerPhone = document.getElementById('chk-phone').value;
    const modeEl = document.querySelector('input[name="chk-mode"]:checked');
    const fulfillmentMode = modeEl ? modeEl.value : 'pickup';
    const customerAddress = document.getElementById('chk-address')?.value || '';
    const whatsappOptIn = document.getElementById('chk-wa-optin')?.checked ?? true;
    const companyWebsite = document.getElementById('chk-company-website')?.value || '';
    const formRenderedAt = state.checkoutFormRenderedAt || 0;
    const turnstileToken = state.turnstileVerified ? 'cf-turnstile-verified' : '';

    const allergyTags = Array.from(document.querySelectorAll('input[name="chk-mem-allergy"]:checked')).map(
      (el) => el.value
    );
    const memoryCard = {
      spicePref: document.getElementById('chk-mem-spice')?.value || 'Medium',
      oilPref: document.getElementById('chk-mem-oil')?.value || 'Normal',
      allergyTags,
      measurements: {
        bust: document.getElementById('chk-mem-bust')?.value || '',
        waist: document.getElementById('chk-mem-waist')?.value || '',
        shoulder: document.getElementById('chk-mem-shoulder')?.value || '',
        sleeve: document.getElementById('chk-mem-sleeve')?.value || '',
      },
    };

    const res = await placeCustomerOrder({
      customerName,
      customerPhone,
      fulfillmentMode,
      customerAddress,
      whatsappOptIn,
      memoryCard,
      companyWebsite,
      formRenderedAt,
      turnstileToken,
    });
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    if (res.honeypot) {
      state.lastPlacedOrder = res.order;
      notify();
      return;
    }
    showToast(`Order ${res.order.id} created (Pending Buyer WhatsApp Handshake)!`, 'info');
  },
  toggleTurnstile(checked) {
    state.turnstileVerified = Boolean(checked);
    notify();
  },
  async confirmBuyerWa(orderId) {
    const res = await confirmBuyerWhatsappHandshake(orderId);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(`Order ${orderId} verified via WhatsApp! Utility alert sent to Owner.`, 'success');
  },
  markSpam(orderId) {
    const res = markOrderAsSpam(orderId);
    if (res.ok) showToast(`Order ${orderId} quarantined as Spam & number blocked.`, 'info');
  },
  handleInquiry(inqId, block) {
    dismissOrBlockInquiry(inqId, block);
    showToast(block ? 'Sender number blocked & inquiry removed' : 'Inquiry dismissed', 'info');
  },
  openWaFeed() {
    state.waFeedOpen = true;
    pushHistory();
    notify();
  },
  closeWaFeed() {
    state.waFeedOpen = false;
    pushHistory();
    notify();
  },
  setWaFilter(filter) {
    state.waFeedFilter = filter;
    notify();
  },
  actWaOrder(msgId, action) {
    const res = actOnWhatsAppFeedOrder(msgId, action);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(
      action === 'accept'
        ? `Order ${res.order.id} accepted via WhatsApp! Door No. unlocked & customer notified.`
        : `Order ${res.order.id} marked Sold Out via WhatsApp!`,
      action === 'accept' ? 'success' : 'error'
    );
  },
  addSpecialDropToCart(bizId, dropId) {
    const drop = state.specialDrops.find((d) => d.id === dropId);
    if (!drop || drop.remainingBoxes <= 0) {
      showToast('This batch special is sold out (0 left).', 'error');
      return;
    }
    const res = addToCart(bizId, {
      id: drop.itemId,
      name: drop.title,
      price: drop.price,
      inStock: true,
    });
    if (!res.ok) showToast(res.error, 'error');
    else showToast(`Added "${drop.title}" (${drop.remainingBoxes} boxes left)`, 'success');
  },
  openSpecialModal() {
    state.showSpecialModal = true;
    notify();
  },
  closeSpecialModal() {
    state.showSpecialModal = false;
    notify();
  },
  submitBatchSpecial(e) {
    e.preventDefault();
    const res = createBatchSpecialDrop({
      bizId: state.loggedInOwnerBizId,
      title: document.getElementById('sp-title').value,
      category: 'Weekend Batch Specials',
      price: document.getElementById('sp-price').value,
      maxBoxes: document.getElementById('sp-cap').value,
      cutoffTime: document.getElementById('sp-cutoff').value,
      diet: document.getElementById('sp-diet')?.value || 'veg',
    });
    if (!res.ok) showToast(res.error, 'error');
    else showToast(`Batch Special "${res.drop.title}" (${res.drop.maxBoxes} boxes) is now live!`, 'success');
  },
  calcPaisaCheck() {
    const price = Number(document.getElementById('new-it-price')?.value) || 0;
    const ing = Number(document.getElementById('pc-ing')?.value) || 0;
    const pack = Number(document.getElementById('pc-pack')?.value) || 0;
    const gas = Number(document.getElementById('pc-gas')?.value) || 0;
    const totalCost = ing + pack + gas;
    const profit = price - totalCost;
    const marginPct = price > 0 ? Math.round((profit / price) * 100) : 0;
    const out = document.getElementById('pc-result');
    if (!out) return;
    if (price <= 0) {
      out.innerHTML = `<span class="text-sqslate">Total Cost: <strong>₹${totalCost}</strong></span><span class="font-extrabold text-amber-700">Enter Selling Price above</span>`;
      return;
    }
    const color = profit <= 0 ? 'text-red-700' : marginPct < 20 ? 'text-amber-700' : 'text-emerald-700';
    out.innerHTML = `<span class="text-sqslate">Cost: <strong>₹${totalCost}</strong> (Ing ₹${ing} + Pack ₹${pack} + Gas ₹${gas})</span><span class="font-extrabold ${color}">Net Profit: ₹${profit} (${marginPct}% margin)</span>`;
  },
  toggleTiffinSkip(passId) {
    const pass = toggleTiffinPassSkipTomorrow(passId);
    if (pass) {
      showToast(
        pass.skipTomorrow
          ? `${pass.customerName}: Skipped tomorrow (+1 meal credited & Prep Sheet adjusted)`
          : `${pass.customerName}: Restored tomorrow's tiffin`,
        'info'
      );
    }
  },
  copyText(txt) {
    navigator.clipboard?.writeText(txt);
    showToast(`Copied: ${txt}`, 'success');
  },
  async trackPlacedOrder(orderId, phone) {
    state.checkoutOpen = false;
    state.route = 'tracker';
    state.trackerOrderId = orderId;
    state.trackerPhone = phone;
    pushHistory();
    await lookupCustomerOrder(orderId, phone);
  },
  async submitTrackerLookup(e) {
    e.preventDefault();
    const id = document.getElementById('trk-id').value;
    const ph = document.getElementById('trk-phone').value;
    state.trackerOrderId = id;
    state.trackerPhone = ph;
    await lookupCustomerOrder(id, ph);
  },
  async quickTrack(id, ph) {
    state.trackerOrderId = id;
    state.trackerPhone = ph;
    await lookupCustomerOrder(id, ph);
  },
  async cancelOrder(orderId, phone) {
    const res = await cancelCustomerOrder(orderId, phone);
    if (!res.ok) showToast(res.error, 'error');
    else showToast(`Order ${orderId} cancelled`, 'info');
  },
  async loginDemo() {
    const res = await loginDemoOwner();
    if (res.ok) showToast(`Signed in as ${res.business.ownerName}`, 'success');
  },
  async submitOwnerLogin(e) {
    e.preventDefault();
    const id = document.getElementById('own-id').value;
    const pin = document.getElementById('own-pin').value;
    const res = await loginOwner(id, pin);
    if (!res.ok) showToast(res.error, 'error');
    else showToast(`Welcome back, ${res.business.ownerName}!`, 'success');
  },
  setOwnerAuthTab(tab) {
    state.otpAuth.tab = tab;
    state.otpAuth.codeSent = false;
    state.otpAuth.devOtpPreview = '';
    pushHistory();
    notify();
  },
  async sendOwnerOtp(purpose) {
    const phoneEl = document.getElementById(purpose === 'whatsapp_signup' ? 'wa-su-phone' : 'otp-phone');
    const phone = phoneEl ? phoneEl.value : state.otpAuth.phone;
    const channel = document.getElementById('otp-channel')?.value || 'whatsapp';
    state.otpAuth.phone = phone;
    state.otpAuth.channel = channel;

    const res = await sendOtpCode(phone, purpose, channel);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    state.otpAuth.codeSent = true;
    state.otpAuth.devOtpPreview = res.devOtpPreview || '';
    showToast(res.message || '6-digit OTP sent!', 'success');
    notify();
  },
  async verifyOwnerOtp(e, purpose) {
    e.preventDefault();
    const code = document.getElementById('otp-code')?.value || '';
    const res = await verifyOtpCode(state.otpAuth.phone, code, purpose, state.otpAuth.devOtpPreview);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    if (res.needsSignup || purpose === 'whatsapp_signup') {
      state.otpAuth.tab = 'wa_signup';
      state.otpAuth.verifiedToken = res.verifiedToken;
      state.otpAuth.verifiedPhone = state.otpAuth.phone.replace(/\D/g, '').slice(-10);
      state.otpAuth.codeSent = false;
      showToast('Mobile verified! Complete WhatsApp Signup below.', 'success');
      notify();
      return;
    }
    state.otpAuth.codeSent = false;
    state.otpAuth.devOtpPreview = '';
    showToast(`Signed in via OTP as ${res.business?.ownerName || 'Owner'}!`, 'success');
  },
  async submitWhatsappSignup(e) {
    e.preventDefault();
    const res = await registerViaWhatsappSignup({
      phone: state.otpAuth.verifiedPhone,
      verifiedToken: state.otpAuth.verifiedToken,
      businessName: document.getElementById('wa-su-biz').value,
      ownerName: document.getElementById('wa-su-owner').value,
      vertical: document.getElementById('wa-su-vertical').value,
      pin: document.getElementById('wa-su-pin').value,
      city: document.getElementById('wa-su-city').value,
      area: document.getElementById('wa-su-area').value,
    });
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    state.otpAuth.verifiedToken = '';
    showToast(`🎉 "${res.business.name}" is now LIVE via WhatsApp Signup!`, 'success');
  },
  async sendCheckoutOtp() {
    const phone = document.getElementById('chk-phone')?.value || '';
    const res = await sendOtpCode(phone, 'checkout_signoff', 'whatsapp');
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    state.checkoutOtp = {
      codeSent: true,
      verified: false,
      devOtpPreview: res.devOtpPreview || '',
    };
    showToast(res.message || '6-digit verification code sent!', 'info');
    notify();
  },
  async verifyCheckoutOtp() {
    const phone = document.getElementById('chk-phone')?.value || '';
    const code = document.getElementById('chk-otp-code')?.value || '';
    const res = await verifyOtpCode(phone, code, 'checkout_signoff', state.checkoutOtp.devOtpPreview);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    state.checkoutOtp.verified = true;
    state.checkoutOtp.codeSent = false;
    showToast('✓ Mobile verified with 6-digit OTP!', 'success');
    notify();
  },
  async simulateInboundWebhook() {
    if (state.apiOnline) {
      try {
        const res = await fetch('/api/webhooks/whatsapp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: '919840778899',
            text: 'JOIN',
          }),
        });
        const data = await res.json();
        if (res.ok) {
          state.waFeed.unshift({
            id: `wa-in-${Date.now()}`,
            orderId: 'WEBHOOK',
            bizId: 'biz-1',
            recipientRole: 'owner',
            recipientLabel: 'Inbound Meta Webhook (+91 9840778899)',
            phone: '9840778899',
            templateType: `Webhook (${data.handled})`,
            costInr: 0,
            lang: state.lang,
            text: `📩 Inbound: "JOIN"\n🤖 Auto-replied with 6-digit WhatsApp Signup OTP: ${data.devOtpPreview || '******'}`,
            upiLink: '',
            waMeLink: 'https://wa.me/919840778899',
            showActionButtons: false,
            actionTaken: '',
            createdAt: new Date().toISOString(),
          });
          showToast(`Webhook processed (${data.handled}) — OTP dispatched!`, 'success');
          notify();
          return;
        }
      } catch (_) {
        // fallback
      }
    }
    showToast('Simulated inbound WhatsApp JOIN webhook!', 'info');
  },
    else showToast(`Welcome back, ${res.business.ownerName}!`, 'success');
  },
  showPinResetPrompt() {
    showToast('PIN Reset: For demo accounts use 1234, or contact your neighborhood coordinator.', 'info');
  },
  logoutOwner() {
    logoutOwner();
    showToast('Signed out of Owner Console', 'info');
  },
  openOwnerWizard() {
    state.route = 'owner';
    state.showWizard = true;
    state.wizardStep = 1;
    pushHistory();
    notify();
  },
  closeOwnerWizard() {
    state.showWizard = false;
    pushHistory();
    notify();
  },
  updateWizardField(key, val) {
    state.wizardDraft[key] = val;
    notify();
  },
  updateWizardState(st) {
    state.wizardDraft.state = st;
    const cities = getCitiesForState(st);
    state.wizardDraft.city = cities[0] || '';
    const areas = getAreasForCity(state.wizardDraft.city);
    state.wizardDraft.area = areas[0] || '';
    notify();
  },
  updateWizardCity(city) {
    state.wizardDraft.city = city;
    const areas = getAreasForCity(city);
    state.wizardDraft.area = areas[0] || '';
    notify();
  },
  wizardNext(step) {
    if (step === 1) {
      state.wizardDraft.name = document.getElementById('wz-name').value;
      state.wizardDraft.ownerName = document.getElementById('wz-owner').value;
      state.wizardDraft.vertical = document.getElementById('wz-vertical').value;
      state.wizardDraft.state = document.getElementById('wz-state').value;
      state.wizardDraft.city = document.getElementById('wz-city').value;
      state.wizardDraft.area = document.getElementById('wz-area').value;
      state.wizardDraft.street = document.getElementById('wz-street').value;
      state.wizardDraft.privateDoorNo = document.getElementById('wz-door').value;
      state.wizardDraft.phone = document.getElementById('wz-phone').value;
      state.wizardDraft.pin = document.getElementById('wz-pin').value;
      state.wizardDraft.upiId = document.getElementById('wz-upi').value;
      const fssaiEl = document.getElementById('wz-fssai');
      state.wizardDraft.fssaiNumber = fssaiEl ? fssaiEl.value : '';
      state.wizardStep = 2;
    } else if (step === 2) {
      state.wizardDraft.firstItem.name = document.getElementById('wz-item-name').value;
      state.wizardDraft.firstItem.category = document.getElementById('wz-item-cat').value;
      state.wizardDraft.firstItem.price = document.getElementById('wz-item-price').value;
      state.wizardDraft.firstItem.prepTime = document.getElementById('wz-item-prep').value;
      const dietEl = document.getElementById('wz-item-diet');
      state.wizardDraft.firstItem.diet = dietEl ? dietEl.value : 'na';
      state.wizardStep = 3;
    }
    pushHistory();
    notify();
  },
  wizardBack(targetStep) {
    state.wizardStep = targetStep;
    pushHistory();
    notify();
  },
  async finishWizard() {
    state.wizardDraft.supportsPickup = document.getElementById('wz-pickup').checked;
    state.wizardDraft.supportsDelivery = document.getElementById('wz-delivery').checked;
    state.wizardDraft.deliveryRadiusKm = document.getElementById('wz-radius').value;
    state.wizardDraft.hours = document.getElementById('wz-hours').value;
    const res = await registerNewBusiness(state.wizardDraft);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(`Storefront "${res.business.name}" is now live!`, 'success');
    pushHistory();
  },
  setOwnerTab(tab) {
    state.ownerTab = tab;
    pushHistory();
    notify();
  },
  setOwnerOrderTab(tab) {
    state.ownerOrderTab = tab;
    pushHistory();
    notify();
  },
  setOwnerHistorySearch(q) {
    state.ownerHistorySearch = q;
    notify();
  },
  async setOrderStatus(orderId, status) {
    const res = await updateOwnerOrderStatus(orderId, status);
    if (!res.ok) showToast(res.error, 'error');
    else showToast(`Order ${orderId} updated to ${status}`, 'success');
  },
  async toggleShopOpen() {
    await toggleOwnerShopOpen();
    showToast('Store open/closed status updated', 'info');
  },
  async toggleItemStock(itemId) {
    await toggleOwnerItemStock(itemId);
  },
  async submitNewItem(e) {
    e.preventDefault();
    const res = await addOwnerItem({
      name: document.getElementById('new-it-name').value,
      category: document.getElementById('new-it-cat').value,
      price: document.getElementById('new-it-price').value,
      prepTime: document.getElementById('new-it-prep').value,
      diet: document.getElementById('new-it-diet').value,
    });
    if (!res.ok) showToast(res.error, 'error');
    else showToast(`Added "${res.item.name}" to catalog`, 'success');
  },
  async deleteItem(itemId) {
    await deleteOwnerItem(itemId);
    showToast('Item removed from catalog', 'info');
  },
  openPage(pageNum) {
    state.route = 'pages';
    state.activePage = Math.min(6, Math.max(1, Number(pageNum) || 1));
    state.activeStoreId = null;
    state.checkoutOpen = false;
    state.showWizard = false;
    pushHistory();
    notify();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  openStorefront(bizId) {
    state.route = 'front';
    state.activeStoreId = bizId;
    pushHistory();
    notify();
  },

  // --- Page 1: Voice & Snap-to-Menu Onboarding ---
  p1SetMode(mode) {
    const presetKey = mode === 'photo' ? 'photo_ta' : 'voice_kn';
    const preset = getPage1Preset(presetKey);
    state.pageSim.p1 = {
      ...state.pageSim.p1,
      mode,
      presetKey,
      langLabel: preset.langLabel,
      rawTranscript: preset.rawTranscript,
      recording: false,
      voiceSeconds: 0,
      extractedSkus: preset.skus.map((s) => ({ ...s })),
    };
    notify();
  },
  p1LoadPreset(key) {
    const preset = getPage1Preset(key);
    state.pageSim.p1 = {
      ...state.pageSim.p1,
      mode: preset.mode,
      presetKey: key,
      langLabel: preset.langLabel,
      rawTranscript: preset.rawTranscript,
      recording: false,
      voiceSeconds: 0,
      extractedSkus: preset.skus.map((s) => ({ ...s })),
    };
    showToast(`Loaded ${preset.langLabel} sample`, 'info');
    notify();
  },
  p1ToggleVoice() {
    const p1 = state.pageSim.p1;
    p1.recording = !p1.recording;
    if (!p1.recording) {
      showToast('Voice note captured — bilingual SKU cards extracted!', 'success');
    }
    notify();
  },
  p1RunExtraction() {
    state.pageSim.p1.recording = false;
    showToast('Extracted bilingual SKU cards for 1-tap seller confirmation', 'success');
    notify();
  },
  p1UpdatePrice(skuId, val) {
    const sku = state.pageSim.p1.extractedSkus.find((s) => s.id === skuId);
    if (sku) sku.price = Math.max(1, Number(val) || sku.price);
  },
  p1ToggleConfirm(skuId) {
    const sku = state.pageSim.p1.extractedSkus.find((s) => s.id === skuId);
    if (sku) {
      sku.confirmed = !sku.confirmed;
      notify();
    }
  },
  p1ConfirmAll() {
    const p1 = state.pageSim.p1;
    const biz = state.businesses.find((b) => b.id === 'biz-1') || state.businesses[0];
    let added = 0;
    p1.extractedSkus.forEach((sku) => {
      sku.confirmed = true;
      if (biz) {
        const combinedName = `${sku.nameEn} / ${sku.nameLocal}`;
        if (!biz.items.some((i) => i.name === combinedName)) {
          biz.items.unshift({
            id: `item-${Date.now()}-${Math.floor(Math.random() * 999)}`,
            name: combinedName,
            category: sku.category,
            price: sku.price,
            prepTime: sku.prepTime,
            inStock: true,
            diet: sku.diet,
            attributes: { cutoffTime: 'Order before 10:30 AM' },
          });
          added += 1;
        }
      }
    });
    p1.publishedCount = p1.extractedSkus.length;
    saveLocalState();
    showToast(
      added > 0
        ? `Confirmed & published ${added} new bilingual SKUs to catalog!`
        : 'All extracted SKUs confirmed!',
      'success'
    );
    notify();
  },

  // --- Page 2: WhatsApp Action Cards & IVR Fallback ---
  p2Reset() {
    state.pageSim.p2 = {
      orderId: 'ORD-4821',
      countdownSeconds: 240,
      countdownRunning: true,
      ivrActive: false,
      ivrLang: state.pageSim.p2.ivrLang || 'ta',
      resolution: null,
      logs: ['00:00 — WhatsApp Action Card sent to Meenakshi Sundaram (+91 9840123456)'],
    };
    notify();
  },
  p2ToggleCountdown() {
    state.pageSim.p2.countdownRunning = !state.pageSim.p2.countdownRunning;
    notify();
  },
  p2TriggerIvrNow() {
    const p2 = state.pageSim.p2;
    p2.countdownSeconds = 0;
    p2.countdownRunning = false;
    p2.ivrActive = true;
    p2.logs.unshift('04:00 — SLA expired without WhatsApp tap. Automated Tamil/Kannada IVR call initiated!');
    showToast('4-minute SLA elapsed — IVR phone call triggered!', 'info');
    notify();
  },
  p2SetIvrLang(lang) {
    state.pageSim.p2.ivrLang = lang;
    notify();
  },
  p2WhatsappAction(action) {
    const p2 = state.pageSim.p2;
    p2.countdownRunning = false;
    p2.ivrActive = false;
    if (action === 'accept') {
      p2.resolution = {
        type: 'accepted',
        message: `✓ Order ${p2.orderId} ACCEPTED via WhatsApp 1-tap button! Door number unlocked for customer.`,
      };
      p2.logs.unshift('WhatsApp Tap — Seller tapped [Accept Order]. Order moved to Preparing.');
      showToast(`Order ${p2.orderId} accepted via WhatsApp!`, 'success');
    } else {
      p2.resolution = {
        type: 'oos',
        message: `✕ Order ${p2.orderId} marked OUT OF STOCK via WhatsApp. Customer notified with instant alternatives.`,
      };
      p2.logs.unshift('WhatsApp Tap — Seller tapped [Out of Stock]. Item paused for today.');
      showToast(`Order ${p2.orderId} marked Out of Stock`, 'error');
    }
    notify();
  },
  p2PressDtmf(digit) {
    const p2 = state.pageSim.p2;
    p2.countdownRunning = false;
    p2.ivrActive = true;
    if (digit === '1') {
      p2.resolution = {
        type: 'accepted',
        message: `📞 DTMF [1] Confirmed in ${p2.ivrLang === 'ta' ? 'Tamil' : 'Kannada'} IVR! Order ${p2.orderId} ACCEPTED.`,
      };
      p2.logs.unshift(`IVR DTMF [1] — Seller pressed 1 (${p2.ivrLang === 'ta' ? 'Tamil' : 'Kannada'}). Order Accepted.`);
      showToast(`IVR Press 1: Order ${p2.orderId} Accepted!`, 'success');
    } else {
      p2.resolution = {
        type: 'oos',
        message: `📞 DTMF [2] Confirmed in ${p2.ivrLang === 'ta' ? 'Tamil' : 'Kannada'} IVR! Item marked OUT OF STOCK.`,
      };
      p2.logs.unshift(`IVR DTMF [2] — Seller pressed 2 (${p2.ivrLang === 'ta' ? 'Tamil' : 'Kannada'}). Out of Stock.`);
      showToast(`IVR Press 2: Marked Out of Stock`, 'error');
    }
    notify();
  },

  // --- Page 3: Micro-Community Trust & Kitchen Proof ---
  p3OpenVideo() {
    state.pageSim.p3.videoModalOpen = true;
    state.pageSim.p3.videoSecond = 0;
    state.pageSim.p3.videoPlaying = true;
    notify();
  },
  p3CloseVideo() {
    state.pageSim.p3.videoModalOpen = false;
    state.pageSim.p3.videoPlaying = false;
    notify();
  },
  p3ToggleVideoPlay() {
    const p3 = state.pageSim.p3;
    if (p3.videoSecond >= 10) p3.videoSecond = 0;
    p3.videoPlaying = !p3.videoPlaying;
    notify();
  },
  p3OpenFssai() {
    state.pageSim.p3.fssaiModalOpen = true;
    notify();
  },
  p3CloseFssai() {
    state.pageSim.p3.fssaiModalOpen = false;
    notify();
  },
  p3SubmitFssai() {
    const generated = '21226184000912';
    state.pageSim.p3.fssaiRegisteredId = generated;
    state.pageSim.p3.fssaiModalOpen = false;
    const biz = state.businesses.find((b) => b.id === 'biz-1');
    if (biz) biz.fssaiNumber = generated;
    saveLocalState();
    showToast(`₹100/yr FSSAI Basic Registration submitted! ID: ${generated}`, 'success');
    notify();
  },

  // --- Page 4: Scheduled Batching & Cluster Drops ---
  p4SelectCutoff(winId) {
    state.pageSim.p4.selectedCutoff = winId;
    notify();
  },
  p4TogglePickupAccepted() {
    state.pageSim.p4.pickupOrderAccepted = !state.pageSim.p4.pickupOrderAccepted;
    showToast(
      state.pageSim.p4.pickupOrderAccepted
        ? 'Order accepted — Exact pickup door number unlocked!'
        : 'Reset to pre-acceptance masked view',
      'info'
    );
    notify();
  },
  p4AddClusterBox() {
    const p4 = state.pageSim.p4;
    if (p4.clusterBoxesFilled < 8) {
      p4.clusterBoxesFilled += 1;
      showToast(`Reserved box #${p4.clusterBoxesFilled}/8 in Gate Cluster Drop (₹12/box)!`, 'success');
    } else {
      showToast('8/8 boxes filled — Gate runner dispatched!', 'success');
    }
    notify();
  },
  p4ResetCluster() {
    state.pageSim.p4.clusterBoxesFilled = 6;
    notify();
  },

  // --- Page 5: Batch Prep Sheet, Tiffin Ledger & Dynamic UPI ---
  p5TogglePrep(prepId) {
    const item = state.pageSim.p5.prepTotals.find((i) => i.id === prepId);
    if (item) {
      item.done = !item.done;
      notify();
    }
  },
  p5ToggleSkip(subId) {
    const sub = state.pageSim.p5.tiffinSubscribers.find((s) => s.id === subId);
    if (sub) {
      sub.skippedToday = !sub.skippedToday;
      sub.creditsRemaining += sub.skippedToday ? 1 : -1;
      showToast(
        sub.skippedToday
          ? `${sub.family} skipped today (+1 credit carried forward)`
          : `${sub.family} restored to today's tiffin batch`,
        'info'
      );
      notify();
    }
  },
  p5SelectUpiOrder(orderId) {
    state.pageSim.p5.selectedUpiOrderId = orderId;
    notify();
  },
  p5CopyUpi(uri) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(uri).catch(() => {});
    }
    showToast('Order-ID-tagged upi://pay link copied!', 'success');
  },

  // --- Page 6: Pin-Code & Apartment-Cluster Liquidity Seeding ---
  p6SelectPocket(pocketId) {
    state.pageSim.p6.selectedPocketId = pocketId;
    notify();
  },
  p6OnboardSeller(pocketId) {
    const pocket = state.pageSim.p6.pockets.find((p) => p.id === pocketId);
    if (!pocket) return;
    const prevUnlocked = pocket.sellersCount >= 15;
    pocket.sellersCount += 1;
    const nowUnlocked = pocket.sellersCount >= 15;
    if (!prevUnlocked && nowUnlocked) {
      showToast(`🎉 ${pocket.pincode} reached 15/15 sellers! Adjacent neighborhoods unlocked!`, 'success');
    } else {
      showToast(`Onboarded seller #${pocket.sellersCount} in ${pocket.pincode}`, 'info');
    }
    notify();
  },
  p6Reset() {
    const counts = { 'pin-560066': 16, 'pin-600042': 15, 'pin-560038': 13, 'pin-500084': 8 };
    state.pageSim.p6.pockets.forEach((p) => {
      if (counts[p.id] !== undefined) p.sellersCount = counts[p.id];
    });
    notify();
  },

  resetDemo() {
    resetDemoData();
    showToast('Demo data restored', 'info');
  },
};

subscribe(renderApp);

setInterval(() => {
  if (state.route !== 'pages') return;
  let dirty = false;

  if (state.activePage === 1 && state.pageSim.p1.recording) {
    state.pageSim.p1.voiceSeconds += 1;
    if (state.pageSim.p1.voiceSeconds >= 60) {
      state.pageSim.p1.recording = false;
      showToast('60s voice note finished — bilingual SKU cards ready!', 'success');
    }
    dirty = true;
  }

  if (state.activePage === 2 && state.pageSim.p2.countdownRunning && state.pageSim.p2.countdownSeconds > 0) {
    state.pageSim.p2.countdownSeconds -= 1;
    if (state.pageSim.p2.countdownSeconds === 0) {
      state.pageSim.p2.countdownRunning = false;
      state.pageSim.p2.ivrActive = true;
      state.pageSim.p2.logs.unshift('04:00 — SLA expired. Automated Tamil/Kannada IVR call initiated!');
      showToast('4-minute countdown reached 00:00 — IVR call triggered!', 'info');
    }
    dirty = true;
  }

  if (state.activePage === 3 && state.pageSim.p3.videoModalOpen && state.pageSim.p3.videoPlaying) {
    if (state.pageSim.p3.videoSecond < 10) {
      state.pageSim.p3.videoSecond += 1;
    } else {
      state.pageSim.p3.videoPlaying = false;
    }
    dirty = true;
  }

  if (dirty) renderApp();
}, 1000);

(async () => {
  await initStore();
  if (state.apiOnline) {
    try {
      const r = await fetch('/api/whatsapp/status');
      if (r.ok) state.wabaStatus = await r.json();
    } catch (_) {
      // ignore
    }
  }
  applyHashOnInit();
  renderApp();
})();
