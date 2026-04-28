import type { Artikelverwaltung } from '@/types/app';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { IconPencil } from '@tabler/icons-react';

interface ArtikelverwaltungViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Artikelverwaltung | null;
  onEdit: (record: Artikelverwaltung) => void;
}

export function ArtikelverwaltungViewDialog({ open, onClose, record, onEdit }: ArtikelverwaltungViewDialogProps) {
  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Artikelverwaltung anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <IconPencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Artikelnummer</Label>
            <p className="text-sm">{record.fields.artikel_nummer ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Artikelbezeichnung</Label>
            <p className="text-sm">{record.fields.artikel_bezeichnung ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Mengeneinheit</Label>
            <p className="text-sm">{record.fields.artikel_einheit ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Gewicht je Einheit (kg)</Label>
            <p className="text-sm">{record.fields.artikel_gewicht_je_einheit ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Lieferzeit (Tage)</Label>
            <p className="text-sm">{record.fields.artikel_lieferzeit ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Bemerkung zum Artikel</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.artikel_bemerkung ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}