/**
 * Page 5 — Today's Batch Prep Sheet, Tiffin Ledger & Dynamic UPI
 * Aggregates active orders into kitchen production totals (14 Chapati Sets,
 * 6 Curd Rice, 3 Mango Pickles), tracks prepaid monthly tiffin credits/skips,
 * and generates Order-ID-tagged upi://pay deep links.
 */

import { state } from '../../services/store.js';
import { escapeHTML } from '../../utils/sanitize.js';
import { formatINR } from '../../utils/format.js';
import { buildUpiDeepLink } from '../../utils/whatsapp.js';

export function renderPage5PrepLedgerUpi() {
  const p5 = state.pageSim.p5;
  const activeOrders = state.orders.filter((o) => o.status !== 'cancelled');
  const selectedOrder =
    activeOrders.find((o) => o.id === p5.selectedUpiOrderId) || activeOrders[0] || {
      id: 'ORD-4821',
      total: 365,
      customerName: 'Karthik Subramanian',
    };
  const upiBiz =
    state.businesses.find((b) => b.id === selectedOrder.businessId) ||
    state.businesses[0] || {
      name: "Meenakshi's Filter Coffee & Tiffins",
      upiId: 'meenakshi.tiffin@okicici',
    };

  const baseUpi = buildUpiDeepLink({
    upiId: upiBiz.upiId || 'nammalocal@okicici',
    payeeName: upiBiz.name,
    amount: selectedOrder.total,
    orderId: selectedOrder.id,
  });
  const taggedUpiUri = `${baseUpi}&tr=${encodeURIComponent(selectedOrder.id)}`;

  const skippedCount = p5.tiffinSubscribers.filter((s) => s.skippedToday).length;
  const activeTiffinCount = p5.tiffinSubscribers.length - skippedCount;

  return `
    <div class="space-y-5">
      <!-- Page Banner -->
      <div class="bg-white rounded-2xl border border-sqborder p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sqblue-50 border border-sqblue-200 text-sqblue-700 text-[11px] font-extrabold uppercase tracking-wide">
            Page 5 • Kitchen Production, Subscriptions &amp; Zero-Fee UPI
          </div>
          <h2 class="text-xl sm:text-2xl font-extrabold text-sqink">Today's Batch Prep Sheet, Tiffin Ledger &amp; Dynamic UPI</h2>
          <p class="text-xs sm:text-sm text-sqslate max-w-2xl">
            Instead of reading 20 separate order tickets, cooks see one aggregated <strong>Batch Prep Sheet</strong>, a <strong>Prepaid Monthly Tiffin Ledger</strong> with 1-tap meal skips/credits, and <strong>Order-ID-tagged <code>upi://pay</code> deep links</strong>.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- 1. Today's Batch Prep Sheet -->
        <div class="lg:col-span-5 bg-white rounded-2xl border border-sqborder p-5 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="font-extrabold text-base text-sqink">1. Today's Batch Prep Sheet</h3>
              <p class="text-xs text-sqslate">Aggregated kitchen production totals across active orders</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-saffron-50 text-saffron-700 text-[11px] font-extrabold">
              7:30 AM + 10:30 AM
            </span>
          </div>

          <div class="space-y-2.5">
            ${p5.prepTotals
              .map(
                (item) => `
                  <div class="rounded-2xl border ${item.done ? 'border-emerald-300 bg-emerald-50/50' : 'border-sqborder bg-sqbg/50'} p-3.5 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                      <span class="min-w-[46px] h-[44px] rounded-xl ${item.done ? 'bg-emerald-600 text-white' : 'bg-sqink text-white'} flex items-center justify-center font-extrabold text-base">
                        ${item.qty}
                      </span>
                      <div>
                        <div class="text-sm font-extrabold text-sqink ${item.done ? 'line-through opacity-70' : ''}">${escapeHTML(item.name)}</div>
                        <div class="text-[11px] text-sqslate">${escapeHTML(item.batch)} • ${escapeHTML(item.notes)}</div>
                      </div>
                    </div>
                    <button onclick="window.nl.p5TogglePrep('${item.id}')" class="min-h-[40px] px-3 rounded-xl text-xs font-extrabold transition ${item.done ? 'bg-emerald-600 text-white' : 'bg-white border border-sqborder hover:bg-sqbg text-sqink'}">
                      ${item.done ? '✓ Ready' : 'Mark Ready'}
                    </button>
                  </div>
                `
              )
              .join('')}
          </div>

          <div class="rounded-xl bg-sqbg border border-sqborder p-3 text-xs text-sqslate">
            <strong class="text-sqink">Live Sync:</strong> Toggling a subscriber's <em>Skip Today</em> in the Tiffin Ledger automatically deducts their box from tomorrow's prep count.
          </div>
        </div>

        <!-- 2. Prepaid Monthly Tiffin Ledger -->
        <div class="lg:col-span-7 space-y-5">
          <div class="bg-white rounded-2xl border border-sqborder p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="font-extrabold text-base text-sqink">2. Prepaid Monthly Tiffin Ledger</h3>
                <p class="text-xs text-sqslate">${activeTiffinCount} active boxes today • ${skippedCount} skipped (auto-credited to end of month)</p>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold">
                30-Day Dabba Plan
              </span>
            </div>

            <div class="space-y-2.5">
              ${p5.tiffinSubscribers
                .map(
                  (sub) => `
                    <div class="rounded-2xl border border-sqborder p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div class="space-y-0.5">
                        <div class="flex items-center gap-2">
                          <span class="font-extrabold text-sm text-sqink">${escapeHTML(sub.family)}</span>
                          <span class="px-2 py-0.5 rounded bg-sqbg border border-sqborder text-[10px] font-bold text-sqslate">${escapeHTML(sub.flat)}</span>
                        </div>
                        <div class="text-xs text-sqslate">
                          Plan: <strong>${escapeHTML(sub.plan)}</strong> • Credits Left: <strong class="text-sqblue-700">${sub.creditsRemaining} / 30</strong>
                          ${sub.skippedToday ? '<span class="ml-1.5 text-amber-700 font-bold">(+1 Credit Carried Forward)</span>' : ''}
                        </div>
                      </div>
                      <button onclick="window.nl.p5ToggleSkip('${sub.id}')" class="min-h-[42px] px-3.5 rounded-xl text-xs font-extrabold transition shrink-0 ${sub.skippedToday ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-sqink hover:bg-slate-800 text-white'}">
                        ${sub.skippedToday ? '↺ Undo Skip (Skipped)' : '⏸ Skip Today & Credit +1'}
                      </button>
                    </div>
                  `
                )
                .join('')}
            </div>
          </div>

          <!-- 3. Order-ID-Tagged Dynamic UPI Deep Link Generator -->
          <div class="bg-white rounded-2xl border border-sqborder p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="font-extrabold text-base text-sqink">3. Order-ID-Tagged Dynamic UPI Deep Link</h3>
                <p class="text-xs text-sqslate">Zero payment gateway fee • Auto-reconciles using <code>tr=${escapeHTML(selectedOrder.id)}</code></p>
              </div>
              <select aria-label="Select Order for UPI" onchange="window.nl.p5SelectUpiOrder(this.value)" class="min-h-[40px] px-3 rounded-xl border border-sqborder bg-sqbg text-xs font-extrabold text-sqink">
                ${activeOrders
                  .map(
                    (o) =>
                      `<option value="${escapeHTML(o.id)}" ${o.id === selectedOrder.id ? 'selected' : ''}>${escapeHTML(o.id)} — ${escapeHTML(formatINR(o.total))}</option>`
                  )
                  .join('')}
              </select>
            </div>

            <div class="rounded-2xl bg-sqbg border border-sqborder p-4 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>Payee UPI: <strong class="font-mono text-sqink">${escapeHTML(upiBiz.upiId || 'nammalocal@okicici')}</strong></span>
                <span>Amount: <strong class="text-emerald-700 text-sm">${escapeHTML(formatINR(selectedOrder.total))}</strong></span>
              </div>
              <div class="bg-white rounded-xl border border-sqborder p-3 font-mono text-[11px] text-sqblue-700 break-all">
                ${escapeHTML(taggedUpiUri)}
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <a href="${escapeHTML(taggedUpiUri)}" class="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center transition">
                  📲 Open GPay / PhonePe / Paytm
                </a>
                <button onclick="window.nl.p5CopyUpi('${escapeHTML(taggedUpiUri)}')" class="min-h-[44px] px-4 rounded-xl border border-sqborder bg-white hover:bg-sqbg text-xs font-bold text-sqink transition">
                  📋 Copy upi://pay Link
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
