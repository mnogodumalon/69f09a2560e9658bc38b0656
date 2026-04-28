import type { EnrichedAngebotserstellung } from '@/types/enriched';
import type { Angebotserstellung, Artikelverwaltung, Kundenverwaltung } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface AngebotserstellungMaps {
  kundenverwaltungMap: Map<string, Kundenverwaltung>;
  artikelverwaltungMap: Map<string, Artikelverwaltung>;
}

export function enrichAngebotserstellung(
  angebotserstellung: Angebotserstellung[],
  maps: AngebotserstellungMaps
): EnrichedAngebotserstellung[] {
  return angebotserstellung.map(r => ({
    ...r,
    kunde_refName: resolveDisplay(r.fields.kunde_ref, maps.kundenverwaltungMap, 'firma'),
    artikel_listeName: resolveDisplay(r.fields.artikel_liste, maps.artikelverwaltungMap, 'artikel_nummer'),
  }));
}
