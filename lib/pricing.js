// Single source of truth for order money maths.
// Used by the cart summary, the checkout (server side) and the seed script,
// so the customer always sees exactly what the server will charge.

/**
 * @param {number} subtotal - sum of price × quantity, in whole rupees
 * @param {{ deliveryCharge: number, freeDeliveryAbove: number }} settings
 */
export function calculateTotals(subtotal, settings) {
  const deliveryCharge =
    subtotal > 0 && subtotal < settings.freeDeliveryAbove ? settings.deliveryCharge : 0;
  return { subtotal, deliveryCharge, total: subtotal + deliveryCharge };
}

/** Sum of price × quantity for a list of { price, quantity } lines. */
export function sumLines(lines) {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}
