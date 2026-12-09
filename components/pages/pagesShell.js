/**
 * 6-Page Interactive Platform Flows Shell
 * Hosts Page 1 through Page 6 with persistent tab switching and deep-linkable hash URLs (#page-1 .. #page-6).
 */

import { state } from '../../services/store.js';
import { escapeHTML } from '../../utils/sanitize.js';
import { renderPage1Onboarding } from './page1Onboarding.js';
import { renderPage2WhatsappIvr } from './page2WhatsappIvr.js';
import { renderPage3TrustProof } from './page3TrustProof.js';
import { renderPage4BatchingDrops } from './page4BatchingDrops.js';
import { renderPage5PrepLedgerUpi } from './page5PrepLedgerUpi.js';
import { renderPage6Seeding } from './page6Seeding.js';

const PAGE_TABS = [
  { num: 1, short: 'Voice & Snap Menu', icon: '🎙️' },
  { num: 2, short: 'WhatsApp & IVR', icon: '📞' },
  { num: 3, short: 'Trust & FSSAI Proof', icon: '🛡️' },
  { num: 4, short: 'Batching & Gate Drops', icon: '🍱' },
  { num: 5, short: 'Prep, Ledger & UPI', icon: '🧾' },
  { num: 6, short: 'Pin-Code Seeding', icon: '📍' },
];

export function renderWorkflowPages() {
  const active = state.activePage || 1;
  let body = '';
  if (active === 1) body = renderPage1Onboarding();
  else if (active === 2) body = renderPage2WhatsappIvr();
  else if (active === 3) body = renderPage3TrustProof();
  else if (active === 4) body = renderPage4BatchingDrops();
  else if (active === 5) body = renderPage5PrepLedgerUpi();
  else body = renderPage6Seeding();

  return `
    <div class="max-w-[1440px] mx-auto px-3 sm:px-6 py-5 space-y-5">
      <!-- Top 6-Page Switcher Bar -->
      <div class="bg-white rounded-2xl border border-sqborder p-3 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 px-1">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-sqink text-white text-[11px] font-extrabold">LocalMarket Architecture</span>
            <span class="text-xs font-bold text-sqslate">6 Core Hyperlocal Workflows</span>
          </div>
          <button onclick="window.nl.navigate('front')" class="text-xs font-extrabold text-sqblue-600 hover:underline">
            ← Back to Marketplace Directory
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          ${PAGE_TABS.map((tab) => {
            const isActive = active === tab.num;
            return `
              <button
                onclick="window.nl.openPage(${tab.num})"
                class="min-h-[48px] px-3 py-2 rounded-xl border text-left transition flex items-center gap-2 ${
                  isActive
                    ? 'bg-sqblue-600 border-sqblue-600 text-white shadow-xs'
                    : 'bg-sqbg/60 border-sqborder hover:bg-sqbg text-sqink'
                }"
              >
                <span class="text-base shrink-0" aria-hidden="true">${tab.icon}</span>
                <div class="min-w-0">
                  <div class="text-[10px] font-extrabold uppercase tracking-wide ${isActive ? 'text-blue-100' : 'text-sqslate'}">
                    Page ${tab.num}
                  </div>
                  <div class="text-xs font-extrabold truncate">${escapeHTML(tab.short)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Active Page Content -->
      ${body}

      <!-- Bottom Prev / Next Page Bar -->
      <div class="flex items-center justify-between gap-3 pt-2">
        <button
          onclick="window.nl.openPage(${Math.max(1, active - 1)})"
          ${active <= 1 ? 'disabled' : ''}
          class="min-h-[44px] px-4 rounded-xl border border-sqborder bg-white hover:bg-sqbg disabled:opacity-40 text-xs sm:text-sm font-bold text-sqink transition"
        >
          ← Previous Page
        </button>
        <span class="text-xs font-extrabold text-sqslate">Page ${active} of 6</span>
        <button
          onclick="window.nl.openPage(${Math.min(6, active + 1)})"
          ${active >= 6 ? 'disabled' : ''}
          class="min-h-[44px] px-4 rounded-xl bg-sqink hover:bg-slate-800 disabled:opacity-40 text-white text-xs sm:text-sm font-bold transition"
        >
          Next Page →
        </button>
      </div>
    </div>
  `;
}
