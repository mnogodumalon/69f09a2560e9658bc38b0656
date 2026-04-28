import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichAngebotserstellung } from '@/lib/enrich';
import type { EnrichedAngebotserstellung } from '@/types/enriched';
import type { Angebotserstellung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { formatDate } from '@/lib/formatters';
import { useState, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AngebotserstellungDialog } from '@/components/dialogs/AngebotserstellungDialog';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import {
  IconAlertCircle, IconTool, IconRefresh, IconCheck,
  IconPlus, IconPencil, IconTrash, IconSearch,
  IconFileInvoice, IconUsers, IconPackage, IconCalendar,
  IconBuildingStore, IconChevronRight, IconBox,
} from '@tabler/icons-react';

const APPGROUP_ID = '69f09a2560e9658bc38b0656';
const REPAIR_ENDPOINT = '/claude/build/repair';

export default function DashboardOverview() {
  const {
    kundenverwaltung, artikelverwaltung, angebotserstellung,
    kundenverwaltungMap, artikelverwaltungMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const enrichedAngebotserstellung = enrichAngebotserstellung(angebotserstellung, { kundenverwaltungMap, artikelverwaltungMap });

  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<EnrichedAngebotserstellung | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<EnrichedAngebotserstellung | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EnrichedAngebotserstellung | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return enrichedAngebotserstellung;
    return enrichedAngebotserstellung.filter(a =>
      (a.fields.angebotsnummer ?? '').toLowerCase().includes(q) ||
      (a.fields.vorgangsnummer ?? '').toLowerCase().includes(q) ||
      (a.kunde_refName ?? '').toLowerCase().includes(q) ||
      (a.artikel_listeName ?? '').toLowerCase().includes(q)
    );
  }, [enrichedAngebotserstellung, search]);

  const offeneAngebote = enrichedAngebotserstellung.filter(a => !a.fields.angebot_bestaetigt).length;
  const bestaetigteAngebote = enrichedAngebotserstellung.filter(a => a.fields.angebot_bestaetigt).length;

  const handleCreate = async (fields: Angebotserstellung['fields']) => {
    await LivingAppsService.createAngebotserstellungEntry(fields);
    fetchAll();
  };

  const handleUpdate = async (fields: Angebotserstellung['fields']) => {
    if (!editRecord) return;
    await LivingAppsService.updateAngebotserstellungEntry(editRecord.record_id, fields);
    fetchAll();
    setSelected(null);
    setEditRecord(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteAngebotserstellungEntry(deleteTarget.record_id);
    if (selected?.record_id === deleteTarget.record_id) setSelected(null);
    setDeleteTarget(null);
    fetchAll();
  };

  const openEdit = (a: EnrichedAngebotserstellung) => {
    setEditRecord(a);
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditRecord(null);
    setDialogOpen(true);
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* KPI Zeile */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Angebote gesamt"
          value={String(enrichedAngebotserstellung.length)}
          description="Alle Angebote"
          icon={<IconFileInvoice size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Offen"
          value={String(offeneAngebote)}
          description="Nicht bestätigt"
          icon={<IconCalendar size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Bestätigt"
          value={String(bestaetigteAngebote)}
          description="Angebote angenommen"
          icon={<IconCheck size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Kunden"
          value={String(kundenverwaltung.length)}
          description="Registrierte Kunden"
          icon={<IconUsers size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Master-Detail */}
      <div className="flex flex-col lg:flex-row gap-4 min-h-0">
        {/* Liste */}
        <div className="flex flex-col gap-3 w-full lg:w-80 xl:w-96 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative flex-1 min-w-0">
              <IconSearch size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground shrink-0" />
              <Input
                className="pl-8 h-9 text-sm"
                placeholder="Angebot suchen..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <Button size="sm" className="shrink-0" onClick={openCreate}>
              <IconPlus size={15} className="mr-1 shrink-0" />
              <span className="hidden sm:inline">Neu</span>
            </Button>
          </div>

          <div className="overflow-y-auto max-h-[calc(100vh-22rem)] space-y-1.5 pr-0.5">
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 gap-2 text-muted-foreground">
                <IconFileInvoice size={36} stroke={1.5} />
                <span className="text-sm">Keine Angebote gefunden</span>
              </div>
            )}
            {filtered.map(a => (
              <button
                key={a.record_id}
                onClick={() => setSelected(a)}
                className={`w-full text-left rounded-xl border p-3 transition-all hover:border-primary/40 hover:bg-accent/40 ${
                  selected?.record_id === a.record_id
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'border-border bg-card'
                }`}
              >
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-sm text-foreground truncate">
                        {a.fields.angebotsnummer ?? '—'}
                      </span>
                      {a.fields.angebot_bestaetigt ? (
                        <Badge variant="secondary" className="text-xs bg-green-500/10 text-green-700 border-green-200 shrink-0">
                          Bestätigt
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs shrink-0">Offen</Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 truncate">
                      {a.kunde_refName || [a.fields.ap_vorname, a.fields.ap_nachname].filter(Boolean).join(' ') || '—'}
                    </div>
                    {a.fields.angebotsdatum && (
                      <div className="text-xs text-muted-foreground mt-0.5">{formatDate(a.fields.angebotsdatum)}</div>
                    )}
                  </div>
                  <IconChevronRight size={14} className="text-muted-foreground shrink-0 mt-0.5" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Detail */}
        <div className="flex-1 min-w-0">
          {selected ? (
            <AngebotDetail
              angebot={selected}
              onEdit={() => openEdit(selected)}
              onDelete={() => setDeleteTarget(selected)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-64 lg:h-full rounded-2xl border border-dashed border-border text-muted-foreground gap-3">
              <IconFileInvoice size={40} stroke={1.5} />
              <div className="text-center">
                <p className="text-sm font-medium">Angebot auswählen</p>
                <p className="text-xs mt-1">Klicke links auf ein Angebot, um Details zu sehen</p>
              </div>
              <Button variant="outline" size="sm" onClick={openCreate}>
                <IconPlus size={14} className="mr-1" />Neues Angebot
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Artikel-Übersicht */}
      {artikelverwaltung.length > 0 && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <IconBox size={16} className="text-muted-foreground shrink-0" />
              <span className="font-semibold text-sm">Artikel</span>
              <Badge variant="secondary" className="text-xs">{artikelverwaltung.length}</Badge>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left py-2 px-4 text-xs font-semibold text-muted-foreground">Nr.</th>
                  <th className="text-left py-2 px-4 text-xs font-semibold text-muted-foreground">Bezeichnung</th>
                  <th className="text-left py-2 px-4 text-xs font-semibold text-muted-foreground">Einheit</th>
                  <th className="text-left py-2 px-4 text-xs font-semibold text-muted-foreground">Gewicht (kg)</th>
                  <th className="text-left py-2 px-4 text-xs font-semibold text-muted-foreground">Lieferzeit</th>
                </tr>
              </thead>
              <tbody>
                {artikelverwaltung.slice(0, 8).map(art => (
                  <tr key={art.record_id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="py-2 px-4 text-muted-foreground font-mono text-xs">{art.fields.artikel_nummer ?? '—'}</td>
                    <td className="py-2 px-4 font-medium truncate max-w-[200px]">{art.fields.artikel_bezeichnung ?? '—'}</td>
                    <td className="py-2 px-4 text-muted-foreground">{art.fields.artikel_einheit ?? '—'}</td>
                    <td className="py-2 px-4 text-muted-foreground">{art.fields.artikel_gewicht_je_einheit != null ? art.fields.artikel_gewicht_je_einheit : '—'}</td>
                    <td className="py-2 px-4 text-muted-foreground">{art.fields.artikel_lieferzeit ? `${art.fields.artikel_lieferzeit} Tage` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dialogs */}
      <AngebotserstellungDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={editRecord ? handleUpdate : handleCreate}
        defaultValues={editRecord?.fields}
        kundenverwaltungList={kundenverwaltung}
        artikelverwaltungList={artikelverwaltung}
        enablePhotoScan={AI_PHOTO_SCAN['Angebotserstellung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Angebotserstellung']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Angebot löschen"
        description={`Angebot "${deleteTarget?.fields.angebotsnummer ?? ''}" wirklich unwiderruflich löschen?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function AngebotDetail({
  angebot,
  onEdit,
  onDelete,
}: {
  angebot: EnrichedAngebotserstellung;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const f = angebot.fields;

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden h-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-border flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-bold text-lg text-foreground truncate">{f.angebotsnummer ?? 'Ohne Nummer'}</h2>
            {f.angebot_bestaetigt ? (
              <Badge className="bg-green-500/10 text-green-700 border-green-200 text-xs">Bestätigt</Badge>
            ) : (
              <Badge variant="outline" className="text-xs">Offen</Badge>
            )}
          </div>
          {f.vorgangsnummer && (
            <p className="text-sm text-muted-foreground mt-0.5">Vorgang: {f.vorgangsnummer}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button size="sm" variant="outline" onClick={onEdit}>
            <IconPencil size={14} className="mr-1 shrink-0" />Bearbeiten
          </Button>
          <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={onDelete}>
            <IconTrash size={14} className="shrink-0" />
          </Button>
        </div>
      </div>

      <div className="p-5 space-y-5 overflow-y-auto max-h-[calc(100vh-18rem)]">
        {/* Daten-Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Kunde */}
          <DetailSection
            icon={<IconBuildingStore size={15} className="text-muted-foreground shrink-0" />}
            title="Kunde"
          >
            <p className="font-semibold text-foreground">{angebot.kunde_refName || '—'}</p>
            {(f.ap_vorname || f.ap_nachname) && (
              <p className="text-sm text-muted-foreground">{[f.ap_vorname, f.ap_nachname].filter(Boolean).join(' ')}</p>
            )}
            {f.ap_telefon && <p className="text-sm text-muted-foreground">{f.ap_telefon}</p>}
            {f.ap_email && <p className="text-sm text-muted-foreground truncate">{f.ap_email}</p>}
          </DetailSection>

          {/* Artikel */}
          <DetailSection
            icon={<IconPackage size={15} className="text-muted-foreground shrink-0" />}
            title="Artikel"
          >
            <p className="font-semibold text-foreground">{angebot.artikel_listeName || '—'}</p>
            {f.artikel_menge != null && (
              <p className="text-sm text-muted-foreground">Menge: {f.artikel_menge}</p>
            )}
            {f.artikel_gesamtgewicht != null && (
              <p className="text-sm text-muted-foreground">Gesamtgewicht: {f.artikel_gesamtgewicht} kg</p>
            )}
            {f.artikel_lieferfenster && (
              <p className="text-sm text-muted-foreground">Lieferfenster: {f.artikel_lieferfenster}</p>
            )}
          </DetailSection>

          {/* Termine */}
          <DetailSection
            icon={<IconCalendar size={15} className="text-muted-foreground shrink-0" />}
            title="Termine"
          >
            {f.angebotsdatum && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Angebotsdatum</span>
                <span className="font-medium">{formatDate(f.angebotsdatum)}</span>
              </div>
            )}
            {f.lieferdatum && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Liefertermin</span>
                <span className="font-medium">{formatDate(f.lieferdatum)}</span>
              </div>
            )}
            {!f.angebotsdatum && !f.lieferdatum && <p className="text-sm text-muted-foreground">—</p>}
          </DetailSection>

          {/* Versand */}
          <DetailSection
            icon={<IconBox size={15} className="text-muted-foreground shrink-0" />}
            title="Versand"
          >
            {f.spediteur_name && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Spediteur</span>
                <span className="font-medium truncate ml-2">{f.spediteur_name}</span>
              </div>
            )}
            {f.versandbedingung && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Lieferbedingung</span>
                <span className="font-medium">{f.versandbedingung.label}</span>
              </div>
            )}
            {f.lieferant_nr && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Lieferanten-Nr.</span>
                <span className="font-medium">{f.lieferant_nr}</span>
              </div>
            )}
            {!f.spediteur_name && !f.versandbedingung && !f.lieferant_nr && (
              <p className="text-sm text-muted-foreground">—</p>
            )}
          </DetailSection>
        </div>

        {/* Lieferanschrift */}
        {(f.liefer_strasse_angebot || f.liefer_ort_angebot) && (
          <div className="rounded-xl border border-border p-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Lieferanschrift</p>
            <p className="text-sm text-foreground">
              {[f.liefer_strasse_angebot, f.liefer_hausnummer_angebot].filter(Boolean).join(' ')}
              {(f.liefer_strasse_angebot || f.liefer_hausnummer_angebot) && (f.liefer_plz_angebot || f.liefer_ort_angebot) && ', '}
              {[f.liefer_plz_angebot, f.liefer_ort_angebot].filter(Boolean).join(' ')}
            </p>
          </div>
        )}

        {/* Referenzen */}
        {(f.ihr_beleg || f.ihr_zeichen_angebot) && (
          <div className="grid grid-cols-2 gap-3">
            {f.ihr_beleg && (
              <div className="rounded-xl border border-border p-3">
                <p className="text-xs text-muted-foreground">Ihr Beleg</p>
                <p className="text-sm font-medium mt-0.5">{f.ihr_beleg}</p>
              </div>
            )}
            {f.ihr_zeichen_angebot && (
              <div className="rounded-xl border border-border p-3">
                <p className="text-xs text-muted-foreground">Ihr Zeichen</p>
                <p className="text-sm font-medium mt-0.5">{f.ihr_zeichen_angebot}</p>
              </div>
            )}
          </div>
        )}

        {/* Bemerkungen */}
        {f.bemerkungen && (
          <div className="rounded-xl border border-border p-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Bemerkungen</p>
            <p className="text-sm text-foreground whitespace-pre-line">{f.bemerkungen}</p>
          </div>
        )}

        {/* PDF */}
        {f.pdf_datei && (
          <div className="rounded-xl border border-border p-3 flex items-center gap-3">
            <IconFileInvoice size={18} className="text-muted-foreground shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">PDF-Dokument</p>
              <a
                href={f.pdf_datei}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-primary hover:underline truncate block"
              >
                Dokument öffnen
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border p-3 space-y-1.5">
      <div className="flex items-center gap-1.5 mb-2">
        {icon}
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{title}</span>
      </div>
      {children}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="flex gap-4">
        <Skeleton className="h-80 w-80 rounded-2xl" />
        <Skeleton className="h-80 flex-1 rounded-2xl" />
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const [repairing, setRepairing] = useState(false);
  const [repairStatus, setRepairStatus] = useState('');
  const [repairDone, setRepairDone] = useState(false);
  const [repairFailed, setRepairFailed] = useState(false);

  const handleRepair = async () => {
    setRepairing(true);
    setRepairStatus('Reparatur wird gestartet...');
    setRepairFailed(false);

    const errorContext = JSON.stringify({
      type: 'data_loading',
      message: error.message,
      stack: (error.stack ?? '').split('\n').slice(0, 10).join('\n'),
      url: window.location.href,
    });

    try {
      const resp = await fetch(REPAIR_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ appgroup_id: APPGROUP_ID, error_context: errorContext }),
      });

      if (!resp.ok || !resp.body) {
        setRepairing(false);
        setRepairFailed(true);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data: ')) continue;
          const content = line.slice(6);
          if (content.startsWith('[STATUS]')) {
            setRepairStatus(content.replace(/^\[STATUS]\s*/, ''));
          }
          if (content.startsWith('[DONE]')) {
            setRepairDone(true);
            setRepairing(false);
          }
          if (content.startsWith('[ERROR]') && !content.includes('Dashboard-Links')) {
            setRepairFailed(true);
          }
        }
      }
    } catch {
      setRepairing(false);
      setRepairFailed(true);
    }
  };

  if (repairDone) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center">
          <IconCheck size={22} className="text-green-500" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-foreground mb-1">Dashboard repariert</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Das Problem wurde behoben. Bitte laden Sie die Seite neu.</p>
        </div>
        <Button size="sm" onClick={() => window.location.reload()}>
          <IconRefresh size={14} className="mr-1" />Neu laden
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          {repairing ? repairStatus : error.message}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onRetry} disabled={repairing}>Erneut versuchen</Button>
        <Button size="sm" onClick={handleRepair} disabled={repairing}>
          {repairing
            ? <span className="inline-block w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-1" />
            : <IconTool size={14} className="mr-1" />}
          {repairing ? 'Reparatur läuft...' : 'Dashboard reparieren'}
        </Button>
      </div>
      {repairFailed && <p className="text-sm text-destructive">Automatische Reparatur fehlgeschlagen. Bitte kontaktieren Sie den Support.</p>}
    </div>
  );
}
