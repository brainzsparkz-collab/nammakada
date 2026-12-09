/**
 * Page 3 — Micro-Community Trust & Kitchen Proof Storefront
 * Replaces anonymous star ratings with apartment-specific social proof
 * ("Ordered 18 times by residents in Prestige Shantiniketan"), an interactive
 * 10-second kitchen hygiene walkthrough video modal, and a 1-click ₹100/yr
 * FSSAI Basic Registration wizard.
 */

import { state } from '../../services/store.js';
import { escapeHTML } from '../../utils/sanitize.js';

const COMMUNITY_PROOFS = [
  {
    apartment: 'Prestige Shantiniketan',
    tower: 'Tower B & C • Whitefield',
    repeatOrders: 18,
    families: 11,
    highlight: 'Ordered 18 times by residents in Prestige Shantiniketan',
    note: 'Verified via neighbor UPI + gate delivery logs (no anonymous 5-star spam)',
  },
  {
    apartment: 'Sobha Dream Acres',
    tower: 'Wing 4 • Panathur / Balagere',
    repeatOrders: 12,
    families: 8,
    highlight: 'Ordered 12 times by residents in Sobha Dream Acres',
    note: 'Morning 7:30 AM tiffin cluster regulars',
  },
  {
    apartment: 'Vijaya Nagar Residents Welfare',
    tower: '2nd Main Rd • Velachery',
    repeatOrders: 24,
    families: 15,
    highlight: 'Ordered 24 times by neighbors on Vijaya Nagar 2nd Main Rd',
    note: 'Self-pickup <400m walking distance',
  },
];

const VIDEO_SCENES = [
  {
    range: '00:00 – 00:03',
    title: 'RO Drinking Water & Stainless Steel Prep',
    caption: 'All batter, chutneys, and sambar cooked with RO-filtered water in food-grade stainless steel vessels.',
    badge: 'Clip 1/3 • Water & Vessels',
    emoji: '💧🍲',
  },
  {
    range: '00:03 – 00:07',
    title: 'Clean Gas Hob & Cold-Pressed Groundnut Oil',
    caption: 'Zero reused frying oil. Single-day fresh cold-pressed oil & clean granite prep counter.',
    badge: 'Clip 2/3 • Cooking Surface',
    emoji: '🔥🥜',
  },
  {
    range: '00:07 – 00:10',
    title: 'Apron, Hairnet & Sealed Kraft/Steel Tiffins',
    caption: 'Packed with tamper-evident paper seal and allergen label before gate drop or pickup.',
    badge: 'Clip 3/3 • Hygiene & Packing',
    emoji: '👩‍🍳📦',
  },
];

export function renderPage3TrustProof() {
  const p3 = state.pageSim.p3;
  const biz = state.businesses.find((b) => b.id === 'biz-1') || state.businesses[0];
  const fssaiValid = p3.fssaiRegisteredId || (biz && biz.fssaiNumber);
  const activeSceneIndex = p3.videoSecond < 3 ? 0 : p3.videoSecond < 7 ? 1 : 2;
  const activeScene = VIDEO_SCENES[activeSceneIndex];

  return `
    <div class="space-y-5">
      <!-- Page Banner -->
      <div class="bg-white rounded-2xl border border-sqborder p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sqblue-50 border border-sqblue-200 text-sqblue-700 text-[11px] font-extrabold uppercase tracking-wide">
            Page 3 • Hyperlocal Neighbor Trust
          </div>
          <h2 class="text-xl sm:text-2xl font-extrabold text-sqink">Micro-Community Trust &amp; Kitchen Proof Storefront</h2>
          <p class="text-xs sm:text-sm text-sqslate max-w-2xl">
            Generic 4.8★ ratings don't build trust for home kitchens. LocalMarket replaces anonymous stars with <strong>apartment-specific repeat proof</strong>, a <strong>10-second kitchen hygiene walkthrough</strong>, and a <strong>1-click ₹100/yr FSSAI Basic Registration wizard</strong>.
          </p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          <button onclick="window.nl.p3OpenVideo()" class="min-h-[44px] px-4 rounded-xl bg-sqink hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold transition">
            🎬 Watch 10s Kitchen Proof
          </button>
          <button onclick="window.nl.p3OpenFssai()" class="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold transition">
            🛡️ 1-Click ₹100/yr FSSAI Wizard
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Left: Apartment-Specific Social Proof (Replaces Anonymous Stars) -->
        <div class="lg:col-span-7 bg-white rounded-2xl border border-sqborder p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-extrabold text-base text-sqink">Apartment-Verified Social Proof</h3>
              <p class="text-xs text-sqslate">Anonymous star ratings removed — showing real repeat orders from your building</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold">
              No Fake Reviews
            </span>
          </div>

          <div class="space-y-3">
            ${COMMUNITY_PROOFS.map(
              (cp, idx) => `
                <div class="rounded-2xl border ${idx === 0 ? 'border-sqblue-600 bg-sqblue-50/40' : 'border-sqborder bg-sqbg/40'} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="space-y-1">
                    <div class="flex items-center gap-2">
                      <span class="px-2 py-0.5 rounded-md bg-sqink text-white text-[11px] font-extrabold">
                        🏢 ${escapeHTML(cp.apartment)}
                      </span>
                      <span class="text-[11px] font-semibold text-sqslate">${escapeHTML(cp.tower)}</span>
                    </div>
                    <div class="text-sm font-extrabold text-sqink">
                      "${escapeHTML(cp.highlight)}"
                    </div>
                    <div class="text-[11px] text-sqslate">${escapeHTML(cp.note)}</div>
                  </div>
                  <div class="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <span class="px-3 py-1 rounded-xl bg-white border border-sqborder text-xs font-extrabold text-sqblue-700">
                      ${cp.repeatOrders} Orders
                    </span>
                    <span class="text-[11px] font-semibold text-emerald-700">${cp.families} repeat families</span>
                  </div>
                </div>
              `
            ).join('')}
          </div>
        </div>

        <!-- Right: 10s Kitchen Walkthrough Card + FSSAI ₹100/yr Status -->
        <div class="lg:col-span-5 space-y-4">
          <!-- Kitchen Walkthrough Preview Card -->
          <div class="bg-white rounded-2xl border border-sqborder p-5 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-sm text-sqink">10-Second Kitchen Hygiene Proof</h3>
              <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">Verified Today</span>
            </div>
            <button onclick="window.nl.p3OpenVideo()" class="w-full rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 text-left space-y-2 hover:from-slate-800 hover:to-slate-700 transition group">
              <div class="flex items-center justify-between">
                <span class="px-2 py-0.5 rounded bg-white/15 text-[11px] font-bold">00:10 Walkthrough</span>
                <span class="w-10 h-10 rounded-full bg-saffron-600 group-hover:scale-105 transition flex items-center justify-center text-base">▶</span>
              </div>
              <div class="text-sm font-extrabold">Inspect ${escapeHTML(biz ? biz.ownerName : 'Meenakshi')}'s Home Kitchen</div>
              <div class="text-xs text-slate-300">RO Water • Clean Hob • Steel Vessels • Sealed Kraft Pack</div>
            </button>
          </div>

          <!-- 1-Click ₹100/yr FSSAI Basic Registration Card -->
          <div class="bg-white rounded-2xl border border-sqborder p-5 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-extrabold text-sm text-sqink">FSSAI Basic Registration (FoSCoS)</h3>
              <span class="px-2.5 py-0.5 rounded-full ${fssaiValid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'} text-[11px] font-extrabold">
                ${fssaiValid ? '✓ FSSAI Reg. Verified' : 'Home-Based Micro Kitchen'}
              </span>
            </div>
            <p class="text-xs text-sqslate leading-relaxed">
              Home kitchens under ₹12L/yr turnover qualify for <strong>₹100/year</strong> FSSAI Basic Registration. Pre-filled in 1 click using the seller's LocalMarket profile.
            </p>
            ${
              p3.fssaiRegisteredId
                ? `<div class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 font-bold">
                     🎉 Issued FSSAI Basic Reg. No: <span class="font-mono">${escapeHTML(p3.fssaiRegisteredId)}</span> (Valid 1 Year • ₹100 paid)
                   </div>`
                : ''
            }
            <button onclick="window.nl.p3OpenFssai()" class="w-full min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold transition">
              🛡️ Launch 1-Click ₹100/yr FSSAI Wizard
            </button>
          </div>
        </div>
      </div>

      ${
        p3.videoModalOpen
          ? `
            <!-- 10-Second Kitchen Hygiene Walkthrough Video Modal -->
            <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
              <div class="bg-sqink text-white rounded-2xl border border-slate-700 max-w-lg w-full overflow-hidden shadow-2xl">
                <div class="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
                  <div>
                    <div class="text-[11px] font-bold text-emerald-400 uppercase">Kitchen Hygiene Walkthrough • 10s</div>
                    <div class="text-sm font-extrabold">${escapeHTML(biz ? biz.name : "Meenakshi's Filter Coffee & Tiffins")}</div>
                  </div>
                  <button onclick="window.nl.p3CloseVideo()" class="min-w-[40px] min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold">✕</button>
                </div>

                <div class="p-5 space-y-4">
                  <div class="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-5 text-center space-y-3">
                    <div class="inline-block px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                      ${escapeHTML(activeScene.badge)} (${escapeHTML(activeScene.range)})
                    </div>
                    <div class="text-4xl">${activeScene.emoji}</div>
                    <div class="text-base font-extrabold">${escapeHTML(activeScene.title)}</div>
                    <p class="text-xs text-slate-300 leading-relaxed">${escapeHTML(activeScene.caption)}</p>
                  </div>

                  <!-- 10s Progress Bar -->
                  <div class="space-y-1.5">
                    <div class="flex items-center justify-between text-xs font-mono text-slate-300">
                      <span>00:${String(p3.videoSecond).padStart(2, '0')}</span>
                      <span>00:10</span>
                    </div>
                    <div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                      <div class="h-full bg-emerald-500 transition-all" style="width: ${Math.min(100, p3.videoSecond * 10)}%"></div>
                    </div>
                  </div>

                  <div class="flex items-center justify-between gap-2">
                    <button onclick="window.nl.p3ToggleVideoPlay()" class="flex-1 min-h-[44px] rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs sm:text-sm font-extrabold transition">
                      ${p3.videoPlaying ? '⏸ Pause Walkthrough' : '▶ Play 10s Walkthrough'}
                    </button>
                    <button onclick="window.nl.p3CloseVideo()" class="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold">
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          `
          : ''
      }

      ${
        p3.fssaiModalOpen
          ? `
            <!-- 1-Click ₹100/yr FSSAI Basic Registration Wizard Modal -->
            <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
              <div class="bg-white rounded-2xl border border-sqborder max-w-lg w-full overflow-hidden shadow-2xl">
                <div class="px-5 py-4 border-b border-sqborder flex items-center justify-between">
                  <div>
                    <div class="text-[11px] font-extrabold text-emerald-700 uppercase">FoSCoS Micro-Kitchen Fast Track</div>
                    <h3 class="text-base font-extrabold text-sqink">1-Click ₹100/yr FSSAI Basic Registration</h3>
                  </div>
                  <button onclick="window.nl.p3CloseFssai()" class="min-w-[40px] min-h-[40px] rounded-xl border border-sqborder hover:bg-sqbg font-bold">✕</button>
                </div>

                <div class="p-5 space-y-4 text-xs sm:text-sm">
                  <div class="rounded-xl bg-sqbg border border-sqborder p-3.5 space-y-1.5">
                    <div class="flex justify-between"><span class="text-sqslate">Applicant / Owner:</span><strong class="text-sqink">${escapeHTML(biz ? biz.ownerName : 'Meenakshi Sundaram')}</strong></div>
                    <div class="flex justify-between"><span class="text-sqslate">Kitchen Category:</span><strong class="text-sqink">Petty Food Manufacturer / Home Tiffin</strong></div>
                    <div class="flex justify-between"><span class="text-sqslate">Annual Turnover Slab:</span><strong class="text-sqink">Up to ₹12 Lakhs / yr</strong></div>
                    <div class="flex justify-between border-t border-sqborder pt-1.5 mt-1.5"><span class="font-bold text-sqink">Govt. Basic Reg. Fee (1 Year):</span><strong class="text-emerald-700 text-base">₹100</strong></div>
                  </div>

                  <div class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
                    ✓ Auto-attaches Aadhaar-verified mobile + kitchen hygiene 10s video proof for instant Basic Registration submission.
                  </div>

                  <div class="flex items-center gap-2">
                    <button onclick="window.nl.p3SubmitFssai()" class="flex-1 min-h-[46px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold transition">
                      Pay ₹100 &amp; Generate 14-Digit FSSAI ID
                    </button>
                    <button onclick="window.nl.p3CloseFssai()" class="min-h-[46px] px-4 rounded-xl border border-sqborder hover:bg-sqbg font-bold text-sqink">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          `
          : ''
      }
    </div>
  `;
}
