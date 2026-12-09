/**
 * Formatting helpers for Indian Rupees (₹), dates, and bilingual display.
 */

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return '₹' + num.toLocaleString('en-IN');
}

export function formatTimeAgo(isoString) {
  if (!isoString) return '';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function getFirstName(fullName) {
  return String(fullName || '').trim().split(/\s+/)[0] || '';
}

export function generateOrderId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${num}`;
}

export function renderDietBadgeHTML(diet) {
  if (!diet || diet === 'na') return '';
  const label = diet === 'veg' ? 'Veg' : diet === 'egg' ? 'Egg' : 'Non-Veg';
  return `<span class="diet-badge ${diet}" title="${label}" aria-label="${label}"></span>`;
}
