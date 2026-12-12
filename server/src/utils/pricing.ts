const FREE_DELIVERY_ABOVE = 999;
const DELIVERY_CHARGE = 49;

type Line = { price: number; originalPrice: number; quantity: number };

export function calcTotals(lines: Line[]) {
  const subtotal = lines.reduce((sum, l) => sum + l.originalPrice * l.quantity, 0);
  const payable = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const discount = subtotal - payable;
  const deliveryCharge = payable === 0 || payable >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_CHARGE;
  return { subtotal, discount, deliveryCharge, total: payable + deliveryCharge };
}
