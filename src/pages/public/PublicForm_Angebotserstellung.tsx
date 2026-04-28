import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { lookupKey } from '@/lib/formatters';

// Empty PROXY_BASE → relative URLs (dashboard and form-proxy share the domain).
const PROXY_BASE = '';
const APP_ID = '69f09a08fa9bc9e998ec086a';
const SUBMIT_PATH = `/rest/apps/${APP_ID}/records`;
const ALTCHA_SCRIPT_SRC = 'https://cdn.jsdelivr.net/npm/altcha/dist/altcha.min.js';

async function submitPublicForm(fields: Record<string, unknown>, captchaToken: string) {
  const res = await fetch(`${PROXY_BASE}/api${SUBMIT_PATH}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Captcha-Token': captchaToken,
    },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Submission failed');
  }
  return res.json();
}


function cleanFields(fields: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value == null) continue;
    if (typeof value === 'object' && !Array.isArray(value) && 'key' in (value as any)) {
      cleaned[key] = (value as any).key;
    } else if (Array.isArray(value)) {
      cleaned[key] = value.map(item =>
        typeof item === 'object' && item !== null && 'key' in item ? item.key : item
      );
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export default function PublicFormAngebotserstellung() {
  const [fields, setFields] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const captchaRef = useRef<HTMLElement | null>(null);

  // Load the ALTCHA web component script once per page.
  useEffect(() => {
    if (document.querySelector(`script[src="${ALTCHA_SCRIPT_SRC}"]`)) return;
    const s = document.createElement('script');
    s.src = ALTCHA_SCRIPT_SRC;
    s.defer = true;
    document.head.appendChild(s);
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    const qIdx = hash.indexOf('?');
    if (qIdx === -1) return;
    const params = new URLSearchParams(hash.slice(qIdx + 1));
    const prefill: Record<string, any> = {};
    params.forEach((value, key) => { prefill[key] = value; });
    if (Object.keys(prefill).length) setFields(prev => ({ ...prefill, ...prev }));
  }, []);

  function readCaptchaToken(): string | null {
    const el = captchaRef.current as any;
    if (!el) return null;
    return el.value || el.getAttribute('value') || null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const token = readCaptchaToken();
    if (!token) {
      setError('Bitte warte auf die Spam-Prüfung und versuche es erneut.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await submitPublicForm(cleanFields(fields), token);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Etwas ist schiefgelaufen. Bitte versuche es erneut.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold">Vielen Dank!</h2>
          <p className="text-muted-foreground">Deine Eingabe wurde erfolgreich übermittelt.</p>
          <Button variant="outline" className="mt-4" onClick={() => { setSubmitted(false); setFields({}); }}>
            Weitere Eingabe
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">Angebotserstellung — Formular</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-card rounded-xl border border-border p-6 shadow-md">
          <div className="space-y-2">
            <Label htmlFor="angebotsnummer">Angebotsnummer</Label>
            <Input
              id="angebotsnummer"
              value={fields.angebotsnummer ?? ''}
              onChange={e => setFields(f => ({ ...f, angebotsnummer: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vorgangsnummer">Vorgangsnummer</Label>
            <Input
              id="vorgangsnummer"
              value={fields.vorgangsnummer ?? ''}
              onChange={e => setFields(f => ({ ...f, vorgangsnummer: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="angebotsdatum">Angebotsdatum</Label>
            <Input
              id="angebotsdatum"
              type="date"
              value={fields.angebotsdatum ?? ''}
              onChange={e => setFields(f => ({ ...f, angebotsdatum: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lieferdatum">Gewünschter Liefertermin</Label>
            <Input
              id="lieferdatum"
              type="date"
              value={fields.lieferdatum ?? ''}
              onChange={e => setFields(f => ({ ...f, lieferdatum: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ap_vorname">Vorname Ansprechpartner</Label>
            <Input
              id="ap_vorname"
              value={fields.ap_vorname ?? ''}
              onChange={e => setFields(f => ({ ...f, ap_vorname: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ap_nachname">Nachname Ansprechpartner</Label>
            <Input
              id="ap_nachname"
              value={fields.ap_nachname ?? ''}
              onChange={e => setFields(f => ({ ...f, ap_nachname: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ap_telefon">Telefon Ansprechpartner</Label>
            <Input
              id="ap_telefon"
              value={fields.ap_telefon ?? ''}
              onChange={e => setFields(f => ({ ...f, ap_telefon: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ap_email">E-Mail Ansprechpartner</Label>
            <Input
              id="ap_email"
              type="email"
              value={fields.ap_email ?? ''}
              onChange={e => setFields(f => ({ ...f, ap_email: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="liefer_strasse_angebot">Straße (Lieferanschrift)</Label>
            <Input
              id="liefer_strasse_angebot"
              value={fields.liefer_strasse_angebot ?? ''}
              onChange={e => setFields(f => ({ ...f, liefer_strasse_angebot: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="liefer_hausnummer_angebot">Hausnummer (Lieferanschrift)</Label>
            <Input
              id="liefer_hausnummer_angebot"
              value={fields.liefer_hausnummer_angebot ?? ''}
              onChange={e => setFields(f => ({ ...f, liefer_hausnummer_angebot: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="liefer_plz_angebot">Postleitzahl (Lieferanschrift)</Label>
            <Input
              id="liefer_plz_angebot"
              value={fields.liefer_plz_angebot ?? ''}
              onChange={e => setFields(f => ({ ...f, liefer_plz_angebot: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="liefer_ort_angebot">Ort (Lieferanschrift)</Label>
            <Input
              id="liefer_ort_angebot"
              value={fields.liefer_ort_angebot ?? ''}
              onChange={e => setFields(f => ({ ...f, liefer_ort_angebot: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="artikel_menge">Menge</Label>
            <Input
              id="artikel_menge"
              type="number"
              value={fields.artikel_menge ?? ''}
              onChange={e => setFields(f => ({ ...f, artikel_menge: e.target.value ? Number(e.target.value) : undefined }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="artikel_gesamtgewicht">Gesamtgewicht (kg)</Label>
            <Input
              id="artikel_gesamtgewicht"
              type="number"
              value={fields.artikel_gesamtgewicht ?? ''}
              onChange={e => setFields(f => ({ ...f, artikel_gesamtgewicht: e.target.value ? Number(e.target.value) : undefined }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="artikel_lieferfenster">Lieferfenster (Uhrzeit)</Label>
            <Input
              id="artikel_lieferfenster"
              value={fields.artikel_lieferfenster ?? ''}
              onChange={e => setFields(f => ({ ...f, artikel_lieferfenster: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="spediteur_name">Spediteur / Versandart</Label>
            <Input
              id="spediteur_name"
              value={fields.spediteur_name ?? ''}
              onChange={e => setFields(f => ({ ...f, spediteur_name: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="versandbedingung">Lieferbedingung</Label>
            <Select
              value={lookupKey(fields.versandbedingung) ?? 'none'}
              onValueChange={v => setFields(f => ({ ...f, versandbedingung: v === 'none' ? undefined : v as any }))}
            >
              <SelectTrigger id="versandbedingung"><SelectValue placeholder="Auswählen..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">—</SelectItem>
                <SelectItem value="frei_haus">frei Haus</SelectItem>
                <SelectItem value="ab_werk">ab Werk</SelectItem>
                <SelectItem value="auf_abruf">auf Abruf</SelectItem>
                <SelectItem value="sonstige">Sonstige</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ihr_beleg">Ihr Beleg</Label>
            <Input
              id="ihr_beleg"
              value={fields.ihr_beleg ?? ''}
              onChange={e => setFields(f => ({ ...f, ihr_beleg: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ihr_zeichen_angebot">Ihr Zeichen</Label>
            <Input
              id="ihr_zeichen_angebot"
              value={fields.ihr_zeichen_angebot ?? ''}
              onChange={e => setFields(f => ({ ...f, ihr_zeichen_angebot: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lieferant_nr">Lieferantennummer</Label>
            <Input
              id="lieferant_nr"
              value={fields.lieferant_nr ?? ''}
              onChange={e => setFields(f => ({ ...f, lieferant_nr: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bemerkungen">Bemerkungen / Hinweise</Label>
            <Textarea
              id="bemerkungen"
              value={fields.bemerkungen ?? ''}
              onChange={e => setFields(f => ({ ...f, bemerkungen: e.target.value }))}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="angebot_bestaetigt">Angebot bestätigt</Label>
            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id="angebot_bestaetigt"
                checked={!!fields.angebot_bestaetigt}
                onCheckedChange={(v) => setFields(f => ({ ...f, angebot_bestaetigt: !!v }))}
              />
              <Label htmlFor="angebot_bestaetigt" className="font-normal">Angebot bestätigt</Label>
            </div>
          </div>

          <altcha-widget
            ref={captchaRef as any}
            challengeurl={`${PROXY_BASE}/api/_challenge?path=${encodeURIComponent(SUBMIT_PATH)}`}
            auto="onsubmit"
            hidefooter
          />

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Wird gesendet...' : 'Absenden'}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center mt-4">
          Powered by Klar
        </p>
      </div>
    </div>
  );
}
