import { getVerticalById, isFoodVertical } from '../data/verticals.js';
import { getLoggedInBusiness, state } from '../services/store.js';
import { formatINR, formatTimeAgo, renderDietBadgeHTML } from '../utils/format.js';
import { escapeHTML, isValidFSSAI } from '../utils/sanitize.js';
import { buildOwnerStatusWhatsAppText, buildWhatsAppLink } from '../utils/whatsapp.js';

export function renderOwnerConsole(t) {
  const biz = getLoggedInBusiness();
  if (!biz) return '';

  // RBAC Data Isolation: strictly filter orders belonging to logged-in owner's business
  const myOrders = state.orders.filter((o) => o.bizId === biz.id);
  const newOrders = myOrders.filter((o) => o.status === 'placed');
  const inProgressOrders = myOrders.filter((o) => o.status === 'accepted' || o.status === 'preparing');
  const readyOrders = myOrders.filter((o) => o.status === 'ready');
  const historyOrders = myOrders.filter((o) => o.status === 'completed' || o.status === 'cancelled');

  const todayEarnings = myOrders
    .filter((o) => o.status !== 'cancelled' && o.status !== 'spam' && o.status !== 'pending_verification')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  return `
    <div class="max-w-[1440px] mx-auto px-3 sm:px-6 py-5 space-y-5">
      <!-- Top Master Header & Shop Open/Closed Switch -->
      <div class="bg-white rounded-2xl border border-sqborder p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-sqblue-50 text-sqblue-700 text-[11px] font-bold">Owner Console</span>
            <span class="text-xs text-sqslate">${escapeHTML(biz.area)} • ${escapeHTML(biz.city)}</span>
          </div>
          <h1 class="text-lg sm:text-xl font-extrabold text-sqink mt-1">${escapeHTML(biz.name)}</h1>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button onclick="window.nl.openSpecialModal()" class="min-h-[44px] px-4 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition">
            <span>🎉</span>
            <span>+ Create Batch Special</span>
          </button>

          <!-- Global Master Open/Closed Switch -->
          <button onclick="window.nl.toggleShopOpen()" class="min-h-[44px] px-4 rounded-xl border-2 font-extrabold text-xs sm:text-sm flex items-center gap-2 transition ${
            biz.isOpen
              ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
              : 'border-red-300 bg-red-50 text-red-700'
          }">
            <span>${biz.isOpen ? '🟢' : '🔴'}</span>
            <span>${escapeHTML(biz.isOpen ? t('shop_open_switch') : t('shop_closed_switch'))}</span>
          </button>

          <button onclick="window.nl.logoutOwner()" class="min-h-[44px] px-4 rounded-xl border border-sqborder hover:bg-sqbg text-xs font-bold text-sqslate">
            Sign Out
          </button>
        </div>
      </div>

      <!-- Top KPI Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="bg-white rounded-2xl border border-sqborder p-4">
          <div class="text-xs font-bold text-sqslate">${escapeHTML(t('kpi_new'))}</div>
          <div class="text-2xl font-extrabold text-sqblue-600 mt-1">${newOrders.length}</div>
        </div>
        <div class="bg-white rounded-2xl border border-sqborder p-4">
          <div class="text-xs font-bold text-sqslate">${escapeHTML(t('kpi_progress'))}</div>
          <div class="text-2xl font-extrabold text-saffron-600 mt-1">${inProgressOrders.length}</div>
        </div>
        <div class="bg-white rounded-2xl border border-sqborder p-4">
          <div class="text-xs font-bold text-sqslate">${escapeHTML(t('kpi_ready'))}</div>
          <div class="text-2xl font-extrabold text-emerald-600 mt-1">${readyOrders.length}</div>
        </div>
        <div class="bg-white rounded-2xl border border-sqborder p-4">
          <div class="text-xs font-bold text-sqslate">${escapeHTML(t('kpi_earnings'))}</div>
          <div class="text-2xl font-extrabold text-sqink mt-1">${formatINR(todayEarnings)}</div>
        </div>
      </div>

      <!-- Primary Console Tabs -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button onclick="window.nl.setOwnerTab('orders')" class="min-h-[44px] px-5 rounded-xl font-bold text-xs sm:text-sm transition ${state.ownerTab === 'orders' ? 'bg-sqink text-white' : 'bg-white border border-sqborder text-sqink hover:bg-sqbg'}">
          📋 ${escapeHTML(t('tab_orders'))} (${newOrders.length + inProgressOrders.length + readyOrders.length})
        </button>
        <button onclick="window.nl.setOwnerTab('catalog')" class="min-h-[44px] px-5 rounded-xl font-bold text-xs sm:text-sm transition ${state.ownerTab === 'catalog' ? 'bg-sqink text-white' : 'bg-white border border-sqborder text-sqink hover:bg-sqbg'}">
          📦 ${escapeHTML(t('tab_catalog'))} (${biz.items.length})
        </button>
        <button onclick="window.nl.setOwnerTab('tiffin')" class="min-h-[44px] px-5 rounded-xl font-bold text-xs sm:text-sm transition ${state.ownerTab === 'tiffin' ? 'bg-sqink text-white' : 'bg-white border border-sqborder text-sqink hover:bg-sqbg'}">
          🍱 Monthly Tiffin Passes (${state.tiffinPasses.filter((p) => p.bizId === biz.id || biz.id === 'biz-1').length})
        </button>
        <button onclick="window.nl.setOwnerTab('settings')" class="min-h-[44px] px-5 rounded-xl font-bold text-xs sm:text-sm transition ${state.ownerTab === 'settings' ? 'bg-sqink text-white' : 'bg-white border border-sqborder text-sqink hover:bg-sqbg'}">
          ⚙️ ${escapeHTML(t('tab_settings'))}
        </button>
      </div>

      ${
        state.ownerTab === 'orders'
          ? renderOrdersQueue(biz, { newOrders, inProgressOrders, readyOrders, historyOrders }, t)
          : state.ownerTab === 'catalog'
          ? renderCatalogManager(biz, t)
          : state.ownerTab === 'tiffin'
          ? renderTiffinPassesTab(biz)
          : renderStoreProfile(biz, t)
      }

      ${state.showSpecialModal ? renderBatchSpecialModal(biz) : ''}
    </div>
  `;
}

function renderOrdersQueue(biz, buckets, t) {
  const { newOrders, inProgressOrders, readyOrders, historyOrders } = buckets;
  const subTab = state.ownerOrderTab;

  const q = state.ownerHistorySearch.trim().toLowerCase();
  const filteredHistory = q
    ? historyOrders.filter((o) => `${o.id} ${o.customerName} ${o.customerPhone}`.toLowerCase().includes(q))
    : historyOrders;

  const quarantined = (state.unsavedInquiries || []).filter((i) => i.bizId === biz.id || biz.id === 'biz-1');

  const activeList =
    subTab === 'placed'
      ? newOrders
      : subTab === 'preparing'
      ? inProgressOrders
      : subTab === 'ready'
      ? readyOrders
      : filteredHistory;

  return `
    <div class="space-y-4">
      <!-- Order Stage Tabs -->
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <button onclick="window.nl.setOwnerOrderTab('placed')" class="min-h-[44px] px-3 rounded-xl border text-xs font-extrabold transition ${subTab === 'placed' ? 'bg-sqblue-600 text-white border-sqblue-600' : 'bg-white border-sqborder text-sqink'}">
          🔔 New Requests (${newOrders.length})
        </button>
        <button onclick="window.nl.setOwnerOrderTab('preparing')" class="min-h-[44px] px-3 rounded-xl border text-xs font-extrabold transition ${subTab === 'preparing' ? 'bg-saffron-600 text-white border-saffron-600' : 'bg-white border-sqborder text-sqink'}">
          🍳 In Progress (${inProgressOrders.length})
        </button>
        <button onclick="window.nl.setOwnerOrderTab('ready')" class="min-h-[44px] px-3 rounded-xl border text-xs font-extrabold transition ${subTab === 'ready' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-sqborder text-sqink'}">
          🛍️ Ready / Handover (${readyOrders.length})
        </button>
        <button onclick="window.nl.setOwnerOrderTab('history')" class="min-h-[44px] px-3 rounded-xl border text-xs font-extrabold transition ${subTab === 'history' ? 'bg-sqink text-white border-sqink' : 'bg-white border-sqborder text-sqink'}">
          🗂️ History (${historyOrders.length})
        </button>
        <button onclick="window.nl.setOwnerOrderTab('quarantine')" class="min-h-[44px] px-3 rounded-xl border text-xs font-extrabold transition ${subTab === 'quarantine' ? 'bg-red-700 text-white border-red-700' : 'bg-white border-red-200 text-red-700 hover:bg-red-50'}">
          🛡️ Unsaved Inquiries (${quarantined.length})
        </button>
      </div>

      ${
        subTab === 'history'
          ? `<input type="text" value="${escapeHTML(state.ownerHistorySearch)}" oninput="window.nl.setOwnerHistorySearch(this.value)" placeholder="Search past orders by Order ID, Customer Name, or Phone..." class="w-full max-w-md min-h-[44px] px-3.5 rounded-xl bg-white border border-sqborder text-sm" />`
          : ''
      }

      ${
        subTab === 'quarantine'
          ? renderQuarantineList(quarantined)
          : activeList.length === 0
          ? `<div class="bg-white rounded-2xl border border-sqborder p-8 text-center text-sm text-sqslate">No orders in this queue right now.</div>`
          : `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              ${activeList.map((o) => renderOrderCard(biz, o, t)).join('')}
            </div>`
      }
    </div>
  `;
}

function renderQuarantineList(quarantined) {
  if (quarantined.length === 0) {
    return `<div class="bg-white rounded-2xl border border-sqborder p-8 text-center text-sm text-sqslate">🎉 No spam or unsaved inquiries in quarantine.</div>`;
  }
  return `
    <div class="space-y-3">
      <div class="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-900 font-semibold">
        🛡️ <strong>Spam Quarantine:</strong> Messages without a valid <code>#ORD-XXXX</code> reference token are isolated here so they never interrupt active kitchen prep.
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${quarantined
          .map(
            (q) => `
          <div class="bg-white rounded-2xl border border-red-200 p-4 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono text-xs font-extrabold text-sqink">+91 ${escapeHTML(q.senderPhone)}</span>
              <span class="px-2 py-0.5 rounded bg-red-50 text-red-700 text-[10px] font-extrabold">${escapeHTML(q.reason)}</span>
            </div>
            <p class="text-xs text-sqslate bg-sqbg rounded-xl p-3 border border-sqborder">"${escapeHTML(q.message)}"</p>
            <div class="flex items-center gap-2">
              <button onclick="window.nl.handleInquiry('${q.id}', true)" class="flex-1 min-h-[42px] px-3 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-extrabold transition">
                🚫 Block Number
              </button>
              <button onclick="window.nl.handleInquiry('${q.id}', false)" class="min-h-[42px] px-4 rounded-xl border border-sqborder hover:bg-sqbg text-xs font-bold text-sqink">
                Dismiss
              </button>
            </div>
          </div>`
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderOrderCard(biz, order, t) {
  const waText = buildOwnerStatusWhatsAppText(order, biz, t);
  const waLink = buildWhatsAppLink(order.customerPhone, waText);

  return `
    <div class="bg-white rounded-2xl border border-sqborder p-4 sm:p-5 flex flex-col justify-between gap-4">
      <div class="space-y-3">
        <div class="flex items-start justify-between gap-2">
          <div>
            <span class="font-mono text-sm font-extrabold text-sqink">${escapeHTML(order.id)}</span>
            <span class="text-[11px] text-sqslate ml-2">${formatTimeAgo(order.createdAt)}</span>
            <div class="font-bold text-sm text-sqink mt-1">${escapeHTML(order.customerName)}</div>
            <div class="text-xs text-sqslate">+91 ${escapeHTML(order.customerPhone)}</div>
          </div>
          <div class="text-right">
            <div class="text-base font-extrabold text-sqink">${formatINR(order.total)}</div>
            <span class="inline-block mt-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${order.fulfillmentMode === 'pickup' ? 'bg-sqblue-50 text-sqblue-700' : 'bg-saffron-50 text-saffron-700'}">
              ${order.fulfillmentMode === 'pickup' ? t('mode_pickup') : t('mode_delivery')}
            </span>
          </div>
        </div>

        ${
          order.customerAddress
            ? `<div class="text-xs bg-sqbg rounded-xl px-3 py-2 border border-sqborder text-sqslate">📍 ${escapeHTML(order.customerAddress)}</div>`
            : ''
        }

        ${renderOrderMemoryBadge(order)}

        <div class="space-y-1.5 border-t border-sqborder pt-2.5">
          ${order.items
            .map(
              (it) => `
            <div class="flex items-start justify-between gap-2 text-xs">
              <div>
                <span class="font-bold text-sqink">${it.qty} × ${escapeHTML(it.name)}</span>
                ${it.note ? `<div class="text-[11px] text-saffron-700 font-semibold">Note: ${escapeHTML(it.note)}</div>` : ''}
              </div>
              <span class="font-bold text-sqink shrink-0">${formatINR(it.price * it.qty)}</span>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="space-y-2 pt-2 border-t border-sqborder">
        ${
          order.status === 'placed'
            ? `<div class="grid grid-cols-3 gap-2">
                <button onclick="window.nl.setOrderStatus('${order.id}', 'accepted')" class="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">${escapeHTML(t('btn_accept'))}</button>
                <button onclick="window.nl.setOrderStatus('${order.id}', 'cancelled')" class="min-h-[44px] rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-extrabold">${escapeHTML(t('btn_decline'))}</button>
                <button onclick="window.nl.markSpam('${order.id}')" class="min-h-[44px] rounded-xl bg-slate-100 hover:bg-red-700 hover:text-white text-slate-700 text-xs font-extrabold transition">🚫 Mark Spam</button>
              </div>`
            : order.status === 'accepted'
            ? `<button onclick="window.nl.setOrderStatus('${order.id}', 'preparing')" class="w-full min-h-[44px] rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-extrabold">${escapeHTML(t('btn_mark_preparing'))}</button>`
            : order.status === 'preparing'
            ? `<button onclick="window.nl.setOrderStatus('${order.id}', 'ready')" class="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">${escapeHTML(order.fulfillmentMode === 'pickup' ? t('btn_mark_ready_pickup') : t('btn_mark_out_delivery'))}</button>`
            : order.status === 'ready'
            ? `<button onclick="window.nl.setOrderStatus('${order.id}', 'completed')" class="w-full min-h-[44px] rounded-xl bg-sqink hover:bg-slate-800 text-white text-xs font-extrabold">${escapeHTML(t('btn_mark_completed'))}</button>`
            : `<div class="text-center text-xs font-bold text-sqslate py-1 uppercase">${escapeHTML(order.status)}</div>`
        }

        <a href="${waLink}" target="_blank" rel="noopener noreferrer" class="w-full min-h-[42px] rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 transition">
          <span>💬</span>
          <span>Share via Personal WhatsApp (wa.me)</span>
        </a>
      </div>
    </div>
  `;
}

function renderCatalogManager(biz, t) {
  const v = getVerticalById(biz.vertical);
  const isFood = isFoodVertical(biz.vertical);

  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-extrabold text-base text-sqink">Catalog & Quick-Stock Toggle</h2>
          <p class="text-xs text-sqslate">Tap the switch to pause an item immediately when batter or ingredients finish.</p>
        </div>
        <button onclick="document.getElementById('add-item-box').classList.toggle('hidden')" class="min-h-[44px] px-4 rounded-xl bg-sqblue-600 hover:bg-sqblue-700 text-white text-xs font-bold">
          ${escapeHTML(t('add_new_item_btn'))}
        </button>
      </div>

      <!-- Inline Add New Item Form -->
      <form id="add-item-box" onsubmit="window.nl.submitNewItem(event)" class="hidden bg-white rounded-2xl border border-sqborder p-5 space-y-4">
        <div class="font-extrabold text-sm text-sqink">Add New Product / Service (${v.icon} ${escapeHTML(t(v.labelKey))})</div>
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input type="text" id="new-it-name" required placeholder="Item Name (English / Regional)" class="sm:col-span-2 min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
          <input type="text" id="new-it-cat" placeholder="Category" value="${escapeHTML(v.subcategories[0] || 'Specials')}" class="min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
          <input type="number" id="new-it-price" required min="1" placeholder="Price ₹" oninput="window.nl.calcPaisaCheck()" class="min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="text" id="new-it-prep" placeholder="Prep / Turnaround (e.g. 25 mins)" class="min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
          ${
            isFood
              ? `<select id="new-it-diet" class="min-h-[44px] px-3 rounded-xl border border-sqborder text-sm bg-white">
                  <option value="veg">🟢 Pure Veg</option>
                  <option value="egg">🟠 Contains Egg</option>
                  <option value="nonveg">🟤 Non-Veg</option>
                </select>`
              : `<input type="hidden" id="new-it-diet" value="na" />`
          }
          <button type="submit" class="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">Save Item to Store</button>
        </div>

        <!-- Expandable "Paisa Check" Margin Helper -->
        <details class="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5">
          <summary class="cursor-pointer text-xs font-extrabold text-amber-950 flex items-center justify-between">
            <span>💰 Check My Profit (Paisa Check Margin Helper)</span>
            <span class="text-[11px] font-bold text-amber-800">Tap to calculate</span>
          </summary>
          <div class="mt-3 space-y-3">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label class="block text-[11px] font-bold text-sqslate mb-1">Ingredient Cost (₹)</label>
                <input type="number" id="pc-ing" min="0" value="45" oninput="window.nl.calcPaisaCheck()" class="w-full min-h-[40px] px-3 rounded-lg border border-sqborder bg-white text-xs font-bold" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-sqslate mb-1">Packaging Cost (₹)</label>
                <input type="number" id="pc-pack" min="0" value="12" oninput="window.nl.calcPaisaCheck()" class="w-full min-h-[40px] px-3 rounded-lg border border-sqborder bg-white text-xs font-bold" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-sqslate mb-1">Gas / Overhead (₹)</label>
                <input type="number" id="pc-gas" min="0" value="10" oninput="window.nl.calcPaisaCheck()" class="w-full min-h-[40px] px-3 rounded-lg border border-sqborder bg-white text-xs font-bold" />
              </div>
            </div>
            <div id="pc-result" class="rounded-xl bg-white border border-amber-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-sqslate">Total Cost: <strong>₹67</strong> (Ingredients + Packaging + Gas)</span>
              <span class="font-extrabold text-emerald-700">Enter Selling Price above to see Net Profit</span>
            </div>
          </div>
        </details>
      </form>

      <!-- Catalog Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${biz.items
          .map(
            (it) => `
          <div class="bg-white rounded-2xl border border-sqborder p-4 flex items-center justify-between gap-3">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2">
                ${renderDietBadgeHTML(it.diet)}
                <span class="text-[11px] font-bold text-sqslate">${escapeHTML(it.category)}</span>
              </div>
              <div class="font-extrabold text-sm text-sqink mt-1 truncate">${escapeHTML(it.name)}</div>
              <div class="text-xs font-bold text-sqink mt-0.5">${formatINR(it.price)} • <span class="font-normal text-sqslate">${escapeHTML(it.prepTime)}</span></div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <button onclick="window.nl.toggleItemStock('${it.id}')" class="min-h-[44px] px-3.5 rounded-xl text-xs font-extrabold border transition ${
              it.inStock
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : 'bg-slate-100 text-slate-600 border-slate-300'
            }">
                ${it.inStock ? '✓ ' + escapeHTML(t('in_stock')) : '✕ ' + escapeHTML(t('sold_out'))}
              </button>
              <button onclick="window.nl.deleteItem('${it.id}')" class="min-w-[44px] min-h-[44px] rounded-xl border border-sqborder hover:bg-red-50 hover:text-red-700 text-xs font-bold" title="Delete Item">🗑️</button>
            </div>
          </div>`
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderStoreProfile(biz, t) {
  const isFood = isFoodVertical(biz.vertical);
  const hasFssai = isFood && isValidFSSAI(biz.fssaiNumber);

  return `
    <div class="bg-white rounded-2xl border border-sqborder p-5 sm:p-6 max-w-2xl space-y-4">
      <h2 class="font-extrabold text-base text-sqink">Storefront Profile & Compliance</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div class="p-3.5 rounded-xl bg-sqbg border border-sqborder">
          <div class="font-bold text-sqslate">Owner</div>
          <div class="font-extrabold text-sqink mt-0.5">${escapeHTML(biz.ownerName)}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-sqbg border border-sqborder">
          <div class="font-bold text-sqslate">WhatsApp & UPI</div>
          <div class="font-extrabold text-sqink mt-0.5">+91 ${escapeHTML(biz.phone)} • ${escapeHTML(biz.upiId || 'Not set')}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-sqbg border border-sqborder">
          <div class="font-bold text-sqslate">Public Street / Landmark</div>
          <div class="font-extrabold text-sqink mt-0.5">${escapeHTML(biz.area)}, ${escapeHTML(biz.street)}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
          <div class="font-bold text-emerald-800">Private Door No. (Hidden from Public)</div>
          <div class="font-extrabold text-emerald-950 mt-0.5">${escapeHTML(biz.privateDoorNo || 'Not set')}</div>
        </div>
      </div>

      ${
        isFood
          ? `<div class="p-4 rounded-xl border ${hasFssai ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'} text-xs">
              <div class="font-extrabold">${hasFssai ? '✓ FSSAI Reg. Verified: ' + escapeHTML(biz.fssaiNumber) : '🏠 Home-Based Micro Kitchen (No FSSAI Entered)'}</div>
            </div>`
          : ''
      }
    </div>
  `;
}

function renderOrderMemoryBadge(order) {
  const mem = order.memoryCard || state.customerMemories[order.customerPhone];
  if (!mem) return '';

  const hasTailoring =
    mem.measurements &&
    (mem.measurements.bust || mem.measurements.waist || mem.measurements.shoulder || mem.measurements.sleeve);
  const allergies = Array.isArray(mem.allergyTags) ? mem.allergyTags : [];

  return `
    <div class="rounded-xl bg-sqblue-50/70 border border-sqblue-200 p-2.5 text-[11px] space-y-1">
      <div class="font-extrabold text-sqblue-800">🧠 Customer Memory Card</div>
      ${
        hasTailoring
          ? `<div class="text-sqink font-semibold">
               📏 Bust: ${escapeHTML(mem.measurements.bust || '-')} • Waist: ${escapeHTML(mem.measurements.waist || '-')} • Shoulder: ${escapeHTML(mem.measurements.shoulder || '-')} • Sleeve: ${escapeHTML(mem.measurements.sleeve || '-')}
             </div>`
          : `<div class="text-sqink font-semibold">
               🌶️ ${escapeHTML(mem.spicePref || 'Medium')} • 💧 ${escapeHTML(mem.oilPref || 'Normal')}
               ${allergies.length ? `• ⚠️ ${escapeHTML(allergies.join(', '))}` : ''}
             </div>`
      }
    </div>
  `;
}

function renderTiffinPassesTab(biz) {
  const passes = state.tiffinPasses.filter((p) => p.bizId === biz.id || biz.id === 'biz-1');
  const activeTomorrow = passes.filter((p) => !p.skipTomorrow).length;
  const skippedTomorrow = passes.filter((p) => p.skipTomorrow).length;

  return `
    <div class="space-y-4">
      <div class="bg-white rounded-2xl border border-sqborder p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-extrabold text-base text-sqink">Monthly Tiffin Passes &amp; Meal Credits</h2>
          <p class="text-xs text-sqslate">
            Tomorrow's Kitchen Prep Sheet Count: <strong class="text-emerald-700">${activeTomorrow} boxes active</strong> • <strong class="text-amber-700">${skippedTomorrow} skipped (auto-credited)</strong>
          </p>
        </div>
        <button onclick="window.nl.openPage(5)" class="min-h-[42px] px-4 rounded-xl bg-sqink text-white text-xs font-extrabold">
          View Kitchen Prep Sheet →
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        ${passes
          .map(
            (p) => `
          <div class="bg-white rounded-2xl border ${p.skipTomorrow ? 'border-amber-300 bg-amber-50/30' : 'border-sqborder'} p-4 space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="font-extrabold text-sm text-sqink">${escapeHTML(p.customerName)}</div>
                <div class="text-xs text-sqslate">+91 ${escapeHTML(p.customerPhone)} • ${escapeHTML(p.flat)}</div>
              </div>
              <span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold ${p.skipTomorrow ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}">
                ${p.skipTomorrow ? '⏸ Skipped Tomorrow' : '✓ Active Tomorrow'}
              </span>
            </div>

            <div class="rounded-xl bg-sqbg border border-sqborder p-3 flex items-center justify-between text-xs">
              <span class="text-sqslate font-semibold">${escapeHTML(p.planName)}</span>
              <strong class="text-sqblue-700 text-sm">${p.remainingMeals} / ${p.totalMeals} meals left</strong>
            </div>

            <button onclick="window.nl.toggleTiffinSkip('${p.id}')" class="w-full min-h-[42px] rounded-xl text-xs font-extrabold transition ${
              p.skipTomorrow
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-sqink hover:bg-slate-800 text-white'
            }">
              ${p.skipTomorrow ? '↺ Restore Tomorrow Meal' : '⏸ Skip Tomorrow (+1 Credit)'}
            </button>
          </div>`
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderBatchSpecialModal(biz) {
  const isFood = isFoodVertical(biz.vertical);
  return `
    <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4" onclick="if(event.target===this) window.nl.closeSpecialModal()">
      <form onsubmit="window.nl.submitBatchSpecial(event)" class="bg-white rounded-2xl border border-sqborder max-w-md w-full overflow-hidden shadow-2xl">
        <div class="px-5 py-4 border-b border-sqborder flex items-center justify-between">
          <div>
            <div class="text-[11px] font-extrabold uppercase text-saffron-700">Festival / Weekend Drop Generator</div>
            <h3 class="text-base font-extrabold text-sqink">Create Batch Special</h3>
          </div>
          <button type="button" onclick="window.nl.closeSpecialModal()" class="min-w-[40px] min-h-[40px] rounded-xl border border-sqborder hover:bg-sqbg font-bold">✕</button>
        </div>

        <div class="p-5 space-y-3.5 text-xs sm:text-sm">
          <div>
            <label class="block text-xs font-bold text-sqink mb-1">Batch Special Title</label>
            <input type="text" id="sp-title" required placeholder="e.g. Sunday Mutton Biryani / Diwali Sweet Box" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-sqink mb-1">Price per Box (₹)</label>
              <input type="number" id="sp-price" required min="1" value="280" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold text-sqink mb-1">Max Box Cap</label>
              <input type="number" id="sp-cap" required min="1" max="200" value="15" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-sqink mb-1">Cutoff Time</label>
              <input type="text" id="sp-cutoff" required value="Sun 10:30 AM" class="w-full min-h-[44px] px-3.5 rounded-xl border border-sqborder text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold text-sqink mb-1">Diet / Tag</label>
              ${
                isFood
                  ? `<select id="sp-diet" class="w-full min-h-[44px] px-3 rounded-xl border border-sqborder text-sm bg-white">
                      <option value="veg">🟢 Pure Veg</option>
                      <option value="nonveg">🟤 Non-Veg</option>
                      <option value="egg">🟠 Egg</option>
                    </select>`
                  : `<input type="hidden" id="sp-diet" value="na" />`
              }
            </div>
          </div>

          <button type="submit" class="w-full min-h-[46px] rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-extrabold text-sm transition">
            🎉 Publish Limited Batch Drop
          </button>
        </div>
      </form>
    </div>
  `;
}
