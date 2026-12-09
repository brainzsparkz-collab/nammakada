import { escapeHTML } from '../utils/sanitize.js';

export function renderOwnerAuth(t) {
  return `
    <div class="max-w-md mx-auto px-4 py-8 sm:py-12">
      <div class="bg-white rounded-2xl border border-sqborder p-6 sm:p-8 shadow-xs space-y-5">
        <div>
          <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sqblue-50 text-sqblue-700 text-[11px] font-bold mb-2">
            🏪 Merchant Portal
          </div>
          <h1 class="text-xl font-extrabold text-sqink">${escapeHTML(t('owner_login_title'))}</h1>
          <p class="text-xs text-sqslate mt-1">${escapeHTML(t('owner_login_sub'))}</p>
        </div>

        <!-- Instant Demo Console Access -->
        <button onclick="window.nl.loginDemo()" class="w-full min-h-[48px] px-4 rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white font-bold text-sm transition">
          ${escapeHTML(t('demo_owner_btn'))}
        </button>

        <div class="relative flex py-1 items-center">
          <div class="grow border-t border-sqborder"></div>
          <span class="shrink mx-3 text-[11px] font-bold text-sqslate uppercase">Or Sign In</span>
          <div class="grow border-t border-sqborder"></div>
        </div>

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

        <div class="pt-4 border-t border-sqborder">
          <button onclick="window.nl.openOwnerWizard()" class="w-full min-h-[46px] px-4 rounded-xl border-2 border-sqink text-sqink hover:bg-sqbg font-bold text-xs sm:text-sm transition">
            ${escapeHTML(t('new_biz_btn'))}
          </button>
        </div>
      </div>
    </div>
  `;
}
