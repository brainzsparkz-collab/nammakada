/**
 * NammaLocal Cross-Platform Core SDK (Web, Android, iOS)
 * Zero DOM dependencies: safe to import from Browser ES Modules, React Native, or Capacitor.
 */

export { configurePlatform, getPlatform } from './platform.js';
export { createNammaLocalClient } from './apiClient.js';

export { createTranslator, LANGUAGES } from '../i18n/index.js';
export { LOCATION_HIERARCHY, getStates, getCitiesForState, getAreasForCity, getStreetTagsForArea, getAllStreetTags } from '../data/locations.js';
export { VERTICALS, getVerticalById, isFoodVertical } from '../data/verticals.js';
export { SEED_BUSINESSES, SEED_ORDERS } from '../data/seed.js';

export {
  escapeHTML,
  sanitizeText,
  isValidIndianMobile,
  normalizeIndianMobile,
  isValidFSSAI,
  isValidPin,
  MAX_ITEM_QTY_PER_ORDER,
  clampOrderQuantity,
} from '../utils/sanitize.js';

export {
  formatINR,
  formatTimeAgo,
  getFirstName,
  generateOrderId,
  renderDietBadgeHTML,
} from '../utils/format.js';

export {
  buildCustomerOrderWhatsAppText,
  buildOwnerStatusWhatsAppText,
  buildWhatsAppLink,
  buildUpiDeepLink,
} from '../utils/whatsapp.js';
