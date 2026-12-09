import { getVerticalById, isFoodVertical } from '../data/verticals.js';
import { getCartCount, getCartTotal, getPublicBusinessById, state } from '../services/store.js';
import { formatINR, getFirstName, renderDietBadgeHTML } from '../utils/format.js';
import { escapeHTML, isValidFSSAI } from '../utils/sanitize.js';

function renderAttributePills(item) {
  const attrs = item.attributes || {};
  const pills = [];
  if (attrs.spiceLevel) pills.push(`🌶️ ${attrs.spiceLevel}`);
  if (attrs.cutoffTime) pills.push(`⏰ ${attrs.cutoffTime}`);
  if (attrs.portionLimit) pills.push(`🍲 Max ${attrs.portionLimit}/day`);
  if (attrs.packWeight) pills.push(`⚖️ ${attrs.packWeight}`);
  if (attrs.shelfLife) pills.push(`📅 Shelf life: ${attrs.shelfLife}`);
  if (attrs.preservativeFree) pills.push(`🌿 Preservative-Free`);
  if (attrs.turnaroundDays) pills.push(`⏱️ ${attrs.turnaroundDays}`);
  if (attrs.fabricIncluded) pills.push(`🧵 ${attrs.fabricIncluded}`);
  if (attrs.doorstepMeasurement) pills.push(`📏 Doorstep Measurement`);
  if (attrs.ageGroup) pills.push(`👧 ${attrs.ageGroup}`);
  if (attrs.classMode) pills.push(`🎓 ${attrs.classMode}`);
  if (attrs.batchTimings) pills.push(`🗓️ ${attrs.batchTimings}`);
  if (attrs.feeUnit) pills.push(`💳 ${attrs.feeUnit}`);
  if (attrs.durationMins) pills.push(`⏱️ ${attrs.durationMins}`);
  if (attrs.visitRadiusKm) pills.push(`🏠 Home Visit ≤ ${attrs.visitRadiusKm}`);
  if (attrs.audienceTag) pills.push(`✨ ${attrs.audienceTag}`);
  if (attrs.advanceNotice) pills.push(`📢 Notice: ${attrs.advanceNotice}`);
  if (attrs.allergens && attrs.allergens !== 'None') pills.push(`⚠️ Allergens: ${attrs.allergens}`);

  if (!pills.length) return '';
  return `
    <div class="flex flex-wrap gap-1.5 mt-2">
      ${pills.map((p) => `<span class="px-2 py-0.5 rounded-md bg-sqbg border border-sqborder text-[11px] font-medium text-sqslate">${escapeHTML(p)}</span>`).join('')}
    </div>
  `;
}

export function renderStorefrontDrawer(t) {
  if (!state.activeStoreId) return '';
  const biz = getPublicBusinessById(state.activeStoreId);
  if (!biz) return '';

  const v = getVerticalById(biz.vertical);
  const isFood = isFoodVertical(biz.vertical);
  const hasFssai = isFood && isValidFSSAI(biz.fssaiNumber);
  const categories = ['All', ...new Set((biz.items || []).map((i) => i.category))];
  const q = state.storeSearch.trim().toLowerCase();

  const visibleItems = (biz.items || []).filter((it) => {
    if (state.storeCategoryFilter !== 'All' && it.category !== state.storeCategoryFilter) return false;
    if (q && !`${it.name} ${it.category}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const cartCount = getCartCount();
  const cartTotal = getCartTotal();

  return `
    <div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end" onclick="if(event.target===this) window.nl.closeStore()">
      <div class="bg-white w-full max-w-2xl h-full flex flex-col shadow-2xl border-l border-sqborder overflow-hidden">
        <!-- Sticky Top Bar -->
        <div class="px-4 sm:px-6 py-3.5 border-b border-sqborder flex items-center justify-between gap-3 bg-white">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="text-xl">${v.icon}</span>
            <div class="min-w-0">
              <div class="font-extrabold text-sm sm:text-base text-sqink truncate">${escapeHTML(biz.name)}</div>
              <div class="text-[11px] text-sqslate truncate">${escapeHTML(biz.area)} • ${escapeHTML(biz.city)}</div>
            </div>
          </div>
          <button onclick="window.nl.closeStore()" class="min-w-[44px] min-h-[44px] rounded-xl border border-sqborder hover:bg-sqbg font-bold text-sqink">✕</button>
        </div>

        <!-- Scrollable Content -->
        <div class="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-sqbg/50">
          <!-- Storefront Header Card -->
          <div class="bg-white rounded-2xl border border-sqborder p-4 sm:p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="px-2.5 py-1 rounded-full text-xs font-bold ${biz.isOpen ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}">
                ${biz.isOpen ? '● ' + escapeHTML(t('open_now')) : '○ ' + escapeHTML(t('closed_now'))}
              </span>
              ${
                isFood
                  ? hasFssai
                    ? `<span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">✓ ${escapeHTML(t('fssai_verified'))} (${escapeHTML(biz.fssaiNumber)})</span>`
                    : `<span class="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200">🏠 ${escapeHTML(t('micro_kitchen'))}</span>`
                  : `<span class="px-2.5 py-1 rounded-full bg-sqblue-50 text-sqblue-700 text-xs font-bold border border-sqblue-100">✓ ${escapeHTML(t('verified_neighbor'))}</span>`
              }
            </div>

            <p class="text-xs sm:text-sm text-sqslate leading-relaxed">${escapeHTML(biz.bio)}</p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-1">
              <div class="bg-sqbg rounded-xl p-3 border border-sqborder">
                <div class="font-bold text-sqink">🕒 Hours & Owner</div>
                <div class="text-sqslate mt-0.5">${escapeHTML(biz.hours)} • ${escapeHTML(getFirstName(biz.ownerName))}</div>
              </div>
              <div class="bg-sqbg rounded-xl p-3 border border-sqborder">
                <div class="font-bold text-sqink">🛵 Pickup & Delivery</div>
                <div class="text-sqslate mt-0.5">
                  ${biz.supportsPickup ? t('mode_pickup') : ''}
                  ${biz.supportsPickup && biz.supportsDelivery ? ' • ' : ''}
                  ${biz.supportsDelivery ? `${t('mode_delivery')} (≤ ${biz.deliveryRadiusKm} km)` : ''}
                </div>
              </div>
            </div>

            <!-- Address Privacy Guardrail Notice -->
            <div class="flex items-start gap-2 bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900">
              <span>🔒</span>
              <div>
                <span class="font-bold">${escapeHTML(biz.area)} • ${escapeHTML(biz.street)}</span>
                <div class="text-[11px] text-emerald-800 mt-0.5">${escapeHTML(t('privacy_masked_hint'))}</div>
                <div class="text-[11px] font-bold text-emerald-900 mt-1">🛡️ ${escapeHTML(t('wa_verified_badge'))}</div>
              </div>
            </div>
          </div>

          <!-- Festival / Weekend Batch Special Drops -->
          ${renderStoreSpecialDrops(biz, t)}

          <!-- Category Pills & Search -->
          <div class="space-y-2.5">
            <input
              type="text"
              value="${escapeHTML(state.storeSearch)}"
              oninput="window.nl.setStoreSearch(this.value)"
              placeholder="Search items in this store..."
              class="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sqborder text-xs sm:text-sm focus:outline-none focus:border-sqblue-600"
            />
            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              ${categories
                .map(
                  (cat) => `
                <button onclick="window.nl.setStoreCategory('${escapeHTML(cat)}')" class="shrink-0 min-h-[36px] px-3.5 rounded-full text-xs font-bold border transition ${
                    state.storeCategoryFilter === cat
                      ? 'bg-sqink text-white border-sqink'
                      : 'bg-white text-sqink border-sqborder hover:bg-sqbg'
                  }">
                  ${escapeHTML(cat)}
                </button>`
                )
                .join('')}
            </div>
          </div>

          <!-- Menu / Catalog List -->
          <div class="space-y-3">
            ${visibleItems
              .map((item) => {
                const inCart = state.cartBizId === biz.id ? state.cart.find((c) => c.itemId === item.id) : null;
                return `
                <div class="bg-white rounded-2xl border border-sqborder p-4 flex flex-col gap-3 ${!item.inStock ? 'opacity-65' : ''}">
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2">
                        ${renderDietBadgeHTML(item.diet)}
                        <span class="text-[11px] font-bold text-sqslate uppercase">${escapeHTML(item.category)}</span>
                      </div>
                      <h3 class="font-extrabold text-sm sm:text-base text-sqink mt-1">${escapeHTML(item.name)}</h3>
                      <div class="text-xs font-bold text-sqink mt-1">
                        ${formatINR(item.price)}
                        <span class="font-normal text-sqslate">• ${escapeHTML(item.prepTime)}</span>
                      </div>
                      ${renderAttributePills(item)}
                    </div>

                    <div class="shrink-0 flex flex-col items-end gap-2">
                      ${
                        !item.inStock
                          ? `<span class="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold">${escapeHTML(t('sold_out'))}</span>`
                          : !biz.isOpen
                          ? `<span class="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold">${escapeHTML(t('closed_now'))}</span>`
                          : inCart
                          ? `<div class="flex items-center border border-sqblue-600 rounded-xl overflow-hidden bg-sqblue-50">
                              <button onclick="window.nl.updateCartQty('${item.id}', -1)" class="min-w-[38px] min-h-[40px] font-extrabold text-sqblue-700 hover:bg-sqblue-100">−</button>
                              <span class="px-2.5 text-sm font-extrabold text-sqblue-700">${inCart.qty}</span>
                              <button onclick="window.nl.updateCartQty('${item.id}', 1)" class="min-w-[38px] min-h-[40px] font-extrabold text-sqblue-700 hover:bg-sqblue-100">+</button>
                            </div>`
                          : `<button onclick="window.nl.addItemToCart('${biz.id}', '${item.id}')" class="min-h-[44px] px-4 rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white text-xs font-bold transition">
                              + ${escapeHTML(t('add_btn'))}
                            </button>`
                      }
                    </div>
                  </div>

                  ${
                    inCart
                      ? `<div class="pt-2 border-t border-sqborder/60">
                          <input
                            type="text"
                            value="${escapeHTML(inCart.note || '')}"
                            oninput="window.nl.updateCartNote('${item.id}', this.value)"
                            placeholder="${escapeHTML(t('note_placeholder'))}"
                            class="w-full min-h-[38px] px-3 rounded-xl bg-sqbg border border-sqborder text-xs focus:outline-none focus:border-sqblue-600"
                          />
                        </div>`
                      : ''
                  }
                </div>`;
              })
              .join('')}
          </div>
        </div>

        <!-- Sticky Bottom Cart Bar -->
        ${
          cartCount > 0
            ? `<div class="p-4 bg-white border-t border-sqborder flex items-center justify-between gap-3">
                <div>
                  <div class="text-xs text-sqslate font-semibold">${cartCount} item(s) in basket</div>
                  <div class="text-base font-extrabold text-sqink">${formatINR(cartTotal)}</div>
                </div>
                <button onclick="window.nl.openCheckoutFromStore()" class="min-h-[46px] px-6 rounded-xl bg-sqink hover:bg-slate-800 text-white text-sm font-bold transition">
                  Proceed to Checkout →
                </button>
              </div>`
            : ''
        }
      </div>
    </div>
  `;
}

function renderStoreSpecialDrops(biz, t) {
  const drops = (state.specialDrops || []).filter((d) => d.bizId === biz.id);
  if (drops.length === 0) return '';

  return `
    <div class="space-y-2.5">
      <div class="flex items-center justify-between">
        <span class="text-xs font-extrabold uppercase tracking-wide text-saffron-700">🎉 Festival &amp; Weekend Batch Specials</span>
        <span class="text-[11px] font-bold text-sqslate">Limited Box Cap</span>
      </div>
      ${drops
        .map((d) => {
          const soldOut = d.remainingBoxes <= 0;
          return `
            <div class="rounded-2xl border-2 ${soldOut ? 'border-slate-300 bg-slate-50 opacity-75' : 'border-saffron-500/40 bg-gradient-to-r from-orange-50 to-amber-50'} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  ${renderDietBadgeHTML(d.diet)}
                  <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold ${soldOut ? 'bg-slate-200 text-slate-700' : 'bg-saffron-600 text-white'}">
                    ${soldOut ? '🔒 Batch Sold Out (0 left)' : `🔥 ${d.remainingBoxes} / ${d.maxBoxes} boxes left`}
                  </span>
                  <span class="px-2 py-0.5 rounded-full bg-white border border-sqborder text-[11px] font-bold text-sqink">
                    ⏰ Cutoff: ${escapeHTML(d.cutoffTime)}
                  </span>
                </div>
                <div class="font-extrabold text-sm text-sqink">${escapeHTML(d.title)}</div>
                <div class="text-xs font-extrabold text-emerald-700">${formatINR(d.price)} per box</div>
              </div>
              <div class="shrink-0">
                ${
                  soldOut
                    ? `<span class="inline-block px-3.5 py-2 rounded-xl bg-slate-200 text-slate-600 text-xs font-extrabold">Auto-Locked</span>`
                    : `<button onclick="window.nl.addSpecialDropToCart('${biz.id}', '${d.id}')" class="min-h-[44px] px-4 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-extrabold transition">
                        + ${escapeHTML(t('add_btn'))} Special Box
                      </button>`
                }
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}
