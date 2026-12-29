import { z } from 'zod';

export const orderSchema = z.object({
  name: z.string().trim().min(3, 'Въведете име и фамилия.').max(100, 'Името е твърде дълго.').refine(v => v.split(/\s+/).length >= 2, 'Въведете име и фамилия.'),
  phone: z.string().trim().regex(/^\+?[\d\s()-]{8,20}$/, 'Въведете валиден телефонен номер.').refine(v => v.replace(/\D/g, '').length >= 8, 'Въведете валиден телефонен номер.'),
  email: z.string().trim().email('Въведете валиден имейл адрес.').max(255, 'Имейлът е твърде дълъг.'),
  officeCode: z.string().trim().min(1, 'Изберете офис на Еконт от списъка.').max(30),
  address: z.string().trim().min(5, 'Изберете офис на Еконт от списъка.').max(800, 'Адресът е твърде дълъг.'),
  note: z.string().trim().max(500),
  message: z.string().trim().max(300),
  quantity: z.number().int().min(1).max(20),
  card: z.boolean(),
  wrapping: z.boolean(),
  upsell: z.boolean(),
  orderId: z.string().regex(/^S4Y-[A-F0-9]{8}$/),
});
export type Order = z.infer<typeof orderSchema>;
export function calculateTotal(order: Pick<Order, 'quantity' | 'card' | 'wrapping' | 'upsell'>) {
  return (order.quantity * 1999 + (order.card ? 300 : 0) + (order.wrapping ? 200 : 0) + (order.upsell ? 1599 : 0)) / 100;
}
export function normalizeOrder(order: Order): Order {
  return { ...order, message: order.card ? order.message : '' };
}

export function formatPrice(value: number) { return new Intl.NumberFormat('bg-BG', { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 }).format(value) + ' €'; }
