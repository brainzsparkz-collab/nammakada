import { getCartTotal, getPublicBusinessById, state } from '../services/store.js';
import { isFoodVertical } from '../data/verticals.js';
import { formatINR } from '../utils/format.js';
import { escapeHTML } from '../utils/sanitize.js';
import { buildCustomerOrderWhatsAppText, buildUpiDeepLink, buildWhatsAppLink } from '../utils/whatsapp.js';

export function renderCheckoutDrawer(t) {
  if (!state.checkoutOpen) return '';
  const biz = state.cartBizId ? getPublicBusinessById(state.cartBizId) : null;
  const total = getCartTotal();
  const lastOrder = state.lastPlacedOrder;
  const lastBiz = lastOrder ? getPublicBusinessById(lastOrder.bizId) : null;

  return `
    <div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end" onclick="if(event.target===this) window.nl.closeCheckout()">
      <div class="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl border-l border-sqborder overflow-hidden">
        <!-- Header -->
        <div class="px-5 py-3.5 border-b border-sqborder flex items-center justify-between">
          <div class="font-extrabold text-base text-sqink">🧺 ${escapeHTML(t('cart_title'))}</div>
          <button onclick="window.nl.closeCheckout()" class="min-w-[44px] min-h-[44px] rounded-xl hover:bg-sqbg font-bold text-sqink">✕</button>
        </div>

        <div class="flex-1 overflow-y-auto p-5 space-y-5 bg-sqbg/40">
          ${
            lastOrder && state.cart.length === 0
              ? renderPostOrderSummary(lastOrder, lastBiz, t)
              : state.cart.length === 0
              ? `<div class="bg-white rounded-2xl border border-sqborder p-8 text-center space-y-3">
                  <div class="text-3xl">🧺</div>
                  <p class="text-sm text-sqslate font-medium">${escapeHTML(t('cart_empty'))}</p>
                </div>`
              : `
                <!-- Store Pill -->
                ${
                  biz
                    ? `<div class="bg-white rounded-xl border border-sqborder px-4 py-3 flex items-center justify-between">
                        <div>
                          <div class="text-xs font-extrabold text-sqink">${escapeHTML(biz.name)}</div>
                          <div class="text-[11px] text-sqslate">${escapeHTML(biz.area)} • ${escapeHTML(biz.street)}</div>
                        </div>
                        <button onclick="window.nl.openStore('${biz.id}')" class="text-xs font-bold text-sqblue-600 hover:underline">+ Add more</button>
                      </div>`
                    : ''
                }

                <!-- Cart Items -->
                <div class="bg-white rounded-2xl border border-sqborder divide-y divide-sqborder">
                  ${state.cart
                    .map(
                      (it) => `
                    <div class="p-4 flex items-center justify-between gap-3">
                      <div class="min-w-0 flex-1">
                        <div class="font-bold text-sm text-sqink">${escapeHTML(it.name)}</div>
                        <div class="text-xs text-sqslate">${formatINR(it.price)} × ${it.qty} = <strong class="text-sqink">${formatINR(it.price * it.qty)}</strong></div>
                        ${it.note ? `<div class="text-[11px] text-sqblue-700 mt-0.5">Note: ${escapeHTML(it.note)}</div>` : ''}
                      </div>
                      <div class="flex items-center border border-sqborder rounded-xl overflow-hidden">
                        <button onclick="window.nl.updateCartQty('${it.itemId}', -1)" class="min-w-[36px] min-h-[38px] font-bold hover:bg-sqbg">−</button>
                        <span class="px-2.5 text-xs font-extrabold">${it.qty}</span>
                        <button onclick="window.nl.updateCartQty('${it.itemId}', 1)" class="min-w-[36px] min-h-[38px] font-bold hover:bg-sqbg">+</button>
                      </div>
                    </div>`
                    )
                    .join('')}
                  <div class="p-4 flex items-center justify-between bg-sqbg/60">
                    <span class="font-bold text-sm text-sqink">${escapeHTML(t('total'))}</span>
                    <span class="font-extrabold text-lg text-sqink">${formatINR(total)}</span>
                  </div>
                </div>

                <!-- Frictionless Checkout Form -->
                <form onsubmit="window.nl.submitCheckout(event)" class="bg-white rounded-2xl border border-sqborder p-5 space-y-4">
                  <div class="font-extrabold text-sm text-sqink">${escapeHTML(t('checkout_title'))}</div>

                  <div>
                    <label class="block text-xs font-bold text-sqink mb-1">${escapeHTML(t('lbl_name'))}</label>
                    <input type="text" id="chk-name" required placeholder="e.g. Karthik Rajan" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-sqink mb-1">${escapeHTML(t('lbl_phone'))}</label>
                    <div class="flex gap-2">
                      <input type="tel" id="chk-phone" required maxlength="10" pattern="[6-9][0-9]{9}" placeholder="9840123456 (try 9840551122)" oninput="window.nl.onCheckoutPhoneInput(this.value)" class="flex-1 min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                      <button type="button" onclick="window.nl.sendCheckoutOtp()" class="min-h-[44px] px-3 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-extrabold shrink-0 transition">
                        ${state.checkoutOtp.verified ? '✓ OTP Verified' : state.checkoutOtp.codeSent ? '↻ Resend OTP' : '📲 Send OTP'}
                      </button>
                    </div>
                    <p class="text-[11px] text-sqslate mt-1">10-digit Indian mobile starting with 6–9 (recalls your saved preferences &amp; tracks orders).</p>
                    ${
                      state.checkoutOtp.codeSent && !state.checkoutOtp.verified
                        ? `<div class="mt-2 rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2">
                            ${
                              state.checkoutOtp.devOtpPreview
                                ? `<div class="text-[11px] font-bold text-amber-950">Sandbox OTP Preview: <span class="font-mono text-xs">${escapeHTML(state.checkoutOtp.devOtpPreview)}</span></div>`
                                : ''
                            }
                            <div class="flex gap-2">
                              <input type="text" id="chk-otp-code" maxlength="6" placeholder="6-digit OTP" class="flex-1 min-h-[38px] px-3 rounded-lg border border-sqborder bg-white text-xs font-mono font-bold tracking-widest" />
                              <button type="button" onclick="window.nl.verifyCheckoutOtp()" class="min-h-[38px] px-3 rounded-lg bg-sqink text-white text-xs font-extrabold">
                                Verify Code
                              </button>
                            </div>
                          </div>`
                        : ''
                    }
                  </div>

                  <!-- Customer Memory Card (Food Preferences or Tailoring Measurements) -->
                  <div id="chk-memory-box" class="rounded-xl bg-sqbg border border-sqborder p-3.5 space-y-2.5">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-extrabold text-sqink">🧠 Customer Memory Card</span>
                      <span id="chk-memory-badge" class="text-[10px] font-bold text-sqblue-700 bg-sqblue-50 px-2 py-0.5 rounded-full">Auto-saved by mobile</span>
                    </div>
                    ${
                      biz && biz.vertical === 'tailoring'
                        ? `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <input type="text" id="chk-mem-bust" value="${escapeHTML(state.checkoutMemoryDraft.bust || '')}" placeholder='Bust (e.g. 36")' class="min-h-[38px] px-2.5 rounded-lg border border-sqborder bg-white text-xs" />
                            <input type="text" id="chk-mem-waist" value="${escapeHTML(state.checkoutMemoryDraft.waist || '')}" placeholder='Waist (e.g. 30")' class="min-h-[38px] px-2.5 rounded-lg border border-sqborder bg-white text-xs" />
                            <input type="text" id="chk-mem-shoulder" value="${escapeHTML(state.checkoutMemoryDraft.shoulder || '')}" placeholder='Shoulder (14.5")' class="min-h-[38px] px-2.5 rounded-lg border border-sqborder bg-white text-xs" />
                            <input type="text" id="chk-mem-sleeve" value="${escapeHTML(state.checkoutMemoryDraft.sleeve || '')}" placeholder='Sleeve (10")' class="min-h-[38px] px-2.5 rounded-lg border border-sqborder bg-white text-xs" />
                          </div>`
                        : isFoodVertical(biz?.vertical || 'kitchen')
                        ? `<div class="grid grid-cols-2 gap-2">
                            <select id="chk-mem-spice" class="min-h-[38px] px-2.5 rounded-lg border border-sqborder bg-white text-xs font-semibold">
                              <option value="Mild" ${state.checkoutMemoryDraft.spicePref === 'Mild' ? 'selected' : ''}>🌶️ Mild Spice</option>
                              <option value="Medium" ${state.checkoutMemoryDraft.spicePref === 'Medium' ? 'selected' : ''}>🌶️ Medium Spice</option>
                              <option value="Spicy" ${state.checkoutMemoryDraft.spicePref === 'Spicy' ? 'selected' : ''}>🌶️ Spicy</option>
                            </select>
                            <select id="chk-mem-oil" class="min-h-[38px] px-2.5 rounded-lg border border-sqborder bg-white text-xs font-semibold">
                              <option value="Less Oil" ${state.checkoutMemoryDraft.oilPref === 'Less Oil' ? 'selected' : ''}>💧 Less Oil</option>
                              <option value="Normal" ${state.checkoutMemoryDraft.oilPref === 'Normal' ? 'selected' : ''}>💧 Normal Oil</option>
                            </select>
                          </div>
                          <div class="flex flex-wrap gap-2 pt-1">
                            ${['No Peanuts', 'Jain / No Onion-Garlic', 'No Dairy']
                              .map(
                                (tag) => `
                              <label class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-sqborder text-[11px] font-semibold cursor-pointer">
                                <input type="checkbox" name="chk-mem-allergy" value="${tag}" ${state.checkoutMemoryDraft.allergyTags?.includes(tag) ? 'checked' : ''} />
                                <span>${tag}</span>
                              </label>`
                              )
                              .join('')}
                          </div>`
                        : `<div class="text-[11px] text-sqslate">Repeat neighborhood preferences will be remembered for this mobile number.</div>`
                    }
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-sqink mb-1">${escapeHTML(t('lbl_mode'))}</label>
                    <div class="grid grid-cols-2 gap-2.5">
                      <label class="flex items-center gap-2 p-3 rounded-xl border border-sqborder cursor-pointer has-[:checked]:border-sqblue-600 has-[:checked]:bg-sqblue-50">
                        <input type="radio" name="chk-mode" value="pickup" checked onchange="document.getElementById('chk-addr-wrap').classList.add('hidden')" />
                        <span class="text-xs font-bold text-sqink">${escapeHTML(t('mode_pickup'))}</span>
                      </label>
                      <label class="flex items-center gap-2 p-3 rounded-xl border border-sqborder cursor-pointer has-[:checked]:border-sqblue-600 has-[:checked]:bg-sqblue-50">
                        <input type="radio" name="chk-mode" value="delivery" onchange="document.getElementById('chk-addr-wrap').classList.remove('hidden')" />
                        <span class="text-xs font-bold text-sqink">${escapeHTML(t('mode_delivery'))}</span>
                      </label>
                    </div>
                  </div>

                  <div id="chk-addr-wrap" class="hidden">
                    <label class="block text-xs font-bold text-sqink mb-1">${escapeHTML(t('lbl_address'))}</label>
                    <input type="text" id="chk-address" placeholder="e.g. Flat 4B, Lotus Enclave, 3rd Street" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                  </div>

                  <!-- CSS-Hidden Honeypot Input (anti-crawler) -->
                  <div class="hidden" aria-hidden="true">
                    <label for="chk-company-website">Company Website</label>
                    <input type="text" id="chk-company-website" name="company_website" tabindex="-1" autocomplete="off" value="" />
                  </div>

                  <!-- WhatsApp Opt-In Toggle (Checked by default) -->
                  <label class="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 cursor-pointer">
                    <div class="flex items-center gap-2.5">
                      <input type="checkbox" id="chk-wa-optin" checked class="w-4 h-4 accent-emerald-600" />
                      <div>
                        <div class="text-xs font-extrabold text-emerald-950">Send live order updates on WhatsApp (+91)</div>
                        <div class="text-[11px] text-emerald-800">Instant door-number unlock &amp; UPI payment link</div>
                      </div>
                    </div>
                    <span class="text-base">💬</span>
                  </label>

                  <!-- Simulated Cloudflare Turnstile Verification Badge -->
                  <div class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-sqbg border border-sqborder">
                    <label class="flex items-center gap-2.5 cursor-pointer">
                      <input type="checkbox" id="chk-turnstile-check" ${state.turnstileVerified ? 'checked' : ''} onchange="window.nl.toggleTurnstile(this.checked)" class="w-4 h-4 accent-emerald-600" />
                      <span class="text-xs font-bold text-sqink">Verify you are human</span>
                    </label>
                    <div class="flex items-center gap-1.5 text-[10px] font-extrabold text-sqslate">
                      <span class="px-2 py-0.5 rounded bg-white border border-sqborder text-emerald-700">
                        ${state.turnstileVerified ? '✓ Cloudflare Turnstile' : '⏳ Pending'}
                      </span>
                    </div>
                  </div>

                  <button type="submit" class="w-full min-h-[48px] rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white font-extrabold text-sm transition">
                    ${escapeHTML(t('place_order_btn'))} • ${formatINR(total)}
                  </button>
                </form>
              `
          }
        </div>
      </div>
    </div>
  `;
}

function renderPostOrderSummary(order, biz, t) {
  const isPendingHandshake = order.status === 'pending_verification';
  const buyerWaUrl =
    order.buyerWhatsappUrl ||
    `https://wa.me/919000000000?text=${encodeURIComponent(
      `Hi LocalMarket, confirming Order #${order.id} (Ref:${order.refSig || 'VERIFIED'}) for ${biz?.name || order.bizId}.`
    )}`;
  const upiLink = biz?.upiId ? buildUpiDeepLink(biz.upiId, biz.name, order.total, order.id) : '#';

  return `
    <div class="bg-white rounded-2xl border ${isPendingHandshake ? 'border-amber-300' : 'border-emerald-200'} p-5 space-y-4">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl ${isPendingHandshake ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'} flex items-center justify-center text-xl font-bold">
          ${isPendingHandshake ? '⏳' : '✓'}
        </div>
        <div>
          <div class="text-xs font-extrabold ${isPendingHandshake ? 'text-amber-800' : 'text-emerald-700'} uppercase">
            ${isPendingHandshake ? 'Pending Verification • Buyer Handshake' : 'Order Verified & Sent to Owner!'}
          </div>
          <div class="text-xl font-extrabold text-sqink">${escapeHTML(order.id)}</div>
        </div>
      </div>

      ${
        isPendingHandshake
          ? `<div class="rounded-xl bg-amber-50 border border-amber-200 p-3.5 space-y-2.5 text-xs text-amber-950">
              <div class="font-extrabold">Anti-Spam Guardrail: Confirm from your WhatsApp</div>
              <p class="leading-relaxed">
                To protect home kitchens from automated bot spam, the owner is <strong>not alerted</strong> until you send the signed confirmation message (<code>Ref:${escapeHTML(order.refSig || 'verified')}</code>) to LocalMarket's central WhatsApp.
              </p>
              <a href="${escapeHTML(buyerWaUrl)}" target="_blank" rel="noopener noreferrer" onclick="window.nl.confirmBuyerWa('${order.id}')" class="w-full min-h-[46px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition">
                <span>💬</span>
                <span>Confirm via Your WhatsApp</span>
              </a>
              <button onclick="window.nl.confirmBuyerWa('${order.id}')" class="w-full min-h-[40px] px-4 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-amber-950 text-xs font-bold transition">
                ✓ Simulate Buyer WhatsApp Sent (Notify Owner Now)
              </button>
            </div>`
          : `<p class="text-xs text-sqslate">
              Your verified order for <strong>${formatINR(order.total)}</strong> has been dispatched to <strong>${escapeHTML(biz?.name || 'the owner')}</strong>. Direct owner contact &amp; door number unlock once accepted.
            </p>`
      }

      <!-- Pay via UPI / Live WhatsApp Feed Card -->
      <div class="bg-sqbg rounded-2xl border border-sqborder p-4 space-y-3">
        <div class="font-extrabold text-xs text-sqink">${escapeHTML(t('pay_upi_title'))}</div>
        ${
          biz?.upiId
            ? `<div class="flex items-center justify-between gap-2 bg-white rounded-xl border border-sqborder px-3 py-2.5">
                <div>
                  <div class="text-[10px] font-bold text-sqslate uppercase">Owner UPI ID</div>
                  <div class="font-mono text-xs font-bold text-sqink">${escapeHTML(biz.upiId)}</div>
                </div>
                <div class="flex items-center gap-1.5">
                  <button onclick="window.nl.copyText('${escapeHTML(biz.upiId)}')" class="min-h-[36px] px-3 rounded-lg border border-sqborder text-xs font-bold hover:bg-sqbg">${escapeHTML(t('upi_copy'))}</button>
                  <a href="${upiLink}" class="min-h-[36px] px-3 rounded-lg bg-sqink text-white text-xs font-bold flex items-center">Pay UPI</a>
                </div>
              </div>`
            : ''
        }

        <button onclick="window.nl.openWaFeed()" class="w-full min-h-[42px] px-4 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-extrabold flex items-center justify-center gap-2 transition">
          <span>🔔</span>
          <span>Open Live WhatsApp Feed Simulator (${state.waFeed.length})</span>
        </button>
      </div>

      <button onclick="window.nl.trackPlacedOrder('${order.id}', '${order.customerPhone}')" class="w-full min-h-[44px] rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white text-xs font-bold">
        Track Live Order Status →
      </button>
    </div>
  `;
}
