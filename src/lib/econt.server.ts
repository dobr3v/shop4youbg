import { z } from 'zod';
import { officeSchema, type EcontOffice } from './econt';
const sourceSchema = z.object({ offices: z.array(z.object({
  code: z.string(), name: z.string(), isAPS: z.boolean(), address: z.object({
    fullAddress: z.string(), city: z.object({ name: z.string(), postCode: z.string(), country: z.object({ code3: z.string() }) }),
  }),
})) });
export async function fetchEcontOffices(): Promise<EcontOffice[]> {
  const response = await fetch('https://ee.econt.com/services/Nomenclatures/NomenclaturesService.getOffices.json', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ countryCode: 'BGR' }), signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Офисите на Еконт не могат да се заредят. Опитайте отново.');
  const result = sourceSchema.parse(await response.json());
  const offices = result.offices.filter(o => o.address.city.country.code3 === 'BGR' && !o.isAPS).map(o => officeSchema.parse({ code: o.code, name: o.name, city: o.address.city.name, postCode: o.address.city.postCode, address: o.address.fullAddress.trim() }));
  if (!offices.length) throw new Error('Списъкът на Еконт е временно недостъпен.');
  return offices.sort((a,b) => a.city.localeCompare(b.city,'bg') || a.name.localeCompare(b.name,'bg'));
}
