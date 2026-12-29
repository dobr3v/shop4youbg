import { describe, it, expect } from 'vitest';
import { calculateTotal, normalizeOrder, orderSchema } from '../lib/order';
const order = { name: 'Мария Иванова', phone: '0888123456', email: 'maria@example.com', officeCode: '1000', address: 'София, офис Еконт Център', note: '', message: 'С обич!', quantity: 1, card: false, wrapping: false, upsell: false, orderId: 'S4Y-AB123456' };
describe('Gift order rules', () => {
  it('costs €19.99 per set and recalculates quantity', () => { expect(calculateTotal(order)).toBe(19.99); expect(calculateTotal({...order, quantity: 3})).toBe(59.97); });
  it('adds €3 once for a card', () => { expect(calculateTotal({...order, quantity: 2, card: true})).toBe(42.98); });
  it('adds €2 once for wrapping', () => { expect(calculateTotal({...order, wrapping: true})).toBe(21.99); });
  it('adds €15.99 for the single upsell', () => { expect(calculateTotal({...order, card: true, wrapping: true, upsell: true})).toBe(40.98); });
  it('requires a full name', () => { expect(orderSchema.safeParse({...order, name: ''}).success).toBe(false); expect(orderSchema.safeParse({...order, name: 'Мария'}).success).toBe(false); });
  it('requires a valid phone', () => { expect(orderSchema.safeParse({...order, phone: ''}).success).toBe(false); expect(orderSchema.safeParse({...order, phone: 'abc12345678'}).success).toBe(false); });
  it('requires a valid email', () => { expect(orderSchema.safeParse({...order, email: ''}).success).toBe(false); expect(orderSchema.safeParse({...order, email: 'invalid'}).success).toBe(false); });
  it('requires a selected office code', () => { expect(orderSchema.safeParse({...order, officeCode: ''}).success).toBe(false); });
  it('requires a delivery address', () => { expect(orderSchema.safeParse({...order, address: ''}).success).toBe(false); expect(orderSchema.safeParse(order).success).toBe(true); });
  it('does not send an unselected card message', () => { expect(normalizeOrder(order).message).toBe(''); expect(normalizeOrder({...order, card:true}).message).toBe('С обич!'); });
});
