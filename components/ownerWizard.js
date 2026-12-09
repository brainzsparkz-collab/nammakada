import { getAreasForCity, getCitiesForState, getStates } from '../data/locations.js';
import { VERTICALS, isFoodVertical } from '../data/verticals.js';
import { state } from '../services/store.js';
import { escapeHTML } from '../utils/sanitize.js';

export function renderOwnerWizard(t) {
  const d = state.wizardDraft;
  const states = getStates();
  const cities = getCitiesForState(d.state);
  const areas = getAreasForCity(d.city);
  const isFood = isFoodVertical(d.vertical);

  return `
    <div class="max-w-2xl mx-auto px-4 py-6">
      <div class="bg-white rounded-2xl border border-sqborder p-6 sm:p-8 space-y-5">
        <div class="flex items-center justify-between">
          <span class="px-3 py-1 rounded-full bg-sqblue-50 text-sqblue-700 text-xs font-extrabold">
            Guided Setup • Step ${state.wizardStep} of 3
          </span>
          <button onclick="window.nl.closeOwnerWizard()" class="text-xs font-bold text-sqslate hover:text-sqink min-h-[36px] px-2">✕ Close</button>
        </div>

        <!-- Progress Bars -->
        <div class="grid grid-cols-3 gap-2">
          <div class="h-1.5 rounded-full ${state.wizardStep >= 1 ? 'bg-sqblue-600' : 'bg-sqborder'}"></div>
          <div class="h-1.5 rounded-full ${state.wizardStep >= 2 ? 'bg-sqblue-600' : 'bg-sqborder'}"></div>
          <div class="h-1.5 rounded-full ${state.wizardStep >= 3 ? 'bg-sqblue-600' : 'bg-sqborder'}"></div>
        </div>

        ${
          state.wizardStep === 1
            ? `
            <div class="space-y-4">
              <div>
                <h1 class="text-xl font-extrabold text-sqink">Step 1: Identity & Street Location</h1>
                <p class="text-xs text-sqslate mt-0.5">Simple details so neighbors on your street can discover you.</p>
              </div>

              <div>
                <label class="block text-xs font-bold text-sqink mb-1">Business Name (English & Regional Script) *</label>
                <input type="text" id="wz-name" value="${escapeHTML(d.name)}" placeholder="e.g. Revathi's Home Tiffins / ரேவதி டிபன்ஸ்" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                <p class="text-[11px] text-sqslate mt-1">Adding Tamil/Kannada/Malayalam/Telugu helps local neighbors find you easily.</p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">Your Full Name *</label>
                  <input type="text" id="wz-owner" value="${escapeHTML(d.ownerName)}" placeholder="e.g. Revathi Krishnan" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">Business Vertical *</label>
                  <select id="wz-vertical" onchange="window.nl.updateWizardField('vertical', this.value)" class="w-full min-h-[44px] px-3 rounded-xl border border-sqborder text-sm bg-white">
                    ${VERTICALS.map((v) => `<option value="${v.id}" ${d.vertical === v.id ? 'selected' : ''}>${v.icon} ${escapeHTML(t(v.labelKey))}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">State</label>
                  <select id="wz-state" onchange="window.nl.updateWizardState(this.value)" class="w-full min-h-[44px] px-3 rounded-xl border border-sqborder text-sm bg-white">
                    ${states.map((st) => `<option value="${escapeHTML(st)}" ${d.state === st ? 'selected' : ''}>${escapeHTML(st)}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">City</label>
                  <select id="wz-city" onchange="window.nl.updateWizardCity(this.value)" class="w-full min-h-[44px] px-3 rounded-xl border border-sqborder text-sm bg-white">
                    ${cities.map((c) => `<option value="${escapeHTML(c)}" ${d.city === c ? 'selected' : ''}>${escapeHTML(c)}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">Area / Locality</label>
                  <select id="wz-area" class="w-full min-h-[44px] px-3 rounded-xl border border-sqborder text-sm bg-white">
                    ${areas.map((a) => `<option value="${escapeHTML(a)}" ${d.area === a ? 'selected' : ''}>${escapeHTML(a)}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-sqink mb-1">Public Street / Apartment Landmark *</label>
                <input type="text" id="wz-street" value="${escapeHTML(d.street)}" placeholder="e.g. 4th Main Road, Near Pillaiyar Temple" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                <p class="text-[11px] text-sqslate mt-1">Enter the landmark or apartment name neighbors use to find your street.</p>
              </div>

              <div>
                <label class="block text-xs font-bold text-sqink mb-1">Exact Flat / Door Number (Private) *</label>
                <input type="text" id="wz-door" value="${escapeHTML(d.privateDoorNo)}" placeholder="e.g. Flat 2A, Gokulam Apartments" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                <p class="text-[11px] text-emerald-700 mt-1">🔒 Hidden from the public. Shared with a customer only after you accept their order.</p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">WhatsApp Mobile *</label>
                  <input type="tel" id="wz-phone" maxlength="10" value="${escapeHTML(d.phone)}" placeholder="9840123456" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">4-Digit PIN *</label>
                  <input type="password" id="wz-pin" maxlength="4" value="${escapeHTML(d.pin)}" placeholder="1234" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm tracking-widest" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">UPI ID (Optional)</label>
                  <input type="text" id="wz-upi" value="${escapeHTML(d.upiId)}" placeholder="name@okicici" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                </div>
              </div>

              ${
                isFood
                  ? `<div>
                      <label class="block text-xs font-bold text-sqink mb-1">14-Digit FSSAI Basic Reg. Number (Optional)</label>
                      <input type="text" id="wz-fssai" maxlength="14" value="${escapeHTML(d.fssaiNumber)}" placeholder="e.g. 22423567000189" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm font-mono" />
                      <p class="text-[11px] text-sqslate mt-1">If entered, shows "FSSAI Reg. Verified". Otherwise displays "Home-Based Micro Kitchen".</p>
                    </div>`
                  : ''
              }

              <button onclick="window.nl.wizardNext(1)" class="w-full min-h-[48px] rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white font-bold text-sm">
                Next: Add First Listing →
              </button>
            </div>
            `
            : state.wizardStep === 2
            ? `
            <div class="space-y-4">
              <div>
                <h1 class="text-xl font-extrabold text-sqink">Step 2: Add Your First Product or Service</h1>
                <p class="text-xs text-sqslate mt-0.5">You can add more items anytime from your Catalog Manager.</p>
              </div>

              <div>
                <label class="block text-xs font-bold text-sqink mb-1">Item / Service Name *</label>
                <input type="text" id="wz-item-name" value="${escapeHTML(d.firstItem.name)}" placeholder="e.g. Homemade Idli Batter (1 Kg) / இட்லி மாவு" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">Category</label>
                  <input type="text" id="wz-item-cat" value="${escapeHTML(d.firstItem.category)}" placeholder="Breakfast Tiffins" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">Price (₹) *</label>
                  <input type="number" id="wz-item-price" min="1" value="${escapeHTML(d.firstItem.price)}" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">Prep / Turnaround Time</label>
                  <input type="text" id="wz-item-prep" value="${escapeHTML(d.firstItem.prepTime)}" placeholder="25 mins" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                </div>
              </div>

              ${
                isFood
                  ? `<div>
                      <label class="block text-xs font-bold text-sqink mb-1">Food Type (Required for Food) *</label>
                      <select id="wz-item-diet" class="w-full min-h-[44px] px-3 rounded-xl border border-sqborder text-sm bg-white">
                        <option value="veg" ${d.firstItem.diet === 'veg' ? 'selected' : ''}>🟢 Pure Veg</option>
                        <option value="egg" ${d.firstItem.diet === 'egg' ? 'selected' : ''}>🟠 Contains Egg</option>
                        <option value="nonveg" ${d.firstItem.diet === 'nonveg' ? 'selected' : ''}>🟤 Non-Veg</option>
                      </select>
                    </div>`
                  : ''
              }

              <div class="flex gap-3 pt-2">
                <button onclick="window.nl.wizardBack(1)" class="min-h-[46px] px-5 rounded-xl border border-sqborder font-bold text-sm">← Back</button>
                <button onclick="window.nl.wizardNext(2)" class="flex-1 min-h-[46px] rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white font-bold text-sm">Next: Store Rules →</button>
              </div>
            </div>
            `
            : `
            <div class="space-y-4">
              <div>
                <h1 class="text-xl font-extrabold text-sqink">Step 3: Store Pickup, Delivery & Hours</h1>
                <p class="text-xs text-sqslate mt-0.5">Choose how neighbors can receive orders from you.</p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="flex items-center gap-3 p-4 rounded-xl border border-sqborder cursor-pointer">
                  <input type="checkbox" id="wz-pickup" ${d.supportsPickup ? 'checked' : ''} class="w-5 h-5" />
                  <div>
                    <div class="text-xs font-extrabold text-sqink">Self-Pickup Allowed</div>
                    <div class="text-[11px] text-sqslate">Neighbors collect from your door</div>
                  </div>
                </label>
                <label class="flex items-center gap-3 p-4 rounded-xl border border-sqborder cursor-pointer">
                  <input type="checkbox" id="wz-delivery" ${d.supportsDelivery ? 'checked' : ''} class="w-5 h-5" />
                  <div>
                    <div class="text-xs font-extrabold text-sqink">Local Delivery</div>
                    <div class="text-[11px] text-sqslate">Deliver within your street/apartment</div>
                  </div>
                </label>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">Delivery Radius (km)</label>
                  <input type="number" id="wz-radius" step="0.5" min="0.5" value="${escapeHTML(d.deliveryRadiusKm)}" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-sqink mb-1">Operating Hours</label>
                  <input type="text" id="wz-hours" value="${escapeHTML(d.hours)}" placeholder="8:00 AM – 8:00 PM" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
                </div>
              </div>

              <div class="flex gap-3 pt-2">
                <button onclick="window.nl.wizardBack(2)" class="min-h-[46px] px-5 rounded-xl border border-sqborder font-bold text-sm">← Back</button>
                <button onclick="window.nl.finishWizard()" class="flex-1 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm">✓ Launch My Storefront</button>
              </div>
            </div>
            `
        }
      </div>
    </div>
  `;
}
