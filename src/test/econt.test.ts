import { describe, it, expect, vi, afterEach } from 'vitest';
import { filterOffices, officeLabel } from '../lib/econt';
import { fetchEcontOffices } from '../lib/econt.server';
const office = { code: '1000', name: 'София Център', city: 'София', postCode: '1000', address: 'ул. Иван Вазов 10' };
afterEach(()=>vi.unstubAllGlobals());
describe('Econt office selection',()=>{
  it('searches by city, office name, address and postcode',()=>{
    for(const query of ['софия','ЦЕНТЪР','Иван Вазов','1000','София Вазов']) expect(filterOffices([office],query)).toEqual([office]);
    expect(filterOffices([office],'Пловдив')).toEqual([]);
  });
  it('ranks matching cities ahead of a street with the same name',()=>{expect(filterOffices([{...office,code:'7538',city:'Айдемир',name:'Айдемир',address:'ул. София 7'},office],'София')[0]?.city).toBe('София');});
  it('includes city, office code and address in the canonical label',()=>{expect(officeLabel(office)).toBe('София — София Център (1000), ул. Иван Вазов 10');});
  it('loads real source fields, excludes foreign offices and lockers',async()=>{
    const entry = { code:'1000',name:'София Център',isAPS:false,address:{fullAddress:' ул. Иван Вазов 10 ',city:{name:'София',postCode:'1000',country:{code3:'BGR'}}}};
    const fetchMock=vi.fn().mockResolvedValue(new Response(JSON.stringify({offices:[entry,{...entry,code:'1001',isAPS:true},{...entry,code:'2000',address:{...entry.address,city:{...entry.address.city,country:{code3:'GRC'}}}}]})));
    vi.stubGlobal('fetch',fetchMock);
    expect(await fetchEcontOffices()).toEqual([office]);
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe('{"countryCode":"BGR"}');
  });
  it('fails clearly if Econt is unavailable',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('',{status:503})));await expect(fetchEcontOffices()).rejects.toThrow('Офисите на Еконт не могат да се заредят.');});
});
