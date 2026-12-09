import { state } from '../services/store.js';
import { VERTICALS } from '../data/verticals.js';
import { escapeHTML } from '../utils/sanitize.js';

export function renderOwnerAuth(t) {
  const oa = state.otpAuth;
  const tab = oa.tab || 'otp';

  return `
    <div class="max-w-lg mx-auto px-4 py-8 sm:py-12">
      <div class="bg-white rounded-2xl border border-sqborder p-6 sm:p-8 shadow-xs space-y-5">
        <div>
          <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sqblue-50 text-sqblue-700 text-[11px] font-bold mb-2">
            🏪 Merchant Portal • OTP &amp; WhatsApp Signup
          </div>
          <h1 class="text-xl font-extrabold text-sqink">${escapeHTML(t('owner_login_title'))}</h1>
          <p class="text-xs text-sqslate mt-1">${escapeHTML(t('owner_login_sub'))}</p>
        </div>

        <!-- Instant Demo Console Access -->
        <button onclick="window.nl.loginDemo()" class="w-full min-h-[48px] px-4 rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white font-bold text-sm transition">
          ${escapeHTML(t('demo_owner_btn'))}
        </button>

        <!-- 3-Mode Auth Switcher -->
        <div class="grid grid-cols-3 gap-1.5 bg-sqbg p-1 rounded-xl border border-sqborder">
          <button onclick="window.nl.setOwnerAuthTab('otp')" class="min-h-[40px] px-2 rounded-lg text-xs font-extrabold transition ${tab === 'otp' ? 'bg-white text-sqink shadow-2xs' : 'text-sqslate hover:text-sqink'}">
            📱 Mobile OTP
          </button>
          <button onclick="window.nl.setOwnerAuthTab('wa_signup')" class="min-h-[40px] px-2 rounded-lg text-xs font-extrabold transition ${tab === 'wa_signup' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-sqslate hover:text-sqink'}">
            💬 WA Signup
          </button>
          <button onclick="window.nl.setOwnerAuthTab('pin')" class="min-h-[40px] px-2 rounded-lg text-xs font-extrabold transition ${tab === 'pin' ? 'bg-white text-sqink shadow-2xs' : 'text-sqslate hover:text-sqink'}">
            🔑 4-Digit PIN
          </button>
        </div>

        ${
          tab === 'otp'
            ? renderMobileOtpLogin(oa)
            : tab === 'wa_signup'
            ? renderWhatsappSignup(oa, t)
            : renderPinLogin()
        }

        <div class="pt-4 border-t border-sqborder">
          <button onclick="window.nl.openOwnerWizard()" class="w-full min-h-[46px] px-4 rounded-xl border-2 border-sqink text-sqink hover:bg-sqbg font-bold text-xs sm:text-sm transition">
            ${escapeHTML(t('new_biz_btn'))}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderMobileOtpLogin(oa) {
  return `
    <div class="space-y-4">
      <div>
        <label class="block text-xs font-bold text-sqink mb-1">10-Digit Mobile Number (+91)</label>
        <div class="flex gap-2">
          <input type="tel" id="otp-phone" maxlength="10" value="${escapeHTML(oa.phone)}" placeholder="9840123456" class="flex-1 min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
          <select id="otp-channel" class="min-h-[44px] px-2.5 rounded-xl border border-sqborder bg-sqbg text-xs font-bold">
            <option value="whatsapp" ${oa.channel === 'whatsapp' ? 'selected' : ''}>💬 WhatsApp</option>
            <option value="sms" ${oa.channel === 'sms' ? 'selected' : ''}>📩 SMS</option>
          </select>
        </div>
        <p class="text-[11px] text-sqslate mt-1">Demo registered number: <strong>9840123456</strong> (or enter a new number to sign up).</p>
      </div>

      <button type="button" onclick="window.nl.sendOwnerOtp('owner_login')" class="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold transition">
        ${oa.codeSent ? '↻ Resend 6-Digit One-Time Code' : '📲 Send 6-Digit One-Time Code'}
      </button>

      ${
        oa.codeSent
          ? `<form onsubmit="window.nl.verifyOwnerOtp(event, 'owner_login')" class="space-y-3 pt-2 border-t border-sqborder">
              ${
                oa.devOtpPreview
                  ? `<div class="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs text-amber-950 font-bold">
                       Sandbox OTP Preview: <span class="font-mono text-sm">${escapeHTML(oa.devOtpPreview)}</span>
                     </div>`
                  : ''
              }
              <div>
                <label class="block text-xs font-bold text-sqink mb-1">Enter 6-Digit Code</label>
                <input type="text" id="otp-code" required maxlength="6" placeholder="6-digit OTP" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm tracking-widest font-mono font-bold" />
              </div>
              <button type="submit" class="w-full min-h-[46px] rounded-xl bg-sqink hover:bg-slate-800 text-white font-extrabold text-sm transition">
                Verify &amp; Sign In →
              </button>
            </form>`
          : ''
      }
    </div>
  `;
}

function renderWhatsappSignup(oa, t) {
  const isVerified = Boolean(oa.verifiedToken);
  return `
    <div class="space-y-4">
      <div class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950">
        <strong>💬 Instant WhatsApp Signup:</strong> Verify your mobile with a 6-digit code (or send <code>JOIN</code> to our WhatsApp number) and launch your storefront in 30 seconds.
      </div>

      ${
        !isVerified
          ? `<div class="space-y-3">
              <div>
                <label class="block text-xs font-bold text-sqink mb-1">Your WhatsApp Mobile (+91)</label>
                <input type="tel" id="wa-su-phone" maxlength="10" placeholder="9840991122" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
              </div>
              <button type="button" onclick="window.nl.sendOwnerOtp('whatsapp_signup')" class="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">
                💬 Send WhatsApp Verification Code
              </button>
              ${
                oa.codeSent
                  ? `<form onsubmit="window.nl.verifyOwnerOtp(event, 'whatsapp_signup')" class="space-y-2.5 pt-2 border-t border-sqborder">
                      ${
                        oa.devOtpPreview
                          ? `<div class="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-950 font-bold">
                               Sandbox WhatsApp OTP: <span class="font-mono text-sm">${escapeHTML(oa.devOtpPreview)}</span>
                             </div>`
                          : ''
                      }
                      <input type="text" id="otp-code" required maxlength="6" placeholder="Enter 6-digit OTP" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm font-mono font-bold tracking-widest" />
                      <button type="submit" class="w-full min-h-[44px] rounded-xl bg-sqink text-white text-xs font-extrabold">
                        ✓ Verify WhatsApp Number
                      </button>
                    </form>`
                  : ''
              }
            </div>`
          : `<form onsubmit="window.nl.submitWhatsappSignup(event)" class="space-y-3">
              <div class="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-extrabold text-emerald-800">
                ✓ Verified +91 ${escapeHTML(oa.verifiedPhone)}
              </div>
              <input type="text" id="wa-su-biz" required placeholder="Business Name (e.g. Lakshmi's Home Tiffins)" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
              <input type="text" id="wa-su-owner" required placeholder="Your Full Name" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
              <div class="grid grid-cols-2 gap-2">
                <select id="wa-su-vertical" class="min-h-[44px] px-3 rounded-xl border border-sqborder text-xs font-bold bg-white">
                  ${VERTICALS.map((v) => `<option value="${v.id}">${v.icon} ${escapeHTML(t(v.labelKey))}</option>`).join('')}
                </select>
                <input type="password" id="wa-su-pin" required maxlength="4" value="1234" placeholder="4-Digit PIN" class="min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
              </div>
              <div class="grid grid-cols-2 gap-2">
                <input type="text" id="wa-su-city" required value="Chennai" placeholder="City" class="min-h-[44px] px-3.5 rounded-xl border border-sqborder text-xs" />
                <input type="text" id="wa-su-area" required value="Velachery" placeholder="Area / Locality" class="min-h-[44px] px-3.5 rounded-xl border border-sqborder text-xs" />
              </div>
              <button type="submit" class="w-full min-h-[46px] rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-extrabold text-sm transition">
                🚀 Complete WhatsApp Signup &amp; Go Live
              </button>
            </form>`
      }
    </div>
  `;
}

function renderPinLogin() {
  return `
    <form onsubmit="window.nl.submitOwnerLogin(event)" class="space-y-4">
      <div>
        <label class="block text-xs font-bold text-sqink mb-1">Registered Mobile Number or Email</label>
        <input type="text" id="own-id" required value="9840123456" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
        <p class="text-[11px] text-sqslate mt-1">Demo: <strong>9840123456</strong> (or meenakshi@nammalocal.in)</p>
      </div>
      <div>
        <div class="flex items-center justify-between mb-1">
          <label class="text-xs font-bold text-sqink">4-Digit Security PIN</label>
          <button type="button" onclick="window.nl.showPinResetPrompt()" class="text-[11px] font-bold text-sqblue-600 hover:underline">Forgot PIN?</button>
        </div>
        <input type="password" id="own-pin" required maxlength="4" value="1234" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm tracking-widest" />
        <p class="text-[11px] text-sqslate mt-1">Default demo PIN is <strong>1234</strong>.</p>
      </div>
      <button type="submit" class="w-full min-h-[46px] rounded-xl bg-sqink hover:bg-slate-800 text-white font-bold text-sm transition">
        Sign In to Console
      </button>
    </form>
  `;
}
