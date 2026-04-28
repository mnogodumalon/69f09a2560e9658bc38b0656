// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Kundenverwaltung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    firma?: string;
    kundennummer?: string;
    ansprechpartner_vorname?: string;
    ansprechpartner_nachname?: string;
    ansprechpartner_telefon?: string;
    ansprechpartner_email?: string;
    liefer_strasse?: string;
    liefer_hausnummer?: string;
    liefer_plz?: string;
    liefer_ort?: string;
    ust_idnr?: string;
    ihr_zeichen?: string;
  };
}

export interface Artikelverwaltung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    artikel_nummer?: string;
    artikel_bezeichnung?: string;
    artikel_einheit?: string;
    artikel_gewicht_je_einheit?: number;
    artikel_lieferzeit?: string;
    artikel_bemerkung?: string;
  };
}

export interface Angebotserstellung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    pdf_datei?: string;
    angebotsnummer?: string;
    vorgangsnummer?: string;
    angebotsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    lieferdatum?: string; // Format: YYYY-MM-DD oder ISO String
    kunde_ref?: string; // applookup -> URL zu 'Kundenverwaltung' Record
    ap_vorname?: string;
    ap_nachname?: string;
    ap_telefon?: string;
    ap_email?: string;
    liefer_strasse_angebot?: string;
    liefer_hausnummer_angebot?: string;
    liefer_plz_angebot?: string;
    liefer_ort_angebot?: string;
    artikel_liste?: string; // applookup -> URL zu 'Artikelverwaltung' Record
    artikel_menge?: number;
    artikel_gesamtgewicht?: number;
    artikel_lieferfenster?: string;
    spediteur_name?: string;
    versandbedingung?: LookupValue;
    ihr_beleg?: string;
    ihr_zeichen_angebot?: string;
    lieferant_nr?: string;
    bemerkungen?: string;
    angebot_bestaetigt?: boolean;
  };
}

export const APP_IDS = {
  KUNDENVERWALTUNG: '69f09a00e930edd3c981184d',
  ARTIKELVERWALTUNG: '69f09a07d2e18772dfc533b7',
  ANGEBOTSERSTELLUNG: '69f09a08fa9bc9e998ec086a',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'angebotserstellung': {
    versandbedingung: [{ key: "frei_haus", label: "frei Haus" }, { key: "ab_werk", label: "ab Werk" }, { key: "auf_abruf", label: "auf Abruf" }, { key: "sonstige", label: "Sonstige" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'kundenverwaltung': {
    'firma': 'string/text',
    'kundennummer': 'string/text',
    'ansprechpartner_vorname': 'string/text',
    'ansprechpartner_nachname': 'string/text',
    'ansprechpartner_telefon': 'string/tel',
    'ansprechpartner_email': 'string/email',
    'liefer_strasse': 'string/text',
    'liefer_hausnummer': 'string/text',
    'liefer_plz': 'string/text',
    'liefer_ort': 'string/text',
    'ust_idnr': 'string/text',
    'ihr_zeichen': 'string/text',
  },
  'artikelverwaltung': {
    'artikel_nummer': 'string/text',
    'artikel_bezeichnung': 'string/text',
    'artikel_einheit': 'string/text',
    'artikel_gewicht_je_einheit': 'number',
    'artikel_lieferzeit': 'string/text',
    'artikel_bemerkung': 'string/textarea',
  },
  'angebotserstellung': {
    'pdf_datei': 'file',
    'angebotsnummer': 'string/text',
    'vorgangsnummer': 'string/text',
    'angebotsdatum': 'date/date',
    'lieferdatum': 'date/date',
    'kunde_ref': 'applookup/select',
    'ap_vorname': 'string/text',
    'ap_nachname': 'string/text',
    'ap_telefon': 'string/tel',
    'ap_email': 'string/email',
    'liefer_strasse_angebot': 'string/text',
    'liefer_hausnummer_angebot': 'string/text',
    'liefer_plz_angebot': 'string/text',
    'liefer_ort_angebot': 'string/text',
    'artikel_liste': 'applookup/select',
    'artikel_menge': 'number',
    'artikel_gesamtgewicht': 'number',
    'artikel_lieferfenster': 'string/text',
    'spediteur_name': 'string/text',
    'versandbedingung': 'lookup/select',
    'ihr_beleg': 'string/text',
    'ihr_zeichen_angebot': 'string/text',
    'lieferant_nr': 'string/text',
    'bemerkungen': 'string/textarea',
    'angebot_bestaetigt': 'bool',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateKundenverwaltung = StripLookup<Kundenverwaltung['fields']>;
export type CreateArtikelverwaltung = StripLookup<Artikelverwaltung['fields']>;
export type CreateAngebotserstellung = StripLookup<Angebotserstellung['fields']>;