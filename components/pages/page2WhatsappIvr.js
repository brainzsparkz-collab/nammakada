/**
 * Page 2 — WhatsApp Action Cards & IVR Fallback Console
 * Demonstrates interactive WhatsApp [Accept Order] / [Out of Stock] buttons paired with
 * a 4-minute countdown and an automated Tamil/Kannada DTMF phone call simulator (Press 1 / Press 2).
 */

import { state } from '../../services/store.js';
import { escapeHTML } from '../../utils/sanitize.js';
import { formatINR } from '../../utils/format.js';

function formatMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function renderPage2WhatsappIvr() {
  const p2 = state.pageSim.p2;
  const activeOrder =
    state.orders.find((o) => o.id === p2.orderId) || state.orders[0] || null;
  const isTimerExpired = p2.countdownSeconds <= 0;
  const ivrActive = p2.ivrActive || isTimerExpired;
  const isTamil = p2.ivrLang === 'ta';

  const orderItemsText = activeOrder
    ? activeOrder.items.map((i) => `• ${i.qty}× ${i.name}`).join('\n')
    : '• 2× Ghee Pongal + Medu Vada Combo';

  const totalINR = activeOrder ? formatINR(activeOrder.total) : '₹220';
  const orderId = activeOrder ? activeOrder.id : 'ORD-4821';
  const customerName = activeOrder ? activeOrder.customerName : 'Karthik Subramanian';
  const customerArea = activeOrder ? activeOrder.customerAddress : 'Velachery 100ft Rd';

  const ivrPrompt = isTamil
    ? `வணக்கம் மீனாட்சி அம்மா! நம்மலோக்கல் புதிய ஆர்டர் ${orderId}. ${customerName} (${totalINR}) கேட்டுள்ளார். ஆர்டரை ஏற்க 1 ஐ அழுத்தவும். ஸ்டாக் இல்லை என்றால் 2 ஐ அழுத்தவும்.`
    : `ನಮಸ್ಕಾರ ಮೀನಾಕ್ಷಿ ಅಮ್ಮ! ನಮ್ಮಲೋಕಲ್ ಹೊಸ ಆರ್ಡರ್ ${orderId}. ${customerName} (${totalINR}) ಕೇಳಿದ್ದಾರೆ. ಆರ್ಡರ್ ಒಪ್ಪಿಕೊಳ್ಳಲು 1 ಒತ್ತಿರಿ. ಸ್ಟಾಕ್ ಇಲ್ಲದಿದ್ದರೆ 2 ಒತ್ತಿರಿ.`;

  const ivrPromptEn = isTamil
    ? `Tamil Voice IVR: "Vanakkam Meenakshi Amma! New LocalMarket order ${orderId} from ${customerName} for ${totalINR}. Press 1 to Accept Order. Press 2 if Out of Stock."`
    : `Kannada Voice IVR: "Namaskara Meenakshi Amma! New LocalMarket order ${orderId} from ${customerName} for ${totalINR}. Press 1 to Accept Order. Press 2 if Out of Stock."`;

  return `
    <div class="space-y-5">
      <!-- Page Banner -->
      <div class="bg-white rounded-2xl border border-sqborder p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold uppercase tracking-wide">
            Page 2 • Zero-Missed-Order Escalation
          </div>
          <h2 class="text-xl sm:text-2xl font-extrabold text-sqink">WhatsApp Action Cards &amp; IVR Fallback Console</h2>
          <p class="text-xs sm:text-sm text-sqslate max-w-2xl">
            Home cooks rarely stare at web dashboards while cooking. Incoming orders arrive as 1-tap WhatsApp Action Cards with a <strong>4-minute SLA countdown</strong>. If unanswered, LocalMarket automatically triggers a regional Tamil/Kannada DTMF phone call.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button onclick="window.nl.p2Reset()" class="min-h-[44px] px-4 rounded-xl border border-sqborder bg-white hover:bg-sqbg text-xs sm:text-sm font-bold text-sqink transition">
            ↺ Reset 4:00 SLA Demo
          </button>
          <button onclick="window.nl.p2TriggerIvrNow()" class="min-h-[44px] px-4 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs sm:text-sm font-extrabold transition">
            📞 Fast-Forward to IVR Call
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Left: WhatsApp Interactive Action Card -->
        <div class="lg:col-span-6 bg-[#ECE5DD] rounded-2xl border border-sqborder p-4 sm:p-5 space-y-4">
          <div class="flex items-center justify-between bg-[#075E54] text-white rounded-xl px-4 py-3">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-full bg-emerald-400/20 border border-white/30 flex items-center justify-center font-extrabold text-sm">
                NL
              </div>
              <div>
                <div class="text-sm font-extrabold">LocalMarket Order Bot ✓</div>
                <div class="text-[11px] text-emerald-100">Official WhatsApp Business • Instant Alerts</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-[10px] uppercase tracking-wide text-emerald-100 font-bold">IVR Fallback In</div>
              <div id="nl-p2-timer" class="font-mono text-sm font-extrabold ${p2.countdownSeconds <= 30 ? 'text-amber-300' : 'text-white'}">
                ${formatMMSS(p2.countdownSeconds)}
              </div>
            </div>
          </div>

          <!-- WhatsApp Message Bubble -->
          <div class="bg-white rounded-2xl rounded-tl-none p-4 shadow-sm border border-black/5 space-y-3 max-w-md">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                🔔 NEW ORDER ${escapeHTML(orderId)}
              </span>
              <span class="text-[11px] text-sqslate font-semibold">Just now</span>
            </div>

            <div class="text-xs sm:text-sm text-sqink space-y-1.5">
              <div><strong>Customer:</strong> ${escapeHTML(customerName)}</div>
              <div><strong>Drop / Pickup:</strong> ${escapeHTML(customerArea)}</div>
              <pre class="font-sans text-xs bg-sqbg rounded-xl p-2.5 border border-sqborder whitespace-pre-wrap">${escapeHTML(orderItemsText)}</pre>
              <div class="flex items-center justify-between pt-1">
                <span class="text-xs text-sqslate font-semibold">Total Payable (UPI)</span>
                <span class="text-base font-extrabold text-emerald-700">${escapeHTML(totalINR)}</span>
              </div>
            </div>

            <!-- Interactive WhatsApp Reply Buttons -->
            <div class="grid grid-cols-2 gap-2 pt-2 border-t border-sqborder">
              <button onclick="window.nl.p2WhatsappAction('accept')" class="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition">
                ✓ Accept Order
              </button>
              <button onclick="window.nl.p2WhatsappAction('oos')" class="min-h-[44px] px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition">
                ✕ Out of Stock
              </button>
            </div>
          </div>

          ${
            p2.resolution
              ? `
                <div class="rounded-xl p-3.5 text-xs font-bold ${p2.resolution.type === 'accepted' ? 'bg-emerald-700 text-white' : 'bg-red-700 text-white'}">
                  ${escapeHTML(p2.resolution.message)}
                </div>
              `
              : `
                <div class="flex items-center justify-between bg-white/80 rounded-xl px-3.5 py-2.5 text-xs text-sqslate border border-black/5">
                  <span>4-minute WhatsApp SLA countdown running</span>
                  <button onclick="window.nl.p2ToggleCountdown()" class="font-extrabold text-sqblue-700 hover:underline">
                    ${p2.countdownRunning ? 'Pause Timer' : 'Resume Timer'}
                  </button>
                </div>
              `
          }
        </div>

        <!-- Right: Automated Tamil/Kannada DTMF Phone Call Simulator -->
        <div class="lg:col-span-6 bg-sqink text-white rounded-2xl border border-slate-800 p-5 space-y-4 shadow-md">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="text-[11px] uppercase tracking-wider font-extrabold text-amber-400">
                Automated IVR Fallback Simulator
              </div>
              <h3 class="text-base sm:text-lg font-extrabold">
                ${ivrActive ? '📞 Incoming Automated Call — Ringing...' : '⏳ Standby (Triggers at 00:00)'}
              </h3>
            </div>
            <div class="flex items-center gap-1.5 bg-slate-800 p-1 rounded-xl">
              <button onclick="window.nl.p2SetIvrLang('ta')" class="min-h-[38px] px-3 rounded-lg text-xs font-bold transition ${isTamil ? 'bg-saffron-600 text-white' : 'text-slate-300 hover:text-white'}">
                தமிழ் (Tamil)
              </button>
              <button onclick="window.nl.p2SetIvrLang('kn')" class="min-h-[38px] px-3 rounded-lg text-xs font-bold transition ${!isTamil ? 'bg-saffron-600 text-white' : 'text-slate-300 hover:text-white'}">
                ಕನ್ನಡ (Kannada)
              </button>
            </div>
          </div>

          <!-- Voice Script Card -->
          <div class="rounded-2xl bg-slate-800/90 border border-slate-700 p-4 space-y-2">
            <div class="flex items-center justify-between text-[11px] text-slate-300">
              <span>🔊 Regional TTS Voice Prompt</span>
              <span class="px-2 py-0.5 rounded-full ${ivrActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'} font-bold">
                ${ivrActive ? 'LIVE CALL' : 'STANDBY'}
              </span>
            </div>
            <p class="text-sm font-bold text-amber-200 leading-relaxed">
              "${escapeHTML(ivrPrompt)}"
            </p>
            <p class="text-xs text-slate-400 leading-relaxed">
              ${escapeHTML(ivrPromptEn)}
            </p>
          </div>

          <!-- DTMF Keypad (Press 1 / Press 2) -->
          <div class="space-y-2.5">
            <div class="text-xs font-bold text-slate-300">Simulate Seller Keypad Press (DTMF):</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button onclick="window.nl.p2PressDtmf('1')" class="min-h-[54px] px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-left flex items-center gap-3 transition shadow-sm">
                <span class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center font-extrabold text-base">1</span>
                <div>
                  <div class="text-xs sm:text-sm font-extrabold">Press 1 — Accept Order</div>
                  <div class="text-[11px] text-emerald-100">${isTamil ? 'ஆர்டரை ஏற்கவும்' : 'ಆರ್ಡರ್ ಒಪ್ಪಿಕೊಳ್ಳಿ'}</div>
                </div>
              </button>
              <button onclick="window.nl.p2PressDtmf('2')" class="min-h-[54px] px-4 rounded-2xl bg-red-600 hover:bg-red-500 text-white text-left flex items-center gap-3 transition shadow-sm">
                <span class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center font-extrabold text-base">2</span>
                <div>
                  <div class="text-xs sm:text-sm font-extrabold">Press 2 — Out of Stock</div>
                  <div class="text-[11px] text-red-100">${isTamil ? 'ஸ்டாக் இல்லை' : 'ಸ್ಟಾಕ್ ಇಲ್ಲ'}</div>
                </div>
              </button>
            </div>
          </div>

          <!-- Call Log -->
          <div class="rounded-xl bg-slate-900 border border-slate-800 p-3 text-xs text-slate-300 space-y-1">
            <div class="font-bold text-slate-200">Escalation Audit Log:</div>
            ${p2.logs.map((l) => `<div class="text-[11px] text-slate-400">• ${escapeHTML(l)}</div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}
