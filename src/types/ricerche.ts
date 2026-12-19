export type RicercheCategory =
  | 'mappe'
  | 'personaggi'
  | 'grafici'
  | 'descrizioni';

export type RicercheFilterCategory = RicercheCategory | 'ALL';

export interface RicercheTag {
  id: string;
  label: string;
  color: string;
}

export interface RicercheChartPoint {
  id: string;
  label: string;
  value: number;
  unit?: string;
  color?: string;
}

export interface RicercheImage {
  id: string;
  dataUrl: string;
  name: string;
  caption?: string;
  order: number;
}

export interface RicercheEntry {
  id: string;
  category: RicercheCategory;
  title: string;
  periodOrYear?: string;
  scriptureRefs?: string;
  keywords?: string;
  mediaUrl?: string;
  mediaCaption?: string;
  /** Immagini caricate direttamente in locale (compresse in data URL) */
  images?: RicercheImage[];
  sourceRef?: string;
  /** Mappe: regione, rotta o confini geografici */
  routeOrRegion?: string;
  /** Personaggi: ruolo principale o epoca di appartenenza */
  roleOrEpoch?: string;
  /** Personaggi: relazioni familiari, storiche o cronologiche */
  relations?: string;
  /** Grafici: serie di dati strutturati opzionali per diagramma a barre */
  chartPoints?: RicercheChartPoint[];
  /** Descrizioni: testo esteso, sintesi tematica, glossario o analisi */
  bodyText?: string;
  /** Collegamenti opzionali in sola lettura agli ID eventi della Cronologia */
  linkedEventIds?: string[];
  /** Nota libera sulle connessioni con eventi o periodi */
  linkedEventsNote?: string;
  personalNotes: string;
  tags: RicercheTag[];
  createdAt: string;
  updatedAt: string;
}

export interface RicercheCategoryMeta {
  id: RicercheCategory;
  label: string;
  shortDesc: string;
  emptyTitle: string;
  emptyHint: string;
  accentHex: string;
  topHairlineClass: string;
  activeTabClass: string;
  textAccentClass: string;
  washClass: string;
}
