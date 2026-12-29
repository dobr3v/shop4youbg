import { createServerFn } from '@tanstack/react-start';
import { orderSchema } from './order';
export const submitOrder = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => orderSchema.parse(input))
  .handler(async ({ data }) => {
    const { sendOrderToFormspree } = await import('./order.server');
    return sendOrderToFormspree(data);
  });
