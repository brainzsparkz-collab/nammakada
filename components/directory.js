import { VERTICALS, getVerticalById, isFoodVertical } from '../data/verticals.js';
import { getStreetTagsForArea } from '../data/locations.js';
import { state } from '../services/store.js';
import { formatINR, getFirstName, renderDietBadgeHTML } from '../utils/format.js';
import { escapeHTML, isValidFSSAI } from '../utils/sanitize.js';

export function filterBusinesses() {
  const q = state.searchQuery.trim().toLowerCase();
  return state.businesses.filter((b) => {
    if (state.filterState && b.state !== state.filterState) return false;
    if (state.filterCity && b.city !== state.filterCity) return false;
    if (state.filterArea && b.area !== state.filterArea) return false;
    if (state.filterVertical !== 'all' && b.vertical !== state.filterVertical) return false;
    if (state.quickFilter === 'open' && !b.isOpen) return false;
    if (state.quickFilter === 'veg' && !b.pureVeg) return false;
    if (state.quickFilter === 'sameday' && !b.sameDayReady) return false;

    if (q) {
      const v = getVerticalById(b.vertical);
      const haystack = [
        b.name,
        b.ownerName,
        b.area,
        b.city,
        b.street,
        b.bio,
        v.id,
        ...(b.items || []).map((i) => `${i.name} ${i.category}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function renderDirectory(t) {
  const filtered = filterBusinesses();
  const streetChips = state.filterCity && state.filterArea ? getStreetTagsForArea(state.filterCity, state.filterArea) : [];

  return `
    <div class="max-w-[1440px] mx-auto px-3 sm:px-6 py-5">
      <div class="flex flex-col lg:flex-row gap-6">
        <!-- LEFT STICKY VERTICAL DIRECTORY SIDEBAR -->
        <aside class="lg:w-64 shrink-0">
          <div class="bg-white rounded-2xl border border-sqborder p-3 lg:sticky lg:top-20">
            <div class="text-[11px] font-bold uppercase tracking-wider text-sqslate px-2.5 mb-2">
              6 South Indian Verticals
            </div>
            <div class="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
              <button onclick="window.nl.setVertical('all')" class="shrink-0 flex items-center gap-2.5 px-3 min-h-[44px] rounded-xl text-left text-xs sm:text-sm font-semibold transition ${state.filterVertical === 'all' ? 'bg-sqink text-white' : 'hover:bg-sqbg text-sqink'}">
                <span>✨</span>
                <span>${escapeHTML(t('chip_all'))} (${state.businesses.length})</span>
              </button>
              ${VERTICALS.map((v) => {
                const count = state.businesses.filter((b) => b.vertical === v.id).length;
                const active = state.filterVertical === v.id;
                return `
                  <button onclick="window.nl.setVertical('${v.id}')" class="shrink-0 flex items-center justify-between gap-2 px-3 min-h-[44px] rounded-xl text-left text-xs sm:text-sm font-semibold transition ${active ? 'bg-sqblue-600 text-white' : 'hover:bg-sqbg text-sqink'}">
                    <span class="flex items-center gap-2">
                      <span>${v.icon}</span>
                      <span class="whitespace-nowrap lg:whitespace-normal">${escapeHTML(t(v.labelKey))}</span>
                    </span>
                    <span class="text-[11px] opacity-75">${count}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </aside>

        <!-- RIGHT MAIN MARKETPLACE WORKSPACE -->
        <section class="flex-1 min-w-0 space-y-5">
          <!-- Editorial Hero Banner -->
          <div class="bg-white rounded-2xl border border-sqborder p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div class="space-y-2 max-w-2xl">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-saffron-50 text-saffron-700 border border-saffron-100 text-[11px] font-bold">
                <span>🇮🇳</span> ${escapeHTML(t('hero_badge'))}
              </span>
              <h1 class="text-xl sm:text-2xl font-extrabold text-sqink tracking-tight">
                ${escapeHTML(t('hero_title'))}
              </h1>
              <p class="text-xs sm:text-sm text-sqslate leading-relaxed">
                ${escapeHTML(t('hero_sub'))}
              </p>

              <!-- Quick Filter Chips -->
              <div class="flex flex-wrap items-center gap-2 pt-2">
                ${[
                  { id: 'all', label: t('chip_all') },
                  { id: 'open', label: '🟢 ' + t('chip_open') },
                  { id: 'veg', label: '🥬 ' + t('chip_veg') },
                  { id: 'sameday', label: '⚡ ' + t('chip_sameday') },
                ]
                  .map(
                    (c) => `
                  <button onclick="window.nl.setQuickFilter('${c.id}')" class="min-h-[36px] px-3.5 rounded-full text-xs font-bold border transition ${
                      state.quickFilter === c.id
                        ? 'bg-sqblue-600 text-white border-sqblue-600'
                        : 'bg-sqbg text-sqink border-sqborder hover:border-slate-400'
                    }">
                    ${escapeHTML(c.label)}
                  </button>`
                  )
                  .join('')}
              </div>

              ${
                streetChips.length
                  ? `<div class="flex flex-wrap items-center gap-1.5 pt-1">
                      <span class="text-[11px] font-bold text-sqslate">Streets / Landmarks:</span>
                      ${streetChips
                        .map(
                          (tag) => `<button onclick="window.nl.setSearchQuery('${escapeHTML(tag)}')" class="px-2.5 py-1 rounded-lg bg-sqblue-50 text-sqblue-700 text-[11px] font-semibold hover:bg-sqblue-100 transition">${escapeHTML(tag)}</button>`
                        )
                        .join('')}
                    </div>`
                  : ''
              }
            </div>

            <!-- Novice Owner Quick CTA Card -->
            <div class="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 rounded-2xl border-2 border-saffron-600/40 p-4 sm:p-5 md:w-96 shrink-0 space-y-3 shadow-sm">
              <div class="flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-saffron-600 text-white text-[10px] font-extrabold uppercase tracking-wide">
                  ✨ 0% Commission
                </span>
                <span class="text-lg" aria-hidden="true">🏪</span>
              </div>
              <div class="text-sm sm:text-base font-extrabold text-sqink leading-snug">
                Welcome home/small business owners
              </div>
              <p class="text-xs text-slate-700 leading-relaxed">
                This is for you — your space to feel big, and your services to reach the right audience. We think every home has a business; our idea is to bring the light so you shine in doing what you dream. Tell us what you want to sell, and focus on your art while the website does the advertising, taking orders, and selling for you.
              </p>
              <button onclick="window.nl.openOwnerWizard()" class="w-full min-h-[46px] px-4 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs sm:text-sm font-extrabold shadow-xs transition cursor-pointer">
                ${escapeHTML(t('new_biz_btn'))} →
              </button>
            </div>
          </div>

          <!-- Active Results Bar -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-sm font-bold text-sqink">
              Showing <span class="text-sqblue-600">${filtered.length}</span> neighborhood home businesses
              ${state.filterCity ? `in ${escapeHTML(state.filterCity)}` : ''}
              ${state.filterArea ? `• ${escapeHTML(state.filterArea)}` : ''}
            </div>
            ${
              state.filterState || state.filterCity || state.filterArea || state.filterVertical !== 'all' || state.quickFilter !== 'all' || state.searchQuery
                ? `<button onclick="window.nl.clearFilters()" class="text-xs font-bold text-sqblue-600 hover:underline min-h-[36px]">Clear all filters</button>`
                : ''
            }
          </div>

          <!-- Storefront Card Grid -->
          ${
            filtered.length === 0
              ? `<div class="bg-white rounded-2xl border border-sqborder p-10 text-center space-y-3">
                  <div class="text-3xl">🏘️</div>
                  <div class="font-bold text-base text-sqink">No neighborhood businesses matched your filter</div>
                  <p class="text-xs text-sqslate">Try clearing the street search or switching to All Cities.</p>
                  <button onclick="window.nl.clearFilters()" class="min-h-[44px] px-5 rounded-xl bg-sqblue-600 text-white text-xs font-bold">Reset Filters</button>
                </div>`
              : `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  ${filtered.map((b) => renderBusinessCard(b, t)).join('')}
                </div>`
          }
        </section>
      </div>
    </div>
  `;
}

function renderBusinessCard(b, t) {
  const v = getVerticalById(b.vertical);
  const prices = (b.items || []).map((i) => Number(i.price)).filter((p) => p > 0);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const topItems = (b.items || []).slice(0, 3);
  const isFood = isFoodVertical(b.vertical);
  const hasFssai = isFood && isValidFSSAI(b.fssaiNumber);

  return `
    <article class="bg-white rounded-2xl border border-sqborder hover:border-sqblue-600/50 hover:shadow-md transition flex flex-col justify-between overflow-hidden">
      <div class="p-4 sm:p-5 space-y-3">
        <!-- Top Row: Vertical Badge + Open/Closed Pill -->
        <div class="flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sqbg border border-sqborder text-[11px] font-bold text-sqink">
            <span>${v.icon}</span>
            <span>${escapeHTML(t(v.labelKey))}</span>
          </span>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${b.isOpen ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}">
            ${b.isOpen ? '● ' + escapeHTML(t('open_now')) : '○ ' + escapeHTML(t('closed_now'))}
          </span>
        </div>

        <!-- Business Name & Owner First Name -->
        <div>
          <h2 class="font-extrabold text-base text-sqink leading-snug line-clamp-2">
            ${escapeHTML(b.name)}
          </h2>
          <div class="text-xs text-sqslate font-medium mt-1">
            By <span class="font-bold text-sqink">${escapeHTML(getFirstName(b.ownerName))}</span> • ${escapeHTML(b.city)}
          </div>
        </div>

        <!-- Privacy-Masked Hyperlocal Address -->
        <div class="flex items-start gap-1.5 text-xs text-sqslate bg-sqbg/70 rounded-xl px-3 py-2 border border-sqborder/70">
          <span class="text-saffron-600 shrink-0">📍</span>
          <span class="font-medium">${escapeHTML(b.area)} • ${escapeHTML(b.street)}</span>
        </div>

        <!-- Trust Badge -->
        <div class="flex flex-wrap items-center gap-1.5">
          ${
            isFood
              ? hasFssai
                ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">✓ ${escapeHTML(t('fssai_verified'))}</span>`
                : `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-semibold border border-amber-200">🏠 ${escapeHTML(t('micro_kitchen'))}</span>`
              : `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sqblue-50 text-sqblue-700 text-[11px] font-bold border border-sqblue-100">✓ ${escapeHTML(t('verified_neighbor'))}</span>`
          }
          ${b.pureVeg ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold">Pure Veg</span>` : ''}
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50/70 text-emerald-800 text-[11px] font-semibold border border-emerald-200/70">🛡️ ${escapeHTML(t('wa_verified_badge'))}</span>
        </div>

        <!-- Top 3 Specialty Items -->
        <div class="space-y-1.5 pt-1 border-t border-sqborder/70">
          ${topItems
            .map(
              (it) => `
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="flex items-center gap-1.5 text-sqink font-medium truncate">
                ${renderDietBadgeHTML(it.diet)}
                <span class="truncate">${escapeHTML(it.name)}</span>
              </span>
              <span class="font-bold text-sqink shrink-0">${formatINR(it.price)}</span>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <!-- Footer CTA -->
      <div class="px-4 sm:px-5 py-3 bg-sqbg/60 border-t border-sqborder flex items-center justify-between gap-3">
        <div>
          <div class="text-[10px] uppercase font-bold text-sqslate">${escapeHTML(t('starts_from'))}</div>
          <div class="text-sm font-extrabold text-sqink">${formatINR(minPrice)}</div>
        </div>
        <button onclick="window.nl.openStore('${b.id}')" class="min-h-[44px] px-4 rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white text-xs font-bold transition">
          ${escapeHTML(t('view_store'))} →
        </button>
      </div>
    </article>
  `;
}
