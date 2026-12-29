import { describe, it, expect, vi, afterEach } from 'vitest';
import { sendOrderToFormspree } from '../lib/order.server';
const order = {name:'Тест Поръчка',email:'test@example.com',phone:'0880000000',officeCode:'1000',address:'forged address',note:'ТЕСТ',message:'',quantity:1,card:false,wrapping:false,upsell:true,orderId:'S4Y-AB123456'};
const source={offices:[{code:'1000',name:'София Център',isAPS:false,address:{fullAddress:'ул. Иван Вазов 10',city:{name:'София',postCode:'1000',country:{code3:'BGR'}}}}]};
afterEach(()=>vi.unstubAllGlobals());
describe('Order submission',()=>{
 it('sends canonical office, email, exact price and inspection without test to Formspree',async()=>{
  const mock=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify(source))).mockResolvedValueOnce(new Response('{"ok":true}'));
  vi.stubGlobal('fetch',mock);
  const result=await sendOrderToFormspree(order);
  expect(result.delivered).toBe(true);
  expect(String(mock.mock.calls[1]?.[0])).toBe('https://formspree.io/f/xbgyqovy');
  const payload=JSON.parse(mock.mock.calls[1]?.[1]?.body ?? '{}');
  expect(payload).toMatchObject({email:'test@example.com',total:35.98,inspection:true,test:false,courier:'Econt',address:'София — София Център (1000), ул. Иван Вазов 10'});
 });
 it('rejects an arbitrary office before sending',async()=>{
  const mock=vi.fn().mockResolvedValue(new Response(JSON.stringify(source)));vi.stubGlobal('fetch',mock);
  await expect(sendOrderToFormspree({...order,officeCode:'FAKE'})).rejects.toThrow('Избраният офис на Еконт е невалиден.');
  expect(mock).toHaveBeenCalledTimes(1);
 });
 it('does not confirm rejected Formspree submission',async()=>{
  const mock=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify(source))).mockResolvedValueOnce(new Response('',{status:422}));vi.stubGlobal('fetch',mock);
  await expect(sendOrderToFormspree(order)).rejects.toThrow('Поръчката не беше изпратена.');
 });
});
