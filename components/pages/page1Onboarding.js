/**
 * Page 1 — Voice & Snap-to-Menu Onboarding
 * Simulates extracting bilingual English + Tamil/Kannada/Malayalam/Telugu SKU cards
 * from either a handwritten notebook price-list photo or a 60-second spoken voice note
 * with 1-tap seller confirmation.
 */

import { state } from '../../services/store.js';
import { escapeHTML } from '../../utils/sanitize.js';
import { formatINR, renderDietBadgeHTML } from '../../utils/format.js';

const PRESETS = {
  photo_ta: {
    mode: 'photo',
    langLabel: 'Tamil + English (தமிழ்)',
    sourceTitle: 'Handwritten Notebook Photo — Velachery Kitchen',
    rawTranscript:
      'Page 1 (Ruled Notebook): 1. Mini Tiffin (Idli 2, Pongal, Vada) - Rs 145 | 2. Ragi Koozh Bottle 500ml - Rs 65 | 3. Homemade Idli Podi 250g - Rs 130 | 4. Filter Coffee Decoction 200ml - Rs 95',
    skus: [
      {
        id: 'ext-1',
        nameEn: 'Mini Tiffin Box (Idli, Pongal, Vada)',
        nameLocal: 'மினி டிபன் (இட்லி, பொங்கல், வடை)',
        category: 'Breakfast Tiffins',
        price: 145,
        prepTime: '20 mins',
        diet: 'veg',
        confidence: 98,
        confirmed: false,
      },
      {
        id: 'ext-2',
        nameEn: 'Ragi Koozh & Mor Bottle (500ml)',
        nameLocal: 'ராகி கூழ் & மோர் (500ml)',
        category: 'Healthy Drinks',
        price: 65,
        prepTime: '15 mins',
        diet: 'veg',
        confidence: 96,
        confirmed: false,
      },
      {
        id: 'ext-3',
        nameEn: 'Roasted Ellu Idli Podi (250g)',
        nameLocal: 'எள்ளு இட்லி பொடி (250g)',
        category: 'Pantry & Podis',
        price: 130,
        prepTime: 'Same-day pack',
        diet: 'veg',
        confidence: 95,
        confirmed: false,
      },
      {
        id: 'ext-4',
        nameEn: 'Brass Filter Coffee Decoction (200ml)',
        nameLocal: 'பில்டர் காபி டிகாக்ஷன் (200ml)',
        category: 'Beverages',
        price: 95,
        prepTime: '15 mins',
        diet: 'veg',
        confidence: 97,
        confirmed: false,
      },
    ],
  },
  voice_kn: {
    mode: 'voice',
    langLabel: 'Kannada + English (ಕನ್ನಡ)',
    sourceTitle: '60s Voice Note — Indiranagar Home Kitchen',
    rawTranscript:
      '"Namaskara! Namma maneyalli daily morning 7:30 ge Ragi Mudde & Soppu Saaru 120 rupees, Bisi Bele Bath 135 rupees, matthu fresh Akki Roti 2 pieces 90 rupees kodthivi..."',
    skus: [
      {
        id: 'ext-5',
        nameEn: 'Ragi Mudde & Soppu Saaru Meal',
        nameLocal: 'ರಾಗಿ ಮುದ್ದೆ ಮತ್ತು ಸೊಪ್ಪು ಸಾರು',
        category: 'Lunch Meals',
        price: 120,
        prepTime: '30 mins',
        diet: 'veg',
        confidence: 97,
        confirmed: false,
      },
      {
        id: 'ext-6',
        nameEn: 'Hot Bisi Bele Bath + Boondi',
        nameLocal: 'ಬಿಸಿ ಬೇಳೆ ಬಾತ್ + ಖಾರ ಬೂಂದಿ',
        category: 'Lunch Meals',
        price: 135,
        prepTime: '25 mins',
        diet: 'veg',
        confidence: 96,
        confirmed: false,
      },
      {
        id: 'ext-7',
        nameEn: 'Akki Roti (2 pcs) + Chutney',
        nameLocal: 'ಅಕ್ಕಿ ರೊಟ್ಟಿ (2) + ಚಟ್ನಿ',
        category: 'Breakfast Tiffins',
        price: 90,
        prepTime: '20 mins',
        diet: 'veg',
        confidence: 94,
        confirmed: false,
      },
    ],
  },
  voice_ml: {
    mode: 'voice',
    langLabel: 'Malayalam + English (മലയാളം)',
    sourceTitle: '60s Voice Note — Kakkanad Home Kitchen',
    rawTranscript:
      '"Hello, Kakkanad-il ninnu Appam & Veg Stew 130 roopa, Nadan Chicken Curry 210 roopa, pinne Puttu Kadala 110 roopa morning 8 manikku ready aakum."',
    skus: [
      {
        id: 'ext-8',
        nameEn: 'Palappam (3 pcs) & Veg Stew',
        nameLocal: 'പാലപ്പം (3) & വെജ് സ്റ്റ്യൂ',
        category: 'Breakfast Tiffins',
        price: 130,
        prepTime: '25 mins',
        diet: 'veg',
        confidence: 97,
        confirmed: false,
      },
      {
        id: 'ext-9',
        nameEn: 'Nadan Chicken Roast Curry (400g)',
        nameLocal: 'നാടൻ ചിക്കൻ റോസ്റ്റ് കറി',
        category: 'Homestyle Curries',
        price: 210,
        prepTime: '35 mins',
        diet: 'nonveg',
        confidence: 95,
        confirmed: false,
      },
    ],
  },
  voice_te: {
    mode: 'voice',
    langLabel: 'Telugu + English (తెలుగు)',
    sourceTitle: '60s Voice Note — Kondapur Home Kitchen',
    rawTranscript:
      '"Andariki namaskaram! Pesarattu Upma 115 rupees, Gongura Pachadi 250g 180 rupees, mariyu Kodi Pulao weekend special 240 rupees undi."',
    skus: [
      {
        id: 'ext-10',
        nameEn: 'MLA Pesarattu + Ginger Chutney',
        nameLocal: 'పెసరట్టు ఉప్మా + అల్లం పచ్చడి',
        category: 'Breakfast Tiffins',
        price: 115,
        prepTime: '20 mins',
        diet: 'veg',
        confidence: 98,
        confirmed: false,
      },
      {
        id: 'ext-11',
        nameEn: 'Guntur Gongura Pachadi (250g)',
        nameLocal: 'గోంగూర పచ్చడి (250g)',
        category: 'Pickles & Podis',
        price: 180,
        prepTime: 'Same-day pack',
        diet: 'veg',
        confidence: 96,
        confirmed: false,
      },
      {
        id: 'ext-12',
        nameEn: 'Homestyle Kodi Pulao (Weekend)',
        nameLocal: 'కోడి పులావ్ (వీకెండ్ స్పెషల్)',
        category: 'Weekend Specials',
        price: 240,
        prepTime: '45 mins',
        diet: 'nonveg',
        confidence: 94,
        confirmed: false,
      },
    ],
  },
};

export function getPage1Preset(key) {
  return PRESETS[key] || PRESETS.photo_ta;
}

export function renderPage1Onboarding() {
  const p1 = state.pageSim.p1;
  const isPhoto = p1.mode === 'photo';
  const confirmedCount = p1.extractedSkus.filter((s) => s.confirmed).length;

  return `
    <div class="space-y-5">
      <!-- Page Banner -->
      <div class="bg-white rounded-2xl border border-sqborder p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-saffron-50 border border-saffron-500/30 text-saffron-700 text-[11px] font-extrabold uppercase tracking-wide">
            Page 1 • Zero-Typing Seller Onboarding
          </div>
          <h2 class="text-xl sm:text-2xl font-extrabold text-sqink">Voice &amp; Snap-to-Menu Onboarding</h2>
          <p class="text-xs sm:text-sm text-sqslate max-w-2xl">
            Novice home cooks never need to type a spreadsheet. Snap a photo of a handwritten notebook price list or record a 60-second voice note in Tamil, Kannada, Malayalam, or Telugu — LocalMarket extracts bilingual SKU cards for 1-tap confirmation.
          </p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          <button onclick="window.nl.p1SetMode('photo')" class="min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold border transition ${isPhoto ? 'bg-sqink text-white border-sqink' : 'bg-white text-sqink border-sqborder hover:bg-sqbg'}">
            📸 Notebook Photo OCR
          </button>
          <button onclick="window.nl.p1SetMode('voice')" class="min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold border transition ${!isPhoto ? 'bg-sqblue-600 text-white border-sqblue-600' : 'bg-white text-sqink border-sqborder hover:bg-sqbg'}">
            🎙️ 60s Voice Note
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Left Input Simulator -->
        <div class="lg:col-span-5 bg-white rounded-2xl border border-sqborder p-5 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-extrabold text-sm text-sqink">
              ${isPhoto ? '1. Handwritten Notebook Price-List' : '1. 60-Second Spoken Voice Note'}
            </h3>
            <span class="px-2 py-0.5 rounded-full bg-sqbg border border-sqborder text-[11px] font-bold text-sqslate">
              ${escapeHTML(p1.langLabel)}
            </span>
          </div>

          <!-- Language / Sample Preset Switcher -->
          <div class="grid grid-cols-2 gap-2">
            <button onclick="window.nl.p1LoadPreset('photo_ta')" class="min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-bold transition ${p1.presetKey === 'photo_ta' ? 'border-saffron-600 bg-saffron-50 text-saffron-700' : 'border-sqborder hover:bg-sqbg text-sqink'}">
              📓 Notebook (Tamil+EN)
            </button>
            <button onclick="window.nl.p1LoadPreset('voice_kn')" class="min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-bold transition ${p1.presetKey === 'voice_kn' ? 'border-sqblue-600 bg-sqblue-50 text-sqblue-700' : 'border-sqborder hover:bg-sqbg text-sqink'}">
              🎙️ Voice (Kannada+EN)
            </button>
            <button onclick="window.nl.p1LoadPreset('voice_ml')" class="min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-bold transition ${p1.presetKey === 'voice_ml' ? 'border-sqblue-600 bg-sqblue-50 text-sqblue-700' : 'border-sqborder hover:bg-sqbg text-sqink'}">
              🎙️ Voice (Malayalam+EN)
            </button>
            <button onclick="window.nl.p1LoadPreset('voice_te')" class="min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-bold transition ${p1.presetKey === 'voice_te' ? 'border-sqblue-600 bg-sqblue-50 text-sqblue-700' : 'border-sqborder hover:bg-sqbg text-sqink'}">
              🎙️ Voice (Telugu+EN)
            </button>
          </div>

          ${
            isPhoto
              ? `
                <!-- Simulated Ruled Notebook Photo -->
                <div class="rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/60 p-4 space-y-2.5 relative overflow-hidden">
                  <div class="flex items-center justify-between text-[11px] font-bold text-amber-900">
                    <span>📷 Captured Notebook Page</span>
                    <span class="px-2 py-0.5 rounded bg-white/80 border border-amber-200">Auto-cropped</span>
                  </div>
                  <div class="bg-white rounded-xl border border-amber-200 p-3.5 font-mono text-xs text-slate-800 space-y-1.5 shadow-2xs" style="background-image: repeating-linear-gradient(transparent, transparent 23px, #e2e8f0 24px); line-height: 24px;">
                    <div class="font-bold text-sqblue-700 underline">Amma Tiffin Rate Card (Daily)</div>
                    <div>1. Mini Tiffin (Idli, Pongal, Vada) — ₹145</div>
                    <div>2. Ragi Koozh &amp; Mor (500ml) — ₹65</div>
                    <div>3. Ellu Idli Podi (250g) — ₹130</div>
                    <div>4. Filter Coffee Decoction (200ml) — ₹95</div>
                  </div>
                  <div class="flex items-center gap-2 pt-1">
                    <label class="flex-1 min-h-[44px] px-3 rounded-xl bg-white border border-sqborder hover:bg-sqbg text-xs font-bold text-sqink flex items-center justify-center gap-1.5 cursor-pointer">
                      <span>📤 Upload Another Photo</span>
                      <input type="file" accept="image/*" class="hidden" onchange="window.nl.p1RunExtraction()" />
                    </label>
                    <button onclick="window.nl.p1RunExtraction()" class="min-h-[44px] px-4 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-extrabold transition">
                      ✨ Re-Scan OCR
                    </button>
                  </div>
                </div>
              `
              : `
                <!-- Simulated 60-Second Voice Note Recorder -->
                <div class="rounded-2xl border border-sqblue-200 bg-sqblue-50/50 p-4 space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-extrabold text-sqink">🎙️ Regional Voice Capture</span>
                    <span class="font-mono text-xs font-extrabold px-2 py-0.5 rounded-md ${p1.recording ? 'bg-red-600 text-white animate-pulse' : 'bg-white border border-sqborder text-sqink'}">
                      00:${String(p1.voiceSeconds).padStart(2, '0')} / 01:00
                    </span>
                  </div>
                  <!-- Waveform Visual -->
                  <div class="h-12 bg-white rounded-xl border border-sqborder px-3 flex items-center justify-between gap-1">
                    ${[28, 65, 42, 85, 50, 92, 38, 74, 60, 88, 45, 70, 52, 80, 35, 62, 76, 48]
                      .map(
                        (h, idx) =>
                          `<span class="w-1.5 rounded-full ${p1.recording ? 'bg-red-500' : 'bg-sqblue-600'} transition-all" style="height:${p1.recording ? ((h + idx * 7) % 85) + 15 : h}%"></span>`
                      )
                      .join('')}
                  </div>
                  <div class="bg-white rounded-xl border border-sqborder p-3 text-xs text-sqslate italic leading-relaxed">
                    ${escapeHTML(p1.rawTranscript)}
                  </div>
                  <div class="flex items-center gap-2">
                    <button onclick="window.nl.p1ToggleVoice()" class="flex-1 min-h-[44px] px-4 rounded-xl ${p1.recording ? 'bg-red-600 hover:bg-red-700' : 'bg-sqblue-600 hover:bg-sqblue-700'} text-white text-xs font-extrabold transition">
                      ${p1.recording ? '⏹ Stop & Extract Menu' : '🎙️ Simulate 60s Recording'}
                    </button>
                    <button onclick="window.nl.p1RunExtraction()" class="min-h-[44px] px-3 rounded-xl border border-sqborder bg-white hover:bg-sqbg text-xs font-bold text-sqink">
                      ⚡ Extract Now
                    </button>
                  </div>
                </div>
              `
          }

          <div class="rounded-xl bg-sqbg border border-sqborder p-3 text-[11px] text-sqslate leading-relaxed">
            <strong class="text-sqink">Guardrail:</strong> Auto-detects food verticals, assigns default <span class="font-bold text-emerald-700">Veg</span> / <span class="font-bold text-amber-800">Non-Veg</span> markers, and requires seller 1-tap confirmation before going live.
          </div>
        </div>

        <!-- Right Extracted Bilingual SKU Cards -->
        <div class="lg:col-span-7 bg-white rounded-2xl border border-sqborder p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="font-extrabold text-sm sm:text-base text-sqink">
                2. Extracted Bilingual SKU Cards (${p1.extractedSkus.length})
              </h3>
              <p class="text-xs text-sqslate">
                ${confirmedCount} of ${p1.extractedSkus.length} confirmed • Tap to edit price or confirm in 1 tap
              </p>
            </div>
            <button onclick="window.nl.p1ConfirmAll()" class="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-xs transition">
              ✓ Confirm All &amp; Publish to Catalog
            </button>
          </div>

          <div class="space-y-3">
            ${p1.extractedSkus
              .map(
                (sku) => `
                  <div class="rounded-2xl border ${sku.confirmed ? 'border-emerald-500 bg-emerald-50/40' : 'border-sqborder bg-white'} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition">
                    <div class="space-y-1.5 flex-1">
                      <div class="flex flex-wrap items-center gap-2">
                        ${renderDietBadgeHTML(sku.diet)}
                        <span class="px-2 py-0.5 rounded-full bg-sqbg border border-sqborder text-[10px] font-bold text-sqslate">
                          ${escapeHTML(sku.category)}
                        </span>
                        <span class="px-2 py-0.5 rounded-full bg-sqblue-50 text-sqblue-700 text-[10px] font-bold">
                          ${sku.confidence}% AI Match
                        </span>
                      </div>
                      <div class="font-extrabold text-sm text-sqink">${escapeHTML(sku.nameEn)}</div>
                      <div class="text-xs font-bold text-sqblue-700">${escapeHTML(sku.nameLocal)}</div>
                      <div class="text-[11px] text-sqslate">Prep / Ready: ${escapeHTML(sku.prepTime)}</div>
                    </div>

                    <div class="flex items-center gap-2.5 shrink-0">
                      <div class="flex items-center border border-sqborder rounded-xl bg-white px-2.5 min-h-[44px]">
                        <span class="text-xs font-bold text-sqslate mr-1">₹</span>
                        <input
                          type="number"
                          min="1"
                          value="${sku.price}"
                          onchange="window.nl.p1UpdatePrice('${sku.id}', this.value)"
                          class="w-16 text-sm font-extrabold text-sqink focus:outline-none"
                          aria-label="Price in INR"
                        />
                      </div>
                      <button
                        onclick="window.nl.p1ToggleConfirm('${sku.id}')"
                        class="min-h-[44px] px-4 rounded-xl text-xs font-extrabold transition ${sku.confirmed ? 'bg-emerald-600 text-white' : 'bg-sqink hover:bg-slate-800 text-white'}"
                      >
                        ${sku.confirmed ? '✓ Confirmed' : '1-Tap Confirm'}
                      </button>
                    </div>
                  </div>
                `
              )
              .join('')}
          </div>

          ${
            p1.publishedCount > 0
              ? `
                <div class="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
                  <span class="font-bold">✅ ${p1.publishedCount} bilingual SKUs added to Meenakshi's Filter Coffee &amp; Tiffins catalog!</span>
                  <button onclick="window.nl.openStorefront('biz-1')" class="font-extrabold underline text-emerald-800">
                    View Live Storefront →
                  </button>
                </div>
              `
              : ''
          }
        </div>
      </div>
    </div>
  `;
}
