import { orderSchema, normalizeOrder, calculateTotal } from './order';
import { officeLabel } from './econt';
export async function sendOrderToFormspree(input: unknown) {
    const data = orderSchema.parse(input);
    const WEBHOOK_URL = 'https://formspree.io/f/xbgyqovy';
    const { fetchEcontOffices } = await import('./econt.server');
    const offices = await fetchEcontOffices();
    const office = offices.find(o => o.code === data.officeCode);
    if (!office) throw new Error('Избраният офис на Еконт е невалиден. Изберете офис от списъка.');
    const order = normalizeOrder({ ...data, address: officeLabel(office) });
    const url = new URL(WEBHOOK_URL);
    if (url.protocol !== 'https:') throw new Error('Адресът за поръчки трябва да използва HTTPS.');
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ ...order, _subject: `Shop4You — поръчка ${order.orderId}`, total: calculateTotal(order), currency: 'EUR', payment: 'cash_on_delivery', courier: 'Econt', inspection: true, test: false, office, product: '11 вечни рози + колие + подаръчна торбичка' }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Поръчката не беше изпратена. Опитайте отново.');
    return { delivered: true, total: calculateTotal(order), address: order.address };
}
