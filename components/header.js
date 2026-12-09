import { LANGUAGES } from '../i18n/index.js';
import { getAreasForCity, getCitiesForState, getStates, getStreetTagsForArea, getAllStreetTags } from '../data/locations.js';
import { getCartCount, state } from '../services/store.js';
import { escapeHTML } from '../utils/sanitize.js';

export function renderHeader(t) {
  const states = getStates();
  const cities = getCitiesForState(state.filterState);
  const areas = getAreasForCity(state.filterCity);
  const streetTags = state.filterArea
    ? getStreetTagsForArea(state.filterCity, state.filterArea)
    : getAllStreetTags();
  const cartCount = getCartCount();

  return `
    <header class="sticky top-0 z-40 bg-white border-b border-sqborder">
      <div class="max-w-[1440px] mx-auto px-3 sm:px-6 py-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <!-- 1. Brand Logo + Back/Forward History Controls -->
          <div class="flex items-center gap-1.5 shrink-0">
            <div class="flex items-center gap-1 mr-1">
              <button onclick="window.nl.historyBack()" title="Back" aria-label="Go Back" class="min-w-[36px] min-h-[38px] rounded-xl border border-sqborder bg-sqbg hover:bg-white text-sqink font-extrabold text-sm flex items-center justify-center transition">
                ←
              </button>
              <button onclick="window.nl.historyForward()" title="Forward" aria-label="Go Forward" class="min-w-[36px] min-h-[38px] rounded-xl border border-sqborder bg-sqbg hover:bg-white text-sqink font-extrabold text-sm flex items-center justify-center transition">
                →
              </button>
            </div>
            <button onclick="window.nl.navigate('front')" class="flex items-center gap-2.5 text-left min-h-[44px] shrink-0 group">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-sqblue-600 to-saffron-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 9l1.5-4h13L20 9v1.5a2.5 2.5 0 0 1-2.5 2.5 2.5 2.5 0 0 1-2.5-2.5 2.5 2.5 0 0 1-2.5 2.5 2.5 2.5 0 0 1-2.5-2.5A2.5 2.5 0 0 1 7.5 13 2.5 2.5 0 0 1 4 10.5V9z" fill="currentColor"/>
                <path d="M6 13v6.5h12V13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="12" cy="16.5" r="1.5" fill="#FFEDD5"/>
              </svg>
            </div>
            <div>
              <div class="font-extrabold text-lg tracking-tight text-sqink leading-none">
                Local<span class="text-sqblue-600">Market</span>
              </div>
              <div class="text-[11px] text-sqslate font-medium mt-0.5">${escapeHTML(t('brand_sub'))}</div>
            </div>
          </button>
          </div>

          <!-- 2. Hyperlocal 4-Level Location + Unified Search Bar -->
          <div class="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 max-w-4xl">
            <div class="flex flex-col md:flex-row items-stretch bg-white border border-sqborder focus-within:border-sqblue-600 focus-within:ring-2 focus-within:ring-sqblue-600/15 rounded-xl overflow-hidden shadow-2xs">
              <!-- State -->
              <div class="flex items-center bg-sqbg/80 md:border-r border-b md:border-b-0 border-sqborder px-2.5 min-h-[42px]">
                <span class="text-xs mr-1 text-saffron-600">📍</span>
                <select aria-label="State" onchange="window.nl.setFilterState(this.value)" class="bg-transparent text-xs font-semibold text-sqink focus:outline-none cursor-pointer">
                  <option value="">${escapeHTML(t('all_states'))}</option>
                  ${states.map((st) => `<option value="${escapeHTML(st)}" ${state.filterState === st ? 'selected' : ''}>${escapeHTML(st)}</option>`).join('')}
                </select>
              </div>
              <!-- City -->
              <div class="flex items-center bg-sqbg/60 md:border-r border-b md:border-b-0 border-sqborder px-2.5 min-h-[42px]">
                <select aria-label="City" onchange="window.nl.setFilterCity(this.value)" class="bg-transparent text-xs font-semibold text-sqink focus:outline-none cursor-pointer">
                  <option value="">${escapeHTML(t('all_cities'))}</option>
                  ${cities.map((c) => `<option value="${escapeHTML(c)}" ${state.filterCity === c ? 'selected' : ''}>${escapeHTML(c)}</option>`).join('')}
                </select>
              </div>
              <!-- Area / Locality -->
              <div class="flex items-center bg-sqbg/40 md:border-r border-b md:border-b-0 border-sqborder px-2.5 min-h-[42px]">
                <select aria-label="Area" onchange="window.nl.setFilterArea(this.value)" class="bg-transparent text-xs font-medium text-sqink focus:outline-none cursor-pointer">
                  <option value="">${escapeHTML(t('all_areas'))}</option>
                  ${areas.map((a) => `<option value="${escapeHTML(a)}" ${state.filterArea === a ? 'selected' : ''}>${escapeHTML(a)}</option>`).join('')}
                </select>
              </div>
              <!-- Street / Unified Search -->
              <div class="flex-1 flex items-center px-3 min-h-[42px]">
                <input
                  type="text"
                  list="nl-street-tags"
                  value="${escapeHTML(state.searchQuery)}"
                  oninput="window.nl.setSearchQuery(this.value)"
                  onkeydown="if(event.key==='Enter') window.nl.navigate('front')"
                  placeholder="${escapeHTML(t('search_ph'))}"
                  class="w-full text-xs sm:text-sm text-sqink placeholder:text-slate-400 focus:outline-none"
                />
                <datalist id="nl-street-tags">
                  ${streetTags.map((tag) => `<option value="${escapeHTML(tag)}"></option>`).join('')}
                </datalist>
              </div>
              <!-- Search CTA -->
              <button onclick="window.nl.navigate('front')" class="min-h-[42px] px-4 bg-sqblue-600 hover:bg-sqblue-700 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition shrink-0">
                <span>🔍</span>
                <span>${escapeHTML(t('btn_search'))}</span>
              </button>
            </div>
          </div>

          <!-- 3. Language Switcher + Nav Actions -->
          <div class="order-2 lg:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div class="flex items-center bg-sqbg border border-sqborder rounded-xl px-2 min-h-[42px]">
              <span class="text-xs mr-1" aria-hidden="true">🌐</span>
              <select aria-label="Language" onchange="window.nl.setLanguage(this.value)" class="bg-transparent text-xs sm:text-sm font-bold text-sqink focus:outline-none cursor-pointer">
                ${LANGUAGES.map((l) => `<option value="${l.code}" ${state.lang === l.code ? 'selected' : ''}>${l.label}</option>`).join('')}
              </select>
            </div>

            <button onclick="window.nl.openWaFeed()" class="min-h-[42px] px-3 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition">
              <span>💬</span>
              <span class="hidden md:inline">WhatsApp Feed</span>
              <span class="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold">${state.waFeed.length}</span>
            </button>

            <button onclick="window.nl.openPage(1)" class="min-h-[42px] px-3 rounded-xl border ${state.route === 'pages' ? 'border-saffron-600 bg-saffron-50 text-saffron-700' : 'border-sqborder hover:bg-sqbg text-sqink'} text-xs sm:text-sm font-bold flex items-center gap-1.5 transition">
              <span>✨</span>
              <span class="hidden sm:inline">6-Page Flows</span>
            </button>

            <button onclick="window.nl.navigate('tracker')" class="min-h-[42px] px-3 rounded-xl border ${state.route === 'tracker' ? 'border-sqblue-600 bg-sqblue-50 text-sqblue-700' : 'border-sqborder hover:bg-sqbg text-sqink'} text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition">
              <span>🛵</span>
              <span class="hidden sm:inline">${escapeHTML(t('nav_track'))}</span>
            </button>

            <button onclick="window.nl.openCheckout()" class="min-h-[42px] px-3 rounded-xl border border-sqborder hover:bg-sqbg text-xs sm:text-sm font-semibold text-sqink flex items-center gap-1.5 transition">
              <span>🧺</span>
              <span class="hidden md:inline">${escapeHTML(t('nav_cart'))}</span>
              <span class="px-1.5 py-0.5 rounded-full bg-sqblue-600 text-white text-[11px] font-bold">${cartCount}</span>
            </button>

            <button onclick="window.nl.navigate('owner')" class="min-h-[42px] px-3.5 rounded-xl ${state.route === 'owner' ? 'bg-sqblue-600' : 'bg-sqink hover:bg-slate-800'} text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition">
              <span>🏪</span>
              <span class="hidden sm:inline">${escapeHTML(t('nav_owner'))}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  `;
}
