import { state } from '../services/store.js';
import { formatINR, formatTimeAgo } from '../utils/format.js';
import { escapeHTML } from '../utils/sanitize.js';
import { buildCustomerOrderWhatsAppText, buildUpiDeepLink, buildWhatsAppLink } from '../utils/whatsapp.js';

const STEPS = [
  { key: 'placed', labelKey: 'status_placed', icon: '📝' },
  { key: 'accepted', labelKey: 'status_accepted', icon: '🤝' },
  { key: 'preparing', labelKey: 'status_preparing', icon: '🍳' },
  { key: 'ready', labelKey: 'status_ready_pickup', icon: '🛍️' },
  { key: 'completed', labelKey: 'status_completed', icon: '✅' },
];

export function renderOrderTracker(t) {
  const result = state.trackedResult;
  const order = result?.order;
  const biz = result?.business;

  const activeIdx = order ? STEPS.findIndex((s) => s.key === order.status) : -1;
  const isCancelled = order?.status === 'cancelled';
  const cancelLocked = order && ['preparing', 'ready', 'completed', 'cancelled'].includes(order.status);

  return `
    <div class="max-w-3xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      <!-- Lookup Card -->
      <div class="bg-white rounded-2xl border border-sqborder p-5 sm:p-6 space-y-4">
        <div>
          <h1 class="text-xl font-extrabold text-sqink">🛵 ${escapeHTML(t('tracker_title'))}</h1>
          <p class="text-xs text-sqslate mt-1">${escapeHTML(t('tracker_sub'))}</p>
        </div>

        <form onsubmit="window.nl.submitTrackerLookup(event)" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            id="trk-id"
            required
            value="${escapeHTML(state.trackerOrderId)}"
            placeholder="ORD-4821"
            class="min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm font-mono uppercase"
          />
          <input
            type="tel"
            id="trk-phone"
            required
            maxlength="10"
            value="${escapeHTML(state.trackerPhone)}"
            placeholder="9840551122"
            class="min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm"
          />
          <button type="submit" class="min-h-[44px] px-5 rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white text-sm font-bold transition">
            ${escapeHTML(t('btn_check_order'))}
          </button>
        </form>

        <div class="flex flex-wrap items-center gap-2 text-[11px] text-sqslate">
          <span>Try sample orders:</span>
          <button type="button" onclick="window.nl.quickTrack('ORD-4821', '9840551122')" class="px-2.5 py-1 rounded-lg bg-sqbg border border-sqborder font-mono font-bold hover:border-sqblue-600">ORD-4821 (Placed)</button>
          <button type="button" onclick="window.nl.quickTrack('ORD-4819', '9789012345')" class="px-2.5 py-1 rounded-lg bg-sqbg border border-sqborder font-mono font-bold hover:border-sqblue-600">ORD-4819 (Preparing)</button>
          <button type="button" onclick="window.nl.quickTrack('ORD-4815', '9840778899')" class="px-2.5 py-1 rounded-lg bg-sqbg border border-sqborder font-mono font-bold hover:border-sqblue-600">ORD-4815 (Ready)</button>
        </div>

        ${
          state.trackerError
            ? `<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">${escapeHTML(state.trackerError)}</div>`
            : ''
        }
      </div>

      ${
        order
          ? `
          <div class="bg-white rounded-2xl border border-sqborder p-5 sm:p-6 space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-sqborder">
              <div>
                <div class="text-xs font-bold text-sqslate uppercase">${escapeHTML(biz?.name || 'Store')}</div>
                <div class="text-xl font-extrabold text-sqink font-mono">${escapeHTML(order.id)}</div>
                <div class="text-xs text-sqslate mt-0.5">Placed ${formatTimeAgo(order.createdAt)} • ${order.fulfillmentMode === 'pickup' ? t('mode_pickup') : t('mode_delivery')}</div>
              </div>
              <div class="text-right">
                <div class="text-xs text-sqslate font-semibold">${escapeHTML(t('total'))}</div>
                <div class="text-xl font-extrabold text-sqink">${formatINR(order.total)}</div>
              </div>
            </div>

            <!-- 5-Step Progress Bar -->
            ${
              isCancelled
                ? `<div class="p-4 rounded-xl bg-red-50 border border-red-200 text-sm font-bold text-red-700">❌ ${escapeHTML(t('status_cancelled'))}</div>`
                : `<div class="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                    ${STEPS.map((step, idx) => {
                      const done = idx <= activeIdx;
                      const current = idx === activeIdx;
                      const label =
                        step.key === 'ready' && order.fulfillmentMode === 'delivery'
                          ? t('status_out_delivery')
                          : t(step.labelKey);
                      return `
                        <div class="p-3 rounded-xl border ${current ? 'border-sqblue-600 bg-sqblue-50' : done ? 'border-emerald-200 bg-emerald-50/70' : 'border-sqborder bg-sqbg/50 opacity-60'}">
                          <div class="flex items-center justify-between text-xs font-extrabold">
                            <span>${idx + 1}. ${step.icon}</span>
                            ${done ? '<span class="text-emerald-600">✓</span>' : ''}
                          </div>
                          <div class="text-xs font-bold text-sqink mt-1.5">${escapeHTML(label)}</div>
                        </div>
                      `;
                    }).join('')}
                  </div>`
            }

            <!-- Privacy-Masked Door Number Unlock -->
            ${
              biz
                ? `<div class="rounded-xl p-4 border ${biz.privateDoorNo ? 'bg-emerald-50 border-emerald-200' : 'bg-sqbg border-sqborder'}">
                    <div class="text-xs font-bold text-sqink">
                      ${biz.privateDoorNo ? '🔓 Exact Pickup / Store Address Unlocked' : '🔒 Exact Door Number Locked Until Accepted'}
                    </div>
                    <div class="text-xs text-sqslate mt-1">
                      ${biz.privateDoorNo ? `<strong>${escapeHTML(biz.privateDoorNo)}</strong>, ` : ''}
                      ${escapeHTML(biz.street)}, ${escapeHTML(biz.area)}
                    </div>
                  </div>`
                : ''
            }

            <!-- Items Summary -->
            <div class="space-y-2">
              <div class="text-xs font-bold uppercase text-sqslate">Items Ordered</div>
              <div class="bg-sqbg rounded-xl border border-sqborder divide-y divide-sqborder">
                ${order.items
                  .map(
                    (it) => `
                  <div class="px-4 py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <span class="font-bold text-sqink">${it.qty} × ${escapeHTML(it.name)}</span>
                      ${it.note ? `<div class="text-[11px] text-sqslate">Note: ${escapeHTML(it.note)}</div>` : ''}
                    </div>
                    <span class="font-bold text-sqink">${formatINR(it.price * it.qty)}</span>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>

            <!-- Pay via UPI + WhatsApp + Cancellation Guardrail -->
            <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sqborder">
              <div class="flex flex-wrap items-center gap-2">
                ${
                  biz?.upiId
                    ? `<a href="${buildUpiDeepLink(biz.upiId, biz.name, order.total, order.id)}" class="min-h-[42px] px-4 rounded-xl bg-sqink text-white text-xs font-bold flex items-center gap-1.5">💳 Pay via UPI</a>`
                    : ''
                }
                ${
                  biz?.phone
                    ? `<a href="${buildWhatsAppLink(biz.phone, buildCustomerOrderWhatsAppText(order, biz, t))}" target="_blank" rel="noopener noreferrer" class="min-h-[42px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5">💬 WhatsApp Owner</a>`
                    : `<span class="min-h-[42px] px-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">🛡️ ${escapeHTML(t('wa_verified_badge'))}</span>`
                }
              </div>

              ${
                !isCancelled
                  ? cancelLocked
                    ? `<div class="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-medium">${escapeHTML(t('cancel_locked_msg'))}</div>`
                    : `<button onclick="window.nl.cancelOrder('${order.id}', '${order.customerPhone}')" class="min-h-[42px] px-4 rounded-xl border border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold">${escapeHTML(t('cancel_order_btn'))}</button>`
                  : ''
              }
            </div>
          </div>
          `
          : ''
      }

      <!-- Customer Prepaid Monthly Tiffin Pass Card -->
      ${renderCustomerTiffinPassCard()}
    </div>
  `;
}

function renderCustomerTiffinPassCard() {
  const pass =
    state.tiffinPasses.find((p) => p.customerPhone === state.trackerPhone) || state.tiffinPasses[0];
  if (!pass) return '';

  return `
    <div class="bg-white rounded-2xl border border-sqborder p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold">
            🍱 Monthly Tiffin Pass
          </span>
          <span class="text-xs font-bold text-sqblue-700">${pass.remainingMeals} / ${pass.totalMeals} meals left</span>
        </div>
        <div class="font-extrabold text-sm text-sqink">${escapeHTML(pass.planName)} — ${escapeHTML(pass.customerName)}</div>
        <div class="text-xs text-sqslate">
          ${pass.skipTomorrow ? 'Tomorrow’s box is skipped (+1 meal credited to your pass & Kitchen Prep Sheet adjusted).' : 'Tomorrow’s tiffin box is scheduled for delivery/pickup.'}
        </div>
      </div>
      <button onclick="window.nl.toggleTiffinSkip('${pass.id}')" class="min-h-[44px] px-4 rounded-xl text-xs font-extrabold transition shrink-0 ${
        pass.skipTomorrow
          ? 'bg-amber-100 text-amber-900 border border-amber-300'
          : 'bg-sqink hover:bg-slate-800 text-white'
      }">
        ${pass.skipTomorrow ? '↺ Undo Skip Tomorrow' : '⏸ Skip Tomorrow (+1 Credit)'}
      </button>
    </div>
  `;
}
