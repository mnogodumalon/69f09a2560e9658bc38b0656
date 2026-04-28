import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Kundenverwaltung, Artikelverwaltung, Angebotserstellung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [kundenverwaltung, setKundenverwaltung] = useState<Kundenverwaltung[]>([]);
  const [artikelverwaltung, setArtikelverwaltung] = useState<Artikelverwaltung[]>([]);
  const [angebotserstellung, setAngebotserstellung] = useState<Angebotserstellung[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [kundenverwaltungData, artikelverwaltungData, angebotserstellungData] = await Promise.all([
        LivingAppsService.getKundenverwaltung(),
        LivingAppsService.getArtikelverwaltung(),
        LivingAppsService.getAngebotserstellung(),
      ]);
      setKundenverwaltung(kundenverwaltungData);
      setArtikelverwaltung(artikelverwaltungData);
      setAngebotserstellung(angebotserstellungData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    async function silentRefresh() {
      try {
        const [kundenverwaltungData, artikelverwaltungData, angebotserstellungData] = await Promise.all([
          LivingAppsService.getKundenverwaltung(),
          LivingAppsService.getArtikelverwaltung(),
          LivingAppsService.getAngebotserstellung(),
        ]);
        setKundenverwaltung(kundenverwaltungData);
        setArtikelverwaltung(artikelverwaltungData);
        setAngebotserstellung(angebotserstellungData);
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    window.addEventListener('dashboard-refresh', handleRefresh);
    return () => window.removeEventListener('dashboard-refresh', handleRefresh);
  }, []);

  const kundenverwaltungMap = useMemo(() => {
    const m = new Map<string, Kundenverwaltung>();
    kundenverwaltung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [kundenverwaltung]);

  const artikelverwaltungMap = useMemo(() => {
    const m = new Map<string, Artikelverwaltung>();
    artikelverwaltung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [artikelverwaltung]);

  return { kundenverwaltung, setKundenverwaltung, artikelverwaltung, setArtikelverwaltung, angebotserstellung, setAngebotserstellung, loading, error, fetchAll, kundenverwaltungMap, artikelverwaltungMap };
}