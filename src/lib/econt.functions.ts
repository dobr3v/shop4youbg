import { createServerFn } from '@tanstack/react-start';
export const getEcontOffices = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const { fetchEcontOffices } = await import('./econt.server');
    return { offices: await fetchEcontOffices(), error: '' };
  } catch { return { offices: [], error: 'Офисите на Еконт не могат да се заредят. Моля, опитайте отново.' }; }
});
