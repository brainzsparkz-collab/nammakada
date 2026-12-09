/**
 * Localized WhatsApp message builders and UPI deep-link helpers.
 */

import { formatINR } from './format.js';

export function buildCustomerOrderWhatsAppText(order, business, t) {
  const itemsText = (order.items || [])
    .map((it) => `• ${it.qty} × ${it.name} (${formatINR(it.price * it.qty)})${it.note ? ` [${it.note}]` : ''}`)
    .join('\n');

  const modeLabel = order.fulfillmentMode === 'pickup' ? t('mode_pickup') : t('mode_delivery');

  return [
    `🙏 *${business.name}*`,
    `${t('wa_order_id')}: *${order.id}*`,
    `${t('wa_customer')}: ${order.customerName} (+91 ${order.customerPhone})`,
    `${t('wa_mode')}: ${modeLabel}${order.customerAddress ? ` — ${order.customerAddress}` : ''}`,
    ``,
    itemsText,
    ``,
    `*${t('total')}: ${formatINR(order.total)}*`,
    business.upiId ? `UPI ID: ${business.upiId}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildOwnerStatusWhatsAppText(order, business, t) {
  const statusMap = {
    placed: t('status_placed'),
    accepted: t('status_accepted'),
    preparing: t('status_preparing'),
    ready: order.fulfillmentMode === 'pickup' ? t('status_ready_pickup') : t('status_out_delivery'),
    completed: t('status_completed'),
    cancelled: t('status_cancelled'),
  };

  const statusText = statusMap[order.status] || order.status;
  const lines = [
    `🙏 ${t('wa_greeting')} ${order.customerName}!`,
    `*${business.name}* — ${t('wa_order_update')} *${order.id}*`,
    `${t('wa_current_status')}: *${statusText}*`,
  ];

  if (order.status === 'accepted' || order.status === 'ready') {
    if (order.fulfillmentMode === 'pickup' && business.privateDoorNo) {
      lines.push(`📍 ${t('pickup_door_label')}: ${business.privateDoorNo}, ${business.street}, ${business.area}`);
    }
  }

  lines.push(`${t('total')}: ${formatINR(order.total)}`);
  if (business.upiId && order.status !== 'cancelled') {
    const upiUri = buildUpiDeepLink(business.upiId, business.name, order.total, order.id);
    lines.push(`💳 Pay via UPI: ${upiUri}`);
  }
  return lines.join('\n');
}

export function buildWhatsAppLink(phone, messageText) {
  const digits = String(phone || '').replace(/\D/g, '').slice(-10);
  const fullPhone = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(messageText)}`;
}

export function buildUpiDeepLink(upiIdOrOpts, payeeName, amount, orderId) {
  const opts =
    upiIdOrOpts && typeof upiIdOrOpts === 'object'
      ? upiIdOrOpts
      : { upiId: upiIdOrOpts, payeeName, amount, orderId };
  if (!opts.upiId) return '#';
  const params = new URLSearchParams({
    pa: opts.upiId,
    pn: opts.payeeName || 'NammaLocal',
    am: String(Number(opts.amount) || 0),
    cu: 'INR',
    tr: opts.orderId || 'NL-ORDER',
    tn: `NammaLocal ${opts.orderId || ''}`.trim(),
  });
  return `upi://pay?${params.toString()}`;
}
