/**
 * Page 4 — Scheduled Batching & Apartment Cluster Drops
 * Models fixed daily cutoff windows (7:30 AM, 10:30 AM, Sat 5:00 PM),
 * <1 km self-pickup with post-acceptance door-number unlock, and an
 * 8-box apartment gate cluster drop at ₹12/box.
 */

import { state } from '../../services/store.js';
import { escapeHTML } from '../../utils/sanitize.js';

const CUTOFF_WINDOWS = [
  {
    id: 'win-730',
    time: '7:30 AM',
    label: 'Morning Tiffin Batch',
    deliverySlot: '8:15 AM – 8:45 AM',
    ordersInBatch: 14,
    capacity: 20,
    status: 'Open for Pre-Orders',
  },
  {
    id: 'win-1030',
    time: '10:30 AM',
    label: 'Homestyle Lunch & Curry Batch',
    deliverySlot: '12:15 PM – 12:45 PM',
    ordersInBatch: 18,
    capacity: 20,
    status: 'Closing Soon (2 slots)',
  },
  {
    id: 'win-sat5',
    time: 'Sat 5:00 PM',
    label: 'Weekend Snacks, Sweets & Pickles Batch',
    deliverySlot: 'Sun 9:00 AM – 11:00 AM',
    ordersInBatch: 9,
    capacity: 25,
    status: 'Weekend Pre-Order',
  },
];

export function renderPage4BatchingDrops() {
  const p4 = state.pageSim.p4;
  const biz = state.businesses.find((b) => b.id === 'biz-1') || state.businesses[0];
  const publicStreet = biz ? `${biz.area} • ${biz.street}` : 'Velachery • Vijaya Nagar 2nd Main Rd';
  const privateDoor = biz ? biz.privateDoorNo : 'No. 14, Ground Floor, Vijaya Nagar 2nd Main Rd';
  const boxSlots = Array.from({ length: 8 }, (_, idx) => idx < p4.clusterBoxesFilled);

  return `
    <div class="space-y-5">
      <!-- Page Banner -->
      <div class="bg-white rounded-2xl border border-sqborder p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-extrabold uppercase tracking-wide">
            Page 4 • Batch Economics &amp; Gate Drops
          </div>
          <h2 class="text-xl sm:text-2xl font-extrabold text-sqink">Scheduled Batching &amp; Apartment Cluster Drops</h2>
          <p class="text-xs sm:text-sm text-sqslate max-w-2xl">
            On-demand 20-minute delivery destroys home-cook margins. LocalMarket batches orders into <strong>fixed daily cutoff windows (7:30 AM, 10:30 AM, Sat 5:00 PM)</strong>, offers <strong>&lt;1 km self-pickup with post-acceptance door unlock</strong>, and pools <strong>8-box apartment gate drops at ₹12/box</strong>.
          </p>
        </div>
      </div>

      <!-- 1. Fixed Daily Cutoff Windows -->
      <div class="bg-white rounded-2xl border border-sqborder p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-extrabold text-base text-sqink">1. Fixed Daily Cutoff Windows</h3>
          <span class="text-xs text-sqslate font-semibold">Select a batch window to assign incoming orders</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${CUTOFF_WINDOWS.map((w) => {
            const selected = p4.selectedCutoff === w.id;
            const pct = Math.round((w.ordersInBatch / w.capacity) * 100);
            return `
              <button onclick="window.nl.p4SelectCutoff('${w.id}')" class="text-left rounded-2xl border-2 p-4 space-y-2.5 transition ${selected ? 'border-sqblue-600 bg-sqblue-50/50' : 'border-sqborder hover:border-slate-300 bg-white'}">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2.5 py-1 rounded-lg bg-sqink text-white text-xs font-extrabold">⏰ ${escapeHTML(w.time)}</span>
                  <span class="text-[11px] font-bold ${selected ? 'text-sqblue-700' : 'text-emerald-700'}">${escapeHTML(w.status)}</span>
                </div>
                <div class="font-extrabold text-sm text-sqink">${escapeHTML(w.label)}</div>
                <div class="text-xs text-sqslate">Dispatch / Pickup: <strong>${escapeHTML(w.deliverySlot)}</strong></div>
                <div class="space-y-1">
                  <div class="flex justify-between text-[11px] font-bold text-sqslate">
                    <span>Batch Fill</span>
                    <span>${w.ordersInBatch}/${w.capacity} boxes</span>
                  </div>
                  <div class="w-full h-2 rounded-full bg-sqbg overflow-hidden">
                    <div class="h-full ${selected ? 'bg-sqblue-600' : 'bg-emerald-600'}" style="width:${pct}%"></div>
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- 2. <1 km Self-Pickup with Post-Acceptance Door-Number Unlock -->
        <div class="lg:col-span-6 bg-white rounded-2xl border border-sqborder p-5 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="font-extrabold text-base text-sqink">2. &lt;1 km Self-Pickup &amp; Privacy Door Unlock</h3>
              <p class="text-xs text-sqslate">Zero delivery fee • Exact flat/door number stays masked until owner accepts</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold">
              0.4 km away
            </span>
          </div>

          <div class="rounded-2xl border border-sqborder bg-sqbg p-4 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-sqslate">Public Directory Location</span>
              <span class="px-2 py-0.5 rounded bg-white border border-sqborder text-[11px] font-bold text-sqink">Visible to All</span>
            </div>
            <div class="text-sm font-extrabold text-sqink">📍 ${escapeHTML(publicStreet)}</div>

            <div class="border-t border-sqborder pt-3 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-sqslate">Exact Door / Flat Number</span>
                <span class="px-2 py-0.5 rounded text-[11px] font-extrabold ${p4.pickupOrderAccepted ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                  ${p4.pickupOrderAccepted ? '🔓 UNLOCKED (Accepted)' : '🔒 MASKED (Pending Acceptance)'}
                </span>
              </div>
              ${
                p4.pickupOrderAccepted
                  ? `<div class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm font-extrabold text-emerald-900">
                       🏠 ${escapeHTML(privateDoor)}
                     </div>`
                  : `<div class="rounded-xl bg-white border border-dashed border-slate-300 p-3 text-xs text-sqslate">
                       Exact door number is hidden for home-owner safety. It unlocks automatically once the owner taps <strong>Accept Order</strong>.
                     </div>`
              }
            </div>
          </div>

          <button onclick="window.nl.p4TogglePickupAccepted()" class="w-full min-h-[44px] px-4 rounded-xl ${p4.pickupOrderAccepted ? 'bg-sqink hover:bg-slate-800' : 'bg-emerald-600 hover:bg-emerald-700'} text-white text-xs sm:text-sm font-extrabold transition">
            ${p4.pickupOrderAccepted ? '🔒 Reset to Pre-Acceptance (Masked)' : '✓ Simulate Owner Accepts Order → Unlock Door No.'}
          </button>
        </div>

        <!-- 3. 8-Box Apartment Gate Cluster Drop at ₹12/box -->
        <div class="lg:col-span-6 bg-white rounded-2xl border border-sqborder p-5 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="font-extrabold text-base text-sqink">3. 8-Box Apartment Gate Cluster Drop</h3>
              <p class="text-xs text-sqslate">One runner drops 8 neighbor boxes at the security gate — <strong>₹12/box</strong> vs ₹45 solo</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-saffron-50 border border-saffron-500/30 text-saffron-700 text-xs font-extrabold">
              ₹12 / box
            </span>
          </div>

          <div class="rounded-2xl border border-sqborder bg-sqbg/60 p-4 space-y-3">
            <div class="flex items-center justify-between text-xs">
              <span class="font-extrabold text-sqink">🏢 Prestige Shantiniketan — Main Gate Drop</span>
              <span class="font-extrabold text-sqblue-700">${p4.clusterBoxesFilled} / 8 Boxes Reserved</span>
            </div>

            <!-- 8 Box Visual Grid -->
            <div class="grid grid-cols-4 gap-2">
              ${boxSlots
                .map(
                  (filled, i) => `
                    <div class="rounded-xl border p-2.5 text-center ${filled ? 'bg-emerald-600 border-emerald-700 text-white' : 'bg-white border-dashed border-slate-300 text-sqslate'}">
                      <div class="text-base">${filled ? '🍱' : '➕'}</div>
                      <div class="text-[10px] font-extrabold mt-0.5">${filled ? `Box #${i + 1}` : 'Open'}</div>
                    </div>
                  `
                )
                .join('')}
            </div>

            <div class="flex items-center justify-between text-xs text-sqslate pt-1">
              <span>Pooled Runner Payout: <strong>8 × ₹12 = ₹96</strong></span>
              <span class="text-emerald-700 font-bold">Saves ₹33/family</span>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button onclick="window.nl.p4AddClusterBox()" class="flex-1 min-h-[44px] px-4 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs sm:text-sm font-extrabold transition">
              ${p4.clusterBoxesFilled >= 8 ? '✓ 8/8 Cluster Full — Dispatch Gate Runner!' : '+ Join 8-Box Gate Drop (₹12/box)'}
            </button>
            <button onclick="window.nl.p4ResetCluster()" class="min-h-[44px] px-4 rounded-xl border border-sqborder hover:bg-sqbg text-xs font-bold text-sqink">
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}
