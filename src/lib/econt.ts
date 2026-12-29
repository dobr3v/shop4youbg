import { z } from 'zod';
export const officeSchema = z.object({
  code: z.string().min(1).max(30), name: z.string().min(1).max(150),
  city: z.string().min(1).max(100), postCode: z.string().max(20), address: z.string().min(1).max(500),
});
export type EcontOffice = z.infer<typeof officeSchema>;
export function officeLabel(office: EcontOffice) { return `${office.city} — ${office.name} (${office.code}), ${office.address}`; }
export function filterOffices(offices: EcontOffice[], query: string) {
  const terms = query.trim().toLocaleLowerCase('bg').split(/\s+/).filter(Boolean);
  const matches = offices.filter(o => terms.every(term => `${o.city} ${o.name} ${o.code} ${o.address} ${o.postCode}`.toLocaleLowerCase('bg').includes(term)));
  const cityMatches = (office: EcontOffice) => terms.every(term => office.city.toLocaleLowerCase('bg').includes(term));
  return matches.sort((a, b) => Number(cityMatches(b)) - Number(cityMatches(a)));
}
