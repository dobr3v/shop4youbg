import { useState } from 'react';
import { Command, CommandInput, CommandList, CommandItem } from './ui/command';
import { Check, MapPin } from 'lucide-react';
import { filterOffices, officeLabel, type EcontOffice } from '@/lib/econt';
interface Props { offices: EcontOffice[]; selectedCode: string; onSelect: (office: EcontOffice | null) => void; error: string; loadError: string; onRetry: () => void; retrying: boolean; }
export function EcontOfficePicker({ offices, selectedCode, onSelect, error, loadError, onRetry, retrying }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const filtered = filterOffices(offices, query);
  const visible = filtered.slice(0, 50);
  const selected = offices.find(o => o.code === selectedCode);
  return <div className="field wide office-field"><label htmlFor="econt-office-search">Град и офис на Еконт *</label>
    {loadError ? <><p role="alert" className="field-error">{loadError}</p><button type="button" className="office-retry" disabled={retrying} onClick={onRetry}>{retrying ? 'Зареждане…' : 'Зареди офисите отново'}</button></> : <>
    <Command shouldFilter={false} className="office-command">
      <CommandInput id="econt-office-search" aria-label="Град и офис на Еконт" placeholder="Напиши град, офис, адрес или пощенски код…" maxLength={150} value={query} onFocus={()=>setOpen(true)} onValueChange={v=>{setQuery(v);onSelect(null);setOpen(true);}} aria-invalid={Boolean(error)} aria-describedby="office-help office-error" onKeyDown={e=>{if(e.key==='Escape')setOpen(false);}}/>
      {open && <CommandList aria-label="Офиси на Еконт" className="office-results">
        {visible.map(o=><CommandItem key={o.code} value={o.code} onSelect={()=>{onSelect(o);setQuery(`${o.city} — ${o.name}`);setOpen(false);}}><MapPin/><div><b>{o.city} — {o.name}</b><small>{o.address} · {o.postCode} · № {o.code}</small></div>{selectedCode===o.code&&<Check/>}</CommandItem>)}
        {!filtered.length&&<p className="office-help">Няма намерен офис. Опитай с друг град, име или адрес.</p>}
        {filtered.length>50&&<p className="office-help">{filtered.length} резултата. Уточни търсенето, за да намериш своя офис.</p>}
      </CommandList>}
    </Command>
    <p id="office-help" className="office-help">{offices.length} офиса в България, заредени от Еконт. Избери конкретен резултат.</p>
    {selected&&<p className="office-selected"><Check size={14}/>{officeLabel(selected)}</p>}
    </>}
    <div id="office-error">{error&&<small role="alert" className="field-error">{error}</small>}</div>
  </div>;
}
