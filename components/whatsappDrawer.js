/**
 * Live WhatsApp Notification Drawer & Webhook Simulator
 * Shows real-time simulated WhatsApp utility messages (₹0.115/msg) for Owner and Customer,
 * interactive [Accept Order] / [Mark Sold Out] buttons, dynamic upi://pay links,
 * and zero-cost Personal WhatsApp (wa.me) fallback links.
 */

import { state } from '../services/store.js';
import { escapeHTML } from '../utils/sanitize.js';
import { formatTimeAgo } from '../utils/format.js';

export function renderWhatsAppDrawer() {
  if (!state.waFeedOpen) return '';

  const filter = state.waFeedFilter || 'all';
  const messages = state.waFeed.filter((m) => {
    if (filter === 'owner') return m.recipientRole === 'owner';
    if (filter === 'customer') return m.recipientRole === 'customer';
    return true;
  });

  const totalCost = state.waFeed.reduce((sum, m) => sum + Number(m.costInr || 0.115), 0);

  return `
    <div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end" onclick="if(event.target===this) window.nl.closeWaFeed()">
      <div class="bg-[#ECE5DD] w-full max-w-lg h-full flex flex-col shadow-2xl border-l border-sqborder overflow-hidden">
        <!-- Top WhatsApp Bar -->
        <div class="bg-[#075E54] text-white px-5 py-3.5 flex items-center justify-between gap-3">
          <div>
            <div class="font-extrabold text-base flex items-center gap-2">
              <span>💬</span>
              <span>Live WhatsApp Feed</span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 text-[10px] font-bold">
                ${state.waFeed.length} msgs
              </span>
            </div>
            <div class="text-[11px] text-emerald-100">
              Utility Webhook Simulator • Est. API Cost: ₹${totalCost.toFixed(3)} (₹0.115/msg)
            </div>
          </div>
          <button onclick="window.nl.closeWaFeed()" class="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 font-bold text-white">✕</button>
        </div>

        <!-- Filter Tabs + Meta Cloud API Status -->
        <div class="bg-white border-b border-sqborder px-4 py-2.5 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span class="px-2 py-0.5 rounded-full font-extrabold ${state.wabaStatus?.configured ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              ${state.wabaStatus?.configured ? '● Live Meta Cloud API Connected' : '● Sandbox Webhook Simulator (Set WABA_* env vars for Live)'}
            </span>
            <button onclick="window.nl.simulateInboundWebhook()" class="px-2.5 py-1 rounded-lg bg-sqink text-white font-bold hover:bg-slate-800 transition">
              🧪 Test Webhook (JOIN)
            </button>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="window.nl.setWaFilter('all')" class="min-h-[36px] px-3 rounded-full text-xs font-bold transition ${filter === 'all' ? 'bg-[#075E54] text-white' : 'bg-sqbg text-sqink'}">
              All (${state.waFeed.length})
            </button>
            <button onclick="window.nl.setWaFilter('owner')" class="min-h-[36px] px-3 rounded-full text-xs font-bold transition ${filter === 'owner' ? 'bg-[#075E54] text-white' : 'bg-sqbg text-sqink'}">
              🏪 Owner Alerts (${state.waFeed.filter((m) => m.recipientRole === 'owner').length})
            </button>
            <button onclick="window.nl.setWaFilter('customer')" class="min-h-[36px] px-3 rounded-full text-xs font-bold transition ${filter === 'customer' ? 'bg-[#075E54] text-white' : 'bg-sqbg text-sqink'}">
              👤 Customer Updates (${state.waFeed.filter((m) => m.recipientRole === 'customer').length})
            </button>
          </div>
        </div>

        <!-- Message Stream -->
        <div class="flex-1 overflow-y-auto p-4 space-y-3.5">
          ${
            messages.length === 0
              ? `<div class="bg-white rounded-2xl p-6 text-center text-xs text-sqslate font-semibold">No WhatsApp messages in this filter yet. Place an order or update an order status to see live webhooks!</div>`
              : messages
                  .map(
                    (m) => `
                <div class="bg-white rounded-2xl ${m.recipientRole === 'owner' ? 'rounded-tl-none border-l-4 border-l-saffron-600' : 'rounded-tr-none border-l-4 border-l-emerald-600'} p-4 shadow-xs border border-black/5 space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="px-2 py-0.5 rounded bg-sqbg border border-sqborder text-[10px] font-extrabold text-sqink">
                      ${m.recipientRole === 'owner' ? '🏪 TO OWNER' : '👤 TO CUSTOMER'} • ${escapeHTML(m.templateType)}
                    </span>
                    <span class="text-[10px] font-semibold text-sqslate">${formatTimeAgo(m.createdAt)}</span>
                  </div>

                  <div class="text-xs font-extrabold text-sqink">
                    ${escapeHTML(m.recipientLabel)} <span class="font-normal text-sqslate">(+91 ${escapeHTML(m.phone)})</span>
                  </div>

                  <pre class="font-sans text-xs text-sqink bg-[#F7F8FA] rounded-xl p-3 border border-sqborder whitespace-pre-wrap leading-relaxed">${escapeHTML(m.text)}</pre>

                  ${
                    m.showActionButtons
                      ? `<div class="grid grid-cols-2 gap-2 pt-1">
                          <button onclick="window.nl.actWaOrder('${m.id}', 'accept')" class="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition">
                            ✓ Accept Order
                          </button>
                          <button onclick="window.nl.actWaOrder('${m.id}', 'sold_out')" class="min-h-[44px] px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-extrabold transition">
                            ✕ Mark Sold Out
                          </button>
                        </div>`
                      : m.actionTaken
                      ? `<div class="rounded-xl px-3 py-2 text-xs font-extrabold ${m.actionTaken === 'accepted' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}">
                          ${m.actionTaken === 'accepted' ? '✓ Accepted via WhatsApp — Door No. unlocked & customer notified!' : '✕ Marked Sold Out via WhatsApp — Customer notified!'}
                        </div>`
                      : ''
                  }

                  <div class="flex flex-wrap items-center gap-2 pt-1 border-t border-sqborder">
                    ${
                      m.upiLink
                        ? `<a href="${escapeHTML(m.upiLink)}" class="min-h-[38px] px-3 rounded-xl bg-sqink text-white text-[11px] font-extrabold flex items-center gap-1">
                            💳 Pay via UPI
                          </a>`
                        : ''
                    }
                    <a href="${escapeHTML(m.waMeLink)}" target="_blank" rel="noopener noreferrer" class="min-h-[38px] px-3 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                      📲 Share via Personal WhatsApp (wa.me)
                    </a>
                  </div>
                </div>
              `
                  )
                  .join('')
          }
        </div>
      </div>
    </div>
  `;
}
