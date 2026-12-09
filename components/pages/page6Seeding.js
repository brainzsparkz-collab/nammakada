/**
 * Page 6 — Pin-Code & Apartment-Cluster Liquidity Seeding
 * Enforces a 15-seller minimum density threshold inside a 2 km residential pocket
 * before unlocking adjacent neighborhoods.
 */

import { state } from '../../services/store.js';
import { escapeHTML } from '../../utils/sanitize.js';

const THRESHOLD = 15;

export function renderPage6Seeding() {
  const pockets = state.pageSim.p6.pockets;
  const selectedId = state.pageSim.p6.selectedPocketId;
  const activePocket = pockets.find((p) => p.id === selectedId) || pockets[0];
  const isUnlocked = activePocket.sellersCount >= THRESHOLD;
  const remaining = Math.max(0, THRESHOLD - activePocket.sellersCount);
  const pct = Math.min(100, Math.round((activePocket.sellersCount / THRESHOLD) * 100));

  return `
    <div class="space-y-5">
      <!-- Page Banner -->
      <div class="bg-white rounded-2xl border border-sqborder p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sqink text-white text-[11px] font-extrabold uppercase tracking-wide">
            Page 6 • Hyperlocal Density Guardrail
          </div>
          <h2 class="text-xl sm:text-2xl font-extrabold text-sqink">Pin-Code &amp; Apartment-Cluster Liquidity Seeding</h2>
          <p class="text-xs sm:text-sm text-sqslate max-w-2xl">
            Spreading thin across a whole city kills repeat liquidity. LocalMarket enforces a <strong>15-seller minimum density threshold inside a 2 km residential pocket</strong> before unlocking adjacent neighborhoods.
          </p>
        </div>
        <button onclick="window.nl.p6Reset()" class="min-h-[44px] px-4 rounded-xl border border-sqborder bg-white hover:bg-sqbg text-xs sm:text-sm font-bold text-sqink shrink-0">
          ↺ Reset Seeding Demo
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Left: Pin-Code / 2 km Pocket Selector -->
        <div class="lg:col-span-5 bg-white rounded-2xl border border-sqborder p-5 space-y-3">
          <h3 class="font-extrabold text-base text-sqink">2 km Residential Pockets</h3>
          <div class="space-y-2.5">
            ${pockets
              .map((p) => {
                const unlocked = p.sellersCount >= THRESHOLD;
                const selected = p.id === activePocket.id;
                return `
                  <button onclick="window.nl.p6SelectPocket('${p.id}')" class="w-full text-left rounded-2xl border-2 p-3.5 space-y-2 transition ${selected ? 'border-sqblue-600 bg-sqblue-50/40' : 'border-sqborder hover:border-slate-300 bg-white'}">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-sqink text-white">PIN ${escapeHTML(p.pincode)}</span>
                      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${unlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                        ${unlocked ? '🔓 UNLOCKED' : `🔒 SEEDING (${p.sellersCount}/${THRESHOLD})`}
                      </span>
                    </div>
                    <div class="font-extrabold text-sm text-sqink">${escapeHTML(p.name)}</div>
                    <div class="text-xs text-sqslate">${escapeHTML(p.city)} • ${escapeHTML(p.clusters)}</div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        <!-- Right: Selected 2 km Pocket Density & Adjacent Unlock Gate -->
        <div class="lg:col-span-7 bg-white rounded-2xl border border-sqborder p-5 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="text-xs font-bold text-sqblue-700 uppercase">2 km Radius Pocket • PIN ${escapeHTML(activePocket.pincode)}</div>
              <h3 class="text-lg font-extrabold text-sqink">${escapeHTML(activePocket.name)}</h3>
            </div>
            <div class="text-right">
              <div class="text-2xl font-extrabold ${isUnlocked ? 'text-emerald-700' : 'text-saffron-600'}">
                ${activePocket.sellersCount} / ${THRESHOLD}
              </div>
              <div class="text-[11px] font-bold text-sqslate">Verified Active Sellers</div>
            </div>
          </div>

          <!-- Density Threshold Progress Bar -->
          <div class="rounded-2xl bg-sqbg border border-sqborder p-4 space-y-2.5">
            <div class="flex items-center justify-between text-xs font-bold">
              <span class="text-sqink">Minimum Density Gate (${THRESHOLD} sellers within 2 km)</span>
              <span class="${isUnlocked ? 'text-emerald-700' : 'text-amber-800'}">
                ${isUnlocked ? 'Threshold Met! Adjacent Expansion Active' : `${remaining} more seller${remaining === 1 ? '' : 's'} needed`}
              </span>
            </div>
            <div class="w-full h-3.5 rounded-full bg-white border border-sqborder overflow-hidden">
              <div class="h-full transition-all ${isUnlocked ? 'bg-emerald-600' : 'bg-saffron-600'}" style="width:${pct}%"></div>
            </div>
            <div class="flex flex-wrap gap-2 pt-1">
              <button onclick="window.nl.p6OnboardSeller('${activePocket.id}')" class="min-h-[44px] px-4 rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white text-xs sm:text-sm font-extrabold transition">
                + Onboard 1 Verified Seller to ${escapeHTML(activePocket.pincode)}
              </button>
            </div>
          </div>

          <!-- Adjacent Neighborhoods Lock / Unlock State -->
          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <h4 class="font-extrabold text-sm text-sqink">Adjacent Neighborhood Expansion Gate</h4>
              <span class="text-xs font-extrabold ${isUnlocked ? 'text-emerald-700' : 'text-red-700'}">
                ${isUnlocked ? '✓ Adjacent Pockets Unlocked' : '⛔ Blocked Until 15/15 Sellers'}
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${activePocket.adjacent
                .map(
                  (adj) => `
                    <div class="rounded-2xl border p-4 space-y-1.5 ${isUnlocked ? 'border-emerald-300 bg-emerald-50/40' : 'border-dashed border-slate-300 bg-slate-50 opacity-80'}">
                      <div class="flex items-center justify-between">
                        <span class="font-mono text-xs font-extrabold text-sqink">PIN ${escapeHTML(adj.pincode)}</span>
                        <span class="text-xs font-extrabold ${isUnlocked ? 'text-emerald-700' : 'text-sqslate'}">
                          ${isUnlocked ? '🔓 Open for Seeding' : '🔒 Locked'}
                        </span>
                      </div>
                      <div class="font-bold text-sm text-sqink">${escapeHTML(adj.name)}</div>
                      <div class="text-[11px] text-sqslate">${escapeHTML(adj.distance)} from ${escapeHTML(activePocket.pincode)}</div>
                    </div>
                  `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
